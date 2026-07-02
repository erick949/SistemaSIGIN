// Consulta de stock: búsqueda rápida de existencias por nombre/categoría,
// sin permisos de edición (solo lectura para el empleado).
import { useMemo, useState } from 'react';
import useFetch from '../../hooks/useFetch';
import productoService from '../../services/productoService';
import Table from '../../components/common/Table';
import LeafStockMeter from '../../components/common/LeafStockMeter';
import Chip from '../../components/common/Chip';
import Input from '../../components/common/Input';
import { formatCurrency } from '../../utils/formatCurrency';

export default function ConsultaStockPage() {
  const { datos, cargando } = useFetch(() => productoService.listar(), []);
  const productos = datos?.results || datos || [];
  const [busqueda, setBusqueda] = useState('');

  const filtrados = useMemo(
    () => productos.filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase())),
    [productos, busqueda]
  );

  const columnas = [
    { key: 'nombre', header: 'Producto' },
    { key: 'categoria', header: 'Categoría', render: (p) => <Chip>{p.categoria}</Chip> },
    { key: 'precio', header: 'Precio', render: (p) => formatCurrency(p.precio), align: 'right' },
    { key: 'stock', header: 'Existencias', render: (p) => <LeafStockMeter stock={p.stock} /> }
  ];

  return (
    <div>
      <div style={{ maxWidth: 360, marginBottom: 'var(--space-4)' }}>
        <Input name="busqueda" placeholder="Buscar producto por nombre o categoría…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </div>
      <div className="card">
        <Table
          columns={columnas}
          data={filtrados}
          keyField="id_producto"
          emptyMessage={cargando ? 'Cargando inventario…' : 'No se encontraron productos.'}
        />
      </div>
    </div>
  );
}
