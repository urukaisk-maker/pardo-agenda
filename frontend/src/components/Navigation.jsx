import React, { useState, useEffect, useRef } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { useNombre } from "../utils/nombre";

/* ============================================================================
   Categorías de la agenda (solo rutas que existen de verdad)
   ========================================================================== */
const CATEGORIAS = [
  {
    id: "panel",
    name: "Panel",
    icon: "🏠",
    desc: "Tu día a día",
    items: [
      { path: "/", icon: "🏡", name: "Hoy", end: true },
      { path: "/dashboard", icon: "📊", name: "Dashboard" },
      { path: "/rachas", icon: "🔥", name: "Rachas" },
      { path: "/progreso", icon: "📸", name: "Mi progreso" }
    ]
  },
  {
    id: "organizacion",
    name: "Organización",
    icon: "📋",
    desc: "Planifica y cumple",
    items: [
      { path: "/calendario", icon: "📅", name: "Calendario" },
      { path: "/habitos", icon: "✅", name: "Hábitos" },
      { path: "/recordatorios", icon: "⏰", name: "Recordatorios" },
      { path: "/compras", icon: "🛒", name: "Compras" },
      { path: "/cocina", icon: "🍳", name: "Cocina" },
      { path: "/proyectos", icon: "📋", name: "Proyectos" }
    ]
  },
  {
    id: "personal",
    name: "Personal",
    icon: "🌙",
    desc: "Tu espacio íntimo",
    items: [
      { path: "/diario", icon: "📔", name: "Diario" },
      { path: "/notas", icon: "📝", name: "Notas" },
      { path: "/deseos", icon: "⭐", name: "Deseos" },
      { path: "/frases", icon: "💬", name: "Frases" },
      { path: "/viajes", icon: "✈️", name: "Viajes y deseos" }
    ]
  },
  {
    id: "salon",
    name: "Salón",
    icon: "✂️",
    desc: "Peluquería y negocio",
    items: [
      { path: "/peluqueria", icon: "✂️", name: "Peluquería Pro" },
      { path: "/salon", icon: "💼", name: "Caja y stock" },
      { path: "/lookbook", icon: "✨", name: "Lookbook" }
    ]
  },
  {
    id: "progreso",
    name: "Progreso",
    icon: "🏆",
    desc: "Lo que ya has logrado",
    items: [
      { path: "/logros", icon: "🏆", name: "Logros" },
      { path: "/estadisticas", icon: "📈", name: "Estadísticas" }
    ]
  },
  {
    id: "herramientas",
    name: "Herramientas",
    icon: "🔧",
    desc: "Cajón de utilidades",
    items: [
      { path: "/pomodoro", icon: "🍅", name: "Pomodoro" },
      { path: "/calculadora", icon: "🔢", name: "Calculadora" },
      { path: "/contactos", icon: "📇", name: "Contactos" },
      { path: "/servicios", icon: "🔗", name: "Servicios" },
      { path: "/juego", icon: "🎮", name: "Atrapa a Pardo" },
      { path: "/musica", icon: "🎵", name: "Estudio de música" },
      { path: "/asistente", icon: "🤖", name: "Pardo IA" }
    ]
  },
  {
    id: "sistema",
    name: "Sistema",
    icon: "⚙️",
    desc: "Ajustes y datos",
    items: [
      { path: "/proyecto", icon: "📖", name: "El proyecto" },
      { path: "/temas", icon: "🎨", name: "Temas" },
      { path: "/idiomas", icon: "🌍", name: "Idiomas" },
      { path: "/exportar", icon: "📤", name: "Exportar datos" },
      { path: "/notificaciones", icon: "🔔", name: "Notificaciones" },
      { path: "/notificaciones-push", icon: "📲", name: "Push" },
      { path: "/instalar", icon: "⬇️", name: "Instalar app" },
      { path: "/diagnostico", icon: "🧭", name: "Diagnóstico" },
      { path: "/admin", icon: "🛡️", name: "Administración" },
      { path: "/privacidad", icon: "🔒", name: "Privacidad" },
      { path: "/terminos", icon: "📄", name: "Términos" }
    ]
  }
];

const TODAS = CATEGORIAS.flatMap(c => c.items);

/* A qué categoría pertenece una ruta (para abrir sólo esa al entrar) */
function categoriaDeRuta(ruta) {
  const exacta = CATEGORIAS.find(c => c.items.some(i => i.path === ruta));
  if (exacta) return exacta.id;
  const porPrefijo = CATEGORIAS.find(c =>
    c.items.some(i => i.path !== "/" && ruta.startsWith(i.path))
  );
  return porPrefijo ? porPrefijo.id : null;
}

function leerResumen() {
  try {
    const xp = parseInt(localStorage.getItem("pardo_xp") || "0", 10);
    const streak = parseInt(localStorage.getItem("pardo_streak") || "0", 10);
    const calendario = JSON.parse(localStorage.getItem("pardo_calendar") || "{}");
    const tareas = Object.values(calendario).reduce((s, a) => s + (Array.isArray(a) ? a.length : 0), 0);
    const notas = JSON.parse(localStorage.getItem("pardo_notes") || "[]").length;
    return { xp, streak, tareas, notas };
  } catch {
    return { xp: 0, streak: 0, tareas: 0, notas: 0 };
  }
}

function Navigation({ user, logout, darkMode, setDarkMode }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  /* Al entrar, todas las categorías plegadas salvo la de la página actual */
  const [abiertos, setAbiertos] = useState(() => {
    const activa = categoriaDeRuta(location.pathname);
    return activa ? [activa] : [];
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [resumen] = useState(leerResumen);
  const nombre = useNombre();
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const activa = categoriaDeRuta(location.pathname);
    if (activa) setAbiertos(a => (a.includes(activa) ? a : [...a, activa]));
  }, [location.pathname]);

  const toggleCategoria = (id) => {
    setAbiertos(a => (a.includes(id) ? a.filter(x => x !== id) : [...a, id]));
  };

  /* Atajos de teclado (se mantienen igual que antes) */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = document.activeElement?.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      }
      if (e.ctrlKey && !e.shiftKey && !e.altKey) {
        const shortcuts = {
          "1": "/",
          "2": "/calendario",
          "3": "/diario",
          "4": "/habitos",
          "5": "/notas",
          "6": "/deseos",
          "7": "/logros",
          "8": "/frases",
          "9": "/estadisticas",
          "0": "/servicios"
        };
        if (shortcuts[e.key]) {
          e.preventDefault();
          navigate(shortcuts[e.key]);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  /* Buscador */
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setSearchResults([]);
      setShowSearch(false);
      setSelectedIndex(0);
    } else {
      const q = searchTerm.toLowerCase();
      const filtrados = TODAS.filter(s => s.name.toLowerCase().includes(q));
      setSearchResults(filtrados);
      setShowSearch(true);
      setSelectedIndex(0);
    }
  }, [searchTerm]);

  useEffect(() => {
    if (!showSearch) return;
    const handleKeys = (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, searchResults.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const selected = searchResults[selectedIndex];
        if (selected) {
          navigate(selected.path);
          setSearchTerm("");
          setShowSearch(false);
          setMenuOpen(false);
        }
      } else if (e.key === "Escape") {
        setShowSearch(false);
      }
    };
    window.addEventListener("keydown", handleKeys);
    return () => window.removeEventListener("keydown", handleKeys);
  }, [showSearch, searchResults, selectedIndex, navigate]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchInputRef.current && !searchInputRef.current.contains(event.target)) {
        setShowSearch(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("has-drawer", menuOpen);
    return () => document.body.classList.remove("has-drawer");
  }, [menuOpen]);

  const cerrar = () => setMenuOpen(false);

  const alternarModo = () => {
    const nuevo = !darkMode;
    setDarkMode(nuevo);
    localStorage.setItem("pardo_dark", nuevo.toString());
  };

  return (
    <>
      {/* ---------- Barra superior (solo móvil) ---------- */}
      <header className="topbar">
        <button onClick={() => setMenuOpen(true)} className="topbar__burger" aria-label="Abrir menú" aria-expanded={menuOpen}>☰</button>
        <Link to="/" className="topbar__brand">🐕 Pardo</Link>
        <button onClick={alternarModo} className="topbar__chip" aria-label="Cambiar modo claro/oscuro">{darkMode ? "☀️" : "🌙"}</button>
        <span className="topbar__streak" title="Racha de días">🔥 {resumen.streak}</span>
      </header>

      {/* ---------- Fondo del cajón móvil ---------- */}
      <div className={"sidebar-scrim" + (menuOpen ? " is-open" : "")} onClick={cerrar} aria-hidden="true" />

      {/* ---------- Sidebar ---------- */}
      <aside className={"sidebar" + (menuOpen ? " is-open" : "")} aria-label="Navegación principal">
        <div className="sidebar__head">
          <Link to="/" className="sidebar__brand" onClick={cerrar}>
            <span className="sidebar__logo" aria-hidden="true">🐕</span>
            <span className="sidebar__brand-text">
              <strong>Pardo</strong>
              <small>Agenda · Anime Azul</small>
            </span>
          </Link>
          <button onClick={cerrar} className="sidebar__close" aria-label="Cerrar menú">✕</button>
        </div>

        <div ref={searchInputRef} className="sidebar__search">
          <span className="sidebar__search-icon" aria-hidden="true">🔍</span>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Buscar sección… (Ctrl+K)"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="sidebar__input"
            aria-label="Buscar sección"
          />
          {showSearch && searchResults.length > 0 && (
            <div className="sidebar__results" role="listbox">
              {searchResults.map((section, index) => (
                <Link
                  key={section.path}
                  to={section.path}
                  onClick={() => { setSearchTerm(""); setShowSearch(false); cerrar(); }}
                  className={"sidebar__result" + (index === selectedIndex ? " is-active" : "")}
                  role="option"
                  aria-selected={index === selectedIndex}
                >
                  <span aria-hidden="true">{section.icon}</span>
                  {section.name}
                </Link>
              ))}
            </div>
          )}
          {showSearch && searchResults.length === 0 && (
            <div className="sidebar__results">
              <p className="sidebar__noresult">Nada por aquí. Prueba “notas” o “rachas”.</p>
            </div>
          )}
        </div>

        <nav className="sidebar__nav">
          {CATEGORIAS.map(cat => {
            const abierta = abiertos.includes(cat.id);
            const activa = categoriaDeRuta(location.pathname) === cat.id;
            return (
              <section
                key={cat.id}
                className={
                  "sidebar__group" +
                  (abierta ? " sidebar__group--abierta" : "") +
                  (activa ? " sidebar__group--activa" : "")
                }
              >
                <button
                  onClick={() => toggleCategoria(cat.id)}
                  className="sidebar__group-title"
                  aria-expanded={abierta}
                  title={cat.desc}
                >
                  <span className="sidebar__group-icon" aria-hidden="true">{cat.icon}</span>
                  <span className="sidebar__group-name">{cat.name}</span>
                  <span className="sidebar__group-count" aria-hidden="true">{cat.items.length}</span>
                  <span className="sidebar__chevron" aria-hidden="true">{abierta ? "▾" : "▸"}</span>
                </button>
                {abierta && (
                  <ul className="sidebar__items">
                    {cat.items.map(item => (
                      <li key={item.path}>
                        <NavLink
                          to={item.path}
                          end={item.end}
                          onClick={cerrar}
                          className={({ isActive }) => "sidebar__link" + (isActive ? " is-active" : "")}
                        >
                          <span className="sidebar__link-icon" aria-hidden="true">{item.icon}</span>
                          <span>{item.name}</span>
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </nav>

        <div className="sidebar__stats">
          <div className="sidebar__stat"><span aria-hidden="true">⚡</span><strong>{resumen.xp}</strong><small>XP</small></div>
          <div className="sidebar__stat"><span aria-hidden="true">🔥</span><strong>{resumen.streak}</strong><small>Racha</small></div>
          <div className="sidebar__stat"><span aria-hidden="true">✅</span><strong>{resumen.tareas}</strong><small>Tareas</small></div>
        </div>

        <div className="sidebar__foot">
          <button onClick={alternarModo} className="sidebar__theme">
            {darkMode ? "☀️ Modo día" : "🌙 Modo noche"}
          </button>
          <div className="sidebar__user">
            <span className="sidebar__avatar" aria-hidden="true">{nombre ? nombre.trim().charAt(0).toUpperCase() : "👤"}</span>
            <span className="sidebar__username" title={nombre || user?.username}>{nombre || user?.username}</span>
            <Link to="/nombre" className="sidebar__edit" title="Cambiar mi nombre" aria-label="Cambiar mi nombre">✏️</Link>
            <button onClick={logout} className="sidebar__logout">Salir</button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Navigation;
