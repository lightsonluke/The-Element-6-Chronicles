# The Chronicles — Update Package, Sections 01–09

This is a **source overlay**, not a full copy of the repository. It includes replacement files, installer/validation/rebuild scripts, a source audit, inventories and tests.

## Apply
1. Back up your project separately first.
2. Extract this ZIP to a temporary folder.
3. Preview: `bash INSTALL_UPDATE.sh /path/to/project --dry-run`.
4. Apply: `bash INSTALL_UPDATE.sh /path/to/project` (the script also backs up each replaced file).
5. Validate syntax/smoke tests: `bash VALIDATE.sh /path/to/project`.
6. Install project dependencies using the project's lockfile. Then run `bash REBUILD_SAFE.sh /path/to/project` to rebuild `dist` with a backup of the previous build.

The installer does not delete assets or files. It adds `announcerVoice.js` and replaces the other listed files.

## Changes in this package

- **01 Stage Editor:** bounded snapshots (up to 60 history states), Undo/Redo buttons and shortcuts, duplicate/copy/paste (including validated clipboard JSON import from another editor instance), stage name/icon undo, searchable/selectable hierarchy for platforms, hazards, items, freehand and spawn points, a ~30 FPS editor redraw cap, and selection alignment/distribution controls (left/center/right, top/middle/bottom, horizontal/vertical distribution). Still not a full redesign: artwork library, inspector, groups/layers, and unsaved-playtest preservation remain incomplete.
- **02 Online:** adds cleanup for online message subscriptions in soccer, volleyball, baseball, dodgeball, and Banger. Not a full online mode reliability repair or multi-client test.
- **03 Modes:** includes source-derived mode, stage, sport and online component inventories and test matrices. No mode-wide test pass claimed.
- **04 Performance:** Stage Editor redraw throttling only. No whole-game profiling or cross-browser tests.
- **05 Sports:** volleyball bump/set/spike/dive use dedicated procedural posture states instead of generic fighter-attack poses. No new authored animation artwork; online replication still unverified.
- **06 About:** rewritten to use `The Chronicles` as game title and `Element Six` as developer, with conservative feature description.
- **07 Audio:** existing procedural audio retained; UI hover/click cooldowns reduce sound stacking. No complete recorded sound pack or interaction audit.
- **08 Announcer:** mode/menu event announcements, stale utterance cancellation, toggle and independent volume control. Browser speech synthesis only; voice/pitch availability varies and is not a studio recording.
- **09 Crossovers:** empty compatibility API, save normalization removes crossover ownership/equips/unlock IDs, crossover shop/equip UI paths are disabled, crossover rendering is removed, and Opal Cave stage/backdrop/material/layout entries are removed. No assets are bulk-deleted because no crossover-exclusive files were safely identified.

## Verification limits
The included validation checks syntax and mocked crossover/announcer behavior. It does not replace the production build, lint, browser/gameplay playthroughs, two-client online tests, long-session profiling, or visual/audio review. See `SOURCE_AUDIT.md` and `TEST_MATRIX.md` for specifics. **This package does not truthfully claim that all nine sections meet every acceptance criterion.**

### Latest incremental fix
Announcer default volume now correctly starts at 80% when no preference has been saved; explicit 0 still mutes. This is covered by the mocked announcer smoke test.

## Latest corrections included
- Removed dead crossover-shop/equip UI code instead of leaving hidden false-conditional branches; legacy progress cleanup and the empty compatibility API remain.
- Announcer volume now defaults to audible 80% when no setting exists (previously `Number(null)` could mute it). Explicit 0 still mutes.
- Verified installer application to a test copy and reran the package validator on that installed copy.

## Not completed / not claimed
The spec is a multi-section full overhaul. This is still an overlay with partial implementations. The Stage Editor has not been rebuilt to the complete new library/inspector/layers/save/playtest specification; online modes are not comprehensively root-cause repaired or tested in multi-client sessions; mode-wide launch/play/finish/cleanup testing and full profiling are not complete; authored sports animation art, a finished recorded announcer voice, and a full recorded SFX library are not included. A production build cannot be checked because project dependencies are not installed and network access to the package registry failed earlier.
