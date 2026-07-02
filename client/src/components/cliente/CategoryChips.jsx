// Filtro de categorías tipo "pill" para el catálogo del cliente.
import Chip from '../common/Chip';

export default function CategoryChips({ categorias, activa, onSeleccionar }) {
  return (
    <div className="chip-row">
      {categorias.map((c) => (
        <Chip key={c} active={activa === c} onClick={() => onSeleccionar(c)}>{c}</Chip>
      ))}
    </div>
  );
}
