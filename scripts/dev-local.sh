#!/usr/bin/env bash
# ============================================================================
#  Pardo Agenda · arranque local
#  Uso:
#     ./scripts/dev-local.sh            -> frontend en http://localhost:3000 (hot reload)
#     ./scripts/dev-local.sh backend    -> API en http://localhost:5000
#     ./scripts/dev-local.sh docker     -> todo con Docker Compose
#     ./scripts/dev-local.sh stop       -> para los contenedores
# ============================================================================
set -euo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODO="${1:-frontend}"

azul()   { printf '\033[1;34m%s\033[0m\n' "$*"; }
verde()  { printf '\033[1;32m%s\033[0m\n' "$*"; }
amarillo(){ printf '\033[1;33m%s\033[0m\n' "$*"; }

comprobar_node() {
    if ! command -v node >/dev/null 2>&1; then
        amarillo "No encuentro Node.js."
        echo "En Garuda/Arch:  sudo pacman -S --needed nodejs npm"
        exit 1
    fi
    azul "Node $(node -v) · npm $(npm -v)"
}

instalar_si_falta() {
    local dir="$1"
    if [ ! -d "$dir/node_modules" ]; then
        azul "Instalando dependencias en $dir (la primera vez tarda un poco)..."
        ( cd "$dir" && npm install )
    fi
}

case "$MODO" in
    frontend)
        comprobar_node
        instalar_si_falta "$RAIZ/frontend"
        if [ ! -f "$RAIZ/frontend/.env.local" ]; then
            azul "Creando frontend/.env.local apuntando a la API local"
            printf 'REACT_APP_API_URL=http://localhost:5000\n' > "$RAIZ/frontend/.env.local"
        fi
        verde "Frontend: http://localhost:3000"
        echo "  (si la API local no está levantada, usa 'Probar como invitado')"
        cd "$RAIZ/frontend"
        exec npm start
        ;;

    backend)
        comprobar_node
        instalar_si_falta "$RAIZ/backend"
        if [ -z "${DATABASE_URL:-}" ]; then
            amarillo "DATABASE_URL no está definida."
            echo "Ejemplo:"
            echo "  export DATABASE_URL=postgresql://pardo:pardo2024@localhost:5432/pardodb"
            echo "  export JWT_SECRET=cambia-esto-por-algo-largo"
            echo ""
            echo "Si prefieres no pelearte con Postgres, usa:  ./scripts/dev-local.sh docker"
            exit 1
        fi
        verde "API: http://localhost:5000  (health: /health)"
        cd "$RAIZ/backend"
        exec npm start
        ;;

    docker)
        if ! command -v docker >/dev/null 2>&1; then
            amarillo "Docker no está instalado."
            echo "En Garuda/Arch:  sudo pacman -S --needed docker docker-compose"
            echo "Luego:           sudo systemctl enable --now docker"
            exit 1
        fi
        cd "$RAIZ"
        azul "Levantando Pardo Agenda con Docker Compose..."
        if docker compose version >/dev/null 2>&1; then
            docker compose up -d --build
        else
            docker-compose up -d --build
        fi
        verde "Listo:"
        echo "  App:      http://localhost:3000"
        echo "  API:      http://localhost:5000/health"
        echo "  Adminer:  http://localhost:8081"
        ;;

    stop)
        cd "$RAIZ"
        if docker compose version >/dev/null 2>&1; then
            docker compose down
        else
            docker-compose down
        fi
        verde "Contenedores detenidos."
        ;;

    *)
        echo "Modo desconocido: $MODO"
        echo "Usa: frontend | backend | docker | stop"
        exit 1
        ;;
esac
