// Tema claro / oscuro. Preferencia guardada: 'auto' (por defecto), 'claro' u 'oscuro'.
// En automático se usa oscuro si el dispositivo lo pide o si es de noche (7 pm a 7 am).
export const PREFERENCIAS = ['auto', 'claro', 'oscuro'];

export const leerPreferencia = () => {
    try { return PREFERENCIAS.includes(localStorage.getItem('tema')) ? localStorage.getItem('tema') : 'auto'; } catch { return 'auto'; }
};

export const esDeNoche = (fecha = new Date()) => fecha.getHours() >= 19 || fecha.getHours() < 7;

export const temaEfectivo = (pref = leerPreferencia()) => {
    if (pref !== 'auto') return pref;
    const sistemaOscuro = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    return sistemaOscuro || esDeNoche() ? 'oscuro' : 'claro';
};

export const aplicarTema = (pref = leerPreferencia()) => {
    const tema = temaEfectivo(pref);
    document.documentElement.dataset.tema = tema;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'oscuro' ? '#151010' : '#ffffff');
    return tema;
};
