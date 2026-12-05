import React from "react";
import { Link } from "react-router-dom";

/* ============================================================================
   Instalar la app (PWA) en Windows, Linux, macOS, Android e iOS.
   En la app de escritorio (Electron) no hace falta instalar nada.
   ========================================================================== */

const CLAVE = "pardo_instalada";

const PLATAFORMAS = [
    {
        id: "windows",
        icon: "🪟",
        nombre: "Windows",
        pasos: [
            "Abre la agenda en Chrome o Edge.",
            "Pulsa el icono ⊕ de la barra de direcciones (o menú ⋮ → «Instalar Pardo Agenda»).",
            "Acepta: se añade al menú Inicio como una app más."
        ]
    },
    {
        id: "linux",
        icon: "🐧",
        nombre: "Linux",
        pasos: [
            "Abre la agenda en Chrome, Chromium o Brave.",
            "Icono ⊕ de la barra de direcciones → «Instalar».",
            "También puedes usar el .AppImage de escritorio que se genera en GitHub."
        ]
    },
    {
        id: "macos",
        icon: "🍎",
        nombre: "macOS",
        pasos: [
            "Con Safari 17+: menú Archivo → «Añadir a la pantalla de inicio».",
            "Con Chrome: icono ⊕ de la barra de direcciones.",
            "El .dmg de escritorio se genera en GitHub Actions."
        ]
    },
    {
        id: "android",
        icon: "📱",
        nombre: "Android",
        pasos: [
            "Chrome: menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio».",
            "Se abre a pantalla completa, sin barra del navegador."
        ]
    },
    {
        id: "ios",
        icon: "📲",
        nombre: "iPhone / iPad",
        pasos: [
            "Abre la agenda en Safari.",
            "Botón Compartir → «Añadir a pantalla de inicio».",
            "Funciona sin conexión gracias al modo offline."
        ]
    }
];

function detectarPlataforma() {
    try {
        const ua = (navigator.userAgent || "").toLowerCase();
        const plataforma = (navigator.platform || "").toLowerCase();
        if (/iphone|ipad|ipod/.test(ua)) return "ios";
        if (/android/.test(ua)) return "android";
        if (/mac/.test(plataforma) || /mac os x/.test(ua)) return "macos";
        if (/win/.test(plataforma) || /windows/.test(ua)) return "windows";
        if (/linux|x11/.test(plataforma) || /linux/.test(ua)) return "linux";
    } catch (e) { /* sin navigator */ }
    return null;
}

function enModoApp() {
    try {
        if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) return true;
        if (window.navigator && window.navigator.standalone) return true;
    } catch (e) { /* sin matchMedia */ }
    return false;
}

function InstalarApp() {
    const escritorio = typeof window !== "undefined" && !!window.pardoDesktop;
    const [instalada, setInstalada] = React.useState(() => {
        try {
            if (localStorage.getItem(CLAVE) === "1") return true;
        } catch (e) { /* nada */ }
        return enModoApp();
    });
    const [prompt, setPrompt] = React.useState(null);
    const [aviso, setAviso] = React.useState("");
    const plataforma = React.useMemo(detectarPlataforma, []);

    React.useEffect(() => {
        const alPoder = (e) => {
            e.preventDefault();
            setPrompt(e);
        };
        const alInstalar = () => {
            setInstalada(true);
            try { localStorage.setItem(CLAVE, "1"); } catch (err) { /* nada */ }
        };
        window.addEventListener("beforeinstallprompt", alPoder);
        window.addEventListener("appinstalled", alInstalar);
        return () => {
            window.removeEventListener("beforeinstallprompt", alPoder);
            window.removeEventListener("appinstalled", alInstalar);
        };
    }, []);

    const instalar = async () => {
        if (!prompt) {
            setAviso("Tu navegador no ofrece el botón directo. Sigue los pasos de tu sistema, abajo.");
            return;
        }
        try {
            prompt.prompt();
            const eleccion = await prompt.userChoice;
            if (eleccion && eleccion.outcome === "accepted") {
                setInstalada(true);
                try { localStorage.setItem(CLAVE, "1"); } catch (e) { /* nada */ }
            } else {
                setAviso("Sin problema: puedes instalarla cuando quieras desde el menú del navegador.");
            }
        } catch (e) {
            setAviso("El navegador no ha permitido la instalación automática. Usa los pasos de abajo.");
        }
        setPrompt(null);
    };

    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">⬇️ Instalar Pardo Agenda</h2>
                <p className="page__sub">
                    En el móvil y en el ordenador, con icono propio y a pantalla completa.
                    No hay que registrarse: tus datos se quedan en tu equipo.
                </p>
            </header>

            {escritorio && (
                <section className="panel">
                    <h3 className="panel__title">🖥️ Ya estás en la app de escritorio</h3>
                    <p className="page__sub">
                        No necesitas instalar nada más: esta ventana ya es Pardo Agenda y funciona sin conexión.
                    </p>
                </section>
            )}

            {!escritorio && (
                <section className="panel">
                    <h3 className="panel__title">
                        {instalada ? "✅ Instalada" : "Un botón y listo"}
                    </h3>
                    {instalada ? (
                        <p className="page__sub">
                            Ya la tienes como aplicación. Ábrela desde el icono de tu escritorio o pantalla de inicio.
                        </p>
                    ) : (
                        <>
                            <p className="page__sub">
                                {prompt
                                    ? "Tu navegador permite instalarla ahora mismo."
                                    : "Pulsa el botón; si tu navegador no lo permite, abajo tienes los pasos exactos."}
                            </p>
                            <div className="center-row" style={{ marginTop: "12px", marginBottom: 0 }}>
                                <button type="button" className="btn btn--primary" onClick={instalar}>
                                    ⬇️ Instalar ahora
                                </button>
                                <Link to="/diagnostico" className="btn btn--soft">🧭 Comprobar estado</Link>
                            </div>
                        </>
                    )}
                    {aviso && <p className="page__sub" style={{ marginTop: "10px" }}>{aviso}</p>}
                </section>
            )}

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Cómo se instala en cada sistema</h3>
                <div className="inst-grid">
                    {PLATAFORMAS.map((p) => (
                        <article key={p.id} className={"inst-card" + (p.id === plataforma ? " is-destacada" : "")}>
                            <div className="inst-card__head">
                                <span className="inst-card__icon" aria-hidden="true">{p.icon}</span>
                                <h4 className="inst-card__name">{p.nombre}</h4>
                                {p.id === plataforma && <span className="status-pill is-ok">Tu sistema</span>}
                            </div>
                            <ol className="inst-card__pasos">
                                {p.pasos.map((paso, i) => (
                                    <li key={i}>{paso}</li>
                                ))}
                            </ol>
                        </article>
                    ))}
                </div>
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Versión de escritorio completa</h3>
                <div className="prose">
                    <p>
                        Además de la PWA existe la app nativa (Electron) para Windows, Linux y macOS, con menú
                        propio y sin depender del navegador. Los instaladores se compilan solos en GitHub Actions
                        a partir de este repositorio.
                    </p>
                    <ul>
                        <li><strong>Linux:</strong> <code>.AppImage</code> y <code>.deb</code>.</li>
                        <li><strong>Windows:</strong> instalador <code>.exe</code> (NSIS).</li>
                        <li><strong>macOS:</strong> <code>.dmg</code> para Intel y Apple Silicon.</li>
                    </ul>
                    <p>
                        Los datos viven en <code>~/.config/Pardo Agenda</code> (Linux),
                        <code>%APPDATA%\Pardo Agenda</code> (Windows) y
                        <code>~/Library/Application Support/Pardo Agenda</code> (macOS).
                    </p>
                </div>
            </section>
        </div>
    );
}

export default InstalarApp;
