import React from "react";
import { Link } from "react-router-dom";

function RecuperarPassword() {
    const [email, setEmail] = React.useState("");
    const [sent, setSent] = React.useState(false);
    const [error, setError] = React.useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!email) { setError("Introduce tu email"); return; }
        // Simular envío de email
        setSent(true);
        setError("");
    };

    if (sent) {
        return (
            <div className="auth-screen auth-screen--registro">
                <div className="auth-bg" aria-hidden="true" />
                <div className="auth-veil" aria-hidden="true" />
                <div className="auth-card auth-card--compact">
                    <div className="auth-brand">
                        <span className="auth-logo" aria-hidden="true">📧</span>
                        <h2 className="auth-title">Revisa tu email<small>Pardo Agenda</small></h2>
                    </div>
                    <p className="auth-hero__text" style={{ color: "#cbe3ff", textAlign: "center" }}>
                        Hemos enviado un enlace de recuperación a <strong>{email}</strong>
                    </p>
                    <Link to="/login" className="btn btn--primary auth-submit">Volver al login</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-screen auth-screen--registro">
            <div className="auth-bg" aria-hidden="true" />
            <div className="auth-veil" aria-hidden="true" />
            <div className="auth-card auth-card--compact">
                <div className="auth-brand">
                    <span className="auth-logo" aria-hidden="true">🔑</span>
                    <h2 className="auth-title">Recuperar<small>Contraseña</small></h2>
                </div>
                <p className="auth-note" style={{ marginTop: 0, paddingTop: 0, borderTop: "none" }}>
                    Introduce tu email y te enviaremos un enlace
                </p>
                {error && <p className="auth-error" role="alert">{error}</p>}
                <form onSubmit={handleSubmit} className="auth-form">
                    <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@email.com" autoComplete="email" required />
                    <button type="submit" className="btn btn--primary auth-submit">📧 Enviar enlace</button>
                </form>
                <p className="auth-links"><Link to="/login">Volver al login</Link></p>
            </div>
        </div>
    );
}

export default RecuperarPassword;
