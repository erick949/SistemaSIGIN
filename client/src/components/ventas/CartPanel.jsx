// Panel del ticket actual dentro del Registro de ventas: lista de partidas,
// totales con IVA y método de pago (delegado a PaymentMethodSelector).
import { formatCurrency } from '../../utils/formatCurrency';
import PaymentMethodSelector from './PaymentMethodSelector';
import Button from '../common/Button';

export default function CartPanel({ items, onCambiarCantidad, onQuitar, metodoPago, onMetodoPago, onRegistrar, registrando }) {
  const subtotal = items.reduce((s, i) => s + i.producto.precio * i.cantidad, 0);
  const iva = subtotal * 0.16;
  const total = subtotal + iva;

  return (
    <div className="cart-panel">
      <h3>Ticket actual</h3>
      {items.length === 0 && <p className="table-empty">Agrega productos desde el catálogo.</p>}
      <ul className="cart-panel__list scrollbar-thin">
        {items.map((i) => (
          <li key={i.producto.id_producto} className="cart-panel__item">
            <div>
              <span className="cart-panel__name">{i.producto.nombre}</span>
              <span className="cart-panel__qty">
                <button onClick={() => onCambiarCantidad(i.producto.id_producto, i.cantidad - 1)}>−</button>
                x{i.cantidad}
                <button onClick={() => onCambiarCantidad(i.producto.id_producto, i.cantidad + 1)}>+</button>
              </span>
            </div>
            <div className="cart-panel__right">
              <span>{formatCurrency(i.producto.precio * i.cantidad)}</span>
              <button className="cart-panel__remove" onClick={() => onQuitar(i.producto.id_producto)}>×</button>
            </div>
          </li>
        ))}
      </ul>

      <div className="cart-panel__totals">
        <div><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
        <div><span>IVA (16%)</span><span>{formatCurrency(iva)}</span></div>
        <div className="cart-panel__total"><span>Total</span><span>{formatCurrency(total)}</span></div>
      </div>

      <p className="field__label">Método de pago</p>
      <PaymentMethodSelector value={metodoPago} onChange={onMetodoPago} />

      <div className="form-actions">
        <Button variant="secondary" disabled={items.length === 0}>Cancelar</Button>
        <Button onClick={onRegistrar} disabled={items.length === 0 || registrando}>
          {registrando ? 'Registrando…' : 'Registrar venta'}
        </Button>
      </div>
    </div>
  );
}
