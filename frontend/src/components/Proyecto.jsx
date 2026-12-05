import React from "react";
import { Link } from "react-router-dom";

/* ============================================================================
   El proyecto: qué es Pardo Agenda, cómo está hecho y qué pasa con tus datos.
   Sustituye al antiguo registro: aquí no hay que crear ninguna cuenta.
   ========================================================================== */

const PILARES = [
    { icon: "📅", titulo: "Agenda completa", texto: "Calendario, tareas por día, recordatorios y lista de la compra." },
    { icon: "🌱", titulo: "Constancia", texto: "Hábitos, rachas, XP, niveles y logros para no perder el ritmo." },
    { icon: "📔", titulo: "Tu espacio", texto: "Diario, notas, frases, deseos y contactos en un solo lugar." },
    { icon: "🐕", titulo: "Pardo", texto: "Un shiba que te acompaña, te anima y protagoniza algún minijuego." }
];

const TECNOLOGIA = [
    { icon: "⚛️", nombre: "React 19", texto: "Interfaz de la agenda, con React Router y sin recargar la página." },
    { icon: "🖥️", nombre: "Electron", texto: "La misma app como programa de escritorio para Windows, Linux y macOS." },
    { icon: "📲", nombre: "PWA", texto: "Instalable desde el navegador y utilizable sin conexión." },
    { icon: "🎨", nombre: "Anime Azul", texto: "Tema propio con degradados, luces y pétalos de sakura." }
];

const PREGUNTAS = [
    {
        p: "¿Tengo que registrarme?",
        r: "No. La agenda arranca en modo local: tus datos se guardan en tu equipo y funcionan sin conexión. La cuenta en la nube es opcional."
    },
    {
        p: "¿A dónde van mis datos?",
        r: "En modo local, a tu propio navegador o a la carpeta de la app de escritorio. Nada se envía a un servidor salvo que uses la cuenta en la nube."
    },
    {
        p: "¿Puedo llevarme la información?",
        r: "Sí. En Exportar puedes descargar una copia completa en JSON e importarla cuando quieras."
    },
    {
        p: "¿Funciona sin internet?",
        r: "Sí. La versión instalada y la PWA guardan la aplicación en caché, así que abren aunque no haya conexión."
    }
];

function Proyecto() {
    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">📖 El proyecto</h2>
                <p className="page__sub">
                    Pardo Agenda es una agenda personal con mascota, hecha en España, sin anuncios y sin
                    pedirte una cuenta para empezar.
                </p>
            </header>

            <section className="panel">
                <h3 className="panel__title">¿Qué es?</h3>
                <div className="prose">
                    <p>
                        Una agenda que reúne lo que normalmente está repartido en cinco aplicaciones:
                        calendario, hábitos, diario, notas y metas. Todo comparte los mismos datos, así que
                        marcar un hábito cuenta para tu racha, tu XP y tus logros al mismo tiempo.
                    </p>
                    <p>
                        El nombre viene de <strong>Pardo</strong>, el shiba que acompaña la app: reacciona a
                        lo que haces, aparece en las pantallas y tiene su propio minijuego.
                    </p>
                </div>
                <div className="tools__grid" style={{ marginTop: "14px" }}>
                    {PILARES.map((p) => (
                        <div key={p.titulo} className="tool">
                            <span className="tool__icon" aria-hidden="true">{p.icon}</span>
                            <span className="tool__name">{p.titulo}</span>
                            <span className="page__sub" style={{ fontSize: "12px" }}>{p.texto}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Cómo está hecho</h3>
                <div className="tools__grid">
                    {TECNOLOGIA.map((t) => (
                        <div key={t.nombre} className="tool">
                            <span className="tool__icon" aria-hidden="true">{t.icon}</span>
                            <span className="tool__name">{t.nombre}</span>
                            <span className="page__sub" style={{ fontSize: "12px" }}>{t.texto}</span>
                        </div>
                    ))}
                </div>
                <div className="center-row" style={{ marginTop: "14px", marginBottom: 0 }}>
                    <Link to="/instalar" className="btn btn--primary">⬇️ Instalar la app</Link>
                    <Link to="/diagnostico" className="btn btn--soft">🧭 Diagnóstico</Link>
                    <Link to="/exportar" className="btn btn--soft">📤 Exportar mis datos</Link>
                </div>
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Preguntas frecuentes</h3>
                <dl className="faq">
                    {PREGUNTAS.map((q) => (
                        <div key={q.p} className="faq__item">
                            <dt className="faq__p">{q.p}</dt>
                            <dd className="faq__r">{q.r}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <section className="panel" style={{ marginTop: "16px" }}>
                <h3 className="panel__title">Quién lo hace</h3>
                <div className="prose">
                    <p>
                        <strong>Manuel Casimiro Carrasco</strong> · Desarrollo web · Reus, Tarragona.
                        Pardo Agenda es un proyecto personal: se publica tal cual, se mantiene con calma y
                        se puede usar gratis.
                    </p>
                    <p>
                        Si encuentras algo raro, el mejor sitio para contarlo es la sección de Diagnóstico
                        (te dice qué está fallando) o el repositorio del proyecto.
                    </p>
                </div>
                <div className="center-row" style={{ marginTop: "14px", marginBottom: 0 }}>
                    <Link to="/privacidad" className="btn btn--soft">🔒 Privacidad</Link>
                    <Link to="/terminos" className="btn btn--soft">📄 Términos</Link>
                </div>
            </section>
        </div>
    );
}

export default Proyecto;
