// Ranking de productos más vendidos, mostrado en Reportes.
export default function TopSellingList({ productos = [] }) {
  return (
    <ol className="top-selling-list">
      {productos.map((p, i) => (
        <li key={p.id_producto || i}>
          <span className="top-selling-list__rank">{i + 1}</span>
          {p.nombre}
        </li>
      ))}
    </ol>
  );
}
