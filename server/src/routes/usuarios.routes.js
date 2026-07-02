import crypto from 'node:crypto';
import { hashPassword, verifyPassword } from '../utils/hash.js';

export default async function usuariosRoutes(fastify) {
  const db = fastify.db;
  const ROLES = ['Administrador', 'Encargado', 'Empleado', 'Cliente'];

  function firmarTokens(usuario) {
    const access = fastify.jwt.sign(
      { sub: usuario.id_usuario, rol: usuario.rol, type: 'access' },
      { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' }
    );
    const refresh = fastify.jwt.sign(
      { sub: usuario.id_usuario, rol: usuario.rol, type: 'refresh' },
      { expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d' }
    );
    return { access, refresh };
  }

  function perfilPublico(usuario) {
    const { password_hash, ...resto } = usuario;
    return resto;
  }

  // POST /usuarios/token/  -> login
  fastify.post('/usuarios/token/', async (request, reply) => {
    const { correo, password } = request.body || {};
    if (!correo || !password) {
      return reply.code(400).send({ detail: 'Correo y contraseña son obligatorios.' });
    }
    const usuario = await db.prepare('SELECT * FROM usuarios WHERE correo = ?').get(correo);
    if (!usuario || !verifyPassword(password, usuario.password_hash)) {
      return reply.code(401).send({ detail: 'Correo o contraseña incorrectos.' });
    }
    return firmarTokens(usuario);
  });

  // POST /usuarios/token/refresh/
  fastify.post('/usuarios/token/refresh/', async (request, reply) => {
    const { refresh } = request.body || {};
    if (!refresh) return reply.code(400).send({ detail: 'Falta el token de refresco.' });
    try {
      const decoded = fastify.jwt.verify(refresh);
      if (decoded.type !== 'refresh') throw new Error('tipo inválido');
      const usuario = await db.prepare('SELECT * FROM usuarios WHERE id_usuario = ?').get(decoded.sub);
      if (!usuario) return reply.code(401).send({ detail: 'Usuario no encontrado.' });
      const access = fastify.jwt.sign(
        { sub: usuario.id_usuario, rol: usuario.rol, type: 'access' },
        { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' }
      );
      return { access };
    } catch {
      return reply.code(401).send({ detail: 'Token de refresco inválido o expirado.' });
    }
  });

  // POST /usuarios/registro/  -> alta pública, siempre como Cliente
  fastify.post('/usuarios/registro/', async (request, reply) => {
    const { nombre, correo, password, telefono } = request.body || {};
    if (!nombre || !correo || !password) {
      return reply.code(400).send({ detail: 'Nombre, correo y contraseña son obligatorios.' });
    }
    const existente = await db.prepare('SELECT id_usuario FROM usuarios WHERE correo = ?').get(correo);
    if (existente) return reply.code(409).send({ detail: 'Ya existe una cuenta con ese correo.' });

    const info = await db
      .prepare('INSERT INTO usuarios (nombre, correo, password_hash, telefono, rol) VALUES (?, ?, ?, ?, ?)')
      .run(nombre, correo, hashPassword(password), telefono || null, 'Cliente');
    const usuario = await db.prepare('SELECT * FROM usuarios WHERE id_usuario = ?').get(info.lastInsertRowid);
    return reply.code(201).send(perfilPublico(usuario));
  });

  // GET /usuarios/me/
  fastify.get('/usuarios/me/', { preHandler: fastify.authenticate }, async (request) => {
    return request.user;
  });

  // POST /usuarios/password/recuperar/
  fastify.post('/usuarios/password/recuperar/', async (request, reply) => {
    const { correo } = request.body || {};
    const usuario = await db.prepare('SELECT id_usuario FROM usuarios WHERE correo = ?').get(correo);
    // Respuesta genérica siempre, para no revelar si el correo existe.
    if (usuario) {
      const token = crypto.randomBytes(24).toString('hex');
      const expira = new Date(Date.now() + 1000 * 60 * 30).toISOString().slice(0, 19).replace('T', ' '); // 30 min, formato DATETIME de MySQL
      await db.prepare('INSERT INTO password_resets (id_usuario, token, expira) VALUES (?, ?, ?)').run(
        usuario.id_usuario,
        token,
        expira
      );
      // No hay servicio de correo conectado: se registra en consola para
      // desarrollo. En producción, aquí se dispararía el envío de e-mail.
      fastify.log.info(`Token de recuperación para ${correo}: ${token}`);
    }
    return { detail: 'Si el correo existe, se enviaron instrucciones de recuperación.' };
  });

  // ---- Gestión de usuarios (solo Administrador) ----

  fastify.get(
    '/usuarios/',
    { preHandler: [fastify.authenticate, fastify.requireRoles('Administrador')] },
    async (request) => {
      const { rol, limit, offset } = request.query;
      let sql = 'SELECT id_usuario, nombre, correo, telefono, rol, fecha_registro FROM usuarios';
      const condiciones = [];
      const params = [];
      if (rol) {
        condiciones.push('rol = ?');
        params.push(rol);
      }
      if (condiciones.length) sql += ` WHERE ${condiciones.join(' AND ')}`;
      sql += ' ORDER BY fecha_registro DESC';
      if (limit) {
        sql += ' LIMIT ?';
        params.push(Number(limit));
        if (offset) {
          sql += ' OFFSET ?';
          params.push(Number(offset));
        }
      }
      return db.prepare(sql).all(params);
    }
  );

  fastify.post(
    '/usuarios/',
    { preHandler: [fastify.authenticate, fastify.requireRoles('Administrador')] },
    async (request, reply) => {
      const { nombre, correo, password, telefono, rol } = request.body || {};
      if (!nombre || !correo || !password) {
        return reply.code(400).send({ detail: 'Nombre, correo y contraseña son obligatorios.' });
      }
      if (rol && !ROLES.includes(rol)) {
        return reply.code(400).send({ detail: `Rol inválido. Usa uno de: ${ROLES.join(', ')}` });
      }
      const existente = await db.prepare('SELECT id_usuario FROM usuarios WHERE correo = ?').get(correo);
      if (existente) return reply.code(409).send({ detail: 'Ya existe una cuenta con ese correo.' });

      const info = await db
        .prepare('INSERT INTO usuarios (nombre, correo, password_hash, telefono, rol) VALUES (?, ?, ?, ?, ?)')
        .run(nombre, correo, hashPassword(password), telefono || null, rol || 'Empleado');
      const usuario = await db.prepare('SELECT * FROM usuarios WHERE id_usuario = ?').get(info.lastInsertRowid);
      return reply.code(201).send(perfilPublico(usuario));
    }
  );

  fastify.patch(
    '/usuarios/:id/',
    { preHandler: [fastify.authenticate, fastify.requireRoles('Administrador')] },
    async (request, reply) => {
      const { id } = request.params;
      const usuario = await db.prepare('SELECT * FROM usuarios WHERE id_usuario = ?').get(id);
      if (!usuario) return reply.code(404).send({ detail: 'Usuario no encontrado.' });

      const { nombre, correo, telefono, rol, password } = request.body || {};
      if (rol && !ROLES.includes(rol)) {
        return reply.code(400).send({ detail: `Rol inválido. Usa uno de: ${ROLES.join(', ')}` });
      }
      await db.prepare(
        `UPDATE usuarios SET
           nombre = COALESCE(?, nombre),
           correo = COALESCE(?, correo),
           telefono = COALESCE(?, telefono),
           rol = COALESCE(?, rol),
           password_hash = COALESCE(?, password_hash)
         WHERE id_usuario = ?`
      ).run(nombre, correo, telefono, rol, password ? hashPassword(password) : null, id);

      const actualizado = await db.prepare('SELECT * FROM usuarios WHERE id_usuario = ?').get(id);
      return perfilPublico(actualizado);
    }
  );

  fastify.delete(
    '/usuarios/:id/',
    { preHandler: [fastify.authenticate, fastify.requireRoles('Administrador')] },
    async (request, reply) => {
      const { id } = request.params;
      const resultado = await db.prepare('DELETE FROM usuarios WHERE id_usuario = ?').run(id);
      if (resultado.changes === 0) return reply.code(404).send({ detail: 'Usuario no encontrado.' });
      return reply.code(204).send();
    }
  );
}