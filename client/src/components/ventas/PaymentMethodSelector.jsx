// Selector de método de pago: Efectivo / Tarjeta / Transferencia.
const METODOS = ['Efectivo', 'Tarjeta', 'Transferencia'];

export default function PaymentMethodSelector({ value, onChange }) {
  return (
    <div className="payment-selector">
      {METODOS.map((m) => (
        <button
          key={m}
          type="button"
          className={`payment-selector__btn ${value === m ? 'payment-selector__btn--active' : ''}`}
          onClick={() => onChange(m)}
        >
          {m}
        </button>
      ))}
    </div>
  );
}
