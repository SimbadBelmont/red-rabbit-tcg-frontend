import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePedido } from '../context/PedidoContext';
import { IconoCarrito, IconoMenu, IconoUsuario } from './Iconos';
import MenuCuenta from './MenuCuenta';
import BotonTema from './BotonTema';
import { Foquitos, GorroNavidad } from './Navidad';
import { esNavidad } from '../utils/temporada';
import logoMarca from '../assets/logo-marca.png';
import logoTexto from '../assets/logo-texto.png';

const PUBLICAS = [
    { to: '/', label: 'Inicio', end: true },
    { to: '/catalogo', label: 'Catálogo' },
    { to: '/eventos', label: 'Eventos' },
    { to: '/contacto', label: 'Contacto' },
];
// Solo aparecen con una cuenta de la tienda
const STAFF = [
    { to: '/gestion/pedidos', label: 'Pedidos' },
    { to: '/inventario', label: 'Inventario' },
    { to: '/punto-de-venta', label: 'Punto de Venta' },
];

export default function Navbar() {
    const { user, esStaff, abrirAcceso } = useAuth();
    const { cantidad } = usePedido();
    const [abierto, setAbierto] = useState(false);
    const navidad = esNavidad();
    // El personal no necesita "Inicio" en el menú (el logo sigue llevando a la portada)
    const enlaces = esStaff ? [...PUBLICAS.filter((e) => e.to !== '/'), ...STAFF] : PUBLICAS;

    return (
        <header className={`navbar ${navidad ? 'navbar--navidad' : ''}`}>
            <div className="contenedor navbar__fila">
                <Link to="/" className="marca" aria-label="Red Rabbit TCG Store, inicio" onClick={() => setAbierto(false)}>
                    <span className="marca__caja">
                        <img src={logoMarca} alt="" className="marca__simbolo" />
                        {navidad && <GorroNavidad className="gorro-navidad--navbar" />}
                    </span>
                    <img src={logoTexto} alt="Red Rabbit TCG Store" className="marca__texto" />
                </Link>

                <button type="button" className="navbar__menu" aria-label="Abrir menú" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
                    <IconoMenu />
                </button>

                <nav aria-label="Principal" className={`navbar__enlaces ${abierto ? 'abierto' : ''}`}>
                    {enlaces.map((e) => (
                        <NavLink key={e.to} to={e.to} end={e.end} className="navbar__enlace" onClick={() => setAbierto(false)}>{e.label}</NavLink>
                    ))}
                    <BotonTema conTexto className="boton-tema--menu" />
                </nav>

                <div className="navbar__acciones">
                    <BotonTema className="boton-tema--barra" />
                    <NavLink to="/pedido" className="navbar__carrito" aria-label={`Mi pedido, ${cantidad} ${cantidad === 1 ? 'carta' : 'cartas'}`}>
                        <span className="navbar__carrito-icono">
                            <IconoCarrito />
                            {cantidad > 0 && <span className="navbar__burbuja">{cantidad}</span>}
                        </span>
                        <span className="navbar__carrito-texto">Mi pedido</span>
                    </NavLink>
                    {user ? (
                        <MenuCuenta onNavegar={() => setAbierto(false)} />
                    ) : (
                        <button type="button" className="btn btn--rojo btn--chico" onClick={() => { setAbierto(false); abrirAcceso('login'); }}>
                            <IconoUsuario /> Entrar
                        </button>
                    )}
                </div>
            </div>
            {navidad && <Foquitos />}
        </header>
    );
}
