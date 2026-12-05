import React from "react";
import { useAlmacen, nuevoId, hoyISO, euros, descargarCSV } from "../utils/almacen";

/* ============================================================================
   Caja, tarifas y stock del salón. Local, con exportación a CSV.
   ========================================================================== */

function Salon() {
    const [pestana, setPestana] = React.useState("caja");
    const [movimientos, setMovimientos] = useAlmacen("pardo_salon_caja", []);
    const [stock, setStock] = useAlmacen("pardo_salon_stock", []);
    const [tarifas, setTarifas] = useAlmacen("pardo_salon_tarifas", []);

    /* ------------------------------------------------------------- caja */
    const [mov, setMov] = React.useState({ concepto: "", importe: "", tipo: "ingreso" });

    const añadirMov = (e) => {
        e.preventDefault();
        const importe = Number(mov.importe);
        if (!mov.concepto.trim() || !importe) return;
        setMovimientos((prev) => [{ id: nuevoId(), fecha: hoyISO(), concepto: mov.concepto, importe, tipo: mov.tipo }, ...prev]);
        setMov({ concepto: "", importe: "", tipo: "ingreso" });
    };

    const hoy = hoyISO();
    const mes = hoy.slice(0, 7);
    const suma = (lista) => lista.reduce((t, m) => t + (m.tipo === "gasto" ? -m.importe : m.importe), 0);
    const delDia = movimientos.filter((m) => m.fecha === hoy);
    const delMes = movimientos.filter((m) => m.fecha.slice(0, 7) === mes);

    const exportar = () => {
        const filas = [["Fecha", "Tipo", "Concepto", "Importe (€)"]]
            .concat(movimientos.map((m) => [m.fecha, m.tipo, m.concepto, m.importe.toFixed(2)]));
        descargarCSV("pardo-caja-" + mes + ".csv", filas);
    };

    /* ------------------------------------------------------------ stock */
    const [producto, setProducto] = React.useState({ nombre: "", cantidad: "", minimo: "" });

    const añadirProducto = (e) => {
        e.preventDefault();
        if (!producto.nombre.trim()) return;
        setStock((prev) => [
            ...prev,
            { id: nuevoId(), nombre: producto.nombre, cantidad: Number(producto.cantidad) || 0, minimo: Number(producto.minimo) || 0 }
        ]);
        setProducto({ nombre: "", cantidad: "", minimo: "" });
    };

    const cambiarCantidad = (id, delta) => {
        setStock((prev) => prev.map((p) => (p.id === id ? { ...p, cantidad: Math.max(0, p.cantidad + delta) } : p)));
    };

    const bajos = stock.filter((p) => p.cantidad <= p.minimo);

    /* ---------------------------------------------------------- tarifas */
    const [tarifa, setTarifa] = React.useState({ servicio: "", precio: "" });

    const añadirTarifa = (e) => {
        e.preventDefault();
        if (!tarifa.servicio.trim()) return;
        setTarifas((prev) => [...prev, { id: nuevoId(), servicio: tarifa.servicio, precio: Number(tarifa.precio) || 0 }]);
        setTarifa({ servicio: "", precio: "" });
    };

    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">💼 Caja y stock</h2>
                <p className="page__sub">Movimientos del día, control de producto y carta de precios.</p>
            </header>

            <div className="tabs">
                {[["caja", "💶 Caja"], ["stock", "📦 Stock"], ["tarifas", "🏷️ Tarifas"]].map(([id, nombre]) => (
                    <button key={id} type="button" className={"tab" + (pestana === id ? " is-active" : "")} onClick={() => setPestana(id)}>
                        {nombre}
                    </button>
                ))}
            </div>

            {pestana === "caja" && (
                <>
                    <div className="totales">
                        <div className="total"><span className="total__num">{euros(suma(delDia))}</span><span className="total__label">Hoy</span></div>
                        <div className="total"><span className="total__num">{euros(suma(delMes))}</span><span className="total__label">Este mes</span></div>
                        <div className="total"><span className="total__num">{delMes.length}</span><span className="total__label">Movimientos</span></div>
                    </div>

                    <section className="panel" style={{ marginTop: "16px" }}>
                        <h3 className="panel__title">Nuevo movimiento</h3>
                        <form onSubmit={añadirMov} className="rejilla" style={{ alignItems: "end" }}>
                            <label className="campo">
                                <span>Concepto</span>
                                <input className="input" value={mov.concepto} onChange={(e) => setMov({ ...mov, concepto: e.target.value })} placeholder="Mechas + matiz" required />
                            </label>
                            <label className="campo">
                                <span>Importe (€)</span>
                                <input className="input" type="number" step="0.01" min="0" value={mov.importe} onChange={(e) => setMov({ ...mov, importe: e.target.value })} placeholder="45" required />
                            </label>
                            <label className="campo">
                                <span>Tipo</span>
                                <select className="input" value={mov.tipo} onChange={(e) => setMov({ ...mov, tipo: e.target.value })}>
                                    <option value="ingreso">Ingreso</option>
                                    <option value="gasto">Gasto</option>
                                </select>
                            </label>
                            <button type="submit" className="btn btn--primary">Añadir</button>
                        </form>
                    </section>

                    <section className="panel" style={{ marginTop: "16px" }}>
                        <div className="fila fila--sep">
                            <h3 className="panel__title" style={{ margin: 0 }}>Movimientos ({movimientos.length})</h3>
                            <button type="button" className="btn btn--soft btn--mini" onClick={exportar} disabled={!movimientos.length}>
                                📤 Exportar CSV
                            </button>
                        </div>
                        {movimientos.length === 0 ? (
                            <p className="vacio">Aún no hay movimientos. Apunta el primero arriba.</p>
                        ) : (
                            <ul className="lista">
                                {movimientos.slice(0, 40).map((m) => (
                                    <li key={m.id} className="item">
                                        <span className="item__main">
                                            <span className="item__title">{m.concepto}</span>
                                            <span className="item__sub">{m.fecha}</span>
                                        </span>
                                        <span className={"chip " + (m.tipo === "gasto" ? "chip--alerta" : "chip--ok")}>
                                            {m.tipo === "gasto" ? "−" : "+"}{euros(m.importe)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </>
            )}

            {pestana === "stock" && (
                <>
                    <section className="panel">
                        <h3 className="panel__title">Añadir producto</h3>
                        <form onSubmit={añadirProducto} className="rejilla" style={{ alignItems: "end" }}>
                            <label className="campo">
                                <span>Producto</span>
                                <input className="input" value={producto.nombre} onChange={(e) => setProducto({ ...producto, nombre: e.target.value })} placeholder="Tinte 7.1" required />
                            </label>
                            <label className="campo">
                                <span>Cantidad</span>
                                <input className="input" type="number" min="0" value={producto.cantidad} onChange={(e) => setProducto({ ...producto, cantidad: e.target.value })} placeholder="4" />
                            </label>
                            <label className="campo">
                                <span>Mínimo para avisar</span>
                                <input className="input" type="number" min="0" value={producto.minimo} onChange={(e) => setProducto({ ...producto, minimo: e.target.value })} placeholder="2" />
                            </label>
                            <button type="submit" className="btn btn--primary">Añadir</button>
                        </form>
                    </section>

                    <section className="panel" style={{ marginTop: "16px" }}>
                        <h3 className="panel__title">
                            Inventario ({stock.length}) {bajos.length > 0 && <span className="chip chip--alerta">{bajos.length} por reponer</span>}
                        </h3>
                        {stock.length === 0 ? (
                            <p className="vacio">Sin productos todavía.</p>
                        ) : (
                            <ul className="lista">
                                {stock.map((p) => (
                                    <li key={p.id} className="item">
                                        <span className="item__main">
                                            <span className="item__title">{p.nombre}</span>
                                            <span className="item__sub">
                                                {p.cantidad} unidades · mínimo {p.minimo}
                                                {p.cantidad <= p.minimo ? " · hay que reponer" : ""}
                                            </span>
                                        </span>
                                        <span className="acciones">
                                            {p.cantidad <= p.minimo && <span className="chip chip--alerta">Reponer</span>}
                                            <button type="button" className="btn btn--soft btn--mini" onClick={() => cambiarCantidad(p.id, -1)}>−1</button>
                                            <button type="button" className="btn btn--soft btn--mini" onClick={() => cambiarCantidad(p.id, 1)}>+1</button>
                                            <button type="button" className="btn btn--danger btn--mini" onClick={() => setStock((prev) => prev.filter((x) => x.id !== p.id))}>Quitar</button>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {bajos.length > 0 && (
                            <p className="mini" style={{ marginTop: "10px" }}>
                                Lista de pedido: {bajos.map((p) => p.nombre).join(", ")}.
                            </p>
                        )}
                    </section>
                </>
            )}

            {pestana === "tarifas" && (
                <>
                    <section className="panel">
                        <h3 className="panel__title">Nuevo servicio</h3>
                        <form onSubmit={añadirTarifa} className="rejilla" style={{ alignItems: "end" }}>
                            <label className="campo">
                                <span>Servicio</span>
                                <input className="input" value={tarifa.servicio} onChange={(e) => setTarifa({ ...tarifa, servicio: e.target.value })} placeholder="Corte + peinado" required />
                            </label>
                            <label className="campo">
                                <span>Precio (€)</span>
                                <input className="input" type="number" step="0.5" min="0" value={tarifa.precio} onChange={(e) => setTarifa({ ...tarifa, precio: e.target.value })} placeholder="25" />
                            </label>
                            <button type="submit" className="btn btn--primary">Añadir</button>
                        </form>
                    </section>

                    <section className="panel" style={{ marginTop: "16px" }}>
                        <h3 className="panel__title">Carta de precios ({tarifas.length})</h3>
                        {tarifas.length === 0 ? (
                            <p className="vacio">Sin servicios. Añade el primero.</p>
                        ) : (
                            <ul className="lista">
                                {tarifas.map((t) => (
                                    <li key={t.id} className="item">
                                        <span className="item__main"><span className="item__title">{t.servicio}</span></span>
                                        <span className="acciones">
                                            <span className="chip chip--ok">{euros(t.precio)}</span>
                                            <button type="button" className="btn btn--danger btn--mini" onClick={() => setTarifas((prev) => prev.filter((x) => x.id !== t.id))}>Quitar</button>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}

export default Salon;
