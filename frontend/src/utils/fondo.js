/* ============================================================================
   Preferencias del fondo animado de anime.
   Vive aquí para poder leerlo/escribirlo desde varios componentes sin
   arrastrar React.
   ========================================================================== */

const CLAVE = "pardo_fondo_animado";
const EVENTO = "pardo-fondo";

export function fondoAnimadoActivo() {
    try {
        const valor = localStorage.getItem(CLAVE);
        if (valor === null) {
            // Por defecto activo, salvo que el sistema pida menos movimiento.
            if (typeof window !== "undefined" && window.matchMedia) {
                return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            }
            return true;
        }
        return valor === "1";
    } catch (e) {
        return true;
    }
}

export function guardarFondoAnimado(activo) {
    try {
        localStorage.setItem(CLAVE, activo ? "1" : "0");
    } catch (e) {
        /* modo privado o sin almacenamiento: se ignora */
    }
    try {
        window.dispatchEvent(new Event(EVENTO));
    } catch (e) {
        /* entorno sin window */
    }
}

export function onFondoAnimadoCambia(callback) {
    if (typeof window === "undefined") return () => {};
    window.addEventListener(EVENTO, callback);
    return () => window.removeEventListener(EVENTO, callback);
}

export const EVENTO_FONDO = EVENTO;
