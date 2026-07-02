// Tarjeta de producto para el catálogo del cliente (portal responsivo/móvil).
import { formatCurrency } from '../../utils/formatCurrency';

export default function ProductCatalogCard({ producto, onAgregar }) {
  const disponible = producto.stock > 5;
  const ultimasPiezas = producto.stock > 0 && producto.stock <= 5;

  return (
    <div className="catalog-card">
      <div className="catalog-card__thumb" aria-hidden="true">
        <span className="catalog-card__leaf" />
      </div>
      <span className="catalog-card__name">{producto.nombre}</span>
      <div className="catalog-card__row">
        <span className="catalog-card__price">{formatCurrency(producto.precio)}</span>
        {producto.stock === 0 && <span className="chip chip--danger">Agotado</span>}
        {ultimasPiezas && <span className="chip chip--warning">Últimas piezas</span>}
        {disponible && <span className="chip chip--success">Disponible</span>}
      </div>
      <button className="catalog-card__add" disabled={producto.stock === 0} onClick={() => onAgregar(producto)}>
        + Agregar
      </button>
    </div>
  );
}
