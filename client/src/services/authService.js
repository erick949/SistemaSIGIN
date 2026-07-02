// Autenticación de usuarios: login, registro, recuperación de contraseña y
// obtención del perfil actual. Corresponde al módulo de autenticación (JWT).
import api from './api';

export const authService = {
  async login(correo, password) {
    const data = await api.post('/usuarios/token/', { correo, password }, { auth: false });
    api.setTokens({ access: data.access, refresh: data.refresh });
    const perfil = await this.getPerfil();
    return perfil;
  },

  async register({ nombre, correo, password, telefono }) {
    return api.post('/usuarios/registro/', { nombre, correo, password, telefono, rol: 'Cliente' }, { auth: false });
  },

  async getPerfil() {
    return api.get('/usuarios/me/');
  },

  async solicitarRecuperacion(correo) {
    return api.post('/usuarios/password/recuperar/', { correo }, { auth: false });
  },

  logout() {
    api.setTokens(null);
  },

  isAuthenticated() {
    return Boolean(api.getTokens()?.access);
  }
};

export default authService;
