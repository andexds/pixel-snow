#!/bin/sh
# Collects the public site into dist/ for pixelsnow.anashk.in.
set -e
cd "$(dirname "$0")"
rm -rf dist
mkdir -p dist/library
cp index.html dist/
node build-en-page.mjs dist/index.html dist/index.en.html
cp -R site assets dist/
cp library/pixel-snow.js library/pixel-snow.d.ts dist/library/
find dist -name '.DS_Store' -delete
echo "dist ready: $(du -sh dist | cut -f1)"
