// Carrito de compras del cliente: partidas, totales y confirmación de compra.
import { useState } from 'react';
import useCart from '../../hooks/useCart';
import ventaService from '../../services/ventaService';
import Button from '../../components/common/Button';
import { formatCurrency } from '../../utils/formatCurrency';

export default function CarritoPage() {
  const { items, actualizarCantidad, quitar, vaciar, subtotal, iva, total } = useCart();
  const [confirmando, setConfirmando] = useState(false);
  const [confirmado, setConfirmado] = useState(false);
  const [error, setError] = useState(null);

  async function confirmarCompra() {
    setConfirmando(true);
    setError(null);
    try {
      await ventaService.registrar({
        detalles: items.map((i) => ({ id_producto: i.producto.id_producto, cantidad: i.cantidad }))
      });
      vaciar();
      setConfirmado(true);
    } catch (err) {
      setError(err.message || 'No se pudo completar la compra');
    } finally {
      setConfirmando(false);
    }
  }

  if (confirmado) {
    return (
      <div className="card" style={{ textAlign: 'center' }}>
        <h3>¡Compra registrada!</h3>
        <p>Podrás ver el comprobante en tu historial de compras.</p>
      </div>
    );
  }

  if (items.length === 0) {
    return <p className="table-empty">Tu carrito está vacío. Agrega productos desde el catálogo.</p>;
  }

  return (
    <div>
      <ul className="cart-panel__list">
        {items.map((i) => (
          <li key={i.producto.id_producto} className="cart-panel__item">
            <div>
              <span className="cart-panel__name">{i.producto.nombre}</span>
              <span className="cart-panel__qty">
                <button onClick={() => actualizarCantidad(i.producto.id_producto, i.cantidad - 1)}>−</button>
                x{i.cantidad}
                <button onClick={() => actualizarCantidad(i.producto.id_producto, i.cantidad + 1)}>+</button>
              </span>
            </div>
            <div className="cart-panel__right">
              <span>{formatCurrency(i.producto.precio * i.cantidad)}</span>
              <button className="cart-panel__remove" onClick={() => quitar(i.producto.id_producto)}>×</button>
            </div>
          </li>
        ))}
      </ul>

      <div className="cart-panel__totals" style={{ marginTop: 'var(--space-4)' }}>
        <div><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
        <div><span>IVA (16%)</span><span>{formatCurrency(iva)}</span></div>
        <div className="cart-panel__total"><span>Total</span><span>{formatCurrency(total)}</span></div>
      </div>

      {error && <p className="auth-form__error">{error}</p>}

      <Button fullWidth onClick={confirmarCompra} disabled={confirmando}>
        {confirmando ? 'Procesando…' : 'Confirmar compra'}
      </Button>
    </div>
  );
}
