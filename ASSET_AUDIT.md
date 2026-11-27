# Crossover/Opal Cave asset cleanup audit

## Search results from the supplied source

- Filename search under `public/` for names containing crossover, Backrooms, NetRunner, Virus-Code, Chrome-Soldier, or crossover-related terms returned **no matching public asset files** in the checked tree.
- The active stage registries contained Opal Cave entries in `stages.js`, `stageBackdrops.js`, `renderer.js`, `stageBackgrounds.js`, `stageMaterials.js`, and `PlatformFighter.jsx`. The update overlay removes those stage/layout/backdrop/material entries.
- The crossover catalog is retired by replacing `crossovers.js` with empty, compatibility-safe exports. The character registry builds crossover characters from that catalog, so it now creates none.
- Legacy saved crossover ownership/equips/unlock IDs are filtered in the replacement `Game.jsx` on progress normalization/load.
- The shop/equip crossover UI paths are disabled/removed in the replacement files; renderer crossover color/custom-part/name overlays are removed from the replacement `PlatformFighter.jsx`.

## Deliberately not deleted

No asset files were deleted by this patch. A filename/content search is not sufficient proof that a file is exclusively crossover-specific; shared textures, generic effects, or character art could be reused. The package removes stage registries and runtime crossover catalog access instead. A complete deletion audit requires opening each candidate file and verifying references in every asset registry, save format, and compiled output.

## Residual references

Some source modules retain import/call sites to the compatibility API or legacy progress fields. They now resolve to empty/null functions and are not an active crossover catalog, but these residual references should be removed in a later source cleanup pass if desired. The checked-in `dist/` build artifact is stale until the project is rebuilt; do not deploy it as-is after applying this source overlay.
