// Registro de ventas (2.11.4): catálogo de productos + ticket actual, y
// generación de ticket (2.11.5) al confirmar la venta.
import { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import productoService from '../../services/productoService';
import ventaService from '../../services/ventaService';
import ProductGridSelector from '../../components/ventas/ProductGridSelector';
import CartPanel from '../../components/ventas/CartPanel';
import TicketPreview from '../../components/ticket/TicketPreview';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';

export default function RegistroVentaPage() {
  const { datos, refrescar } = useFetch(() => productoService.listar(), []);
  const productos = datos?.results || datos || [];

  const [items, setItems] = useState([]); // { producto, cantidad }
  const [metodoPago, setMetodoPago] = useState('Efectivo');
  const [registrando, setRegistrando] = useState(false);
  const [ventaConfirmada, setVentaConfirmada] = useState(null);
  const [error, setError] = useState(null);

  function agregar(producto) {
    setItems((prev) => {
      const existente = prev.find((i) => i.producto.id_producto === producto.id_producto);
      if (existente) {
        return prev.map((i) =>
          i.producto.id_producto === producto.id_producto ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...prev, { producto, cantidad: 1 }];
    });
  }

  function cambiarCantidad(idProducto, cantidad) {
    setItems((prev) =>
      cantidad <= 0
        ? prev.filter((i) => i.producto.id_producto !== idProducto)
        : prev.map((i) => (i.producto.id_producto === idProducto ? { ...i, cantidad } : i))
    );
  }

  function quitar(idProducto) {
    setItems((prev) => prev.filter((i) => i.producto.id_producto !== idProducto));
  }

  async function registrarVenta() {
    setRegistrando(true);
    setError(null);
    try {
      const payload = {
        metodo_pago: metodoPago,
        detalles: items.map((i) => ({ id_producto: i.producto.id_producto, cantidad: i.cantidad }))
      };
      const venta = await ventaService.registrar(payload);
      setVentaConfirmada({
        ...venta,
        detalles: items.map((i) => ({
          id_producto: i.producto.id_producto,
          nombre: i.producto.nombre,
          cantidad: i.cantidad,
          precio: i.producto.precio,
          subtotal: i.producto.precio * i.cantidad
        })),
        metodo_pago: metodoPago
      });
      setItems([]);
      refrescar();
    } catch (err) {
      setError(err.message || 'No se pudo registrar la venta');
    } finally {
      setRegistrando(false);
    }
  }

  return (
    <div className="grid grid--2col">
      <div className="card">
        <p className="card__title">Catálogo de productos</p>
        <ProductGridSelector productos={productos} onSeleccionar={agregar} />
      </div>
      <div className="card">
        {error && <p className="auth-form__error">{error}</p>}
        <CartPanel
          items={items}
          onCambiarCantidad={cambiarCantidad}
          onQuitar={quitar}
          metodoPago={metodoPago}
          onMetodoPago={setMetodoPago}
          onRegistrar={registrarVenta}
          registrando={registrando}
        />
      </div>

      <Modal
        open={Boolean(ventaConfirmada)}
        title="Venta registrada"
        onClose={() => setVentaConfirmada(null)}
        footer={<Button onClick={() => setVentaConfirmada(null)}>Cerrar</Button>}
      >
        <TicketPreview venta={ventaConfirmada} />
      </Modal>
    </div>
  );
}
