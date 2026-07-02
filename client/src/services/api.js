// Cliente HTTP central. Envuelve fetch() para hablar con la API de Django REST
// Framework, adjunta el token JWT y normaliza errores para toda la app.

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

function getTokens() {
  try {
    return JSON.parse(localStorage.getItem('sigin_tokens') || 'null');
  } catch {
    return null;
  }
}

function setTokens(tokens) {
  if (tokens) localStorage.setItem('sigin_tokens', JSON.stringify(tokens));
  else localStorage.removeItem('sigin_tokens');
}

async function refreshAccessToken() {
  const tokens = getTokens();
  if (!tokens?.refresh) return null;
  const res = await fetch(`${BASE_URL}/usuarios/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh: tokens.refresh })
  });
  if (!res.ok) {
    setTokens(null);
    return null;
  }
  const data = await res.json();
  const updated = { ...tokens, access: data.access };
  setTokens(updated);
  return updated.access;
}

async function request(path, { method = 'GET', body, auth = true, isForm = false } = {}) {
  const tokens = getTokens();
  const headers = {};
  if (!isForm) headers['Content-Type'] = 'application/json';
  if (auth && tokens?.access) headers.Authorization = `Bearer ${tokens.access}`;

  let res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined
  });

  // Si el access token expiró, se intenta refrescar una vez y reintentar.
  if (res.status === 401 && auth && tokens?.refresh) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers: { ...headers, Authorization: `Bearer ${newAccess}` },
        body: body ? (isForm ? body : JSON.stringify(body)) : undefined
      });
    }
  }

  if (!res.ok) {
    let detail = 'Ocurrió un error al comunicarse con el servidor.';
    try {
      const data = await res.json();
      detail = data.detail || data.message || JSON.stringify(data);
    } catch {
      /* respuesta sin cuerpo JSON */
    }
    const error = new Error(detail);
    error.status = res.status;
    throw error;
  }

  if (res.status === 204) return null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return res.json();
  return res.blob();
}

export const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body, opts) => request(path, { method: 'POST', body, ...opts }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
  getTokens,
  setTokens,
  BASE_URL
};

export default api;
