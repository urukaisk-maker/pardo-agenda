# 🐕 Pardo Agenda — Estudio previo a la remodelación (estilo Anime Azul)

> Documento de análisis. **No se ha modificado ni una línea de código de la aplicación.**
> Rama de trabajo: `arena/5477f59c-pardo-agenda` (base `d80e420`).
> Fecha: 2026-12-05

---

## 1. Resumen ejecutivo

El proyecto es una PWA de agenda personal con mascota ("Pardo"), React 18 + Express + PostgreSQL.
La funcionalidad está **muy avanzada y el esqueleto es sólido**, pero la capa visual está
construida con **estilos en línea repartidos por todos los componentes** y no existe un sistema
de diseño: hay 137 objetos `style={{...}}` solo en `App.jsx`, y los dos ficheros CSS del proyecto
**no se importan en ningún sitio**, así que hoy no pintan nada.

Traducción práctica: se puede hacer una remodelación anime/azul **muy profunda y muy vistosa**
sin tocar la lógica, siempre que la hagamos en fases y sustituyendo estilos en línea por clases,
no reescribiendo componentes a lo loco.

Riesgo global de la operación: **medio-bajo**, si se respeta el orden por fases propuesto en §8.
El mayor peligro no es "romper el código", es **romper la estética por la mitad** (algunas pantallas
nuevas y otras con el morado viejo), y eso se evita yendo por bloques y cerrando cada bloque con build.

---

## 2. Inventario técnico

| Capa | Tecnología | Estado |
|---|---|---|
| Frontend | React 18, react-router-dom 6, react-scripts 5 (CRA) | Funcional, sin tests |
| Estilos | 2 CSS globales + estilos en línea en JSX | CSS **sin importar** (código muerto) |
| Backend | Node + Express 4, JWT, bcryptjs, pg, helmet | Monolito en `server.js` |
| Base de datos | PostgreSQL 16 (`pgcrypto`) | Tablas creadas en arranque (`initDB`) |
| Infra | Docker Compose (front, back, postgres, redis, adminer), Netlify, Render | Config duplicada y con restos de desarrollo |
| PWA | Service Worker + manifest + Web Push | Activa, caché `pardo-agenda-v3` |

Tamaño: ~4.600 líneas de JSX/JS propias, 45 componentes, 27 entradas de menú, ~25 claves de
`localStorage` con prefijo `pardo_`.

### Mapa de navegación (rutas reales montadas en `App.jsx`)
`/` · `/calendario` · `/diario` · `/habitos` · `/notas` · `/deseos` · `/logros` · `/frases` ·
`/estadisticas` · `/servicios` · `/exportar` · `/diagnostico` · `/admin` · `/progreso` ·
`/notificaciones-push` · `/notificaciones` · `/juego` · `/recordatorios` · `/idiomas` ·
`/pomodoro` · `/compras` · `/contactos` · `/privacidad` · `/cookies` · `/terminos` · `/temas` ·
`/asistente` · `/recuperar` · `/dashboard` · `/rachas` · `/calculadora` · `/login` · `/registro` ·
`/invitado`

---

## 3. Arquitectura real (y por qué importa para el rediseño)

Hay **dos mundos de componentes en paralelo**:

1. **Mundo A — `App.jsx` (752 líneas).** Contiene ~20 componentes definidos dentro del mismo
   fichero (Home, Diario, Habitos, Deseos, Frases, Logros, Estadisticas, Pomodoro, Compras…).
   Son los que **se ven de verdad** porque las rutas apuntan a ellos.
2. **Mundo B — `frontend/src/components/` (45 ficheros).** Solo una parte está enrutada
   (Navigation, Notas, Calendario, Rachas, DashboardAvanzado, LogrosAvanzados, Temas, Asistente,
   AdminPanel, Diagnostico, ProgressCard, ActivityHeatmap, OfflineBanner, CookieBanner,
   Privacidad, Terminos, PushManager, RecuperarPassword, ErrorBoundary…). El resto son
   **huérfanos** o **duplicados** del Mundo A.

Duplicados claros: `Diario` (App.jsx vs `components/Diario.jsx`), `Habitos`, `Deseos`,
`Estadisticas`, `Logros` vs `LogrosAvanzados`, `Footer`, `InstallPWA`, `DarkModeToggle`.

Consecuencia: **el rediseño debe aplicarse a los dos mundos**, y antes de estilizar conviene
decidir qué componente es el "canónico" en cada pantalla (ver §9, decisión D1).

---

## 4. Hallazgos que afectan al rediseño (no son bugs, son bloqueos)

| # | Hallazgo | Impacto visual | Acción propuesta |
|---|---|---|---|
| A1 | `main.css` y `animations.css` **no se importan** en `index.js` | Ningún estilo global se aplica; todo depende del inline | Importarlos en Fase 1 (aditivo, sin riesgo) |
| A2 | 137 objetos `style={{}}` solo en `App.jsx`; ~300 en total | Un `className` **nunca gana** a un estilo en línea | Convertir por pantallas: inline → clases |
| A3 | `Temas.jsx` guarda `pardo_theme` pero **nadie lo lee** | "6 temas" no funciona hoy | Conectar tokens CSS a `pardo_theme` (bonus) |
| A4 | `darkMode` no se pasa a Habitos, Deseos, Diario, Notas, Calculadora… | Tarjetas blancas sobre fondo oscuro | Tokens de color semánticos (surface/text) |
| A5 | Colores hardcodeados: `#667eea`, `#764ba2`, `#ff6b00` en ~80 sitios | Cambiar la paleta a mano sería un infierno | Tokens `--pardo-*` + reemplazo guiado |
| A6 | `CACHE_NAME = "pardo-agenda-v3"` | Con assets nuevos, usuarios ven CSS viejo | Subir a `v4` al cerrar la Fase 1 |
| A7 | `manifest.json` y `theme-color` en morado `#667eea` | Barra del móvil y splash en morado | Actualizar a azul noche |
| A8 | Fondo del `body` con degradado morado fijo | Choca con el nuevo look | Sustituir por degradado anime azul + capas |

---

## 5. Hallazgos funcionales / técnicos (independientes del estilo)

Los dejo documentados porque los he visto al leer el código, **no los he tocado**:

1. **Backend partido en dos.** `backend/src/app.js` está **vacío (0 bytes)** y `server.js` nunca
   hace `app.use("/api/...", require("./routes/..."))`. Es decir: **todo `backend/src/routes/*`
   (11 ficheros) es código muerto**; la API real vive dentro de `server.js`. Los "modelos" y
   middlewares también están vacíos.
2. **`nodemailer` no está en `backend/package.json`** pero `email.routes.js` lo requiere → si algún
   día se monta ese router, el proceso cae al arrancar.
3. **Bug de precedencia en `AdminPanel.jsx`:**
   `process.env.REACT_APP_API_URL || "https://…" + "/api/admin/users"` → el path se concatena
   **solo al fallback**; con `REACT_APP_API_URL` definida las llamadas van a la raíz.
4. **`eval()` en la Calculadora** (`App.jsx`). Funciona, pero es ejecución de código arbitrario.
5. **Secretos en el repo:** `JWT_SECRET=pardo_secret_key_2024` en `render.yaml` y `.env.example`,
   y contraseña de Postgres en `docker-compose.yml`. Además `server.js` tiene **fallback de secreto**.
6. **CORS `origin: "*"`** y `res.status(500).json({ error: err.message })` (filtra errores SQL).
7. **Admin protegido solo en cliente por email** (`admin@pardo.com`); el backend sí tiene `isAdmin`,
   pero conviene revisarlo.
8. **`docker-compose.yml` monta `./frontend:/app`** sobre la imagen de producción y el frontend
   está compilado (`nginx`): el volumen tapa el build. Es un resto de desarrollo.
9. **`frontend/Dockerfile` + CRA** construyen con `REACT_APP_API_URL` en tiempo de build: hay que
   pasarlo como `ARG` o el build sale apuntando a Render.
10. **`render` (155 KB) en la raíz del repo**: parece un binario/CLI descargado. No debería estar
    versionado.
11. **`database/migrations/001_initial.sql` vacío**; el esquema real está en `initDB()` y en
    `database/init.sql` (revisar que no diverjan).
12. **Sin tests, sin ESLint, sin CI.** Ver §7 para el sustituto mínimo.
13. `AuthProvider` llama `setLoading(false)` **dos veces** en el flujo invitado (inofensivo).
14. `useLocalStorage` + `useSyncStorage` conviven: como las rutas usan el Mundo A, la sincronización
    con API de `Calendario/Notas/Habitos/Diario` (Mundo B) **no se está usando** en la mayoría de
    pantallas. Es una decisión de producto, no lo toco.

---

## 6. Dirección de arte: "Anime Azul" (Pardo Nightfall)

Concepto: **noche urbana azul + luz de luna + pétalos de sakura + neón cian**. Pardo (la mascota)
vive en una azotea sobre una ciudad japonesa futurista; el cielo es el lienzo, los datos flotan como
hologramas. Nada de morado: azul profundo con acentos cian y un toque mínimo de rosa sakura.

### Paleta (tokens)

| Token | Hex | Uso |
|---|---|---|
| `--pardo-noche` | `#04070f` | Fondo base |
| `--pardo-abismo` | `#0a1024` | Fondo de sección |
| `--pardo-profundo` | `#101f4d` | Superficies elevadas |
| `--pardo-azul` | `#2f7bff` | Primario / CTA |
| `--pardo-cielo` | `#5fb8ff` | Secundario / enlaces |
| `--pardo-cian` | `#35e6ff` | Neón, focos, bordes activos |
| `--pardo-violeta` | `#7b5cff` | Sombra ambiental (con moderación) |
| `--pardo-sakura` | `#ff7ab8` | Acento puntual (rachas, logros) |
| `--pardo-hielo` | `#eaf6ff` | Texto principal |
| `--pardo-niebla` | `#9fb6d6` | Texto secundario |

Degradado principal: `135deg, #04070f 0%, #0a1733 45%, #123a7a 100%` con dos "orbes" radiales
cian/violeta al 12 % de opacidad y una capa de **speed lines** muy sutil.

### Tipografía
- Títulos: **Russo One** (o Bebas Neue) → impacto anime/deportivo, sin ser ilegible.
- Cuerpo: **Inter** / `system-ui` como fallback real.
- Se cargan por `<link>` de Google Fonts con `display=swap` y fallback robusto (si no hay red,
  la app se ve bien igual).

### Lenguaje visual
- Tarjetas *glass*: `rgba(10,20,45,.55)` + `backdrop-filter: blur(14px)` + borde
  `1px solid rgba(53,230,255,.18)` + glow suave.
- Botones con **borde neón animado** y barrido de luz al hover (sin librerías).
- Iconos emoji actuales **se mantienen** (son identidad y no rompen nada).
- Animaciones: `float`, `glowPulse`, `sakuraFall`, `fadeUp` — todas respetando
  `prefers-reduced-motion`.
- Accesibilidad: contraste ≥ 4.5:1 en texto, foco visible cian, `:focus-visible` en todos los
  controles, targets ≥ 44 px en móvil.

### Imágenes a generar
1. **Portada** (`frontend/public/assets/portada-anime.png`): ilustración 16:9, Pardo y una chica
   anime en una azotea bajo cielo azul nocturno, ciudad al fondo, hologramas de calendario.
   Sin texto (el texto lo pone el HTML, así escala y es accesible).
2. **Registro** (`frontend/public/assets/registro-anime.png`): fondo 16:9 más limpio, pétalos de
   sakura, cielo azul degradado y silueta de la ciudad; zona derecha despejada para el formulario.

Se usarán con `<picture>` + overlay de degradado y `aria-hidden="true"` (decorativas), con
`loading="lazy"` en registro y `fetchpriority="high"` en portada.

---

## 7. Cómo garantizo que no se rompe nada

**Línea base verificada hoy:** `npm install` + `npm run build` → **Compiled successfully**,
`main.js` 119,26 kB gzip y **0 ficheros CSS emitidos**. Es la prueba definitiva del hallazgo A1:
los estilos globales no entran en el bundle porque nadie los importa.


| Medida | Detalle |
|---|---|
| **Línea base** | `npm install` + `npm run build` del frontend antes de tocar nada; guardo el resultado |
| **Commits por fase** | Un commit por bloque cerrado → se puede revertir solo ese bloque |
| **Cambio quirúrgico** | Solo sustituyo `style={{…}}` por `className`. **No** toco handlers, `useState`, `fetch`, rutas ni props |
| **Diff revisable** | Tras cada fase reviso el `git diff` buscando que no haya desaparecido ningún `onClick`, `onSubmit` o `fetch(` |
| **Build verde** | `npm run build` obligatorio al cerrar cada fase (CRA falla ante imports rotos) |
| **Smoke test manual** | Checklist: login, registro, invitado, 5 pantallas clave, cambio de tema, móvil 375 px |
| **Sin dependencias nuevas** | Todo con CSS puro; cero librerías de UI (no engordo el bundle) |
| **Rollback** | Cada fase es un commit independiente; revertir es `git revert` |

---

## 8. Plan de ejecución propuesto

### Fase 0 — Red de seguridad · *30 min*
Instalar dependencias, build de referencia, `CACHE_NAME` anotado, checklist de pantallas.

### Fase 1 — Cimientos del tema anime · *aditivo, riesgo ~0*
- `frontend/src/styles/theme-anime.css` (tokens, tipografía, fondos, componentes base).
- Importar CSS en `index.js` (los dos actuales + el nuevo).
- Actualizar `theme-color`, `manifest.json` y `CACHE_NAME` → `v4`.
- **Cero cambios en JSX de pantallas.** Aquí ya se nota el cambio de fondo y de shell.

### Fase 2 — Puertas de entrada (las imágenes) · *alto impacto visual*
`SplashScreen`, `Login`, `Register` (+ `RecuperarPassword`): imagen de portada, imagen de registro,
tarjeta glass, botón invitado en cian. Mismos handlers y textos.

### Fase 3 — Shell
`Navigation` (barra + menú móvil + buscador), `Footer`, `Home` (tarjetas de métricas, saludo,
heatmap), `CookieBanner`, `OfflineBanner`.

### Fase 4 — Pantallas de contenido (en lotes de 3-4)
1. Calendario · Notas · Hábitos
2. Diario · Deseos · Frases
3. Logros · Rachas · Estadísticas · Dashboard
4. Herramientas: Pomodoro · Calculadora · Compras · Contactos · Servicios · Recordatorios
5. Ajustes y legales: Temas · Idiomas · Privacidad · Términos · Admin · Diagnóstico

Cada lote: build + smoke test + commit.

### Fase 5 — Pulido
Micro-animaciones, pétalos sakura en login, hover/foco, `prefers-reduced-motion`, revisión de
contraste, vista móvil, iconos PWA y splash.

### Fase 6 — Arreglos técnicos *(solo con tu OK, uno por commit)*
`AdminPanel` (URL), `nodemailer` en `package.json`, `eval` de la calculadora, rotación de
secretos, CORS, limpieza de ficheros vacíos/huérfanos, `render` fuera del repo.

---

## 9. Decisiones que necesito de ti (antes de Fase 2/4)

- **D1 · Componentes duplicados:** ¿unifico en un solo componente por pantalla (recomendado:
  usar el del Mundo B cuando esté completo y borrar el inline), o dejo ambos y solo estilizo lo
  que se ve? Mi recomendación: **unificar**, pero en un PR aparte al final, para no mezclar
  rediseño con refactor.
- **D2 · Modo claro:** hoy hay `darkMode`. Con esta estética, mi propuesta es que **el modo oscuro
  azul sea el principal** y el "claro" pase a ser un azul hielo suave. ¿OK?
- **D3 · Temas de color:** ¿mantengo los 6 temas y añado "Anime Azul" como el 7.º (por defecto),
  o dejo únicamente Anime Azul + variantes?
- **D4 · Arreglos de Fase 6:** ¿los incluyo en esta remodelación o los dejo para otro momento?

---

## 10. Conclusión

**La idea es buena y es viable.** El proyecto tiene muchísimo contenido ya hecho; lo que le falta es
una **capa visual coherente**, y eso es exactamente lo que un rediseño anime azul puede resolver sin
tocar la lógica. El único trabajo "sucio" es convertir estilos en línea a clases, pantalla por
pantalla, y eso se hace con disciplina y build tras cada bloque.

Si te parece, arranco por **Fase 0 + Fase 1 + Fase 2**: cimientos del tema y las dos pantallas con
tus imágenes nuevas. Es el tramo con más impacto visual y el de menor riesgo técnico.

---

## 11. Estado de ejecución

### ✅ Fase 0 — Red de seguridad
- Dependencias instaladas y **build de referencia verde** (119,26 kB gzip).
- Build posterior con el tema: **verde**, con CSS emitido (6 kB gzip).
- Smoke test automatizado con JSDOM sobre el build real: `/`, `/login`, `/registro`,
  `/recuperar`, `/diario`, `/notas`, `/temas` → **renderizan sin errores de consola**.

### ✅ Fase 1 — Cimientos del tema
- Nuevo `frontend/src/styles/theme-anime.css` (tokens, componentes, animaciones, responsive,
  `prefers-reduced-motion`).
- CSS importado por fin en `index.js` (antes los dos CSS existentes no llegaban al bundle).
- `theme-color`, `manifest.json` y `CACHE_NAME` (`v3` → `v4`) actualizados a azul noche.

### ✅ Fase 2 — Puertas de entrada
- **Login**, **Registro**, **Recuperar contraseña**, **Splash** y pantallas de carga rediseñadas
  con las ilustraciones nuevas, tarjeta de cristal y pétalos de sakura.
- Imágenes optimizadas: WebP + JPG en `frontend/src/assets/` (151 kB y 59 kB).
  Originales en `docs/imagenes/fuente/` (no se sirven al navegador).
- `public/assets/portada-anime.jpg` se conserva solo como imagen social (`og:image`).
- **Extra:** `/recuperar` ahora es una ruta pública. Antes vivía solo dentro de la app
  autenticada, así que el enlace "¿Olvidaste tu contraseña?" devolvía al login.

### ✅ Fase 3 (parcial) — Shell
- `Navigation` migrada a clases (misma lógica: buscador Ctrl+K, atajos, menú móvil, dropdowns).
- `Footer` migrado a clases (mismo modal de propietario).
- `Home` migrada a clases (mismas métricas y enlaces) sobre el nuevo `app-shell`.

### ✅ Fase 4 (lotes 1 y 2) — Pantallas de contenido
- **Lote 1:** Calendario, Notas, Hábitos.
- **Lote 2:** Diario, Deseos, Frases, Estadísticas.
- **Lote 3:** Servicios, Logros, Exportar, Notificaciones, Idiomas, Pomodoro, Compras,
  Contactos, Calculadora, Mini-juego, Recordatorios.
- **Overlays y Home:** Heatmap de actividad, aviso de cookies, banner de conexión.
- Verificado con pruebas de interacción reales (JSDOM): añadir tarea, nota con color, hábito
  con día marcado, entrada de diario con mood y gráfico → **persisten en `localStorage`**.
- Rutas comprobadas una a una: 30 rutas, **0 errores** (las 2 excepciones eran `Notification`
  inexistente en JSDOM, no en navegador).

### ✅ Fase 4 (lote 4) — Temas, Rachas, Progreso, Dashboard y Logros
- **Sistema de temas real:** `frontend/src/theme.js` con 7 paletas. "Anime Azul" es la de por
  defecto; los otros 6 temas existentes siguen disponibles y ahora **sí se aplican** (antes solo
  se guardaba `pardo_theme` y nadie lo leía). Se aplica al arrancar, sin parpadeo de color.
- Rachas, tarjeta de progreso (html2canvas intacto), Dashboard y Logros por niveles rediseñados.
- Verificado: 7 tarjetas, cambio a "Verde" aplica `--pardo-azul:#1fa971`, persiste tras recargar.

### ✅ Fase 5 (parcial) — Instalación local
- `scripts/dev-local.sh` (frontend / backend / docker / stop) y `docs/INSTALACION-LOCAL.md`
  con guía para Garuda Linux.
- `frontend/Dockerfile` recibe `REACT_APP_API_URL` como `ARG` y `docker-compose.yml` la pasa:
  antes el build local se quedaba apuntando a Render. Eliminado el volumen de desarrollo que
  tapaba el build de la imagen.

### ✅ Fase 3 completa — Navegación 2.0 (sidebar)
- **Sidebar lateral fijo** en escritorio (268 px) y **cajón deslizante** con fondo oscuro en móvil,
  más barra superior compacta en pantallas pequeñas.
- **6 categorías / 29 secciones** (antes: 4 desplegables en la barra superior, sin estado activo):
  Panel, Organización, Personal, Progreso, Herramientas y Sistema.
- Estado activo con `NavLink`, buscador dentro del sidebar (Ctrl+K), tres mini-métricas
  (XP / racha / tareas) y **botón de modo día-noche** (antes el modo oscuro no tenía interruptor).
- Se conservan todos los atajos: `Ctrl+K`, `/`, `Ctrl+1…0`.

### ✅ Fase 4 (lote 5) — Legales y avisos
- Privacidad y Términos rediseñados con `prose` (mismo texto legal, nueva jerarquía visual).
- Push Manager rediseñado.
- **Robustez:** utilidades `frontend/src/utils/notificaciones.js`. Antes, cualquier entorno sin
  la API `Notification` (WebView, Electron antiguo, tests) rompía la pantalla en blanco;
  ahora muestra "No disponible" y la app sigue funcionando.

### ✅ App de escritorio (Windows · Linux · macOS)
- `desktop/`: Electron + servidor estático interno (BrowserRouter sigue funcionando sin tocar la app).
- **Sin registro:** `preload` expone `window.pardoDesktop` y la app activa el modo local sola.
- `electron-builder` configurado para `.exe` (NSIS), `.dmg`/`.zip` (x64 + arm64), `.AppImage` y `.deb`.
- Icono de app generado (1024 px + `.ico`) y usado también en el manifest PWA.
- Workflow `.github/workflows/desktop.yml`: compila los tres instaladores en runners reales.
- Guía: `docs/ESCRITORIO.md`.
- *Limitación del entorno:* aquí no se pudo descargar el binario de Electron (el proxy TLS del
  sandbox rechaza el certificado), así que la app no se ha ejecutado en este entorno.
  Sí están validados: sintaxis de `main.js`/`preload.js`, `package.json` de electron-builder,
  el servidor estático (lógica) y el workflow de CI.

### ✅ Fondo animado de anime
- `frontend/src/components/FondoAnime.jsx` + §12.b de `theme-anime.css`.
- Ocho capas sólo CSS (cielo, aurora, estrellas, luna, estrella fugaz, pétalos de sakura,
  chispas y viñeta). Animaciones exclusivamente de `transform`/`opacity`.
- Montado en el shell y en las pantallas de acceso: los pétalos caen también sobre la
  ilustración de portada.
- Se pausa con la pestaña oculta, se desactiva con `prefers-reduced-motion` y tiene
  **interruptor propio en Temas** (`pardo_fondo_animado`), por si el equipo es modesto.
- En modo claro baja a 60 % de opacidad y la viñeta pasa a azul suave.

### ✅ Fase 4 (lote 6) — Admin, Diagnóstico, Asistente e Instalar app
- **Diagnóstico**: comprobación real (modo escritorio/navegador, conexión, claves guardadas,
  permiso de notificaciones, service worker, plataforma) y mapa de las 29 secciones.
  Antes enlazaba `/buscador`, una ruta que no existía.
- **Asistente**: 16 sugerencias con contexto real (diario, hábitos, notas, XP), sin llamadas
  de red. Antes barajaba mutando el array original y sólo mostraba texto plano.
- **Administración**: métricas y tabla de usuarios con el tema nuevo; en invitado/escritorio
  explica la situación en vez de dejar la pantalla vacía. Corregido además el bug de
  `process.env.REACT_APP_API_URL || "https://…" + "/api/admin/users"` (la ruta se concatenaba
  sólo al valor por defecto).
- **Instalar app** (`/instalar`, nuevo en el sidebar): detecta `beforeinstallprompt`, modo
  `standalone`, iOS y app de escritorio; instrucciones por sistema y resumen de los
  instaladores nativos. Sustituye al botón incrustado en la portada (código duplicado).

### ✅ Sidebar plegado y con luces
- Las seis categorías arrancan **cerradas**; sólo se abre la de la página en la que estás
  (y se abre sola al navegar por cualquier enlace o atajo).
- Cabeceras con **barra de neón**, icono en badge luminoso, barrido de luz animado y
  estado encendido + pulso en la categoría activa. Antes eran texto de 10 px en gris bajo.

### ✅ Fuera el registro · dentro el proyecto
- Retirado el formulario de registro y su ruta: **la app entra en modo local sin cuenta**
  (`/registro` redirige a `/proyecto`). En la pantalla de acceso, «Entrar sin registro» pasa
  a ser la acción principal.
- Nueva página **`/proyecto`** (también en el sidebar): qué es Pardo Agenda, pilares,
  tecnología, privacidad en cuatro preguntas y autoría. Sustituye al registro como
  presentación del proyecto.

### ✅ Módulos traídos de Agenda Miha (miha.es)
Se revisó el repositorio `urukaisk-maker/zero2-agenda` (React 18 + Vite + Tailwind v4 +
Supabase) y se **reimplementaron sus funcionalidades** sobre la arquitectura local de Pardo
(React + CSS propio, sin claves ni servidor). No se copió código: mismo producto, otra base.

| Miha | Pardo | Estado |
|---|---|---|
| `/peluqueria` fichas, mezcla, INCI, temporizadores | `/peluqueria` ✂️ | ✅ fichas, calculadora de mezcla, analizador INCI, varios temporizadores con aviso |
| `/salon` caja, stock, tarifas | `/salon` 💼 | ✅ movimientos + totales, export CSV, stock con alerta, carta de precios |
| `/cocina` recetario y menú | `/cocina` 🍳 | ✅ recetario, plan semanal y lista de la compra automática |
| `/lookbook` visagismo | `/lookbook` ✨ | ✅ portfolio con foto por enlace o archivo + notas |
| `/viajes` wishlist | `/viajes` ✈️ | ✅ hucha por destino, +25 €, barra de progreso |
| `/proyectos` tablero | `/proyectos` 📋 | ✅ tres columnas con movimiento |
| `/musica` reproductor | `/musica` 🎵 | ✅ audios en IndexedDB + embeds de Spotify/YouTube |
| Miha IA (cascada de LLM) | Pardo IA (reglas) | ✅ 10 temas técnicos y de casa + 8 grupos de INCI, sin claves ni red |
| Supabase (17 tablas + RLS) | `utils/almacen.js` | ✅ local: localStorage + IndexedDB |

**Decisión de arquitectura:** el proyecto Miha depende de Supabase y de claves de LLM.
Pardo mantiene su promesa de "sin registro y sin claves", así que todo se guarda en el equipo
y Pardo IA responde con conocimiento fijo del proyecto. Si algún día se quiere nube, el punto
de cambio es `frontend/src/utils/almacen.js`.

### ✅ Nombre obligatorio antes de entrar
- Primera pantalla (`Bienvenida`) pide el nombre; **no hay forma de saltarla**: el botón está
  desactivado y al enviar en blanco sale el error.
- Se guarda en `pardo_nombre` (localStorage) y aparece en el saludo de la portada, en el pie del
  sidebar (con su inicial en el avatar), en el título de la ventana (`Pardo Agenda · Nombre`) y
  en el menú lateral.
- Se puede cambiar desde el lápiz del sidebar o en `/nombre`, con el mismo formulario precargado.
- Validación: 2 a 28 caracteres y al menos una letra.
- Al entrar por primera vez sin cuenta se activa el modo local automáticamente.

### ⏭️ Siguiente
- Pulido: foco accesible, contraste, revisión a 375 px, capturas para el README.
- Fase 6 de arreglos técnicos (ver §5) uno por commit.
- PR de la rama contra `main`.
