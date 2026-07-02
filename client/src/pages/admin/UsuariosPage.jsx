// Gestión de usuarios: listado, alta y cambio de rol (control de roles).
import { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import usuarioService from '../../services/usuarioService';
import Table from '../../components/common/Table';
import Chip from '../../components/common/Chip';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import { formatDate } from '../../utils/formatDate';
import { isValidEmail, isRequired } from '../../utils/validators';

const ROLES = ['Administrador', 'Encargado', 'Empleado', 'Cliente'];
const TONO_ROL = { Administrador: 'danger', Encargado: 'warning', Empleado: 'success', Cliente: 'neutral' };

export default function UsuariosPage() {
  const { datos: usuarios, cargando, refrescar } = useFetch(() => usuarioService.listar(), []);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState({ nombre: '', correo: '', password: '', rol: 'Empleado' });
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  const columnas = [
    { key: 'id_usuario', header: 'ID' },
    { key: 'nombre', header: 'Nombre' },
    { key: 'correo', header: 'Correo' },
    { key: 'rol', header: 'Rol', render: (u) => <Chip tone={TONO_ROL[u.rol] || 'neutral'}>{u.rol}</Chip> },
    { key: 'fecha_registro', header: 'Registrado', render: (u) => formatDate(u.fecha_registro) }
  ];

  function abrirNuevo() {
    setForm({ nombre: '', correo: '', password: '', rol: 'Empleado' });
    setErrores({});
    setModalAbierto(true);
  }

  async function guardar(e) {
    e.preventDefault();
    const errs = {};
    if (!isRequired(form.nombre)) errs.nombre = 'Nombre obligatorio';
    if (!isValidEmail(form.correo)) errs.correo = 'Correo inválido';
    if (!isRequired(form.password)) errs.password = 'Contraseña obligatoria';
    setErrores(errs);
    if (Object.keys(errs).length > 0) return;

    setGuardando(true);
    try {
      await usuarioService.crear(form);
      setModalAbierto(false);
      refrescar();
    } catch (err) {
      setErrores({ general: err.message });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">Control de roles</span>
          <h3>Usuarios del sistema</h3>
        </div>
        <Button onClick={abrirNuevo}>+ Nuevo usuario</Button>
      </div>

      <div className="card">
        <Table
          columns={columnas}
          data={usuarios?.results || usuarios || []}
          keyField="id_usuario"
          emptyMessage={cargando ? 'Cargando usuarios…' : 'Aún no hay usuarios registrados.'}
        />
      </div>

      <Modal open={modalAbierto} title="Nuevo usuario" onClose={() => setModalAbierto(false)}>
        <form onSubmit={guardar} noValidate>
          <Input label="Nombre completo" name="nombre" value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })} error={errores.nombre} required />
          <Input label="Correo electrónico" name="correo" type="email" value={form.correo}
            onChange={(e) => setForm({ ...form, correo: e.target.value })} error={errores.correo} required />
          <Input label="Contraseña temporal" name="password" type="password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} error={errores.password} required />
          <label className="field">
            <span className="field__label">Rol</span>
            <span className="field__control">
              <select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })}>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </span>
          </label>
          {errores.general && <p className="auth-form__error">{errores.general}</p>}
          <div className="form-actions">
            <Button variant="secondary" type="button" onClick={() => setModalAbierto(false)}>Cancelar</Button>
            <Button type="submit" disabled={guardando}>{guardando ? 'Guardando…' : 'Crear usuario'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
