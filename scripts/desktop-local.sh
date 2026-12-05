#!/usr/bin/env bash
# ============================================================================
#  Pardo Agenda · app de escritorio (Electron)
#  Uso:
#     ./scripts/desktop-local.sh            -> arranca la app (compila si hace falta)
#     ./scripts/desktop-local.sh build      -> recompila el frontend y arranca
#     ./scripts/desktop-local.sh dist:linux -> genera AppImage + .deb
#     ./scripts/desktop-local.sh dist:win   -> genera instalador .exe (requiere Wine en Linux)
#     ./scripts/desktop-local.sh dist:mac   -> solo funciona en macOS
# ============================================================================
set -euo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODO="${1:-start}"

azul()    { printf '\033[1;34m%s\033[0m\n' "$*"; }
verde()   { printf '\033[1;32m%s\033[0m\n' "$*"; }
amarillo(){ printf '\033[1;33m%s\033[0m\n' "$*"; }

if ! command -v node >/dev/null 2>&1; then
    amarillo "Falta Node.js.  En Garuda/Arch:  sudo pacman -S --needed nodejs npm"
    exit 1
fi

if [ ! -d "$RAIZ/desktop" ]; then
    amarillo "No existe la carpeta desktop/."
    echo "Estás en una versión antigua del repo. Actualiza:"
    echo "  git pull origin arena/5477f59c-pardo-agenda"
    exit 1
fi

# ------------------------------------------------------------------ frontend
compilar_frontend() {
    azul "Compilando el frontend (esto tarda un poco)..."
    ( cd "$RAIZ/frontend" && { [ -d node_modules ] || npm install; } && npm run build )
}

if [ "$MODO" = "build" ] || [ ! -f "$RAIZ/frontend/build/index.html" ]; then
    compilar_frontend
fi

# ------------------------------------------------------------------- desktop
cd "$RAIZ/desktop"

if [ ! -d node_modules/electron/dist ]; then
    azul "Instalando dependencias de escritorio (la primera vez descarga Electron, ~100 MB)..."
    npm install || true

    # npm moderno bloquea los "install scripts": hay que autorizar el de Electron
    # o el binario no se descarga y `electron .` falla.
    if [ ! -d node_modules/electron/dist ]; then
        if npm install-scripts ls >/dev/null 2>&1; then
            amarillo "Autorizando el script de instalación de Electron..."
            npm install-scripts approve electron || true
            npm rebuild electron || true
        else
            npm rebuild electron || true
        fi
    fi
fi

if [ ! -d node_modules/electron/dist ]; then
    amarillo "Electron no está descargado."
    echo "Prueba a mano:"
    echo "  cd desktop"
    echo "  npm install-scripts approve electron   # si tu npm pide autorización"
    echo "  npm rebuild electron"
    echo "  npm start"
    exit 1
fi

case "$MODO" in
    start)
        verde "Abriendo Pardo Agenda (escritorio)..."
        exec npx electron .
        ;;
    build)
        verde "Abriendo Pardo Agenda (escritorio)..."
        exec npx electron .
        ;;
    dist|dist:linux)
        azul "Generando instaladores para Linux..."
        exec npx electron-builder --linux
        ;;
    dist:win)
        azul "Generando instalador para Windows (necesita Wine si estás en Linux)..."
        exec npx electron-builder --win
        ;;
    dist:mac)
        if [ "$(uname -s)" != "Darwin" ]; then
            amarillo "macOS solo se puede empaquetar desde un Mac."
            echo "Alternativa: GitHub → Actions → 'Build app de escritorio' → Run workflow."
            exit 1
        fi
        exec npx electron-builder --mac
        ;;
    *)
        echo "Modo desconocido: $MODO"
        echo "Usa: start | build | dist:linux | dist:win | dist:mac"
        exit 1
        ;;
esac
