// Navegación inferior del portal de cliente (equivalente móvil del Sidebar).
import { NavLink } from 'react-router-dom';
import useCart from '../../hooks/useCart';

const ITEMS = [
  { to: '/cliente/catalogo', label: 'Catálogo', icon: '⌂' },
  { to: '/cliente/carrito', label: 'Carrito', icon: '🛒' },
  { to: '/cliente/compras', label: 'Compras', icon: '🧾' },
  { to: '/cliente/perfil', label: 'Perfil', icon: '⚙' }
];

export default function BottomNav() {
  const { cantidadItems } = useCart();
  return (
    <nav className="bottom-nav">
      {ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `bottom-nav__link ${isActive ? 'bottom-nav__link--active' : ''}`}
        >
          <span className="bottom-nav__icon">
            {item.icon}
            {item.to === '/cliente/carrito' && cantidadItems > 0 && (
              <span className="bottom-nav__badge">{cantidadItems}</span>
            )}
          </span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
