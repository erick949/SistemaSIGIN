// Gráfico de ganancias por mes para la vista de Reportes administrativos.
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function ReportChart({ data, dataKey = 'ganancia', xKey = 'mes' }) {
  if (!data || data.length === 0) {
    return <div className="table-empty">No hay datos de ganancias para el periodo seleccionado.</div>;
  }
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e3e0d2" />
        <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: '#6f7c72' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#6f7c72' }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e3e0d2', fontSize: 13 }} />
        <Line type="monotone" dataKey={dataKey} stroke="#8aa63c" strokeWidth={3} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
