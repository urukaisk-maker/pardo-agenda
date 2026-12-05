/* Utilidades seguras de notificaciones.
   Evita errores en navegadores/entornos que no implementan la API
   (WebViews, Electron antiguo, SSR, tests). */

export function notificacionesDisponibles() {
    return typeof window !== "undefined" && "Notification" in window;
}

export function permisoNotificaciones() {
    return notificacionesDisponibles() ? Notification.permission : "unsupported";
}

export function pedirPermisoNotificaciones() {
    if (!notificacionesDisponibles()) return Promise.resolve("unsupported");
    try {
        return Notification.requestPermission();
    } catch (e) {
        return Promise.resolve("unsupported");
    }
}

export function mostrarNotificacion(titulo, opciones) {
    if (!notificacionesDisponibles() || Notification.permission !== "granted") return null;
    try {
        return new Notification(titulo, opciones);
    } catch (e) {
        return null;
    }
}
