#!/bin/sh
# Builds the docs and replaces the gh-pages branch, which GitHub Pages serves.
# It runs on your computer because the demos need Exact.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
remote=$(git -C "$root" remote get-url origin)
name=$(git -C "$root" config user.name)
email=$(git -C "$root" config user.email)
# The docs tell people to install the package from its release, so that has to be there first.
package=$(bun -e 'console.log((await import(process.argv[1])).tarball)' "$root/docs/releases.ts")
if ! curl -fsIL -o /dev/null "$package"; then
  echo "$package isn't there yet. Release it first: bun run release" >&2
  exit 1
fi
BASE=/lightspeed bun "$root/docs/build.ts"
site=$(mktemp -d)
trap 'rm -rf "$site"' EXIT
cp -R "$root/docs/dist/." "$site"
cd "$site"
git init -q -b gh-pages
git add -A
git -c user.name="$name" -c user.email="$email" commit -qm "Publish the docs"
git push -f "$remote" gh-pages
