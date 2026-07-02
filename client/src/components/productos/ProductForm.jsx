// Formulario para crear/editar productos, mostrado dentro de un Modal.
import { useState } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';
import { validateProduct } from '../../utils/validators';

const CATEGORIAS = ['Suculentas', 'Flores', 'Follaje', 'Ornamentales', 'Accesorios'];

export default function ProductForm({ producto, onGuardar, onCancelar, guardando }) {
  const [form, setForm] = useState(
    producto || { nombre: '', descripcion: '', precio: '', stock: '', categoria: '' }
  );
  const [errores, setErrores] = useState({});

  function actualizar(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  function onSubmit(e) {
    e.preventDefault();
    const errs = validateProduct(form);
    setErrores(errs);
    if (Object.keys(errs).length === 0) onGuardar(form);
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <Input label="Nombre del producto" name="nombre" value={form.nombre}
        onChange={(e) => actualizar('nombre', e.target.value)} error={errores.nombre} required />

      <label className="field">
        <span className="field__label">Descripción</span>
        <span className="field__control">
          <textarea
            rows={3}
            value={form.descripcion || ''}
            onChange={(e) => actualizar('descripcion', e.target.value)}
            placeholder="Breve descripción del producto"
          />
        </span>
      </label>

      <div className="form-row">
        <Input label="Precio" name="precio" type="number" step="0.01" value={form.precio}
          onChange={(e) => actualizar('precio', e.target.value)} error={errores.precio} required />
        <Input label="Stock" name="stock" type="number" value={form.stock}
          onChange={(e) => actualizar('stock', e.target.value)} error={errores.stock} required />
      </div>

      <label className="field">
        <span className="field__label">Categoría</span>
        <span className={`field__control ${errores.categoria ? 'field__control--error' : ''}`}>
          <select value={form.categoria} onChange={(e) => actualizar('categoria', e.target.value)}>
            <option value="">Selecciona una categoría</option>
            {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </span>
        {errores.categoria && <span className="field__error">{errores.categoria}</span>}
      </label>

      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancelar}>Cancelar</Button>
        <Button type="submit" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar producto'}</Button>
      </div>
    </form>
  );
}
