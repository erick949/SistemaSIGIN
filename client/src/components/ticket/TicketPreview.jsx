// Vista previa/impresión del ticket de venta generado (folio, partidas, total).
import { formatDateTime } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';

export default function TicketPreview({ venta, negocio = {} }) {
  if (!venta) return null;
  const subtotal = venta.detalles.reduce((s, d) => s + d.subtotal, 0);
  const iva = subtotal * 0.16;
  const total = subtotal + iva;

  return (
    <div className="ticket">
      <div className="ticket__paper">
        <h3 className="ticket__brand">SIG<span>IN</span></h3>
        <p className="ticket__negocio">
          {negocio.nombreVivero || 'Invernadero Los Girasoles'}<br />
          {negocio.direccion || 'Av. Reforma 186, Local 3, CDMX'}<br />
          {negocio.telefono ? `Tel. ${negocio.telefono}` : 'Tel. 55 1234 5678'}
        </p>
        <hr className="ticket__divider" />
        <div className="ticket__meta">
          <div><span>Folio</span><span>#{String(venta.id_venta).padStart(5, '0')}</span></div>
          <div><span>Fecha</span><span>{formatDateTime(venta.fecha)}</span></div>
          <div><span>Atendió</span><span>{venta.atendio}</span></div>
          <div><span>Cliente</span><span>{venta.cliente || 'Mostrador'}</span></div>
        </div>
        <hr className="ticket__divider" />
        <table className="ticket__table">
          <thead>
            <tr><th>Producto</th><th>Cant.</th><th>P. unit.</th><th>Subt.</th></tr>
          </thead>
          <tbody>
            {venta.detalles.map((d) => (
              <tr key={d.id_producto}>
                <td>{d.nombre}</td>
                <td>{d.cantidad}</td>
                <td>{formatCurrency(d.precio)}</td>
                <td>{formatCurrency(d.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <hr className="ticket__divider" />
        <div className="ticket__totals">
          <div><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
          <div><span>IVA (16%)</span><span>{formatCurrency(iva)}</span></div>
          <div className="ticket__total"><span>Total</span><span>{formatCurrency(total)}</span></div>
        </div>
        <p className="ticket__pago">Método de pago: {venta.metodo_pago}</p>
        <p className="ticket__gracias">¡Gracias por su preferencia!</p>
        <p className="ticket__leyenda">{negocio.leyenda || 'Conserve su ticket para cualquier aclaración.'}</p>
      </div>
    </div>
  );
}
