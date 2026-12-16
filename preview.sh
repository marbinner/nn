#!/bin/sh
# Build the website from the sources in site/, then open one page.
#   ./preview.sh            opens the framework (index.html)
#   ./preview.sh examples   opens the canonical examples (examples.html)
set -eu
cd "$(dirname "$0")"

[ -d site/node_modules/katex ] || (cd site && npm install --no-audit --no-fund --silent)
node site/build.mjs
xdg-open "$PWD/${1:-index}.html"
