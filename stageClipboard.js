/** Safe decoder for cross-window/system clipboard stage selections. */
export const STAGE_CLIPBOARD_KINDS = new Set(['platform','hazard','object','freehand']);
export function decodeStageClipboard(text) {
  if (typeof text !== 'string' || text.length > 2_000_000) return [];
  let parsed;
  try { parsed = JSON.parse(text); } catch { return []; }
  if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 500) return [];
  const clean = [];
  for (const entry of parsed) {
    if (!entry || !STAGE_CLIPBOARD_KINDS.has(entry.kind) || !entry.data || typeof entry.data !== 'object' || Array.isArray(entry.data)) return [];
    const data = entry.data;
    if (entry.kind === 'freehand') {
      if (!Array.isArray(data.points) || data.points.length < 2 || data.points.length > 10000) return [];
      if (!data.points.every(p => p && Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.y)))) return [];
    } else {
      if (![data.x, data.y].every(v => Number.isFinite(Number(v)))) return [];
      if (entry.kind === 'platform' && ![data.w, data.h].every(v => Number.isFinite(Number(v)) && Number(v) > 0)) return [];
      if ((entry.kind === 'hazard' || entry.kind === 'object') && ![data.w, data.h].every(v => Number.isFinite(Number(v)) && Number(v) > 0)) return [];
    }
    clean.push({kind:entry.kind, data:JSON.parse(JSON.stringify(data))});
  }
  return clean;
}
