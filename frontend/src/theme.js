/* ============================================================================
   Sistema de temas de Pardo Agenda
   Cada tema redefine SOLO los acentos (azul / cielo / cian). Las superficies
   de cristal y el fondo azul noche se mantienen: son la identidad del rediseño.
   ========================================================================== */

export const TEMAS = [
    { id: "anime", nombre: "Anime Azul", icon: "🌙", azul: "#2f7bff", cielo: "#5fb8ff", cian: "#35e6ff" },
    { id: "morado", nombre: "Morado", icon: "💜", azul: "#6a4bff", cielo: "#8f9bff", cian: "#b39dff" },
    { id: "verde", nombre: "Verde", icon: "💚", azul: "#1fa971", cielo: "#4fd8a3", cian: "#7ff0c8" },
    { id: "azul", nombre: "Azul", icon: "💙", azul: "#1f6fe0", cielo: "#5fb8ff", cian: "#35e6ff" },
    { id: "rojo", nombre: "Rojo", icon: "❤️", azul: "#e5384f", cielo: "#ff7d8f", cian: "#ffa3b1" },
    { id: "naranja", nombre: "Naranja", icon: "🧡", azul: "#ef7d16", cielo: "#ffb05c", cian: "#ffd08a" },
    { id: "rosa", nombre: "Rosa", icon: "💗", azul: "#e8407f", cielo: "#ff8fbb", cian: "#ffb3d4" }
];

export const TEMA_POR_DEFECTO = "anime";

export function obtenerTema(id) {
    return TEMAS.find(t => t.id === id) || TEMAS[0];
}

export function temaGuardado() {
    try {
        return localStorage.getItem("pardo_theme") || TEMA_POR_DEFECTO;
    } catch {
        return TEMA_POR_DEFECTO;
    }
}

export function aplicarTema(id) {
    const tema = obtenerTema(id);
    if (typeof document === "undefined") return tema;
    const root = document.documentElement;
    root.style.setProperty("--pardo-azul", tema.azul);
    root.style.setProperty("--pardo-cielo", tema.cielo);
    root.style.setProperty("--pardo-cian", tema.cian);
    root.setAttribute("data-tema", tema.id);
    return tema;
}

export function guardarTema(id) {
    try {
        localStorage.setItem("pardo_theme", id);
    } catch {
        /* localStorage no disponible */
    }
    return aplicarTema(id);
}

export function initTema() {
    return aplicarTema(temaGuardado());
}
