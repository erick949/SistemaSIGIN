// Lista de productos con existencias bajas, mostrada en el dashboard de admin.
import LeafStockMeter from '../common/LeafStockMeter';

export default function LowStockList({ productos = [] }) {
  if (productos.length === 0) {
    return <p className="table-empty">No hay productos con stock bajo. ¡Buen trabajo!</p>;
  }
  return (
    <ul className="low-stock-list">
      {productos.map((p) => (
        <li key={p.id_producto} className="low-stock-list__item">
          <span>{p.nombre}</span>
          <LeafStockMeter stock={p.stock} />
        </li>
      ))}
    </ul>
  );
}
