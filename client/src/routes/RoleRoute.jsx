// Restringe el acceso según el rol del usuario (control de roles).
import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const INICIO_POR_ROL = {
  Administrador: '/admin/dashboard',
  Encargado: '/admin/dashboard',
  Empleado: '/empleado/dashboard',
  Cliente: '/cliente/catalogo'
};

export default function RoleRoute({ rolesPermitidos }) {
  const { rol } = useAuth();
  if (!rolesPermitidos.includes(rol)) {
    return <Navigate to={INICIO_POR_ROL[rol] || '/login'} replace />;
  }
  return <Outlet />;
}
