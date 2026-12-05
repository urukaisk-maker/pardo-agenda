import React from "react";

/* ============================================================================
   El nombre de quien usa la agenda. Es obligatorio: sin él no se entra.
   ========================================================================== */

const CLAVE = "pardo_nombre";
const EVENTO = "pardo-nombre";

export function leerNombre() {
    try {
        return (localStorage.getItem(CLAVE) || "").trim();
    } catch (e) {
        return "";
    }
}

export function guardarNombre(nombre) {
    const limpio = String(nombre || "").trim().slice(0, 28);
    try {
        localStorage.setItem(CLAVE, limpio);
    } catch (e) {
        /* sin almacenamiento */
    }
    try {
        window.dispatchEvent(new Event(EVENTO));
    } catch (e) {
        /* entorno sin window */
    }
    return limpio;
}

export function borrarNombre() {
    try {
        localStorage.removeItem(CLAVE);
    } catch (e) { /* nada */ }
    try {
        window.dispatchEvent(new Event(EVENTO));
    } catch (e) { /* nada */ }
}

export function onNombreCambia(callback) {
    if (typeof window === "undefined") return () => {};
    window.addEventListener(EVENTO, callback);
    return () => window.removeEventListener(EVENTO, callback);
}

export function useNombre() {
    const [nombre, setNombre] = React.useState(leerNombre);
    React.useEffect(() => onNombreCambia(() => setNombre(leerNombre())), []);
    return nombre;
}

/* Validación compartida por la pantalla de bienvenida */
export function validarNombre(valor) {
    const limpio = String(valor || "").trim();
    if (limpio.length === 0) return "Escribe tu nombre para entrar.";
    if (limpio.length < 2) return "Necesita al menos 2 letras.";
    if (limpio.length > 28) return "Como mucho 28 letras.";
    if (!/[a-záéíóúüñçA-ZÁÉÍÓÚÜÑÇ]/.test(limpio)) return "El nombre tiene que llevar letras.";
    return "";
}
