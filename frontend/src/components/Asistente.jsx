import React from "react";
import { Link } from "react-router-dom";
import { responder, SUGERENCIAS_IA } from "../utils/pardoIA";

/* ============================================================================
   Asistente Pardo: sugerencias para el día.
   Funciona sin conexión (no llama a ningún servicio) y tiene en cuenta, si
   existen, tus datos guardados en el equipo.
   ========================================================================== */

const SUGERENCIAS = [
    { icon: "📅", texto: "Elige tres tareas prioritarias para hoy. Lo demás puede esperar." },
    { icon: "💧", texto: "Bebe agua ahora mismo: un vaso cada dos horas es un buen ritmo." },
    { icon: "📔", texto: "Escribe tres líneas en el diario. No hace falta que sean bonitas." },
    { icon: "✅", texto: "Marca al menos dos hábitos antes de comer. Empezar temprano engancha." },
    { icon: "🎯", texto: "Revisa tus metas de la semana y elimina la que ya no te importe." },
    { icon: "📝", texto: "Apunta la idea que se te acaba de escapar en Notas." },
    { icon: "🧘", texto: "Diez minutos de silencio, sin pantallas. Cuenta como productividad." },
    { icon: "📚", texto: "Veinte páginas de un libro valen más que una hora de scroll." },
    { icon: "🏃", texto: "Treinta minutos de movimiento: paseo, bici o baile, da igual." },
    { icon: "😴", texto: "Pon una hora límite para dormir y respétala como una cita." },
    { icon: "🍅", texto: "Un Pomodoro de 25 minutos basta para arrancar lo que estás evitando." },
    { icon: "🧹", texto: "Ordena una sola superficie. La mesa limpia calma la cabeza." },
    { icon: "📇", texto: "Escribe a una persona con la que llevas semanas sin hablar." },
    { icon: "🛒", texto: "Revisa la lista de la compra antes de salir: ahora estás a tiempo." },
    { icon: "⭐", texto: "Elige un deseo pequeño y da hoy el primer paso hacia él." },
    { icon: "🌙", texto: "Anota cómo te has sentido hoy: mañana te servirá de pista." }
];

const CONTEXTO = {
    pardo_diary: { etiqueta: "entradas de diario", icon: "📔", plural: true },
    pardo_habits: { etiqueta: "hábitos", icon: "✅", plural: true },
    pardo_notes: { etiqueta: "notas", icon: "📝", plural: true },
    pardo_wishes: { etiqueta: "deseos", icon: "⭐", plural: true }
};

function leerNumero(clave) {
    try {
        const bruto = localStorage.getItem(clave);
        if (!bruto) return 0;
        const dato = JSON.parse(bruto);
        if (Array.isArray(dato)) return dato.length;
        if (typeof dato === "object" && dato !== null) return Object.keys(dato).length;
        return Number(dato) || 0;
    } catch (e) {
        return 0;
    }
}

function leerXP() {
    try {
        return parseInt(localStorage.getItem("pardo_xp") || "0", 10) || 0;
    } catch (e) {
        return 0;
    }
}

function barajar(lista) {
    const copia = lista.slice();
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = copia[i];
        copia[i] = copia[j];
        copia[j] = tmp;
    }
    return copia;
}

function Asistente() {
    const [consulta, setConsulta] = React.useState("");
    const [respuesta, setRespuesta] = React.useState(null);
    const [sugerencias, setSugerencias] = React.useState([]);
    const [cargando, setCargando] = React.useState(false);
    const [contexto, setContexto] = React.useState([]);

    React.useEffect(() => {
        const filas = [];
        Object.keys(CONTEXTO).forEach((clave) => {
            const n = leerNumero(clave);
            if (n > 0) {
                const c = CONTEXTO[clave];
                filas.push({ icon: c.icon, texto: n + " " + c.etiqueta });
            }
        });
        const xp = leerXP();
        if (xp > 0) filas.push({ icon: "⚡", texto: xp + " XP" });
        setContexto(filas);
    }, []);

    const generar = () => {
        setCargando(true);
        setSugerencias([]);
        setTimeout(() => {
            setSugerencias(barajar(SUGERENCIAS).slice(0, 5));
            setCargando(false);
        }, 600);
    };

    return (
        <div className="page">
            <header className="page__head">
                <h2 className="page__title">🤖 Asistente Pardo</h2>
                <p className="page__sub">
                    Ideas para hoy, elegidas al azar entre las que mejor funcionan. Sin enviar nada a internet.
                </p>
            </header>

            <section className="panel">
                <h3 className="panel__title">Pregunta a Pardo IA</h3>
                <p className="page__sub" style={{ marginBottom: "10px" }}>
                    Colorimetría, capilar, INCI, cocina, organización, caja, viajes o visagismo.
                    Responde con lo que sabe la app: ni claves ni conexión.
                </p>
                <form
                    className="fila"
                    onSubmit={(e) => {
                        e.preventDefault();
                        setRespuesta(responder(consulta));
                    }}
                >
                    <input
                        className="input"
                        style={{ flex: 1, minWidth: "220px" }}
                        value={consulta}
                        onChange={(e) => setConsulta(e.target.value)}
                        placeholder="¿Cómo neutralizo un rubio amarillo?"
                        aria-label="Consulta para Pardo IA"
                    />
                    <button type="submit" className="btn btn--primary">✨ Preguntar</button>
                </form>

                <div className="acciones" style={{ marginTop: "10px" }}>
                    {SUGERENCIAS_IA.slice(0, 6).map((s) => (
                        <button
                            key={s.texto}
                            type="button"
                            className="chip"
                            style={{ cursor: "pointer" }}
                            onClick={() => {
                                setConsulta(s.texto);
                                setRespuesta(responder(s.texto));
                            }}
                        >
                            {s.icon} {s.texto}
                        </button>
                    ))}
                </div>

                {respuesta && (
                    <div className="panel" style={{ marginTop: "14px", boxShadow: "none" }}>
                        <h4 className="panel__title">💡 {respuesta.titulo}</h4>
                        <ol className="sug-lista" style={{ marginTop: "8px" }}>
                            {respuesta.pasos.map((paso) => (
                                <li key={paso} className="sug">
                                    <span className="sug__texto">{paso}</span>
                                </li>
                            ))}
                        </ol>
                        <button type="button" className="btn btn--soft btn--mini" style={{ marginTop: "10px" }} onClick={() => { setRespuesta(null); setConsulta(""); }}>
                            Limpiar
                        </button>
                    </div>
                )}
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Tu contexto</h3>
                {contexto.length === 0 ? (
                    <p className="page__sub">
                        Todavía no hay datos. En cuanto uses el diario, los hábitos o las notas, el asistente
                        lo tendrá en cuenta.
                    </p>
                ) : (
                    <div className="contexto">
                        {contexto.map((c) => (
                            <span key={c.texto} className="contexto__chip">
                                <span aria-hidden="true">{c.icon}</span> {c.texto}
                            </span>
                        ))}
                    </div>
                )}

                <div className="center-row" style={{ marginTop: "16px", marginBottom: 0 }}>
                    <button type="button" className="btn btn--primary" onClick={generar} disabled={cargando}>
                        {cargando ? "🤔 Pensando…" : sugerencias.length ? "✨ Otras cinco ideas" : "✨ Generar sugerencias"}
                    </button>
                </div>
            </section>

            {sugerencias.length > 0 && (
                <section className="panel" style={{ marginTop: "16px" }}>
                    <h3 className="panel__title">Cinco ideas para hoy</h3>
                    <ul className="sug-lista">
                        {sugerencias.map((s) => (
                            <li key={s.texto} className="sug">
                                <span className="sug__icon" aria-hidden="true">{s.icon}</span>
                                <span className="sug__texto">{s.texto}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {sugerencias.length === 0 && !cargando && (
                <p className="page__sub" style={{ marginTop: "16px" }}>
                    Pulsa el botón y te propongo cinco cosas concretas para hoy.
                </p>
            )}

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Atajos</h3>
                <div className="center-row" style={{ marginTop: "10px", marginBottom: 0 }}>
                    <Link to="/pomodoro" className="btn btn--soft">🍅 Pomodoro</Link>
                    <Link to="/habitos" className="btn btn--soft">✅ Hábitos</Link>
                    <Link to="/diario" className="btn btn--soft">📔 Diario</Link>
                    <Link to="/notas" className="btn btn--soft">📝 Notas</Link>
                </div>
            </section>
        </div>
    );
}

export default Asistente;
