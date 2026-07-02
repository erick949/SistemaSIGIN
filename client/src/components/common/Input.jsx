// Campo de formulario con etiqueta, error y soporte para distintos tipos.
export default function Input({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  required = false,
  icon = null,
  ...rest
}) {
  return (
    <label className="field" htmlFor={name}>
      {label && (
        <span className="field__label">
          {label}
          {required && <span className="field__required"> *</span>}
        </span>
      )}
      <span className={`field__control ${error ? 'field__control--error' : ''}`}>
        {icon && <span className="field__icon">{icon}</span>}
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          {...rest}
        />
      </span>
      {error && <span className="field__error">{error}</span>}
    </label>
  );
}
