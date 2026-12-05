/* ============================================================================
   Pardo Agenda · escritorio (Electron)
   Sirve el build del frontend desde 127.0.0.1 en un puerto libre y abre la
   ventana. Así React Router (BrowserRouter) y las rutas de la SPA funcionan
   igual que en la web, sin tocar el código de la app.
   ========================================================================== */
const { app, BrowserWindow, Menu, shell, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const http = require("http");

const MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".map": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8"
};

let ventana = null;
let servidor = null;

function candidatosFrontend() {
    let empaquetado = null;
    let desarrollo = null;
    try {
        if (process.resourcesPath) empaquetado = path.join(process.resourcesPath, "app-build");
    } catch (e) { empaquetado = null; }
    try {
        desarrollo = path.join(__dirname, "..", "frontend", "build");
    } catch (e) { desarrollo = null; }
    // Se prueban los dos: con algunos Electron del sistema (pacman) isPackaged
    // puede devolver true aunque estemos ejecutando el repo en desarrollo.
    const orden = app.isPackaged ? [empaquetado, desarrollo] : [desarrollo, empaquetado];
    return orden.filter(Boolean);
}

function carpetaFrontend() {
    for (const candidato of candidatosFrontend()) {
        try {
            if (fs.existsSync(path.join(candidato, "index.html"))) return candidato;
        } catch (e) { /* candidato inaccesible: siguiente */ }
    }
    return null;
}

function crearServidorEstatico(raiz) {
    return new Promise((resolve, reject) => {
        const server = http.createServer((req, res) => {
            let ruta = "/";
            try {
                ruta = decodeURIComponent((req.url || "/").split("?")[0]);
            } catch (e) {
                ruta = "/";
            }

            let archivo = path.join(raiz, ruta);
            if (!archivo.startsWith(raiz)) {
                res.writeHead(403, { "Content-Type": "text/plain" });
                res.end("403");
                return;
            }

            let existe = false;
            try {
                existe = fs.existsSync(archivo) && fs.statSync(archivo).isFile();
            } catch (e) {
                existe = false;
            }

            // Fallback de SPA: cualquier ruta desconocida devuelve index.html
            if (!existe) {
                archivo = path.join(raiz, "index.html");
            }

            fs.readFile(archivo, (err, datos) => {
                if (err) {
                    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
                    res.end("No se pudo cargar la aplicación.");
                    return;
                }
                res.writeHead(200, {
                    "Content-Type": MIME[path.extname(archivo).toLowerCase()] || "application/octet-stream",
                    "Cache-Control": "no-cache"
                });
                res.end(datos);
            });
        });

        server.on("error", reject);
        server.listen(0, "127.0.0.1", () => resolve(server));
    });
}

async function crearVentana() {
    const raiz = carpetaFrontend();
    if (!raiz) {
        dialog.showErrorBox(
            "Falta el frontend compilado",
            "No encuentro la aplicación compilada.\n\nHe buscado en:\n  " +
            candidatosFrontend().join("\n  ") +
            "\n\nDesde la raíz del repositorio ejecuta:\n  ./scripts/desktop-local.sh build"
        );
        app.quit();
        return;
    }

    console.log("[pardo] sirviendo:", raiz);
    servidor = await crearServidorEstatico(raiz);
    const { port } = servidor.address();
    console.log("[pardo] http://127.0.0.1:" + port + "/");

    ventana = new BrowserWindow({
        width: 1380,
        height: 900,
        minWidth: 380,
        minHeight: 560,
        backgroundColor: "#04070f",
        title: "Pardo Agenda",
        show: false,
        autoHideMenuBar: true,
        icon: path.join(__dirname, "resources", "icon.png"),
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            spellcheck: false
        }
    });

    ventana.once("ready-to-show", () => ventana.show());
    ventana.loadURL(`http://127.0.0.1:${port}/`);

    ventana.webContents.on("did-fail-load", (_e, codigo, descripcion, url) => {
        dialog.showErrorBox(
            "No se pudo cargar la aplicación",
            `${descripcion} (código ${codigo})\n${url}`
        );
    });

    // Enlaces externos → navegador del sistema
    ventana.webContents.setWindowOpenHandler(({ url }) => {
        if (/^https?:\/\//i.test(url)) shell.openExternal(url);
        return { action: "deny" };
    });
    ventana.webContents.on("will-navigate", (evento, url) => {
        const local = url.startsWith(`http://127.0.0.1:${port}`);
        if (!local && /^https?:\/\//i.test(url)) {
            evento.preventDefault();
            shell.openExternal(url);
        }
    });

    ventana.on("closed", () => {
        ventana = null;
    });
}

function crearMenu() {
    const esMac = process.platform === "darwin";
    const plantilla = [
        ...(esMac
            ? [{
                label: app.name,
                submenu: [
                    { role: "about", label: "Acerca de Pardo Agenda" },
                    { type: "separator" },
                    { role: "hide", label: "Ocultar" },
                    { role: "hideOthers", label: "Ocultar otros" },
                    { role: "unhide", label: "Mostrar todo" },
                    { type: "separator" },
                    { role: "quit", label: "Salir de Pardo Agenda" }
                ]
            }]
            : []),
        {
            label: "Archivo",
            submenu: [
                { role: "reload", label: "Recargar" },
                { role: "forceReload", label: "Forzar recarga" },
                { type: "separator" },
                { role: "togglefullscreen", label: "Pantalla completa" },
                ...(esMac ? [] : [{ type: "separator" }, { role: "quit", label: "Salir" }])
            ]
        },
        {
            label: "Editar",
            submenu: [
                { role: "undo", label: "Deshacer" },
                { role: "redo", label: "Rehacer" },
                { type: "separator" },
                { role: "cut", label: "Cortar" },
                { role: "copy", label: "Copiar" },
                { role: "paste", label: "Pegar" },
                { role: "selectAll", label: "Seleccionar todo" }
            ]
        },
        {
            label: "Ver",
            submenu: [
                { role: "resetZoom", label: "Zoom normal" },
                { role: "zoomIn", label: "Acercar" },
                { role: "zoomOut", label: "Alejar" },
                { type: "separator" },
                { role: "toggleDevTools", label: "Herramientas de desarrollo" }
            ]
        },
        {
            label: "Ayuda",
            submenu: [
                {
                    label: "Guía de escritorio",
                    click: () => shell.openExternal("https://github.com/urukaisk-maker/pardo-agenda/blob/main/docs/ESCRITORIO.md")
                },
                {
                    label: "Versión",
                    click: () => dialog.showMessageBox({
                        type: "info",
                        title: "Pardo Agenda",
                        message: "Pardo Agenda " + app.getVersion(),
                        detail: "Agenda personal con mascota · Anime Azul\nSin registro: tus datos se quedan en tu equipo.\n\n© 2026 Manuel Casimiro Carrasco"
                    })
                }
            ]
        }
    ];

    Menu.setApplicationMenu(Menu.buildFromTemplate(plantilla));
}

app.whenReady().then(() => {
    crearMenu();
    crearVentana();

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) crearVentana();
    });
});

app.on("window-all-closed", () => {
    if (servidor) servidor.close();
    if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
    if (servidor) servidor.close();
});
