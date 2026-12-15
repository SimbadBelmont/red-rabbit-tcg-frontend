import { api } from './api';

export const enviarContacto = (datos) => api('/contacto', { method: 'POST', body: datos });
