// Bloquea el acceso a rutas que requieren sesión iniciada.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

export default function PrivateRoute() {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) return <div className="app-loading">Cargando SIGIN…</div>;
  if (!usuario) return <Navigate to="/login" state={{ from: location }} replace />;

  return <Outlet />;
}
