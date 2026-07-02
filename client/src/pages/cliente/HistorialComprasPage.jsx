// Historial de compras del cliente: ventas anteriores con acceso al ticket.
import useFetch from '../../hooks/useFetch';
import ventaService from '../../services/ventaService';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

export default function HistorialComprasPage() {
  const { datos, cargando } = useFetch(() => ventaService.misVentas(), []);
  const compras = datos?.results || datos || [];

  if (cargando) return <p className="table-empty">Cargando tu historial…</p>;
  if (compras.length === 0) return <p className="table-empty">Aún no tienes compras registradas.</p>;

  return (
    <ul className="cart-panel__list" style={{ maxHeight: 'none' }}>
      {compras.map((c) => (
        <li key={c.id_venta} className="cart-panel__item">
          <div>
            <span className="cart-panel__name">Folio #{String(c.id_venta).padStart(5, '0')}</span>
            <span className="cart-panel__qty">{formatDateTime(c.fecha)}</span>
          </div>
          <div className="cart-panel__right">
            <a href={ventaService.ticketPdfUrl(c.id_venta)} target="_blank" rel="noreferrer">
              {formatCurrency(c.total)}
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
