#!/bin/sh
# Syncs the library, then checks the showcase and the gallery on each supported
# platform and tests them. Android is checked on a copy that lists Android.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
"$root/scripts/sync.sh"
bun test "$root/packages/ui/theme"
bun "$root/docs/agents.ts" --check
"$root/scripts/sync.sh" "$root/apps/showcase"
cd "$root/apps/showcase"
for host in web ios macos; do exact check "$host"; done
exact test
cd "$root/apps/gallery"
for host in web ios macos; do exact check "$host"; done
exact test
exact test forms.test.contract
exact test overlays.test.contract
exact test data.test.contract
exact test more.test.contract
exact test blocks.test.contract
"$root/scripts/android.sh" showcase
"$root/scripts/android.sh" gallery
