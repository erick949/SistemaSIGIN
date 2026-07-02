// Decoradores de autenticación y autorización por rol, reutilizados por
// todas las rutas. Usa @fastify/jwt ya registrado en app.js con el
// namespace 'access' (ver app.js) para verificar el access token.
import fp from 'fastify-plugin';

async function authPlugin(fastify) {
  fastify.decorate('authenticate', async function (request, reply) {
    try {
      const decoded = await request.jwtVerify();
      if (decoded.type !== 'access') {
        return reply.code(401).send({ detail: 'Token inválido para esta operación.' });
      }
      const usuario = fastify.db
        .prepare('SELECT id_usuario, nombre, correo, rol, telefono, fecha_registro FROM usuarios WHERE id_usuario = ?')
        .get(decoded.sub);
      if (!usuario) {
        return reply.code(401).send({ detail: 'El usuario asociado al token ya no existe.' });
      }
      request.user = usuario;
    } catch (err) {
      return reply.code(401).send({ detail: 'Credenciales no válidas o token expirado.' });
    }
  });

  // Igual que 'authenticate' pero también acepta el token vía ?token=
  // querystring, necesario para enlaces <a href> de descarga (ticket PDF,
  // exportación de reportes) donde el navegador no manda el header Authorization.
  fastify.decorate('authenticateFromQueryOrHeader', async function (request, reply) {
    if (!request.headers.authorization && request.query.token) {
      request.headers.authorization = `Bearer ${request.query.token}`;
    }
    return fastify.authenticate(request, reply);
  });

  fastify.decorate('requireRoles', function (...roles) {
    return async function (request, reply) {
      if (!request.user) {
        return reply.code(401).send({ detail: 'No autenticado.' });
      }
      if (!roles.includes(request.user.rol)) {
        return reply.code(403).send({ detail: 'No tienes permisos para realizar esta acción.' });
      }
    };
  });
}

export default fp(authPlugin);
