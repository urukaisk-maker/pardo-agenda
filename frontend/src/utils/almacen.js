import React from "react";

/* ============================================================================
   Almacén local de Pardo: todo lo nuevo funciona sin cuenta y sin servidor.
   ========================================================================== */

export function leer(clave, porDefecto) {
    try {
        const bruto = localStorage.getItem(clave);
        if (bruto === null) return porDefecto;
        return JSON.parse(bruto);
    } catch (e) {
        return porDefecto;
    }
}

export function guardar(clave, valor) {
    try {
        localStorage.setItem(clave, JSON.stringify(valor));
    } catch (e) {
        /* sin espacio o modo privado */
    }
}

export function useAlmacen(clave, inicial) {
    const [valor, setValor] = React.useState(() => leer(clave, inicial));
    React.useEffect(() => {
        guardar(clave, valor);
    }, [clave, valor]);
    return [valor, setValor];
}

export function nuevoId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function hoyISO() {
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + mes + "-" + dia;
}

export function euros(n) {
    const valor = Number(n) || 0;
    return valor.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
}

/* Descarga un CSV sin dependencias externas */
export function descargarCSV(nombre, filas) {
    const escapar = (v) => '"' + String(v === undefined || v === null ? "" : v).replace(/"/g, '""') + '"';
    const texto = filas.map((f) => f.map(escapar).join(";")).join("\r\n");
    try {
        const blob = new Blob(["\uFEFF" + texto], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = nombre;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
        /* sin Blob */
    }
}

/* ------------------------------------------------------------------ IndexedDB
   Para los audios del estudio de música (los blobs no caben en localStorage).
   -------------------------------------------------------------------------- */
const BD = "pardo-estudio";
const ALMACEN = "audios";

function abrirBD() {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === "undefined") {
            reject(new Error("IndexedDB no disponible"));
            return;
        }
        const peticion = indexedDB.open(BD, 1);
        peticion.onupgradeneeded = () => {
            const db = peticion.result;
            if (!db.objectStoreNames.contains(ALMACEN)) db.createObjectStore(ALMACEN);
        };
        peticion.onsuccess = () => resolve(peticion.result);
        peticion.onerror = () => reject(peticion.error);
    });
}

export async function guardarAudio(id, blob) {
    const db = await abrirBD();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(ALMACEN, "readwrite");
        tx.objectStore(ALMACEN).put(blob, id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
    });
}

export async function obtenerAudio(id) {
    const db = await abrirBD();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(ALMACEN, "readonly");
        const peticion = tx.objectStore(ALMACEN).get(id);
        peticion.onsuccess = () => resolve(peticion.result || null);
        peticion.onerror = () => reject(peticion.error);
    });
}

export async function borrarAudio(id) {
    const db = await abrirBD();
    return new Promise((resolve) => {
        const tx = db.transaction(ALMACEN, "readwrite");
        tx.objectStore(ALMACEN).delete(id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
    });
}
