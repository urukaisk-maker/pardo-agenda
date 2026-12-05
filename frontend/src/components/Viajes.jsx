import React from "react";
import { useAlmacen, nuevoId, euros } from "../utils/almacen";

/* ============================================================================
   Viajes y deseos: wishlist con hucha por destino.
   ========================================================================== */

const APORTACIONES = [10, 25, 50];

function Viajes() {
    const [viajes, setViajes] = useAlmacen("pardo_viajes", []);
    const [nuevo, setNuevo] = React.useState({ destino: "", coste: "", ahorrado: "", notas: "" });

    const añadir = (e) => {
        e.preventDefault();
        if (!nuevo.destino.trim()) return;
        setViajes((prev) => [
            {
                id: nuevoId(),
                destino: nuevo.destino,
                coste: Number(nuevo.coste) || 0,
                ahorrado: Number(nuevo.ahorrado) || 0,
                notas: nuevo.notas
            },
            ...prev
        ]);
        setNuevo({ destino: "", coste: "", ahorrado: "", notas: "" });
    };

    const aportar = (id, cantidad) => {
        setViajes((prev) => prev.map((v) => (v.id === id ? { ...v, ahorrado: Math.max(0, v.ahorrado + cantidad) } : v)));
    };

    const totalCoste = viajes.reduce((t, v) => t + v.coste, 0);
    const totalAhorrado = viajes.reduce((t, v) => t + v.ahorrado, 0);

    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">✈️ Viajes y deseos</h2>
                <p className="page__sub">Cada escapada con su hucha. Aporta de poco en poco y mira cómo sube.</p>
            </header>

            <div className="totales">
                <div className="total"><span className="total__num">{euros(totalAhorrado)}</span><span className="total__label">Ahorrado</span></div>
                <div className="total"><span className="total__num">{euros(totalCoste)}</span><span className="total__label">Objetivo</span></div>
                <div className="total">
                    <span className="total__num">{totalCoste > 0 ? Math.round((totalAhorrado / totalCoste) * 100) : 0} %</span>
                    <span className="total__label">Progreso total</span>
                </div>
            </div>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Nuevo destino</h3>
                <form onSubmit={añadir} className="rejilla" style={{ alignItems: "end" }}>
                    <label className="campo">
                        <span>Destino</span>
                        <input className="input" value={nuevo.destino} onChange={(e) => setNuevo({ ...nuevo, destino: e.target.value })} placeholder="Kioto en primavera" required />
                    </label>
                    <label className="campo">
                        <span>Coste estimado (€)</span>
                        <input className="input" type="number" min="0" step="10" value={nuevo.coste} onChange={(e) => setNuevo({ ...nuevo, coste: e.target.value })} placeholder="1200" />
                    </label>
                    <label className="campo">
                        <span>Ya ahorrado (€)</span>
                        <input className="input" type="number" min="0" step="10" value={nuevo.ahorrado} onChange={(e) => setNuevo({ ...nuevo, ahorrado: e.target.value })} placeholder="150" />
                    </label>
                    <label className="campo" style={{ gridColumn: "1 / -1" }}>
                        <span>Notas</span>
                        <input className="input" value={nuevo.notas} onChange={(e) => setNuevo({ ...nuevo, notas: e.target.value })} placeholder="Con Laura, abril, sin coche" />
                    </label>
                    <button type="submit" className="btn btn--primary">Añadir a la lista</button>
                </form>
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Lista ({viajes.length})</h3>
                {viajes.length === 0 ? (
                    <p className="vacio">Todavía no hay destinos. Empieza con el que más te apetezca.</p>
                ) : (
                    <ul className="lista">
                        {viajes.map((v) => {
                            const pct = v.coste > 0 ? Math.min(100, Math.round((v.ahorrado / v.coste) * 100)) : 0;
                            const falta = Math.max(0, v.coste - v.ahorrado);
                            return (
                                <li key={v.id} className="item" style={{ flexDirection: "column", alignItems: "stretch", gap: "8px" }}>
                                    <span className="fila fila--sep">
                                        <span className="item__main">
                                            <span className="item__title">{v.destino}</span>
                                            <span className="item__sub">
                                                {euros(v.ahorrado)} de {euros(v.coste)}
                                                {falta > 0 ? " · faltan " + euros(falta) : " · ¡conseguido!"}
                                                {v.notas ? " · " + v.notas : ""}
                                            </span>
                                        </span>
                                        <span className="chip chip--ok">{pct} %</span>
                                    </span>
                                    <span className="barra"><span className="barra__relleno" style={{ width: pct + "%" }} /></span>
                                    <span className="acciones">
                                        {APORTACIONES.map((c) => (
                                            <button key={c} type="button" className="btn btn--soft btn--mini" onClick={() => aportar(v.id, c)}>
                                                + {c} €
                                            </button>
                                        ))}
                                        <button type="button" className="btn btn--soft btn--mini" onClick={() => aportar(v.id, -25)}>− 25 €</button>
                                        <button type="button" className="btn btn--danger btn--mini" onClick={() => setViajes((prev) => prev.filter((x) => x.id !== v.id))}>
                                            Quitar
                                        </button>
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>
        </div>
    );
}

export default Viajes;
