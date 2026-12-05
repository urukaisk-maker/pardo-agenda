#!/usr/bin/env bash
# ============================================================================
#  Pardo Agenda · app de escritorio (Electron)
#
#  Uso:
#     ./scripts/desktop-local.sh              arranca la app (instala/repara lo que falte)
#     ./scripts/desktop-local.sh build        recompila el frontend y arranca
#     ./scripts/desktop-local.sh sistema      abre con el Electron de pacman (sin descargar nada)
#     ./scripts/desktop-local.sh repair       solo arregla la instalación de Electron
#     ./scripts/desktop-local.sh info         muestra el diagnóstico del entorno
#     ./scripts/desktop-local.sh dist:linux   genera AppImage + .deb
#     ./scripts/desktop-local.sh dist:win     genera instalador .exe (necesita Wine en Linux)
#     ./scripts/desktop-local.sh dist:mac     solo funciona en macOS
# ============================================================================
set -uo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODO="${1:-start}"

azul()    { printf '\033[1;34m%s\033[0m\n' "$*"; }
verde()   { printf '\033[1;32m%s\033[0m\n' "$*"; }
amarillo(){ printf '\033[1;33m%s\033[0m\n' "$*"; }
rojo()    { printf '\033[1;31m%s\033[0m\n' "$*" >&2; }
paso()    { printf '\033[1;36m▸ %s\033[0m\n' "$*"; }

# ---------------------------------------------------------------- comprobaciones
if ! command -v node >/dev/null 2>&1; then
    rojo "Falta Node.js.  En Garuda/Arch:  sudo pacman -S --needed nodejs npm"
    exit 1
fi

if [ ! -d "$RAIZ/desktop" ]; then
    rojo "No existe la carpeta desktop/."
    echo "Estás en una versión antigua del repo. Actualiza:"
    echo "  cd $RAIZ && git pull origin arena/5477f59c-pardo-agenda"
    exit 1
fi

cd "$RAIZ/desktop" || exit 1

# ------------------------------------------------------------------- electron
# Una instalación de Electron es válida solo si path.txt existe y el binario
# al que apunta está en disco. Comprobar la carpeta dist/ NO basta.
electron_ok() {
    [ -f node_modules/electron/path.txt ] || return 1
    local bin
    bin="$(cat node_modules/electron/path.txt 2>/dev/null || true)"
    [ -n "$bin" ] || return 1
    [ -e "node_modules/electron/dist/$bin" ] || return 1
    return 0
}

electron_version() {
    node -p "require('./node_modules/electron/package.json').version" 2>/dev/null || echo "?"
}

descargar_electron() {
    paso "Descargando el binario de Electron ($(electron_version))..."
    ( cd node_modules/electron && node install.js )
}

# Devuelve la ruta de un electron del sistema (paquete de Arch/Garuda).
electron_del_sistema() {
    local c
    for c in electron electron33 electron34 electron35 electron36 electron37 electron38 electron39; do
        if command -v "$c" >/dev/null 2>&1; then
            command -v "$c"
            return 0
        fi
    done
    return 1
}

reparar_electron() {
    azul "Reparando la instalación de Electron..."

    # 1) ¿El usuario tiene los scripts de instalación desactivados?
    if [ "$(npm config get ignore-scripts 2>/dev/null)" = "true" ]; then
        amarillo "npm tiene ignore-scripts=true: por eso no se descargó Electron."
        npm config set ignore-scripts false || true
    fi

    # 2) Reinstalar el paquete mostrando la salida de los scripts
    paso "Reinstalando electron con --foreground-scripts..."
    rm -rf node_modules/electron
    npm install --foreground-scripts --no-audit --no-fund electron@"$(node -p "require('./package.json').devDependencies.electron || require('./package.json').dependencies.electron" 2>/dev/null || echo 33)" || true

    if electron_ok; then verde "Electron instalado correctamente."; return 0; fi

    # 3) Ejecutar el instalador del propio paquete a mano (salta npm por completo)
    if [ -f node_modules/electron/install.js ]; then
        paso "npm sigue sin ejecutar el postinstall; lanzo install.js a mano..."
        descargar_electron || true
        if electron_ok; then verde "Electron instalado correctamente."; return 0; fi
    fi

    # 4) Último recurso: el electron del sistema (pacman)
    local sys
    if sys="$(electron_del_sistema)"; then
        amarillo "Usaré el Electron del sistema: $sys"
        return 2
    fi

    rojo "No he podido instalar Electron."
    cat <<'AYUDA'

Opciones, en orden de facilidad:

  A) Aprobar el script de instalación (npm moderno lo bloquea por seguridad):
       cd ~/pardo-agenda/desktop
       npm install-scripts ls
       npm install-scripts approve electron
       npm rebuild electron

  B) Instalarlo a mano (no depende de npm):
       cd ~/pardo-agenda/desktop
       rm -rf node_modules/electron
       npm install electron --ignore-scripts
       node node_modules/electron/install.js

  C) Usar el Electron del sistema (Garuda/Arch):
       sudo pacman -S --needed electron
       cd ~/pardo-agenda
       electron desktop

AYUDA
    return 1
}

# -------------------------------------------------------------------- frontend
necesita_build() {
    [ -f "$RAIZ/frontend/build/index.html" ] || return 0
    # ¿hay fuentes más nuevas que el build?
    [ -n "$(find "$RAIZ/frontend/src" "$RAIZ/frontend/public" -newer "$RAIZ/frontend/build/index.html" -print -quit 2>/dev/null)" ]
}

compilar_frontend() {
    azul "Compilando el frontend (esto tarda un poco)..."
    ( cd "$RAIZ/frontend" && { [ -d node_modules ] || npm install --no-audit --no-fund; } && npm run build ) || {
        rojo "El build del frontend ha fallado. Corrige el error y vuelve a intentarlo."
        exit 1
    }
}

# =====================================================================  modos
case "$MODO" in
    info)
        echo "Repo:        $RAIZ"
        echo "Commit:      $(git -C "$RAIZ" log --oneline -1 2>/dev/null)"
        echo "Node:        $(node -v)   npm: $(npm -v)"
        echo "ignore-scripts: $(npm config get ignore-scripts 2>/dev/null)"
        echo "Electron pkg: $(electron_version)"
        if electron_ok; then echo "Electron bin: OK"; else echo "Electron bin: FALTA (path.txt o dist/)"; fi
        echo "Sistema:     $(electron_del_sistema 2>/dev/null || echo 'sin electron de pacman')"
        if [ -f "$RAIZ/frontend/build/index.html" ]; then
            echo "Frontend:    OK  $RAIZ/frontend/build"
            echo "             $(ls "$RAIZ/frontend/build/static/js" 2>/dev/null | head -1 | sed 's/^/bundle: /')"
            echo "             ($(date -r "$RAIZ/frontend/build/index.html" '+%Y-%m-%d %H:%M') · $(du -sh "$RAIZ/frontend/build" 2>/dev/null | cut -f1))"
        else
            echo "Frontend:    SIN build -> se compilará al arrancar"
        fi
        exit 0
        ;;
esac

if [ "$MODO" = "build" ] || necesita_build; then
    compilar_frontend
fi

if [ "$MODO" = "repair" ]; then
    reparar_electron; exit $?
fi

# Abrir con el Electron de pacman aunque el de npm esté roto (arranque inmediato,
# sin gastar 100 MB de descarga si no hace falta).
abrir_con_sistema() {
    local bin
    bin="$(electron_del_sistema)" || return 1
    amarillo "El Electron de npm no está descargado todavía; abro con $bin (paquete del sistema)."
    echo "Para tener el binario local: ./scripts/desktop-local.sh repair"
    exec "$bin" "$RAIZ/desktop"
}

case "$MODO" in
    start|build)
        if electron_ok; then
            verde "Abriendo Pardo Agenda (escritorio)..."
            exec "./node_modules/electron/dist/$(cat node_modules/electron/path.txt)" .
        fi
        if [ "$MODO" = "start" ] && electron_del_sistema >/dev/null; then
            abrir_con_sistema
        fi
        reparar_electron; ESTADO=$?
        if [ "$ESTADO" = 1 ]; then exit 1; fi
        if [ "$ESTADO" = 2 ]; then abrir_con_sistema; fi
        verde "Abriendo Pardo Agenda (escritorio)..."
        exec "./node_modules/electron/dist/$(cat node_modules/electron/path.txt)" .
        ;;
    sistema)
        abrir_con_sistema || { rojo "No hay Electron del sistema. Prueba: sudo pacman -S --needed electron"; exit 1; }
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
        rojo "Modo desconocido: $MODO"
        echo "Usa: start | build | sistema | repair | info | dist:linux | dist:win | dist:mac"
        exit 1
        ;;
esac
