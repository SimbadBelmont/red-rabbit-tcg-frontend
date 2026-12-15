import { api } from './api';

// Público (con sesión marca tu posición e historial)
export const ligas = () => api('/ligas');

// Staff
export const gestionLigas = () => api('/ligas/gestion');
export const buscarCuentas = (q) => api(`/ligas/cuentas?q=${encodeURIComponent(q)}`);
export const crearLiga = (datos) => api('/ligas', { method: 'POST', body: datos });
export const actualizarLiga = (id, datos) => api(`/ligas/${id}`, { method: 'PUT', body: datos });
export const eliminarLiga = (id) => api(`/ligas/${id}`, { method: 'DELETE' });
export const agregarJugador = (id, datos) => api(`/ligas/${id}/jugadores`, { method: 'POST', body: datos });
export const actualizarJugador = (id, jugadorId, datos) => api(`/ligas/${id}/jugadores/${jugadorId}`, { method: 'PUT', body: datos });
export const quitarJugador = (id, jugadorId) => api(`/ligas/${id}/jugadores/${jugadorId}`, { method: 'DELETE' });
export const guardarJornada = (id, datos, jornadaId) => api(`/ligas/${id}/jornadas${jornadaId ? `/${jornadaId}` : ''}`, { method: jornadaId ? 'PUT' : 'POST', body: datos });
export const eliminarJornada = (id, jornadaId) => api(`/ligas/${id}/jornadas/${jornadaId}`, { method: 'DELETE' });

export const ESTADO_LIGA = { en_curso: 'En curso', proxima: 'Próximamente', finalizada: 'Finalizada' };
// Fecha corta sin hora: "12 dic"
export const fechaCorta = (f) => new Date(f).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', timeZone: 'America/Mexico_City' });
