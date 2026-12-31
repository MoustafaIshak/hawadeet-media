#!/bin/bash
# rebuilds e3.min.js after a change in e3.js (needs npm; not needed for normal runs)
D=$(cd "$(dirname "$0")"; pwd); mkdir -p /tmp/e3b && cd /tmp/e3b && [ -d node_modules/three ] || (npm init -y >/dev/null && npm i three esbuild >/dev/null 2>&1)
cp $D/e3.js . && npx esbuild e3.js --bundle --minify --format=iife --outfile=$D/e3.min.js --log-level=error
