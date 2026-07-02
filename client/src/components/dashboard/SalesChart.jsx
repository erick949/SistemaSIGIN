// Gráfico de barras de ventas/ganancias por periodo (usa recharts).
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function SalesChart({ data, dataKey = 'total', xKey = 'label', height = 220 }) {
  if (!data || data.length === 0) {
    return <div className="table-empty">Aún no hay datos suficientes para graficar.</div>;
  }
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e3e0d2" />
        <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: '#6f7c72' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#6f7c72' }} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ fill: 'rgba(138,166,60,0.08)' }}
          contentStyle={{ borderRadius: 10, border: '1px solid #e3e0d2', fontSize: 13 }}
        />
        <Bar dataKey={dataKey} radius={[6, 6, 0, 0]} fill="#5c7a2f" />
      </BarChart>
    </ResponsiveContainer>
  );
}
