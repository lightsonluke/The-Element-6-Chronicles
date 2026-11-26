# Element 6 — attack rebuild v2 (675 moves, exact reference) + power abilities (77)

## What changed from the last package
- Attacks are now generated straight from your reference doc (Element_6_Chronicles_Generations_1-5_Movesets.txt):
  exact move names, and the real action verb in each move's own text picks the pose/hitbox (no more every
  character sharing the same few templates).
- Hitboxes are roughly 2x the size/reach of the previous pass, specifically to fix "too hard to land."
- Weapons are now distinct per type (sword, katana, dagger, hammer, staff, bow, shield, trident, scythe, whip,
  spear, dual-wield) and are only drawn/used on a move when THAT move's own text calls for a weapon — except
  Itto and Purple, who are hard-forced to a katana on all 9 slots per the special rule.
- Every move, including Recovery, now has a real hitbox. Recovery is also truly directional: it reads the
  held stick live during the move (steerable up/diagonal/side), not a fixed animation.
- The "explosion/shockwave/column" flavor text is now a real layered elemental burst (radial-gradient ring,
  beam, ground wave, or arc) riding on top of the strike — same hit-stage as the limb, so it's one hit, just
  far more forgiving to land.
- Power-ability visuals were redrawn with radial gradients and particle shards instead of flat shapes.

## Install
Copy everything in `src/` into your game's `src/` folder.
- NEW: mvRefData.js, mvHitKit.js, mvBurstArt.js, mvWeaponArt.js, mvAutoKit.js, mvMoves.js, mvArtPhys.js,
  mvPower.js, mvPowerKit.js, mvPowerFam.js, mvPowerDefs1/2/3.js, mvPowerArt.js
- REPLACE: fighter.js, mvBuild.js, mvKB.js, mvEngine.js, PlatformFighter.jsx (small, marked patches — reapply
  by hand if your copies have since changed)

## Verified this round (via stand-ins for files I don't have — character data, gen*AttackAnims.js, botAI.js, etc.)
- All 675 moves build with no missing/NaN shapes; every multi-hit stage goes live.
- Spot-checked 56/56 move activations across 8 characters (incl. Itto, Purple, a Hammer, a Shield user) all
  land a hit at some distance.
- Itto and Purple: confirmed katana on all 9 slots each.
- Counter-stance moves (Ogata Side Sig, Cobalt/Grey Down Sig) only show a hitbox when an attack actually lands
  during the brace — confirmed with a real incoming attack.
- Directional recovery: confirmed steering left/right/up changes the landing spot, with the hitbox active
  throughout.
- Full power-ability suite (77 abilities, structural + mechanic tests) still passes.

## Known gaps (honest, not hidden)
- Not seen rendered in the real game; verified numerically only.
- 11 characters' reference text never mentions their listed weapon in any of their 9 moves (e.g. Thunder Hero,
  Renji, Hana) — per the reference's own note that weapons appear "in only a small portion" of attacks, I did
  not force one in; flag this if you want them drawn holding it anyway.
- Hero Codex / Meet the Characters: not wired. Read exact names from `MOVE_NAMES` in mvMoves.js.
- The grab/throw-style moves are a short palm hit + throw animation, not a true held grab.
