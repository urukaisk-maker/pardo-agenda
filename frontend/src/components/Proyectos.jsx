import React from "react";
import { useAlmacen, nuevoId } from "../utils/almacen";

/* ============================================================================
   Proyectos: tablero de tres columnas (idea · en curso · hecho).
   ========================================================================== */

const COLUMNAS = [
    { id: "idea", nombre: "💡 Ideas" },
    { id: "curso", nombre: "🚧 En curso" },
    { id: "hecho", nombre: "✅ Hechos" }
];

function Proyectos() {
    const [proyectos, setProyectos] = useAlmacen("pardo_proyectos", []);
    const [nuevo, setNuevo] = React.useState({ nombre: "", notas: "" });

    const añadir = (e) => {
        e.preventDefault();
        if (!nuevo.nombre.trim()) return;
        setProyectos((prev) => [{ id: nuevoId(), nombre: nuevo.nombre, notas: nuevo.notas, estado: "idea" }, ...prev]);
        setNuevo({ nombre: "", notas: "" });
    };

    const mover = (id, direccion) => {
        const orden = COLUMNAS.map((c) => c.id);
        setProyectos((prev) =>
            prev.map((p) => {
                if (p.id !== id) return p;
                const indice = orden.indexOf(p.estado) + direccion;
                const destino = orden[Math.min(orden.length - 1, Math.max(0, indice))];
                return { ...p, estado: destino };
            })
        );
    };

    const hechos = proyectos.filter((p) => p.estado === "hecho").length;

    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">📋 Proyectos</h2>
                <p className="page__sub">
                    Del salón a la web: lo que tienes en la cabeza, en un tablero. {hechos} de {proyectos.length} terminados.
                </p>
            </header>

            <section className="panel">
                <h3 className="panel__title">Nuevo proyecto</h3>
                <form onSubmit={añadir} className="rejilla" style={{ alignItems: "end" }}>
                    <label className="campo">
                        <span>Nombre</span>
                        <input className="input" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} placeholder="Reformar el rincón de lavado" required />
                    </label>
                    <label className="campo">
                        <span>Notas</span>
                        <input className="input" value={nuevo.notas} onChange={(e) => setNuevo({ ...nuevo, notas: e.target.value })} placeholder="Presupuesto 300 €, mirar en junio" />
                    </label>
                    <button type="submit" className="btn btn--primary">Añadir</button>
                </form>
            </section>

            <div className="kambios" style={{ marginTop: "16px" }}>
                {COLUMNAS.map((columna) => {
                    const items = proyectos.filter((p) => p.estado === columna.id);
                    return (
                        <section key={columna.id} className="columna">
                            <div className="columna__titulo">
                                <span>{columna.nombre}</span>
                                <span className="chip">{items.length}</span>
                            </div>
                            {items.length === 0 ? (
                                <p className="mini">Nada por aquí.</p>
                            ) : (
                                items.map((p) => (
                                    <article key={p.id} className="item" style={{ flexDirection: "column", alignItems: "stretch", gap: "6px" }}>
                                        <span className="item__title">{p.nombre}</span>
                                        {p.notas && <span className="item__sub">{p.notas}</span>}
                                        <span className="acciones">
                                            <button type="button" className="btn btn--soft btn--mini" onClick={() => mover(p.id, -1)} aria-label="Mover a la izquierda">←</button>
                                            <button type="button" className="btn btn--soft btn--mini" onClick={() => mover(p.id, 1)} aria-label="Mover a la derecha">→</button>
                                            <button type="button" className="btn btn--danger btn--mini" onClick={() => setProyectos((prev) => prev.filter((x) => x.id !== p.id))}>
                                                Quitar
                                            </button>
                                        </span>
                                    </article>
                                ))
                            )}
                        </section>
                    );
                })}
            </div>
        </div>
    );
}

export default Proyectos;
