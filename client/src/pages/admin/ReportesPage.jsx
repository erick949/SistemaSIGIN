// Reportes administrativos (2.11.6): KPIs, ganancias por mes, más vendidos,
// alertas de inventario y exportación a PDF/Excel.
import { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import reporteService from '../../services/reporteService';
import KpiCard from '../../components/dashboard/KpiCard';
import ReportChart from '../../components/reportes/ReportChart';
import TopSellingList from '../../components/reportes/TopSellingList';
import InventoryAlerts from '../../components/reportes/InventoryAlerts';
import Button from '../../components/common/Button';
import { formatCurrency } from '../../utils/formatCurrency';

export default function ReportesPage() {
  const [periodo, setPeriodo] = useState('mes');
  const { datos: resumen, cargando } = useFetch(() => reporteService.resumen({ periodo }), [periodo]);

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">Administración</span>
          <h3>Reportes administrativos</h3>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
            className="product-toolbar__select"
          >
            <option value="mes">Este mes</option>
            <option value="semestre">Ene – Jun</option>
            <option value="anio">Todo el año</option>
          </select>
          <a href={reporteService.exportarUrl('pdf', { periodo })} target="_blank" rel="noreferrer">
            <Button variant="secondary">↓ Exportar PDF</Button>
          </a>
          <a href={reporteService.exportarUrl('excel', { periodo })} target="_blank" rel="noreferrer">
            <Button variant="secondary">↓ Exportar Excel</Button>
          </a>
        </div>
      </div>

      <div className="grid grid--kpis" style={{ marginBottom: 'var(--space-5)' }}>
        <KpiCard label="Ganancias totales" value={cargando ? '…' : formatCurrency(resumen?.ganancias_totales)} />
        <KpiCard label="Plantas vendidas" value={cargando ? '…' : resumen?.plantas_vendidas ?? 0} />
        <KpiCard label="Empleado del mes" value={cargando ? '…' : resumen?.empleado_top || '—'} />
      </div>

      <div className="grid grid--2col" style={{ marginBottom: 'var(--space-5)' }}>
        <div className="card">
          <p className="card__title">Ganancias por mes</p>
          <p className="card__subtitle">Comparativo del periodo seleccionado</p>
          <ReportChart data={resumen?.ganancias_por_mes || []} />
        </div>
        <div className="card">
          <p className="card__title">Plantas más vendidas</p>
          <TopSellingList productos={resumen?.mas_vendidos || []} />
        </div>
      </div>

      <div className="card">
        <p className="card__title">Alertas de inventario</p>
        <p className="card__subtitle">Stock bajo y productos próximos a caducar</p>
        <InventoryAlerts alertas={resumen?.alertas_inventario || []} />
      </div>
    </div>
  );
}
