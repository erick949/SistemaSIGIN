// Alertas de inventario (stock bajo / próximo a caducar) para Reportes.
export default function InventoryAlerts({ alertas = [] }) {
  if (alertas.length === 0) {
    return <p className="table-empty">Sin alertas de inventario por ahora.</p>;
  }
  return (
    <ul className="inventory-alerts">
      {alertas.map((a) => (
        <li key={a.id_producto}>
          <span>{a.nombre}</span>
          <span className="inventory-alerts__days">{a.dias} días</span>
        </li>
      ))}
    </ul>
  );
}
