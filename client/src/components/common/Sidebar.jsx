// Navegación lateral fija, adaptada según el rol activo (admin/empleado).
// El área de cliente usa BottomNav en su lugar (ver components/cliente).
import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const ICONS = {
  dashboard: '▣',
  usuarios: '👤',
  plantas: '🌿',
  ventas: '🧾',
  reportes: '📊',
  registrar: '➕',
  stock: '🔍'
};

export default function Sidebar({ items, brand = 'Invernadero Los Girasoles' }) {
  const { logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        SIG<span>IN</span>
      </div>
      <nav className="sidebar__nav">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
          >
            <span className="sidebar__icon">{ICONS[item.icon] || '•'}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar__footer">
        <button className="sidebar__logout" onClick={logout}>
          ← Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
