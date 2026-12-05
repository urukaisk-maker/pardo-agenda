# 🖥️ Pardo Agenda de escritorio (Windows · Linux · macOS)

La app se puede instalar como programa normal en los tres sistemas y **no necesita registro**:
al abrirla entra directamente en modo local y los datos se guardan en tu equipo.

Tecnología: **Electron** + el mismo build de React de la web. Un solo código, tres instaladores.

---

## 1. Cómo funciona (y por qué no hace falta registro)

- Al arrancar, Electron levanta un pequeño servidor local en `127.0.0.1` con el build del
  frontend y abre la ventana apuntando ahí. Así funcionan las rutas de React Router sin cambios.
- El `preload` expone `window.pardoDesktop`, y la app lo detecta: **activa el modo invitado
  automáticamente** si no hay sesión. Cero pantallas de login.
- Los datos (tareas, hábitos, diario, XP…) viven en el `localStorage` del navegador interno de
  Electron, es decir, **en tu ordenador**, dentro de la carpeta de datos de la app.
- Puedes hacer copia con **Sistema → Exportar datos** y restaurarla cuando quieras.

---

## 2. Probarlo en tu máquina (Linux/Garuda)

**Lo primero: comprueba que tienes la versión con escritorio.**

```bash
git log --oneline -1     # debe salir 84288c7 o posterior
git pull origin arena/5477f59c-pardo-agenda
ls desktop               # main.js  preload.js  package.json  resources
```

Si `desktop` no existe, estás en un commit antiguo: haz el `git pull`.

Y luego, una sola orden desde la raíz del repo:

```bash
./scripts/desktop-local.sh
```

Hace todo: compila el frontend si falta, instala Electron y abre la ventana.
Si cambias código del frontend: `./scripts/desktop-local.sh build`.

### Abrir ya, sin descargar Electron (tienes `electron39` de pacman)

Si `./scripts/desktop-local.sh info` dice `Sistema: /usr/bin/electron39`, puedes
abrir la app al instante con el Electron del sistema, sin bajar 100 MB:

```bash
./scripts/desktop-local.sh sistema
```

Es el mismo programa (versión 39 en vez de 33) y sirve para usar la app y para
desarrollar; el binario local solo hace falta si vas a empaquetar.

### Si npm bloquea el `postinstall` de Electron

Síntoma exacto:

```
Error: Electron failed to install correctly, please delete node_modules/electron and try installing again
    at getElectronPath (/…/node_modules/electron/index.js:17:11)
```

Significa que npm **no ejecutó** el script de instalación y por eso falta
`node_modules/electron/path.txt`. El paquete está, el binario no.

Arreglo automático (el script ya lo intenta, pero forzado):

```bash
./scripts/desktop-local.sh repair
```

Arreglo a mano, el que siempre funciona porque **no pasa por npm**:

```bash
cd desktop
rm -rf node_modules/electron
npm install electron --ignore-scripts --no-audit --no-fund
node node_modules/electron/install.js    # descarga el binario (~100 MB)
cd ..
./scripts/desktop-local.sh
```

Si tu npm pide autorización explícita (npm nuevo):

```bash
cd desktop
npm install-scripts ls
npm install-scripts approve electron
npm rebuild electron
```

Y si nada de eso va, usa el Electron de Arch (Garuda):

```bash
sudo pacman -S --needed electron
cd ~/pardo-agenda && electron desktop
```

Diagnóstico rápido de dónde está el problema:

```bash
./scripts/desktop-local.sh info
```

La primera vez se descarga Electron (~100 MB).

> Si cambias código del frontend, vuelve a ejecutar `npm run build` antes de `npm start`.
> Para desarrollo con recarga en caliente sigue usando `./scripts/dev-local.sh` (navegador).

---

## 2.b Instalar la AppImage del release (sin compilar nada)

Si solo quieres usar la app, no hace falta clonar y compilar:

```bash
./scripts/instalar-appimage.sh
```

Qué hace:

1. Pregunta a la API de GitHub cuál es el último release (o el que pases con `--version`).
2. Descarga la AppImage de tu arquitectura (`x86_64` o `arm64`).
3. Extrae el icono de dentro de la propia AppImage.
4. La deja en `~/.local/bin/pardo-agenda` con permisos de ejecución.
5. Crea `~/.local/share/applications/pardo-agenda.desktop` para que salga en el menú.
6. Avisa si falta `libfuse2` (en Arch/Garuda: `sudo pacman -S --needed fuse2`).

Opciones: `--run` (abrir al terminar), `--version vX.Y.Z`, `--dir <carpeta>`,
`--url <espejo>`, `--uninstall`.

## 3. Generar los instaladores

```bash
./scripts/desktop-local.sh dist:linux   # AppImage + .deb
./scripts/desktop-local.sh dist:win     # instalador .exe (NSIS)
./scripts/desktop-local.sh dist:mac     # .dmg + .zip (x64 y Apple Silicon)
```

O a mano:

```bash
cd desktop
npm run dist:linux
```

Los archivos salen en `desktop/dist/`.

### ⚠️ Importante por sistema

| Sistema | ¿Se puede generar desde Linux? | Nota |
|---|---|---|
| Linux (AppImage/deb) | ✅ Sí, nativo | Necesita `fakeroot`/`dpkg` para el `.deb` |
| Windows (`.exe`) | ⚠️ Con Wine | Funciona, pero es más frágil |
| macOS (`.dmg`) | ❌ No | Apple exige compilar en macOS |

**La forma fácil:** usa el workflow incluido, que compila en máquinas reales de cada sistema:

```
GitHub → Actions → "Build app de escritorio" → Run workflow
```

Al terminar, descarga los tres instaladores desde los *artifacts* del run. También se ejecuta
solo si empujas un tag `v1.0.0`:

```bash
git tag v1.0.0 && git push origin v1.0.0
```

---

## 4. Instalar en cada sistema

### Windows
1. Descarga `Pardo Agenda Setup 1.0.0.exe`.
2. Ejecútalo. SmartScreen avisará porque el instalador **no está firmado**: pulsa *Más información → Ejecutar de todas formas*.
3. Se crea acceso directo en escritorio y menú inicio.

### macOS
1. Descarga el `.dmg` (elige `arm64` si tu Mac es Apple Silicon, `x64` si es Intel).
2. Abre el DMG y arrastra **Pardo Agenda** a Aplicaciones.
3. Primera vez: clic derecho sobre el icono → **Abrir** (Gatekeeper bloquea apps sin firmar).
   Si sigue bloqueando: `Ajustes → Privacidad y seguridad → Abrir igualmente`.

### Linux (Garuda/Arch, Ubuntu, Fedora…)
```bash
# AppImage (universal, sin instalar)
chmod +x "Pardo Agenda-1.0.0.AppImage"
./"Pardo Agenda-1.0.0.AppImage"

# Debian/Ubuntu
sudo dpkg -i pardo-agenda_1.0.0_amd64.deb
sudo apt -f install

# Arch/Garuda: con el .deb no; usa el AppImage o genera paquete desde AUR/zip
```
Si el AppImage no arranca en Wayland, prueba:
```bash
./"Pardo Agenda-1.0.0.AppImage" --ozone-platform=x11
```

---

## 5. Dónde se guardan tus datos

| Sistema | Ruta |
|---|---|
| Linux | `~/.config/Pardo Agenda/` |
| Windows | `%APPDATA%\Pardo Agenda\` |
| macOS | `~/Library/Application Support/Pardo Agenda/` |

Ahí están el `localStorage`, la caché y las preferencias. **Copia esa carpeta = copia de seguridad.**

---

## 6. Configurar la API (opcional)

El build trae `REACT_APP_API_URL` fijado en tiempo de compilación:

```bash
cd frontend
REACT_APP_API_URL="http://localhost:5000" npm run build
```

- Sin backend, la app funciona igual en local (modo invitado).
- Con backend, la cuenta y la sincronización se activan si el usuario inicia sesión.

En el workflow, el valor se toma de la variable de repositorio `REACT_APP_API_URL`
(Settings → Secrets and variables → Actions → Variables). Si no existe, usa el backend de Render.

---

## 7. Problemas típicos

| Síntoma | Solución |
|---|---|
| `No encuentro frontend/build` | Falta `cd frontend && npm run build` |
| Ventana en blanco | Abre `Ver → Herramientas de desarrollo` y mira la consola |
| `Error: Cannot find module 'electron'` | `cd desktop && npm install` |
| El `.exe` tarda en descargar | Electron + instalador pesan ~90 MB, es normal |
| macOS dice “app dañada” | `xattr -cr "/Applications/Pardo Agenda.app"` |
| Wayland raro | Añade `--ozone-platform=x11` |
| Cambié el frontend y no se ve | `./scripts/desktop-local.sh build` |
| `cd: ../desktop no existe` | Estás en un commit antiguo: `git pull origin arena/5477f59c-pardo-agenda` |
| `Electron failed to install correctly` | `./scripts/desktop-local.sh sistema` (inmediato) o `./scripts/desktop-local.sh repair` |
| Diálogo «Falta el frontend compilado» | `./scripts/desktop-local.sh build` (y mira la ruta que lista el diálogo) |
| Ventana en blanco | `./scripts/desktop-local.sh info`; la terminal imprime `[pardo] sirviendo: …` |
| npm 12 bloquea los install scripts | `cd desktop && npm install electron --ignore-scripts && node node_modules/electron/install.js` |
| Aviso de 77 vulnerabilidades en `npm install` | Vienen de `react-scripts` 5 (dependencias de desarrollo). No afectan al build ni al instalador. |

---

## 8. Estructura

```
desktop/
├── main.js            # ventana + servidor estático local + menús
├── preload.js         # expone window.pardoDesktop (modo sin registro)
├── package.json       # electron-builder: win/mac/linux
└── resources/         # (antes build/, chocaba con el .gitignore)
    ├── icon.png       # 1024×1024 (macOS/Linux)
    └── icon.ico       # Windows
.github/workflows/desktop.yml   # compila los 3 instaladores en la nube
```

---

## 9. ¿Y la PWA?

No se sustituyen: la web sigue siendo instalable desde el navegador (manifest + service worker,
iconos nuevos `icon-512.png`). El escritorio es para quien prefiera un programa de verdad y
cero registros.
