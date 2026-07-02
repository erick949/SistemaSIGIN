import { generarReportePdf, generarReporteCsv } from '../utils/documentos.js';

// Traduce el parámetro `periodo` del cliente (mes | semestre | anio) a una
// condición SQL sobre v.fecha.
function condicionPeriodo(periodo) {
  switch (periodo) {
    case 'semestre':
      return "v.fecha >= date('now','start of year') AND v.fecha < date('now','start of year','+6 months')";
    case 'anio':
      return "v.fecha >= date('now','start of year')";
    case 'mes':
    default:
      return "v.fecha >= date('now','start of month')";
  }
}

export default async function reportesRoutes(fastify) {
  const db = fastify.db;
  const soloAdmin = [fastify.authenticate, fastify.requireRoles('Administrador')];

  function construirResumen(periodo = 'mes') {
    const cond = condicionPeriodo(periodo);

    const gananciasMes = db
      .prepare("SELECT COALESCE(SUM(total),0) AS t FROM ventas WHERE fecha >= date('now','start of month')")
      .get().t;

    const gananciasTotales = db
      .prepare(`SELECT COALESCE(SUM(v.total),0) AS t FROM ventas v WHERE ${cond}`)
      .get().t;

    const ventasHoy = db
      .prepare("SELECT COUNT(*) AS n FROM ventas WHERE date(fecha) = date('now')")
      .get().n;

    const plantasVendidas = db
      .prepare(
        `SELECT COALESCE(SUM(d.cantidad),0) AS n
           FROM venta_detalles d JOIN ventas v ON v.id_venta = d.id_venta
          WHERE ${cond}`
      )
      .get().n;

    const stockBajo = db
      .prepare('SELECT * FROM productos WHERE activo = 1 AND stock <= umbral_stock ORDER BY stock ASC')
      .all();

    const empleadoTopFila = db
      .prepare(
        `SELECT u.nombre, COUNT(*) AS ventas
           FROM ventas v JOIN usuarios u ON u.id_usuario = v.id_empleado
          WHERE ${cond}
          GROUP BY v.id_empleado ORDER BY ventas DESC LIMIT 1`
      )
      .get();

    const ventasSemana = db
      .prepare(
        `SELECT strftime('%w', v.fecha) AS dow, SUM(d.cantidad) AS unidades
           FROM venta_detalles d JOIN ventas v ON v.id_venta = d.id_venta
          WHERE v.fecha >= date('now','-6 days')
          GROUP BY dow`
      )
      .all();
    const nombresDias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const mapaSemana = new Map(ventasSemana.map((f) => [f.dow, f.unidades]));
    const ventasSemanaCompleta = Array.from({ length: 7 }, (_, i) => {
      const idx = String((new Date().getDay() - 6 + i + 7) % 7);
      return { dia: nombresDias[Number(idx)], unidades: mapaSemana.get(idx) || 0 };
    });

    const gananciasPorMes = db
      .prepare(
        `SELECT strftime('%Y-%m', fecha) AS mes, SUM(total) AS ganancias
           FROM ventas
          WHERE fecha >= date('now','-6 months')
          GROUP BY mes ORDER BY mes ASC`
      )
      .all();

    const masVendidos = db
      .prepare(
        `SELECT p.nombre, SUM(d.cantidad) AS unidades
           FROM venta_detalles d
           JOIN productos p ON p.id_producto = d.id_producto
           JOIN ventas v ON v.id_venta = d.id_venta
          WHERE ${cond}
          GROUP BY p.id_producto ORDER BY unidades DESC LIMIT 5`
      )
      .all();

    const alertasInventario = [
      ...stockBajo.map((p) => ({ nombre: p.nombre, motivo: `Stock bajo (${p.stock} unidades)` })),
      ...db
        .prepare(
          "SELECT nombre, fecha_caducidad FROM productos WHERE activo = 1 AND fecha_caducidad IS NOT NULL AND fecha_caducidad <= date('now','+30 days')"
        )
        .all()
        .map((p) => ({ nombre: p.nombre, motivo: `Próximo a caducar (${p.fecha_caducidad})` }))
    ];

    return {
      ganancias_mes: gananciasMes,
      ganancias_totales: gananciasTotales,
      ventas_hoy: ventasHoy,
      plantas_vendidas: plantasVendidas,
      stock_bajo_total: stockBajo.length,
      stock_bajo: stockBajo,
      empleado_top: empleadoTopFila?.nombre || null,
      ventas_semana: ventasSemanaCompleta,
      ganancias_por_mes: gananciasPorMes,
      mas_vendidos: masVendidos,
      alertas_inventario: alertasInventario
    };
  }

  // GET /reportes/resumen/?periodo=
  fastify.get('/reportes/resumen/', { preHandler: soloAdmin }, async (request) => {
    return construirResumen(request.query.periodo);
  });

  // GET /reportes/ventas-periodo/
  fastify.get('/reportes/ventas-periodo/', { preHandler: soloAdmin }, async (request) => {
    const cond = condicionPeriodo(request.query.periodo);
    return db
      .prepare(
        `SELECT date(v.fecha) AS fecha, COUNT(*) AS ventas, SUM(v.total) AS total
           FROM ventas v WHERE ${cond} GROUP BY date(v.fecha) ORDER BY fecha ASC`
      )
      .all();
  });

  // GET /reportes/mas-vendidos/
  fastify.get('/reportes/mas-vendidos/', { preHandler: soloAdmin }, async (request) => {
    return construirResumen(request.query.periodo).mas_vendidos;
  });

  // GET /reportes/alertas-inventario/
  fastify.get('/reportes/alertas-inventario/', { preHandler: soloAdmin }, async () => {
    return construirResumen().alertas_inventario;
  });

  // GET /reportes/exportar/:formato/  (acepta ?token= por ser un <a href>)
  fastify.get(
    '/reportes/exportar/:formato/',
    { preHandler: [fastify.authenticateFromQueryOrHeader, fastify.requireRoles('Administrador')] },
    async (request, reply) => {
      const { formato } = request.params;
      const periodo = request.query.periodo || 'mes';
      const resumen = construirResumen(periodo);

      if (formato === 'pdf') {
        generarReportePdf(reply, resumen, periodo);
        return reply;
      }
      if (formato === 'excel') {
        generarReporteCsv(reply, resumen, periodo);
        return reply;
      }
      return reply.code(400).send({ detail: 'Formato no soportado. Usa "pdf" o "excel".' });
    }
  );
}
