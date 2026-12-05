import React from "react";
import usePushNotifications from "../hooks/usePushNotifications";
import { notificacionesDisponibles } from "../utils/notificaciones";

function PushManager() {
    const { permission, subscription, error, subscribe, unsubscribe } = usePushNotifications();
    const [sending, setSending] = React.useState(false);
    const [message, setMessage] = React.useState("");

    const sendTest = async () => {
        setSending(true);
        const res = await fetch(`${process.env.REACT_APP_API_URL || "https://pardo-backend-3fp6.onrender.com"}/api/push/send-test`, { method: "POST" });
        const data = await res.json().catch(() => ({}));
        setMessage(data.message || "Notificación enviada");
        setSending(false);
    };

    const estado = permission === "granted" ? "ok" : permission === "denied" ? "no" : "wait";
    const soportado = notificacionesDisponibles();

    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">📲 Notificaciones Push</h2>
                <p className="page__sub">Avisos del sistema aunque la app esté cerrada.</p>
            </header>

            <div className="panel" style={{ textAlign: "center" }}>
                <p style={{ margin: "0 0 14px" }}>
                    <span className={"status-pill is-" + estado}>
                        {permission === "granted" ? "✅ Permitidas" : permission === "denied" ? "❌ Bloqueadas" : permission === "unsupported" ? "🚫 No disponible" : "⚠️ No decididas"}
                    </span>
                </p>

                {!soportado && <p className="page__sub">Este entorno no admite notificaciones push.</p>}
                {error && <p className="auth-error" role="alert">{error}</p>}

                {soportado && permission !== "granted" && (
                    <button onClick={subscribe} className="btn btn--primary">🔔 Activar notificaciones</button>
                )}

                {permission === "granted" && subscription && (
                    <div>
                        <p className="page__sub">Suscripción activa</p>
                        <div className="center-row" style={{ marginTop: "14px", marginBottom: 0 }}>
                            <button onClick={sendTest} disabled={sending} className="btn btn--soft">
                                {sending ? "Enviando..." : "📬 Enviar prueba"}
                            </button>
                            <button onClick={unsubscribe} className="btn btn--danger">Desactivar</button>
                        </div>
                    </div>
                )}

                {message && <p className="export-ok" role="status">{message}</p>}
            </div>
        </div>
    );
}

export default PushManager;
