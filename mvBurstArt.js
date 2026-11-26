// mvBurstArt.js — draws the elemental "burst" layered on top of a strike (the explosion/shockwave/column flavor
// text made visible). Radial gradients + a handful of deterministic particle shards per burst: layered, soft-edged,
// not a single flat blob. Reuses the existing SKINS palette table so colors stay consistent with the old engine.
import { SKINS, rgba } from './mvArtLib.js';
import { hash, TAU } from './mvCore.js';

// map a character's weapon/style/name text to one of the existing SKINS keys
const KEYMAP = [
  [/lightning|thunder|storm|volt|electric/, 'thunder'], [/fire|flame|ember|phoenix|blaze|inferno|ignite/, 'fire'],
  [/water|tide|wave|tsunami|aqua|ocean/, 'water'], [/ice|frost|glacier|frozen|winter|snow/, 'ice'],
  [/plant|vine|root|forest|bloom|leaf|thorn|bark/, 'plant'], [/sand|dune|desert/, 'sand'], [/stone|rock|earth|boulder|mountain|crystal rock/, 'stone'],
  [/shadow|dark|night|umbra|void(?!.*light)/, 'shadow'], [/void|abyss|singularity/, 'void'],
  [/metal|iron|steel|magnet/, 'metal'], [/bone|skeletal|skull/, 'bone'], [/glass|prism|refract/, 'glass'],
  [/poison|venom|toxic/, 'venom'], [/blood|crimson(?!.*purple)/, 'blood'], [/mist|fog|phantom/, 'mist'],
  [/wind|gale|cyclone|gust|breeze/, 'wind'], [/sound|sonic|echo|resonance/, 'sound'], [/time|clock|chrono/, 'time'],
  [/space|portal|rift/, 'space'], [/gravity|gravit/, 'gravity'], [/psychic|mind|telekin/, 'psychic'],
  [/dream|nightmare/, 'dream'], [/death|spectral|ghost|soul/, 'death'], [/life|heal|bloom|nature/, 'life'],
  [/light(?!ning)|radiant|holy|star/, 'light'], [/barrier|shield|wall|construct/, 'barrier'], [/energy|aura|force/, 'energy'],
  [/katana|blade|sword|sever|cut|slash/, 'blade'], [/thread|string|puppet/, 'thread'], [/ash|smoke|cinder/, 'ash'],
  [/glue|sticky/, 'glue'], [/potion|elixir|alchemy/, 'potion'], [/drain|absorb/, 'drain'],
];
export function skinFor(text) { const t = (text || '').toLowerCase(); for (const [re, key] of KEYMAP) if (re.test(t)) return key; return 'energy'; }

function grad(ctx, x, y, r, pal) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(pal[2], 0.95)); g.addColorStop(0.35, rgba(pal[1], 0.75)); g.addColorStop(0.75, rgba(pal[0], 0.4)); g.addColorStop(1, rgba(pal[0], 0));
  return g;
}
function shards(ctx, x, y, r, pal, n, seed) {
  ctx.strokeStyle = rgba(pal[3], 0.85); ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + hash(seed + i) * 0.6, len = r * (0.55 + hash(seed + i * 7) * 0.5);
    const x0 = x + Math.cos(a) * r * 0.3, y0 = y + Math.sin(a) * r * 0.3, x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
}

// `v` is the viz entry from evalRing/evalCol/evalGnd/evalArc; `anchorPt` = the strike's own contact point
export function paintBurst(ctx, v, anchorPt, skinKey, seed, t) {
  const sk = SKINS[skinKey] || SKINS.energy, pal = sk.pal;
  const eu = v.eu != null ? v.eu : 1; if (eu <= 0.02) return;
  const grow = Math.min(1, eu * 1.4), fade = Math.pow(1 - Math.max(0, eu - 0.6) / 0.4, 1.4);
  ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, fade));
  if (v.k === 'ring') {
    const [x, y] = anchorPt; const R = (v.R || 30) * grow;
    ctx.fillStyle = grad(ctx, x, y, Math.max(2, R), pal); ctx.beginPath();
    if (v.bw) ctx.ellipse(x, y, v.bw / 2 || R, v.bh / 2 || R * 0.6, 0, 0, TAU); else ctx.arc(x, y, Math.max(2, R), 0, TAU);
    ctx.fill();
    ctx.strokeStyle = rgba(pal[2], 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, Math.max(2, R), 0, TAU); ctx.stroke();
    shards(ctx, x, y, Math.max(6, R), pal, 7, seed);
  } else if (v.k === 'col') {
    const x = anchorPt[0] + (v.cx || 0), yT = anchorPt[1] + (v.yT ?? -140) * grow, yB = anchorPt[1] + (v.yB ?? 0), w = (v.w || 40) * grow;
    const g = ctx.createLinearGradient(x, yB, x, yT); g.addColorStop(0, rgba(pal[1], 0.05)); g.addColorStop(0.15, rgba(pal[1], 0.65)); g.addColorStop(0.5, rgba(pal[2], 0.9)); g.addColorStop(1, rgba(pal[3], 0.5));
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, yT, w, yB - yT);
    ctx.strokeStyle = rgba(pal[0], 0.6); ctx.lineWidth = 1.4; ctx.strokeRect(x - w / 2, yT, w, yB - yT);
    for (let i = 0; i < 4; i++) { const px = x + ((hash(seed + i) - 0.5) * w); ctx.strokeStyle = rgba(pal[3], 0.7); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(px, yB); ctx.lineTo(px + Math.sin(t * 0.3 + i) * 4, yT); ctx.stroke(); }
  } else if (v.k === 'gnd') {
    const x0 = anchorPt[0] + (v.x0 || 0), x1 = anchorPt[0] + (v.x1 || 0), y = anchorPt[1] - (v.h || 24) / 2 - (v.lift || 0);
    const g = ctx.createLinearGradient(x0, y, x1, y); g.addColorStop(0, rgba(pal[0], 0)); g.addColorStop(0.5, rgba(pal[2], 0.85)); g.addColorStop(1, rgba(pal[0], 0));
    ctx.fillStyle = g; ctx.fillRect(x0, y - (v.h || 24) / 2, x1 - x0, v.h || 24);
    shards(ctx, (x0 + x1) / 2, y, Math.max(10, (x1 - x0) / 3), pal, 5, seed);
  } else if (v.k === 'arc') {
    const pts = v.pts || []; if (pts.length < 2) { ctx.restore(); return; }
    ctx.lineCap = 'round'; ctx.strokeStyle = rgba(pal[1], 0.85); ctx.lineWidth = (v.r || 14) * 1.3;
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    ctx.strokeStyle = rgba(pal[2], 0.95); ctx.lineWidth = Math.max(1, (v.r || 14) * 0.5); ctx.stroke();
  }
  ctx.restore();
}
