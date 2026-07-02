// Formatea números como moneda MXN, usada en tickets, catálogos y reportes.
export function formatCurrency(value) {
  const num = Number(value) || 0;
  return num.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}
