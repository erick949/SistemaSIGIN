// Grilla de productos para registrar una venta: filtro por categoría y clic
// para agregar al ticket actual (CartPanel).
import { useMemo, useState } from 'react';
import Chip from '../common/Chip';
import { formatCurrency } from '../../utils/formatCurrency';

export default function ProductGridSelector({ productos, onSeleccionar }) {
  const [categoria, setCategoria] = useState('Todas');
  const [busqueda, setBusqueda] = useState('');

  const categorias = useMemo(
    () => ['Todas', ...new Set(productos.map((p) => p.categoria))],
    [productos]
  );

  const filtrados = useMemo(
    () =>
      productos.filter(
        (p) =>
          (categoria === 'Todas' || p.categoria === categoria) &&
          p.nombre.toLowerCase().includes(busqueda.toLowerCase())
      ),
    [productos, categoria, busqueda]
  );

  return (
    <div>
      <div className="field">
        <span className="field__control">
          <input placeholder="Buscar producto…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </span>
      </div>
      <div className="chip-row">
        {categorias.map((c) => (
          <Chip key={c} active={categoria === c} onClick={() => setCategoria(c)}>{c}</Chip>
        ))}
      </div>
      <div className="product-grid">
        {filtrados.map((p) => (
          <button
            key={p.id_producto}
            className="product-grid__item"
            onClick={() => onSeleccionar(p)}
            disabled={p.stock <= 0}
          >
            <span className="product-grid__name">{p.nombre}</span>
            <span className="product-grid__category">{p.categoria}</span>
            <span className="product-grid__price">{formatCurrency(p.precio)}</span>
            {p.stock <= 0 && <span className="product-grid__agotado">Agotado</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
