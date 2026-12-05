import React from "react";
import { useAlmacen, nuevoId } from "../utils/almacen";
import { analizarINCI } from "../utils/pardoIA";
import { mostrarNotificacion } from "../utils/notificaciones";

/* ============================================================================
   Peluquería Pro: fichas de clientas, calculadora de mezcla, análisis de INCI
   y temporizadores simultáneos. Todo local, sin servidor.
   ========================================================================== */

const PROPORCIONES = [
    { id: "1:1", factor: 1, nota: "Cobertura y tono sobre tono" },
    { id: "1:1.5", factor: 1.5, nota: "Aclarados con alta lift" },
    { id: "1:2", factor: 2, nota: "Matices, pasteles y baños de color" },
    { id: "1:2.5", factor: 2.5, nota: "Tonos muy suaves o reflejos" }
];

const PRESETS = [10, 20, 30, 45];

function mmss(segundos) {
    const s = Math.max(0, segundos);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
}

function Peluqueria() {
    const [pestana, setPestana] = React.useState("clientas");
    const [clientas, setClientas] = useAlmacen("pardo_salon_clientas", []);
    const [temporizadores, setTemporizadores] = useAlmacen("pardo_salon_timers", []);

    /* ---------------- clientas ---------------- */
    const [ficha, setFicha] = React.useState({ nombre: "", telefono: "", tono: "", formula: "", notas: "" });

    const guardarClienta = (e) => {
        e.preventDefault();
        if (!ficha.nombre.trim()) return;
        setClientas((prev) => [{ ...ficha, id: nuevoId(), creada: new Date().toISOString() }, ...prev]);
        setFicha({ nombre: "", telefono: "", tono: "", formula: "", notas: "" });
    };

    const borrarClienta = (id) => {
        if (!window.confirm("¿Eliminar esta ficha?")) return;
        setClientas((prev) => prev.filter((c) => c.id !== id));
    };

    /* ---------------- mezcla ---------------- */
    const [mezcla, setMezcla] = React.useState({ gramos: 30, proporcion: "1:1", volumen: "20" });
    const factor = (PROPORCIONES.find((p) => p.id === mezcla.proporcion) || PROPORCIONES[0]).factor;
    const gramosTinte = Number(mezcla.gramos) || 0;
    const gramosOxidante = +(gramosTinte * factor).toFixed(1);
    const totalMezcla = +(gramosTinte + gramosOxidante).toFixed(1);

    /* ---------------- temporizadores ---------------- */
    React.useEffect(() => {
        const intervalo = setInterval(() => {
            setTemporizadores((prev) => {
                if (!prev.some((t) => t.activo)) return prev;
                return prev.map((t) => {
                    if (!t.activo) return t;
                    if (t.restante <= 1) return { ...t, restante: 0, activo: false, terminado: true };
                    return { ...t, restante: t.restante - 1 };
                });
            });
        }, 1000);
        return () => clearInterval(intervalo);
    }, [setTemporizadores]);

    React.useEffect(() => {
        temporizadores.forEach((t) => {
            if (t.terminado && !t.avisado) {
                mostrarNotificacion("⏱️ Temporizador terminado", t.nombre + " · " + t.minutos + " min");
                setTemporizadores((prev) => prev.map((x) => (x.id === t.id ? { ...x, avisado: true } : x)));
            }
        });
    }, [temporizadores, setTemporizadores]);

    const crearTemporizador = (minutos) => {
        setTemporizadores((prev) => [
            { id: nuevoId(), nombre: "Tiempo de " + minutos + " min", minutos, restante: minutos * 60, activo: true, terminado: false, avisado: false },
            ...prev
        ]);
    };

    const alternarTimer = (id) => {
        setTemporizadores((prev) => prev.map((t) => (t.id === id ? { ...t, activo: !t.activo && t.restante > 0 } : t)));
    };

    const reiniciarTimer = (id) => {
        setTemporizadores((prev) => prev.map((t) => (t.id === id ? { ...t, restante: t.minutos * 60, activo: true, terminado: false, avisado: false } : t)));
    };

    const borrarTimer = (id) => setTemporizadores((prev) => prev.filter((t) => t.id !== id));

    /* ---------------- INCI ---------------- */
    const [inci, setInci] = React.useState("");
    const grupos = React.useMemo(() => analizarINCI(inci), [inci]);

    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">✂️ Peluquería Pro</h2>
                <p className="page__sub">
                    Fichas, mezclas, INCI y tiempos. Nada sale de tu equipo.
                </p>
            </header>

            <div className="tabs">
                {[
                    ["clientas", "👩‍🦰 Clientas"],
                    ["mezcla", "🧪 Mezcla"],
                    ["inci", "🧴 INCI"],
                    ["tiempos", "⏱️ Tiempos"]
                ].map(([id, nombre]) => (
                    <button key={id} type="button" className={"tab" + (pestana === id ? " is-active" : "")} onClick={() => setPestana(id)}>
                        {nombre}
                    </button>
                ))}
            </div>

            {pestana === "clientas" && (
                <>
                    <section className="panel">
                        <h3 className="panel__title">Nueva ficha</h3>
                        <form onSubmit={guardarClienta} className="rejilla" style={{ alignItems: "end" }}>
                            <label className="campo">
                                <span>Nombre</span>
                                <input className="input" value={ficha.nombre} onChange={(e) => setFicha({ ...ficha, nombre: e.target.value })} placeholder="Nombre de la clienta" required />
                            </label>
                            <label className="campo">
                                <span>Teléfono</span>
                                <input className="input" value={ficha.telefono} onChange={(e) => setFicha({ ...ficha, telefono: e.target.value })} placeholder="600 000 000" />
                            </label>
                            <label className="campo">
                                <span>Tono base</span>
                                <input className="input" value={ficha.tono} onChange={(e) => setFicha({ ...ficha, tono: e.target.value })} placeholder="6.0 / 7.43" />
                            </label>
                            <label className="campo">
                                <span>Fórmula habitual</span>
                                <input className="input" value={ficha.formula} onChange={(e) => setFicha({ ...ficha, formula: e.target.value })} placeholder="7.1 + 20 vol, 1:1" />
                            </label>
                            <label className="campo" style={{ gridColumn: "1 / -1" }}>
                                <span>Notas (alergias, historial, reflejos…)</span>
                                <input className="input" value={ficha.notas} onChange={(e) => setFicha({ ...ficha, notas: e.target.value })} placeholder="Sensible al amoniaco, última deco hace 2 meses" />
                            </label>
                            <button type="submit" className="btn btn--primary">Guardar ficha</button>
                        </form>
                    </section>

                    <section className="panel" style={{ marginTop: "16px" }}>
                        <h3 className="panel__title">Clientas ({clientas.length})</h3>
                        {clientas.length === 0 ? (
                            <p className="vacio">Todavía no hay fichas. Añade la primera arriba.</p>
                        ) : (
                            <ul className="lista">
                                {clientas.map((c) => (
                                    <li key={c.id} className="item">
                                        <span className="item__main">
                                            <span className="item__title">{c.nombre} {c.tono && <span className="chip">tono {c.tono}</span>}</span>
                                            <span className="item__sub">
                                                {[c.telefono, c.formula, c.notas].filter(Boolean).join(" · ") || "Sin datos extra"}
                                            </span>
                                        </span>
                                        <span className="acciones">
                                            <button type="button" className="btn btn--soft btn--mini" onClick={() => setFicha({ nombre: c.nombre, telefono: c.telefono || "", tono: c.tono || "", formula: c.formula || "", notas: c.notas || "" })}>
                                                Editar
                                            </button>
                                            <button type="button" className="btn btn--danger btn--mini" onClick={() => borrarClienta(c.id)}>Borrar</button>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </>
            )}

            {pestana === "mezcla" && (
                <section className="panel">
                    <h3 className="panel__title">Calculadora de mezcla</h3>
                    <div className="rejilla">
                        <label className="campo">
                            <span>Gramos de tinte</span>
                            <input className="input" type="number" min="1" value={mezcla.gramos} onChange={(e) => setMezcla({ ...mezcla, gramos: e.target.value })} />
                        </label>
                        <label className="campo">
                            <span>Proporción</span>
                            <select className="input" value={mezcla.proporcion} onChange={(e) => setMezcla({ ...mezcla, proporcion: e.target.value })}>
                                {PROPORCIONES.map((p) => (
                                    <option key={p.id} value={p.id}>{p.id} — {p.nota}</option>
                                ))}
                            </select>
                        </label>
                        <label className="campo">
                            <span>Volumen del oxidante</span>
                            <select className="input" value={mezcla.volumen} onChange={(e) => setMezcla({ ...mezcla, volumen: e.target.value })}>
                                <option value="10">10 vol · depósito</option>
                                <option value="20">20 vol · cobertura</option>
                                <option value="30">30 vol · aclarar 3 niveles</option>
                                <option value="40">40 vol · muy controlado</option>
                            </select>
                        </label>
                    </div>

                    <div className="totales" style={{ marginTop: "14px" }}>
                        <div className="total"><span className="total__num">{gramosTinte} g</span><span className="total__label">Tinte</span></div>
                        <div className="total"><span className="total__num">{gramosOxidante} g</span><span className="total__label">Oxidante {mezcla.volumen} vol</span></div>
                        <div className="total"><span className="total__num">{totalMezcla} g</span><span className="total__label">Mezcla total</span></div>
                    </div>

                    <p className="mini" style={{ marginTop: "10px" }}>
                        {gramosOxidante} g de oxidante de {mezcla.volumen} volúmenes para {gramosTinte} g de tinte en {mezcla.proporcion}.
                        {" "}Añade siempre el oxidante al tinte, nunca al contrario.
                    </p>
                </section>
            )}

            {pestana === "inci" && (
                <section className="panel">
                    <h3 className="panel__title">Analizador de INCI</h3>
                    <label className="campo">
                        <span>Pega la lista de ingredientes</span>
                        <textarea className="input" rows="5" value={inci} onChange={(e) => setInci(e.target.value)} placeholder="Aqua, Sodium Laureth Sulfate, Cocamidopropyl Betaine, Dimethicone…" />
                    </label>
                    {inci.trim() === "" ? (
                        <p className="vacio">Pega un INCI y te digo qué grupos contiene.</p>
                    ) : grupos.length === 0 ? (
                        <p className="vacio">No he reconocido ningún grupo habitual. Puede ser una fórmula muy específica.</p>
                    ) : (
                        <ul className="lista" style={{ marginTop: "12px" }}>
                            {grupos.map((g) => (
                                <li key={g.id} className="item">
                                    <span className="item__main">
                                        <span className="item__title">{g.nombre} <span className="chip">{g.encontrados.length}</span></span>
                                        <span className="item__sub">{g.nota}</span>
                                        <span className="item__sub">{g.encontrados.join(", ")}</span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            )}

            {pestana === "tiempos" && (
                <section className="panel">
                    <h3 className="panel__title">Temporizadores</h3>
                    <div className="acciones">
                        {PRESETS.map((m) => (
                            <button key={m} type="button" className="btn btn--soft btn--mini" onClick={() => crearTemporizador(m)}>
                                + {m} min
                            </button>
                        ))}
                    </div>

                    {temporizadores.length === 0 ? (
                        <p className="vacio">Sin temporizadores. Pulsa un tiempo para empezar.</p>
                    ) : (
                        <ul className="lista" style={{ marginTop: "12px" }}>
                            {temporizadores.map((t) => (
                                <li key={t.id} className="item">
                                    <span className="item__main">
                                        <span className="reloj">{mmss(t.restante)}</span>
                                        <span className="item__sub">{t.nombre}{t.terminado ? " · ¡listo!" : t.activo ? " · en marcha" : " · en pausa"}</span>
                                    </span>
                                    <span className="acciones">
                                        <button type="button" className="btn btn--soft btn--mini" onClick={() => alternarTimer(t.id)}>
                                            {t.activo ? "Pausar" : "Seguir"}
                                        </button>
                                        <button type="button" className="btn btn--soft btn--mini" onClick={() => reiniciarTimer(t.id)}>Reiniciar</button>
                                        <button type="button" className="btn btn--danger btn--mini" onClick={() => borrarTimer(t.id)}>Quitar</button>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                    <p className="mini" style={{ marginTop: "10px" }}>Puedes tener varios a la vez: uno por clienta.</p>
                </section>
            )}

            <p className="mini" style={{ marginTop: "14px", textAlign: "center" }}>
                Referencia profesional orientativa. Los precios y el stock se gestionan en «Caja y stock».
            </p>
        </div>
    );
}

export default Peluqueria;
