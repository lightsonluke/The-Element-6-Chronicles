// mvWeaponArt.js — a visually distinct prop per weapon type, so characters no longer all swing the same sword.
// Only the capsule returned by the move's own fx element collides; everything drawn here is cosmetic.
import { rgba, lighten, darken } from './mvArtLib.js';
import { TAU } from './mvCore.js';

function hilt(ctx, hand, c, s, len, wid, col) {
  ctx.strokeStyle = col; ctx.lineWidth = wid; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hand[0] - c * len, hand[1] - s * len); ctx.lineTo(hand[0] + c * len * 0.4, hand[1] + s * len * 0.4); ctx.stroke();
}
function blade(ctx, hand, th, L, bw, bladeCol, edgeCol, S, curved) {
  const c = Math.cos(th), s = Math.sin(th), nx = -s, ny = c;
  hilt(ctx, hand, c, s, 9, 4, darken(S.pal[0], 0.55));
  ctx.fillStyle = darken(S.pal[0], 0.2); ctx.beginPath(); ctx.arc(hand[0] + c * 8, hand[1] + s * 8, 3, 0, TAU); ctx.fill();
  const tx = hand[0] + c * L, ty = hand[1] + s * L;
  ctx.lineCap = 'round';
  if (curved) { const mx = hand[0] + c * L * 0.55 + nx * 5, my = hand[1] + s * L * 0.55 + ny * 5;
    ctx.strokeStyle = edgeCol; ctx.lineWidth = bw + 1; ctx.beginPath(); ctx.moveTo(hand[0] + c * 9, hand[1] + s * 9); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
    ctx.strokeStyle = bladeCol; ctx.lineWidth = bw; ctx.beginPath(); ctx.moveTo(hand[0] + c * 9, hand[1] + s * 9); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
  } else { ctx.strokeStyle = edgeCol; ctx.lineWidth = bw + 1.4; ctx.beginPath(); ctx.moveTo(hand[0] + c * 9, hand[1] + s * 9); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = bladeCol; ctx.lineWidth = bw; ctx.beginPath(); ctx.moveTo(hand[0] + c * 9, hand[1] + s * 9); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = rgba(S.pal[1], 0.7); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(hand[0] + c * 11 + nx, hand[1] + s * 11 + ny); ctx.lineTo(tx - c * 3 + nx, ty - s * 3 + ny); ctx.stroke(); }
  if (!curved) { ctx.strokeStyle = darken(S.pal[0], 0.35); ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(hand[0] + c * 9 + nx * 6, hand[1] + s * 9 + ny * 6); ctx.lineTo(hand[0] + c * 9 - nx * 6, hand[1] + s * 9 - ny * 6); ctx.stroke(); }
}
function staff(ctx, hand, th, L, S) {
  const c = Math.cos(th), s = Math.sin(th), tx = hand[0] + c * L, ty = hand[1] + s * L;
  ctx.lineCap = 'round'; ctx.strokeStyle = darken(S.pal[0], 0.45); ctx.lineWidth = 5.6; ctx.beginPath(); ctx.moveTo(hand[0] - c * 14, hand[1] - s * 14); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.strokeStyle = lighten(S.pal[1], 0.1); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(hand[0] - c * 10, hand[1] - s * 10); ctx.lineTo(tx - c * 4, ty - s * 4); ctx.stroke();
  ctx.fillStyle = rgba(S.pal[2], 0.95); ctx.beginPath(); ctx.arc(tx, ty, 5.5, 0, TAU); ctx.fill();
  ctx.strokeStyle = rgba(S.pal[1], 0.8); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(tx, ty, 7.5, 0, TAU); ctx.stroke();
}
function hammer(ctx, hand, th, L, S) {
  const c = Math.cos(th), s = Math.sin(th), tx = hand[0] + c * L, ty = hand[1] + s * L;
  ctx.lineCap = 'round'; ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(hand[0] - c * 12, hand[1] - s * 12); ctx.lineTo(tx, ty); ctx.stroke();
  const hw = 15, hh = 11; ctx.save(); ctx.translate(tx, ty); ctx.rotate(th);
  ctx.fillStyle = darken(S.pal[0], 0.1); ctx.fillRect(-hh * 0.4, -hw, hh * 1.3, hw * 2);
  ctx.strokeStyle = rgba(S.pal[2], 0.9); ctx.lineWidth = 1.6; ctx.strokeRect(-hh * 0.4, -hw, hh * 1.3, hw * 2);
  ctx.fillStyle = rgba(S.pal[1], 0.5); ctx.fillRect(-hh * 0.4, -hw, hh * 0.4, hw * 2); ctx.restore();
}
function bow(ctx, hand, th, L, S) {
  const c = Math.cos(th), s = Math.sin(th), nx = -s, ny = c;
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(th + Math.PI / 2);
  ctx.strokeStyle = darken(S.pal[0], 0.3); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 16, -1.15, 1.15); ctx.stroke();
  ctx.strokeStyle = rgba('#f0ead6', 0.9); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(16 * Math.cos(-1.15), 16 * Math.sin(-1.15)); ctx.lineTo(16 * Math.cos(1.15), 16 * Math.sin(1.15)); ctx.stroke();
  ctx.restore();
  const ax = hand[0] + c * (L * 0.9), ay = hand[1] + s * (L * 0.9);
  ctx.strokeStyle = '#caa06a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hand[0] + c * 6, hand[1] + s * 6); ctx.lineTo(ax, ay); ctx.stroke();
  ctx.fillStyle = rgba(S.pal[2], 0.95); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - c * 6 + nx * 3, ay - s * 6 + ny * 3); ctx.lineTo(ax - c * 6 - nx * 3, ay - s * 6 - ny * 3); ctx.closePath(); ctx.fill();
}
function shield(ctx, hand, th, L, S) {
  const c = Math.cos(th), s = Math.sin(th); ctx.save(); ctx.translate(hand[0] + c * L * 0.55, hand[1] + s * L * 0.55); ctx.rotate(th);
  ctx.fillStyle = rgba(S.pal[0], 0.85); ctx.beginPath(); ctx.ellipse(0, 0, 10, 16, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = rgba(S.pal[2], 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 10, 16, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = rgba(S.pal[1], 0.7); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke();
  ctx.restore();
}
function trident(ctx, hand, th, L, S) {
  const c = Math.cos(th), s = Math.sin(th), nx = -s, ny = c, tx = hand[0] + c * L, ty = hand[1] + s * L;
  ctx.lineCap = 'round'; ctx.strokeStyle = darken(S.pal[0], 0.4); ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(hand[0] - c * 12, hand[1] - s * 12); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.strokeStyle = rgba(S.pal[2], 0.95); ctx.lineWidth = 2.2;
  for (const d of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(tx + nx * d * 0.7, ty + ny * d * 0.7); ctx.lineTo(tx + c * 10 + nx * d, ty + s * 10 + ny * d); ctx.stroke(); }
}
function scythe(ctx, hand, th, L, S) {
  const c = Math.cos(th), s = Math.sin(th), nx = -s, ny = c, tx = hand[0] + c * L, ty = hand[1] + s * L;
  ctx.lineCap = 'round'; ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(hand[0] - c * 14, hand[1] - s * 14); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.strokeStyle = rgba(S.pal[2], 0.95); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + c * 16 + nx * 14, ty + s * 16 + ny * 14, tx + nx * 22, ty + ny * 22); ctx.stroke();
}
function whip(ctx, hand, th, L, S, t) {
  const c = Math.cos(th), s = Math.sin(th), nx = -s, ny = c;
  ctx.strokeStyle = rgba(S.pal[1], 0.9); ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i <= 10; i++) { const u = i / 10, wobble = Math.sin(u * 7 - t * 0.6) * 7 * u, x = hand[0] + c * L * u + nx * wobble, y = hand[1] + s * L * u + ny * wobble; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
}
function spear(ctx, hand, th, L, S) {
  const c = Math.cos(th), s = Math.sin(th), nx = -s, ny = c, tx = hand[0] + c * L, ty = hand[1] + s * L;
  ctx.lineCap = 'round'; ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(hand[0] - c * 16, hand[1] - s * 16); ctx.lineTo(tx - c * 6, ty - s * 6); ctx.stroke();
  ctx.fillStyle = rgba(S.pal[2], 0.95); ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - c * 10 + nx * 4, ty - s * 10 + ny * 4); ctx.lineTo(tx - c * 10 - nx * 4, ty - s * 10 - ny * 4); ctx.closePath(); ctx.fill();
}

export function drawWeapon(ctx, hand, th, L, style, S, t = 0) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  switch (style) {
    case 'sword': return blade(ctx, hand, th, L, 3.2, '#d8dee4', '#2b2f36', S, false);
    case 'katana': return blade(ctx, hand, th, L, 2.4, '#e8eef3', '#1d2026', S, true);
    case 'dualsword': return blade(ctx, hand, th, L, 3, '#d8dee4', '#2b2f36', S, false);
    case 'dagger': case 'dualdagger': return blade(ctx, hand, th, L * 0.55, 2, '#cfd6dc', '#2b2f36', S, false);
    case 'hammer': return hammer(ctx, hand, th, L, S);
    case 'bow': return bow(ctx, hand, th, L, S);
    case 'shield': return shield(ctx, hand, th, L, S);
    case 'trident': return trident(ctx, hand, th, L, S);
    case 'scythe': return scythe(ctx, hand, th, L, S);
    case 'whip': return whip(ctx, hand, th, L, S, t);
    case 'spear': return spear(ctx, hand, th, L, S);
    default: return staff(ctx, hand, th, L, S);
  }
}
