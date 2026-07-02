// Registro de nuevas cuentas de cliente (los roles internos los crea el admin).
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../common/Input';
import Button from '../common/Button';
import useAuth from '../../hooks/useAuth';
import { isValidEmail, isValidPassword, isRequired } from '../../utils/validators';

export default function RegisterForm() {
  const { registrar, error: errorApi } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', correo: '', password: '', telefono: '' });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  function validar() {
    const errs = {};
    if (!isRequired(form.nombre)) errs.nombre = 'Ingresa tu nombre completo';
    if (!isValidEmail(form.correo)) errs.correo = 'Ingresa un correo válido';
    if (!isValidPassword(form.password)) errs.password = 'Mínimo 8 caracteres';
    setErrores(errs);
    return Object.keys(errs).length === 0;
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!validar()) return;
    setEnviando(true);
    try {
      await registrar(form);
      navigate('/login');
    } catch {
      // errorApi ya refleja el mensaje del backend
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <h2>Crear cuenta</h2>
      <p className="auth-form__hint">Regístrate para comprar en el catálogo del invernadero</p>

      <Input label="Nombre completo" name="nombre" value={form.nombre}
        onChange={(e) => setForm({ ...form, nombre: e.target.value })} error={errores.nombre} required />
      <Input label="Correo electrónico" name="correo" type="email" value={form.correo}
        onChange={(e) => setForm({ ...form, correo: e.target.value })} error={errores.correo} required />
      <Input label="Teléfono" name="telefono" type="tel" value={form.telefono}
        onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
      <Input label="Contraseña" name="password" type="password" value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })} error={errores.password} required />

      {errorApi && <p className="auth-form__error">{errorApi}</p>}

      <Button type="submit" fullWidth disabled={enviando}>
        {enviando ? 'Creando cuenta…' : 'Registrarme'}
      </Button>

      <p className="auth-form__footer">
        ¿Ya tienes una cuenta? <Link to="/login" className="auth-form__link">Inicia sesión</Link>
      </p>
    </form>
  );
}
