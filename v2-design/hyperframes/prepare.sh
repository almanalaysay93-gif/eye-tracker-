#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
grep -v "url(" ../../src/styles/tokens.css > tokens.css
cp ../../node_modules/three/build/three.{module,core}.js .
cp ../../node_modules/gsap/dist/gsap.min.js .
../../node_modules/.bin/esbuild ../../src/features/magazine/webgl/sampaguita.ts --bundle --external:three --format=iife --global-name=Garden --minify --outfile=flowers.js
sed -i 's|import("three")|import("./three.module.js")|' flowers.js
# Offline composition only. The host seeks each frame. Disable Three's autonomous
# animation and asynchronous shader polling in this generated renderer copy.
sed -i -e 's/performance.now()/1000 * window.__timelines.garden.time()/g' \
  -e 's/context.requestAnimationFrame( onAnimationFrame )/null/g' \
  -e 's/setTimeout( checkMaterialsReady, 10 );/throw new Error("Use synchronous shader compilation in the composition");/g' three.module.js
