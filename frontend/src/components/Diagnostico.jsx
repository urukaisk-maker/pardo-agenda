import React from "react";
import { Link } from "react-router-dom";
import { permisoNotificaciones } from "../utils/notificaciones";

/* ============================================================================
   Diagnóstico: comprobación rápida de que todo está en su sitio.
   Solo enlaza rutas que existen de verdad en App.jsx.
   ========================================================================== */

const SECCIONES = [
    { path: "/", icon: "🏡", name: "Hoy" },
    { path: "/dashboard", icon: "📊", name: "Dashboard" },
    { path: "/rachas", icon: "🔥", name: "Rachas" },
    { path: "/progreso", icon: "📸", name: "Mi progreso" },
    { path: "/calendario", icon: "📅", name: "Calendario" },
    { path: "/habitos", icon: "✅", name: "Hábitos" },
    { path: "/recordatorios", icon: "⏰", name: "Recordatorios" },
    { path: "/compras", icon: "🛒", name: "Compras" },
    { path: "/diario", icon: "📔", name: "Diario" },
    { path: "/notas", icon: "📝", name: "Notas" },
    { path: "/deseos", icon: "⭐", name: "Deseos" },
    { path: "/frases", icon: "💬", name: "Frases" },
    { path: "/logros", icon: "🏆", name: "Logros" },
    { path: "/estadisticas", icon: "📈", name: "Estadísticas" },
    { path: "/pomodoro", icon: "🍅", name: "Pomodoro" },
    { path: "/calculadora", icon: "🔢", name: "Calculadora" },
    { path: "/contactos", icon: "📇", name: "Contactos" },
    { path: "/servicios", icon: "🔗", name: "Servicios" },
    { path: "/juego", icon: "🎮", name: "Atrapa a Pardo" },
    { path: "/asistente", icon: "🤖", name: "Asistente" },
    { path: "/temas", icon: "🎨", name: "Temas" },
    { path: "/idiomas", icon: "🌍", name: "Idiomas" },
    { path: "/exportar", icon: "📤", name: "Exportar" },
    { path: "/notificaciones", icon: "🔔", name: "Notificaciones" },
    { path: "/notificaciones-push", icon: "📲", name: "Push" },
    { path: "/instalar", icon: "⬇️", name: "Instalar app" },
    { path: "/privacidad", icon: "🔒", name: "Privacidad" },
    { path: "/terminos", icon: "📜", name: "Términos" },
    { path: "/admin", icon: "🛡️", name: "Administración" }
];

const ETIQUETAS_PERMISO = {
    granted: { texto: "Permitido", clase: "is-ok" },
    denied: { texto: "Denegado", clase: "is-no" },
    default: { texto: "Sin decidir", clase: "is-wait" },
    unsupported: { texto: "No disponible", clase: "is-no" }
};

function leerAlmacenamiento() {
    const claves = [];
    let caracteres = 0;
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const clave = localStorage.key(i);
            if (clave && clave.indexOf("pardo") === 0) {
                claves.push(clave);
                caracteres += (localStorage.getItem(clave) || "").length;
            }
        }
    } catch (e) {
        return { claves: [], kb: "0", error: true };
    }
    return { claves, kb: (caracteres / 1024).toFixed(1), error: false };
}

function servicioWeb() {
    try {
        if (!("serviceWorker" in navigator)) return { texto: "No soportado", clase: "is-wait" };
        if (navigator.serviceWorker.controller) return { texto: "Activo", clase: "is-ok" };
        return { texto: "Registrándose", clase: "is-wait" };
    } catch (e) {
        return { texto: "Desconocido", clase: "is-wait" };
    }
}

function Diagnostico() {
    const [datos, setDatos] = React.useState(null);

    React.useEffect(() => {
        const almacen = leerAlmacenamiento();
        const permiso = permisoNotificaciones();
        const sw = servicioWeb();
        const escritorio = typeof window !== "undefined" && !!window.pardoDesktop;
        let cuenta = "Invitado local";
        try {
            if (localStorage.getItem("pardo_token")) cuenta = "Cuenta en la nube";
        } catch (e) { /* sin almacenamiento */ }

        setDatos({
            almacen,
            permiso,
            sw,
            escritorio,
            cuenta,
            online: typeof navigator !== "undefined" ? navigator.onLine : true,
            plataforma: (navigator && navigator.platform) || "—",
            version: (window.pardoDesktop && window.pardoDesktop.versions) || null,
            hora: new Date().toLocaleString("es-ES")
        });
    }, []);

    const etiquetaPermiso = (datos && ETIQUETAS_PERMISO[datos.permiso]) || ETIQUETAS_PERMISO.default;

    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">🧭 Diagnóstico</h2>
                <p className="page__sub">
                    Comprobación rápida del estado de la app. Nada sale de tu equipo.
                </p>
            </header>

            <section className="panel">
                <h3 className="panel__title">Estado</h3>
                {!datos ? (
                    <p className="page__sub">Comprobando…</p>
                ) : (
                    <ul className="diag-list">
                        <li className="diag-row">
                            <span className="diag-row__label">Modo</span>
                            <span className="diag-row__value">
                                {datos.escritorio ? "🖥️ App de escritorio" : "🌐 Navegador"} · {datos.cuenta}
                            </span>
                        </li>
                        <li className="diag-row">
                            <span className="diag-row__label">Conexión</span>
                            <span className="diag-row__value">
                                {datos.online ? "🟢 En línea" : "🟡 Sin conexión (los datos siguen guardados)"}
                            </span>
                        </li>
                        <li className="diag-row">
                            <span className="diag-row__label">Datos guardados</span>
                            <span className="diag-row__value">
                                {datos.almacen.claves.length} claves · {datos.almacen.kb} kB
                            </span>
                        </li>
                        <li className="diag-row">
                            <span className="diag-row__label">Notificaciones</span>
                            <span className={"status-pill " + etiquetaPermiso.clase}>{etiquetaPermiso.texto}</span>
                        </li>
                        <li className="diag-row">
                            <span className="diag-row__label">Modo sin conexión</span>
                            <span className={"status-pill " + datos.sw.clase}>{datos.sw.texto}</span>
                        </li>
                        <li className="diag-row">
                            <span className="diag-row__label">Plataforma</span>
                            <span className="diag-row__value">{datos.plataforma}</span>
                        </li>
                        {datos.version && (
                            <li className="diag-row">
                                <span className="diag-row__label">Versiones</span>
                                <span className="diag-row__value">
                                    Electron {datos.version.electron} · Chrome {datos.version.chrome}
                                </span>
                            </li>
                        )}
                        <li className="diag-row">
                            <span className="diag-row__label">Comprobado</span>
                            <span className="diag-row__value">{datos.hora}</span>
                        </li>
                    </ul>
                )}
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Todas las secciones ({SECCIONES.length})</h3>
                <p className="page__sub">Si algo no abre, este es el mapa completo para localizarlo.</p>
                <div className="tools__grid">
                    {SECCIONES.map((s) => (
                        <Link key={s.path} to={s.path} className="tool">
                            <span className="tool__icon" aria-hidden="true">{s.icon}</span>
                            <span className="tool__name">{s.name}</span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">¿Algo no funciona?</h3>
                <div className="center-row" style={{ marginTop: "10px", marginBottom: 0 }}>
                    <Link to="/exportar" className="btn btn--soft">📤 Copia de seguridad</Link>
                    <Link to="/notificaciones" className="btn btn--soft">🔔 Revisar avisos</Link>
                    <Link to="/temas" className="btn btn--soft">🎨 Ajustar la vista</Link>
                </div>
            </section>
        </div>
    );
}

export default Diagnostico;
