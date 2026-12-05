# 🐕 Pardo Agenda — Instalación local en Garuda Linux

Guía para tener la app corriendo en tu PC y ver los cambios del rediseño **Anime Azul**.

> Garuda Linux está basado en Arch, así que se usa `pacman`. Todos los comandos van con `sudo` solo donde hace falta.

---

## 1. Requisitos

```bash
sudo pacman -S --needed git nodejs npm docker docker-compose
```

Comprueba versiones:

```bash
node -v      # idealmente 18 o superior (probado con 22)
npm -v
docker --version
```

Si no quieres tocar el Node del sistema, la alternativa limpia es **nvm**:

```bash
sudo pacman -S --needed base-devel
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
# cierra y abre la terminal
nvm install --lts
```

### Activar Docker (solo si vas a usar la opción Docker)

```bash
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
```

**Cierra la sesión y vuelve a entrar** (o reinicia) para que el grupo `docker` se aplique. Verifícalo con:

```bash
docker run --rm hello-world
```

---

## 2. Descargar el proyecto

El rediseño está en la rama de trabajo, no en `main`:

```bash
git clone https://github.com/urukaisk-maker/pardo-agenda.git
cd pardo-agenda
git fetch origin arena/5477f59c-pardo-agenda
git checkout arena/5477f59c-pardo-agenda
```

Comprueba que estás en el sitio correcto:

```bash
git log --oneline -3
ls frontend/src/styles     # debe existir theme-anime.css
```

---

## 3. Opción A — Desarrollo con recarga en caliente (recomendada)

Una sola orden:

```bash
./scripts/dev-local.sh
```

Equivale a:

```bash
cd frontend
npm install
echo "REACT_APP_API_URL=http://localhost:5000" > .env.local
npm start
```

Abre **http://localhost:3000**.

- Si el backend no está levantado, entra con **“Probar como invitado”**: la app funciona con datos locales.
- Cada cambio en `frontend/src` recarga el navegador solo.

---

## 4. Opción B — Todo con Docker Compose (frontend + API + Postgres + Redis)

```bash
./scripts/dev-local.sh docker
```

O a mano:

```bash
docker compose up -d --build
```

| Servicio | URL |
|---|---|
| App | http://localhost:3000 |
| API | http://localhost:5000/health |
| Adminer (base de datos) | http://localhost:8081 |
| PostgreSQL | `localhost:5432` |
| Redis | `localhost:6379` |

Comprobación rápida:

```bash
curl http://localhost:5000/health
# {"status":"OK","service":"Pardo Agenda API","pardo":"🐕"}
```

Para parar:

```bash
./scripts/dev-local.sh stop
```

> **Importante:** el frontend se compila dentro de la imagen con `REACT_APP_API_URL=http://localhost:5000`.
> Si cambias de puerto o despliegas en otra máquina, cambia ese valor en `docker-compose.yml` y
> vuelve a construir con `docker compose up -d --build`.

---

## 5. Opción C — Backend nativo (sin Docker)

Necesitas PostgreSQL local:

```bash
sudo pacman -S --needed postgresql
sudo -u postgres initdb -D /var/lib/postgres/data   # solo la primera vez
sudo systemctl enable --now postgresql
sudo -u postgres createuser -P pardo                # contraseña: pardo2024
sudo -u postgres createdb -O pardo pardodb
```

Luego:

```bash
cd backend
npm install
export DATABASE_URL="postgresql://pardo:pardo2024@localhost:5432/pardodb"
export JWT_SECRET="algo-largo-y-secreto"
npm start
```

La API crea las tablas sola al arrancar (`initDB`).

---

## 6. Variables de entorno

Copia el ejemplo y **cambia el secreto**:

```bash
cp .env.example .env
```

| Variable | Para qué | Valor local típico |
|---|---|---|
| `DATABASE_URL` | Conexión Postgres | `postgresql://pardo:pardo2024@localhost:5432/pardodb` |
| `JWT_SECRET` | Firma de los tokens | algo largo y privado (**no** dejes el de ejemplo) |
| `PORT` | Puerto de la API | `5000` |
| `REACT_APP_API_URL` | URL de la API para el frontend | `http://localhost:5000` |

El frontend lee `.env.local` (ignorado por git) automáticamente. Si no defines nada, apunta al
backend de producción en Render.

---

## 7. Problemas típicos en Garuda

| Síntoma | Causa | Solución |
|---|---|---|
| `permission denied` con docker | Falta el grupo | `sudo usermod -aG docker $USER` y volver a entrar |
| `EACCES` al instalar npm | Node del sistema | Usa `nvm` (ver §1) |
| El puerto 3000 está ocupado | Otro dev server | `ss -ltnp \| grep 3000` y para el proceso, o `PORT=3001 npm start` |
| `docker-compose: command not found` | Arch trae el plugin | Usa `docker compose` (sin guion) |
| Veo la web antigua | Caché del service worker | Ctrl+Shift+R, o DevTools → Application → Service Workers → Unregister |
| Los cambios de `src` no se ven | Caché del navegador | Recarga forzada; el SW es `pardo-agenda-v4` |
| Login falla con la API local | Backend caído o CORS | `curl localhost:5000/health`; el backend ya permite CORS |
| Postgres no arranca | `initdb` pendiente | Repite el paso de §5 |

---

## 8. Actualizar cuando haya cambios nuevos

```bash
git pull origin arena/5477f59c-pardo-agenda
cd frontend && npm install    # solo si cambió package.json
npm start
```

Si usas Docker: `docker compose up -d --build`.

---

## 9. Dónde está cada cosa del rediseño

| Ruta | Contenido |
|---|---|
| `docs/ESTUDIO-REMODELACION.md` | Estudio técnico + plan por fases + estado |
| `frontend/src/styles/theme-anime.css` | Todo el tema Anime Azul (tokens, componentes, responsive) |
| `frontend/src/theme.js` | Sistema de temas (7 paletas, aplica variables CSS) |
| `frontend/public/assets/portada-anime.jpg` | Imagen social (`og:image`) |
| `frontend/src/assets/` | Ilustraciones optimizadas que usa la app (WebP + JPG) |
| `docs/imagenes/fuente/` | Originales a máxima resolución |
| `scripts/dev-local.sh` | Arranque local (frontend / backend / docker) |

---

## 10. Atajos útiles dentro de la app

- `Ctrl + K` o `/` → buscador de secciones
- `Ctrl + 1…0` → salto rápido a las 10 secciones principales
- `/temas` → cambia el color de acento (Anime Azul por defecto)
- `/invitado` → entra sin cuenta para probar
