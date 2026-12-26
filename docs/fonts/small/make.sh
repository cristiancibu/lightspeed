#!/bin/sh
# Makes the small fonts beside this file: only the characters that the docs use.
# build.ts puts them in fonts.css. Run it again after a change of `common` there.
set -eu
cd "$(dirname "$0")"
common=$(sed -n 's/^const common = "\(.*\)"$/\1/p' ../../build.ts)
for font in ../Inter-Regular.woff2 ../Inter-Medium.woff2 ../Inter-SemiBold.woff2 ../demo/Inter-ExtraBold.ttf ../JetBrainsMono-Regular.woff2 ../JetBrainsMono-Medium.woff2; do
  name=$(basename "$font"); uvx --from 'fonttools[woff]' pyftsubset "$font" --unicodes="$common" --layout-features+=tnum --flavor=woff2 --output-file="${name%.*}.woff2"
done
