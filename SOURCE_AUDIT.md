# Source audit and implementation status

Audit basis: supplied game source ZIP and supplied nine-section update specification. Overlay files replace files at the project root.

| Section | Files touched | Status |
|---|---|---|
| 01 Stage Editor | StageEditor.jsx | Partial. History, duplicate, hierarchy, and redraw throttling; full new architecture and artwork library not done. |
| 02 Online | SoccerFighter.jsx, VolleyballGame.jsx, BaseballGame.jsx, DodgeballGame.jsx, BangerGame.jsx | Targeted message-listener cleanup only. Complete online lifecycle, synchronization, results, reconnection, ratings, and two-client tests remain. |
| 03 Mode restoration | GAME_MODE_INVENTORY.md, STAGE_INVENTORY.md, TEST_MATRIX.md | Inventory/checklist; all mode-by-mode tests pending. |
| 04 Performance/crashes | StageEditor.jsx | Editor redraw throttle only; full game performance audit is pending. |
| 05 Sports animations | VolleyballGame.jsx, renderer.js | Procedural volleyball action poses added. Other sports and online replication still need review. |
| 06 About | AboutTheGame.jsx | Source copy implemented; should be rechecked against complete mode inventory once all unfinished modes are audited. |
| 07 Sound effects | sfx.js | Existing generated sounds plus cooldown. No full sound asset pack or audit. |
| 08 Announcer | announcerVoice.js, Settings.jsx, MainMenu.jsx, ModeSelect.jsx | Browser TTS with setting toggle and voice volume. No final studio/generated voice recording. |
| 09 Crossover removal | crossovers.js, Game.jsx, Shop.jsx, EquipScreen.jsx, PlatformFighter.jsx, stages.js, stageBackdrops.js, stageBackgrounds.js, stageMaterials.js, renderer.js | Retired catalog/rendering/UI and save cleanup; complete references/assets audit remains. |

## Passed checks
- Package ZIP integrity (after packaging).
- JavaScript syntax checks for overlay `.js` files.
- TypeScript JSX transpile/parser checks for overlay `.jsx` files.
- Mocked browser announcer smoke test and crossover API test.
- Installer dry run and install into a separate copied source tree.
- Static checks that Opal Cave is absent from active overlay stage registry/render/layout files.

## Not verified
- `npm run build`, lint, typecheck with project dependencies, or actual runtime (dependencies unavailable in this environment).
- Real browser gameplay, all-mode offline and online completion, two-client synchronization, reconnection/disconnect scenarios, supported browser/device matrix, long-session memory/performance, art review, and production audio review.
- The source project `dist/` is a stale compiled build until rebuilt after this overlay; do not deploy it unchanged.
