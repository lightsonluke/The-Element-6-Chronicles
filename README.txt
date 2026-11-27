FIX FOR VITE BUILD ERROR: drawPlayerStatusIndicator missing export

Replace the game's ROOT renderer.js with the renderer.js included here.
This file is taken from the exact uploaded The-Element-6-Chronicles-main.zip repository,
not from the previous broken renderer patch. It includes:
  export function drawPlayerStatusIndicator(...)
which is required by StoryBattle.jsx.

Keep renderer.js at the repository root. Do not copy it into a nested directory.

This package only restores renderer.js. It does not include the whole game.
