// Layout del portal de cliente: encabezado + contenido + BottomNav (móvil-first).
import { Outlet } from 'react-router-dom';
import BottomNav from '../components/cliente/BottomNav';
import useAuth from '../hooks/useAuth';
import useCart from '../hooks/useCart';

export default function ClienteLayout() {
  const { usuario } = useAuth();
  const { cantidadItems } = useCart();

  return (
    <div className="cliente-shell">
      <header className="cliente-header">
        <div>
          <p className="cliente-header__saludo">Bienvenido/a de vuelta</p>
          <h2 className="cliente-header__nombre">{usuario?.nombre || 'Cliente'}</h2>
        </div>
        <span className="cliente-header__cart">
          🛒
          {cantidadItems > 0 && <span className="cliente-header__cart-badge">{cantidadItems}</span>}
        </span>
      </header>
      <div className="cliente-body">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}
