// Hook genérico para llamadas a servicios: maneja loading/error/datos y
// permite refrescar manualmente. Usado en dashboards, tablas y reportes.
import { useCallback, useEffect, useRef, useState } from 'react';

export function useFetch(fetcher, deps = []) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const activo = useRef(true);

  const ejecutar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const resultado = await fetcher();
      if (activo.current) setDatos(resultado);
    } catch (err) {
      if (activo.current) setError(err.message || 'Error al cargar la información');
    } finally {
      if (activo.current) setCargando(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    activo.current = true;
    ejecutar();
    return () => {
      activo.current = false;
    };
  }, [ejecutar]);

  return { datos, cargando, error, refrescar: ejecutar, setDatos };
}

export default useFetch;
