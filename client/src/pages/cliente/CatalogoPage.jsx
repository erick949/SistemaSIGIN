// Catálogo del cliente (pantalla de cliente): búsqueda, filtro por categoría
// y tarjetas de producto con opción de agregar al carrito.
import { useMemo, useState } from 'react';
import useFetch from '../../hooks/useFetch';
import productoService from '../../services/productoService';
import useCart from '../../hooks/useCart';
import CategoryChips from '../../components/cliente/CategoryChips';
import ProductCatalogCard from '../../components/cliente/ProductCatalogCard';

export default function CatalogoPage() {
  const { datos, cargando } = useFetch(() => productoService.listar(), []);
  const productos = datos?.results || datos || [];
  const { agregar } = useCart();

  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todas');

  const categorias = useMemo(() => ['Todas', ...new Set(productos.map((p) => p.categoria))], [productos]);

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
          <input placeholder="Buscar plantas, macetas, sustrato…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </span>
      </div>
      <CategoryChips categorias={categorias} activa={categoria} onSeleccionar={setCategoria} />
      <h4>Disponibles en tu invernadero</h4>
      {cargando && <p className="table-empty">Cargando catálogo…</p>}
      <div className="catalog-grid">
        {filtrados.map((p) => (
          <ProductCatalogCard key={p.id_producto} producto={p} onAgregar={agregar} />
        ))}
      </div>
    </div>
  );
}
