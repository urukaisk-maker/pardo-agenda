const { contextBridge } = require("electron");

/* La app detecta window.pardoDesktop y entra directamente en modo local
   (sin registro): los datos viven en el almacenamiento del equipo. */
contextBridge.exposeInMainWorld("pardoDesktop", {
    isDesktop: true,
    platform: process.platform,
    versions: {
        electron: process.versions.electron,
        chrome: process.versions.chrome,
        node: process.versions.node
    }
});
