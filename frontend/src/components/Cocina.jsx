import React from "react";
import { useAlmacen, nuevoId } from "../utils/almacen";

/* ============================================================================
   Cocina: recetario propio y planificador semanal. Sin servidor.
   ========================================================================== */

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const COMIDAS = [
    ["comida", "Comida"],
    ["cena", "Cena"]
];

const RECETAS_BASE = [
    { nombre: "Pasta con tomate y albahaca", tiempo: 20, tags: "rápido, vegetariano", ingredientes: "Pasta, tomate triturado, ajo, albahaca, aceite" },
    { nombre: "Tortilla de patata y cebolla", tiempo: 35, tags: "clásico", ingredientes: "Huevos, patata, cebolla, aceite" },
    { nombre: "Salmón al horno con verduras", tiempo: 30, tags: "sano, horno", ingredientes: "Salmón, calabacín, pimiento, limón, aceite" },
    { nombre: "Lentejas con verduras", tiempo: 45, tags: "cuchara, legumbre", ingredientes: "Lentejas, zanahoria, puerro, patata, laurel" }
];

function Cocina() {
    const [pestana, setPestana] = React.useState("recetas");
    const [recetas, setRecetas] = useAlmacen("pardo_cocina_recetas", RECETAS_BASE.map((r) => ({ ...r, id: nuevoId() })));
    const [plan, setPlan] = useAlmacen("pardo_cocina_plan", {});
    const [busqueda, setBusqueda] = React.useState("");
    const [nueva, setNueva] = React.useState({ nombre: "", tiempo: "", tags: "", ingredientes: "" });

    const añadir = (e) => {
        e.preventDefault();
        if (!nueva.nombre.trim()) return;
        setRecetas((prev) => [{ ...nueva, id: nuevoId(), tiempo: Number(nueva.tiempo) || 0 }, ...prev]);
        setNueva({ nombre: "", tiempo: "", tags: "", ingredientes: "" });
    };

    const filtrar = (lista) => {
        const q = busqueda.trim().toLowerCase();
        if (!q) return lista;
        return lista.filter((r) => (r.nombre + " " + r.tags + " " + r.ingredientes).toLowerCase().includes(q));
    };

    const asignar = (clave, id) => {
        setPlan((prev) => ({ ...prev, [clave]: id }));
    };

    const nombreReceta = (id) => {
        const r = recetas.find((x) => x.id === id);
        return r ? r.nombre : "";
    };

    const compra = React.useMemo(() => {
        const ids = Object.values(plan).filter(Boolean);
        const ingredientes = new Set();
        ids.forEach((id) => {
            const r = recetas.find((x) => x.id === id);
            if (r && r.ingredientes) {
                r.ingredientes.split(",").map((i) => i.trim()).filter(Boolean).forEach((i) => ingredientes.add(i));
            }
        });
        return [...ingredientes];
    }, [plan, recetas]);

    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">🍳 Cocina</h2>
                <p className="page__sub">Tu recetario y el menú de la semana, con lista de la compra automática.</p>
            </header>

            <div className="tabs">
                {[["recetas", "📖 Recetas"], ["semana", "🗓️ Semana"]].map(([id, nombre]) => (
                    <button key={id} type="button" className={"tab" + (pestana === id ? " is-active" : "")} onClick={() => setPestana(id)}>
                        {nombre}
                    </button>
                ))}
            </div>

            {pestana === "recetas" && (
                <>
                    <section className="panel">
                        <h3 className="panel__title">Nueva receta</h3>
                        <form onSubmit={añadir} className="rejilla" style={{ alignItems: "end" }}>
                            <label className="campo">
                                <span>Nombre</span>
                                <input className="input" value={nueva.nombre} onChange={(e) => setNueva({ ...nueva, nombre: e.target.value })} placeholder="Arroz con pollo" required />
                            </label>
                            <label className="campo">
                                <span>Minutos</span>
                                <input className="input" type="number" min="0" value={nueva.tiempo} onChange={(e) => setNueva({ ...nueva, tiempo: e.target.value })} placeholder="30" />
                            </label>
                            <label className="campo">
                                <span>Etiquetas</span>
                                <input className="input" value={nueva.tags} onChange={(e) => setNueva({ ...nueva, tags: e.target.value })} placeholder="rápido, horno" />
                            </label>
                            <label className="campo" style={{ gridColumn: "1 / -1" }}>
                                <span>Ingredientes (separados por comas)</span>
                                <input className="input" value={nueva.ingredientes} onChange={(e) => setNueva({ ...nueva, ingredientes: e.target.value })} placeholder="Arroz, pollo, pimiento, azafrán" />
                            </label>
                            <button type="submit" className="btn btn--primary">Guardar receta</button>
                        </form>
                    </section>

                    <section className="panel" style={{ marginTop: "16px" }}>
                        <div className="fila fila--sep">
                            <h3 className="panel__title" style={{ margin: 0 }}>Recetario ({recetas.length})</h3>
                            <input className="input" style={{ maxWidth: "220px" }} value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar idea…" aria-label="Buscar receta" />
                        </div>
                        {filtrar(recetas).length === 0 ? (
                            <p className="vacio">No hay recetas que coincidan.</p>
                        ) : (
                            <ul className="lista">
                                {filtrar(recetas).map((r) => (
                                    <li key={r.id} className="item">
                                        <span className="item__main">
                                            <span className="item__title">
                                                {r.nombre} {r.tiempo ? <span className="chip">{r.tiempo} min</span> : null}
                                            </span>
                                            <span className="item__sub">{r.ingredientes || "Sin ingredientes"}</span>
                                            {r.tags && <span className="item__sub">{r.tags}</span>}
                                        </span>
                                        <button type="button" className="btn btn--danger btn--mini" onClick={() => setRecetas((prev) => prev.filter((x) => x.id !== r.id))}>
                                            Quitar
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </>
            )}

            {pestana === "semana" && (
                <>
                    <section className="panel">
                        <h3 className="panel__title">Menú de la semana</h3>
                        <div className="lista">
                            {DIAS.map((dia, indice) => (
                                <div key={dia} className="item" style={{ alignItems: "stretch", flexWrap: "wrap" }}>
                                    <span className="item__title" style={{ minWidth: "92px" }}>{dia}</span>
                                    <span className="acciones" style={{ flex: 1, justifyContent: "flex-end" }}>
                                        {COMIDAS.map(([clave, etiqueta]) => (
                                            <label key={clave} className="campo" style={{ minWidth: "150px" }}>
                                                <span>{etiqueta}</span>
                                                <select
                                                    className="input"
                                                    value={plan[dia + "-" + clave] || ""}
                                                    onChange={(e) => asignar(dia + "-" + clave, e.target.value)}
                                                    aria-label={dia + " " + etiqueta}
                                                >
                                                    <option value="">— sin asignar —</option>
                                                    {recetas.map((r) => (
                                                        <option key={r.id} value={r.id}>{r.nombre}</option>
                                                    ))}
                                                </select>
                                            </label>
                                        ))}
                                    </span>
                                    {indice === 6 && <span className="chip chip--ok">Semana completa</span>}
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="panel" style={{ marginTop: "16px" }}>
                        <h3 className="panel__title">Lista de la compra generada</h3>
                        {compra.length === 0 ? (
                            <p className="vacio">Asigna recetas al menú y aparecerán aquí los ingredientes.</p>
                        ) : (
                            <div className="acciones">
                                {compra.map((i) => <span key={i} className="chip">{i}</span>)}
                            </div>
                        )}
                        <p className="mini" style={{ marginTop: "10px" }}>
                            {Object.values(plan).filter(Boolean).length} comidas planificadas
                            {" · "}{Object.values(plan).filter(Boolean).map(nombreReceta).filter(Boolean).length} recetas distintas.
                        </p>
                    </section>
                </>
            )}
        </div>
    );
}

export default Cocina;
