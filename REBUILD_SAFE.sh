#!/usr/bin/env bash
set -euo pipefail
TARGET="${1:-.}"
TARGET="$(cd "$TARGET" && pwd)"
[[ -f "$TARGET/package.json" ]] || { echo "package.json missing: $TARGET" >&2; exit 2; }
[[ -d "$TARGET/node_modules" ]] || { echo "Dependencies are not installed. Install from the project's lockfile first, then rerun this script." >&2; exit 2; }
STAMP="$(date +%Y%m%d_%H%M%S)"
if [[ -d "$TARGET/dist" ]]; then
  cp -a "$TARGET/dist" "$TARGET/dist_backup_before_sections_01_09_$STAMP"
fi
if (cd "$TARGET" && npm run build); then
  echo "Build passed. The dist directory was rebuilt from the patched source."
else
  echo "Build failed. The previous dist backup is retained; restore it manually if the failed build changed dist." >&2
  exit 1
fi
