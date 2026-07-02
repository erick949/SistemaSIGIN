// Panel principal de administrador (2.11.2): KPIs, ventas por semana, stock
// bajo, empleado con más ventas y últimas ventas registradas.
import useFetch from '../../hooks/useFetch';
import reporteService from '../../services/reporteService';
import ventaService from '../../services/ventaService';
import KpiCard from '../../components/dashboard/KpiCard';
import SalesChart from '../../components/dashboard/SalesChart';
import LowStockList from '../../components/dashboard/LowStockList';
import Table from '../../components/common/Table';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

export default function AdminDashboardPage() {
  const { datos: resumen, cargando: cargandoResumen } = useFetch(() => reporteService.resumen(), []);
  const { datos: ventas, cargando: cargandoVentas } = useFetch(() => ventaService.listar({ limit: 5 }), []);

  const columnas = [
    { key: 'id_venta', header: 'Folio', render: (v) => `#${String(v.id_venta).padStart(5, '0')}` },
    { key: 'empleado', header: 'Empleado' },
    { key: 'cliente', header: 'Cliente' },
    { key: 'productos', header: 'Productos' },
    { key: 'total', header: 'Total', render: (v) => formatCurrency(v.total), align: 'right' },
    { key: 'fecha', header: 'Hora', render: (v) => formatDateTime(v.fecha) }
  ];

  return (
    <div>
      <div className="grid grid--kpis" style={{ marginBottom: 'var(--space-5)' }}>
        <KpiCard label="Ganancias totales (mes)" value={cargandoResumen ? '…' : formatCurrency(resumen?.ganancias_mes)} />
        <KpiCard label="Ventas de hoy" value={cargandoResumen ? '…' : resumen?.ventas_hoy ?? 0} />
        <KpiCard label="Productos con stock bajo" value={cargandoResumen ? '…' : resumen?.stock_bajo_total ?? 0} tone="negative" trend={resumen?.stock_bajo_total ? 'Requieren atención' : null} />
        <KpiCard label="Empleado con más ventas" value={cargandoResumen ? '…' : resumen?.empleado_top || '—'} />
      </div>

      <div className="grid grid--2col" style={{ marginBottom: 'var(--space-5)' }}>
        <div className="card">
          <p className="card__title">Ventas por semana</p>
          <p className="card__subtitle">Unidades vendidas, últimos 7 días</p>
          <SalesChart data={resumen?.ventas_semana || []} dataKey="unidades" xKey="dia" />
        </div>
        <div className="card">
          <p className="card__title">Stock bajo</p>
          <p className="card__subtitle">Productos que requieren reabastecimiento</p>
          <LowStockList productos={resumen?.stock_bajo || []} />
        </div>
      </div>

      <div className="card">
        <p className="card__title">Últimas ventas registradas</p>
        <Table
          columns={columnas}
          data={ventas?.results || ventas || []}
          keyField="id_venta"
          emptyMessage={cargandoVentas ? 'Cargando ventas…' : 'Aún no hay ventas registradas.'}
        />
      </div>
    </div>
  );
}
