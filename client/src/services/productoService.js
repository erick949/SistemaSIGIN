// CRUD de productos e inventario. Usado por Gestión de productos, Registro de
// ventas, Consulta de stock y el catálogo de cliente.
import api from './api';

export const productoService = {
  listar(params = {}) {
    const query = new URLSearchParams(params).toString();
    return api.get(`/productos/${query ? `?${query}` : ''}`);
  },
  obtener(idProducto) {
    return api.get(`/productos/${idProducto}/`);
  },
  crear(producto) {
    return api.post('/productos/', producto);
  },
  actualizar(idProducto, producto) {
    return api.patch(`/productos/${idProducto}/`, producto);
  },
  eliminar(idProducto) {
    return api.delete(`/productos/${idProducto}/`);
  },
  stockBajo(umbral = 15) {
    return api.get(`/productos/stock-bajo/?umbral=${umbral}`);
  },
  categorias() {
    return api.get('/productos/categorias/');
  }
};

export default productoService;
