// mvBuild.js — builds (and caches) the runtime Move object for a character + slot.
import { ROSTER } from './mvRoster.js';
import { ARCH } from './mvArch.js';
import { V2MOVES } from './mvMoves.js';

const cache = new Map();
export const SLOTS = ['us', 'ds', 'ss', 'uh', 'dh', 'sh', 'rc', 'sp', 'gp'];

export function hasRoster(charId) { return !!ROSTER[charId]; }

export function buildMove(charId, slot) {
  const key = charId + '.' + slot;
  let m = cache.get(key);
  if (m) return m;
  const rc = ROSTER[charId]; if (!rc) return null;
  let rec = rc.moves[slot]; if (!rec) return null;
  const cm = V2MOVES[charId] && V2MOVES[charId][slot];            // authored per-character move (physical-attack overhaul)
  let def;
  if (cm) { def = cm.def; rec = { arch: 'v2.' + charId + '.' + slot, fr: cm.fr, dmg: cm.dmg != null ? cm.dmg : (cm.dmgMul ? Math.max(3, Math.round(rec.dmg * cm.dmgMul)) : rec.dmg), mods: rec.mods }; }
  else def = ARCH[rec.arch];
  if (typeof def === 'function') def = def({ fr: rec.fr, skin: rc.skin, mods: rec.mods, charId, reach: rc.reach });
  if (!def) { console.warn('[mv] missing archetype', rec.arch); return null; }
  // envelope caps: keep each move inside the volume your design doc specifies for its slot
  const CAP = def.phys ? null : { ss: { len: 76, r: 22 }, sh: { len: 100, r: 25, arcR: 0.8 }, uh: { len: 84 }, us: { len: 66 } }[slot];
  const fx = CAP ? def.fx.map((el) => {
    if (el.k === 'blade') { const L = Array.isArray(el.len) ? el.len.slice() : [el.len, el.len]; const r = Array.isArray(el.r) ? el.r.slice() : [el.r, el.r];
      return { ...el, len: [Math.min(L[0], CAP.len), Math.min(L[1], CAP.len)], r: CAP.r ? [Math.min(r[0], CAP.r), Math.min(r[1], CAP.r)] : r }; }
    if (el.k === 'arc' && CAP.arcR) return { ...el, R: (Array.isArray(el.R) ? el.R : [el.R, el.R]).map((v) => v * CAP.arcR) };
    if (el.k === 'col' && (slot === 'uh')) return { ...el, y1: Math.max(el.y1, -160) };
    return el; }) : def.fx;
  m = { id: key, charId, slot, arch: rec.arch, fr: rec.fr.slice(), dmg: rec.dmg, mods: rec.mods, skin: rc.skin, col: rc.col, reach: rc.reach, name: rc.name,
    keys: def.keys, fx, drive: def.drive || [], stages: def.stages || null, gp: !!def.gp, tell: def.tell || null, marks: def.marks || null, decoys: def.decoys || null, phys: !!def.phys, grab: def.grab || null, hit: def.hit || null, counter: def.counter || null, toStage: !!def.toStage, dirDrive: !!def.dirDrive, burstSkin: def.burstSkin || null, moveName: cm ? cm.name : null, ghost: def.ghost || null, tp: def.tp || null, total: rec.fr[0] + rec.fr[1] + rec.fr[2], def };
  cache.set(key, m);
  return m;
}
