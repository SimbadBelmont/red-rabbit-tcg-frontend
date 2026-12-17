import { useSyncExternalStore } from 'react';
import { fijarPreferencia, preferenciaActual, suscribirTema } from '../utils/tema';

const SIGUIENTE = { auto: 'oscuro', oscuro: 'claro', claro: 'auto' };
const TEXTO = { auto: 'Automático (oscuro de noche)', oscuro: 'Modo oscuro', claro: 'Modo claro' };

const Sol = () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
    </svg>
);
const Luna = () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
    </svg>
);
const Auto = () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
    </svg>
);

// Alterna automático → oscuro → claro. Todos los botones comparten la misma preferencia.
export default function BotonTema({ conTexto = false, className = '' }) {
    const pref = useSyncExternalStore(suscribirTema, preferenciaActual);
    const cambiar = () => fijarPreferencia(SIGUIENTE[pref]);

    return (
        <button type="button" className={`boton-tema ${conTexto ? 'boton-tema--texto' : ''} ${className}`} onClick={cambiar}
            title={`${TEXTO[pref]} · clic para cambiar`} aria-label={`Tema: ${TEXTO[pref]}. Cambiar`}>
            {pref === 'auto' ? <Auto /> : pref === 'oscuro' ? <Luna /> : <Sol />}
            {conTexto && <span>{TEXTO[pref]}</span>}
        </button>
    );
}
