import React from "react";
import { useAlmacen, nuevoId } from "../utils/almacen";

/* ============================================================================
   Lookbook y visagismo: portfolio de estilos con notas para clientas.
   Cada foto se guarda como enlace o como imagen incrustada (data URL).
   ========================================================================== */

function Lookbook() {
    const [estilos, setEstilos] = useAlmacen("pardo_lookbook", []);
    const [nuevo, setNuevo] = React.useState({ titulo: "", estilo: "", notas: "", imagen: "" });
    const [error, setError] = React.useState("");

    const añadir = (e) => {
        e.preventDefault();
        if (!nuevo.titulo.trim()) return;
        setEstilos((prev) => [{ ...nuevo, id: nuevoId(), fecha: new Date().toISOString().slice(0, 10) }, ...prev]);
        setNuevo({ titulo: "", estilo: "", notas: "", imagen: "" });
        setError("");
    };

    const subirFoto = (e) => {
        const archivo = e.target.files && e.target.files[0];
        if (!archivo) return;
        if (archivo.size > 1200000) {
            setError("La foto pesa demasiado (máx. 1,2 MB). Prueba con una versión más pequeña.");
            return;
        }
        const lector = new FileReader();
        lector.onload = () => setNuevo((prev) => ({ ...prev, imagen: String(lector.result) }));
        lector.readAsDataURL(archivo);
        setError("");
    };

    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">✨ Lookbook & visagismo</h2>
                <p className="page__sub">Tu portfolio de estilos, con las notas que luego se agradecen.</p>
            </header>

            <section className="panel">
                <h3 className="panel__title">Nuevo look</h3>
                <form onSubmit={añadir} className="rejilla" style={{ alignItems: "end" }}>
                    <label className="campo">
                        <span>Título</span>
                        <input className="input" value={nuevo.titulo} onChange={(e) => setNuevo({ ...nuevo, titulo: e.target.value })} placeholder="Balayage ceniza" required />
                    </label>
                    <label className="campo">
                        <span>Estilo o técnica</span>
                        <input className="input" value={nuevo.estilo} onChange={(e) => setNuevo({ ...nuevo, estilo: e.target.value })} placeholder="Balayage + matiz" />
                    </label>
                    <label className="campo">
                        <span>Foto (enlace)</span>
                        <input className="input" value={nuevo.imagen.startsWith("data:") ? "" : nuevo.imagen} onChange={(e) => setNuevo({ ...nuevo, imagen: e.target.value })} placeholder="https://…" />
                    </label>
                    <label className="campo">
                        <span>…o desde el equipo</span>
                        <input className="input" type="file" accept="image/*" onChange={subirFoto} />
                    </label>
                    <label className="campo" style={{ gridColumn: "1 / -1" }}>
                        <span>Notas de visagismo</span>
                        <input className="input" value={nuevo.notas} onChange={(e) => setNuevo({ ...nuevo, notas: e.target.value })} placeholder="Rostro ovalado, flequillo cortina, textura ondulada" />
                    </label>
                    <button type="submit" className="btn btn--primary">Guardar look</button>
                </form>
                {error && <p className="aviso aviso--error" style={{ marginTop: "12px" }}>{error}</p>}
                {nuevo.imagen && (
                    <p className="mini" style={{ marginTop: "8px" }}>
                        Foto preparada {nuevo.imagen.startsWith("data:") ? "desde tu equipo" : "por enlace"}.
                    </p>
                )}
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Portfolio ({estilos.length})</h3>
                {estilos.length === 0 ? (
                    <p className="vacio">Sin looks todavía. Guarda el primero y empieza tu portfolio.</p>
                ) : (
                    <div className="rejilla">
                        {estilos.map((e) => (
                            <article key={e.id} className="look">
                                {e.imagen ? (
                                    <img className="look__foto" src={e.imagen} alt={e.titulo} loading="lazy" />
                                ) : (
                                    <div className="look__foto" aria-hidden="true" />
                                )}
                                <span className="look__nombre">{e.titulo}</span>
                                {e.estilo && <span className="chip">{e.estilo}</span>}
                                {e.notas && <span className="item__sub">{e.notas}</span>}
                                <span className="acciones">
                                    <span className="mini">{e.fecha}</span>
                                    <button type="button" className="btn btn--danger btn--mini" onClick={() => setEstilos((prev) => prev.filter((x) => x.id !== e.id))}>
                                        Quitar
                                    </button>
                                </span>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Visagismo en una línea</h3>
                <div className="prose">
                    <ul>
                        <li><strong>Rostro redondo:</strong> capas largas y flequillo lateral para alargar.</li>
                        <li><strong>Rostro cuadrado:</strong> ondas suaves y flequillo cortina para suavizar la mandíbula.</li>
                        <li><strong>Rostro alargado:</strong> volumen a los lados y flequillo recto para acortar.</li>
                        <li><strong>Rostro ovalado:</strong> casi todo encaja; cuida la proporción del flequillo.</li>
                    </ul>
                </div>
            </section>
        </div>
    );
}

export default Lookbook;
