#!/bin/sh
# Checks an app for Android, and with --build makes its APK, and with --install
# puts that on the running emulator or phone and opens it. The gallery and the
# showcase keep the platform's own sliders, so this works on a copy of the app
# that lists Android in its app.json, in .android/ here.
#   scripts/android.sh [gallery|showcase] [--build] [--install]
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
name=gallery
build=false
install=false
for arg in "$@"; do
  case "$arg" in
    --build) build=true ;;
    --install) build=true; install=true ;;
    -*) echo "There is no option $arg." >&2; exit 2 ;;
    *) name=$arg ;;
  esac
done
from="$root/apps/$name"
app="$root/.android/$name"
if [ ! -f "$from/app.contract" ]; then
  echo "$from has no app.contract, so it is not an Exact app." >&2
  exit 1
fi
mkdir -p "$app"
rsync -a --delete --exclude .exact --exclude dist --exclude node_modules "$from/" "$app/"
bun -e 'const fs = require("fs"); const f = process.argv[1]; const a = JSON.parse(fs.readFileSync(f, "utf8")); a.host = { ...a.host, android: { ...(a.host || {}).android } }; fs.writeFileSync(f, JSON.stringify(a, null, 2) + "\n")' "$app/app.json"
"$root/scripts/sync.sh" "$app"
cd "$app"
exact check android
if [ -f android.test.contract ]; then exact test android.test.contract; fi
if $build; then exact build android --profile app-drop; fi
if $install; then
  adb=${ANDROID_HOME:-$HOME/Library/Android/sdk}/platform-tools/adb
  id=$(bun -e 'const a = JSON.parse(require("fs").readFileSync("app.json", "utf8")); console.log(a.host.android.applicationId || a.app.id.replaceAll("-", "_"))')
  "$adb" install -r .exact/build/android/app.apk
  "$adb" shell am start -n "$id/exact.android.ExactActivity"
fi
