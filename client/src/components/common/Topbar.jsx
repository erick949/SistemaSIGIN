// Barra superior con el título de la vista actual y el usuario en sesión.
import useAuth from '../../hooks/useAuth';

export default function Topbar({ title, subtitle }) {
  const { usuario, rol } = useAuth();
  const iniciales = (usuario?.nombre || '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="topbar">
      <div>
        <h2 className="topbar__title">{title}</h2>
        {subtitle && <p className="topbar__subtitle">{subtitle}</p>}
      </div>
      <div className="topbar__user">
        <span className="topbar__role">{rol} · {usuario?.nombre}</span>
        <span className="topbar__avatar">{iniciales}</span>
      </div>
    </header>
  );
}
