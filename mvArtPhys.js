// mvArtPhys.js — painter for physical moves (m.phys). Three layers, biggest-to-smallest:
//   1) elemental burst (ring/col/gnd/arc elements) — the explosion/shockwave/column flavor, via mvBurstArt
//   2) weapon prop (only when the move's own fx element says so) — a distinct shape per weapon type
//   3) limb wrap + contact ring — the restrained per-element glow, scaled to match the bigger hit capsules
import { skinOf, rgba, clamp01, nzs } from './mvArtLib.js';
import { hash, TAU } from './mvCore.js';
import { drawWeapon } from './mvWeaponArt.js';
import { paintBurst, skinFor } from './mvBurstArt.js';

const LIMB = {
  nh: (J) => [J.near.elbow, J.near.hand], fh: (J) => [J.far.elbow, J.far.hand],
  nf: (J) => [J.near.knee, J.near.foot], ff: (J) => [J.far.knee, J.far.foot],
  ne: (J) => [J.near.shoulder, J.near.elbow], nk: (J) => [J.near.hip, J.near.knee],
  sh: (J) => [J.shoulder, [J.shoulder[0] + 12, J.shoulder[1] + 4]],
};

function wrap(ctx, a, b, S, t, seed, scale = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const [c0, c1, c2] = S.pal, fam = S.fam;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = rgba(c0, 0.4); ctx.lineWidth = 9 * scale; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  ctx.strokeStyle = rgba(c2, 0.85); ctx.lineWidth = 2.8 * scale; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  const n = 6;
  ctx.strokeStyle = rgba(c1, 0.9); ctx.fillStyle = rgba(c1, 0.85); ctx.lineWidth = 1.8 * scale;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, px = a[0] + dx * u, py = a[1] + dy * u, j = hash(seed * 31 + i * 7 + Math.floor(t / 2));
    if (fam === 'flame') { const h = (6 + j * 7) * scale; ctx.beginPath(); ctx.moveTo(px + nx * 4, py + ny * 4); ctx.quadraticCurveTo(px + nx * 6 - ux * h * 0.5, py + ny * 6 - uy * h * 0.5, px + nx * 3 - ux * h, py + ny * 3 - uy * h - 2); ctx.stroke(); }
    else if (fam === 'liquid') { ctx.beginPath(); for (let k = 0; k <= 4; k++) { const w = Math.sin((u * 6 + k * 0.5 - t * 0.5) * 2) * 3.2 * scale, qx = px + ux * (k - 2) * 2.4 + nx * w, qy = py + uy * (k - 2) * 2.4 + ny * w; k ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); } ctx.stroke(); }
    else if (fam === 'vine') { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + nx * (i % 2 ? 6 : -6) * scale + ux * 4, py + ny * (i % 2 ? 6 : -6) * scale + uy * 4); ctx.stroke(); }
    else if (fam === 'crystal') { ctx.beginPath(); ctx.moveTo(px - ux * 2, py - uy * 2); ctx.lineTo(px + nx * 6 * scale * (i % 2 ? 1 : -1), py + ny * 6 * scale * (i % 2 ? 1 : -1)); ctx.lineTo(px + ux * 2, py + uy * 2); ctx.stroke(); }
    else if (fam === 'bolt') { ctx.beginPath(); ctx.moveTo(px - ux * 5, py - uy * 5); ctx.lineTo(px + nx * 5 * scale * (j > 0.5 ? 1 : -1), py + ny * 5 * scale * (j > 0.5 ? 1 : -1)); ctx.lineTo(px + ux * 5, py + uy * 5); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(px, py, 1.8 * scale, 0, TAU); ctx.fill(); }
  }
}
function glint(ctx, x, y, r, col) { ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke(); }

export function paintPhys(ctx, viz, m, t, o = {}) {
  const J = o.J; if (!J) return;
  const [s, a] = m.fr, last = s + a - 1, sk = skinOf(m.skin, m.col);
  const S = { pal: sk.pal, fam: sk.fam };
  const burstSkin = m.burstSkin || skinFor(m.moveName || '');
  const seed = (hash((m.id || '').length * 977 + (m.charId || '').length * 13) * 4096) | 0;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const wEl = viz.find((x) => x.el && x.el.wstyle);
  const wstyle = wEl ? wEl.el.wstyle : null;
  if (wstyle && (wstyle === 'katana' || wstyle === 'sword' || wstyle === 'dualsword' || wstyle === 'dagger' || wstyle === 'dualdagger')) {
    ctx.save(); ctx.strokeStyle = '#2a1f1a'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(J.hip[0] - 4, J.hip[1] + 2); ctx.lineTo(J.hip[0] - 30, J.hip[1] + 15); ctx.stroke(); ctx.restore();
  }
  let lastContact = [J.hip[0], J.hip[1] - 38];
  for (const v of viz) if (v.k === 'blade' && v.segs && v.segs.length) { const tip = v.segs[v.segs.length - 1]; lastContact = [tip.x2, tip.y2]; }
  for (const v of viz) {
    if (!['ring', 'col', 'gnd', 'arc'].includes(v.k)) continue;
    const el = v.el || {}; if (el.when === 'dive' && !o.dive) continue; if (el.when === 'land' && !o.landed) continue; if (el.when === 'counter' && !o.countered) continue;
    paintBurst(ctx, v, lastContact, el.style || burstSkin, seed + (v.i || 0), t);
  }
  for (const v of viz) {
    const el = v.el; if (!el || v.k !== 'blade' || !LIMB[el.a]) continue;
    if (el.when === 'dive' && !o.dive) continue; if (el.when === 'land' && !o.landed) continue; if (el.when === 'counter' && !o.countered) continue;
    const [p0, p1] = LIMB[el.a](J);
    if (el.look === 'weapon') { ctx.save(); const hand = p1, th = v.th || 0, L = el.wlen || 56;
      drawWeapon(ctx, hand, th, L, el.wstyle, S, t);
      if (el.wstyle === 'dualsword' || el.wstyle === 'dualdagger') { const fp1 = LIMB.fh(J)[1]; drawWeapon(ctx, fp1, th, L * 0.92, el.wstyle, S, t); }
      ctx.restore(); }
    const pre = clamp01((t - (s - 6)) / 6), post = clamp01(1 - (t - (last + 3)) / 10);
    const on = m.gp ? (o.dive || o.landed) : (t >= s - 6 && t <= last + 13);
    if (on && el.look !== 'trail') { ctx.save(); ctx.globalAlpha = (m.gp ? 0.95 : Math.min(pre, post)) * (el.look === 'weapon' ? 0.55 : 1); wrap(ctx, p0, p1, S, t, seed + (v.i || 0), 1.3); ctx.restore(); }
    if (el.look === 'trail' && t >= s && t <= last + 10) {
      ctx.save(); ctx.globalAlpha = Math.min(1, clamp01((t - s) / 3), post);
      wrap(ctx, ...LIMB.nf(J), S, t, seed, 1.2); wrap(ctx, ...LIMB.ff(J), S, t, seed + 9, 1.2);
      ctx.strokeStyle = rgba(S.pal[1], 0.55); ctx.lineWidth = 1.8;
      for (let i = 0; i < 5; i++) { const y = J.hip[1] - 16 + i * 13, x = J.hip[0] - 16 - i * 4, L = 26 + hash(seed + i + Math.floor(t / 3)) * 26; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L, y + nzs(seed, i) * 4); ctx.stroke(); }
      ctx.restore(); continue;
    }
    if (v.live && v.eu > 0 && v.segs.length) {
      const tip = v.segs[v.segs.length - 1], tx = tip.x2, ty = tip.y2, rr = (tip.r || 14) + 3 + 10 * v.eu;
      ctx.save();
      ctx.globalAlpha = 0.5; ctx.strokeStyle = rgba(S.pal[1], 0.9); ctx.lineWidth = 2.2; ctx.beginPath();
      v.segs.forEach((g, i) => (i ? ctx.lineTo(g.x2, g.y2) : ctx.moveTo(g.x2, g.y2))); ctx.stroke();
      ctx.globalAlpha = Math.pow(1 - clamp01(v.eu), 1.1) * 0.95; ctx.strokeStyle = rgba(S.pal[2], 1); ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(tx, ty, rr, 0, TAU); ctx.stroke();
      if (['fist', 'palm', 'foot', 'knee', 'elbow', 'shoulder'].includes(el.look)) glint(ctx, tx, ty, 6 + 4 * (1 - v.eu), rgba(S.pal[2], 0.95));
      ctx.restore();
    }
  }
  ctx.restore();
}
