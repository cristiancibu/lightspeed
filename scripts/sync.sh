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
# The app's own look, if it has chosen one.
if [ -f "$app/lightspeed.theme.json" ]; then bun "$dest/theme/cli.ts" "$app"; fi
