#!/usr/bin/env bash
# ============================================================================
#  Pardo Agenda · instalador de la AppImage para Linux
#
#  Descarga la última versión publicada en GitHub, la deja en ~/.local/bin,
#  extrae el icono de la propia AppImage y crea el lanzador del menú.
#
#  Uso:
#     ./scripts/instalar-appimage.sh                 instala la última versión
#     ./scripts/instalar-appimage.sh --run           instala y la abre
#     ./scripts/instalar-appimage.sh --version v2.0.0   instala una concreta
#     ./scripts/instalar-appimage.sh --dir ~/Apps    otro destino
#     ./scripts/instalar-appimage.sh --url URL       desde un espejo o archivo local
#     ./scripts/instalar-appimage.sh --uninstall     desinstala
#
#  No necesita root: todo va a tu carpeta de usuario.
# ============================================================================
set -euo pipefail

REPO="urukaisk-maker/pardo-agenda"
APP="pardo-agenda"
NOMBRE="Pardo Agenda"

DESTINO_BIN="$HOME/.local/bin"
DESTINO_APPS="$HOME/.local/share/applications"
DESTINO_ICONOS="$HOME/.local/share/icons/hicolor/512x512/apps"
TAG=""
URL_MANUAL=""
LANZAR=0
DESINSTALAR=0

rojo()  { printf '\033[1;31m%s\033[0m\n' "$*" >&2; }
verde() { printf '\033[1;32m%s\033[0m\n' "$*"; }
azul()  { printf '\033[1;36m%s\033[0m\n' "$*"; }
gris()  { printf '\033[0;90m%s\033[0m\n' "$*"; }

ayuda() {
    sed -n '2,20p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
    exit 0
}

# ---------------------------------------------------------------- argumentos
while [ $# -gt 0 ]; do
    case "$1" in
        --run) LANZAR=1 ;;
        --uninstall) DESINSTALAR=1 ;;
        --version) TAG="${2:-}"; shift ;;
        --url) URL_MANUAL="${2:-}"; shift ;;
        --dir) DESTINO_BIN="${2:-}"; shift ;;
        -h|--help) ayuda ;;
        *) rojo "Opción desconocida: $1"; ayuda ;;
    esac
    shift
done

if [ "$(uname -s)" != "Linux" ]; then
    rojo "Este instalador es solo para Linux. En Windows usa el .exe y en macOS el .dmg."
    exit 1
fi

case "$(uname -m)" in
    x86_64|amd64) ARQ="x86_64" ;;
    aarch64|arm64) ARQ="arm64" ;;
    *) rojo "Arquitectura no soportada: $(uname -m)"; exit 1 ;;
esac

# --------------------------------------------------------------- desinstalar
if [ "$DESINSTALAR" = "1" ]; then
    azul "Desinstalando $NOMBRE…"
    rm -f "$DESTINO_BIN/$APP"
    rm -f "$DESTINO_APPS/$APP.desktop"
    rm -f "$DESTINO_ICONOS/$APP.png"
    command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$DESTINO_APPS" >/dev/null 2>&1 || true
    verde "Hecho. Tus datos siguen en ~/.config/Pardo Agenda (bórralos a mano si quieres)."
    exit 0
fi

# ------------------------------------------------------------ versión a instalar
API="https://api.github.com/repos/$REPO/releases"
if [ -z "$TAG" ]; then
    azul "Buscando la última versión publicada…"
    TAG="$(curl -fsSL "$API/latest" 2>/dev/null | grep -o '"tag_name": *"[^"]*"' | head -1 | sed 's/.*"\(v[^"]*\)"/\1/' || true)"
    [ -n "$TAG" ] || TAG="v2.0.0"
fi
VERSION="${TAG#v}"
gris "Versión: $TAG ($ARQ)"

# ------------------------------------------------------- URL exacta del asset
URL="${URL_MANUAL:-}"
[ -n "$URL" ] || URL="$(curl -fsSL "$API/tags/$TAG" 2>/dev/null \
    | grep -o '"browser_download_url": *"[^"]*"' \
    | sed 's/.*"\(https[^"]*\)"/\1/' \
    | grep -E "linux-${ARQ}\.AppImage$" \
    | head -1 || true)"

if [ -z "$URL" ]; then
    # Reserva: la ruta predecible del release
    URL="https://github.com/$REPO/releases/download/$TAG/Pardo-Agenda-${VERSION}-linux-${ARQ}.AppImage"
    gris "Usando la ruta estándar del release."
fi

# ------------------------------------------------------------------- descarga
mkdir -p "$DESTINO_BIN"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

azul "Descargando $NOMBRE $VERSION…"
if ! curl -fL --progress-bar -o "$TMP/$APP" "$URL"; then
    rojo "No se ha podido descargar:"
    gris "$URL"
    echo "Comprueba la conexión o pásale una versión con --version vX.Y.Z"
    exit 1
fi
chmod +x "$TMP/$APP"

# --------------------------------------------------------------------- icono
ICONO_OK=0
mkdir -p "$DESTINO_ICONOS"
azul "Extrayendo el icono…"
if ( cd "$TMP" && ./"$APP" --appimage-extract >/dev/null 2>&1 ); then
    CANDIDATO="$(find "$TMP/squashfs-root" -maxdepth 3 -type f -name '*.png' -size +30k 2>/dev/null | head -1)"
    if [ -n "${CANDIDATO:-}" ] && cp "$CANDIDATO" "$DESTINO_ICONOS/$APP.png" 2>/dev/null; then
        ICONO_OK=1
    fi
fi
if [ "$ICONO_OK" != "1" ]; then
    # Reserva: el icono del propio repositorio, si estamos dentro de él
    RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
    if [ -f "$RAIZ/desktop/resources/icon.png" ]; then
        cp "$RAIZ/desktop/resources/icon.png" "$DESTINO_ICONOS/$APP.png" && ICONO_OK=1
    fi
fi
[ "$ICONO_OK" = "1" ] || gris "Sin icono (se usará el genérico)."

# --------------------------------------------------------------------- binario
mv "$TMP/$APP" "$DESTINO_BIN/$APP"
chmod +x "$DESTINO_BIN/$APP"
verde "Instalado en $DESTINO_BIN/$APP"

case ":$PATH:" in
    *":$DESTINO_BIN:"*) ;;
    *) gris "Aviso: $DESTINO_BIN no está en el PATH. Añádelo para lanzarla desde la terminal." ;;
esac

# -------------------------------------------------------------------- lanzador
mkdir -p "$DESTINO_APPS"
ICONO_LINEA="Icon=$APP"
[ "$ICONO_OK" = "1" ] && ICONO_LINEA="Icon=$DESTINO_ICONOS/$APP.png"

cat > "$DESTINO_APPS/$APP.desktop" <<DESKTOP
[Desktop Entry]
Type=Application
Name=$NOMBRE
Comment=Agenda personal con mascota, sin registro
Exec=$DESTINO_BIN/$APP %U
$ICONO_LINEA
Terminal=false
Categories=Office;Utility;
Keywords=agenda;calendario;habitos;notas;
StartupWMClass=$APP
DESKTOP
chmod +x "$DESTINO_APPS/$APP.desktop"
command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$DESTINO_APPS" >/dev/null 2>&1 || true
verde "Lanzador creado: aparece en el menú como «$NOMBRE»."

# ----------------------------------------------------------------------- FUSE
if ! ldconfig -p 2>/dev/null | grep -q libfuse.so.2; then
    gris "Nota: no veo libfuse2. Si la app no arranca, ejecuta:"
    gris "   sudo pacman -S --needed fuse2     (Arch/Garuda)"
    gris "   o usa: $DESTINO_BIN/$APP --appimage-extract-and-run"
fi

if [ "$LANZAR" = "1" ]; then
    azul "Abriendo $NOMBRE…"
    exec "$DESTINO_BIN/$APP"
fi

verde "¡Listo! Abre «$NOMBRE» desde el menú o ejecuta: $APP"
