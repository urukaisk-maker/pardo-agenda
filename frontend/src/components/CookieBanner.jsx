import React from "react";

function CookieBanner() {
    const [visible, setVisible] = React.useState(() => !localStorage.getItem("pardo_cookies_accepted"));

    const acceptAll = () => {
        localStorage.setItem("pardo_cookies_accepted", "all");
        localStorage.setItem("pardo_cookie_analytics", "true");
        localStorage.setItem("pardo_cookie_marketing", "true");
        setVisible(false);
    };

    const acceptEssential = () => {
        localStorage.setItem("pardo_cookies_accepted", "essential");
        localStorage.setItem("pardo_cookie_analytics", "false");
        localStorage.setItem("pardo_cookie_marketing", "false");
        setVisible(false);
    };

    if (!visible) return null;

    return (
        <div className="cookie" role="dialog" aria-live="polite" aria-label="Aviso de cookies">
            <div className="cookie__head">
                <span className="cookie__icon" aria-hidden="true">🍪</span>
                <h3 className="cookie__title">Usamos cookies</h3>
                <p className="cookie__text">
                    Utilizamos cookies para mejorar tu experiencia, analizar el tráfico y personalizar el contenido.
                </p>
            </div>

            <div className="cookie__actions">
                <button onClick={acceptAll} className="btn btn--primary">✅ Aceptar todas</button>
                <button onClick={acceptEssential} className="btn btn--soft">Solo esenciales</button>
            </div>

            <p className="cookie__note">
                Al continuar aceptas nuestra <a href="/privacidad">Política de Privacidad</a> y <a href="/terminos">Términos de uso</a>
            </p>
        </div>
    );
}

export default CookieBanner;
