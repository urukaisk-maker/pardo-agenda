import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

const categories = [
  {
    name: "Organización",
    icon: "📋",
    items: [
      { path: "/calendario", icon: "📅", name: "Calendario" },
      { path: "/habitos", icon: "✅", name: "Hábitos" },
      { path: "/notas", icon: "📝", name: "Notas" },
      { path: "/deseos", icon: "⭐", name: "Deseos" },
      { path: "/recordatorios", icon: "⏰", name: "Recordatorios" }
    ]
  },
  {
    name: "Personal",
    icon: "👤",
    items: [
      { path: "/diario", icon: "📔", name: "Diario" },
      { path: "/logros", icon: "🏆", name: "Logros" },
      { path: "/frases", icon: "💬", name: "Frases" },
      { path: "/idiomas", icon: "🌍", name: "Idiomas" }
    ]
  },
  {
    name: "Herramientas",
    icon: "🔧",
    items: [
      { path: "/servicios", icon: "🔗", name: "Servicios" },
      { path: "/calculadora", icon: "🔢", name: "Calculadora" },
      { path: "/pomodoro", icon: "🍅", name: "Pomodoro" },
      { path: "/compras", icon: "🛒", name: "Compras" },
      { path: "/contactos", icon: "📇", name: "Contactos" }
    ]
  },
  {
    name: "Datos",
    icon: "📊",
    items: [
      { path: "/estadisticas", icon: "📈", name: "Estadísticas" },
      { path: "/exportar", icon: "📤", name: "Exportar" },
      { path: "/notificaciones-push", icon: "🔔", name: "Push" },
      { path: "/progreso", icon: "📸", name: "Progreso" },
      { path: "/admin", icon: "🛡️", name: "Admin" },
      { path: "/juego", icon: "🎮", name: "Juego" }
    ]
  }
];

function Navigation({ user, logout }) {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  const allSections = [
    { path: "/", name: "Inicio", icon: "🏠" },
    { path: "/calendario", name: "Calendario", icon: "📅" },
    { path: "/diario", name: "Diario", icon: "📔" },
    { path: "/habitos", name: "Hábitos", icon: "✅" },
    { path: "/notas", name: "Notas", icon: "📝" },
    { path: "/deseos", name: "Deseos", icon: "⭐" },
    { path: "/logros", name: "Logros", icon: "🏆" },
    { path: "/frases", name: "Frases", icon: "💬" },
    { path: "/estadisticas", name: "Estadísticas", icon: "📊" },
    { path: "/servicios", name: "Servicios", icon: "🔧" },
    { path: "/exportar", name: "Exportar", icon: "📤" },
    { path: "/notificaciones", name: "Alertas", icon: "🔔" },
    { path: "/notificaciones-push", name: "Push", icon: "🔔" },
    { path: "/progreso", name: "Progreso", icon: "📸" },
    { path: "/admin", name: "Admin", icon: "🛡️" },
    { path: "/temas", name: "Temas", icon: "🎨" },
    { path: "/asistente", name: "Asistente IA", icon: "🤖" },
    { path: "/idiomas", name: "Idiomas", icon: "🌍" },
    { path: "/pomodoro", name: "Pomodoro", icon: "🍅" },
    { path: "/compras", name: "Compras", icon: "🛒" },
    { path: "/contactos", name: "Contactos", icon: "📇" },
    { path: "/calculadora", name: "Calculadora", icon: "🔢" },
    { path: "/juego", name: "Juego", icon: "🎮" },
    { path: "/recordatorios", name: "Recordatorios", icon: "⏰" },
    { path: "/diagnostico", name: "Diagnóstico", icon: "🧭" }
  ];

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

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setSearchResults([]);
      setShowSearch(false);
      setSelectedIndex(0);
    } else {
      const filtered = allSections.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setSearchResults(filtered);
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

  return (
    <nav className="nav">
      <div className="nav__inner">
        <Link to="/" className="nav__brand">🐕 Pardo</Link>

        <div ref={searchInputRef} className="nav__search">
          <input
            ref={searchInputRef}
            type="text"
            placeholder="🔍 Buscar... (Ctrl+K)"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="nav__input"
            aria-label="Buscar sección"
          />
          {showSearch && searchResults.length > 0 && (
            <div className="nav__results" role="listbox">
              {searchResults.map((section, index) => (
                <Link
                  key={section.path}
                  to={section.path}
                  onClick={() => { setSearchTerm(""); setShowSearch(false); setMenuOpen(false); }}
                  className={"nav__result" + (index === selectedIndex ? " is-active" : "")}
                  role="option"
                  aria-selected={index === selectedIndex}
                >
                  <span aria-hidden="true">{section.icon}</span>
                  {section.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {!isMobile && (
          <div className="nav__cats">
            {categories.map(cat => (
              <div key={cat.name} className="nav__cat-wrap">
                <button
                  onClick={() => setOpenCategory(openCategory === cat.name ? null : cat.name)}
                  className="nav__cat"
                  aria-expanded={openCategory === cat.name}
                >
                  {cat.icon} {cat.name} ▾
                </button>
                {openCategory === cat.name && (
                  <div className="nav__dropdown">
                    {cat.items.map(item => (
                      <Link key={item.path} to={item.path} onClick={() => setOpenCategory(null)} className="nav__dropdown-link">
                        {item.icon} {item.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="nav__actions">
          {isMobile ? (
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="nav__burger"
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          ) : (
            <span className="nav__user">👤 {user?.username}</span>
          )}
          {!isMobile && <button onClick={logout} className="nav__logout">Salir</button>}
        </div>
      </div>

      {isMobile && menuOpen && (
        <div className="nav__mobile">
          <Link to="/" onClick={() => setMenuOpen(false)} className="nav__mobile-home">🏠 Inicio</Link>
          {categories.map(cat => (
            <div key={cat.name}>
              <button
                onClick={() => setOpenCategory(openCategory === cat.name ? null : cat.name)}
                className="nav__mobile-cat"
                aria-expanded={openCategory === cat.name}
              >
                <span>{cat.icon} {cat.name}</span>
                <span aria-hidden="true">{openCategory === cat.name ? "▴" : "▾"}</span>
              </button>
              {openCategory === cat.name && (
                <div className="nav__mobile-sub">
                  {cat.items.map(item => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => { setMenuOpen(false); setOpenCategory(null); }}
                      className="nav__mobile-link"
                    >
                      {item.icon} {item.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div className="nav__mobile-footer">
            <span>👤 {user?.username}</span>
            <button onClick={logout} className="nav__logout">Salir</button>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navigation;
