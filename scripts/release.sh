#!/bin/sh
# Makes a release: checks everything, tags the version and puts the package on
# GitHub with its notes from CHANGELOG.md. It asks before anything leaves this
# computer. The docs name the package's address, so publish them after it.
#   1. Write the version in packages/ui/package.json, and what changed in CHANGELOG.md.
#   2. bun run agents, and commit.
#   3. bun run release
#   4. bun run docs:publish
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
version=$(bun -e 'console.log((await Bun.file("packages/ui/package.json").json()).version)')
tag="v$version"
stop() { echo "$1" >&2; exit 1; }
[ -z "$(git status --porcelain)" ] || stop "Commit your changes first."
[ "$(git branch --show-current)" = main ] || stop "Releases are made from main."
git rev-parse -q --verify "refs/tags/$tag" >/dev/null && stop "$tag exists. Write the next version in packages/ui/package.json."
notes=$(mktemp)
trap 'rm -f "$notes"' EXIT
VERSION="$version" bun -e 'const part = (await Bun.file("CHANGELOG.md").text()).split(/^## /m).find(p => p.split("\n")[0].trim() === process.env.VERSION); if (!part) { console.error(`CHANGELOG.md has nothing about ${process.env.VERSION}.`); process.exit(1) } console.log(part.split("\n").slice(1).join("\n").trim())' > "$notes"
./scripts/check.sh
bun docs/check.ts
./scripts/pack.sh --try
echo
cat "$notes"
echo
printf 'Push main and release Lightspeed %s on GitHub? [y/N] ' "$version"
read -r yes
[ "$yes" = y ] || stop "Nothing was released."
git tag -a "$tag" -m "Lightspeed $version"
git push origin main "$tag"
gh release create "$tag" "dist/lightspeed-ui-$version.tgz" --title "Lightspeed $version" --notes-file "$notes"
echo "Now publish the docs: bun run docs:publish"
