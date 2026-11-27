# Incremental implementation notes

## Stage Editor selection layout tools
- Added six bounding-box alignment actions: left, center-X, right, top, center-Y, bottom.
- Added horizontal and vertical distribution actions (requires at least three selected objects).
- Position offsets are applied to platforms, hazards, items, and freehand strokes; moving hazard/freehand motion origins are shifted along with the entity.
- Existing geometry/material/motion properties are preserved during transforms.

## Verification
- Package validator reported 23 replacement overlay files checked, 0 syntax errors, and crossover/announcer smoke tests passed before this increment.
- Re-run `bash VALIDATE.sh /path/to/project` after installing this package. Full build and gameplay test are not verified in this environment.

## 2026-11-27 incremental implementation
- Added `stageClipboard.js`, a size-limited, type-allowlisted JSON clipboard decoder for copying/pasting stage selections between editor instances.
- Stage Editor Ctrl/Cmd+V now attempts validated system clipboard import, then falls back to its in-editor clipboard when clipboard permissions are unavailable.
- Added clipboard decoder smoke assertions (valid platform/freehand, invalid JSON, unsupported kind, oversized input).
- Re-ran syntax and smoke validation: 24 replacement JS/JSX files, 0 syntax errors; crossover/announcer/clipboard smoke checks passed.

### Additional verified fix (2026-11-27)
- Fixed announcer volume initialization: an absent localStorage preference previously converted `null` to numeric `0` and muted the announcer. Missing preference now defaults to 80%; explicit `0` remains mute.
- Added mocked TTS tests for missing preference and explicit zero volume.

### Crossover UI cleanup
- Removed the retired crossover shop section and retired crossover equip tab JSX rather than leaving those blocks behind as permanently false branches.
- Removed the crossover shop import and the crossover preview wiring from EquipScreen; preview now uses the original character color/skin/accessory layers only.
- Legacy progress is still sanitized in Game.jsx and the empty compatibility API remains so old saves cannot re-enable removed content.
- Validated JSX/JS syntax and the crossover-retirement/announcer/clipboard smoke test after cleanup.
