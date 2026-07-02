// Barra de herramientas de Gestión de productos: búsqueda, filtro por
// categoría/ubicación y botón para agregar nuevo producto.
import Input from '../common/Input';
import Button from '../common/Button';

export default function ProductToolbar({ busqueda, onBuscar, categoria, onCategoria, categorias = [], onNuevo }) {
  return (
    <div className="product-toolbar">
      <div className="product-toolbar__search">
        <Input
          name="busqueda"
          placeholder="Buscar producto…"
          value={busqueda}
          onChange={(e) => onBuscar(e.target.value)}
        />
      </div>
      <select className="product-toolbar__select" value={categoria} onChange={(e) => onCategoria(e.target.value)}>
        <option value="">Categoría: Todas</option>
        {categorias.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <Button onClick={onNuevo}>+ Nuevo producto</Button>
    </div>
  );
}
