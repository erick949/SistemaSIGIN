// Formatea fechas/horas para historiales, tickets y reportes.
export function formatDate(value, options) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('es-MX', options || { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatDateTime(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${formatDate(date)} ${date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`;
}
