#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
TARGET="${1:-.}"
DRY="${2:-}"
if [[ "$TARGET" == "--dry-run" ]]; then TARGET="."; DRY="--dry-run"; fi
TARGET="$(cd "$TARGET" && pwd)"
[[ -f "$TARGET/package.json" ]] || { echo "package.json not found at $TARGET; refusing." >&2; exit 2; }
mapfile -t FILES < <(find "$HERE/replacement_files" -type f -printf '%P\n' | sort)
NEW_FILES=(announcerVoice.js stageClipboard.js)
for f in "${FILES[@]}"; do
  if [[ ! -f "$TARGET/$f" && ! " ${NEW_FILES[*]} " =~ " $f " ]]; then echo "Missing destination file: $f; refusing to partially install." >&2; exit 2; fi
done
if [[ "$DRY" == "--dry-run" ]]; then echo "Would replace ${#FILES[@]} files in $TARGET:"; printf '  %s\n' "${FILES[@]}"; exit 0; fi
STAMP="$(date +%Y%m%d_%H%M%S)"
BACKUP="$TARGET/update_backup_sections_01_09_$STAMP"
mkdir -p "$BACKUP"
for f in "${FILES[@]}"; do
  mkdir -p "$TARGET/$(dirname "$f")"
  if [[ -f "$TARGET/$f" ]]; then mkdir -p "$BACKUP/$(dirname "$f")"; cp -p "$TARGET/$f" "$BACKUP/$f"; fi
  cp -p "$HERE/replacement_files/$f" "$TARGET/$f"
done
echo "Replaced ${#FILES[@]} files. Backup created: $BACKUP"
echo "Run: bash VALIDATE.sh '$TARGET'"
