import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext();

const leerUsuario = () => {
    try { return localStorage.getItem('token') ? JSON.parse(localStorage.getItem('usuario')) : null; } catch { return null; }
};

export const AuthProvider = ({ children }) => {
    // Al cargar la app, revisamos si ya hay sesión guardada
    const [user, setUser] = useState(leerUsuario);

    // Al abrir la página se confirma la sesión con el servidor: si cambió el rol, se desactivó la cuenta
    // o alguien editó los datos guardados en el navegador, manda lo que diga el servidor.
    useEffect(() => {
        if (!localStorage.getItem('token')) return;
        authService.perfil()
            .then((u) => {
                localStorage.setItem('usuario', JSON.stringify(u));
                setUser(u);
            })
            .catch(() => {
                if (!localStorage.getItem('token')) setUser(null); // 401: api() ya borró la sesión
            });
    }, []);

    // true justo después de cerrar sesión: las rutas privadas mandan al inicio, no al login
    const [salio, setSalio] = useState(false);

    const guardarSesion = ({ token, usuario }) => {
        setSalio(false);
        localStorage.setItem('token', token);
        localStorage.setItem('usuario', JSON.stringify(usuario));
        setUser(usuario);
    };

    const login = async (email, password) => guardarSesion(await authService.login(email, password));
    const registrar = async (datos) => guardarSesion(await authService.registrar(datos));
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        setSalio(true);
        setUser(null);
    };
    // cliente < staff (empleado) < encargado < admin
    const esStaff = ['staff', 'encargado', 'admin'].includes(user?.rol);
    const esGestion = ['encargado', 'admin'].includes(user?.rol);   // reportes por empleado
    const esAdmin = user?.rol === 'admin';                          // gestión de usuarios

    // Ventana emergente de acceso: modo 'login' o 'registro'; 'desde' = a dónde ir al entrar
    const [acceso, setAcceso] = useState({ abierto: false, modo: 'login', desde: null });
    const abrirAcceso = useCallback((modo = 'login', desde = null) => setAcceso({ abierto: true, modo, desde }), []);
    const cerrarAcceso = useCallback(() => setAcceso((a) => ({ ...a, abierto: false })), []);

    return (
        <AuthContext.Provider value={{ user, setUser, login, registrar, logout, salio, esStaff, esGestion, esAdmin, acceso, abrirAcceso, cerrarAcceso }}>
            {children}
        </AuthContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
