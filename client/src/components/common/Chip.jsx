// Etiqueta pequeña para estados, categorías y filtros (usado también en cliente).
export default function Chip({ children, tone = 'neutral', active = false, onClick }) {
  const classes = ['chip', `chip--${tone}`, active ? 'chip--active' : ''].filter(Boolean).join(' ');
  if (onClick) {
    return (
      <button type="button" className={classes} onClick={onClick}>
        {children}
      </button>
    );
  }
  return <span className={classes}>{children}</span>;
}
