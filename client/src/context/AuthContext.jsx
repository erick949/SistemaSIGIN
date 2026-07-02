// Contexto global de sesión: usuario autenticado, rol y acciones de login/logout.
// Consumido por useAuth, PrivateRoute y RoleRoute para proteger rutas por rol.
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import authService from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function restaurarSesion() {
      if (!authService.isAuthenticated()) {
        setCargando(false);
        return;
      }
      try {
        const perfil = await authService.getPerfil();
        setUsuario(perfil);
      } catch {
        authService.logout();
      } finally {
        setCargando(false);
      }
    }
    restaurarSesion();
  }, []);

  const login = useCallback(async (correo, password) => {
    setError(null);
    try {
      const perfil = await authService.login(correo, password);
      setUsuario(perfil);
      return perfil;
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión');
      throw err;
    }
  }, []);

  const registrar = useCallback(async (datos) => {
    setError(null);
    try {
      return await authService.register(datos);
    } catch (err) {
      setError(err.message || 'No se pudo completar el registro');
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUsuario(null);
  }, []);

  const value = useMemo(
    () => ({ usuario, cargando, error, login, registrar, logout, rol: usuario?.rol || null }),
    [usuario, cargando, error, login, registrar, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
