import { useMemo } from 'react';

// Gorro de Santa para poner sobre el logo (se coloca con CSS en la esquina de la carta)
export function GorroNavidad({ className = '' }) {
    return (
        <svg className={`gorro-navidad ${className}`} viewBox="0 0 120 100" aria-hidden="true" focusable="false">
            {/* cuerpo del gorro */}
            <path d="M14 74 C 26 34, 54 10, 86 16 C 100 19, 108 30, 104 44 C 101 54, 96 60, 94 70 Z" fill="#E11D2A" />
            <path d="M52 22 C 70 14, 92 16, 100 30 C 90 24, 72 24, 58 32 Z" fill="#B3121D" opacity=".55" />
            {/* punta caída con pompón */}
            <path d="M86 16 C 104 14, 116 26, 112 46 C 110 52, 106 56, 103 58 C 104 48, 102 38, 94 30 Z" fill="#C8141F" />
            <circle cx="104" cy="62" r="11" fill="#FFFFFF" />
            <circle cx="100" cy="58" r="4" fill="#F1F1F1" />
            {/* borde de peluche */}
            <path d="M6 70 C 30 60, 70 58, 100 70 C 104 72, 104 84, 98 86 C 70 76, 34 78, 10 88 C 3 86, 1 74, 6 70 Z" fill="#FFFFFF" />
            <path d="M12 82 C 36 74, 70 72, 96 80" stroke="#E9E4E4" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
    );
}

// Copos de nieve suaves (decorativos, sin bloquear clics). Se desactivan con "reducir movimiento".
export function Nieve({ copos = 36 }) {
    const lista = useMemo(() => Array.from({ length: copos }, (_, i) => {
        const azar = (n) => ((Math.sin(i * 9301 + n * 49297) + 1) / 2);   // pseudoaleatorio estable
        return {
            left: `${(azar(1) * 100).toFixed(2)}%`,
            size: 3 + azar(2) * 5,
            dur: 9 + azar(3) * 10,
            delay: -azar(4) * 18,
            drift: (azar(5) - 0.5) * 60,
            opacity: 0.35 + azar(6) * 0.5,
        };
    }), [copos]);
    return (
        <div className="nieve" aria-hidden="true">
            {lista.map((c, i) => (
                <span key={i} style={{ left: c.left, width: c.size, height: c.size, opacity: c.opacity, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s`, '--deriva': `${c.drift}px` }} />
            ))}
        </div>
    );
}

// Tira de foquitos bajo la barra de navegación
export function Foquitos() {
    return <div className="foquitos" aria-hidden="true" />;
}
