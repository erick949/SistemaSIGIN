import { generarTicketPdf } from '../utils/documentos.js';
import { transaccion } from '../db/index.js';

const STAFF = ['Administrador', 'Encargado', 'Empleado'];

function mapearFilaVenta(fila) {
  return {
    id_venta: fila.id_venta,
    empleado: fila.empleado_nombre || null,
    cliente: fila.cliente_nombre || null,
    productos: fila.productos || '',
    metodo_pago: fila.metodo_pago,
    total: fila.total,
    fecha: fila.fecha
  };
}

export default async function ventasRoutes(fastify) {
  const db = fastify.db;

  // Nota: SQLite concatena con `||`; en MySQL se usa CONCAT() dentro de
  // GROUP_CONCAT(... SEPARATOR ...).
  const SELECT_VENTAS = `
    SELECT
      v.id_venta, v.metodo_pago, v.total, v.fecha,
      emp.nombre AS empleado_nombre,
      cli.nombre AS cliente_nombre,
      (SELECT GROUP_CONCAT(CONCAT(p.nombre, ' x', d.cantidad) SEPARATOR ', ')
         FROM venta_detalles d JOIN productos p ON p.id_producto = d.id_producto
        WHERE d.id_venta = v.id_venta) AS productos
    FROM ventas v
    LEFT JOIN usuarios emp ON emp.id_usuario = v.id_empleado
    LEFT JOIN usuarios cli ON cli.id_usuario = v.id_cliente
  `;

  // POST /ventas/  -> registrar venta y descontar stock
  fastify.post('/ventas/', { preHandler: fastify.authenticate }, async (request, reply) => {
    const { detalles, metodo_pago, cliente } = request.body || {};
    if (!Array.isArray(detalles) || detalles.length === 0) {
      return reply.code(400).send({ detail: 'La venta debe incluir al menos un producto.' });
    }

    const esCliente = request.user.rol === 'Cliente';
    const idEmpleado = esCliente ? null : request.user.id_usuario;
    const idCliente = esCliente ? request.user.id_usuario : cliente || null;

    try {
      // Todo dentro de la transacción debe usar `tx` (la conexión atada a la
      // transacción), no `db` (que toma conexiones sueltas del pool) — así
      // la venta y el descuento de stock son realmente atómicos.
      const resultado = await transaccion(async (tx) => {
        let total = 0;
        const lineas = [];
        for (const item of detalles) {
          const producto = await tx.prepare('SELECT * FROM productos WHERE id_producto = ?').get(item.id_producto);
          if (!producto) throw new Error(`Producto ${item.id_producto} no existe.`);
          const cantidad = Number(item.cantidad) || 0;
          if (cantidad <= 0) throw new Error('La cantidad debe ser mayor a cero.');
          if (producto.stock < cantidad) throw new Error(`Stock insuficiente para "${producto.nombre}".`);
          total += producto.precio * cantidad;
          lineas.push({ id_producto: producto.id_producto, cantidad, precio_unitario: producto.precio });
        }

        const infoVenta = await tx
          .prepare('INSERT INTO ventas (id_empleado, id_cliente, metodo_pago, total) VALUES (?, ?, ?, ?)')
          .run(idEmpleado, idCliente, metodo_pago || 'Efectivo', total);

        const insertarDetalle = tx.prepare(
          'INSERT INTO venta_detalles (id_venta, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)'
        );
        const descontarStock = tx.prepare('UPDATE productos SET stock = stock - ? WHERE id_producto = ?');
        for (const l of lineas) {
          await insertarDetalle.run(infoVenta.lastInsertRowid, l.id_producto, l.cantidad, l.precio_unitario);
          await descontarStock.run(l.cantidad, l.id_producto);
        }

        return infoVenta.lastInsertRowid;
      });

      const venta = await db.prepare(SELECT_VENTAS + ' WHERE v.id_venta = ?').get(resultado);
      return reply.code(201).send(mapearFilaVenta(venta));
    } catch (err) {
      return reply.code(400).send({ detail: err.message });
    }
  });

  // GET /ventas/  -> historial completo (Administrador/Encargado)
  fastify.get(
    '/ventas/',
    { preHandler: [fastify.authenticate, fastify.requireRoles('Administrador', 'Encargado')] },
    async (request) => {
      const { fecha, limit, offset } = request.query;
      let sql = SELECT_VENTAS;
      const params = [];
      if (fecha) {
        sql += ' WHERE DATE(v.fecha) = DATE(?)';
        params.push(fecha);
      }
      sql += ' ORDER BY v.fecha DESC';
      if (limit) {
        sql += ' LIMIT ?';
        params.push(Number(limit));
        if (offset) {
          sql += ' OFFSET ?';
          params.push(Number(offset));
        }
      }
      const filas = await db.prepare(sql).all(params);
      return filas.map(mapearFilaVenta);
    }
  );

  // GET /ventas/mias/  -> historial de compras del cliente autenticado
  fastify.get('/ventas/mias/', { preHandler: fastify.authenticate }, async (request) => {
    const filas = await db
      .prepare(SELECT_VENTAS + ' WHERE v.id_cliente = ? ORDER BY v.fecha DESC')
      .all(request.user.id_usuario);
    return filas.map(mapearFilaVenta);
  });

  // GET /ventas/:id/
  fastify.get('/ventas/:id/', { preHandler: fastify.authenticate }, async (request, reply) => {
    const ventaCruda = await db.prepare('SELECT id_cliente FROM ventas WHERE id_venta = ?').get(request.params.id);
    if (!ventaCruda) return reply.code(404).send({ detail: 'Venta no encontrada.' });

    const venta = await db.prepare(SELECT_VENTAS + ' WHERE v.id_venta = ?').get(request.params.id);
    const esPropietario = ventaCruda.id_cliente === request.user.id_usuario;
    if (!STAFF.includes(request.user.rol) && !esPropietario) {
      return reply.code(403).send({ detail: 'No tienes acceso a esta venta.' });
    }
    const detalles = await db
      .prepare(
        `SELECT p.nombre, d.cantidad, d.precio_unitario
           FROM venta_detalles d JOIN productos p ON p.id_producto = d.id_producto
          WHERE d.id_venta = ?`
      )
      .all(request.params.id);
    return { ...mapearFilaVenta(venta), detalles };
  });

  // GET /ventas/:id/ticket/  -> PDF (acepta ?token= porque se abre con <a href>)
  fastify.get(
    '/ventas/:id/ticket/',
    { preHandler: fastify.authenticateFromQueryOrHeader },
    async (request, reply) => {
      const venta = await db.prepare('SELECT * FROM ventas WHERE id_venta = ?').get(request.params.id);
      if (!venta) return reply.code(404).send({ detail: 'Venta no encontrada.' });

      if (!STAFF.includes(request.user.rol) && venta.id_cliente !== request.user.id_usuario) {
        return reply.code(403).send({ detail: 'No tienes acceso a este ticket.' });
      }

      const ventaCompleta = await db.prepare(SELECT_VENTAS + ' WHERE v.id_venta = ?').get(request.params.id);
      const detalles = await db
        .prepare(
          `SELECT p.nombre, d.cantidad, d.precio_unitario
             FROM venta_detalles d JOIN productos p ON p.id_producto = d.id_producto
            WHERE d.id_venta = ?`
        )
        .all(request.params.id);

      generarTicketPdf(reply, ventaCompleta, detalles);
      return reply;
    }
  );
}