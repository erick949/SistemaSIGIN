// Gestión de productos (2.11.3): toolbar de búsqueda/filtro, tabla y modal
// de alta/edición.
import { useMemo, useState } from 'react';
import useFetch from '../../hooks/useFetch';
import productoService from '../../services/productoService';
import ProductToolbar from '../../components/productos/ProductToolbar';
import ProductTable from '../../components/productos/ProductTable';
import ProductForm from '../../components/productos/ProductForm';
import Modal from '../../components/common/Modal';

export default function ProductosPage() {
  const { datos, cargando, refrescar } = useFetch(() => productoService.listar(), []);
  const productos = datos?.results || datos || [];

  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoActivo, setProductoActivo] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const categorias = useMemo(() => [...new Set(productos.map((p) => p.categoria))], [productos]);

  const filtrados = useMemo(
    () =>
      productos.filter(
        (p) =>
          p.nombre.toLowerCase().includes(busqueda.toLowerCase()) &&
          (categoria === '' || p.categoria === categoria)
      ),
    [productos, busqueda, categoria]
  );

  function abrirNuevo() {
    setProductoActivo(null);
    setModalAbierto(true);
  }

  function abrirEditar(producto) {
    setProductoActivo(producto);
    setModalAbierto(true);
  }

  async function eliminar(producto) {
    if (!window.confirm(`¿Eliminar "${producto.nombre}" del catálogo?`)) return;
    await productoService.eliminar(producto.id_producto);
    refrescar();
  }

  async function guardar(form) {
    setGuardando(true);
    try {
      if (productoActivo) {
        await productoService.actualizar(productoActivo.id_producto, form);
      } else {
        await productoService.crear(form);
      }
      setModalAbierto(false);
      refrescar();
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div>
      <ProductToolbar
        busqueda={busqueda}
        onBuscar={setBusqueda}
        categoria={categoria}
        onCategoria={setCategoria}
        categorias={categorias}
        onNuevo={abrirNuevo}
      />
      <div className="card">
        <ProductTable
          productos={cargando ? [] : filtrados}
          onEditar={abrirEditar}
          onEliminar={eliminar}
        />
      </div>

      <Modal
        open={modalAbierto}
        title={productoActivo ? 'Editar producto' : 'Nuevo producto'}
        onClose={() => setModalAbierto(false)}
      >
        <ProductForm
          producto={productoActivo}
          onGuardar={guardar}
          onCancelar={() => setModalAbierto(false)}
          guardando={guardando}
        />
      </Modal>
    </div>
  );
}
