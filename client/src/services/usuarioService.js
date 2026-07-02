// Gestión de usuarios y roles (solo administrador).
import api from './api';

export const usuarioService = {
  listar(params = {}) {
    const query = new URLSearchParams(params).toString();
    return api.get(`/usuarios/${query ? `?${query}` : ''}`);
  },
  crear(usuario) {
    return api.post('/usuarios/', usuario);
  },
  actualizar(idUsuario, usuario) {
    return api.patch(`/usuarios/${idUsuario}/`, usuario);
  },
  eliminar(idUsuario) {
    return api.delete(`/usuarios/${idUsuario}/`);
  },
  cambiarRol(idUsuario, rol) {
    return api.patch(`/usuarios/${idUsuario}/`, { rol });
  }
};

export default usuarioService;
