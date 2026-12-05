# 🐕 Pardo Agenda · Anime Azul

Agenda personal con mascota, sin registro obligatorio y con todos tus datos en tu equipo.
Estética anime en azul noche, con fondo animado de pétalos, estrellas y aurora.

> Hecha por Manuel Casimiro Carrasco · Reus, Tarragona.

---

## ✨ Qué la hace distinta

- **No hay registro.** Al abrir, la app te pide tu nombre y entra en modo local. Nada de correos, contraseñas ni cuentas en la nube. Tu nombre aparece en el saludo, en el menú y en el título de la ventana.
- **Todo se guarda en tu equipo** (`localStorage` + `IndexedDB`). Funciona sin conexión.
- **Fondo animado de anime** en 8 capas CSS, con interruptor propio en Temas y respeto por `prefers-reduced-motion`.
- **Sidebar de 7 categorías / 38 secciones**, plegado, con luces de neón y buscador (`Ctrl+K`).
- **App de escritorio** para Windows, Linux y macOS (Electron), además de PWA instalable.

---

## 🧩 Secciones

| Categoría | Incluye |
|---|---|
| 🏠 **Panel** | Hoy (saludo + resumen del día), Dashboard, Rachas, Mi progreso |
| 📋 **Organización** | Calendario, Hábitos, Recordatorios, Compras, **Cocina**, **Proyectos** |
| 🌙 **Personal** | Diario, Notas, Deseos, Frases, **Viajes y deseos** |
| ✂️ **Salón** | **Peluquería Pro** (fichas, mezcla, INCI, temporizadores), **Caja y stock** (CSV, alertas), **Lookbook** |
| 🏆 **Progreso** | Logros, Estadísticas |
| 🔧 **Herramientas** | Pomodoro, Calculadora, Contactos, Servicios, Atrapa a Pardo, **Estudio de música**, **Pardo IA** |
| ⚙️ **Sistema** | El proyecto, Temas, Idiomas, Exportar, Notificaciones, Push, Instalar app, Diagnóstico, Administración, Privacidad, Términos |

**Pardo IA** responde sobre colorimetría, capilar, INCI, cocina, organización, caja, viajes y visagismo **sin claves de API y sin enviar nada a internet**.

---

## 🛠️ Tecnologías

- **Frontend:** React, React Router, CSS propio (sin Tailwind), Service Worker + PWA.
- **Escritorio:** Electron + `electron-builder` (NSIS, DMG, AppImage, DEB).
- **Backend opcional:** Node.js + Express + PostgreSQL + Redis (Docker Compose), solo para quien quiera cuenta en la nube.
- **Datos locales:** `localStorage` para la app, `IndexedDB` para los audios.

---

## 🚀 Uso rápido

### Navegador

```bash
git clone https://github.com/urukaisk-maker/pardo-agenda.git
cd pardo-agenda
./scripts/dev-local.sh        # http://localhost:3000
```

### App de escritorio

```bash
./scripts/desktop-local.sh         # compila el frontend, instala Electron y abre
./scripts/desktop-local.sh dist:linux   # AppImage + .deb
```

### Instalar la última versión en Linux (sin root)

```bash
./scripts/instalar-appimage.sh          # descarga el último release, icono y lanzador
./scripts/instalar-appimage.sh --run    # además la abre
./scripts/instalar-appimage.sh --uninstall
```

Deja la app en `~/.local/bin/pardo-agenda` y aparece en el menú como **Pardo Agenda**.
También admite `--version vX.Y.Z`, `--dir <carpeta>` y `--url <espejo>`.

Guía completa: **[docs/ESCRITORIO.md](docs/ESCRITORIO.md)**

### Stack completo con Docker

```bash
docker compose up -d --build
```

Instalación local paso a paso (Garuda/Arch y otras distros): **[docs/INSTALACION-LOCAL.md](docs/INSTALACION-LOCAL.md)**

---

## ⌨️ Atajos

| Atajo | Acción |
|---|---|
| `Ctrl+K` o `/` | Buscar sección |
| `Ctrl+1…0` | Hoy, Calendario, Diario, Hábitos, Notas, Deseos, Logros, Frases, Estadísticas, Servicios |

---

## 🔒 Privacidad

Sin registro no hay perfil que vender. Los datos viven en tu navegador o en la carpeta de la app:
`~/.config/Pardo Agenda` (Linux) · `%APPDATA%\Pardo Agenda` (Windows) · `~/Library/Application Support/Pardo Agenda` (macOS).
Puedes exportarlos en **Exportar datos** y borrarlos en cualquier momento.

---

## 🎨 Diseño

- Estudio técnico y plan por fases: **[docs/ESTUDIO-REMODELACION.md](docs/ESTUDIO-REMODELACION.md)**
- Tema: `frontend/src/styles/theme-anime.css` · Colores: `frontend/src/theme.js`
- Ilustraciones: `frontend/src/assets/` · originales en `docs/imagenes/fuente/`

Paleta: noche `#04070f` · azul `#2f7bff` · cielo `#5fb8ff` · cian `#35e6ff` · sakura `#ff7ab8` · hielo `#eaf6ff`.

---

## 🌐 Enlaces

- Repositorio: https://github.com/urukaisk-maker/pardo-agenda
- Guía de escritorio: [docs/ESCRITORIO.md](docs/ESCRITORIO.md)
- Instalación local: [docs/INSTALACION-LOCAL.md](docs/INSTALACION-LOCAL.md)
