#!/bin/sh
# Copies packages/ui into an Exact app: the gallery, or the folder you name.
# Exact's web build refuses sources that resolve outside the app directory, and
# bun links local packages.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
app=${1:-"$root/apps/gallery"}
if [ ! -f "$app/app.contract" ]; then
  echo "$app has no app.contract, so it is not an Exact app." >&2
  exit 1
fi
dest="$app/node_modules/@lightspeed/ui"
mkdir -p "$dest"
rsync -a --delete "$root/packages/ui/" "$dest/"
# Exact has no way to write a part for one platform, and refuses the platform's
# own slider anywhere in an app that runs on Android. An app that lists Android
# under `host` in its app.json gets the drawn ones instead, on every platform.
if [ -f "$app/app.json" ] && bun -e 'const a = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")); process.exit(a.host && a.host.android ? 0 : 1)' "$app/app.json"; then
  cp -R "$dest/android/components/." "$dest/components/"
fi
rm -rf "$dest/android"
# The app's own look, if it has chosen one.
if [ -f "$app/lightspeed.theme.json" ]; then bun "$dest/theme/cli.ts" "$app"; fi
