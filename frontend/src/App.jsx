import React from "react";
import Notas from "./components/Notas";
import Calendario from "./components/Calendario";
import Rachas from "./components/Rachas";
import DashboardAvanzado from "./components/DashboardAvanzado";
import RecuperarPassword from "./components/RecuperarPassword";
import PushManager from "./components/PushManager";
import AdminPanel from "./components/AdminPanel";
import Diagnostico from "./components/Diagnostico";
import ProgressCard from "./components/ProgressCard";
import ActivityHeatmap from "./components/ActivityHeatmap";
import OfflineBanner from "./components/OfflineBanner";
import CookieBanner from "./components/CookieBanner";
import Privacidad from "./components/Privacidad";
import Terminos from "./components/Terminos";
import LogrosAvanzados from "./components/LogrosAvanzados";
import Temas from "./components/Temas";
import Asistente from "./components/Asistente";
import InstalarApp from "./components/InstalarApp";
import Proyecto from "./components/Proyecto";
import Peluqueria from "./components/Peluqueria";
import Salon from "./components/Salon";
import Cocina from "./components/Cocina";
import Viajes from "./components/Viajes";
import Proyectos from "./components/Proyectos";
import Lookbook from "./components/Lookbook";
import Musica from "./components/Musica";
import Bienvenida from "./components/Bienvenida";
import { leerNombre, onNombreCambia, useNombre } from "./utils/nombre";
import Navigation from "./components/Navigation";
import FondoAnime from "./components/FondoAnime";
import { permisoNotificaciones, pedirPermisoNotificaciones, mostrarNotificacion } from "./utils/notificaciones";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";


const API = process.env.REACT_APP_API_URL || "https://pardo-backend-3fp6.onrender.com";

// ============ SPLASH SCREEN ============
function SplashScreen() {
    const [show, setShow] = React.useState(true);
    React.useEffect(() => {
        setTimeout(() => setShow(false), 2000);
    }, []);
    if (!show) return null;
    return (
        <div className="splash" role="status" aria-live="polite">
            <div className="splash__bg" aria-hidden="true" />
            <div className="splash__veil" aria-hidden="true" />
            <div className="splash__logo" aria-hidden="true">🐕</div>
            <h1 className="splash__title">Pardo Agenda</h1>
            <p className="splash__sub">Tu mascota virtual</p>
            <div className="splash__bar" aria-hidden="true"><span /></div>
        </div>
    );
}

// ============ AUTH ============
const AuthContext = React.createContext(null);
function AuthProvider({ children }) {
    const [user, setUser] = React.useState(null);
    const [loading, setLoading] = React.useState(true);
    React.useEffect(() => {
        // App de escritorio: no hace falta registro, se entra en modo local
        if (window.pardoDesktop && !localStorage.getItem("pardo_token")) {
            localStorage.setItem("pardo_guest", "true");
        }
        if (localStorage.getItem("pardo_guest") === "true") {
            setUser({ id: "guest", username: "invitado", email: "invitado@pardo.com" });
            setLoading(false);
            return;
        }
        const token = localStorage.getItem("pardo_token");
        if (token) {
            fetch(API + "/api/auth/me", { headers: { Authorization: "Bearer " + token } })
                .then(r => r.json()).then(d => { if (d.user) setUser(d.user); }).catch(() => {}).finally(() => setLoading(false));
        } else { setLoading(false); }
    }, []);
    const login = async (email, password) => {
        const res = await fetch(API + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
        const data = await res.json();
        if (data.token) { localStorage.setItem("pardo_token", data.token); setUser(data.user); return { success: true }; }
        return { success: false, error: data.error || "Error" };
    };
    const register = async (username, email, password) => {
        const res = await fetch(API + "/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, email, password }) });
        const data = await res.json();
        if (data.token) { localStorage.setItem("pardo_token", data.token); setUser(data.user); return { success: true }; }
        return { success: false, error: data.error || "Error" };
    };
    const loginAsGuest = () => {
        setUser({ id: "guest", username: "invitado", email: "invitado@pardo.com" });
        setLoading(false);
        localStorage.setItem("pardo_guest", "true");
        localStorage.removeItem("pardo_token");
    };

    const logout = () => { localStorage.removeItem("pardo_token"); localStorage.removeItem("pardo_guest"); setUser(null); };
    return <AuthContext.Provider value={{ user, login, register, logout, loginAsGuest, loading }}>{children}</AuthContext.Provider>;
}
function useAuth() { return React.useContext(AuthContext); }

function useLocalStorage(key, initial) {
    const [value, setValue] = React.useState(() => {
        try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) : initial; }
        catch { return initial; }
    });
    React.useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }, [key, value]);
    return [value, setValue];
}

function Login() {
    const { login, loginAsGuest } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [error, setError] = React.useState("");
    const submit = async (e) => { e.preventDefault(); const r = await login(email, password); if (r.success) navigate("/"); else setError(r.error); };
    return (
        <div className="auth-screen auth-screen--login">
            <FondoAnime />
            <div className="auth-bg" aria-hidden="true" />
            <div className="auth-veil" aria-hidden="true" />
            <div className="petals" aria-hidden="true">
                {Array.from({ length: 8 }).map((_, i) => <span key={i} className="petal" />)}
            </div>
            <div className="auth-layout">
                <section className="auth-hero">
                    <p className="auth-eyebrow">◆ Productividad con mascota</p>
                    <h1 className="auth-hero__title">Pardo <span>Agenda</span></h1>
                    <p className="auth-hero__text">Tu calendario, tus hábitos y tu diario en un mismo lugar, con un shiba que te acompaña cada día.</p>
                    <ul className="auth-features">
                        <li>📅 Calendario</li>
                        <li>🔥 Rachas</li>
                        <li>🏆 Logros</li>
                        <li>📔 Diario</li>
                    </ul>
                </section>
                <div className="auth-card">
                    <div className="auth-brand">
                        <span className="auth-logo" aria-hidden="true">🐕</span>
                        <h2 className="auth-title">Entrar<small>Pardo Agenda</small></h2>
                    </div>
                    {error && <p className="auth-error" role="alert">{error}</p>}
                    <form onSubmit={submit} className="auth-form">
                        <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" autoComplete="email" required />
                        <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Contraseña" autoComplete="current-password" required />
                        <button type="submit" className="btn btn--primary auth-submit">Entrar</button>
                    </form>
                    <button onClick={loginAsGuest} className="btn btn--primary auth-guest">🚀 Entrar sin registro</button>
                    <p className="auth-links">
                        <Link to="/proyecto">📖 Qué es Pardo Agenda</Link>
                        <span aria-hidden="true">·</span>
                        <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
                    </p>
                    <p className="auth-note">Al continuar aceptas los términos de uso y la política de privacidad.</p>
                </div>
            </div>
        </div>
    );
}


function InvitadoRedirect() {
    const { loginAsGuest } = useAuth();
    const navigate = useNavigate();
    React.useEffect(() => {
        loginAsGuest();
        navigate("/");
    }, []);
    return <div className="loading-screen"><span className="loading-mascot" aria-hidden="true">🐕</span> Entrando como invitado...</div>;
}

/* El registro se ha retirado: la app entra en modo local sin cuenta.
   Si alguien llega con un enlace antiguo /registro, se le lleva al proyecto. */
function RegistroRetirado() {
    const navigate = useNavigate();
    React.useEffect(() => {
        navigate("/proyecto", { replace: true });
    }, [navigate]);
    return <div className="loading-screen"><span className="loading-mascot" aria-hidden="true">🐕</span> Te llevo al proyecto…</div>;
}

// ============ FOOTER ============
function Footer() {
    const [showOwner, setShowOwner] = React.useState(false);
    return (
        <footer className="footer">
            <div className="footer__inner">
                <button onClick={() => setShowOwner(true)} className="footer__owner">👤 Propietario</button>
                <div className="footer__links">
                    <a href="https://unique-biscochitos-31bcea.netlify.app/" target="_blank" rel="noopener noreferrer" className="footer__link">🌐 Manuel Casimiro</a>
                    <a href="https://thriving-otter-cc1e25.netlify.app/" target="_blank" rel="noopener noreferrer" className="footer__link">💻 Urukais KLick</a>
                    <a href="https://rad-dolphin-182dfb.netlify.app/" target="_blank" rel="noopener noreferrer" className="footer__link footer__link--gold">✨ Guardianes</a>
                </div>
                <p className="footer__copy">© {new Date().getFullYear()} Pardo Agenda - Manuel Casimiro Carrasco</p>
            </div>
            {showOwner && (
                <div className="footer__modal" onClick={() => setShowOwner(false)}>
                    <div className="footer__modal-card" role="dialog" aria-modal="true" aria-label="Propietario" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setShowOwner(false)} className="footer__modal-close" aria-label="Cerrar">✕</button>
                        <div className="footer__modal-avatar" aria-hidden="true">👨‍💻</div>
                        <h3 className="footer__modal-name">Manuel Casimiro Carrasco</h3>
                        <p className="footer__modal-role">Desarrollador Web - Reus, Tarragona</p>
                    </div>
                </div>
            )}
        </footer>
    );
}

// ============ MINI-JUEGO PARDO ============
function MiniJuego() {
    const [score, setScore] = React.useState(0);
    const [timeLeft, setTimeLeft] = React.useState(10);
    const [playing, setPlaying] = React.useState(false);
    const [pardoPos, setPardoPos] = React.useState({ x: 50, y: 50 });

    React.useEffect(() => {
        if (playing && timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else if (timeLeft === 0) {
            setPlaying(false);
            const xp = score * 5;
            const currentXP = parseInt(localStorage.getItem("pardo_xp") || "0");
            localStorage.setItem("pardo_xp", (currentXP + xp).toString());
        }
    }, [playing, timeLeft]);

    const startGame = () => {
        setScore(0);
        setTimeLeft(10);
        setPlaying(true);
    };

    const catchPardo = () => {
        if (playing) {
            setScore(score + 1);
            setPardoPos({ x: Math.random() * 80 + 10, y: Math.random() * 80 + 10 });
        }
    };

    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">🎮 Atrapa a Pardo</h2>
                <p className="page__sub">Haz click en Pardo para ganar XP.</p>
            </header>
            {!playing ? (
                <div className="center-row">
                    <button onClick={startGame} className="btn btn--primary">▶️ Jugar</button>
                </div>
            ) : (
                <div>
                    <div className="game__hud">
                        <span>⭐ Puntos: {score}</span>
                        <span>⏰ Tiempo: {timeLeft}s</span>
                    </div>
                    <div className="game__arena">
                        <button
                            onClick={catchPardo}
                            className="game__pardo"
                            aria-label="Atrapar a Pardo"
                            style={{ left: pardoPos.x + "%", top: pardoPos.y + "%" }}
                        >🐕</button>
                    </div>
                </div>
            )}
            {!playing && timeLeft === 0 && <p className="game__score">🎉 ¡Has ganado {score * 5} XP!</p>}
        </div>
    );
}

// ============ RECORDATORIOS ============
function Recordatorios() {
    const [reminders, setReminders] = useLocalStorage("pardo_reminders", []);
    const [text, setText] = React.useState("");
    const [time, setTime] = React.useState("");

    React.useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const currentTime = now.getHours() + ":" + String(now.getMinutes()).padStart(2, "0");
            reminders.forEach(r => {
                if (r.time === currentTime && !r.notified) {
                    mostrarNotificacion("🔔 Recordatorio Pardo", { body: r.text });
                    const updated = reminders.map(x => x.id === r.id ? { ...x, notified: true } : x);
                    setReminders(updated);
                }
            });
        }, 30000);
        return () => clearInterval(interval);
    }, [reminders]);

    const addReminder = () => {
        if (text && time) {
            setReminders([...reminders, { id: Date.now(), text, time, notified: false }]);
            setText("");
            setTime("");
        }
    };

    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">🔔 Recordatorios</h2>
                <p className="page__sub">Una hora, una cosa. Simple y efectivo.</p>
            </header>
            <div className="panel">
                <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="¿Qué quieres recordar?" className="input input--light" aria-label="Texto del recordatorio" />
                <div className="inline-form">
                    <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="input input--light" style={{ flex: "0 1 150px" }} aria-label="Hora del recordatorio" />
                    <button onClick={addReminder} className="btn btn--primary btn--add">➕ Añadir</button>
                </div>
            </div>
            <div className="stack-top">
                {reminders.length === 0 && <p className="empty">No hay recordatorios.</p>}
                {reminders.map(r => (
                    <div key={r.id} className="task-row">
                        <span className="reminder-time">🕐 {r.time}</span>
                        <span className="task-row__text">{r.text}</span>
                        <button onClick={() => setReminders(reminders.filter(x => x.id !== r.id))} className="task-row__del" aria-label={"Eliminar " + r.text}>🗑️</button>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ============ HOME ============
const FRASES_PARDO = [
    "¡Guau! Hoy también vamos a por todas.",
    "He dormido en la azotea, pero por ti me levanto.",
    "Un hábito marcado es una piedra menos en la mochila.",
    "¿Ya has bebido agua? Yo sí. Mucha.",
    "Si hoy sale mal, mañana tengo la cola más contenta.",
    "He visto tus logros y estoy impresionado, en serio.",
    "Descansa un rato: también se entrena durmiendo."
];

function Home({ user, darkMode }) {
    const [tasks] = useLocalStorage("pardo_calendar", {});
    const [habits] = useLocalStorage("pardo_habits", []);
    const [diary] = useLocalStorage("pardo_diary", []);
    const [xp] = React.useState(() => parseInt(localStorage.getItem("pardo_xp") || "0"));
    const [racha] = React.useState(() => parseInt(localStorage.getItem("pardo_streak") || "0"));
    const [frase, setFrase] = React.useState("");
    const nombre = useNombre();
    const ahora = new Date();
    const hora = ahora.getHours();
    const greeting = hora < 12 ? "Buenos días" : hora < 20 ? "Buenas tardes" : "Buenas noches";
    const fecha = ahora.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
    const hoy = ahora.getFullYear() + "-" + String(ahora.getMonth() + 1).padStart(2, "0") + "-" + String(ahora.getDate()).padStart(2, "0");
    const tareasHoy = (tasks[hoy] || []).length;

    const hablar = () => {
        const indice = Math.floor(Math.random() * FRASES_PARDO.length);
        setFrase(FRASES_PARDO[indice]);
    };

    return (
        <div className="home">
            <p className="home__date">{fecha}</p>
            <button
                type="button"
                className="home__mascot"
                onClick={hablar}
                aria-label="Saludar a Pardo"
                title="Dale a Pardo y te dice algo"
            >
                🐕
            </button>
            {frase && <p className="home__bubble" role="status">{frase}</p>}
            <h1 className="home__title">{greeting}, {nombre || user?.username}!</h1>
            <p className="home__sub">
                {tareasHoy > 0
                    ? "Hoy tienes " + tareasHoy + (tareasHoy === 1 ? " tarea" : " tareas") + " en el calendario."
                    : "Hoy no hay tareas apuntadas: buen momento para inventarte una."}
                {" "}Llevas {racha} días de racha y {xp} XP.
            </p>
            <div className="home__stats">
                <div className="stat stat--days"><div className="stat__num">{Object.keys(tasks).length}</div><div className="stat__label">Días</div></div>
                <div className="stat stat--habits"><div className="stat__num">{habits.length}</div><div className="stat__label">Hábitos</div></div>
                <div className="stat stat--diary"><div className="stat__num">{diary.length}</div><div className="stat__label">Diario</div></div>
                <div className="stat stat--xp"><div className="stat__num">{xp}</div><div className="stat__label">XP</div></div>
            </div>

            <section className="home__accesos">
                <h2 className="home__accesos-title">Directo</h2>
                <div className="tools__grid">
                    <Link to="/calendario" className="tool"><span className="tool__icon">📅</span><span className="tool__name">Calendario</span></Link>
                    <Link to="/habitos" className="tool"><span className="tool__icon">✅</span><span className="tool__name">Hábitos</span></Link>
                    <Link to="/diario" className="tool"><span className="tool__icon">📔</span><span className="tool__name">Diario</span></Link>
                    <Link to="/peluqueria" className="tool"><span className="tool__icon">✂️</span><span className="tool__name">Peluquería</span></Link>
                    <Link to="/cocina" className="tool"><span className="tool__icon">🍳</span><span className="tool__name">Cocina</span></Link>
                    <Link to="/asistente" className="tool"><span className="tool__icon">🤖</span><span className="tool__name">Pardo IA</span></Link>
                </div>
            </section>

            <ActivityHeatmap darkMode={darkMode} />
            <Link to="/progreso" className="btn btn--primary home__cta">📸 Ir a mi Progreso</Link>
            <Link to="/instalar" className="btn btn--soft home__cta">⬇️ Instalar la app</Link>
        </div>
    );
}

// ============ CALENDARIO ============

// ============ NOTAS CON 12 COLORES E IMÁGENES ============

// ============ DIARIO CON GRÁFICO ============
function Diario() {
    const [entries, setEntries] = useLocalStorage("pardo_diary", []);
    const [title, setTitle] = React.useState("");
    const [content, setContent] = React.useState("");
    const [mood, setMood] = React.useState("😊");
    const [showChart, setShowChart] = React.useState(false);
    const moods = ["😊", "😢", "😴", "😡", "🤗", "😰", "🤩", "😌"];
    const moodCounts = moods.map(m => ({ mood: m, count: entries.filter(e => e.mood === m).length }));
    const maxCount = Math.max(...moodCounts.map(m => m.count), 1);
    return (
        <div className="page">
            <header className="page__head">
                <h2 className="page__title">📔 Mi Diario</h2>
                <p className="page__sub">Cómo te sientes hoy también cuenta como progreso.</p>
            </header>

            <div className="center-row">
                <button onClick={() => setShowChart(!showChart)} className="btn btn--soft">{showChart ? "Ocultar gráfico" : "Ver gráfico de moods"}</button>
            </div>

            {showChart && (
                <div className="panel">
                    <h4 className="cal__month" style={{ fontSize: "14px" }}>📊 Distribución de moods</h4>
                    <div className="chart">
                        {moodCounts.map((m, i) => (
                            <div key={i} className="chart__col">
                                <div className="chart__bar" style={{ height: (m.count / maxCount) * 80 + "px" }} />
                                <div className="chart__mood" aria-hidden="true">{m.mood}</div>
                                <div className="chart__count">{m.count}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="panel">
                <input type="text" placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} className="input input--light" aria-label="Título de la entrada" />
                <div className="mood-row">
                    {moods.map(m => (
                        <button key={m} onClick={() => setMood(m)} className={"mood" + (m === mood ? " is-active" : "")} aria-pressed={m === mood} aria-label={"Mood " + m}>{m}</button>
                    ))}
                </div>
                <textarea placeholder="Escribe..." value={content} onChange={(e) => setContent(e.target.value)} className="textarea input input--light" aria-label="Entrada del diario" />
                <div className="inline-form">
                    <button onClick={() => { if (title && content) { setEntries([{ id: Date.now(), title, content, mood, date: new Date().toLocaleDateString("es-ES") }, ...entries]); setTitle(""); setContent(""); } }} className="btn btn--primary btn--add">💾 Guardar</button>
                </div>
            </div>

            <div className="entries">
                {entries.length === 0 && <p className="empty">Tu diario está en blanco. Escribe la primera página hoy.</p>}
                {entries.map(e => (
                    <article key={e.id} className="entry">
                        <button onClick={() => setEntries(entries.filter(x => x.id !== e.id))} className="entry__del" aria-label="Eliminar entrada">🗑️</button>
                        <h3 className="entry__title">{e.mood} {e.title}</h3>
                        <p className="entry__text">{e.content}</p>
                        <small className="entry__date">{e.date}</small>
                    </article>
                ))}
            </div>
        </div>
    );
}

// ============ HÁBITOS ============
function Habitos() {
    const [habits, setHabits] = useLocalStorage("pardo_habits", []);
    const [newHabit, setNewHabit] = React.useState("");
    const daysOfWeek = ["L", "M", "X", "J", "V", "S", "D"];
    return (
        <div className="page">
            <header className="page__head">
                <h2 className="page__title">✅ Hábitos</h2>
                <p className="page__sub">Marca cada día cumplido y deja que la racha crezca.</p>
            </header>
            <div className="panel">
                <div className="inline-form inline-form--flush">
                    <input type="text" placeholder="Nuevo hábito..." value={newHabit} onChange={(e) => setNewHabit(e.target.value)} className="input input--light" aria-label="Nuevo hábito" />
                    <button onClick={() => { if (newHabit) { setHabits([...habits, { id: Date.now(), name: newHabit, icon: "⭐", days: [false,false,false,false,false,false,false] }]); setNewHabit(""); } }} className="btn btn--primary btn--add">➕ Añadir</button>
                </div>
            </div>
            <div className="stack-top">
                {habits.length === 0 && <p className="empty">Aún no tienes hábitos. Empieza con uno pequeño y hazlo fácil de cumplir.</p>}
                {habits.map(h => (
                    <div key={h.id} className="habit">
                        <span className="habit__icon" aria-hidden="true">{h.icon}</span>
                        <span className="habit__name">{h.name}</span>
                        <div className="habit__days">
                            {h.days.map((done, i) => (
                                <button
                                    key={i}
                                    onClick={() => setHabits(habits.map(x => x.id === h.id ? { ...x, days: x.days.map((d, di) => di === i ? !d : d) } : x))}
                                    className={"day-toggle" + (done ? " is-done" : "")}
                                    aria-pressed={done}
                                    aria-label={h.name + " " + daysOfWeek[i]}
                                >
                                    {daysOfWeek[i]}
                                </button>
                            ))}
                        </div>
                        <button onClick={() => setHabits(habits.filter(x => x.id !== h.id))} className="habit__del" aria-label={"Eliminar " + h.name}>🗑️</button>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ============ DESEOS ============
function Deseos() {
    const [wishes, setWishes] = useLocalStorage("pardo_wishes", []);
    const [newWish, setNewWish] = React.useState("");
    return (
        <div className="page">
            <header className="page__head">
                <h2 className="page__title">⭐ Deseos</h2>
                <p className="page__sub">Lo que quieres conseguir, apuntado para no olvidarlo.</p>
            </header>
            <div className="panel">
                <div className="inline-form inline-form--flush">
                    <input type="text" placeholder="Añadir deseo..." value={newWish} onChange={(e) => setNewWish(e.target.value)} className="input input--light" aria-label="Nuevo deseo" />
                    <button onClick={() => { if (newWish) { setWishes([{ id: Date.now(), text: newWish, done: false }, ...wishes]); setNewWish(""); } }} className="btn btn--primary btn--add">➕ Añadir</button>
                </div>
            </div>
            <div className="stack-top">
                {wishes.length === 0 && <p className="empty">Sin deseos todavía. ¿El primero?</p>}
                {wishes.map(w => (
                    <div key={w.id} className={"wish" + (w.done ? " is-done" : "")}>
                        <input type="checkbox" className="wish__check" checked={w.done} onChange={() => setWishes(wishes.map(x => x.id === w.id ? { ...x, done: !x.done } : x))} aria-label={w.text} />
                        <span className="wish__text">{w.text}</span>
                        <button onClick={() => setWishes(wishes.filter(x => x.id !== w.id))} className="wish__del" aria-label={"Eliminar " + w.text}>🗑️</button>
                    </div>
                ))}
            </div>
        </div>
    );
}

function Frases() {
    const quotes = [
        { text: "La disciplina es el puente entre metas y logros", author: "Jim Rohn", icon: "🎯" },
        { text: "El éxito es la suma de pequeños esfuerzos", author: "Robert Collier", icon: "💪" },
        { text: "No cuentes los días, haz que cuenten", author: "Muhammad Ali", icon: "📅" }
    ];
    const [current, setCurrent] = React.useState(0);
    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">💬 Frases</h2>
                <p className="page__sub">Una idea al día para seguir empujando.</p>
            </header>
            <div className="quote">
                <div className="quote__icon" aria-hidden="true">{quotes[current].icon}</div>
                <p className="quote__text">"{quotes[current].text}"</p>
                <p className="quote__author">— {quotes[current].author}</p>
            </div>
            <div className="quote__nav">
                <button onClick={() => setCurrent((current - 1 + quotes.length) % quotes.length)} className="btn btn--soft" aria-label="Frase anterior">← Anterior</button>
                <button onClick={() => setCurrent((current + 1) % quotes.length)} className="btn btn--primary" aria-label="Frase siguiente">Siguiente →</button>
            </div>
        </div>
    );
}

function Servicios() {
    const services = [
        { name: "Drive", icon: "📁", url: "https://drive.google.com", color: "#4285F4" },
        { name: "Calendar", icon: "📅", url: "https://calendar.google.com", color: "#34A853" },
        { name: "Gmail", icon: "📧", url: "https://mail.google.com", color: "#EA4335" },
        { name: "YouTube", icon: "▶️", url: "https://youtube.com", color: "#FF0000" },
        { name: "Spotify", icon: "🎵", url: "https://spotify.com", color: "#1DB954" },
        { name: "ChatGPT", icon: "🤖", url: "https://chat.openai.com", color: "#10A37F" }
    ];
    return (
        <div className="page page--wide">
            <header className="page__head">
                <h2 className="page__title">🔧 Servicios</h2>
                <p className="page__sub">Tus herramientas de siempre, a un toque.</p>
            </header>
            <div className="tools__grid">
                {services.map(s => (
                    <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="tool" style={{ "--tool-color": s.color }}>
                        <span className="tool__icon" aria-hidden="true">{s.icon}</span>
                        <span className="tool__name">{s.name}</span>
                    </a>
                ))}
            </div>
        </div>
    );
}

function Logros() {
    const [xp] = React.useState(() => parseInt(localStorage.getItem("pardo_xp") || "0"));
    const achievements = [
        { icon: "🎯", name: "Primer Paso", desc: "Completa tu primera tarea" },
        { icon: "📔", name: "Escritor", desc: "Escribe en el diario" },
        { icon: "✅", name: "Creador", desc: "Crea un hábito" },
        { icon: "📝", name: "Notero", desc: "Crea una nota" },
        { icon: "⭐", name: "Soñador", desc: "Añade un deseo" },
        { icon: "🔥", name: "Racha", desc: "3 días seguidos" },
        { icon: "🌟", name: "Nivel 5", desc: "Alcanza 100 XP" },
        { icon: "👑", name: "Leyenda", desc: "Alcanza 500 XP" }
    ];
    return (
        <div className="page">
            <header className="page__head">
                <h2 className="page__title">🏆 Logros</h2>
                <p className="page__sub">Cada pequeño paso también deja medalla.</p>
            </header>
            <div className="xp-card">
                <div className="xp-card__mascot" aria-hidden="true">🐕</div>
                <h3 className="xp-card__num">{xp} XP Total</h3>
            </div>
            <div className="ach-grid">
                {achievements.map((a, i) => (
                    <div key={i} className="ach">
                        <div className="ach__icon" aria-hidden="true">{a.icon}</div>
                        <h4 className="ach__name">{a.name}</h4>
                        <p className="ach__desc">{a.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function Estadisticas() {
    const [tasks] = useLocalStorage("pardo_calendar", {});
    const [habits] = useLocalStorage("pardo_habits", []);
    const [diary] = useLocalStorage("pardo_diary", []);
    const [notes] = useLocalStorage("pardo_notes", []);
    const [wishes] = useLocalStorage("pardo_wishes", []);
    const totalTasks = Object.values(tasks).reduce((s, arr) => s + arr.length, 0);
    return (
        <div className="page">
            <header className="page__head">
                <h2 className="page__title">📊 Estadísticas</h2>
                <p className="page__sub">Todo lo que has ido construyendo, de un vistazo.</p>
            </header>
            <div className="home__stats">
                <div className="stat stat--days"><div className="stat__num">{totalTasks}</div><div className="stat__label">Tareas</div></div>
                <div className="stat stat--habits"><div className="stat__num">{habits.length}</div><div className="stat__label">Hábitos</div></div>
                <div className="stat stat--diary"><div className="stat__num">{diary.length}</div><div className="stat__label">Diario</div></div>
                <div className="stat stat--notes"><div className="stat__num">{notes.length}</div><div className="stat__label">Notas</div></div>
                <div className="stat stat--wishes"><div className="stat__num">{wishes.length}</div><div className="stat__label">Deseos</div></div>
            </div>
        </div>
    );
}

function Exportar() {
    const [message, setMessage] = React.useState("");
    const exportData = () => {
        const data = {
            calendar: JSON.parse(localStorage.getItem("pardo_calendar") || "{}"),
            diary: JSON.parse(localStorage.getItem("pardo_diary") || "[]"),
            habits: JSON.parse(localStorage.getItem("pardo_habits") || "[]"),
            notes: JSON.parse(localStorage.getItem("pardo_notes") || "[]"),
            wishes: JSON.parse(localStorage.getItem("pardo_wishes") || "[]")
        };
        const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "pardo-backup.json"; a.click();
        setMessage("✅ Exportado");
    };
    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">📤 Exportar</h2>
                <p className="page__sub">Tus datos son tuyos: descarga una copia cuando quieras.</p>
            </header>
            <div className="export-box">
                <button onClick={exportData} className="btn btn--primary">📥 Descargar Backup</button>
                {message && <p className="export-ok" role="status">{message}</p>}
            </div>
        </div>
    );
}

function Notificaciones() {
    const [permission, setPermission] = React.useState(permisoNotificaciones);
    const requestPermission = async () => { const r = await pedirPermisoNotificaciones(); setPermission(r); };
    const state = permission === "granted" ? "ok" : permission === "denied" ? "no" : "wait";
    const soportado = permission !== "unsupported";
    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">🔔 Notificaciones</h2>
                <p className="page__sub">Pardo te avisa cuando toca, si tú le dejas.</p>
            </header>
            <div className="panel" style={{ textAlign: "center" }}>
                <p style={{ margin: "0 0 14px" }}>
                    <span className={"status-pill is-" + state}>
                        {permission === "granted" ? "✅ Permitido" : permission === "denied" ? "❌ Denegado" : permission === "unsupported" ? "🚫 No disponible" : "⚠️ Sin decidir"}
                    </span>
                </p>
                {!soportado && <p className="page__sub">Este navegador no admite notificaciones del sistema.</p>}
                {soportado && permission !== "granted" && <button onClick={requestPermission} className="btn btn--primary">Solicitar permiso</button>}
            </div>
        </div>
    );
}

function DarkModeToggle({ darkMode, setDarkMode }) {
    return <button onClick={() => { setDarkMode(!darkMode); localStorage.setItem("pardo_dark", (!darkMode).toString()); }} style={{ padding: "6px 12px", borderRadius: "15px", border: "1px solid #ddd", background: darkMode ? "#1a1a2e" : "#fff", color: darkMode ? "#FFD700" : "#333", cursor: "pointer", fontSize: "12px" }}>{darkMode ? "☀️" : "🌙"}</button>;
}

function Idiomas({ darkMode }) {
    const [lang, setLang] = React.useState(localStorage.getItem("pardo_lang") || "es");
    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">🌍 Idiomas</h2>
                <p className="page__sub">Elige el idioma de la interfaz.</p>
            </header>
            <div className="center-row">
                <button onClick={() => { setLang("es"); localStorage.setItem("pardo_lang", "es"); }} className={"btn " + (lang === "es" ? "btn--primary" : "btn--soft")} aria-pressed={lang === "es"}>🇪🇸 ES</button>
                <button onClick={() => { setLang("en"); localStorage.setItem("pardo_lang", "en"); }} className={"btn " + (lang === "en" ? "btn--primary" : "btn--soft")} aria-pressed={lang === "en"}>🇬🇧 EN</button>
                <button onClick={() => { setLang("fr"); localStorage.setItem("pardo_lang", "fr"); }} className={"btn " + (lang === "fr" ? "btn--primary" : "btn--soft")} aria-pressed={lang === "fr"}>🇫🇷 FR</button>
            </div>
        </div>
    );
}

function Pomodoro() {
    const [minutes, setMinutes] = React.useState(25);
    const [seconds, setSeconds] = React.useState(0);
    const [running, setRunning] = React.useState(false);
    React.useEffect(() => {
        if (running) {
            const t = setInterval(() => {
                if (seconds === 0) {
                    if (minutes === 0) { setRunning(false); setMinutes(25); }
                    else { setMinutes(minutes - 1); setSeconds(59); }
                } else { setSeconds(seconds - 1); }
            }, 1000);
            return () => clearInterval(t);
        }
    }, [running, minutes, seconds]);
    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">🍅 Pomodoro</h2>
                <p className="page__sub">25 minutos de foco, luego respiras.</p>
            </header>
            <div className="panel timer">
                <div className="timer__value" aria-live="polite">{String(minutes).padStart(2,"0")}:{String(seconds).padStart(2,"0")}</div>
                <div className="timer__actions">
                    <button onClick={() => setRunning(!running)} className={"btn " + (running ? "btn--soft" : "btn--primary")}>{running ? "⏸ Pausar" : "▶️ Iniciar"}</button>
                </div>
            </div>
        </div>
    );
}

function Compras() {
    const [items, setItems] = useLocalStorage("pardo_compras", []);
    const [newItem, setNewItem] = React.useState("");
    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">🛒 Compras</h2>
                <p className="page__sub">Que no se te olvide nada en la nevera.</p>
            </header>
            <div className="panel">
                <div className="inline-form inline-form--flush">
                    <input value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Producto" className="input input--light" aria-label="Nuevo producto" />
                    <button onClick={() => { if (newItem) { setItems([...items, { id: Date.now(), name: newItem, done: false }]); setNewItem(""); } }} className="btn btn--primary btn--add">➕ Añadir</button>
                </div>
            </div>
            <div className="stack-top">
                {items.length === 0 && <p className="empty">La lista está vacía.</p>}
                {items.map(i => (
                    <div key={i.id} className="task-row">
                        <span className="task-row__text">{i.name}</span>
                        <button onClick={() => setItems(items.filter(x => x.id !== i.id))} className="task-row__del" aria-label={"Eliminar " + i.name}>🗑️</button>
                    </div>
                ))}
            </div>
        </div>
    );
}

function Contactos() {
    const [contacts, setContacts] = useLocalStorage("pardo_contactos", []);
    const [name, setName] = React.useState("");
    const [phone, setPhone] = React.useState("");
    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">📇 Contactos</h2>
                <p className="page__sub">Los números que de verdad importan.</p>
            </header>
            <div className="panel">
                <div className="inline-form inline-form--flush">
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre" className="input input--light" aria-label="Nombre" />
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Telefono" className="input input--light" aria-label="Teléfono" />
                    <button onClick={() => { if (name) { setContacts([...contacts, { id: Date.now(), name, phone }]); setName(""); setPhone(""); } }} className="btn btn--primary btn--add">➕ Añadir</button>
                </div>
            </div>
            <div className="stack-top">
                {contacts.length === 0 && <p className="empty">Sin contactos todavía.</p>}
                {contacts.map(c => (
                    <div key={c.id} className="task-row">
                        <span className="task-row__text">{c.name} <span style={{ color: "#7f96b8" }}>{c.phone}</span></span>
                        <button onClick={() => setContacts(contacts.filter(x => x.id !== c.id))} className="task-row__del" aria-label={"Eliminar " + c.name}>🗑️</button>
                    </div>
                ))}
            </div>
        </div>
    );
}

function Calculadora() {
    const [display, setDisplay] = React.useState("0");
    const press = (btn) => {
        if (btn === "C") { setDisplay("0"); return; }
        if (btn === "=") { try { setDisplay(String(eval(display))); } catch { setDisplay("Error"); } return; }
        setDisplay(display === "0" ? btn : display + btn);
    };
    const buttons = ["7","8","9","/","4","5","6","*","1","2","3","-","0",".","=","+","C"];
    const keyClass = (b) => "calc__key" + (["/", "*", "-", "+"].includes(b) ? " calc__key--op" : "") + (b === "=" ? " calc__key--eq" : "");
    return (
        <div className="page page--narrow">
            <header className="page__head">
                <h2 className="page__title">🔢 Calculadora</h2>
                <p className="page__sub">Para cuentas rápidas sin salir de la agenda.</p>
            </header>
            <div className="panel calc">
                <div className="calc__display" aria-live="polite">{display}</div>
                <div className="calc__keys">
                    {buttons.map(btn => <button key={btn} onClick={() => press(btn)} className={keyClass(btn)}>{btn}</button>)}
                </div>
            </div>
        </div>
    );
}

function Buscador({ darkMode }) {
    const [query, setQuery] = React.useState("");
    const [results, setResults] = React.useState([]);
    
    const allContent = [
        { type: "Banda", name: "Iron Maiden" },
        { type: "Banda", name: "Metallica" },
        { type: "Álbum", name: "Master of Puppets" },
        { type: "Canción", name: "Enter Sandman" },
        { type: "Sección", name: "Calendario" },
        { type: "Sección", name: "Diario" }
    ];
    
    const search = (e) => {
        setQuery(e.target.value);
        if (e.target.value.length > 1) {
            setResults(allContent.filter(item => 
                item.name.toLowerCase().includes(e.target.value.toLowerCase())
            ));
        } else {
            setResults([]);
        }
    };
    
    return (
        <div style={{ position: "relative" }}>
            <input 
                type="text" 
                value={query} 
                onChange={search} 
                placeholder="🔍 Buscar..." 
                style={{ padding: "8px 15px", borderRadius: "20px", border: "1px solid #ddd", fontSize: "12px", width: "150px" }}
            />
            {results.length > 0 && (
                <div style={{ position: "absolute", top: "100%", right: 0, background: "#fff", borderRadius: "10px", boxShadow: "0 4px 8px rgba(0,0,0,0.2)", minWidth: "200px", zIndex: 1000 }}>
                    {results.map((r, i) => (
                        <div key={i} style={{ padding: "10px", borderBottom: "1px solid #f0f0f0", cursor: "pointer", fontSize: "13px" }}>
                            {r.type}: <strong>{r.name}</strong>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function MainApp({ user, logout }) {
    const [isMobile, setIsMobile] = React.useState(window.innerWidth < 768);
    const [menuOpen, setMenuOpen] = React.useState(false);
    const [darkMode, setDarkMode] = React.useState(() => localStorage.getItem("pardo_dark") === "true");
    const menu = [
        { path: "/", icon: "🏠", name: "Hoy" },
        { path: "/calendario", icon: "📅", name: "Calendario" },
        { path: "/diario", icon: "📔", name: "Diario" },
        { path: "/habitos", icon: "✅", name: "Hábitos" },
        { path: "/notas", icon: "📝", name: "Notas" },
        { path: "/deseos", icon: "⭐", name: "Deseos" },
        { path: "/logros", icon: "🏆", name: "Logros" },
        { path: "/frases", icon: "💬", name: "Frases" },
        { path: "/estadisticas", icon: "📊", name: "Stats" },
        { path: "/servicios", icon: "🔧", name: "Servicios" },
        { path: "/exportar", icon: "📤", name: "Exportar" },
        { path: "/notificaciones", icon: "🔔", name: "Alertas" },
        { path: "/notificaciones-push", icon: "🔔", name: "Push" },
        { path: "/progreso", icon: "📸", name: "Progreso" },
        { path: "/admin", icon: "🛡️", name: "Admin" },
        { path: "/juego", icon: "🎮", name: "Juego" },
        { path: "/recordatorios", icon: "⏰", name: "Recordatorios" },
        { path: "/idiomas", icon: "🌍", name: "Idiomas" },
        { path: "/pomodoro", icon: "🍅", name: "Pomodoro" },
        { path: "/compras", icon: "🛒", name: "Compras" },
        { path: "/contactos", icon: "📇", name: "Contactos" },
        { path: "/calculadora", icon: "🔢", name: "Calc" },
        { path: "/rachas", icon: "🔥", name: "Rachas" },
        { path: "/dashboard", icon: "📊", name: "Dashboard" },
        { path: "/temas", icon: "🎨", name: "Temas" },
        { path: "/asistente", icon: "🤖", name: "IA" }
    ];
    return (
        <div className={"app-shell" + (darkMode ? " app-shell--dark" : "")}>
            <a href="#contenido" className="skip-link">Saltar al contenido</a>
            <FondoAnime />
            <SplashScreen />
            <Navigation user={user} logout={logout} darkMode={darkMode} setDarkMode={setDarkMode} />
            <div className="app-main" id="contenido" role="main">
                <Routes>
                    <Route path="/" element={<Home user={user} darkMode={darkMode} />} />
                    <Route path="/calendario" element={<Calendario />} />
                    <Route path="/diario" element={<Diario />} />
                    <Route path="/habitos" element={<Habitos />} />
                    <Route path="/notas" element={<Notas />} />
                    <Route path="/deseos" element={<Deseos />} />
                    <Route path="/logros" element={<LogrosAvanzados darkMode={darkMode} />} />
                    <Route path="/frases" element={<Frases />} />
                    <Route path="/estadisticas" element={<Estadisticas />} />
                    <Route path="/servicios" element={<Servicios />} />
                    <Route path="/exportar" element={<Exportar />} />
                    <Route path="/diagnostico" element={<Diagnostico />} />
                    <Route path="/admin" element={<AdminPanel user={user} />} />
                    <Route path="/progreso" element={<ProgressCard darkMode={darkMode} />} />
                    <Route path="/notificaciones-push" element={<PushManager darkMode={darkMode} />} />
                    <Route path="/notificaciones" element={<Notificaciones />} />
                    <Route path="/juego" element={<MiniJuego />} />
                    <Route path="/recordatorios" element={<Recordatorios />} />
                    <Route path="/idiomas" element={<Idiomas darkMode={darkMode} />} />
                    <Route path="/pomodoro" element={<Pomodoro darkMode={darkMode} />} />
                    <Route path="/compras" element={<Compras darkMode={darkMode} />} />
                    <Route path="/contactos" element={<Contactos darkMode={darkMode} />} />
                    <Route path="/privacidad" element={<Privacidad darkMode={darkMode} />} />
                    <Route path="/cookies" element={<Privacidad darkMode={darkMode} />} />
                    <Route path="/terminos" element={<Terminos darkMode={darkMode} />} />
                    <Route path="/temas" element={<Temas darkMode={darkMode} />} />
                    <Route path="/asistente" element={<Asistente darkMode={darkMode} />} />
                    <Route path="/instalar" element={<InstalarApp />} />
                    <Route path="/proyecto" element={<Proyecto />} />
                    <Route path="/peluqueria" element={<Peluqueria />} />
                    <Route path="/salon" element={<Salon />} />
                    <Route path="/cocina" element={<Cocina />} />
                    <Route path="/viajes" element={<Viajes />} />
                    <Route path="/proyectos" element={<Proyectos />} />
                    <Route path="/lookbook" element={<Lookbook />} />
                    <Route path="/musica" element={<Musica />} />
                    <Route path="/nombre" element={<EditarNombre />} />
                    <Route path="/recuperar" element={<RecuperarPassword darkMode={darkMode} />} />
                    <Route path="/dashboard" element={<DashboardAvanzado darkMode={darkMode} />} />
                    <Route path="/rachas" element={<Rachas darkMode={darkMode} />} />
                    <Route path="/calculadora" element={<Calculadora darkMode={darkMode} />} />
                </Routes>
            </div>
            <OfflineBanner />
            <CookieBanner darkMode={darkMode} />
            <Footer />
        </div>
    );
}
/* Cambiar el nombre desde dentro de la agenda */
function EditarNombre() {
    const navigate = useNavigate();
    return (
        <Bienvenida
            editar
            onListo={() => {
                if (window.history.length > 1) navigate(-1);
                else navigate("/");
            }}
        />
    );
}

function App() {
    const { user, logout, loading, loginAsGuest } = useAuth();
    const [nombre, setNombre] = React.useState(leerNombre);

    React.useEffect(() => onNombreCambia(() => setNombre(leerNombre())), []);

    React.useEffect(() => {
        try {
            document.title = nombre ? "Pardo Agenda · " + nombre : "Pardo Agenda";
        } catch (e) { /* sin document */ }
    }, [nombre]);

    if (loading) return <div className="loading-screen"><span className="loading-mascot" aria-hidden="true">🐕</span> Cargando Pardo...</div>;

    /* El nombre es obligatorio: sin él no se entra */
    if (!nombre) {
        return (
            <Router>
                <Bienvenida
                    onListo={() => {
                        setNombre(leerNombre());
                        if (!user && !localStorage.getItem("pardo_token")) loginAsGuest();
                    }}
                />
            </Router>
        );
    }

    return (
        <Router>
            <Routes>
                <Route path="/invitado" element={<InvitadoRedirect />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<RegistroRetirado />} />
                <Route path="/recuperar" element={<RecuperarPassword />} />
                <Route path="/*" element={user ? <MainApp user={user} logout={logout} /> : <Login />} />
            </Routes>
        </Router>
    );
}

function AppWrapper() {
    return <AuthProvider><App /></AuthProvider>;
}

export default AppWrapper;
