// mvHitKit.js — hit-shape builders for the rebuilt moveset. Two kinds of hit geometry on every move:
//   1) the LIMB/WEAPON capsule — still welded to the actual striking part, just drawn generously (2x+ the
//      original sizes) so attacks are actually landable;
//   2) an ELEMENTAL BURST (ring or column) at the point of contact — this is the "explosion erupts",
//      "circular blast", "shockwave" flavor text made real: a second, bigger hit volume layered on the first,
//      sharing the SAME stage so it never double-hits, it just makes the strike far more forgiving.
// Both are still clearly tied to the move's own active window, never linger, and mirror with facing.
export const hb = (a, look, o = {}) => ({ k: 'blade', a, abs: o.abs, ang: o.ang || 0, len: o.len || [4, 10], r: o.r || [14, 15], from: o.from || 0,
  u: o.u || [0, 1], ease: 'lin', st: o.st || 0, look, when: o.when, wlen: o.wlen, wstyle: o.wstyle, hit: o.hit });

// generous, forgiving limb hitboxes (roughly double the reach/size of the original pass)
export const fist = (a = 'nh', o = {}) => hb(a, 'fist', { len: [8, 20], r: [16, 18], ...o });
export const palm = (a = 'nh', o = {}) => hb(a, 'palm', { len: [10, 24], r: [15, 17], ...o });
export const foot = (a = 'nf', o = {}) => hb(a, 'foot', { len: [8, 18], r: [17, 19], ...o });
export const shin = (a = 'nf', o = {}) => hb(a, 'shin', { from: -30, len: [34, 40], r: [13, 14], ...o });
export const knee = (o = {}) => hb('nk', 'knee', { len: [6, 14], r: [18, 20], ...o });
export const elbow = (a = 'ne', o = {}) => hb(a, 'elbow', { len: [8, 16], r: [17, 19], ...o });
export const shoulder = (o = {}) => hb('sh', 'shoulder', { abs: true, ang: 0, from: -6, len: [20, 26], r: [22, 25], ...o });
export const forearm = (a = 'nh', o = {}) => hb(a, 'fist', { from: -20, len: [26, 30], r: [14, 15], ...o });
export const weapon = (a = 'nh', o = {}) => { const w = o.wlen || 56; return hb(a, 'weapon', { from: Math.round(w * 0.3), len: [Math.round(w * 0.64), Math.round(w * 0.68)], r: [7, 9], ...o, wlen: w }); };
export const weaponTip = (a = 'nh', o = {}) => { const w = o.wlen || 56; return hb(a, 'weapon', { from: Math.round(w * 0.56), len: [Math.round(w * 0.4), Math.round(w * 0.44)], r: [7.5, 9], ...o, wlen: w }); };
export const trail = (a = 'nf', o = {}) => hb(a, 'trail', { len: [4, 6], r: [4, 5], hit: false, ...o });

// ── elemental burst: a circle (ring) or vertical beam (col) layered on top of a strike, sharing its stage ──
// style = a key into mvBurstArt's palette table (lightning/fire/water/ice/plant/sand/shadow/metal/...)
export function burstRing(style, o = {}) {
  const R = o.r || [10, 54];
  return { k: 'ring', style, c: o.c || 'auto', R, box: o.box, u: o.u || [0, 1], ease: o.ease || 'out', hit: o.hit !== false, st: o.st || 0, when: o.when };
}
export function burstCol(style, o = {}) {
  return { k: 'col', style, cx: o.cx ?? 0, w: o.w || [40, 90], y0: o.y0 ?? -40, y1: o.y1 ?? -170, u: o.u || [0, 1], ease: 'out', hit: o.hit !== false, st: o.st || 0, when: o.when };
}
export function burstGnd(style, o = {}) {
  return { k: 'gnd', style, cx: o.cx ?? 0, side: o.side ?? 0, L: o.L || [40, 110], h: o.h || [20, 40], u: o.u || [0, 1], ease: 'out', hit: o.hit !== false, st: o.st || 0, when: o.when };
}
export function burstArc(style, o = {}) {
  return { k: 'arc', style, c: o.c || 'sh', R: o.R || [34, 56], a0: o.a0 ?? -150, a1: o.a1 ?? 10, tail: o.tail || 110, r: o.r || [16, 22], u: o.u || [0, 1], ease: 'out', hit: o.hit !== false, st: o.st || 0, when: o.when };
}
