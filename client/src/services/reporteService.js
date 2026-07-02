// Reportes administrativos: ganancias, ventas por periodo, productos más
// vendidos, alertas de inventario y exportación a PDF/Excel.
import api from './api';

export const reporteService = {
  resumen(params = {}) {
    const query = new URLSearchParams(params).toString();
    return api.get(`/reportes/resumen/${query ? `?${query}` : ''}`);
  },
  ventasPorPeriodo(params = {}) {
    const query = new URLSearchParams(params).toString();
    return api.get(`/reportes/ventas-periodo/${query ? `?${query}` : ''}`);
  },
  masVendidos(params = {}) {
    const query = new URLSearchParams(params).toString();
    return api.get(`/reportes/mas-vendidos/${query ? `?${query}` : ''}`);
  },
  alertasInventario() {
    return api.get('/reportes/alertas-inventario/');
  },
  exportarUrl(formato = 'pdf', params = {}) {
    const query = new URLSearchParams(params).toString();
    return `${api.BASE_URL}/reportes/exportar/${formato}/${query ? `?${query}` : ''}`;
  }
};

export default reporteService;
