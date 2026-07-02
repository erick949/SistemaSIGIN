// Registro de ventas, detalle de venta y generación de tickets.
import api from './api';

export const ventaService = {
  registrar(venta) {
    // venta: { detalles: [{ id_producto, cantidad }], metodo_pago, cliente }
    return api.post('/ventas/', venta);
  },
  listar(params = {}) {
    const query = new URLSearchParams(params).toString();
    return api.get(`/ventas/${query ? `?${query}` : ''}`);
  },
  obtener(idVenta) {
    return api.get(`/ventas/${idVenta}/`);
  },
  ticketPdfUrl(idVenta) {
    return `${api.BASE_URL}/ventas/${idVenta}/ticket/`;
  },
  misVentas(params = {}) {
    const query = new URLSearchParams(params).toString();
    return api.get(`/ventas/mias/${query ? `?${query}` : ''}`);
  }
};

export default ventaService;
