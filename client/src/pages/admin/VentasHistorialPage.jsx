// Historial de ventas (administrador): todas las ventas con filtro por fecha.
import { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import ventaService from '../../services/ventaService';
import Table from '../../components/common/Table';
import Chip from '../../components/common/Chip';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

export default function VentasHistorialPage() {
  const [fecha, setFecha] = useState('');
  const { datos, cargando } = useFetch(() => ventaService.listar(fecha ? { fecha } : {}), [fecha]);
  const ventas = datos?.results || datos || [];

  const columnas = [
    { key: 'id_venta', header: 'Folio', render: (v) => `#${String(v.id_venta).padStart(5, '0')}` },
    { key: 'empleado', header: 'Empleado' },
    { key: 'cliente', header: 'Cliente', render: (v) => v.cliente || 'Mostrador' },
    { key: 'metodo_pago', header: 'Pago', render: (v) => <Chip>{v.metodo_pago}</Chip> },
    { key: 'total', header: 'Total', render: (v) => formatCurrency(v.total), align: 'right' },
    { key: 'fecha', header: 'Fecha', render: (v) => formatDateTime(v.fecha) }
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">Historial</span>
          <h3>Ventas registradas</h3>
        </div>
        <input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          style={{ border: '1px solid var(--color-border)', borderRadius: 10, padding: '10px 14px' }}
        />
      </div>
      <div className="card">
        <Table
          columns={columnas}
          data={ventas}
          keyField="id_venta"
          emptyMessage={cargando ? 'Cargando ventas…' : 'No hay ventas para el filtro seleccionado.'}
        />
      </div>
    </div>
  );
}
