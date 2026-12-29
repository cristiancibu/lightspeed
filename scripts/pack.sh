#!/bin/sh
# Makes the file that `bun add` installs, in dist/. With --try, it also makes an
# app with it in a folder of its own, installs it again and removes the folder.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
version=$(bun -e 'console.log((await Bun.file(process.argv[1]).json()).version)' "$root/packages/ui/package.json")
file="$root/dist/lightspeed-ui-$version.tgz"
mkdir -p "$root/dist"
rm -f "$file"
(cd "$root/packages/ui" && bun pm pack --quiet --destination "$root/dist" >/dev/null)
echo "$file"
if [ "${1:-}" = --try ]; then
  app=$(mktemp -d)
  trap 'rm -rf "$app"' EXIT
  cd "$app"
  bun add "$file" >/dev/null 2>&1
  bun run lightspeed new >/dev/null
  bun run lightspeed theme --accent "#2563eb" >/dev/null
  rm -rf node_modules
  bun install >/dev/null 2>&1
  # The install put the theme back in.
  ! cmp -s "$root/packages/ui/ui.forma" node_modules/@lightspeed/ui/ui.forma || { echo "The theme is gone after an install." >&2; exit 1; }
  printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | bun node_modules/@lightspeed/ui/cli/index.ts mcp | grep -q get_components
  echo "It installs in a new app, keeps its theme and answers agents."
fi
