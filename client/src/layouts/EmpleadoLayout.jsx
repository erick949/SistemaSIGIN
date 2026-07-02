// Layout para las vistas de Empleado: Sidebar reducido + Topbar + <Outlet/>.
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Topbar from '../components/common/Topbar';

const NAV_ITEMS = [
  { to: '/empleado/dashboard', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/empleado/registrar-venta', label: 'Registrar venta', icon: 'registrar' },
  { to: '/empleado/consultar-stock', label: 'Consultar stock', icon: 'stock' }
];

const TITULOS = {
  '/empleado/dashboard': ['¿Listo para una nueva venta?', 'Registra productos, calcula el total y emite el ticket'],
  '/empleado/registrar-venta': ['Registro de ventas', 'Selecciona productos y cobra en segundos'],
  '/empleado/consultar-stock': ['Consultar stock', 'Revisa existencias disponibles por categoría']
};

export default function EmpleadoLayout() {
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
