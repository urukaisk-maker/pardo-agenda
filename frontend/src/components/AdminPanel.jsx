import React from "react";
import { Link } from "react-router-dom";

/* ============================================================================
   Administración (solo cuenta de administrador con conexión al servidor).
   En modo invitado / escritorio no hay sesión en la nube, así que se explica
   en lugar de mostrar una pantalla vacía.
   ========================================================================== */

const API = process.env.REACT_APP_API_URL || "https://pardo-backend-3fp6.onrender.com";
const ADMIN = "admin@pardo.com";

const METRICAS = [
    { clave: "users", icon: "👥", nombre: "Usuarios" },
    { clave: "tasks", icon: "✅", nombre: "Tareas" },
    { clave: "notes", icon: "📝", nombre: "Notas" },
    { clave: "diary", icon: "📔", nombre: "Diario" },
    { clave: "habits", icon: "🎯", nombre: "Hábitos" },
    { clave: "wishes", icon: "⭐", nombre: "Deseos" }
];

function AdminPanel({ user }) {
    const [users, setUsers] = React.useState([]);
    const [stats, setStats] = React.useState(null);
    const [message, setMessage] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [sinSesion, setSinSesion] = React.useState(false);

    const isAdmin = user && user.email === ADMIN;

    const token = () => {
        try {
            return localStorage.getItem("pardo_token");
        } catch (e) {
            return null;
        }
    };

    const cargar = async (ruta) => {
        const t = token();
        if (!t) {
            setSinSesion(true);
            return null;
        }
        const respuesta = await fetch(API + ruta, { headers: { Authorization: "Bearer " + t } });
        const datos = await respuesta.json();
        if (!respuesta.ok) throw new Error(datos.error || "Respuesta " + respuesta.status);
        return datos;
    };

    const loadUsers = async () => {
        try {
            const datos = await cargar("/api/admin/users");
            if (datos) setUsers(datos.users || []);
        } catch (err) {
            setMessage("No se pudo cargar la lista: " + err.message);
        }
    };

    const loadStats = async () => {
        try {
            const datos = await cargar("/api/admin/stats");
            if (datos) setStats(datos);
        } catch (err) {
            setMessage("No se pudieron cargar las métricas: " + err.message);
        }
    };

    React.useEffect(() => {
        if (!isAdmin) return;
        setLoading(true);
        Promise.all([loadUsers(), loadStats()]).finally(() => setLoading(false));
    }, [isAdmin]);

    const deleteUser = async (id) => {
        if (!window.confirm("¿Eliminar este usuario? Esta acción no se puede deshacer.")) return;
        try {
            const t = token();
            const respuesta = await fetch(API + "/api/admin/users/" + id, {
                method: "DELETE",
                headers: { Authorization: "Bearer " + t }
            });
            const datos = await respuesta.json();
            if (respuesta.ok) {
                setMessage("Usuario eliminado.");
                await loadUsers();
                await loadStats();
            } else {
                setMessage(datos.error || "No se pudo eliminar.");
            }
        } catch (err) {
            setMessage("Error de red: " + err.message);
        }
    };

    if (!isAdmin || sinSesion) {
        return (
            <div className="page page--narrow">
                <header className="page__head">
                    <h2 className="page__title">🛡️ Administración</h2>
                    <p className="page__sub">Esta sección solo funciona con una cuenta de administrador conectada.</p>
                </header>

                <section className="panel">
                    <h3 className="panel__title">
                        {sinSesion ? "🔒 Sin sesión en la nube" : "🙅 Acceso restringido"}
                    </h3>
                    <div className="prose">
                        <p>
                            {sinSesion
                                ? "Estás usando Pardo Agenda en modo local (o en la app de escritorio). Ahí los datos son solo tuyos y no hay usuarios que administrar: la agenda funciona completa sin esta sección."
                                : "Tu cuenta no tiene permisos de administración. Todo lo demás de la agenda funciona con normalidad."}
                        </p>
                        <p>Opciones mientras tanto:</p>
                        <ul>
                            <li>Revisar el estado de la app en <strong>Diagnóstico</strong>.</li>
                            <li>Hacer una copia de tus datos en <strong>Exportar</strong>.</li>
                            <li>Leer cómo se guardan tus datos en <strong>Privacidad</strong>.</li>
                        </ul>
                    </div>
                    <div className="center-row" style={{ marginTop: "14px", marginBottom: 0 }}>
                        <Link to="/diagnostico" className="btn btn--soft">🧭 Diagnóstico</Link>
                        <Link to="/exportar" className="btn btn--soft">📤 Exportar</Link>
                        <Link to="/privacidad" className="btn btn--soft">🔒 Privacidad</Link>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">🛡️ Administración</h2>
                <p className="page__sub">Usuarios y métricas del servidor. Solo visible para {ADMIN}.</p>
            </header>

            {message && <p className="aviso aviso--error">{message}</p>}

            <section className="panel">
                <h3 className="panel__title">Resumen</h3>
                {loading && !stats ? (
                    <p className="page__sub">Cargando métricas…</p>
                ) : stats ? (
                    <div className="admin-stats">
                        {METRICAS.map((m) => (
                            <div key={m.clave} className="admin-stat">
                                <span className="admin-stat__icon" aria-hidden="true">{m.icon}</span>
                                <span className="admin-stat__num">{stats[m.clave] ?? 0}</span>
                                <span className="admin-stat__label">{m.nombre}</span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="page__sub">Sin datos del servidor todavía.</p>
                )}
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Usuarios ({users.length})</h3>
                {users.length === 0 ? (
                    <p className="page__sub">No hay usuarios registrados en la nube.</p>
                ) : (
                    <div className="admin-tabla">
                        <div className="admin-tabla__fila admin-tabla__fila--head">
                            <span>Usuario</span>
                            <span>Email</span>
                            <span>Acciones</span>
                        </div>
                        {users.map((u) => (
                            <div key={u.id} className="admin-tabla__fila">
                                <span className="admin-tabla__user">{u.username}</span>
                                <span className="admin-tabla__email">{u.email}</span>
                                <span>
                                    {u.email !== ADMIN ? (
                                        <button type="button" className="btn btn--danger btn--sm" onClick={() => deleteUser(u.id)}>
                                            Eliminar
                                        </button>
                                    ) : (
                                        <span className="status-pill is-ok">Admin</span>
                                    )}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default AdminPanel;
