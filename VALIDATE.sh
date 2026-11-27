#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
TARGET="${1:-.}"
node "$HERE/tests/validate_package.cjs"
node "$HERE/tests/smoke_crossover_announcer.mjs"
# Static stage-removal check for active overlay files.
if grep -R -n -i 'opalcave\|Opal Cave' "$HERE/replacement_files/stages.js" "$HERE/replacement_files/stageBackdrops.js" "$HERE/replacement_files/stageBackgrounds.js" "$HERE/replacement_files/stageMaterials.js" "$HERE/replacement_files/renderer.js" "$HERE/replacement_files/PlatformFighter.jsx"; then
  echo "Opal Cave stage references remain in active overlay." >&2; exit 1
fi
# If the installed project is supplied, its dependency-backed checks are offered but not forced here.
if [[ -f "$TARGET/package.json" ]]; then
  echo "Project target detected: $TARGET"
  echo "For full verification after dependencies are installed, run npm run build and npm run lint from the project root."
fi
# Ensure the new selection layout controls are present in the packaged editor.
if ! grep -q 'const alignSelection' "$HERE/replacement_files/StageEditor.jsx" || ! grep -q 'const distributeSelection' "$HERE/replacement_files/StageEditor.jsx"; then
  echo "Stage Editor alignment/distribution helpers missing." >&2; exit 1
fi
