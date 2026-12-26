#!/bin/sh
# Builds the docs and replaces the gh-pages branch, which GitHub Pages serves.
# It runs on your computer because the demos need Exact.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
remote=$(git -C "$root" remote get-url origin)
name=$(git -C "$root" config user.name)
email=$(git -C "$root" config user.email)
BASE=/lightspeed bun "$root/docs/build.ts"
site=$(mktemp -d)
trap 'rm -rf "$site"' EXIT
cp -R "$root/docs/dist/." "$site"
cd "$site"
git init -q -b gh-pages
git add -A
git -c user.name="$name" -c user.email="$email" commit -qm "Publish the docs"
git push -f "$remote" gh-pages
