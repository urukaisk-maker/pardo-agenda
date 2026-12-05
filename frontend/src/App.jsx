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
import Navigation from "./components/Navigation";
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
        if (localStorage.getItem("pardo_guest") === "true") {
            setUser({ id: "guest", username: "invitado", email: "invitado@pardo.com" });
        setLoading(false);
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
                    <p className="auth-links">
                        <Link to="/registro">Registrarse</Link>
                        <span aria-hidden="true">·</span>
                        <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
                    </p>
                    <button onClick={loginAsGuest} className="btn btn--ghost auth-guest">👤 Probar como invitado</button>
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

function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = React.useState("");
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [error, setError] = React.useState("");
    const submit = async (e) => { e.preventDefault(); const r = await register(username, email, password); if (r.success) navigate("/"); else setError(r.error); };
    return (
        <div className="auth-screen auth-screen--registro">
            <div className="auth-bg" aria-hidden="true" />
            <div className="auth-veil" aria-hidden="true" />
            <div className="petals" aria-hidden="true">
                {Array.from({ length: 8 }).map((_, i) => <span key={i} className="petal" />)}
            </div>
            <div className="auth-layout">
                <section className="auth-hero">
                    <p className="auth-eyebrow">◆ Nuevo comienzo</p>
                    <h1 className="auth-hero__title">Únete <span>a la manada</span></h1>
                    <p className="auth-hero__text">Crea tu cuenta y empieza hoy: tareas, hábitos, diario y recompensas. Pardo te estará esperando en la azotea.</p>
                </section>
                <div className="auth-card">
                    <div className="auth-brand">
                        <span className="auth-logo" aria-hidden="true">📝</span>
                        <h2 className="auth-title">Registro<small>Pardo Agenda</small></h2>
                    </div>
                    {error && <p className="auth-error" role="alert">{error}</p>}
                    <form onSubmit={submit} className="auth-form">
                        <input className="input" type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Usuario" autoComplete="username" required />
                        <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" autoComplete="email" required />
                        <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Contraseña" autoComplete="new-password" required />
                        <button type="submit" className="btn btn--primary auth-submit">Crear cuenta</button>
                    </form>
                    <p className="auth-links"><Link to="/login">Ya tengo cuenta</Link></p>
                    <p className="auth-note">Tus datos se guardan en tu cuenta y puedes exportarlos cuando quieras.</p>
                </div>
            </div>
        </div>
    );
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

// ============ INSTALL PWA ============
function InstallPWA() {
    const [isInstalled, setIsInstalled] = React.useState(() => localStorage.getItem("pardo_installed") === "true");
    const [showInstructions, setShowInstructions] = React.useState(false);
    if (isInstalled) return null;
    return (
        <div style={{ marginTop: "20px", display: "inline-block" }}>
            <button onClick={() => setShowInstructions(!showInstructions)} style={{ padding: "15px 30px", background: "linear-gradient(135deg, #667eea, #764ba2)", color: "#fff", border: "none", borderRadius: "25px", cursor: "pointer", fontWeight: "bold", fontSize: "15px" }}>📱 Instalar App</button>
            {showInstructions && (
                <div style={{ marginTop: "10px", background: "#fff", padding: "15px", borderRadius: "10px", textAlign: "left", fontSize: "12px" }}>
                    <p><strong>Android:</strong> Menú ⋮ → "Instalar aplicación"</p>
                    <p><strong>iPhone:</strong> Compartir → "Añadir a pantalla de inicio"</p>
                    <p><strong>Desktop:</strong> Icono ⊕ en barra de direcciones</p>
                    <button onClick={() => { setIsInstalled(true); localStorage.setItem("pardo_installed", "true"); }} style={{ marginTop: "8px", padding: "8px 15px", background: "#4CAF50", color: "#fff", border: "none", borderRadius: "15px", cursor: "pointer", fontSize: "12px" }}>✅ Ya la he instalado</button>
                </div>
            )}
        </div>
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
        <div style={{ padding: "20px", maxWidth: "500px", margin: "0 auto", textAlign: "center" }}>
            <h2>🎮 Atrapa a Pardo</h2>
            <p style={{ color: "#666" }}>Haz click en Pardo para ganar XP</p>
            {!playing ? (
                <button onClick={startGame} style={{ padding: "15px 30px", background: "#667eea", color: "#fff", border: "none", borderRadius: "25px", cursor: "pointer", fontWeight: "bold" }}>▶️ Jugar</button>
            ) : (
                <div>
                    <div style={{ display: "flex", justifyContent: "center", gap: "20px", marginBottom: "15px" }}>
                        <span>⭐ Puntos: {score}</span>
                        <span>⏰ Tiempo: {timeLeft}s</span>
                    </div>
                    <div style={{ position: "relative", height: "300px", background: "#f8f9fa", borderRadius: "15px", overflow: "hidden" }}>
                        <button onClick={catchPardo} style={{ position: "absolute", left: pardoPos.x + "%", top: pardoPos.y + "%", fontSize: "50px", background: "none", border: "none", cursor: "pointer", transition: "all 0.3s", animation: "bounce 1s infinite" }}>🐕</button>
                    </div>
                </div>
            )}
            {!playing && timeLeft === 0 && <p style={{ color: "#4CAF50", fontWeight: "bold", marginTop: "15px" }}>🎉 ¡Has ganado {score * 5} XP!</p>}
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
                    if (Notification.permission === "granted") {
                        new Notification("🔔 Recordatorio Pardo", { body: r.text });
                    }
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
        <div style={{ padding: "20px", maxWidth: "500px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center" }}>🔔 Recordatorios</h2>
            <div style={{ background: "#fff", padding: "15px", borderRadius: "10px", marginBottom: "15px" }}>
                <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="¿Qué quieres recordar?" style={{ width: "100%", padding: "10px", marginBottom: "8px", border: "1px solid #ddd", borderRadius: "5px" }} />
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px", marginRight: "8px" }} />
                <button onClick={addReminder} style={{ padding: "10px 15px", background: "#667eea", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}>➕ Añadir</button>
            </div>
            {reminders.length === 0 && <p style={{ textAlign: "center", color: "#999" }}>No hay recordatorios</p>}
            {reminders.map(r => <div key={r.id} style={{ background: "#fff", padding: "10px", borderRadius: "8px", marginBottom: "8px", display: "flex", alignItems: "center", gap: "10px" }}><span>🕐 {r.time}</span><span style={{ flex: 1 }}>{r.text}</span><button onClick={() => setReminders(reminders.filter(x => x.id !== r.id))} style={{ background: "#dc3545", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", padding: "5px 8px" }}>🗑️</button></div>)}
        </div>
    );
}

// ============ HOME ============
function Home({ user, darkMode }) {
    const [tasks] = useLocalStorage("pardo_calendar", {});
    const [habits] = useLocalStorage("pardo_habits", []);
    const [diary] = useLocalStorage("pardo_diary", []);
    const [xp] = React.useState(() => parseInt(localStorage.getItem("pardo_xp") || "0"));
    const greeting = new Date().getHours() < 12 ? "Buenos días" : new Date().getHours() < 20 ? "Buenas tardes" : "Buenas noches";
    return (
        <div className="home">
            <div className="home__mascot" aria-hidden="true">🐕</div>
            <h1 className="home__title">{greeting}, {user?.username}!</h1>
            <p className="home__sub">Tienes {Object.keys(tasks).length} días con tareas, {habits.length} hábitos, {diary.length} diario | ⭐ {xp} XP</p>
            <div className="home__stats">
                <div className="stat stat--days"><div className="stat__num">{Object.keys(tasks).length}</div><div className="stat__label">Días</div></div>
                <div className="stat stat--habits"><div className="stat__num">{habits.length}</div><div className="stat__label">Hábitos</div></div>
                <div className="stat stat--diary"><div className="stat__num">{diary.length}</div><div className="stat__label">Diario</div></div>
                <div className="stat stat--xp"><div className="stat__num">{xp}</div><div className="stat__label">XP</div></div>
            </div>
            <ActivityHeatmap darkMode={darkMode} />
            <Link to="/progreso" className="btn btn--primary home__cta">📸 Ir a mi Progreso</Link>
            <InstallPWA />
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
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center" }}>📔 Mi Diario</h2>
            <button onClick={() => setShowChart(!showChart)} style={{ display: "block", margin: "0 auto 15px", padding: "8px 16px", background: "#667eea", color: "#fff", border: "none", borderRadius: "20px", cursor: "pointer" }}>{showChart ? "Ocultar gráfico" : "Ver gráfico de moods"}</button>
            {showChart && (
                <div style={{ background: "#fff", padding: "15px", borderRadius: "10px", marginBottom: "15px" }}>
                    <h4 style={{ textAlign: "center" }}>📊 Distribución de moods</h4>
                    <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", height: "100px", marginTop: "10px" }}>
                        {moodCounts.map((m, i) => (
                            <div key={i} style={{ textAlign: "center", flex: 1 }}>
                                <div style={{ height: (m.count / maxCount) * 80 + "px", width: "20px", background: "linear-gradient(135deg, #667eea, #764ba2)", borderRadius: "5px 5px 0 0", margin: "0 auto" }} />
                                <div style={{ fontSize: "16px" }}>{m.mood}</div>
                                <div style={{ fontSize: "10px", color: "#999" }}>{m.count}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            <div style={{ background: "#fff", padding: "15px", borderRadius: "10px", marginBottom: "15px" }}>
                <input type="text" placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: "100%", padding: "10px", marginBottom: "8px", border: "1px solid #ddd", borderRadius: "5px" }} />
                <div style={{ display: "flex", gap: "5px", marginBottom: "8px" }}>{moods.map(m => <button key={m} onClick={() => setMood(m)} style={{ fontSize: "22px", background: "none", border: m === mood ? "2px solid #667eea" : "none", borderRadius: "50%", cursor: "pointer" }}>{m}</button>)}</div>
                <textarea placeholder="Escribe..." value={content} onChange={(e) => setContent(e.target.value)} style={{ width: "100%", padding: "10px", minHeight: "80px", border: "1px solid #ddd", borderRadius: "5px", marginBottom: "8px" }} />
                <button onClick={() => { if (title && content) { setEntries([{ id: Date.now(), title, content, mood, date: new Date().toLocaleDateString("es-ES") }, ...entries]); setTitle(""); setContent(""); } }} style={{ padding: "10px 20px", background: "#667eea", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}>💾 Guardar</button>
            </div>
            {entries.map(e => <div key={e.id} style={{ background: "#fff", padding: "15px", borderRadius: "10px", marginBottom: "10px", borderLeft: "4px solid #fcb69f", position: "relative" }}><button onClick={() => setEntries(entries.filter(x => x.id !== e.id))} style={{ position: "absolute", top: "10px", right: "10px", background: "#dc3545", color: "#fff", border: "none", borderRadius: "50%", width: "28px", height: "28px", cursor: "pointer" }}>🗑️</button><h3 style={{ fontSize: "15px", marginRight: "40px" }}>{e.mood} {e.title}</h3><p style={{ fontSize: "13px", fontStyle: "italic" }}>{e.content}</p><small style={{ color: "#999" }}>{e.date}</small></div>)}
        </div>
    );
}

// ============ HÁBITOS ============
function Habitos() {
    const [habits, setHabits] = useLocalStorage("pardo_habits", []);
    const [newHabit, setNewHabit] = React.useState("");
    const daysOfWeek = ["L", "M", "X", "J", "V", "S", "D"];
    return (
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center" }}>✅ Hábitos</h2>
            <div style={{ display: "flex", gap: "8px", marginBottom: "15px" }}>
                <input type="text" placeholder="Nuevo hábito..." value={newHabit} onChange={(e) => setNewHabit(e.target.value)} style={{ flex: 1, padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }} />
                <button onClick={() => { if (newHabit) { setHabits([...habits, { id: Date.now(), name: newHabit, icon: "⭐", days: [false,false,false,false,false,false,false] }]); setNewHabit(""); } }} style={{ padding: "10px 15px", background: "#4CAF50", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}>➕</button>
            </div>
            {habits.map(h => <div key={h.id} style={{ background: "#fff", padding: "12px", borderRadius: "10px", marginBottom: "8px", display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}><span>{h.icon}</span><span style={{ flex: 1, fontWeight: "bold", fontSize: "14px" }}>{h.name}</span><div style={{ display: "flex", gap: "4px" }}>{h.days.map((done, i) => <button key={i} onClick={() => setHabits(habits.map(x => x.id === h.id ? { ...x, days: x.days.map((d, di) => di === i ? !d : d) } : x))} style={{ width: "26px", height: "26px", borderRadius: "50%", border: "2px solid #667eea", background: done ? "#667eea" : "#fff", color: done ? "#fff" : "#667eea", cursor: "pointer", fontSize: "9px" }}>{daysOfWeek[i]}</button>)}</div><button onClick={() => setHabits(habits.filter(x => x.id !== h.id))} style={{ background: "#dc3545", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", padding: "5px 8px" }}>🗑️</button></div>)}
        </div>
    );
}

// ============ DESEOS ============
function Deseos() {
    const [wishes, setWishes] = useLocalStorage("pardo_wishes", []);
    const [newWish, setNewWish] = React.useState("");
    return (
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center" }}>⭐ Deseos</h2>
            <div style={{ display: "flex", gap: "8px", marginBottom: "15px" }}>
                <input type="text" placeholder="Añadir deseo..." value={newWish} onChange={(e) => setNewWish(e.target.value)} style={{ flex: 1, padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }} />
                <button onClick={() => { if (newWish) { setWishes([{ id: Date.now(), text: newWish, done: false }, ...wishes]); setNewWish(""); } }} style={{ padding: "10px 15px", background: "#FF9800", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}>➕</button>
            </div>
            {wishes.map(w => <div key={w.id} style={{ background: "#fff", padding: "10px", borderRadius: "8px", marginBottom: "8px", display: "flex", alignItems: "center", gap: "8px" }}><input type="checkbox" checked={w.done} onChange={() => setWishes(wishes.map(x => x.id === w.id ? { ...x, done: !x.done } : x))} /><span style={{ flex: 1 }}>{w.text}</span><button onClick={() => setWishes(wishes.filter(x => x.id !== w.id))} style={{ background: "#dc3545", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", padding: "5px 8px" }}>🗑️</button></div>)}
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
        <div style={{ padding: "30px", maxWidth: "500px", margin: "0 auto", textAlign: "center" }}>
            <h2>💬 Frases</h2>
            <div style={{ background: "#fff", padding: "25px", borderRadius: "15px", marginTop: "15px" }}><div style={{ fontSize: "45px" }}>{quotes[current].icon}</div><p style={{ fontStyle: "italic" }}>"{quotes[current].text}"</p><p style={{ color: "#667eea", fontWeight: "bold" }}>— {quotes[current].author}</p></div>
            <div style={{ marginTop: "15px", display: "flex", justifyContent: "center", gap: "15px" }}><button onClick={() => setCurrent((current - 1 + quotes.length) % quotes.length)} style={{ padding: "8px 20px", background: "#667eea", color: "#fff", border: "none", borderRadius: "20px", cursor: "pointer" }}>←</button><button onClick={() => setCurrent((current + 1) % quotes.length)} style={{ padding: "8px 20px", background: "#667eea", color: "#fff", border: "none", borderRadius: "20px", cursor: "pointer" }}>→</button></div>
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
        <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center" }}>🔧 Servicios</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "10px", marginTop: "20px" }}>
                {services.map(s => <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" style={{ padding: "15px", background: "#fff", borderRadius: "10px", textDecoration: "none", color: "#333", borderTop: "3px solid " + s.color, textAlign: "center" }}><div style={{ fontSize: "25px" }}>{s.icon}</div><div style={{ fontSize: "13px" }}>{s.name}</div></a>)}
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
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center" }}>🏆 Logros</h2>
            <div style={{ background: "linear-gradient(135deg, #667eea, #764ba2)", color: "#fff", padding: "20px", borderRadius: "15px", textAlign: "center", marginBottom: "20px" }}><div style={{ fontSize: "35px" }}>🐕</div><h3>{xp} XP Total</h3></div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "10px" }}>
                {achievements.map((a, i) => <div key={i} style={{ background: "#fff", padding: "15px", borderRadius: "10px", textAlign: "center" }}><div style={{ fontSize: "30px" }}>{a.icon}</div><h4 style={{ fontSize: "13px", margin: "8px 0" }}>{a.name}</h4><p style={{ fontSize: "11px", color: "#666" }}>{a.desc}</p></div>)}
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
        <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
            <h2 style={{ textAlign: "center" }}>📊 Estadísticas</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "10px", marginBottom: "20px" }}>
                <div style={{ background: "#667eea", color: "#fff", padding: "15px", borderRadius: "10px", textAlign: "center" }}><div style={{ fontSize: "25px", fontWeight: "bold" }}>{totalTasks}</div><div style={{ fontSize: "11px" }}>Tareas</div></div>
                <div style={{ background: "#4CAF50", color: "#fff", padding: "15px", borderRadius: "10px", textAlign: "center" }}><div style={{ fontSize: "25px", fontWeight: "bold" }}>{habits.length}</div><div style={{ fontSize: "11px" }}>Hábitos</div></div>
                <div style={{ background: "#FF9800", color: "#fff", padding: "15px", borderRadius: "10px", textAlign: "center" }}><div style={{ fontSize: "25px", fontWeight: "bold" }}>{diary.length}</div><div style={{ fontSize: "11px" }}>Diario</div></div>
                <div style={{ background: "#9C27B0", color: "#fff", padding: "15px", borderRadius: "10px", textAlign: "center" }}><div style={{ fontSize: "25px", fontWeight: "bold" }}>{notes.length}</div><div style={{ fontSize: "11px" }}>Notas</div></div>
                <div style={{ background: "#f44336", color: "#fff", padding: "15px", borderRadius: "10px", textAlign: "center" }}><div style={{ fontSize: "25px", fontWeight: "bold" }}>{wishes.length}</div><div style={{ fontSize: "11px" }}>Deseos</div></div>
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
        <div style={{ padding: "20px", maxWidth: "500px", margin: "0 auto", textAlign: "center" }}>
            <h2>📤 Exportar</h2>
            <button onClick={exportData} style={{ padding: "12px 25px", background: "#667eea", color: "#fff", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "bold" }}>📥 Descargar Backup</button>
            {message && <p style={{ color: "#4CAF50" }}>{message}</p>}
        </div>
    );
}

function Notificaciones() {
    const [permission, setPermission] = React.useState(Notification.permission);
    const requestPermission = async () => { const r = await Notification.requestPermission(); setPermission(r); };
    return (
        <div style={{ padding: "20px", maxWidth: "500px", margin: "0 auto", textAlign: "center" }}>
            <h2>🔔 Notificaciones</h2>
            <p>Estado: {permission === "granted" ? "✅ Permitido" : permission === "denied" ? "❌ Denegado" : "⚠️ Sin decidir"}</p>
            {permission !== "granted" && <button onClick={requestPermission} style={{ padding: "10px 20px", background: "#667eea", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}>Solicitar permiso</button>}
        </div>
    );
}

function DarkModeToggle({ darkMode, setDarkMode }) {
    return <button onClick={() => { setDarkMode(!darkMode); localStorage.setItem("pardo_dark", (!darkMode).toString()); }} style={{ padding: "6px 12px", borderRadius: "15px", border: "1px solid #ddd", background: darkMode ? "#1a1a2e" : "#fff", color: darkMode ? "#FFD700" : "#333", cursor: "pointer", fontSize: "12px" }}>{darkMode ? "☀️" : "🌙"}</button>;
}

function Idiomas({ darkMode }) {
    const [lang, setLang] = React.useState(localStorage.getItem("pardo_lang") || "es");
    return (
        <div style={{ padding: "20px", textAlign: "center" }}>
            <h2>🌍 Idiomas</h2>
            <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                <button onClick={() => { setLang("es"); localStorage.setItem("pardo_lang", "es"); }}>ES</button>
                <button onClick={() => { setLang("en"); localStorage.setItem("pardo_lang", "en"); }}>EN</button>
                <button onClick={() => { setLang("fr"); localStorage.setItem("pardo_lang", "fr"); }}>FR</button>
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
        <div style={{ textAlign: "center" }}>
            <h2>🍅 Pomodoro</h2>
            <div style={{ fontSize: "60px" }}>{String(minutes).padStart(2,"0")}:{String(seconds).padStart(2,"0")}</div>
            <button onClick={() => setRunning(!running)}>{running ? "Pausar" : "Iniciar"}</button>
        </div>
    );
}

function Compras() {
    const [items, setItems] = useLocalStorage("pardo_compras", []);
    const [newItem, setNewItem] = React.useState("");
    return (
        <div style={{ padding: "20px" }}>
            <h2>🛒 Compras</h2>
            <input value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Producto" />
            <button onClick={() => { if (newItem) { setItems([...items, { id: Date.now(), name: newItem, done: false }]); setNewItem(""); } }}>+</button>
            {items.map(i => <div key={i.id}>{i.name} <button onClick={() => setItems(items.filter(x => x.id !== i.id))}>X</button></div>)}
        </div>
    );
}

function Contactos() {
    const [contacts, setContacts] = useLocalStorage("pardo_contactos", []);
    const [name, setName] = React.useState("");
    const [phone, setPhone] = React.useState("");
    return (
        <div style={{ padding: "20px" }}>
            <h2>📇 Contactos</h2>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Telefono" />
            <button onClick={() => { if (name) { setContacts([...contacts, { id: Date.now(), name, phone }]); setName(""); setPhone(""); } }}>+</button>
            {contacts.map(c => <div key={c.id}>{c.name} {c.phone} <button onClick={() => setContacts(contacts.filter(x => x.id !== c.id))}>X</button></div>)}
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
    return (
        <div style={{ padding: "20px" }}>
            <h2>🔢 Calculadora</h2>
            <div style={{ fontSize: "28px" }}>{display}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                {buttons.map(btn => <button key={btn} onClick={() => press(btn)}>{btn}</button>)}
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
            <SplashScreen />
            <Navigation user={user} logout={logout} darkMode={darkMode} />
            <div className="app-main">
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
function App() {
    const { user, logout, loading } = useAuth();
    if (loading) return <div className="loading-screen"><span className="loading-mascot" aria-hidden="true">🐕</span> Cargando Pardo...</div>;
    return (
        <Router>
            <Routes>
                <Route path="/invitado" element={<InvitadoRedirect />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<Register />} />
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
