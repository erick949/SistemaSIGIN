// Enrutador principal: rutas públicas (login/registro) y privadas por rol
// (Administrador/Encargado, Empleado, Cliente), cada una con su layout.
import { Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import NotFoundPage from '../pages/NotFoundPage';

import AdminLayout from '../layouts/AdminLayout';
import EmpleadoLayout from '../layouts/EmpleadoLayout';
import ClienteLayout from '../layouts/ClienteLayout';

import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import UsuariosPage from '../pages/admin/UsuariosPage';
import ProductosPage from '../pages/admin/ProductosPage';
import VentasHistorialPage from '../pages/admin/VentasHistorialPage';
import ReportesPage from '../pages/admin/ReportesPage';

import EmpleadoDashboardPage from '../pages/empleado/EmpleadoDashboardPage';
import RegistroVentaPage from '../pages/empleado/RegistroVentaPage';
import ConsultaStockPage from '../pages/empleado/ConsultaStockPage';

import CatalogoPage from '../pages/cliente/CatalogoPage';
import CarritoPage from '../pages/cliente/CarritoPage';
import HistorialComprasPage from '../pages/cliente/HistorialComprasPage';

import PrivateRoute from './PrivateRoute';
import RoleRoute from './RoleRoute';

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegisterPage />} />

      <Route element={<PrivateRoute />}>
        <Route element={<RoleRoute rolesPermitidos={['Administrador', 'Encargado']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="usuarios" element={<UsuariosPage />} />
            <Route path="productos" element={<ProductosPage />} />
            <Route path="ventas" element={<VentasHistorialPage />} />
            <Route path="reportes" element={<ReportesPage />} />
          </Route>
        </Route>

        <Route element={<RoleRoute rolesPermitidos={['Empleado']} />}>
          <Route path="/empleado" element={<EmpleadoLayout />}>
            <Route path="dashboard" element={<EmpleadoDashboardPage />} />
            <Route path="registrar-venta" element={<RegistroVentaPage />} />
            <Route path="consultar-stock" element={<ConsultaStockPage />} />
          </Route>
        </Route>

        <Route element={<RoleRoute rolesPermitidos={['Cliente']} />}>
          <Route path="/cliente" element={<ClienteLayout />}>
            <Route path="catalogo" element={<CatalogoPage />} />
            <Route path="carrito" element={<CarritoPage />} />
            <Route path="compras" element={<HistorialComprasPage />} />
            <Route path="perfil" element={<CatalogoPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
