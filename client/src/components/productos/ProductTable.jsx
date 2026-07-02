// Tabla de productos con stock (LeafStockMeter) y acciones de editar/eliminar.
import Table from '../common/Table';
import LeafStockMeter from '../common/LeafStockMeter';
import Chip from '../common/Chip';
import { formatCurrency } from '../../utils/formatCurrency';

export default function ProductTable({ productos, onEditar, onEliminar }) {
  const columns = [
    { key: 'id_producto', header: 'ID', render: (p) => `P-${String(p.id_producto).padStart(3, '0')}` },
    { key: 'nombre', header: 'Nombre' },
    { key: 'categoria', header: 'Categoría', render: (p) => <Chip>{p.categoria}</Chip> },
    { key: 'precio', header: 'Precio', render: (p) => formatCurrency(p.precio), align: 'right' },
    { key: 'stock', header: 'Stock', render: (p) => <LeafStockMeter stock={p.stock} /> },
    {
      key: 'acciones',
      header: 'Acciones',
      align: 'right',
      render: (p) => (
        <span className="table-actions">
          <button className="table-actions__btn" onClick={() => onEditar(p)}>Editar</button>
          <button className="table-actions__btn table-actions__btn--danger" onClick={() => onEliminar(p)}>Eliminar</button>
        </span>
      )
    }
  ];
  return <Table columns={columns} data={productos} keyField="id_producto" emptyMessage="No se encontraron productos con esos filtros." />;
}
