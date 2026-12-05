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

Desde la raíz del repositorio:

```bash
# 1. Compilar el frontend (Electron sirve ese build)
cd frontend
npm install
npm run build

# 2. Arrancar la app de escritorio
cd ../desktop
npm install
npm start
```

La primera vez `npm install` de `desktop` descarga Electron (~100 MB).

> Si cambias código del frontend, vuelve a ejecutar `npm run build` antes de `npm start`.
> Para desarrollo con recarga en caliente sigue usando `./scripts/dev-local.sh` (navegador).

---

## 3. Generar los instaladores

```bash
cd desktop

npm run dist:linux   # AppImage + .deb
npm run dist:win     # instalador .exe (NSIS)
npm run dist:mac     # .dmg + .zip (x64 y Apple Silicon)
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
| Cambié el frontend y no se ve | Vuelve a compilar: `npm run build` en `frontend` |

---

## 8. Estructura

```
desktop/
├── main.js            # ventana + servidor estático local + menús
├── preload.js         # expone window.pardoDesktop (modo sin registro)
├── package.json       # electron-builder: win/mac/linux
└── build/
    ├── icon.png       # 1024×1024 (macOS/Linux)
    └── icon.ico       # Windows
.github/workflows/desktop.yml   # compila los 3 instaladores en la nube
```

---

## 9. ¿Y la PWA?

No se sustituyen: la web sigue siendo instalable desde el navegador (manifest + service worker,
iconos nuevos `icon-512.png`). El escritorio es para quien prefiera un programa de verdad y
cero registros.
