// mvAutoKit.js — builds every character's nine-move kit straight from mvRefData.js (the exact reference text).
//
// For each move: (1) the exact name is kept, (2) the real action verb in the description picks a big, forgiving
// hitbox on the actual striking part, (3) the character's own weapon is only drawn+used when THIS move's text
// says so (except Purple and Itto, whose special rule is every slot is a katana technique), (4) the
// "explosion / shockwave / column" flavor becomes a real elemental burst layered on the strike (sharing the
// same hit-stage, so it only ever counts as one hit — it just makes the move much easier to land), (5) every
// slot — signatures through recovery — gets this treatment; recovery also gets a true, steerable direction
// (read live from the held stick) and its own hitbox instead of being a bare animation.
import { P, GUARD } from './mvCore.js';
import { KB } from './mvKB.js';
import { fist, palm, foot, shin, knee, elbow, shoulder, weapon, weaponTip, trail, burstRing, burstCol, burstGnd, burstArc } from './mvHitKit.js';
import { skinFor } from './mvBurstArt.js';
import { REF } from './mvRefData.js';

const K = (at, p, e) => ({ at, p, e });
const END = (p = GUARD, t = 2.35) => [K(t, p, 'io'), K(3, GUARD, 'io')];
const AIR = (o = {}) => P({ lean: 6, hip: -1.1, nf: { a: -50, l: 1.0 }, ff: { a: -70, l: 1.0 }, nh: { a: 40, l: 0.5 }, fh: { a: 140, l: 0.5 }, ...o });
const LIGHT = { bkb: 1.6, kbg: 0.006, g: 5, a: 7, hs: 8 };
const H = (slot, o = {}) => ({ ...(KB[slot] || KB.sh), hs: 12, ...o });
const SIG = (slot, o = {}) => H(slot, { kbg: (KB[slot] ? KB[slot].kbg : 0.1) * 0.85, ...o });

// ─────────────────────────── weapon gating ───────────────────────────
const WEAPON_WORDS = {
  Sword: /sword|blade|slash|cut|sever/, Katana: /katana|blade|slash|cut|sever|sheath/, 'Dual Swords': /sword|blade|slash|dual/,
  'Dual Daggers': /dagger|dirk|dual/, Hammer: /hammer|mace/, Staff: /staff|stave|rod/, Bow: /bow|arrow|quiver/,
  Shield: /shield/, Trident: /trident/, Scythe: /scythe/, Whip: /whip|lash/, Spear: /spear|lance|pike/, Body: /^$/,
};
const WSTYLE = { Sword: 'sword', Katana: 'katana', 'Dual Swords': 'dualsword', 'Dual Daggers': 'dualdagger', Hammer: 'hammer', Staff: 'staff', Bow: 'bow', Shield: 'shield', Trident: 'trident', Scythe: 'scythe', Whip: 'whip', Spear: 'spear', Body: null };
function usesWeapon(weaponType, text) { if (weaponType === 'Body') return false; const re = WEAPON_WORDS[weaponType]; return re ? re.test(text.toLowerCase()) : false; }

// ─────────────────────────── action keyword -> template ───────────────────────────
const RULES = [
  [/uppercut|upward punch|rising fist/, 'uppercut'], [/knee (strike|smash|drive)|double knee/, 'kneeRise'],
  [/shoulder (tackle|charge|check|ram)|body check|barrel/, 'shoulderCharge'], [/spinning kick|roundhouse|spin kick|whirl/, 'spinKick'],
  [/heel (kick|drop)|flying kick|rising kick|high kick/, 'heelKick'], [/sweep|low kick|leg sweep|slide kick|ankle/, 'sweepLow'],
  [/palm (strike|thrust|push)|open.?hand/, 'palmStrike'], [/backfist|back.?hand/, 'backfistSnap'],
  [/hook( punch)?|haymaker/, 'hookPunch'], [/double.?foot stomp|ground stomp|foot stomp|stomps?/, 'stomp'],
  [/double.?fist|overhead (smash|slam)|fist slam|ground slam|hammer.?fist/, 'slam'],
  [/dash(es)?.{0,20}(punch|strike|slash|thrust|stab)|lunging|charges? forward/, 'dashStrike'],
  [/counters?|absorbs|redirects|parries/, 'counterStance'], [/traps?|snares?|catches|entangles|binds?/, 'grabSnare'],
  [/elbow/, 'elbowSpin'], [/thrust|stab|pierce|skewers?/, 'thrust'], [/throw|toss|hurls? (him|her|them)?self|grapple/, 'grabSnare'],
  [/punch(es)?|cross|jab|fist strike/, 'jabCross'], [/kick(s)?/, 'heelKick'], [/slash(es)?|swing|cut(s)?|cleave/, 'weaponSlash'],
];
function pickAction(desc, weaponGated) {
  const t = desc.toLowerCase();
  for (const [re, name] of RULES) if (re.test(t)) return name;
  return weaponGated ? 'weaponSlash' : 'jabCross';
}

// ─────────────────────────── per-action pose + hit-anchor builders ───────────────────────────
const ACTIONS = {
  jabCross: { anchor: 'nh2', hb: (a, o) => a === 'nh' ? fist('nh', o) : fist('fh', o),
    keys: () => [K(0, GUARD), K(0.5, P({ lean: 10, hip: -0.96, nf: [0.35, 0], ff: [-0.4, 0], nh: { a: 10, l: 0.32 }, fh: { a: 24, l: 0.3 } }), 'in'),
      K(0.85, P({ lean: 18, hip: -0.96, nf: [0.4, 0], ff: [-0.4, 0], nh: { a: 2, l: 0.6 }, fh: { a: 24, l: 0.3 } }), 'snap'),
      K(1.1, P({ lean: 16, hip: -0.93, nf: [0.44, 0], ff: [-0.42, 0], nh: { a: 22, l: 0.3 }, fh: { a: 24, l: 0.3 } }), 'out'),
      K(1.42, P({ lean: 30, hip: -0.9, rot: 10, nf: [0.5, 0], ff: [-0.48, 0], nh: { a: 26, l: 0.3 }, fh: { a: 0, l: 0.6 } }), 'snap'),
      K(1.8, P({ lean: 34, hip: -0.9, rot: 12, fh: { a: -6, l: 0.6 } }), 'out'), ...END()],
    stages: (hit) => [{ w: 0.28, kb: 'stagger', hit: LIGHT }, { w: 0.72, kb: 'final', hit }], windows: [[0, 0.3, 'nh'], [0.5, 0.86, 'fh']] },
  elbowSpin: { anchor: 'ne', hb: elbow,
    keys: () => [K(0, GUARD), K(0.55, P({ lean: -10, hip: -0.92, rot: -22, nf: [0.35, 0], ff: [-0.42, 0], nh: { a: 164, l: 0.36 }, fh: { a: 140, l: 0.4 } }), 'in'),
      K(1, P({ lean: 22, hip: -0.9, rot: 24, nf: [0.5, 0], ff: [-0.38, 0], nh: { a: 20, l: 0.28 } }), 'snap'),
      K(1.5, P({ lean: 28, hip: -0.9, rot: 38, nh: { a: 0, l: 0.26 } }), 'out'), ...END()], windows: [[0.04, 0.6]] },
  uppercut: { anchor: 'nh', hb: fist,
    keys: () => [K(0, GUARD), K(0.55, P({ lean: 24, hip: -0.78, nf: [0.4, 0], ff: [-0.4, 0], nh: { a: -40, l: 0.3 }, fh: { a: -20, l: 0.3 } }), 'in'),
      K(0.9, P({ lean: 10, hip: -0.95, nf: [0.4, 0], ff: [-0.42, 0], nh: { a: -45, l: 0.26 } }), 'lin'),
      K(1.05, P({ lean: -4, hip: -1.16, dy: -0.22, nf: [0.35, -0.1], ff: [-0.42, -0.05], nh: { a: 86, l: 0.62 }, fh: { a: 30, l: 0.4 } }), 'snap'),
      K(1.55, P({ lean: -10, hip: -1.2, dy: -0.32, nh: { a: 96, l: 0.62 } }), 'out'), ...END()], windows: [[0, 1]] },
  kneeRise: { anchor: 'nk', hb: (a, o) => knee(o),
    keys: () => [K(0, GUARD), K(0.55, P({ lean: 30, hip: -0.68, nf: [0.4, 0], ff: [-0.42, 0], nh: { a: -30, l: 0.4 }, fh: { a: -18, l: 0.4 } }), 'in'),
      K(1, P({ lean: 0, hip: -1.22, dy: -0.36, nf: { a: 80, l: 0.68 }, ff: [-0.55, -0.04], nh: { a: 76, l: 0.44 }, fh: { a: 50, l: 0.4 } }), 'snap'),
      K(1.6, P({ lean: -4, hip: -1.24, dy: -0.44, nf: { a: 86, l: 0.68 } }), 'out'), ...END()], windows: [[0, 0.9]] },
  shoulderCharge: { anchor: 'sh', hb: (a, o) => shoulder(o),
    keys: () => [K(0, GUARD), K(0.5, P({ lean: 38, hip: -0.8, nf: [0.6, 0], ff: [-0.6, 0], nh: { a: -32, l: 0.4 }, fh: { a: -22, l: 0.4 }, head: 6 }), 'in'),
      K(1, P({ lean: 58, hip: -0.76, dx: 0.3, nf: [0.85, 0], ff: [-0.55, 0], nh: { a: -42, l: 0.4 }, fh: { a: -32, l: 0.4 }, head: 6 }), 'snap'),
      K(1.65, P({ lean: 62, hip: -0.76, dx: 0.4, nf: [0.88, 0], ff: [-0.55, 0] }), 'lin'), ...END()], windows: [[0, 0.9]] },
  spinKick: { anchor: 'nf', hb: foot,
    keys: () => [K(0, GUARD), K(0.5, P({ lean: -8, hip: -0.95, rot: -34, nf: [0.2, 0], ff: [-0.5, 0], nh: { a: 160, l: 0.4 }, fh: { a: 130, l: 0.4 } }), 'in'),
      K(1, P({ lean: 18, hip: -1.0, rot: 34, nf: { a: 4, l: 1.18 }, ff: [-0.28, 0], nh: { a: 160, l: 0.4 } }), 'snap'),
      K(1.55, P({ lean: 22, hip: -1.0, rot: 70, nf: { a: 0, l: 1.18 } }), 'out'), ...END()], windows: [[0.05, 0.65]] },
  heelKick: { anchor: 'nf', hb: foot,
    keys: () => [K(0, GUARD), K(0.5, P({ lean: -14, hip: -1.0, nf: { a: 42, l: 0.75 }, ff: [-0.22, 0], nh: { a: 100, l: 0.4 }, fh: { a: 60, l: 0.4 } }), 'in'),
      K(0.95, P({ lean: -16, hip: -1.0, nf: { a: 10, l: 1.2 }, ff: [-0.24, 0] }), 'snap'),
      K(1.5, P({ lean: -18, hip: -1.0, nf: { a: 8, l: 1.2 }, ff: [-0.26, 0] }), 'out'), ...END()], windows: [[0, 0.75]] },
  sweepLow: { anchor: 'nf', hb: shin,
    keys: () => [K(0, GUARD), K(0.5, P({ lean: 52, hip: -0.56, nf: [0.55, 0], ff: [-0.5, 0], nh: { a: -80, l: 0.5 }, fh: { a: -42, l: 0.4 } }), 'in'),
      K(1, P({ lean: 60, hip: -0.52, nf: [1.1, -0.04], ff: [-0.55, 0], nh: { a: -86, l: 0.55 } }), 'snap'),
      K(1.65, P({ lean: 62, hip: -0.5, nf: [1.2, -0.04] }), 'lin'), ...END(P({ lean: 24, hip: -0.85 }))], windows: [[0, 0.9]] },
  palmStrike: { anchor: 'nh', hb: palm,
    keys: () => [K(0, GUARD), K(0.5, P({ lean: -4, hip: -0.98, nf: [0.3, 0], ff: [-0.46, 0], nh: { a: 150, l: 0.2 }, fh: { a: 28, l: 0.3 } }), 'in'),
      K(1, P({ lean: 34, hip: -0.88, nf: [0.65, 0], ff: [-0.52, 0], nh: { a: 2, l: 0.62 }, fh: { a: 40, l: 0.3 } }), 'snap'),
      K(1.6, P({ lean: 38, hip: -0.88, nf: [0.68, 0], nh: { a: 1, l: 0.62 } }), 'out'), ...END()], windows: [[0, 0.75]] },
  backfistSnap: { anchor: 'nh', hb: fist,
    keys: () => [K(0, GUARD), K(0.35, P({ lean: 22, hip: -0.95, nf: [0.5, 0], ff: [-0.35, 0], nh: { a: 6, l: 0.6 } }), 'out'),
      K(0.72, P({ lean: 6, hip: -0.98, nh: { a: 42, l: 0.3 } }), 'in'), K(0.93, P({ lean: 2, hip: -0.98, rot: -10, nh: { a: 115, l: 0.5 } }), 'io'),
      K(1, P({ lean: 22, hip: -0.97, rot: 14, nh: { a: 8, l: 0.62 } }), 'snap'), K(1.5, P({ lean: 26, hip: -0.97, rot: 16, nh: { a: -10, l: 0.62 } }), 'out'), ...END()], windows: [[0, 0.65]] },
  hookPunch: { anchor: 'nh', hb: fist,
    keys: () => [K(0, GUARD), K(0.6, P({ lean: -14, hip: -0.94, rot: -16, nf: [0.2, 0], ff: [-0.55, 0], nh: { a: 168, l: 0.5 } }), 'in'),
      K(0.85, P({ lean: 4, hip: -0.94, rot: 0, nh: { a: 86, l: 0.62 } }), 'io'),
      K(1, P({ lean: 20, hip: -0.94, rot: 18, nh: { a: 10, l: 0.62 } }), 'snap'), K(1.55, P({ lean: 24, hip: -0.94, rot: 24, nh: { a: 26, l: 0.6 } }), 'out'), ...END()], windows: [[0.03, 0.65]] },
  stomp: { anchor: 'nf', hb: (a, o) => foot('nf', { ...o, len: [10, 22], r: [20, 23] }),
    keys: () => [K(0, GUARD), K(0.5, P({ lean: 6, hip: -1.08, dy: -0.18, nf: { a: 60, l: 0.6 }, ff: [-0.3, 0], nh: { a: 20, l: 0.4 }, fh: { a: 30, l: 0.4 } }), 'in'),
      K(1, P({ lean: 10, hip: -0.65, dy: 0, nf: [0.2, -0.05], ff: [-0.3, 0], nh: { a: -10, l: 0.4 }, fh: { a: -20, l: 0.4 } }), 'snap'),
      K(1.4, P({ lean: 12, hip: -0.68, nf: [0.2, -0.02] }), 'lin'), ...END()], windows: [[0, 0.7]] },
  slam: { anchor: 'nh', hb: (a, o) => fist('nh', { ...o, len: [12, 26], r: [20, 23] }),
    keys: () => [K(0, GUARD), K(0.55, P({ lean: -16, hip: -1.0, nh: { a: 128, l: 0.6 }, fh: { a: 120, l: 0.6 } }), 'in'),
      K(0.95, P({ lean: -20, hip: -1.02, nh: { a: 136, l: 0.6 }, fh: { a: 128, l: 0.6 } }), 'lin'),
      K(1, P({ lean: 26, hip: -0.68, nf: [0.5, 0], ff: [-0.42, 0], nh: { a: -40, l: 0.6 }, fh: { a: -34, l: 0.56 } }), 'snap'),
      K(1.5, P({ lean: 30, hip: -0.7, nh: { a: -48, l: 0.6 } }), 'out'), ...END()], windows: [[0, 0.75]] },
  dashStrike: { anchor: 'nh', hb: (a, o, wg) => wg ? weaponTip('nh', o) : fist('nh', o),
    keys: () => [K(0, GUARD), K(0.4, P({ lean: -10, hip: -0.9, nf: [0.2, 0], ff: [-0.6, 0], nh: { a: 4, l: 0.3 } }), 'in'),
      K(0.9, P({ lean: 34, hip: -0.85, nf: [0.8, 0], ff: [-0.55, 0], nh: { a: 2, l: 0.62 } }), 'lin'),
      K(1, P({ lean: 40, hip: -0.84, nf: [0.9, 0], ff: [-0.5, 0], nh: { a: 1, l: 0.62 } }), 'snap'),
      K(1.55, P({ lean: 42, hip: -0.84, nf: [0.95, 0] }), 'out'), ...END()], windows: [[0.55, 1]], drive: [{ at: [0, 1], vx: 4.2 }] },
  thrust: { anchor: 'nh', hb: (a, o, wg) => wg ? weaponTip('nh', o) : fist('nh', { ...o, len: [8, 22] }),
    keys: () => [K(0, GUARD), K(0.5, P({ lean: 10, hip: -0.96, nf: [0.3, 0], ff: [-0.5, 0], nh: { a: -8, l: 0.26 } }), 'in'),
      K(1, P({ lean: 34, hip: -0.88, nf: [0.78, 0], ff: [-0.5, 0], nh: { a: 2, l: 0.62 } }), 'snap'),
      K(1.55, P({ lean: 38, hip: -0.88, nf: [0.82, 0] }), 'lin'), ...END()], windows: [[0, 0.8]] },
  weaponSlash: { anchor: 'nh', hb: (a, o) => weapon('nh', o),
    keys: () => [K(0, GUARD), K(0.5, P({ lean: 6, hip: -0.94, nf: [0.4, 0], ff: [-0.42, 0], nh: { a: 172, l: 0.3 }, fh: { a: 20, l: 0.3 } }), 'in'),
      K(1, P({ lean: 26, hip: -0.88, rot: 8, nf: [0.55, 0], ff: [-0.42, 0], nh: { a: 30, l: 0.62 } }), 'snap'),
      K(1.45, P({ lean: 32, hip: -0.88, rot: 14, nh: { a: -40, l: 0.56 } }), 'out'), K(1.8, P({ lean: 24, hip: -0.9, nh: { a: -56, l: 0.5 } }), 'lin'), ...END()], windows: [[0, 0.85]] },
  grabSnare: { anchor: 'nh', hb: (a, o) => palm('nh', { ...o, r: [16, 18] }),
    keys: () => [K(0, GUARD), K(0.5, P({ lean: 16, hip: -0.95, nf: [0.5, 0], ff: [-0.4, 0], nh: { a: 6, l: 0.5 }, fh: { a: 16, l: 0.5 } }), 'out'),
      K(1, P({ lean: 12, hip: -0.92, nh: { a: 20, l: 0.5 }, fh: { a: 26, l: 0.5 } }), 'snap'),
      K(1.35, P({ lean: 24, hip: -0.9, rot: 28, nh: { a: -30, l: 0.5 }, fh: { a: -20, l: 0.5 } }), 'io'),
      K(1.75, P({ lean: 32, hip: -0.9, rot: 52, nh: { a: -50, l: 0.5 }, fh: { a: -40, l: 0.5 } }), 'out'), ...END()], windows: [[0, 0.5]] },
  counterStance: { anchor: 'nh', hb: (a, o) => elbow('ne', o), counter: true,
    keys: () => [K(0, GUARD), K(0.4, P({ lean: -6, hip: -0.95, nf: [0.3, 0], ff: [-0.45, 0], nh: { a: 55, l: 0.4 }, fh: { a: 70, l: 0.4 } }), 'out'),
      K(0.97, P({ lean: -6, hip: -0.95, nh: { a: 55, l: 0.4 }, fh: { a: 70, l: 0.4 } }), 'lin'),
      K(1, P({ lean: 28, hip: -0.9, rot: 14, nf: [0.62, 0], ff: [-0.45, 0], nh: { a: 12, l: 0.3 } }), 'snap'),
      K(1.55, P({ lean: 32, hip: -0.9, rot: 18, nh: { a: 4, l: 0.3 } }), 'lin'), K(2, P({ lean: -2, hip: -0.97, nh: { a: 55, l: 0.4 }, fh: { a: 70, l: 0.4 } }), 'out'), ...END()], windows: [[0, 0.7, 'counter']] },
};
const HAND_ANCHORS = new Set(['nh', 'fh', 'nh2', 'ne']);
function weaponHb(anchor, o) { return weapon(anchor === 'fh' ? 'fh' : 'nh', o); }

// ─────────────────────────── burst-shape picker (ring/col/gnd/arc) matched to slot + flavor text ───────────────────────────
function pickBurst(skin, slot, text, o = {}) {
  const t = text.toLowerCase(); const big = slot === 'sp' || slot === 'gp', heavy = ['uh', 'dh', 'sh'].includes(slot);
  const R = big ? [12, 78] : heavy ? [10, 58] : [8, 38];
  if (/column|pillar|beam|dragon|tornado|cyclone|tower|geyser|spiral/.test(t)) return burstCol(skin, { w: big ? [40, 92] : [30, 70], y0: -44, y1: big ? -210 : -168, u: o.u || [0.3, 1] });
  if (/wave|shockwave|ground|quake|field|path|serpent|ripple/.test(t)) return burstGnd(skin, { L: big ? [50, 130] : [36, 90], h: big ? [26, 48] : [18, 34], u: o.u || [0.25, 1], cx: o.cx || 0 });
  if (/crescent|arc|wave slash|sweeping/.test(t)) return burstArc(skin, { R: big ? [40, 64] : [30, 50], u: o.u || [0.1, 1] });
  return burstRing(skin, { r: R, u: o.u || [0.15, 1], box: o.box });
}

// ─────────────────────────── per-slot frame timings ───────────────────────────
const FR = { us: [7, 9, 18], ds: [8, 10, 20], ss: [7, 9, 18], uh: [15, 11, 32], dh: [14, 12, 32], sh: [15, 11, 34], gp: [6, 3, 20], rc: [10, 26, 18], sp: [26, 20, 34] };
const ANGLE = { uppercut: { a: 82, g: 78 }, kneeRise: { a: 80, g: 72 }, shoulderCharge: { a: 16, g: 16 }, spinKick: { a: 26, g: 24 }, heelKick: { a: 12, g: 14 },
  sweepLow: { a: 14, g: 10 }, palmStrike: { a: 14, g: 14 }, backfistSnap: { a: 20, g: 16 }, hookPunch: { a: 20, g: 18 }, stomp: { a: 18, g: 14, contact: true },
  slam: { a: 20, g: 16, contact: true }, dashStrike: { a: 16, g: 16 }, thrust: { a: 14, g: 14 }, weaponSlash: { a: 22, g: 20 }, grabSnare: { a: 38, g: 34, hs: 20 }, counterStance: { a: 30, g: 28, hs: 20 }, elbowSpin: { a: 24, g: 22 } };

function buildStrike(slot, action, weaponGated, o = {}) {
  const A = ACTIONS[action]; const anchor = A.anchor === 'nh2' ? 'nh' : A.anchor;
  const weaponCapable = weaponGated && (HAND_ANCHORS.has(A.anchor) || A.anchor === 'sh');
  const sig = slot === 'us' || slot === 'ds' || slot === 'ss';
  const ang = ANGLE[action] || { a: 18, g: 16 };
  const hit = sig ? SIG(slot, { a: ang.a, g: ang.g, hs: ang.hs ?? 12, contact: ang.contact, ...o.hitOverride })
                  : H(slot, { a: ang.a, g: ang.g, hs: ang.hs ?? 18, contact: ang.contact, ...o.hitOverride });
  const keys = A.keys();
  const fx = [];
  if (A.windows.length === 2) {
    const [w0, w1] = A.windows[0], [w2, w3] = A.windows[1];
    if (weaponCapable) { fx.push(weaponHb('nh', { u: [w0, w1], st: 0, wlen: o.wlen, wstyle: o.wstyle })); fx.push(weaponHb('fh', { u: [w2, w3], st: 1, wlen: o.wlen, wstyle: o.wstyle })); }
    else { fx.push(A.hb('nh', { u: [w0, w1], st: 0 })); fx.push(A.hb('fh', { u: [w2, w3], st: 1 })); }
    return { phys: true, keys, stages: [{ w: 0.3, kb: 'stagger', hit: LIGHT }, { w: 0.7, kb: 'final', hit }], fx, drive: A.drive || [{ at: [0.4, 1.3], vx: o.drive ?? 2.0 }], hit, counter: A.counter };
  }
  const [w0, w1, tag] = A.windows[0];
  const base = weaponCapable
    ? weaponHb(anchor === 'sh' ? 'nh' : anchor, { u: [w0, w1], wlen: o.wlen, wstyle: o.wstyle, when: tag === 'counter' ? 'counter' : undefined })
    : A.hb(anchor, { u: [w0, w1], wlen: o.wlen, wstyle: weaponGated ? o.wstyle : undefined, when: tag === 'counter' ? 'counter' : undefined }, weaponGated);
  fx.push(base);
  if (o.burst) fx.push({ ...o.burst, when: tag === 'counter' ? 'counter' : undefined, st: 0 });
  return { phys: true, keys, fx, drive: A.drive || [{ at: [w0, Math.min(1.4, w1 + 0.55)], vx: o.drive ?? 2.0 }], hit, counter: A.counter };
}

// ─────────────────────────── ground pound ───────────────────────────
function buildGP(desc, weaponGated, opts) {
  let action = pickAction(desc, weaponGated); const A0 = ACTIONS[action] || ACTIONS.slam;
  if (opts.forceKatana && !HAND_ANCHORS.has(A0.anchor)) action = /thrust|stab|pierce/.test(desc.toLowerCase()) ? 'thrust' : 'weaponSlash';
  const A = ACTIONS[action] || ACTIONS.slam, anchor = A.anchor === 'nh2' ? 'nh' : A.anchor;
  const weaponCapable = weaponGated && (HAND_ANCHORS.has(A.anchor) || A.anchor === 'sh');
  const start = AIR({ lean: 14, nh: { a: 20, l: 0.4 }, fh: { a: 60, l: 0.4 } });
  const mid = AIR({ lean: 30, nh: { a: -10, l: 0.5 }, nf: { a: -40, l: 1.0 }, ff: { a: -60, l: 1.0 } });
  const dive = P({ lean: 40, hip: -1.12, nh: { a: -50, l: 0.55 }, nf: { a: -75, l: 1.1 }, ff: { a: -85, l: 1.0 } });
  const land = P({ lean: 34, hip: -0.65, nf: [0.6, 0], ff: [-0.45, 0], nh: { a: -45, l: 0.5 } });
  const hb = weaponCapable ? weaponHb(anchor === 'sh' ? 'nh' : anchor, { r: [8, 10], wlen: opts.wlen, wstyle: opts.wstyle })
    : (A.hb || ACTIONS.slam.hb)(anchor === 'nf' ? 'nf' : 'nh', { r: [20, 24], len: [10, 24] }, weaponGated);
  const hit = H('gp', { a: -78, g: 30, hs: 20, contact: true });
  return { phys: true, gp: true, keys: [K(0, start), K(0.55, start, 'in'), K(1, mid, 'snap'), K(1.5, dive, 'out'), K(1.98, dive, 'lin'), K(2, land, 'snap'), K(2.4, land, 'out'), K(3, GUARD, 'io')],
    fx: [{ ...hb, when: 'dive', st: 0 }, { ...hb, when: 'land', st: 1 }, { ...opts.burst, when: 'land', st: 1 }], hit, drive: [] };
}

// ─────────────────────────── recovery: real steerable direction + a genuine hitbox the whole way up ───────────────────────────
function buildRC(desc, weaponGated, opts) {
  let action = pickAction(desc, weaponGated); action = ['spinKick', 'uppercut', 'heelKick', 'kneeRise', 'weaponSlash', 'thrust'].includes(action) ? action : 'spinKick';
  const A = ACTIONS[action]; const anchor = A.anchor === 'nh2' ? 'nh' : A.anchor;
  const forceWeapon = opts.forceKatana && !HAND_ANCHORS.has(A.anchor);
  const weaponCapable = (weaponGated && HAND_ANCHORS.has(A.anchor)) || forceWeapon;
  const rise = P({ lean: 2, hip: -1.22, rot: 40, dy: -0.3, nf: { a: 10, l: 1.1 }, ff: { a: 170, l: 1.0 }, nh: { a: 90, l: 0.5 }, fh: { a: 60, l: 0.5 } });
  const hb = weaponCapable ? weaponHb('nh', { r: [8, 9], wlen: opts.wlen, wstyle: opts.wstyle }) : (A.hb || ACTIONS.spinKick.hb)(anchor, { r: [16, 19] }, weaponGated);
  const hit = H('rc', { a: 58, g: 58, hs: 14 });
  return { phys: true, toStage: true, dirDrive: true,
    keys: [K(0, AIR()), K(0.45, P({ lean: 10, hip: -0.9, nf: [0.4, 0], ff: [-0.4, 0] }), 'in'), K(0.9, rise, 'lin'),
      K(1, rise, 'snap'), K(1.9, rise, 'lin'), K(2.3, P({ dy: -0.1 }), 'io'), K(3, GUARD, 'io')],
    fx: [{ ...hb, u: [0, 0.95] }, { ...opts.burst, u: [0.1, 1] }], hit,
    drive: [{ at: [1, 2.3], vx: 9.5, dir: true, maxDown: 0.25, lift: 0.4 }] };
}

// ─────────────────────────── super: feint → reposition → flurry beat → big, dramatic finish ───────────────────────────
function finalPoseOf(A) { const ks = A.keys(); for (const k of ks) if (k.e === 'snap') return k.p; return ks[ks.length - 2] ? ks[ks.length - 2].p : GUARD; }
function buildSP(desc, weaponGated, opts) {
  let action = pickAction(desc, weaponGated); let A = ACTIONS[action] || ACTIONS.jabCross;
  if (opts.forceKatana && !HAND_ANCHORS.has(A.anchor)) { action = /thrust|stab|pierce/.test(desc.toLowerCase()) ? 'thrust' : 'weaponSlash'; A = ACTIONS[action]; }
  const anchor = A.anchor === 'nh2' ? 'fh' : A.anchor;
  const weaponCapable = (weaponGated && HAND_ANCHORS.has(A.anchor)) || (opts.forceKatana && !HAND_ANCHORS.has((ACTIONS[pickAction(desc, weaponGated)] || {}).anchor));
  const feint = P({ lean: 26, hip: -0.9, nf: [0.5, 0], ff: [-0.5, 0], nh: { a: 10, l: 0.45 }, fh: { a: 30, l: 0.3 }, head: -6 });
  const repo = P({ lean: -22, hip: -0.84, nf: [0.2, 0], ff: [-0.74, 0], nh: { a: 150, l: 0.45 }, fh: { a: 120, l: 0.45 } });
  const flurryPose = P({ lean: 34, hip: -0.84, rot: 10, nf: [0.75, 0], ff: [-0.5, 0], nh: { a: 20, l: 0.45 }, fh: { a: 4, l: 0.6 } });
  const windPose = P({ lean: -26, hip: -0.98, rot: -14, nf: [0.25, 0], ff: [-0.68, 0], nh: { a: 160, l: 0.5 }, fh: { a: 135, l: 0.5 }, head: -8 });
  const base = finalPoseOf(A); const finishPose = P({ ...base, lean: (base.lean ?? 20) * 1.35, hip: (base.hip ?? -0.9) - 0.1 });
  const holdPose = P({ ...base, lean: (base.lean ?? 20) * 1.2, hip: (base.hip ?? -0.9) - 0.06 });
  const hb1 = fist('fh', { r: [15, 17] });
  const hb2 = weaponCapable ? weaponHb(anchor === 'sh' ? 'nh' : anchor, { r: [10, 12], wlen: opts.wlen, wstyle: opts.wstyle }) : (A.hb || ACTIONS.jabCross.hb)(anchor, { r: [22, 26] }, weaponGated);
  const hit1 = { bkb: 2.6, kbg: 0.018, a: 20, g: 18, hs: 11 };
  const hit2 = H('sp', { a: 28, g: 26, bkb: 11, kbg: 0.1387, hs: 26, contact: true });
  return { phys: true, keys: [K(0, GUARD), K(0.2, feint, 'out'), K(0.42, repo, 'io'), K(0.58, flurryPose, 'snap'), K(0.76, repo, 'io'), K(0.92, windPose, 'in'),
      K(1, finishPose, 'snap'), K(1.45, holdPose, 'lin'), K(2.2, P({ lean: 16, hip: -0.9 }), 'io'), K(3, GUARD, 'io')],
    stages: [{ w: 0.25, kb: 'stagger', hit: hit1 }, { w: 0.75, kb: 'final', hit: hit2 }],
    fx: [{ ...hb1, u: [0.4, 0.6], st: 0 }, { ...hb2, u: [0.76, 1], st: 1 }, { ...opts.burst, u: [0.8, 1], st: 1 }],
    drive: [{ at: [0.2, 0.46], vx: -2.2 }, { at: [0.5, 1], vx: 6.2 }] };
}

// ─────────────────────────── per-character kit ───────────────────────────
const WLEN = { Sword: 58, Katana: 54, 'Dual Swords': 50, 'Dual Daggers': 30, Hammer: 50, Staff: 60, Bow: 44, Shield: 40, Trident: 64, Scythe: 66, Whip: 52, Spear: 68, Body: 0 };

export function buildKit(id) {
  const ref = REF[id]; if (!ref) return null;
  const weaponType = ref.weapon, wstyle = WSTYLE[weaponType], wlen = WLEN[weaponType] || 50;
  const forceKatana = id === 'g2_itto' || id === 'purple';            // special rule: every slot is a katana technique
  const out = {};
  for (const slot of ['us', 'ds', 'ss', 'uh', 'dh', 'sh', 'gp', 'rc', 'sp']) {
    const mv = ref.moves[slot]; if (!mv) continue;
    const text = mv.name + ' ' + mv.desc;
    const weaponGated = forceKatana || usesWeapon(weaponType, text);
    const skin = skinFor(text + ' ' + ref.style);
    let action = pickAction(mv.desc, weaponGated);
    if (forceKatana && !['jabCross', 'uppercut', 'palmStrike', 'backfistSnap', 'hookPunch', 'shoulderCharge', 'slam', 'grabSnare', 'counterStance', 'weaponSlash', 'thrust', 'dashStrike'].includes(action)) {
      action = /thrust|stab|pierce|skewer/.test(mv.desc.toLowerCase()) ? 'thrust' : 'weaponSlash';           // katana rule: every slot must be a blade technique
    }
    const burst = pickBurst(skin, slot, mv.desc);
    const opts = { wlen, wstyle: forceKatana ? 'katana' : wstyle, burst, forceKatana, drive: slot === 'sh' || slot === 'dh' ? 3.2 : 2.0 };
    let def;
    if (slot === 'gp') def = buildGP(mv.desc, weaponGated, opts);
    else if (slot === 'rc') def = buildRC(mv.desc, weaponGated, opts);
    else if (slot === 'sp') def = buildSP(mv.desc, weaponGated, opts);
    else def = buildStrike(slot, action, weaponGated, opts);
    def.burstSkin = skin; def.skinTag = skin;
    const fr = action === 'counterStance' ? (['uh', 'dh', 'sh'].includes(slot) ? [22, 10, 26] : [18, 8, 20]) : FR[slot];
    out[slot] = { name: mv.name, fr, def, dmgMul: (slot === 'us' || slot === 'ds' || slot === 'ss') ? 0.55 : undefined };
  }
  return out;
}

export const V2MOVES = Object.fromEntries(Object.keys(REF).map((id) => [id, buildKit(id)]));
export const MOVE_NAMES = Object.fromEntries(Object.entries(V2MOVES).map(([id, kit]) => [id, Object.fromEntries(Object.entries(kit).map(([k, m]) => [k, m.name]))]));
