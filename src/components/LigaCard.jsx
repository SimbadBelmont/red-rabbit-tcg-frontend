import { useState } from 'react';
import { ESTADO_LIGA, fechaCorta } from '../services/ligaService';

const MEDALLA = { 1: '🥇', 2: '🥈', 3: '🥉' };

// Tabla de posiciones de una liga
export function TablaLiga({ tabla, limite, completa }) {
    const filas = completa || !limite ? tabla : (() => {
        const top = tabla.slice(0, limite);
        const yo = tabla.find((f) => f.esTu);
        return yo && !top.includes(yo) ? [...top, yo] : top;   // siempre se ve tu fila
    })();
    if (!tabla.length) return <p className="texto-suave texto-chico">Aún no hay jugadores inscritos.</p>;
    return (
        <div className="tabla-caja">
            <table className="tabla tabla-liga">
                <thead>
                    <tr>
                        <th className="tabla-liga__pos">#</th><th>Jugador</th><th className="num">Pts</th>
                        <th className="num" title="Victorias - Empates - Derrotas">V-E-D</th>
                        <th className="num ocultar-movil" title="Porcentaje de victorias">% Vic.</th>
                        <th className="num ocultar-movil" title="Jornadas jugadas">Jorn.</th>
                    </tr>
                </thead>
                <tbody>
                    {filas.map((f, i) => (
                        <tr key={f.id || f.jugadorId} className={`${f.esTu ? 'tabla-liga__tu' : ''} ${i > 0 && filas[i - 1].posicion + 1 < f.posicion && !completa && limite ? 'tabla-liga__salto' : ''}`}>
                            <td className="tabla-liga__pos">{MEDALLA[f.posicion] && f.partidas ? <span aria-label={`Lugar ${f.posicion}`}>{MEDALLA[f.posicion]}</span> : f.posicion}</td>
                            <td><strong>{f.nombre}</strong>{f.esTu && <span className="pastilla pastilla--roja tabla-liga__chip">Tú</span>}</td>
                            <td className="num"><strong>{f.puntos}</strong></td>
                            <td className="num">{f.victorias}-{f.empates}-{f.derrotas}</td>
                            <td className="num ocultar-movil">{f.partidas ? `${f.porcentaje}%` : '—'}</td>
                            <td className="num ocultar-movil">{f.jornadas}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// Tarjeta de liga: encabezado, tu posición (si juegas) y la tabla
export default function LigaCard({ liga, limite = 8, conHistorial = false }) {
    const [completa, setCompleta] = useState(false);
    const yo = liga.miPosicion;
    return (
        <article className="tarjeta liga pila">
            <div className="liga__cabeza">
                <div className="pila-chica">
                    <span className={`pastilla ${liga.estado === 'en_curso' ? 'pastilla--roja' : 'pastilla--gris'}`}>Liga · {ESTADO_LIGA[liga.estado]}</span>
                    <h2 className="liga__titulo">{liga.nombre}</h2>
                    <span className="texto-suave texto-chico">
                        {[liga.juego, liga.expansion, liga.formato].filter(Boolean).join(' · ')}
                        {' · '}{fechaCorta(liga.fechaInicio)} – {fechaCorta(liga.fechaFin)}
                        {' · '}{liga.jornadas} {liga.jornadas === 1 ? 'jornada' : 'jornadas'}
                    </span>
                </div>
                {yo && (
                    <div className="liga__yo" aria-label={`Vas en el lugar ${yo.posicion} de ${yo.de}`}>
                        <span className="liga__yo-pos">{yo.posicion}º</span>
                        <span className="texto-chico">de {yo.de} · <strong>{yo.puntos} pts</strong></span>
                    </div>
                )}
            </div>
            {liga.descripcion && <p className="texto-suave texto-chico">{liga.descripcion}</p>}
            {liga.premios && <p className="texto-chico"><strong>Premios:</strong> {liga.premios}</p>}

            <TablaLiga tabla={liga.tabla} limite={limite} completa={completa} />
            {liga.tabla.length > limite && (
                <button type="button" className="btn-texto" onClick={() => setCompleta(!completa)}>
                    {completa ? 'Ver menos' : `Ver tabla completa (${liga.tabla.length} jugadores)`}
                </button>
            )}

            {conHistorial && liga.misJornadas?.length > 0 && (
                <details className="liga__historial">
                    <summary>Mis jornadas ({liga.misJornadas.length})</summary>
                    <ul className="pila-chica">
                        {liga.misJornadas.map((j) => (
                            <li key={j.numero} className="liga__jornada texto-chico">
                                <span>Jornada {j.numero} · {fechaCorta(j.fecha)}</span>
                                <span>{j.victorias}-{j.empates}-{j.derrotas} · <strong>+{j.puntos} pts</strong></span>
                            </li>
                        ))}
                    </ul>
                </details>
            )}
            <p className="texto-suave texto-chico">Victoria {liga.puntos?.victoria ?? 3} pts · empate {liga.puntos?.empate ?? 1} · derrota {liga.puntos?.derrota ?? 0}. Desempate: % de victorias.</p>
        </article>
    );
}
