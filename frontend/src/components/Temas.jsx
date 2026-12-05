import React from "react";
import { TEMAS, obtenerTema, temaGuardado, guardarTema } from "../theme";
import { fondoAnimadoActivo, guardarFondoAnimado } from "../utils/fondo";

function Temas() {
    const [theme, setTheme] = React.useState(() => temaGuardado());
    const [fondo, setFondo] = React.useState(() => fondoAnimadoActivo());

    const alternarFondo = () => {
        const nuevo = !fondo;
        guardarFondoAnimado(nuevo);
        setFondo(nuevo);
    };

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

            <section className="panel" style={{ marginTop: "18px" }}>
                <h3 className="panel__title">🌸 Fondo animado</h3>
                <p className="page__sub">
                    Pétalos de sakura, estrellas y aurora azul en movimiento detrás de la agenda.
                    Si notas el equipo lento (o prefieres quietud), apágalo: todo lo demás sigue igual.
                </p>
                <button
                    type="button"
                    className={"btn " + (fondo ? "btn--primary" : "btn--soft")}
                    onClick={alternarFondo}
                    aria-pressed={fondo}
                >
                    {fondo ? "🌸 Activado · pulsar para apagar" : "🌙 Desactivado · pulsar para encender"}
                </button>
            </section>
        </div>
    );
}

export default Temas;
