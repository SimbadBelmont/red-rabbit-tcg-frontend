import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import logoBlanco from '../assets/logo-completo-blanco.png';
import { GorroNavidad, Nieve } from './Navidad';
import { esNavidad } from '../utils/temporada';

// Ilustraciones de presentación en trazo de línea, como el logo.
// Se pueden cambiar por fotos de la tienda.
const ROJO = '#DF0E10';
const ILUSTRACIONES = [
    <div key="0" className="hero__logo">
        <span className="hero__logo-caja">
            <img src={logoBlanco} alt="Logo de Red Rabbit TCG Store" />
            {esNavidad() && <GorroNavidad className="gorro-navidad--hero" />}
        </span>
    </div>,
    <svg key="1" viewBox="0 0 420 380" role="img" aria-label="Trofeo entre dos cartas en una mesa de torneo">
        <g fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 320 Q210 290 380 320" />
            <g transform="rotate(-12 110 240)"><rect x="70" y="170" width="84" height="118" rx="10" /><rect x="78" y="162" width="84" height="118" rx="10" stroke={ROJO} /></g>
            <g transform="rotate(12 310 240)"><rect x="266" y="170" width="84" height="118" rx="10" /><rect x="258" y="162" width="84" height="118" rx="10" stroke={ROJO} /></g>
            <path d="M168 70h84v46a42 42 0 0 1-84 0z" stroke={ROJO} strokeWidth="5" />
            <path d="M168 84h-20a20 20 0 0 0 24 26M252 84h20a20 20 0 0 1-24 26" stroke={ROJO} strokeWidth="5" />
            <path d="M210 158v40M184 214h52M190 198h40" />
        </g>
        <text x="210" y="122" textAnchor="middle" fontFamily="Lilita One, sans-serif" fontSize="26" fill="#fff">1º</text>
    </svg>,
    <svg key="2" viewBox="0 0 420 380" role="img" aria-label="Carta saliendo de un sobre de correo">
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="150" y="50" width="112" height="156" rx="12" stroke="#fff" strokeWidth="4" />
            <rect x="160" y="44" width="112" height="156" rx="12" stroke={ROJO} strokeWidth="4" />
            <path d="M196 78c-6 12-6 30 0 44M226 78c6 12 6 30 0 44" stroke={ROJO} strokeWidth="4" />
            <rect x="96" y="160" width="228" height="150" rx="16" stroke="#fff" strokeWidth="5" />
            <path d="M96 172l114 78 114-78" stroke="#fff" strokeWidth="5" />
            <circle cx="318" cy="160" r="28" stroke={ROJO} strokeWidth="5" />
            <path d="M305 160l9 9 17-19" stroke={ROJO} strokeWidth="5" />
        </g>
    </svg>,
];

const SLIDES = [
    { etiqueta: 'Tienda de cartas en Cuernavaca', titulo: 'Cartas, torneos y comunidad en un solo lugar.', texto: 'Consulta el inventario en tiempo real, aparta tus cartas por correo y reserva tu lugar en los torneos.', cta1: ['Ver catálogo', '/catalogo'], cta2: ['Próximos eventos', '/eventos'] },
    { etiqueta: 'Torneos cada semana', titulo: 'Juega Friday Night Magic con nosotros.', texto: 'Torneos, prereleases y ligas de Magic, Pokémon y One Piece. Reserva tu lugar desde la página.', cta1: ['Ver eventos', '/eventos'], cta2: ['Crear mi cuenta', '/registro'] },
    { etiqueta: 'Pedidos por correo', titulo: 'Aparta tus cartas sin salir de casa.', texto: 'Elige del catálogo, envía tu pedido y te confirmamos por correo. Pagas al recoger en tienda.', cta1: ['Ir a mi pedido', '/pedido'], cta2: ['Ver catálogo', '/catalogo'] },
];
const ETIQUETAS = ['Bienvenida', 'Torneos', 'Pedidos'];

const N = SLIDES.length;
const DURACION = 900;        // ms que tarda en deslizarse de una diapositiva a otra
const UMBRAL = 0.18;         // fracción del ancho que hay que arrastrar para cambiar

function Diapositiva({ i, activa }) {
    const d = SLIDES[i];
    return (
        <div className="hero__slide" role="group" aria-roledescription="diapositiva" aria-label={`${i + 1} de ${N}: ${ETIQUETAS[i]}`}
            aria-hidden={!activa} inert={!activa}>
            <div className="hero__fila">
                <div className="hero__texto">
                    <span className="pastilla pastilla--roja">{d.etiqueta}</span>
                    {i === 0 ? <h1 className="hero__titulo">{d.titulo}</h1> : <h2 className="hero__titulo">{d.titulo}</h2>}
                    <p className="hero__parrafo">{d.texto}</p>
                    <div className="fila-botones">
                        <Link to={d.cta1[1]} className="btn btn--rojo btn--grande" draggable={false}>{d.cta1[0]}</Link>
                        <Link to={d.cta2[1]} className="btn btn--contorno-claro btn--grande" draggable={false}>{d.cta2[0]}</Link>
                    </div>
                </div>
                <div className="hero__imagen">{ILUSTRACIONES[i]}</div>
            </div>
        </div>
    );
}

// Carrusel de portada: se desliza solo, y también arrastrando con el mouse o con el dedo.
// Pista: [copia de la última, 0, 1, …, N-1, copia de la primera] para que el giro sea continuo.
export default function HeroCarrusel({ intervalo = 7000 }) {
    const [pos, setPos] = useState(1);          // posición en la pista (1..N son las reales)
    const [animar, setAnimar] = useState(true);
    const [arrastre, setArrastre] = useState(0); // px arrastrados en este momento
    const [pausado, setPausado] = useState(false);
    const vista = useRef(null);
    const gesto = useRef(null);                  // { x, y, t, activo, movio }
    const actual = (pos - 1 + N) % N;

    const reducir = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const ir = useCallback((p) => { setAnimar(true); setPos(p); }, []);

    // Avance automático (se pausa al pasar el mouse, al enfocar con teclado o mientras se arrastra)
    useEffect(() => {
        if (pausado || reducir) return undefined;
        const t = setInterval(() => ir(pos + 1), intervalo);
        return () => clearInterval(t);
    }, [pausado, reducir, intervalo, pos, ir]);

    // Al llegar a una copia, salta sin animación a la diapositiva real equivalente
    const alTerminar = (e) => {
        if (e.target !== e.currentTarget) return;
        if (pos === 0 || pos === N + 1) {
            setAnimar(false);
            setPos(pos === 0 ? N : 1);
        }
    };
    // Si el navegador omite transitionend (pestaña oculta, movimiento reducido), corrige igual
    useEffect(() => {
        if (pos !== 0 && pos !== N + 1) return undefined;
        const t = setTimeout(() => { setAnimar(false); setPos(pos === 0 ? N : 1); }, reducir ? 0 : DURACION + 80);
        return () => clearTimeout(t);
    }, [pos, reducir]);
    useEffect(() => {
        if (animar) return undefined;
        const r = requestAnimationFrame(() => requestAnimationFrame(() => setAnimar(true)));
        return () => cancelAnimationFrame(r);
    }, [animar]);

    // --- Arrastre con mouse / dedo ---
    const alPresionar = (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (pos === 0 || pos === N + 1) return; // esperando el salto de una copia
        gesto.current = { x: e.clientX, y: e.clientY, t: performance.now(), activo: false, movio: false, id: e.pointerId };
    };
    const alMover = (e) => {
        const g = gesto.current;
        if (!g || g.id !== e.pointerId) return;
        const dx = e.clientX - g.x;
        const dy = e.clientY - g.y;
        if (!g.activo) {
            if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
            // Movimiento vertical en el celular: es scroll de la página, no del carrusel
            if (Math.abs(dy) > Math.abs(dx)) { gesto.current = null; return; }
            g.activo = true;
            g.movio = true;
            setPausado(true);
            setAnimar(false);
            e.currentTarget.setPointerCapture?.(e.pointerId);
        }
        setArrastre(dx);
    };
    const alSoltar = (e) => {
        const g = gesto.current;
        gesto.current = g && g.movio ? { movio: true } : null;   // recuerda para cancelar el clic
        if (!g || !g.activo) return;
        const ancho = vista.current?.offsetWidth || 1;
        const dx = e.clientX - g.x;
        const velocidad = Math.abs(dx) / Math.max(performance.now() - g.t, 1); // px/ms
        setArrastre(0);
        setAnimar(true);
        if (Math.abs(dx) > ancho * UMBRAL || (velocidad > 0.5 && Math.abs(dx) > 30)) setPos(pos + (dx < 0 ? 1 : -1));
        if (e.pointerType !== 'mouse') setPausado(false);
    };
    // Si se arrastró, el clic al soltar no debe abrir el botón que quedó bajo el cursor
    const alClic = (e) => {
        if (gesto.current?.movio) { e.preventDefault(); e.stopPropagation(); }
        gesto.current = null;
    };

    const pista = [N - 1, ...SLIDES.map((_, i) => i), 0];
    const transicion = animar && !reducir ? `transform ${DURACION}ms cubic-bezier(.22, .7, .2, 1)` : 'none';

    return (
        <section className="hero" aria-roledescription="carrusel" aria-label="Presentación"
            onMouseEnter={() => setPausado(true)} onMouseLeave={() => setPausado(false)}
            onFocus={() => setPausado(true)} onBlur={() => setPausado(false)}
            onKeyDown={(e) => { if (e.key === 'ArrowRight') ir(pos + 1); if (e.key === 'ArrowLeft') ir(pos - 1); }}>
            {esNavidad() && <Nieve />}
            <div className="contenedor hero__interior">
                <div className={`hero__vista ${arrastre ? 'arrastrando' : ''}`} ref={vista}
                    onPointerDown={alPresionar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar}
                    onClickCapture={alClic} onDragStart={(e) => e.preventDefault()}>
                    <div className="hero__pista" onTransitionEnd={alTerminar} aria-live={pausado ? 'polite' : 'off'}
                        style={{ transform: `translate3d(calc(${-pos * 100}% + ${arrastre}px), 0, 0)`, transition: transicion }}>
                        {pista.map((i, k) => <Diapositiva key={k} i={i} activa={k === pos} />)}
                    </div>
                </div>

                <div className="hero__controles">
                    <div role="tablist" aria-label="Elegir diapositiva" className="hero__puntos">
                        {ETIQUETAS.map((l, i) => (
                            <button key={l} type="button" role="tab" aria-selected={i === actual} aria-label={`Ir a: ${l}`}
                                className={`hero__punto ${i === actual ? 'activo' : ''}`} onClick={() => ir(i + 1)}>
                                <span />
                            </button>
                        ))}
                    </div>
                    <span className="hero__pista-ayuda" aria-hidden="true">Desliza para ver más</span>
                </div>
            </div>
        </section>
    );
}
