// Página 404 para rutas no encontradas.
import { Link } from 'react-router-dom';
import Button from '../components/common/Button';

export default function NotFoundPage() {
  return (
    <div className="not-found">
      <h1>404</h1>
      <p>No encontramos la página que buscas.</p>
      <Link to="/login"><Button>Volver al inicio</Button></Link>
    </div>
  );
}
