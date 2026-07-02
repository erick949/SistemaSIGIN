// Formulario de inicio de sesión. Redirige según el rol devuelto por la API
// (Administrador, Encargado, Empleado o Cliente).
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../common/Input';
import Button from '../common/Button';
import useAuth from '../../hooks/useAuth';
import { isValidEmail, isRequired } from '../../utils/validators';

const RUTA_POR_ROL = {
  Administrador: '/admin/dashboard',
  Encargado: '/admin/dashboard',
  Empleado: '/empleado/dashboard',
  Cliente: '/cliente/catalogo'
};

export default function LoginForm() {
  const { login, error: errorApi } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ correo: '', password: '' });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [recordar, setRecordar] = useState(false);

  function validar() {
    const errs = {};
    if (!isValidEmail(form.correo)) errs.correo = 'Ingresa un correo válido';
    if (!isRequired(form.password)) errs.password = 'La contraseña es obligatoria';
    setErrores(errs);
    return Object.keys(errs).length === 0;
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!validar()) return;
    setEnviando(true);
    try {
      const perfil = await login(form.correo, form.password);
      navigate(RUTA_POR_ROL[perfil.rol] || '/');
    } catch {
      // El error ya queda expuesto por errorApi desde el contexto
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <h2>Iniciar sesión</h2>
      <p className="auth-form__hint">Accede con tu cuenta para continuar</p>

      <Input
        label="Correo electrónico"
        name="correo"
        type="email"
        placeholder="ejemplo@gmail.com"
        value={form.correo}
        onChange={(e) => setForm({ ...form, correo: e.target.value })}
        error={errores.correo}
        required
      />
      <Input
        label="Contraseña"
        name="password"
        type="password"
        placeholder="••••••••"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        error={errores.password}
        required
      />

      <div className="auth-form__row">
        <label className="auth-form__checkbox">
          <input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} />
          Mantener sesión iniciada
        </label>
        <Link to="/recuperar" className="auth-form__link">¿Olvidaste tu contraseña?</Link>
      </div>

      {errorApi && <p className="auth-form__error">{errorApi}</p>}

      <Button type="submit" fullWidth disabled={enviando}>
        {enviando ? 'Ingresando…' : 'Ingresar'}
      </Button>

      <p className="auth-form__footer">
        ¿No tienes una cuenta? <Link to="/registro" className="auth-form__link">Regístrate aquí</Link>
      </p>
      <p className="auth-form__note">
        El acceso se adapta automáticamente según tu rol: Administrador, Encargado de almacén, Empleado o Cliente.
      </p>
    </form>
  );
}
