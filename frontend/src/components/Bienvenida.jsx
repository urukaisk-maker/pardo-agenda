import React from "react";
import { Link } from "react-router-dom";
import FondoAnime from "./FondoAnime";
import { leerNombre, guardarNombre, validarNombre } from "../utils/nombre";

/* ============================================================================
   Primera pantalla: el nombre es obligatorio.
   También se reutiliza en /nombre para cambiarlo más adelante.
   ========================================================================== */

function Bienvenida({ editar = false, onListo }) {
    const [nombre, setNombre] = React.useState(() => (editar ? leerNombre() : ""));
    const [error, setError] = React.useState("");
    const [tocado, setTocado] = React.useState(false);
    const inputRef = React.useRef(null);

    React.useEffect(() => {
        if (inputRef.current) inputRef.current.focus();
    }, []);

    const problema = validarNombre(nombre);
    const puedeEntrar = problema === "";

    const enviar = (e) => {
        e.preventDefault();
        setTocado(true);
        if (!puedeEntrar) {
            setError(problema);
            return;
        }
        guardarNombre(nombre);
        setError("");
        if (onListo) onListo();
    };

    return (
        <div className="auth-screen auth-screen--login nombre-screen">
            <FondoAnime />
            <div className="auth-bg" aria-hidden="true" />
            <div className="auth-veil" aria-hidden="true" />

            <div className="auth-layout">
                <section className="auth-hero">
                    <p className="auth-eyebrow">{editar ? "◆ Tu nombre" : "◆ Bienvenida"}</p>
                    <h1 className="auth-hero__title">
                        {editar ? <>Cómo te <span>llamas</span></> : <>¿Cómo te <span>llamas</span>?</>}
                    </h1>
                    <p className="auth-hero__text">
                        Tu nombre aparece en la portada, en el menú y en el saludo del día.
                        Es lo único que Pardo necesita saber de ti: no hay cuentas, ni correos, ni contraseñas.
                    </p>
                    <ul className="auth-features">
                        <li>🐕 Pardo te llamará por tu nombre</li>
                        <li>🔒 Se guarda sólo en tu equipo</li>
                        <li>✏️ Puedes cambiarlo cuando quieras</li>
                    </ul>
                </section>

                <div className="auth-card">
                    <div className="auth-brand">
                        <span className="auth-logo" aria-hidden="true">🌸</span>
                        <h2 className="auth-title">
                            {editar ? "Cambiar nombre" : "Empezar"}
                            <small>Pardo Agenda</small>
                        </h2>
                    </div>

                    <form onSubmit={enviar} className="auth-form" noValidate>
                        <label className="campo" style={{ textAlign: "left" }}>
                            <span>Tu nombre</span>
                            <input
                                ref={inputRef}
                                className={"input" + (tocado && !puedeEntrar ? " input--error" : "")}
                                type="text"
                                value={nombre}
                                onChange={(e) => {
                                    setNombre(e.target.value);
                                    if (tocado) setError(validarNombre(e.target.value));
                                }}
                                onBlur={() => setTocado(true)}
                                placeholder="Miha, Manuel, Ana…"
                                autoComplete="given-name"
                                maxLength={28}
                                aria-invalid={tocado && !puedeEntrar}
                                aria-describedby="ayuda-nombre"
                                required
                            />
                        </label>

                        <p id="ayuda-nombre" className={"auth-note" + (tocado && problema ? " auth-note--error" : "")}>
                            {tocado && problema ? problema : "Obligatorio: sin nombre no se entra en la agenda."}
                        </p>

                        {error && <p className="auth-error" role="alert">{error}</p>}

                        <button type="submit" className="btn btn--primary auth-submit" disabled={!puedeEntrar}>
                            {editar ? "Guardar nombre" : "🌸 Entrar en mi agenda"}
                        </button>
                    </form>

                    <p className="auth-links">
                        <Link to="/proyecto">📖 Qué es Pardo Agenda</Link>
                    </p>
                    <p className="auth-note">
                        Al entrar aceptas los <Link to="/terminos">términos</Link> y la{" "}
                        <Link to="/privacidad">política de privacidad</Link>.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Bienvenida;
