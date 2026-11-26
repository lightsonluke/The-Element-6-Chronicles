// mvPowerArt.js — draws power-ability entities (world space) and fighter overlays, using the same layered
// gradient "real artwork" look as the attack bursts (mvBurstArt.js) instead of flat shapes.
import { SKINS, rgba } from './mvArtLib.js';
const TAU = Math.PI * 2;
const STYLE_SKIN = {
  bolt: 'thunder', flame: 'fire', ember: 'ember', water: 'water', mirror: 'glass', ice: 'ice', frost: 'ice',
  seed: 'plant', plant: 'plant', vine: 'plant', stone: 'stone', sand: 'sand', bone: 'bone', wind: 'wind', thread: 'thread',
  string: 'thread', chain: 'metal', anchor: 'metal', hook: 'metal', shadow: 'shadow', mist: 'mist', sound: 'sound', star: 'light',
  light: 'light', void: 'void', foxfire: 'fox', blood: 'blood', venom: 'venom', shell: 'venom', ash: 'ash', rift: 'space',
  barrier: 'barrier', magnet: 'metal', magnet2: 'metal', ring: 'blood', potion: 'potion', smoke: 'ash', portal: 'space', wheel: 'water',
  debris: 'stone', wall: 'stone', morph: 'morph', arm: 'growth', clock: 'time', phase: 'phase', arrow: 'wind', rod: 'thunder',
  glue: 'glue', gravity: 'gravity', energy: 'energy', hand: 'death', metal: 'metal', dagger: 'metal', iron: 'metal', root: 'plant',
  node: 'thunder', bird: 'fire', brand: 'fire', dream: 'dream', web: 'glass', arch: 'stone', death: 'death', mercy: 'mercy', life: 'life',
  claw: 'phase', blade: 'blade', standard: 'light', prism: 'glass', cobra: 'venom', warn: 'blood', air: 'airsolid',
};
const palOf = (style, fallback) => (SKINS[STYLE_SKIN[style] || ''] || SKINS[fallback] || SKINS.energy).pal;
const a01 = (e) => Math.max(0, Math.min(1, e.life != null && e.life < 16 ? e.life / 16 : 1));

function rGrad(ctx, x, y, r, pal) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
  g.addColorStop(0, rgba(pal[2], 0.95)); g.addColorStop(0.4, rgba(pal[1], 0.7)); g.addColorStop(0.78, rgba(pal[0], 0.35)); g.addColorStop(1, rgba(pal[0], 0));
  return g;
}
function drawEnt(ctx, e, f, frame, drawStickman) {
  const pal = palOf(e.style, 'energy');
  const [c0, c1, c2] = pal;
  ctx.save(); ctx.globalAlpha = a01(e); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  switch (e.k) {
    case 'marker': { const r = e.r || 16, p = 1 + Math.sin(frame * 0.2) * 0.1; ctx.fillStyle = rGrad(ctx, e.x, e.y - r * 0.6, r * 1.4 * p, pal); ctx.beginPath(); ctx.arc(e.x, e.y - r * 0.6, r * 1.4 * p, 0, TAU); ctx.fill();
      ctx.strokeStyle = rgba(c2, 0.95); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(e.x, e.y - r * 0.6, r * p, 0, TAU); ctx.stroke();
      ctx.strokeStyle = rgba(c1, 0.8); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(e.x - r, e.y); ctx.lineTo(e.x + r, e.y); ctx.stroke(); break; }
    case 'orb': { const r = e.r || 10; ctx.fillStyle = rGrad(ctx, e.x, e.y, r * 1.6, pal); ctx.beginPath(); ctx.arc(e.x, e.y, r * 1.6, 0, TAU); ctx.fill();
      ctx.fillStyle = rgba(c2, 0.9); ctx.beginPath(); ctx.arc(e.x, e.y, r * 0.42, 0, TAU); ctx.fill(); break; }
    case 'ring': { if (e.grow) e.r += e.grow; const r = Math.max(1, e.r || 10);
      ctx.fillStyle = rGrad(ctx, e.x, e.y, r, pal); ctx.beginPath(); if (e.oval) ctx.ellipse(e.x, e.y, r * 0.55, r, 0, 0, TAU); else ctx.arc(e.x, e.y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = rgba(c2, 0.9); ctx.lineWidth = e.thin ? 1.6 : 2.6; ctx.beginPath(); if (e.oval) ctx.ellipse(e.x, e.y, r * 0.55, r, 0, 0, TAU); else ctx.arc(e.x, e.y, r, 0, TAU); ctx.stroke(); break; }
    case 'rect': { ctx.save(); const grad = ctx.createLinearGradient(e.x, e.y, e.x, e.y + e.h); grad.addColorStop(0, rgba(c1, 0.55)); grad.addColorStop(1, rgba(c0, 0.75));
      ctx.globalAlpha *= e.style === 'warn' ? 0.35 + 0.35 * Math.sin((e.life || 0) * 0.5) ** 2 : e.style === 'barrier' || e.style === 'mirror' ? 0.5 : 0.85;
      if (e.tilt) { ctx.translate(e.x + e.w / 2, e.y + e.h); ctx.rotate(e.tilt); ctx.fillStyle = grad; ctx.fillRect(-e.w / 2, -e.h, e.w, e.h); ctx.strokeStyle = rgba(c2, 0.8); ctx.lineWidth = 2; ctx.strokeRect(-e.w / 2, -e.h, e.w, e.h); }
      else { ctx.fillStyle = grad; ctx.fillRect(e.x, e.y, e.w, e.h); ctx.strokeStyle = rgba(c2, 0.8); ctx.lineWidth = 2; ctx.strokeRect(e.x, e.y, e.w, e.h); } ctx.restore(); break; }
    case 'line': { ctx.strokeStyle = rgba(c0, 0.9); ctx.lineWidth = e.wide || 2; ctx.beginPath(); ctx.moveTo(e.x1, e.y1);
      if (['wind', 'thread', 'string', 'blood', 'web'].includes(e.style)) { const n = 8; for (let i = 1; i <= n; i++) { const u = i / n, wv = Math.sin(u * 14 - frame * 0.4) * 3 * (1 - Math.abs(u - 0.5) * 1.2); ctx.lineTo(e.x1 + (e.x2 - e.x1) * u + wv * (e.y2 - e.y1) * 0.02, e.y1 + (e.y2 - e.y1) * u + wv); } } else ctx.lineTo(e.x2, e.y2);
      ctx.stroke(); ctx.strokeStyle = rgba(c2, 0.85); ctx.lineWidth = Math.max(1, (e.wide || 2) * 0.38); ctx.globalAlpha *= 0.85; ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(e.x2, e.y2); ctx.stroke(); break; }
    case 'crack': { const p = e.pts || []; if (p.length < 2) break; ctx.strokeStyle = rgba(c0, 0.9); ctx.lineWidth = e.wide || 5; ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1] - 3 + (i % 2) * 2) : ctx.moveTo(q[0], q[1] - 3))); ctx.stroke(); ctx.strokeStyle = rgba(c2, 0.9); ctx.lineWidth = 1.8; ctx.stroke(); break; }
    case 'arc': { const r = e.r || 36, d = e.dir || 1; ctx.strokeStyle = rgba(c1, 0.9); ctx.lineWidth = e.thin ? 2 : 6; ctx.beginPath(); ctx.arc(e.x, e.y, r, d > 0 ? -1.3 : Math.PI - 0.5 - (e.up ? 0.8 : 0), d > 0 ? 0.6 + (e.up ? -0.5 : 0) : Math.PI + 1.3, d < 0); ctx.stroke(); ctx.strokeStyle = rgba(c2, 0.95); ctx.lineWidth = 1.8; ctx.stroke(); break; }
    case 'trail': { const w = e.w || 20; ctx.fillStyle = rGrad(ctx, e.x, e.y, w / 1.4, pal); ctx.globalAlpha *= 0.5 * Math.min(1, e.life / 14); ctx.beginPath(); ctx.ellipse(e.x, e.y, w / 2, w / 4, 0, 0, TAU); ctx.fill(); break; }
    case 'clone': { ctx.globalAlpha *= e.cue ? 0.9 : 0.55; if (drawStickman) { try { drawStickman(ctx, e.x, e.y, c0, e.facing || 1, frame, 1, false, 'idle', f.char, null); } catch (er) { /* fall through */ } }
      ctx.strokeStyle = rgba(e.cue ? c2 : c0, 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(e.x, e.y - 34, 13, 36, 0, 0, TAU); ctx.stroke(); break; }
    default: break;
  }
  ctx.restore();
}
export function paintPower(ctx, f, frame, drawStickman) {
  const pw = f._pw;
  if (f._pwSolids) for (const s of f._pwSolids) { const pal = palOf(s.style, 'stone'); ctx.save(); const g = ctx.createLinearGradient(s.x, s.y, s.x, s.y + s.h); g.addColorStop(0, rgba(pal[1], 0.5)); g.addColorStop(1, rgba(pal[0], 0.85));
    ctx.fillStyle = g; ctx.globalAlpha = Math.min(1, (s.life || 20) / 14); ctx.fillRect(s.x, s.y, s.w, s.h); ctx.strokeStyle = rgba(pal[2], 0.85); ctx.lineWidth = 2; ctx.strokeRect(s.x, s.y, s.w, s.h); ctx.restore(); }
  if (pw) for (const e of pw.ents) drawEnt(ctx, e, f, frame, drawStickman);
}
export function paintPowerOverlay(ctx, f, frame) {
  const b = f._pwBuff, fx = f._pwFx, rev = f._pwRevealed > 0; if (!b && !fx && !rev) return;
  ctx.save(); ctx.lineWidth = 2.5; const cx = f.x, cy = f.y - 36;
  if (b && (b.outline || b.aura || b.metal)) { const col = b.outline || b.aura || '#c0c8d0'; const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 44); g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.75, rgba(col, 0.1 + 0.15 * Math.sin(frame * 0.4))); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 44, 44, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(col, 0.6); ctx.beginPath(); ctx.ellipse(cx, cy, 20, 42, 0, 0, TAU); ctx.stroke(); }
  if (fx && fx.wings) { ctx.strokeStyle = '#ffffff'; ctx.fillStyle = 'rgba(255,255,255,0.45)'; const d = f.facing || 1; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx - d * 4, cy - 8); ctx.quadraticCurveTo(cx - d * 34, cy - 30 + s * 16, cx - d * 44, cy - 6 + s * 22); ctx.lineTo(cx - d * 4, cy + 4); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  if (fx && fx.beast) { ctx.strokeStyle = '#2fbf9a'; ctx.beginPath(); ctx.ellipse(cx, cy + 6, 26, 30, 0, 0, TAU); ctx.stroke(); }
  if (rev) { ctx.strokeStyle = '#ffd36a'; ctx.globalAlpha = 0.8; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.ellipse(cx, cy, 22, 44, 0, 0, TAU); ctx.stroke(); }
  ctx.restore();
}
