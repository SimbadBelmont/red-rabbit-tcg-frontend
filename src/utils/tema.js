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

// --- Estado compartido ---
// Hay dos botones (barra y menú del celular): ambos leen la misma preferencia, y un solo reloj
// revisa la hora en automático. Antes cada botón tenía su propia copia y el que seguía en
// "automático" volvía a poner el tema por su cuenta a los pocos minutos.
const oyentes = new Set();
let actual = null;
let reloj = null;

const revisarAuto = () => { if (actual === 'auto') aplicarTema('auto'); };

export const preferenciaActual = () => {
    if (actual === null) actual = leerPreferencia();
    return actual;
};

export const fijarPreferencia = (pref) => {
    actual = pref;
    try { localStorage.setItem('tema', pref); } catch { /* sin almacenamiento */ }
    aplicarTema(pref);
    oyentes.forEach((fn) => fn());
};

export const suscribirTema = (fn) => {
    oyentes.add(fn);
    if (!reloj) {
        reloj = setInterval(revisarAuto, 60 * 1000);
        window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', revisarAuto);
        // Si cambia en otra pestaña, se sincroniza aquí
        window.addEventListener('storage', (e) => {
            if (e.key === 'tema') { actual = leerPreferencia(); aplicarTema(actual); oyentes.forEach((f) => f()); }
        });
    }
    return () => oyentes.delete(fn);
};
