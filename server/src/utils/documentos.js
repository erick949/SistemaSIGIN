import PDFDocument from 'pdfkit';

// Genera el PDF de un ticket de venta y lo transmite directo a la respuesta.
export function generarTicketPdf(reply, venta, detalles) {
  const doc = new PDFDocument({ size: 'A5', margin: 36 });
  reply.header('Content-Type', 'application/pdf');
  reply.header('Content-Disposition', `inline; filename="ticket-${venta.id_venta}.pdf"`);
  doc.pipe(reply.raw);

  doc.fontSize(18).text('SIGIN', { align: 'center' });
  doc.fontSize(10).text('Comprobante de venta', { align: 'center' });
  doc.moveDown();
  doc.fontSize(11).text(`Folio: #${String(venta.id_venta).padStart(5, '0')}`);
  doc.text(`Fecha: ${venta.fecha}`);
  doc.text(`Cliente: ${venta.cliente_nombre || 'Mostrador'}`);
  doc.text(`Atendió: ${venta.empleado_nombre || '—'}`);
  doc.text(`Método de pago: ${venta.metodo_pago}`);
  doc.moveDown();

  doc.fontSize(11).text('Productos', { underline: true });
  detalles.forEach((d) => {
    doc.text(
      `${d.cantidad} x ${d.nombre}  —  $${d.precio_unitario.toFixed(2)}  =  $${(d.cantidad * d.precio_unitario).toFixed(2)}`
    );
  });
  doc.moveDown();
  doc.fontSize(13).text(`Total: $${venta.total.toFixed(2)}`, { align: 'right' });
  doc.moveDown();
  doc.fontSize(9).fillColor('gray').text('Gracias por tu compra en SIGIN.', { align: 'center' });

  doc.end();
}

// Exportación de reportes: PDF sencillo con las secciones del resumen.
export function generarReportePdf(reply, resumen, periodo) {
  const doc = new PDFDocument({ margin: 40 });
  reply.header('Content-Type', 'application/pdf');
  reply.header('Content-Disposition', `attachment; filename="reporte-sigin-${periodo}.pdf"`);
  doc.pipe(reply.raw);

  doc.fontSize(20).text('SIGIN — Reporte administrativo', { align: 'center' });
  doc.fontSize(11).fillColor('gray').text(`Periodo: ${periodo}`, { align: 'center' });
  doc.moveDown();

  doc.fillColor('black').fontSize(13).text('Resumen general', { underline: true });
  doc.fontSize(11);
  doc.text(`Ganancias totales: $${(resumen.ganancias_totales ?? 0).toFixed(2)}`);
  doc.text(`Plantas vendidas: ${resumen.plantas_vendidas ?? 0}`);
  doc.text(`Empleado del mes: ${resumen.empleado_top || '—'}`);
  doc.moveDown();

  doc.fontSize(13).text('Ganancias por mes', { underline: true });
  doc.fontSize(11);
  (resumen.ganancias_por_mes || []).forEach((m) => doc.text(`${m.mes}: $${Number(m.ganancias).toFixed(2)}`));
  doc.moveDown();

  doc.fontSize(13).text('Productos más vendidos', { underline: true });
  doc.fontSize(11);
  (resumen.mas_vendidos || []).forEach((p) => doc.text(`${p.nombre}: ${p.unidades} unidades`));
  doc.moveDown();

  doc.fontSize(13).text('Alertas de inventario', { underline: true });
  doc.fontSize(11);
  (resumen.alertas_inventario || []).forEach((a) => doc.text(`${a.nombre} — ${a.motivo}`));

  doc.end();
}

// Exportación en Excel: se genera CSV (delimitado por comas), que Excel abre
// de forma nativa. Es la forma más simple de exportar tabular sin añadir
// dependencias pesadas de generación de .xlsx.
export function generarReporteCsv(reply, resumen, periodo) {
  const filas = [];
  filas.push(['Reporte SIGIN', periodo]);
  filas.push([]);
  filas.push(['Ganancias totales', (resumen.ganancias_totales ?? 0).toFixed(2)]);
  filas.push(['Plantas vendidas', resumen.plantas_vendidas ?? 0]);
  filas.push(['Empleado del mes', resumen.empleado_top || '']);
  filas.push([]);
  filas.push(['Ganancias por mes']);
  filas.push(['Mes', 'Ganancias']);
  (resumen.ganancias_por_mes || []).forEach((m) => filas.push([m.mes, m.ganancias]));
  filas.push([]);
  filas.push(['Productos más vendidos']);
  filas.push(['Producto', 'Unidades']);
  (resumen.mas_vendidos || []).forEach((p) => filas.push([p.nombre, p.unidades]));
  filas.push([]);
  filas.push(['Alertas de inventario']);
  filas.push(['Producto', 'Motivo']);
  (resumen.alertas_inventario || []).forEach((a) => filas.push([a.nombre, a.motivo]));

  const csv = filas.map((fila) => fila.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');

  reply.header('Content-Type', 'text/csv; charset=utf-8');
  reply.header('Content-Disposition', `attachment; filename="reporte-sigin-${periodo}.csv"`);
  reply.send(csv);
}
