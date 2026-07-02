// Layout para las vistas de Administrador: Sidebar + Topbar + <Outlet/>.
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Topbar from '../components/common/Topbar';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/admin/usuarios', label: 'Usuarios', icon: 'usuarios' },
  { to: '/admin/productos', label: 'Plantas', icon: 'plantas' },
  { to: '/admin/ventas', label: 'Ventas', icon: 'ventas' },
  { to: '/admin/reportes', label: 'Reportes', icon: 'reportes' }
];

const TITULOS = {
  '/admin/dashboard': ['Panel de administrador', 'Resumen general del invernadero'],
  '/admin/usuarios': ['Gestión de usuarios', 'Administra roles y accesos del personal'],
  '/admin/productos': ['Gestión de productos', 'Catálogo, precios y existencias'],
  '/admin/ventas': ['Historial de ventas', 'Todas las ventas registradas por el equipo'],
  '/admin/reportes': ['Reportes administrativos', 'Ganancias, ventas y alertas de inventario']
};

export default function AdminLayout() {
  const { pathname } = useLocation();
  const [titulo, subtitulo] = TITULOS[pathname] || ['SIGIN', ''];

  return (
    <div className="app-shell">
      <Sidebar items={NAV_ITEMS} />
      <div className="app-main">
        <Topbar title={titulo} subtitle={subtitulo} />
        <div className="app-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
