export default async function productosRoutes(fastify) {
  const db = fastify.db;
  const puedeEscribir = fastify.requireRoles('Administrador', 'Encargado');

  // GET /productos/  -> catálogo, visible para cualquier usuario autenticado
  // (staff lo usa en Gestión de productos/ventas, Cliente lo usa como catálogo).
  fastify.get('/productos/', { preHandler: fastify.authenticate }, async (request) => {
    const { categoria, busqueda, limit, offset } = request.query;
    let sql = 'SELECT * FROM productos WHERE activo = 1';
    const params = [];
    if (categoria) {
      sql += ' AND categoria = ?';
      params.push(categoria);
    }
    if (busqueda) {
      sql += ' AND nombre LIKE ?';
      params.push(`%${busqueda}%`);
    }
    sql += ' ORDER BY nombre ASC';
    if (limit) {
      sql += ' LIMIT ?';
      params.push(Number(limit));
      if (offset) {
        sql += ' OFFSET ?';
        params.push(Number(offset));
      }
    }
    return db.prepare(sql).all(params);
  });

  // GET /productos/stock-bajo/?umbral=
  fastify.get(
    '/productos/stock-bajo/',
    { preHandler: [fastify.authenticate, fastify.requireRoles('Administrador', 'Encargado')] },
    async (request) => {
      const umbral = Number(request.query.umbral) || 15;
      return db
        .prepare('SELECT * FROM productos WHERE activo = 1 AND stock <= ? ORDER BY stock ASC')
        .all(umbral);
    }
  );

  // GET /productos/categorias/
  fastify.get('/productos/categorias/', { preHandler: fastify.authenticate }, async () => {
    const filas = await db.prepare('SELECT DISTINCT categoria FROM productos WHERE activo = 1 ORDER BY categoria').all();
    return filas.map((f) => f.categoria);
  });

  // GET /productos/:id/
  fastify.get('/productos/:id/', { preHandler: fastify.authenticate }, async (request, reply) => {
    const producto = await db.prepare('SELECT * FROM productos WHERE id_producto = ?').get(request.params.id);
    if (!producto) return reply.code(404).send({ detail: 'Producto no encontrado.' });
    return producto;
  });

  // POST /productos/
  fastify.post(
    '/productos/',
    { preHandler: [fastify.authenticate, puedeEscribir] },
    async (request, reply) => {
      const { nombre, categoria, precio, stock, umbral_stock, descripcion, imagen_url, fecha_caducidad } =
        request.body || {};
      if (!nombre || !categoria || precio == null) {
        return reply.code(400).send({ detail: 'Nombre, categoría y precio son obligatorios.' });
      }
      const info = await db
        .prepare(
          `INSERT INTO productos (nombre, categoria, precio, stock, umbral_stock, descripcion, imagen_url, fecha_caducidad)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          nombre,
          categoria,
          Number(precio),
          Number(stock) || 0,
          Number(umbral_stock) || 15,
          descripcion || null,
          imagen_url || null,
          fecha_caducidad || null
        );
      const producto = await db.prepare('SELECT * FROM productos WHERE id_producto = ?').get(info.lastInsertRowid);
      return reply.code(201).send(producto);
    }
  );

  // PATCH /productos/:id/
  fastify.patch(
    '/productos/:id/',
    { preHandler: [fastify.authenticate, puedeEscribir] },
    async (request, reply) => {
      const { id } = request.params;
      const existente = await db.prepare('SELECT * FROM productos WHERE id_producto = ?').get(id);
      if (!existente) return reply.code(404).send({ detail: 'Producto no encontrado.' });

      const { nombre, categoria, precio, stock, umbral_stock, descripcion, imagen_url, fecha_caducidad } =
        request.body || {};
      await db.prepare(
        `UPDATE productos SET
           nombre = COALESCE(?, nombre),
           categoria = COALESCE(?, categoria),
           precio = COALESCE(?, precio),
           stock = COALESCE(?, stock),
           umbral_stock = COALESCE(?, umbral_stock),
           descripcion = COALESCE(?, descripcion),
           imagen_url = COALESCE(?, imagen_url),
           fecha_caducidad = COALESCE(?, fecha_caducidad)
         WHERE id_producto = ?`
      ).run(
        nombre,
        categoria,
        precio == null ? null : Number(precio),
        stock == null ? null : Number(stock),
        umbral_stock == null ? null : Number(umbral_stock),
        descripcion,
        imagen_url,
        fecha_caducidad,
        id
      );
      return await db.prepare('SELECT * FROM productos WHERE id_producto = ?').get(id);
    }
  );

  // DELETE /productos/:id/  -> baja lógica (activo = 0)
  fastify.delete(
    '/productos/:id/',
    { preHandler: [fastify.authenticate, puedeEscribir] },
    async (request, reply) => {
      const resultado = await db.prepare('UPDATE productos SET activo = 0 WHERE id_producto = ?').run(request.params.id);
      if (resultado.changes === 0) return reply.code(404).send({ detail: 'Producto no encontrado.' });
      return reply.code(204).send();
    }
  );
}