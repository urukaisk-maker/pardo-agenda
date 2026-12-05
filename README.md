# 🐕 Pardo Agenda v5.2

Tu mascota virtual te ayuda a organizarte

## 📋 Descripción

Pardo Agenda es una aplicación web completa de organización personal con mascota virtual interactiva. Incluye calendario, diario, hábitos, notas, deseos, frases, estadísticas, logros, notificaciones push reales, sincronización con PostgreSQL y mucho más.

## 🚀 Características

### 🔐 Autenticación
- Registro y login con JWT
- Recuperación de contraseña
- PostgreSQL para persistencia

### 📅 Organización
- Calendario con tareas por fecha
- Hábitos con rastreador semanal
- Notas con 12 colores e imágenes
- Lista de deseos con categorías
- Recordatorios con hora programada

### 📔 Personal
- Diario con moods y gráfico
- Sistema de logros (7 niveles + 12 logros)
- Frases motivacionales
- Rachas diarias y heatmap de actividad
- Multi-idioma (ES/EN/FR)

### 🔧 Herramientas
- Pomodoro
- Lista de compras
- Contactos
- Calculadora
- Enlaces útiles
- Asistente IA con sugerencias

### 📊 Datos
- Dashboard con gráficos
- Estadísticas de productividad
- Exportar/Importar JSON
- Notificaciones push reales (Web Push API)
- Sincronización en la nube con PostgreSQL

### 🎨 Personalización
- 6 temas de color
- Modo oscuro
- Splash screen

### 📱 PWA
- Instalable en móvil
- Service Worker con soporte push
- Funcionamiento offline

### 🔒 Privacidad
- CookieBanner RGPD
- Política de privacidad
- Términos de uso

### 🎮 Extra
- Mini-juego "Atrapa a Pardo"
- Spotify integrado
- Menú móvil con categorías

## 🛠️ Tecnologías

- **Frontend:** React 18, React Router, Context API
- **Backend:** Node.js, Express, JWT, bcryptjs, web-push
- **Base de datos:** PostgreSQL 16
- **Contenedores:** Docker Compose
- **Caché:** Redis
- **PWA:** Service Worker + Manifest + Push API

## 📦 Instalación

```bash
git clone https://github.com/urukaisk-maker/pardo-agenda.git
cd pardo-agenda
docker compose up -d --build
```

### 💻 Desarrollo local (Garuda / Arch / cualquier Linux)

```bash
./scripts/dev-local.sh          # frontend con recarga en caliente -> http://localhost:3000
./scripts/dev-local.sh docker   # todo el stack con Docker Compose
```

Guía completa paso a paso (requisitos, Postgres, variables, problemas típicos):
**[docs/INSTALACION-LOCAL.md](docs/INSTALACION-LOCAL.md)**

### 🖥️ App de escritorio (Windows · Linux · macOS)

```bash
cd frontend && npm install && npm run build
cd ../desktop && npm install && npm start
```

Instaladores para los tres sistemas: **[docs/ESCRITORIO.md](docs/ESCRITORIO.md)**
(workflow de GitHub Actions incluido). La versión de escritorio **no pide registro**.

### 🎨 Rediseño Anime Azul

- Estudio técnico y plan por fases: **[docs/ESTUDIO-REMODELACION.md](docs/ESTUDIO-REMODELACION.md)**
- Tema: `frontend/src/styles/theme-anime.css` · Sistema de temas: `frontend/src/theme.js`
- Ilustraciones: `frontend/src/assets/` (optimizadas) y `docs/imagenes/fuente/` (originales)

## 🔑 Credenciales

```
Email: admin@pardo.com
Password: admin123
```

## 🌐 URLs

- Frontend: https://pardo-agenda.netlify.app
- Backend: https://pardo-backend-3fp6.onrender.com
- Repositorio: https://github.com/urukaisk-maker/pardo-agenda

## 👨‍💻 Desarrollador

**Manuel Casimiro Carrasco**
Desarrollador Web - Reus, Tarragona (España)

- 🌐 [Portafolio](https://unique-biscochitos-31bcea.netlify.app/)
- 💻 [Urukais KLick](https://thriving-otter-cc1e25.netlify.app/)
- ✨ [Los Guardianes Silenciosos](https://rad-dolphin-182dfb.netlify.app/)

## 📄 Licencia

© 2026 Pardo Agenda - Todos los derechos reservados
