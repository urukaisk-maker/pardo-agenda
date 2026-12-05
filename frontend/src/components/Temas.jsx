import React from "react";
import { TEMAS, obtenerTema, temaGuardado, guardarTema } from "../theme";

function Temas() {
    const [theme, setTheme] = React.useState(() => temaGuardado());

    const selectTheme = (id) => {
        guardarTema(id);
        setTheme(id);
    };

    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">🎨 Temas</h2>
                <p className="page__sub">Elige el color de los acentos. El fondo azul noche se queda: es la firma de Pardo.</p>
            </header>

            <div className="themes__grid">
                {TEMAS.map(t => {
                    const activo = theme === t.id;
                    return (
                        <button
                            key={t.id}
                            onClick={() => selectTheme(t.id)}
                            className={"theme-card" + (activo ? " is-active" : "")}
                            style={activo ? { background: "linear-gradient(150deg, " + t.azul + ", " + t.cian + ")" } : undefined}
                            aria-pressed={activo}
                        >
                            <div className="theme-card__icon" aria-hidden="true">{t.icon}</div>
                            <div className="theme-card__name">{t.nombre}</div>
                            <div className="theme-card__dots" aria-hidden="true">
                                <span className="theme-dot" style={{ background: t.azul }} />
                                <span className="theme-dot" style={{ background: t.cielo }} />
                                <span className="theme-dot" style={{ background: t.cian }} />
                            </div>
                            {activo && <div className="theme-card__active">✓ Activo</div>}
                        </button>
                    );
                })}
            </div>

            <p className="page__sub" style={{ marginTop: "18px" }}>
                Tema actual: <strong>{obtenerTema(theme).nombre}</strong>
            </p>
        </div>
    );
}

export default Temas;
