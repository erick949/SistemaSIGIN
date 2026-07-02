// Validaciones reutilizadas por LoginForm, RegisterForm y ProductForm.
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function isValidPassword(password) {
  return String(password || '').length >= 8;
}

export function isRequired(value) {
  return value !== undefined && value !== null && String(value).trim() !== '';
}

export function isPositiveNumber(value) {
  return !Number.isNaN(Number(value)) && Number(value) >= 0;
}

export function validateProduct(product) {
  const errors = {};
  if (!isRequired(product.nombre)) errors.nombre = 'El nombre es obligatorio';
  if (!isPositiveNumber(product.precio)) errors.precio = 'Precio inválido';
  if (!isPositiveNumber(product.stock)) errors.stock = 'Stock inválido';
  if (!isRequired(product.categoria)) errors.categoria = 'Selecciona una categoría';
  return errors;
}
