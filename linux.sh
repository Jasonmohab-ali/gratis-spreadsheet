#!/bin/sh
set -eu
cd "$(dirname "$0")"
name=$(node --input-type=module -e "import {app} from './frontend/app/config.mjs';console.log(app.repo)")
title=$(node --input-type=module -e "import {app} from './frontend/app/config.mjs';console.log(app.title)")
: "${NATIVE_SDK_PATH:?Stel NATIVE_SDK_PATH in op de map van vercel-labs/native}"
if [ "${1:-}" != "--reuse-web" ];then
 npm ci --prefix editor
 npm ci --prefix frontend
 npm run build --prefix frontend
fi
test -f frontend/out/index.html
omzetter=kantoor-xlsx
npm ci --prefix mcp/scriptc --include=dev --ignore-scripts --include=optional
npm run build --prefix mcp/scriptc
npm test --prefix mcp/scriptc
sdk=$(mktemp -d)
trap 'rm -rf "$sdk"' EXIT
cp -R "$NATIVE_SDK_PATH/src" "$sdk/"
patch -s --fuzz=0 -p1 -d "$sdk" < linux-downloads.patch
zig build -j2 -Dnative-sdk-path="$sdk" -Doptimize=ReleaseFast -Dtrace=off
rm -rf "$sdk"
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
base="$stage/opt/$name"
mkdir -p "$base/frontend" "$stage/usr/bin" "$stage/usr/share/applications" "$stage/usr/share/icons/hicolor/512x512/apps" "$stage/DEBIAN"
cp "zig-out/bin/$name" "$base/"
patchelf --set-rpath '' "$base/$name"
patchelf --remove-rpath "$base/$name"
strip --strip-debug "$base/$name"
cp -r frontend/out "$base/frontend/"
rm -rf "$base/frontend/out/offline-data"
cp LICENSE LICENSE-NATIVE NOTICE.md "$base/"
install -m 755 "mcp/scriptc/dist/$omzetter" "$stage/usr/bin/$omzetter"
mkdir -p "$stage/usr/share/doc/$name"
cp mcp/scriptc/dist/SCRIPTC-LICENTIES.txt "$stage/usr/share/doc/$name/"
cp frontend/public/icon-512.png "$stage/usr/share/icons/hicolor/512x512/apps/$name.png"
cat >"$stage/usr/bin/$name" <<SCRIPT
#!/bin/sh
set -eu
if [ "\${1:-}" = --omzetten ]; then
  shift
  exec /usr/bin/$omzetter "\$@"
fi
cd /opt/$name
unset NATIVE_SDK_FRONTEND_URL
export XDG_DATA_HOME="\${XDG_DATA_HOME:-\$HOME/.local/share}/$name"
export XDG_CACHE_HOME="\${XDG_CACHE_HOME:-\$HOME/.cache}/$name"
exec ./$name
SCRIPT
chmod 755 "$stage/usr/bin/$name"
cat >"$stage/usr/share/applications/$name.desktop" <<DESKTOP
[Desktop Entry]
Type=Application
Name=$title
Exec=$name
Icon=$name
Terminal=false
Categories=Office;
DESKTOP
cat >"$stage/DEBIAN/control" <<CONTROL
Package: $name
Version: 0.2.0
Architecture: $(dpkg --print-architecture)
Maintainer: Jason Mohab-Ali <32332978+Jasonmohab-ali@users.noreply.github.com>
Depends: libgtk-4-1, libwebkitgtk-6.0-4, libjavascriptcoregtk-6.0-1, libsoup-3.0-0
Description: $title voor Linux
 Nederlandse editor met lokale opslag, zonder account.
Homepage: https://github.com/Jasonmohab-ali/$name
CONTROL
mkdir -p zig-out
dpkg-deb --root-owner-group -Zxz -z4 --build "$stage" "zig-out/$name.deb"
