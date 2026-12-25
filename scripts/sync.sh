#!/bin/sh
# Copies packages/ui into the gallery. Exact's web build refuses sources that
# resolve outside the app directory, and bun links local packages.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
dest="$root/apps/gallery/node_modules/@lightspeed/ui"
mkdir -p "$dest"
rsync -a --delete "$root/packages/ui/" "$dest/"
