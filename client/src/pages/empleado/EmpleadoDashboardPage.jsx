// Dashboard de empleado (2.11.2, pantalla de empleado): resumen de sus
// ventas del día y accesos rápidos a Registrar venta.
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import ventaService from '../../services/ventaService';
import Button from '../../components/common/Button';
import Table from '../../components/common/Table';
import Chip from '../../components/common/Chip';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

export default function EmpleadoDashboardPage() {
  const { datos, cargando } = useFetch(() => ventaService.misVentas(), []);
  const ventas = datos?.results || datos || [];
  const totalHoy = ventas.reduce((s, v) => s + Number(v.total), 0);

  const columnas = [
    { key: 'id_venta', header: 'Folio', render: (v) => `#${String(v.id_venta).padStart(5, '0')}` },
    { key: 'cliente', header: 'Cliente', render: (v) => v.cliente || 'Mostrador' },
    { key: 'productos', header: 'Productos' },
    { key: 'total', header: 'Total', render: (v) => formatCurrency(v.total), align: 'right' },
    { key: 'fecha', header: 'Hora', render: (v) => formatDateTime(v.fecha) },
    { key: 'ticket', header: 'Ticket', render: () => <Chip tone="success">Impreso</Chip> }
  ];

  return (
    <div>
      <div className="card" style={{ background: 'var(--color-sidebar)', color: '#fff', marginBottom: 'var(--space-5)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ color: '#fff' }}>¿Listo para una nueva venta?</h3>
          <p style={{ color: '#cfd9cd', margin: 0 }}>Registra los productos, calcula el total automáticamente y emite el ticket de compra en segundos.</p>
        </div>
        <Link to="/empleado/registrar-venta"><Button>+ Nueva venta</Button></Link>
      </div>

      <div className="grid grid--kpis" style={{ marginBottom: 'var(--space-5)' }}>
        <div className="card">
          <span className="kpi-card__label">Ventas realizadas hoy</span>
          <span className="kpi-card__value">{ventas.length}</span>
        </div>
        <div className="card">
          <span className="kpi-card__label">Total vendido hoy</span>
          <span className="kpi-card__value">{formatCurrency(totalHoy)}</span>
        </div>
      </div>

      <div className="card">
        <p className="card__title">Mis ventas de hoy</p>
        <Table
          columns={columnas}
          data={ventas}
          keyField="id_venta"
          emptyMessage={cargando ? 'Cargando ventas…' : 'Aún no registras ventas hoy.'}
        />
      </div>
    </div>
  );
}
