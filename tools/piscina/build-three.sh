#!/usr/bin/env bash
# Rebuilds piscina/vendor/three.min.js: three.js plus the two add-ons the pool
# scene uses (OrbitControls, mergeGeometries), as one ES module with no
# requests to other servers. Needs Node.js and network access to npm.
#   tools/piscina/build-three.sh            # the version below
#   tools/piscina/build-three.sh 0.188.0    # another version
set -euo pipefail

version="${1:-0.187.0}"
here="$(cd "$(dirname "$0")" && pwd)"
out="$here/../../piscina/vendor/three.min.js"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# Every THREE name used by the scene must be exported by the entry point.
missing="$(grep -rhoE "THREE\.[A-Za-z0-9_]+|^const \{[^}]*\} = THREE" "$here/../../piscina/js" \
  | grep -oE "[A-Za-z0-9_]+" | grep -vxE "THREE|const" | sort -u \
  | while read -r name; do grep -qwF "$name" "$here/three-entry.js" || echo "$name"; done)"
if [ -n "$missing" ]; then
  echo "Add these names to tools/piscina/three-entry.js:" $missing >&2
  exit 1
fi

cp "$here/three-entry.js" "$work/entry.js"
cd "$work"
npm init -y >/dev/null
npm install --no-audit --no-fund "three@$version" esbuild >/dev/null
npx esbuild entry.js --bundle --format=esm --minify --legal-comments=eof --outfile="$out"
echo "three.js $version → $out ($(wc -c < "$out") bytes)"
