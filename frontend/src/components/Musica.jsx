import React from "react";
import { useAlmacen, nuevoId, guardarAudio, obtenerAudio, borrarAudio } from "../utils/almacen";

/* ============================================================================
   Estudio de música: reproductor local (los audios viven en IndexedDB, no
   ocupan la cuota de localStorage) + listas de Spotify y YouTube incrustadas.
   ========================================================================== */

function embedDe(url) {
    const limpio = (url || "").trim();
    if (!limpio) return null;
    const youtube = limpio.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
    if (youtube) return { tipo: "YouTube", src: "https://www.youtube.com/embed/" + youtube[1] };
    const playlist = limpio.match(/[?&]list=([\w-]+)/);
    if (youtube && playlist) return { tipo: "YouTube", src: "https://www.youtube.com/embed/videoseries?list=" + playlist[1] };
    const spotify = limpio.match(/open\.spotify\.com\/(track|album|playlist|artist)\/([\w]+)/);
    if (spotify) return { tipo: "Spotify", src: "https://open.spotify.com/embed/" + spotify[1] + "/" + spotify[2] };
    return null;
}

function mmss(segundos) {
    if (!Number.isFinite(segundos)) return "00:00";
    const s = Math.floor(segundos);
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

function Musica() {
    const [pistas, setPistas] = useAlmacen("pardo_musica_pistas", []);
    const [actual, setActual] = React.useState(null);
    const [sonando, setSonando] = React.useState(false);
    const [posicion, setPosicion] = React.useState(0);
    const [duracion, setDuracion] = React.useState(0);
    const [volumen, setVolumen] = React.useState(0.9);
    const [enlaces, setEnlaces] = useAlmacen("pardo_musica_enlaces", []);
    const [url, setUrl] = React.useState("");
    const [aviso, setAviso] = React.useState("");

    const audioRef = React.useRef(null);
    const urlRef = React.useRef(null);

    const limpiarUrl = () => {
        if (urlRef.current) {
            URL.revokeObjectURL(urlRef.current);
            urlRef.current = null;
        }
    };

    React.useEffect(() => () => limpiarUrl(), []);

    const cargar = async (id, autoplay = true) => {
        try {
            const blob = await obtenerAudio(id);
            if (!blob) {
                setAviso("No encuentro el audio de esa pista en este equipo.");
                return;
            }
            limpiarUrl();
            urlRef.current = URL.createObjectURL(blob);
            const audio = audioRef.current;
            if (!audio) return;
            audio.src = urlRef.current;
            audio.volume = volumen;
            setActual(id);
            setPosicion(0);
            setDuracion(0);
            if (autoplay) {
                const p = audio.play();
                if (p && p.catch) p.catch(() => setSonando(false));
                setSonando(true);
            }
        } catch (e) {
            setAviso("No se ha podido abrir el audio en este navegador.");
        }
    };

    const añadirArchivos = async (e) => {
        const archivos = Array.from(e.target.files || []);
        if (!archivos.length) return;
        const nuevas = [];
        for (const archivo of archivos) {
            const id = nuevoId();
            try {
                await guardarAudio(id, archivo);
                nuevas.push({ id, nombre: archivo.name.replace(/\.[^.]+$/, ""), tamano: archivo.size });
            } catch (err) {
                setAviso("No se han podido guardar los audios (el navegador no permite IndexedDB aquí).");
            }
        }
        if (nuevas.length) setPistas((prev) => [...prev, ...nuevas]);
        e.target.value = "";
    };

    const alternar = () => {
        const audio = audioRef.current;
        if (!audio || !actual) return;
        if (sonando) {
            audio.pause();
            setSonando(false);
        } else {
            const p = audio.play();
            if (p && p.catch) p.catch(() => setAviso("El navegador ha bloqueado la reproducción."));
            setSonando(true);
        }
    };

    const mover = (paso) => {
        if (!pistas.length || !actual) return;
        const indice = pistas.findIndex((p) => p.id === actual);
        const siguiente = pistas[(indice + paso + pistas.length) % pistas.length];
        if (siguiente) cargar(siguiente.id);
    };

    const quitar = async (id) => {
        setPistas((prev) => prev.filter((p) => p.id !== id));
        try {
            await borrarAudio(id);
        } catch (e) { /* nada */ }
        if (actual === id) {
            limpiarUrl();
            setActual(null);
            setSonando(false);
        }
    };

    const añadirEnlace = (e) => {
        e.preventDefault();
        const datos = embedDe(url);
        if (!datos) {
            setAviso("Pega un enlace de Spotify o de YouTube.");
            return;
        }
        setEnlaces((prev) => [{ id: nuevoId(), url, ...datos }, ...prev]);
        setUrl("");
        setAviso("");
    };

    const nombreActual = (pistas.find((p) => p.id === actual) || {}).nombre;

    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">🎵 Estudio de música</h2>
                <p className="page__sub">Tus archivos, en tu equipo. Y listas de Spotify o YouTube sin salir de la agenda.</p>
            </header>

            <audio
                ref={audioRef}
                onTimeUpdate={(e) => setPosicion(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuracion(e.currentTarget.duration)}
                onEnded={() => { setSonando(false); mover(1); }}
                onPlay={() => setSonando(true)}
                onPause={() => setSonando(false)}
            />

            {aviso && <p className="aviso aviso--error">{aviso}</p>}

            <section className="panel">
                <h3 className="panel__title">Reproductor</h3>
                <div className="fila fila--sep">
                    <span className="item__main">
                        <span className="item__title">{nombreActual || "Nada seleccionado"}</span>
                        <span className="item__sub">{mmss(posicion)} / {mmss(duracion)}</span>
                    </span>
                    <span className="acciones">
                        <button type="button" className="btn btn--soft btn--mini" onClick={() => mover(-1)} disabled={!pistas.length}>⏮</button>
                        <button type="button" className="btn btn--primary btn--mini" onClick={alternar} disabled={!actual}>
                            {sonando ? "⏸ Pausa" : "▶️ Reproducir"}
                        </button>
                        <button type="button" className="btn btn--soft btn--mini" onClick={() => mover(1)} disabled={!pistas.length}>⏭</button>
                    </span>
                </div>
                <span className="barra" style={{ marginTop: "10px" }}>
                    <span className="barra__relleno" style={{ width: (duracion ? Math.min(100, (posicion / duracion) * 100) : 0) + "%" }} />
                </span>
                <label className="campo" style={{ marginTop: "12px" }}>
                    <span>Volumen</span>
                    <input
                        className="input"
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={volumen}
                        onChange={(e) => {
                            const v = Number(e.target.value);
                            setVolumen(v);
                            if (audioRef.current) audioRef.current.volume = v;
                        }}
                    />
                </label>
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <div className="fila fila--sep">
                    <h3 className="panel__title" style={{ margin: 0 }}>Mis pistas ({pistas.length})</h3>
                    <label className="btn btn--soft btn--mini" style={{ cursor: "pointer" }}>
                        ➕ Añadir audios
                        <input type="file" accept="audio/*" multiple onChange={añadirArchivos} style={{ display: "none" }} />
                    </label>
                </div>
                {pistas.length === 0 ? (
                    <p className="vacio">Añade canciones desde tu equipo. Se guardan en la app, no se suben a ningún sitio.</p>
                ) : (
                    <ul className="lista">
                        {pistas.map((p) => (
                            <li key={p.id} className="item">
                                <span className="item__main">
                                    <span className="item__title">{p.nombre}</span>
                                    <span className="item__sub">{p.tamano ? Math.round(p.tamano / 1024 / 1024 * 10) / 10 + " MB" : ""}</span>
                                </span>
                                <span className="acciones">
                                    <button type="button" className={"btn btn--mini " + (actual === p.id ? "btn--primary" : "btn--soft")} onClick={() => cargar(p.id)}>
                                        {actual === p.id && sonando ? "Sonando" : "▶️"}
                                    </button>
                                    <button type="button" className="btn btn--danger btn--mini" onClick={() => quitar(p.id)}>Quitar</button>
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Listas incrustadas</h3>
                <form onSubmit={añadirEnlace} className="fila" style={{ marginBottom: "10px" }}>
                    <input className="input" style={{ flex: 1, minWidth: "220px" }} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Enlace de Spotify o YouTube" aria-label="Enlace de música" />
                    <button type="submit" className="btn btn--soft">Añadir</button>
                </form>
                {enlaces.length === 0 ? (
                    <p className="vacio">Sin listas. Pega una playlist de Spotify o un vídeo de YouTube.</p>
                ) : (
                    <div className="rejilla">
                        {enlaces.map((e) => (
                            <div key={e.id} className="look">
                                <iframe className="embed" src={e.src} title={e.tipo + " " + e.id} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />
                                <span className="mini">{e.tipo}</span>
                                <button type="button" className="btn btn--danger btn--mini" onClick={() => setEnlaces((prev) => prev.filter((x) => x.id !== e.id))}>
                                    Quitar
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Musica;
