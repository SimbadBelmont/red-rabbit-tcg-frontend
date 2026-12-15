import { useState } from 'react';
import { TIENDA } from '../datos/tienda';
import { useAuth } from '../context/AuthContext';
import { enviarContacto } from '../services/contactoService';

const VACIO = { nombre: '', email: '', telefono: '', asunto: 'Duda sobre una carta', mensaje: '', sitio: '' };

export default function Contacto() {
    const { user } = useAuth();
    // Si hay sesión, se llenan nombre, correo y teléfono
    const [form, setForm] = useState(() => ({ ...VACIO, nombre: user?.nombre || '', email: user?.email || '', telefono: user?.telefono || '' }));
    const [estado, setEstado] = useState({ enviando: false, ok: false, error: '' });
    const campo = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

    const enviar = async (e) => {
        e.preventDefault();
        setEstado({ enviando: true, ok: false, error: '' });
        try {
            await enviarContacto(form);
            setEstado({ enviando: false, ok: true, error: '' });
            setForm((f) => ({ ...f, mensaje: '' }));
        } catch (err) {
            setEstado({ enviando: false, ok: false, error: err.message });
        }
    };

    return (
        <div className="contenedor pagina">
            <div className="pila-chica">
                <h1 className="titulo-pagina">Visítanos en Cuernavaca</h1>
                <p className="texto-suave texto-grande">Ven a jugar, a cambiar cartas o a recoger tu pedido.</p>
            </div>
            <div className="con-lateral con-lateral--derecha">
                <div className="contenido pila">
                    {TIENDA.mapaUrl
                        ? <iframe title={`Mapa: ${TIENDA.direccionCorta}`} src={TIENDA.mapaUrl} className="mapa" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
                        : <div className="mapa mapa--vacio">[Mapa de Google Maps]</div>}
                    <div className="rejilla rejilla--220">
                        <div className="tarjeta pila-chica"><span className="sobretitulo">DIRECCIÓN</span>{TIENDA.direccion.map((l) => <span key={l}>{l}</span>)}
                            <a href={TIENDA.comoLlegarUrl} target="_blank" rel="noreferrer" className="enlace-fuerte">Cómo llegar →</a></div>
                        <div className="tarjeta pila-chica"><span className="sobretitulo">HORARIO</span>{TIENDA.horario.map((h) => <span key={h.dias}><strong>{h.dias}:</strong> {h.horas}</span>)}</div>
                        <div className="tarjeta pila-chica"><span className="sobretitulo">CONTACTO</span><a href={`mailto:${TIENDA.correo}`}>{TIENDA.correo}</a><span>{TIENDA.telefono}</span></div>
                    </div>
                </div>
                <form className="tarjeta tarjeta--rosa lateral pila" onSubmit={enviar}>
                    <h2 className="titulo-tarjeta">Escríbenos</h2>
                    {estado.ok ? (
                        <div className="pila">
                            <p className="alerta alerta--ok" role="status">¡Gracias, {form.nombre.split(' ')[0]}! Recibimos tu mensaje y te responderemos a <b>{form.email}</b> lo antes posible.</p>
                            <button type="button" className="btn btn--contorno" onClick={() => setEstado({ enviando: false, ok: false, error: '' })}>Enviar otro mensaje</button>
                        </div>
                    ) : (
                        <>
                            <label className="etiqueta">Nombre<input className="campo" required maxLength={80} autoComplete="name" {...campo('nombre')} /></label>
                            <label className="etiqueta">Correo electrónico<input className="campo" type="email" required maxLength={120} autoComplete="email" {...campo('email')} /></label>
                            <label className="etiqueta">Teléfono (opcional)<input className="campo" type="tel" maxLength={30} autoComplete="tel" {...campo('telefono')} /></label>
                            <label className="etiqueta">Asunto
                                <select className="campo" {...campo('asunto')}>
                                    <option>Duda sobre una carta</option><option>Eventos</option><option>Compra / venta de colección</option><option>Otro</option>
                                </select>
                            </label>
                            <label className="etiqueta">Mensaje<textarea className="campo" rows="5" required minLength={10} maxLength={3000} {...campo('mensaje')} /></label>
                            {/* Campo trampa para robots: oculto para las personas */}
                            <input type="text" name="sitio" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" {...campo('sitio')} />
                            {estado.error && <p className="alerta alerta--error">{estado.error}</p>}
                            <button type="submit" className="btn btn--rojo btn--grande" disabled={estado.enviando}>{estado.enviando ? 'Enviando…' : 'Enviar mensaje'}</button>
                        </>
                    )}
                </form>
            </div>
        </div>
    );
}
