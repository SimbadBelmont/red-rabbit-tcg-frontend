import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { JUEGOS } from '../services/inventarioService';
import { TablaLiga } from '../components/LigaCard';
import {
    ESTADO_LIGA, actualizarLiga, agregarJugador, buscarCuentas, crearLiga, eliminarJornada, eliminarLiga,
    fechaCorta, gestionLigas, guardarJornada, quitarJugador,
} from '../services/ligaService';

// Fecha de hoy (Cuernavaca) para campos type="date"
const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });
const aDia = (f) => new Date(f).toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });
const enDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return aDia(d); };

const VACIA = {
    nombre: '', juego: 'Magic: The Gathering', expansion: '', formato: '', fechaInicio: hoy(), fechaFin: enDias(30),
    premios: '', descripcion: '', publicado: true, puntos: { victoria: 3, empate: 1, derrota: 0 },
};

// Staff: crear ligas, inscribir jugadores y capturar resultados por jornada
export default function GestionLigas() {
    const { esGestion } = useAuth();
    const [ligas, setLigas] = useState([]);
    const [selId, setSelId] = useState(null);
    const [form, setForm] = useState(null);
    const [mensaje, setMensaje] = useState(null);
    const [guardando, setGuardando] = useState(false);
    const [confirmarBorrar, setConfirmarBorrar] = useState(false);

    useEffect(() => {
        gestionLigas().then((l) => { setLigas(l); setSelId((s) => s || l.find((x) => x.estado === 'en_curso')?._id || l[0]?._id || null); })
            .catch((e) => setMensaje({ tipo: 'error', texto: e.message }));
    }, []);

    const sel = ligas.find((l) => l._id === selId);
    // Cada operación devuelve la liga actualizada: se reemplaza en la lista
    const reemplazar = (liga) => setLigas((ls) => (ls.some((l) => l._id === liga._id) ? ls.map((l) => (l._id === liga._id ? liga : l)) : [liga, ...ls]));
    const ejecutar = async (fn, ok) => {
        setMensaje(null);
        try {
            const liga = await fn();
            if (liga?._id) reemplazar(liga);
            if (ok) setMensaje({ tipo: 'ok', texto: ok });
            return liga;
        } catch (e) { setMensaje({ tipo: 'error', texto: e.message }); return null; }
    };

    const campo = (k) => ({ value: form[k] ?? '', onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
    const campoPts = (k) => ({ value: form.puntos[k], onChange: (e) => setForm({ ...form, puntos: { ...form.puntos, [k]: e.target.value } }) });
    const abrirEditar = () => setForm({ ...VACIA, ...sel, id: sel._id, fechaInicio: aDia(sel.fechaInicio), fechaFin: aDia(sel.fechaFin), puntos: { ...VACIA.puntos, ...sel.puntos } });

    const guardarLiga = async (e) => {
        e.preventDefault();
        setGuardando(true);
        const { id, nombre, juego, expansion, formato, fechaInicio, fechaFin, premios, descripcion, publicado, puntos } = form;
        const datos = { nombre, juego, expansion, formato, fechaInicio, fechaFin, premios, descripcion, publicado, puntos };
        const liga = await ejecutar(() => (id ? actualizarLiga(id, datos) : crearLiga(datos)), id ? 'Liga actualizada.' : 'Liga creada. Ahora agrega a los jugadores.');
        setGuardando(false);
        if (liga) { setForm(null); setSelId(liga._id); }
    };

    const borrarLiga = async () => {
        setMensaje(null);
        try {
            await eliminarLiga(sel._id);
            setLigas((ls) => ls.filter((l) => l._id !== sel._id));
            setSelId(null); setConfirmarBorrar(false);
            setMensaje({ tipo: 'ok', texto: 'Liga eliminada.' });
        } catch (e) { setMensaje({ tipo: 'error', texto: e.message }); }
    };

    return (
        <div className="contenedor pagina">
            <div className="encabezado-pagina">
                <div className="pila-chica">
                    <h1 className="titulo-pagina">Ligas</h1>
                    <p className="texto-suave texto-grande">Crea la liga de cada expansión, inscribe jugadores y anota los resultados de cada jornada. La tabla se calcula sola y la ven los clientes en Eventos y en su cuenta.</p>
                </div>
                <button type="button" className="btn btn--rojo" onClick={() => { setMensaje(null); setForm({ ...VACIA }); }}>Nueva liga</button>
            </div>

            {mensaje && <p className={`alerta ${mensaje.tipo === 'ok' ? 'alerta--ok' : 'alerta--error'}`} role="status">{mensaje.texto}</p>}

            {form && (
                <form className="tarjeta tarjeta--rosa pila" onSubmit={guardarLiga} aria-labelledby="liga-form-t">
                    <div className="encabezado-seccion">
                        <h2 id="liga-form-t" className="titulo-tarjeta">{form.id ? 'Editar liga' : 'Nueva liga'}</h2>
                        <button type="button" className="btn-texto" onClick={() => setForm(null)}>Cerrar</button>
                    </div>
                    <div className="rejilla-formulario">
                        <label className="etiqueta">Nombre<input className="campo" required maxLength={80} placeholder="Ej. Liga Foundations" {...campo('nombre')} /></label>
                        <label className="etiqueta">Juego
                            <select className="campo" {...campo('juego')}>{JUEGOS.filter((j) => j.id !== 'otro').map((j) => <option key={j.id} value={j.nombre}>{j.nombre}</option>)}</select>
                        </label>
                        <label className="etiqueta">Expansión<input className="campo" maxLength={80} placeholder="Ej. Foundations" {...campo('expansion')} /></label>
                        <label className="etiqueta">Formato<input className="campo" maxLength={60} placeholder="Ej. Sellado, Draft, Standard" {...campo('formato')} /></label>
                        <label className="etiqueta">Inicio<input className="campo" type="date" required {...campo('fechaInicio')} /></label>
                        <label className="etiqueta">Fin<input className="campo" type="date" required min={form.fechaInicio} {...campo('fechaFin')} /></label>
                    </div>
                    <fieldset className="fila-botones sin-borde">
                        <legend className="etiqueta">Puntos por partida</legend>
                        <label className="etiqueta etiqueta--fila">Victoria<input className="campo campo--num" type="number" min="0" max="30" {...campoPts('victoria')} /></label>
                        <label className="etiqueta etiqueta--fila">Empate<input className="campo campo--num" type="number" min="0" max="30" {...campoPts('empate')} /></label>
                        <label className="etiqueta etiqueta--fila">Derrota<input className="campo campo--num" type="number" min="0" max="30" {...campoPts('derrota')} /></label>
                    </fieldset>
                    <label className="etiqueta">Premios (opcional)<input className="campo" maxLength={600} placeholder="Ej. 1º lugar: caja de sobres; 2º y 3º: sobres" {...campo('premios')} /></label>
                    <label className="etiqueta">Descripción (opcional)<textarea className="campo" rows="2" maxLength={1500} placeholder="Días de juego, cuota, reglas…" {...campo('descripcion')} /></label>
                    <label className="casilla"><input type="checkbox" checked={!!form.publicado} onChange={(e) => setForm({ ...form, publicado: e.target.checked })} />Publicada (los clientes ven la tabla)</label>
                    <div className="fila-botones">
                        <button type="submit" className="btn btn--rojo" disabled={guardando}>{guardando ? 'Guardando…' : form.id ? 'Guardar cambios' : 'Crear liga'}</button>
                        <button type="button" className="btn btn--contorno" onClick={() => setForm(null)}>Cancelar</button>
                    </div>
                </form>
            )}

            {ligas.length > 0 && (
                <div role="tablist" aria-label="Elegir liga" className="fila-botones">
                    {ligas.map((l) => (
                        <button key={l._id} type="button" role="tab" aria-selected={l._id === selId} className={`chip ${l._id === selId ? 'activo' : ''}`}
                            onClick={() => { setSelId(l._id); setConfirmarBorrar(false); }}>
                            {l.nombre} · {ESTADO_LIGA[l.estado]}{l.publicado ? '' : ' (oculta)'}
                        </button>
                    ))}
                </div>
            )}
            {ligas.length === 0 && !form && <p className="texto-suave">Todavía no hay ligas. Crea la primera con "Nueva liga".</p>}

            {sel && (
                <div className="pila">
                    <section className="tarjeta pila">
                        <div className="encabezado-seccion">
                            <div className="pila-chica">
                                <h2 className="titulo-tarjeta">{sel.nombre}</h2>
                                <span className="texto-suave texto-chico">{[sel.juego, sel.expansion, sel.formato].filter(Boolean).join(' · ')} · {fechaCorta(sel.fechaInicio)} – {fechaCorta(sel.fechaFin)} · {sel.jugadores.length} jugadores · {sel.jornadas.length} jornadas</span>
                            </div>
                            <div className="fila-botones">
                                <button type="button" className="btn btn--contorno btn--chico" onClick={abrirEditar}>Editar</button>
                                {esGestion && (confirmarBorrar ? (
                                    <>
                                        <span className="texto-chico">¿Eliminar la liga y todos sus resultados?</span>
                                        <button type="button" className="btn btn--rojo btn--chico" onClick={borrarLiga}>Sí, eliminar</button>
                                        <button type="button" className="btn-texto" onClick={() => setConfirmarBorrar(false)}>No</button>
                                    </>
                                ) : <button type="button" className="btn-texto" onClick={() => setConfirmarBorrar(true)}>Eliminar</button>)}
                            </div>
                        </div>
                        <h3 className="titulo-chico">Tabla de posiciones</h3>
                        <TablaLiga tabla={sel.tabla} />
                    </section>

                    <div className="con-lateral con-lateral--derecha">
                        <div className="contenido pila">
                            <Jornadas liga={sel} ejecutar={ejecutar} />
                        </div>
                        <aside className="lateral pila">
                            <Jugadores liga={sel} ejecutar={ejecutar} />
                        </aside>
                    </div>
                </div>
            )}
        </div>
    );
}

// --- Jugadores: con cuenta (búsqueda) o invitados ---
function Jugadores({ liga, ejecutar }) {
    const [q, setQ] = useState('');
    const [resultados, setResultados] = useState([]);
    const [invitado, setInvitado] = useState('');
    const [confirmar, setConfirmar] = useState(null);

    useEffect(() => {
        if (q.trim().length < 2) return undefined;
        const t = setTimeout(() => buscarCuentas(q.trim()).then(setResultados).catch(() => setResultados([])), 300);
        return () => clearTimeout(t);
    }, [q]);
    const visibles = q.trim().length < 2 ? [] : resultados;
    const yaEsta = new Set(liga.jugadores.map((j) => String(j.usuario?._id || j.usuario || '')));

    const agregarCuenta = async (u) => {
        const r = await ejecutar(() => agregarJugador(liga._id, { usuario: u.id }), `${u.nombre} se agregó a la liga.`);
        if (r) { setQ(''); setResultados([]); }
    };
    const agregarInvitado = async (e) => {
        e.preventDefault();
        if (!invitado.trim()) return;
        const r = await ejecutar(() => agregarJugador(liga._id, { nombre: invitado.trim() }), `${invitado.trim()} se agregó como invitado.`);
        if (r) setInvitado('');
    };

    return (
        <section className="tarjeta pila" aria-labelledby="jug-t">
            <h3 id="jug-t" className="titulo-tarjeta">Jugadores ({liga.jugadores.length})</h3>
            <label className="etiqueta">Agregar jugador con cuenta
                <input className="campo" type="search" placeholder="Nombre, correo o Wizards ID" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            {visibles.length > 0 && (
                <ul className="lista-simple">
                    {visibles.map((u) => (
                        <li key={u.id} className="lista-simple__fila">
                            <span className="pila-chica"><strong>{u.nombre}</strong><span className="texto-suave texto-chico">{u.email}</span></span>
                            {yaEsta.has(String(u.id))
                                ? <span className="texto-suave texto-chico">Ya está</span>
                                : <button type="button" className="btn btn--contorno-rojo btn--chico" onClick={() => agregarCuenta(u)}>Agregar</button>}
                        </li>
                    ))}
                </ul>
            )}
            {q.trim().length >= 2 && visibles.length === 0 && <span className="texto-suave texto-chico">Sin resultados. Si no tiene cuenta, agrégalo como invitado.</span>}

            <form className="fila-botones" onSubmit={agregarInvitado}>
                <label className="sr-only" htmlFor="invitado">Nombre del invitado</label>
                <input id="invitado" className="campo campo--ancho" maxLength={60} placeholder="Invitado sin cuenta (nombre)" value={invitado} onChange={(e) => setInvitado(e.target.value)} />
                <button type="submit" className="btn btn--contorno btn--chico" disabled={!invitado.trim()}>Agregar</button>
            </form>

            <ul className="lista-simple">
                {liga.jugadores.map((j) => (
                    <li key={j._id} className="lista-simple__fila">
                        <span className="pila-chica"><strong>{j.nombre}</strong><span className="texto-suave texto-chico">{j.usuario ? j.usuario.email || 'Con cuenta' : 'Invitado'}</span></span>
                        {confirmar === j._id ? (
                            <span className="fila-botones">
                                <button type="button" className="btn btn--rojo btn--chico" onClick={async () => { await ejecutar(() => quitarJugador(liga._id, j._id), `${j.nombre} salió de la liga.`); setConfirmar(null); }}>Quitar</button>
                                <button type="button" className="btn-texto" onClick={() => setConfirmar(null)}>No</button>
                            </span>
                        ) : <button type="button" className="btn-texto" onClick={() => setConfirmar(j._id)}>Quitar</button>}
                    </li>
                ))}
            </ul>
            {liga.jugadores.length === 0 && <p className="texto-suave texto-chico">Agrega jugadores para poder capturar jornadas.</p>}
        </section>
    );
}

// --- Jornadas: captura de V/E/D por jugador ---
function Jornadas({ liga, ejecutar }) {
    const [captura, setCaptura] = useState(null);   // { id?, fecha, nota, filas: { [jugadorId]: {victorias, empates, derrotas} } }
    const [confirmar, setConfirmar] = useState(null);
    const nombres = useMemo(() => Object.fromEntries(liga.jugadores.map((j) => [j._id, j.nombre])), [liga.jugadores]);
    const pts = { victoria: 3, empate: 1, derrota: 0, ...liga.puntos };

    const nueva = () => setCaptura({ fecha: hoy(), nota: '', filas: {} });
    const editar = (j) => setCaptura({
        id: j._id, fecha: aDia(j.fecha), nota: j.nota || '',
        filas: Object.fromEntries(j.resultados.map((r) => [r.jugador, { victorias: r.victorias, empates: r.empates, derrotas: r.derrotas }])),
    });
    const fijar = (jid, k, v) => setCaptura((c) => ({ ...c, filas: { ...c.filas, [jid]: { ...c.filas[jid], [k]: v } } }));

    const guardar = async (e) => {
        e.preventDefault();
        const resultados = Object.entries(captura.filas)
            .map(([jugador, f]) => ({ jugador, victorias: Number(f.victorias) || 0, empates: Number(f.empates) || 0, derrotas: Number(f.derrotas) || 0 }))
            .filter((r) => r.victorias + r.empates + r.derrotas > 0);
        const r = await ejecutar(() => guardarJornada(liga._id, { fecha: captura.fecha, nota: captura.nota, resultados }, captura.id),
            captura.id ? 'Jornada actualizada. La tabla ya refleja los cambios.' : 'Jornada guardada. La tabla ya se actualizó.');
        if (r) setCaptura(null);
    };

    const jornadas = [...liga.jornadas].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    const numero = (j) => liga.jornadas.findIndex((x) => x._id === j._id) + 1;

    return (
        <section className="tarjeta pila" aria-labelledby="jor-t">
            <div className="encabezado-seccion">
                <h3 id="jor-t" className="titulo-tarjeta">Jornadas</h3>
                {!captura && <button type="button" className="btn btn--rojo btn--chico" disabled={!liga.jugadores.length} onClick={nueva}>Capturar jornada</button>}
            </div>

            {captura && (
                <form className="pila tarjeta tarjeta--rosa" onSubmit={guardar}>
                    <div className="fila-botones">
                        <label className="etiqueta etiqueta--fila">Fecha<input className="campo" type="date" required value={captura.fecha} onChange={(e) => setCaptura({ ...captura, fecha: e.target.value })} /></label>
                        <label className="etiqueta etiqueta--fila campo--ancho">Nota<input className="campo" maxLength={200} placeholder="Opcional" value={captura.nota} onChange={(e) => setCaptura({ ...captura, nota: e.target.value })} /></label>
                    </div>
                    <p className="texto-suave texto-chico">Anota las partidas que ganó, empató y perdió cada jugador. Deja en blanco a quien no vino.</p>
                    <div className="tabla-caja">
                        <table className="tabla tabla--editable tabla-liga">
                            <thead><tr><th>Jugador</th><th className="num">Victorias</th><th className="num">Empates</th><th className="num">Derrotas</th><th className="num">Pts</th></tr></thead>
                            <tbody>
                                {liga.jugadores.map((j) => {
                                    const f = captura.filas[j._id] || {};
                                    const p = (Number(f.victorias) || 0) * pts.victoria + (Number(f.empates) || 0) * pts.empate + (Number(f.derrotas) || 0) * pts.derrota;
                                    const jugo = (Number(f.victorias) || 0) + (Number(f.empates) || 0) + (Number(f.derrotas) || 0) > 0;
                                    return (
                                        <tr key={j._id}>
                                            <td>{j.nombre}</td>
                                            {['victorias', 'empates', 'derrotas'].map((k) => (
                                                <td key={k} className="num">
                                                    <input className="campo campo--num" type="number" min="0" max="30" inputMode="numeric" aria-label={`${k} de ${j.nombre}`}
                                                        value={f[k] ?? ''} onChange={(e) => fijar(j._id, k, e.target.value)} />
                                                </td>
                                            ))}
                                            <td className="num">{jugo ? <strong>{p}</strong> : <span className="texto-suave">—</span>}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <div className="fila-botones">
                        <button type="submit" className="btn btn--rojo">{captura.id ? 'Guardar cambios' : 'Guardar jornada'}</button>
                        <button type="button" className="btn btn--contorno" onClick={() => setCaptura(null)}>Cancelar</button>
                    </div>
                </form>
            )}

            {jornadas.map((j) => (
                <details key={j._id} className="liga__historial tarjeta">
                    <summary>
                        Jornada {numero(j)} · {fechaCorta(j.fecha)} · {j.resultados.length} jugadores{j.nota ? ` · ${j.nota}` : ''}
                    </summary>
                    <ul className="pila-chica">
                        {j.resultados.map((r) => (
                            <li key={r.jugador} className="liga__jornada texto-chico">
                                <span>{nombres[r.jugador] || 'Jugador eliminado'}</span>
                                <span>{r.victorias}-{r.empates}-{r.derrotas} · <strong>+{r.victorias * pts.victoria + r.empates * pts.empate + r.derrotas * pts.derrota} pts</strong></span>
                            </li>
                        ))}
                    </ul>
                    <div className="fila-botones">
                        <button type="button" className="btn btn--contorno btn--chico" onClick={() => editar(j)}>Editar</button>
                        {confirmar === j._id ? (
                            <>
                                <span className="texto-chico">¿Eliminar esta jornada? Sus puntos se restan de la tabla.</span>
                                <button type="button" className="btn btn--rojo btn--chico" onClick={async () => { await ejecutar(() => eliminarJornada(liga._id, j._id), 'Jornada eliminada.'); setConfirmar(null); }}>Sí</button>
                                <button type="button" className="btn-texto" onClick={() => setConfirmar(null)}>No</button>
                            </>
                        ) : <button type="button" className="btn-texto" onClick={() => setConfirmar(j._id)}>Eliminar</button>}
                    </div>
                </details>
            ))}
            {jornadas.length === 0 && !captura && <p className="texto-suave texto-chico">Aún no hay jornadas. Después de cada día de liga, captura los resultados aquí.</p>}
        </section>
    );
}
