// Tarjeta de indicador clave (KPI) para los dashboards de administrador/empleado.
export default function KpiCard({ label, value, trend, tone = 'neutral' }) {
  return (
    <div className="card kpi-card">
      <span className="kpi-card__label">{label}</span>
      <span className="kpi-card__value">{value}</span>
      {trend && <span className={`kpi-card__trend kpi-card__trend--${tone}`}>{trend}</span>}
    </div>
  );
}
