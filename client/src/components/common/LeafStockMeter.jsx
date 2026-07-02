// Indicador visual de existencias con forma de "hoja" (ícono) + color según nivel.
// Verde = stock saludable, ámbar = por reabastecer, terracota = crítico.
export default function LeafStockMeter({ stock, umbralBajo = 15, umbralCritico = 5 }) {
  let tone = 'success';
  if (stock <= umbralCritico) tone = 'danger';
  else if (stock <= umbralBajo) tone = 'warning';

  return (
    <span className={`leaf-meter leaf-meter--${tone}`} title={`${stock} unidades disponibles`}>
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 21C12 21 4 17 4 9.5C4 5.5 7 3 12 3C17 3 20 5.5 20 9.5C20 17 12 21 12 21Z"
          opacity="0.9"
        />
      </svg>
      {stock} u.
    </span>
  );
}
