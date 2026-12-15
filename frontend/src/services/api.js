// Todas las llamadas a la API pasan por aquí.
// La API responde { data } cuando sale bien y { error, errores? } cuando falla.
const API = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'tutorias_token';

export const tokenStorage = {
    get: () => localStorage.getItem(TOKEN_KEY),
    set: (t) => localStorage.setItem(TOKEN_KEY, t),
    clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
    constructor(message, status, errores) {
        super(message);
        this.status = status;
        this.errores = errores || {};
    }
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
    const headers = { 'Content-Type': 'application/json' };

    if (auth) {
        const token = tokenStorage.get();
        if (token) headers.Authorization = `Bearer ${token}`;
    }

    let res;
    try {
        res = await fetch(`${API}${path}`, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new ApiError('No se pudo conectar con el servidor', 0);
    }

    const json = await res.json().catch(() => null);

    if (!res.ok) {
        throw new ApiError(json?.error || `Error ${res.status}`, res.status, json?.errores);
    }
    // Desenvuelve { data }; si no viene (ej. DELETE), regresa el JSON completo
    return json?.data !== undefined ? json.data : json;
}

function toQuery(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== '') qs.set(k, v);
    });
    const s = qs.toString();
    return s ? `?${s}` : '';
}

// Salud
export const getHealth = () => request('/health');

// Auth
export const login = (email, password) =>
    request('/auth/login', { method: 'POST', body: { email, password } });
export const register = (nombre, email, password) =>
    request('/auth/register', { method: 'POST', body: { nombre, email, password } });
export const getMe = () => request('/auth/me', { auth: true });

// Tutorías
export const getCatalogos = () => request('/tutorias/catalogos');
export const getTutorias = (filtros) => request(`/tutorias${toQuery(filtros)}`);
export const getTutoria = (id) => request(`/tutorias/${id}`);
export const createTutoria = (datos) => request('/tutorias', { method: 'POST', body: datos, auth: true });
export const updateTutoria = (id, datos) => request(`/tutorias/${id}`, { method: 'PUT', body: datos, auth: true });
export const deleteTutoria = (id) => request(`/tutorias/${id}`, { method: 'DELETE', auth: true });
