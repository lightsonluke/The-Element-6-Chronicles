import db from './cloudCommunity.js';

import React, { useState, useRef, useEffect } from 'react';

import { MATERIALS, drawMaterialOverlay } from './materials.js';
import { sanitizeFreehandStroke, buildFreehandCollisionPlatforms } from './freehandSafe.js';
import { music } from './music.js';
import { sfx } from './sfx.js';
import { STAGE_BACKDROPS } from './stageBackdrops.js';
import { drawStageBackground } from './stageBackgrounds.js';
import WorldStages from './WorldStages.jsx';
import StagePreview from './StagePreview.jsx';
import { directionVector, makeMotionStep, normalizeMotion, sampleMotion } from './StageMotionRuntime.js';
import GameIcon from "./GameIcon.jsx";
import { HAZARD_TYPES, OBJECT_TYPES, makeHazard, makeObject } from './stageHazards.js';
import { decodeStageClipboard } from './stageClipboard.js';

const BACKDROPS = STAGE_BACKDROPS;

function stageEntity() {
  const entities = db?.entities || {};
  return entities.UploadedStage || entities.CommunityStage || entities.community_stages || null;
}

function StageThumbnail({ stage, renderFn }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || typeof renderFn !== 'function') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    try { renderFn(ctx, stage && typeof stage === 'object' ? stage : {}, canvas.width, canvas.height); }
    catch (error) {
      console.error('[Element 6] Stage thumbnail render failed:', error);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [stage, renderFn]);
  return <canvas ref={ref} width={360} height={202} className="w-full aspect-video rounded-lg border border-border bg-black/20 object-cover" />;
}

// Editor canvas covers the full KO perimeter of an actual match.
// A normal (non-large) stage's blast zone extends 500px left/right and
// 600px up / 450px down beyond the 1280×720 play area, so the editor canvas
// spans that exact region. Game (0,0) sits at editor (ORIGIN_X, ORIGIN_Y),
// and all platform/hazard/object/spawn state is stored in game coords.
const PLAY_W = 1280;
const PLAY_H = 720;
const ORIGIN_X = 500;
const ORIGIN_Y = 600;
const CANVAS_W = ORIGIN_X + PLAY_W + 500;   // 2280
const CANVAS_H = ORIGIN_Y + PLAY_H + 450;   // 1770

export default function StageEditor({ onSave, onBack, onDeleteStage, savedStages = [], existing = [], existingMeta = null }) {
  const canvasRef = useRef(null);
  const [platforms, setPlatforms] = useState([
    { x: 40, y: 600, w: 1200, h: 40, material: 'normal' },
    { x: 120, y: 440, w: 320, h: 18, material: 'normal' },
    { x: 840, y: 440, w: 320, h: 18, material: 'normal' },
    { x: 480, y: 300, w: 320, h: 18, material: 'normal' },
  ]);
  const [mode, setMode] = useState('add');
  const [selectedEntities, setSelectedEntities] = useState([]);
  const [selectionDrag, setSelectionDrag] = useState(null);
  const [clipboardEntities, setClipboardEntities] = useState([]);
  const [pasteArmed, setPasteArmed] = useState(false);
  const [material, setMaterial] = useState('normal');
  const [freehandDiameter, setFreehandDiameter] = useState(36);
  const [freehandStrokes, setFreehandStrokes] = useState([]);
  const [selectedFreehandIdx, setSelectedFreehandIdx] = useState(null);
  const [drag, setDrag] = useState(null);
  const [mousePos, setMousePos] = useState(null);
  const [stageName, setStageName] = useState('');
  const [stageEmoji, setStageEmoji] = useState('🎨');
  const [backdrop, setBackdrop] = useState('splitcity');
  const [showGrid, setShowGrid] = useState(true);
  const [gridLock, setGridLock] = useState(false);
  const [conveyorDir, setConveyorDir] = useState(1);
  const [tab, setTab] = useState('editor'); // 'editor' | 'stages'
  const [spawnPoints, setSpawnPoints] = useState([
    { x: 200, y: 500, color: '#FF4444' },
    { x: 1080, y: 500, color: '#4444FF' },
    { x: 500, y: 400, color: '#44FF44' },
    { x: 780, y: 400, color: '#FFAA00' },
  ]);
  const [spawnSelect, setSpawnSelect] = useState(0);
  // Moving-platform editor
  const [motionType, setMotionType] = useState('horizontal');
  const [motionPattern, setMotionPattern] = useState('pingpong');
  const [motionDirection, setMotionDirection] = useState('right');
  const [motionLoop, setMotionLoop] = useState(false);
  const [motionChain, setMotionChain] = useState([makeMotionStep('right', 160, 100)]);
  const [motionTarget, setMotionTarget] = useState(null);
  const [motionSpeed, setMotionSpeed] = useState(0.5);
  const [motionDistance, setMotionDistance] = useState(160);
  const [motion2Type, setMotion2Type] = useState('none');
  const [motion2Speed, setMotion2Speed] = useState(0.5);
  const [motion2Distance, setMotion2Distance] = useState(160);
  const [motionPaused, setMotionPaused] = useState(false);
  const [selectedMotionId, setSelectedMotionId] = useState(null);
  const [showWorldStages, setShowWorldStages] = useState(false);
  const [userId, setUserId] = useState(null);
  const [username, setUsername] = useState('');
  const [publishStatus, setPublishStatus] = useState('');
  // Hazard & knockback-item placement
  const [hazards, setHazards] = useState([]); // [{ type, x, y, w, h, range? }]
  const [objects, setObjects] = useState([]); // [{ type, x, y }]
  const [hazardType, setHazardType] = useState('fire');
  const [objectType, setObjectType] = useState('heavy');
  // Moving-saw motion editing (axis, speed, range) — applies to newly placed
  // and selected moving saws. Also used for the selected-hazard editor.
  const [hazardAxis, setHazardAxis] = useState('horizontal');
  const [hazardSpeed, setHazardSpeed] = useState(2.5);
  const [hazardRange, setHazardRange] = useState(200);
  const [selectedHazardIdx, setSelectedHazardIdx] = useState(null);
  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1 });
  const [stageCamera, setStageCamera] = useState({ zoom: 1, motion: null });
  const [cameraMotionPattern, setCameraMotionPattern] = useState('pingpong');
  const [cameraMotionDirection, setCameraMotionDirection] = useState('right');
  const [cameraMotionDistance, setCameraMotionDistance] = useState(300);
  const [cameraMotionSpeed, setCameraMotionSpeed] = useState(100);
  const [cameraMotionLoop, setCameraMotionLoop] = useState(true);
  const [cameraMotionChain, setCameraMotionChain] = useState([makeMotionStep('right', 300, 100)]);
  const [cameraMotionEnabled, setCameraMotionEnabled] = useState(false);
  const [perimeter, setPerimeter] = useState({ enabled: true, left: -500, right: 1780, top: -600, bottom: 1170, motions: { left: null, right: null, top: null, bottom: null } });
  const [perimeterWall, setPerimeterWall] = useState('left');
  const [perimeterMotionEnabled, setPerimeterMotionEnabled] = useState(false);
  const [perimeterMotionPattern, setPerimeterMotionPattern] = useState('pingpong');
  const [perimeterMotionDirection, setPerimeterMotionDirection] = useState('up');
  const [perimeterMotionDistance, setPerimeterMotionDistance] = useState(200);
  const [perimeterMotionSpeed, setPerimeterMotionSpeed] = useState(100);
  const [perimeterMotionLoop, setPerimeterMotionLoop] = useState(true);
  const [perimeterMotionChain, setPerimeterMotionChain] = useState([makeMotionStep('up', 200, 100)]);
  const [perimeterDrag, setPerimeterDrag] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);
  const [isDownloaded, setIsDownloaded] = useState(false);
  const [originalOwnerId, setOriginalOwnerId] = useState(null);
  const [catapultDir, setCatapultDir] = useState('right');
  const [windDir, setWindDir] = useState('right');
  const [windStrength, setWindStrength] = useState(3);
  const [hazardW, setHazardW] = useState(80);
  const [hazardH, setHazardH] = useState(40);
  const [hazardMotion, setHazardMotion] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [hierarchySearch, setHierarchySearch] = useState('');
  // Core edit history snapshots. Keep this history bounded and data-only so undo/redo
  // cannot retain canvas objects or React references. Editor viewport state is excluded.
  const historyRef = useRef([]);
  const historyCursorRef = useRef(-1);
  const skipHistoryRef = useRef(false);
  const [historyState, setHistoryState] = useState({ length: 0, cursor: -1 });
  const makeHistorySnapshot = () => ({
    platforms: JSON.parse(JSON.stringify(platforms)), hazards: JSON.parse(JSON.stringify(hazards)),
    objects: JSON.parse(JSON.stringify(objects)), freehandStrokes: JSON.parse(JSON.stringify(freehandStrokes)),
    spawnPoints: JSON.parse(JSON.stringify(spawnPoints)), backdrop, perimeter: JSON.parse(JSON.stringify(perimeter)),
    stageCamera: JSON.parse(JSON.stringify(stageCamera)), stageName, stageEmoji,
  });
  const restoreHistorySnapshot = (snapshot) => {
    if (!snapshot) return;
    skipHistoryRef.current = true;
    setPlatforms(snapshot.platforms || []); setHazards(snapshot.hazards || []); setObjects(snapshot.objects || []);
    setFreehandStrokes(snapshot.freehandStrokes || []); setSpawnPoints(snapshot.spawnPoints || []);
    setBackdrop(snapshot.backdrop || 'splitcity'); setPerimeter(snapshot.perimeter || perimeter);
    setStageCamera(snapshot.stageCamera || { zoom: 1, motion: null });
    setStageName(snapshot.stageName || ''); setStageEmoji(snapshot.stageEmoji || '🎨');
  };
  const pushHistorySnapshot = (snapshot) => {
    const history = historyRef.current;
    if (historyCursorRef.current >= 0 && JSON.stringify(history[historyCursorRef.current]) === JSON.stringify(snapshot)) return;
    const next = history.slice(0, historyCursorRef.current + 1); next.push(snapshot);
    if (next.length > 60) next.shift();
    historyRef.current = next; historyCursorRef.current = next.length - 1;
    setHistoryState({ length: next.length, cursor: historyCursorRef.current });
  };
  const undoEdit = () => {
    if (historyCursorRef.current <= 0) return;
    historyCursorRef.current -= 1; setHistoryState({ length: historyRef.current.length, cursor: historyCursorRef.current });
    restoreHistorySnapshot(historyRef.current[historyCursorRef.current]);
  };
  const redoEdit = () => {
    if (historyCursorRef.current >= historyRef.current.length - 1) return;
    historyCursorRef.current += 1; setHistoryState({ length: historyRef.current.length, cursor: historyCursorRef.current });
    restoreHistorySnapshot(historyRef.current[historyCursorRef.current]);
  };
  useEffect(() => {
    const snapshot = makeHistorySnapshot();
    if (skipHistoryRef.current) { skipHistoryRef.current = false; return; }
    pushHistorySnapshot(snapshot);
  // Snapshot only editable stage data, intentionally excluding selection/camera zoom.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platforms, hazards, objects, freehandStrokes, spawnPoints, backdrop, perimeter, stageCamera, stageName, stageEmoji]);

  useEffect(() => { music.play('menu'); return () => music.stop(); }, []);
  useEffect(() => {
    const key = (e) => {
      if (tab !== 'editor') return;
      const target = e.target; if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (!(e.ctrlKey || e.metaKey)) return;
      const k=e.key.toLowerCase();
      if(k==='z'){e.preventDefault();undoEdit();}
      if(k==='y'){e.preventDefault();redoEdit();}
      if(k==='c'){e.preventDefault();copySelection();}
      if(k==='v'){e.preventDefault();pasteFromSystemClipboard();}
      if(k==='d'){e.preventDefault();duplicateSelection();}
      if(k==='a' && mode==='select'){e.preventDefault();setSelectedEntities([...platforms.map((_,i)=>({kind:'platform',index:i})),...hazards.map((_,i)=>({kind:'hazard',index:i})),...objects.map((_,i)=>({kind:'object',index:i})),...freehandStrokes.map((_,i)=>({kind:'freehand',index:i}))]);}
    };
    window.addEventListener('keydown',key); return()=>window.removeEventListener('keydown',key);
  }, [tab,mode,platforms,hazards,objects,selectedEntities,clipboardEntities]);
  useEffect(() => { db.auth.me().then(u => { setUserId(u.id); setUsername(u.username || (u.full_name || (u.email || 'Player')).split('@')[0]); }).catch(() => {}); }, []);

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d');
    let r = true; let f = 0; let lastDrawAt = 0;
    const loop = (now = 0) => {
      if (!r) return;
      if (now - lastDrawAt < 33) { requestAnimationFrame(loop); return; }
      lastDrawAt = now; f += 2; // render at ~30fps while keeping animation time in 60fps units
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      // Render the same procedural backdrop used by real stages.
      drawStageBackground(ctx, CANVAS_W, CANVAS_H, f, backdrop, null, null);
      // Re-enter game-coordinate space for editor objects. Camera affects only the editor viewport.
      ctx.save();
      ctx.translate(ORIGIN_X + camera.x, ORIGIN_Y + camera.y);
      ctx.scale(camera.zoom, camera.zoom);
      if (perimeter.enabled) {
        ctx.strokeStyle = 'rgba(255,80,80,0.7)'; ctx.lineWidth = 4 / camera.zoom; ctx.setLineDash([16 / camera.zoom, 10 / camera.zoom]);
        ctx.strokeRect(perimeter.left, perimeter.top, perimeter.right - perimeter.left, perimeter.bottom - perimeter.top);
        ctx.setLineDash([]);
        if (mode === 'perimeter') {
          ctx.fillStyle='rgba(255,80,80,0.85)';
          ctx.fillRect(perimeter.left-5/camera.zoom, perimeter.top, 10/camera.zoom, perimeter.bottom-perimeter.top);
          ctx.fillRect(perimeter.right-5/camera.zoom, perimeter.top, 10/camera.zoom, perimeter.bottom-perimeter.top);
          ctx.fillRect(perimeter.left, perimeter.top-5/camera.zoom, perimeter.right-perimeter.left, 10/camera.zoom);
          ctx.fillRect(perimeter.left, perimeter.bottom-5/camera.zoom, perimeter.right-perimeter.left, 10/camera.zoom);
        }
      }
      // grid (toggleable) — covers the full build area
      if (showGrid) {
        ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1;
        for (let x = 0; x < CANVAS_W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_H); ctx.stroke(); }
        for (let y = 0; y < CANVAS_H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_W, y); ctx.stroke(); }
      }
      // Shift to game-coordinate space: editor (ORIGIN_X, ORIGIN_Y) = game (0,0)
      // already translated into game coordinates above
      // The whole canvas is one build section — no inner play-area box.
      // Freehand material strokes. These are rendered as continuous round-ended
      // strokes in the editor; SAVE STAGE also converts them into collision
      // segments so every existing match consumer can use them.
      freehandStrokes.forEach((stroke, strokeIdx) => {
        if (!stroke?.points?.length) return;
        const mat = MATERIALS.find(m => m.id === (stroke.material || 'normal')) || MATERIALS[0];
        let ox = 0, oy = 0;
        if (stroke.motion) {
          const sampled = sampleMotion(stroke.motion, f * 16.6667, 0, {});
          ox = sampled.x || 0; oy = sampled.y || 0;
        }
        ctx.save();
        ctx.strokeStyle = mat.color;
        ctx.lineWidth = Number(stroke.diameter || freehandDiameter || 36);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        stroke.points.forEach((pt, idx) => idx ? ctx.lineTo(pt.x + ox, pt.y + oy) : ctx.moveTo(pt.x + ox, pt.y + oy));
        if (stroke.points.length === 1) ctx.lineTo(stroke.points[0].x + ox + 0.01, stroke.points[0].y + oy + 0.01);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1; ctx.setLineDash([4,4]);
        ctx.beginPath();
        stroke.points.forEach((pt, idx) => idx ? ctx.lineTo(pt.x + ox, pt.y + oy) : ctx.moveTo(pt.x + ox, pt.y + oy));
        ctx.stroke(); ctx.setLineDash([]);
        if (selectedFreehandIdx === strokeIdx || mode === 'remove') {
          ctx.strokeStyle = selectedFreehandIdx === strokeIdx ? '#FFD700' : '#FF4444';
          ctx.lineWidth = 3; ctx.globalAlpha = 0.9;
          ctx.beginPath();
          stroke.points.forEach((pt, idx) => idx ? ctx.lineTo(pt.x + ox, pt.y + oy) : ctx.moveTo(pt.x + ox, pt.y + oy));
          ctx.stroke();
        }
        if (stroke.motion && mode === 'motion') {
          const d = Number(stroke.motion.distance || 0) / 2;
          ctx.strokeStyle = '#FFD700'; ctx.lineWidth = 1.5; ctx.setLineDash([6,4]);
          const anchor = stroke.points[0];
          const dir = stroke.motion.direction || stroke.motion.chain?.[0]?.direction || 'right';
          ctx.beginPath();
          if (dir === 'up' || dir === 'down') { ctx.moveTo(anchor.x + ox, anchor.y - d); ctx.lineTo(anchor.x + ox, anchor.y + d); }
          else { ctx.moveTo(anchor.x - d, anchor.y + oy); ctx.lineTo(anchor.x + d, anchor.y + oy); }
          ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.restore();
      });
      // platforms
      platforms.forEach((p, i) => {
        const mat = MATERIALS.find(m => m.id === (p.material || 'normal')) || MATERIALS[0];
        const pg = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
        pg.addColorStop(0, mat.color); pg.addColorStop(1, mat.color + '88');
        ctx.fillStyle = pg; ctx.fillRect(p.x, p.y, p.w, p.h);
        drawMaterialOverlay(ctx, p, f);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '9px Orbitron'; ctx.textAlign = 'left';
        ctx.fillText(`#${i + 1} ${mat.name}${p.move ? ' ⛯' : ''}${p.destroyable ? ' 💥' : ''}`, p.x + 4, p.y - 4);
        // Destroyable platform indicator — crack pattern overlay
        if (p.destroyable) {
          ctx.strokeStyle = 'rgba(255,100,50,0.5)'; ctx.lineWidth = 1.5;
          for (let cx = p.x + 20; cx < p.x + p.w - 10; cx += 30) {
            ctx.beginPath(); ctx.moveTo(cx, p.y + 2); ctx.lineTo(cx + 4, p.y + p.h - 2); ctx.lineTo(cx - 3, p.y + p.h - 2); ctx.stroke();
          }
        }
        // Moving-platform travel path indicator
        if (p.move && p.move.type !== 'static' && p.move.distance) {
          const d = p.move.distance / 2;
          ctx.strokeStyle = '#FFD700'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]);
          ctx.beginPath();
          if (p.move.type === 'horizontal') {
            ctx.moveTo(p.x - d, p.y + p.h / 2); ctx.lineTo(p.x + p.w + d, p.y + p.h / 2);
          } else if (p.move.type === 'vertical') {
            ctx.moveTo(p.x + p.w / 2, p.y - d); ctx.lineTo(p.x + p.w / 2, p.y + p.h + d);
          }
          ctx.stroke(); ctx.setLineDash([]);
          // arrows at ends
          ctx.fillStyle = '#FFD700'; ctx.font = 'bold 12px Orbitron'; ctx.textAlign = 'center';
          if (p.move.type === 'horizontal') {
            ctx.fillText('<', p.x - d, p.y + p.h / 2 + 4); ctx.fillText('>', p.x + p.w + d, p.y + p.h / 2 + 4);
          } else {
            ctx.fillText('^', p.x + p.w / 2, p.y - d + 4); ctx.fillText('v', p.x + p.w / 2, p.y + p.h + d + 4);
          }
        }
        // Highlight selected motion platform
        if (mode === 'motion' && i === selectedMotionId) {
          ctx.strokeStyle = '#FF6600'; ctx.lineWidth = 3; ctx.strokeRect(p.x - 2, p.y - 2, p.w + 4, p.h + 4);
        }
      });
      // Multi-selection highlight. Selection works across platforms, hazards, and items.
      if (selectedEntities.length) {
        for (const sel of selectedEntities) {
          let box = null;
          if (sel.kind === 'platform' && platforms[sel.index]) { const q = platforms[sel.index]; box = { x:q.x, y:q.y, w:q.w, h:q.h }; }
          if (sel.kind === 'hazard' && hazards[sel.index]) { const q = hazards[sel.index]; box = { x:q.x, y:q.y, w:q.w, h:q.h }; }
          if (sel.kind === 'object' && objects[sel.index]) { const q = objects[sel.index]; box = { x:q.x-q.w/2, y:q.y-q.h/2, w:q.w, h:q.h }; }
          if (sel.kind === 'freehand') box = entityBox('freehand', sel.index);
          if (!box) continue;
          ctx.save(); ctx.strokeStyle='#00E5FF'; ctx.lineWidth=3; ctx.setLineDash([7,4]); ctx.strokeRect(box.x-4,box.y-4,box.w+8,box.h+8); ctx.setLineDash([]);
          ctx.fillStyle='rgba(0,229,255,0.08)'; ctx.fillRect(box.x,box.y,box.w,box.h); ctx.restore();
        }
      }
      // Selection marquee.
      if (mode === 'select' && selectionDrag && mousePos) {
        const sx=Math.min(selectionDrag.x,mousePos.x), sy=Math.min(selectionDrag.y,mousePos.y);
        const sw=Math.abs(mousePos.x-selectionDrag.x), sh=Math.abs(mousePos.y-selectionDrag.y);
        ctx.save(); ctx.strokeStyle='#00E5FF'; ctx.fillStyle='rgba(0,229,255,0.10)'; ctx.lineWidth=2; ctx.setLineDash([6,4]); ctx.strokeRect(sx,sy,sw,sh); ctx.setLineDash([]); ctx.fillRect(sx,sy,sw,sh); ctx.restore();
      }
      // Spawn points
      spawnPoints.forEach((sp, i) => {
        ctx.fillStyle = sp.color;
        ctx.shadowColor = sp.color; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 14, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 11px Orbitron'; ctx.textAlign = 'center';
        ctx.fillText(`P${i + 1}`, sp.x, sp.y + 4);
        if (mode === 'spawn' && i === spawnSelect) {
          ctx.strokeStyle = '#FFD700'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(sp.x, sp.y, 18, 0, Math.PI * 2); ctx.stroke();
        }
      });
      // Hazard zones (editor preview — simplified colored boxes with labels)
      hazards.forEach((hz, i) => {
        const def = HAZARD_TYPES.find(t => t.id === hz.type) || HAZARD_TYPES[0];
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = def.color;
        ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = def.color; ctx.lineWidth = 2;
        ctx.setLineDash(hz.type === 'moving' ? [4, 4] : []);
        ctx.strokeRect(hz.x, hz.y, hz.w, hz.h);
        ctx.setLineDash([]);
        // moving saw travel range (horizontal or vertical)
        if (hz.type === 'moving' && hz.range) {
          ctx.strokeStyle = def.color + '88'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
          ctx.beginPath();
          if ((hz.axis || 'horizontal') === 'vertical') {
            ctx.moveTo(hz.x + hz.w / 2, hz.y - hz.range / 2); ctx.lineTo(hz.x + hz.w / 2, hz.y + hz.range / 2);
          } else {
            ctx.moveTo(hz.x - hz.range / 2, hz.y + hz.h / 2); ctx.lineTo(hz.x + hz.range / 2, hz.y + hz.h / 2);
          }
          ctx.stroke(); ctx.setLineDash([]);
        }
        // generic motion travel path (fire/electric/water/wind/catapult with `move`)
        if (hz.move) {
          const ax = hz.move.axis || 'horizontal';
          const rng = hz.move.range || 200;
          ctx.strokeStyle = def.color + 'AA'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
          ctx.beginPath();
          if (ax === 'vertical') { ctx.moveTo(hz.x + hz.w / 2, hz.y - rng / 2); ctx.lineTo(hz.x + hz.w / 2, hz.y + hz.h + rng / 2); }
          else { ctx.moveTo(hz.x - rng / 2, hz.y + hz.h / 2); ctx.lineTo(hz.x + hz.w + rng / 2, hz.y + hz.h / 2); }
          ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 9px Orbitron'; ctx.textAlign = 'center';
        const dirArrow = hz.dir ? (hz.dir === 'left' ? ' ←' : hz.dir === 'right' ? ' →' : hz.dir === 'up' ? ' ↑' : hz.dir === 'down' ? ' ↓' : '') : '';
        ctx.fillText(`${def.icon} ${def.name}${dirArrow}`, hz.x + hz.w / 2, hz.y - 4);
        // remove highlight
        if (mode === 'remove') { ctx.strokeStyle = '#FF4444'; ctx.lineWidth = 1.5; ctx.strokeRect(hz.x - 2, hz.y - 2, hz.w + 4, hz.h + 4); }
        // selected hazard highlight (size/motion editing or moving)
        if ((mode === 'hazard' || mode === 'move') && selectedHazardIdx === i) { ctx.strokeStyle = '#FF6600'; ctx.lineWidth = 3; ctx.strokeRect(hz.x - 3, hz.y - 3, hz.w + 6, hz.h + 6); }
      });
      // Knockback objects (editor preview — colored circles with type labels)
      objects.forEach((obj, i) => {
        const def = OBJECT_TYPES.find(t => t.id === obj.type) || OBJECT_TYPES[0];
        const r = (def.size || 24) / 2;
        ctx.fillStyle = def.color; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.arc(obj.x, obj.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#FFF'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 8px Orbitron'; ctx.textAlign = 'center';
        ctx.fillText(def.icon, obj.x, obj.y + 3);
        ctx.fillStyle = '#FFF'; ctx.font = '8px Orbitron';
        ctx.fillText(def.name, obj.x, obj.y - r - 4);
        if (mode === 'remove') { ctx.strokeStyle = '#FF4444'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(obj.x, obj.y, r + 3, 0, Math.PI * 2); ctx.stroke(); }
      });
      // Blue dotted drag preview
      if (drag && mousePos && mode === 'add' && (drag.platformIdx == null || drag.platformIdx < 0)) {
        const px = Math.min(drag.x, mousePos.x), py = Math.min(drag.y, mousePos.y);
        const pw = Math.abs(mousePos.x - drag.x), ph = Math.abs(mousePos.y - drag.y);
        ctx.strokeStyle = '#4488FF'; ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(px, py, pw, ph);
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(68,136,255,0.12)'; ctx.fillRect(px, py, pw, ph);
        ctx.fillStyle = '#4488FF'; ctx.font = 'bold 10px Orbitron'; ctx.textAlign = 'left';
        ctx.fillText(`${Math.round(pw)}×${Math.round(ph)}`, px + 4, py - 4);
      }
      // Portal link lines — each pair gets a random-colored dotted line so links are trackable
      const portalList = hazards.filter(h => h.type === 'portal');
      for (let pi = 0; pi < portalList.length; pi += 2) {
        if (!portalList[pi + 1]) continue;
        const a = portalList[pi], b = portalList[pi + 1];
        // Stable random color per pair index (deterministic so it doesn't flicker)
        const hue = (pi * 47) % 360;
        ctx.strokeStyle = `hsl(${hue}, 90%, 65%)`;
        ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(a.x + a.w / 2, a.y + a.h / 2);
        ctx.lineTo(b.x + b.w / 2, b.y + b.h / 2);
        ctx.stroke();
        ctx.setLineDash([]);
        // small link badge at midpoint
        ctx.fillStyle = `hsl(${hue}, 90%, 65%)`;
        ctx.font = 'bold 9px Orbitron'; ctx.textAlign = 'center';
        ctx.fillText(`LINK ${pi / 2 + 1}`, (a.x + b.x) / 2 + a.w / 2, (a.y + b.y) / 2 + a.h / 2);
      }
      ctx.restore();
      requestAnimationFrame(loop);
    };
    loop();
    return () => { r = false; };
  }, [platforms, freehandStrokes, freehandDiameter, drag, mousePos, mode, backdrop, spawnPoints, spawnSelect, hazards, objects, hazardType, objectType, selectedHazardIdx, camera, perimeter]);

  const pos = (e) => {
    const c = canvasRef.current; const rect = c.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (CANVAS_W / rect.width);
    const sy = (e.clientY - rect.top) * (CANVAS_H / rect.height);
    return {
      x: (sx - ORIGIN_X - camera.x) / camera.zoom,
      y: (sy - ORIGIN_Y - camera.y) / camera.zoom,
    };
  };

  const findPlatformAt = (x, y) => platforms.findIndex(p => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h);
  const entityBox = (kind, index) => {
    if (kind === 'platform') { const q=platforms[index]; return q ? {x:q.x,y:q.y,w:q.w,h:q.h} : null; }
    if (kind === 'hazard') { const q=hazards[index]; return q ? {x:q.x,y:q.y,w:q.w,h:q.h} : null; }
    if (kind === 'object') { const q=objects[index]; return q ? {x:q.x-q.w/2,y:q.y-q.h/2,w:q.w,h:q.h} : null; }
    if (kind === 'freehand') {
      const q=freehandStrokes[index]; if (!q?.points?.length) return null;
      const r=(Number(q.diameter)||36)/2; const xs=q.points.map(p=>p.x), ys=q.points.map(p=>p.y);
      return {x:Math.min(...xs)-r,y:Math.min(...ys)-r,w:Math.max(...xs)-Math.min(...xs)+r*2,h:Math.max(...ys)-Math.min(...ys)+r*2};
    }
    return null;
  };
  const boxesIntersect = (a,b) => a && b && a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
  const entitiesInRect = (rect) => {
    const out=[];
    platforms.forEach((q,i)=>{if(boxesIntersect(rect,{x:q.x,y:q.y,w:q.w,h:q.h})) out.push({kind:'platform',index:i});});
    hazards.forEach((q,i)=>{if(boxesIntersect(rect,{x:q.x,y:q.y,w:q.w,h:q.h})) out.push({kind:'hazard',index:i});});
    objects.forEach((q,i)=>{if(boxesIntersect(rect,{x:q.x-q.w/2,y:q.y-q.h/2,w:q.w,h:q.h})) out.push({kind:'object',index:i});});
    freehandStrokes.forEach((q,i)=>{const b=entityBox('freehand',i); if(boxesIntersect(rect,b)) out.push({kind:'freehand',index:i});});
    return out;
  };
  const copySelection = async () => {
    if (!selectedEntities.length) return;
    const payload = selectedEntities.map(sel => ({ kind:sel.kind, data: JSON.parse(JSON.stringify(sel.kind==='platform'?platforms[sel.index]:sel.kind==='hazard'?hazards[sel.index]:sel.kind==='object'?objects[sel.index]:freehandStrokes[sel.index])) }));
    setClipboardEntities(payload);
    setPasteArmed(true);
    try { await navigator.clipboard?.writeText(JSON.stringify(payload)); } catch {}
  };
  const pasteSelectionAt = (targetX = null, targetY = null, source = clipboardEntities) => {
    if (!source.length) return;
    const first = source[0]?.data || {};
    const anchor = first?.x != null && first?.y != null
      ? { x: Number(first.x), y: Number(first.y) }
      : first?.points?.length
        ? { x: Number(first.points[0].x), y: Number(first.points[0].y) }
        : { x: 0, y: 0 };
    const dx = targetX == null ? 40 : Number(targetX) - anchor.x;
    const dy = targetY == null ? 40 : Number(targetY) - anchor.y;
    const newSel=[]; const nextP=[...platforms], nextH=[...hazards], nextO=[...objects], nextF=[...freehandStrokes];
    source.forEach(item=>{
      const d=JSON.parse(JSON.stringify(item.data || {}));
      if(item.kind==='platform'){
        d.x+=dx; d.y+=dy; newSel.push({kind:'platform',index:nextP.length}); nextP.push(d);
      } else if(item.kind==='hazard'){
        d.x+=dx; d.y+=dy;
        if(d.move){ d.move={...d.move,startX:(d.move.startX??item.data.x)+dx,startY:(d.move.startY??item.data.y)+dy}; }
        newSel.push({kind:'hazard',index:nextH.length}); nextH.push(d);
      } else if(item.kind==='object'){
        d.x+=dx; d.y+=dy; d._originX=d.x; d._originY=d.y; newSel.push({kind:'object',index:nextO.length}); nextO.push(d);
      } else if(item.kind==='freehand'){
        d.points=(d.points||[]).map(pt=>({x:Number(pt.x)+dx,y:Number(pt.y)+dy}));
        if(d.move){ d.move={...d.move,startX:(d.move.startX??anchor.x)+dx,startY:(d.move.startY??anchor.y)+dy}; }
        newSel.push({kind:'freehand',index:nextF.length}); nextF.push(d);
      }
    });
    setPlatforms(nextP); setHazards(nextH); setObjects(nextO); setFreehandStrokes(nextF); setSelectedEntities(newSel); setPasteArmed(false);
  };
  const pasteFromSystemClipboard = async () => {
    // Prefer a valid stage selection copied from another editor instance/app; fall back
    // to this editor's in-memory clipboard if browser permissions deny clipboard reads.
    try {
      const external = decodeStageClipboard(await navigator.clipboard?.readText?.());
      if (external.length) { setClipboardEntities(external); pasteSelectionAt(null, null, external); return; }
    } catch { /* permission/security error: local clipboard remains usable */ }
    pasteSelection();
  };
  const pasteSelection = () => pasteSelectionAt(null, null);
  const duplicateSelection = () => {
    if (!selectedEntities.length) return;
    const payload = selectedEntities.map(sel => {
      const sourceData = sel.kind === 'platform' ? platforms[sel.index]
        : sel.kind === 'hazard' ? hazards[sel.index]
        : sel.kind === 'object' ? objects[sel.index]
        : freehandStrokes[sel.index];
      return sourceData ? { kind: sel.kind, data: JSON.parse(JSON.stringify(sourceData)) } : null;
    }).filter(Boolean);
    setClipboardEntities(payload); pasteSelectionAt(null, null, payload);
  };

  const flipSelectionHorizontally = () => {
    if (!selectedEntities.length) return;
    const boxes = selectedEntities.map(sel => entityBox(sel.kind, sel.index)).filter(Boolean);
    if (!boxes.length) return;
    const left=Math.min(...boxes.map(b=>b.x)), right=Math.max(...boxes.map(b=>b.x+b.w)), center=(left+right)/2;
    const flipX = x => center - (x - center);
    setPlatforms(prev=>prev.map((p,i)=>selectedEntities.some(s=>s.kind==='platform'&&s.index===i) ? {...p,x:flipX(p.x+p.w)-p.w} : p));
    setHazards(prev=>prev.map((h,i)=>selectedEntities.some(s=>s.kind==='hazard'&&s.index===i) ? {...h,x:flipX(h.x+h.w)-h.w} : h));
    setObjects(prev=>prev.map((o,i)=>selectedEntities.some(s=>s.kind==='object'&&s.index===i) ? {...o,x:flipX(o.x)} : o));
    setFreehandStrokes(prev=>prev.map((st,i)=>selectedEntities.some(s=>s.kind==='freehand'&&s.index===i) ? {...st,points:(st.points||[]).map(pt=>({x:flipX(pt.x),y:pt.y}))} : st));
  };


  // Selection alignment/distribution utilities operate on entity bounding boxes and
  // preserve each object's shape, motion settings, and material.
  const moveSelectedByOffsets = (offsets) => {
    const dxByIndex = offsets.map(o => o.dx || 0), dyByIndex = offsets.map(o => o.dy || 0);
    setPlatforms(prev => prev.map((p,i) => { const k=selectedEntities.findIndex(s=>s.kind==='platform'&&s.index===i); return k<0 ? p : {...p,x:p.x+dxByIndex[k],y:p.y+dyByIndex[k]}; }));
    setHazards(prev => prev.map((h,i) => { const k=selectedEntities.findIndex(s=>s.kind==='hazard'&&s.index===i); if(k<0)return h; const dx=dxByIndex[k],dy=dyByIndex[k]; return {...h,x:h.x+dx,y:h.y+dy, ...(h.move?{move:{...h.move,startX:(h.move.startX??h.x)+dx,startY:(h.move.startY??h.y)+dy}}:{})}; }));
    setObjects(prev => prev.map((o,i) => { const k=selectedEntities.findIndex(s=>s.kind==='object'&&s.index===i); if(k<0)return o; const dx=dxByIndex[k],dy=dyByIndex[k]; return {...o,x:o.x+dx,y:o.y+dy,_originX:(o._originX??o.x)+dx,_originY:(o._originY??o.y)+dy}; }));
    setFreehandStrokes(prev => prev.map((st,i) => { const k=selectedEntities.findIndex(s=>s.kind==='freehand'&&s.index===i); if(k<0)return st; const dx=dxByIndex[k],dy=dyByIndex[k]; return {...st,points:(st.points||[]).map(pt=>({x:pt.x+dx,y:pt.y+dy})), ...(st.move?{move:{...st.move,startX:(st.move.startX??0)+dx,startY:(st.move.startY??0)+dy}}:{})}; }));
  };
  const alignSelection = (edge) => {
    const boxes=selectedEntities.map(sel=>entityBox(sel.kind,sel.index)); if(boxes.length<2||boxes.some(b=>!b))return;
    const minX=Math.min(...boxes.map(b=>b.x)),maxX=Math.max(...boxes.map(b=>b.x+b.w),),minY=Math.min(...boxes.map(b=>b.y)),maxY=Math.max(...boxes.map(b=>b.y+b.h));
    const target=edge==='left'?minX:edge==='right'?maxX:edge==='top'?minY:edge==='bottom'?maxY:edge==='centerX'?(minX+maxX)/2:(minY+maxY)/2;
    moveSelectedByOffsets(boxes.map(b=>({dx:edge==='left'?minX-b.x:edge==='right'?maxX-(b.x+b.w):edge==='centerX'?target-(b.x+b.w/2):0,dy:edge==='top'?minY-b.y:edge==='bottom'?maxY-(b.y+b.h):edge==='centerY'?target-(b.y+b.h/2):0})));
  };
  const distributeSelection = (axis) => {
    const entries=selectedEntities.map((sel,i)=>({sel,i,b:entityBox(sel.kind,sel.index)})).filter(e=>e.b).sort((a,b)=>axis==='x'?a.b.x-b.b.x:a.b.y-b.b.y);
    if(entries.length<3)return; const first=entries[0].b,last=entries[entries.length-1].b;
    const firstStart=axis==='x'?first.x:first.y,lastEnd=axis==='x'?last.x+last.w:last.y+last.h;
    const totalSize=entries.reduce((sum,e)=>sum+(axis==='x'?e.b.w:e.b.h),0),gap=(lastEnd-firstStart-totalSize)/(entries.length-1);
    let cursor=firstStart; const offsets=selectedEntities.map(()=>({dx:0,dy:0}));
    entries.forEach((e,idx)=>{const start=axis==='x'?e.b.x:e.b.y; const delta=idx===0||idx===entries.length-1?0:cursor-start; offsets[e.i][axis==='x'?'dx':'dy']=delta; cursor+=(axis==='x'?e.b.w:e.b.h)+gap;});
    moveSelectedByOffsets(offsets);
  };

  const onDown = (e) => {
    const { x, y } = pos(e);
    // Right-click = place a default-sized block at cursor
    if (e.button === 2) {
      const defW = 160, defH = 20;
      const snap = (v) => gridLock ? Math.round(v / 40) * 40 : Math.round(v);
      setPlatforms([...platforms, { x: snap(x - defW / 2), y: snap(y - defH / 2), w: defW, h: defH, material, ...(material === 'conveyor' ? { conveyorDir } : {}) }]);
      return;
    }
    if (mode === 'select' && pasteArmed && clipboardEntities.length) {
      pasteSelectionAt(x, y);
      return;
    }
    if (mode === 'freehand') {
      setDrag({ freehand: true, points: [{ x, y }] });
      setMousePos({ x, y });
      return;
    }
    if (mode === 'select') {
      // Clicking a selected entity starts a group drag; otherwise start a marquee.
      const hit = [...selectedEntities].reverse().find(sel => { const b=entityBox(sel.kind,sel.index); return b && x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h; });
      if (hit) {
        setDrag({ x, y, group: true, startX:x, startY:y, lastX:x, lastY:y, selected:[...selectedEntities] });
      } else {
        setSelectionDrag({ x, y }); setMousePos({x,y});
        if (!e.shiftKey) setSelectedEntities([]);
      }
      return;
    }
    if (mode === 'cursor') {
      setDrag({ x: e.clientX, y: e.clientY, cameraPan: true, lastScreenX: e.clientX, lastScreenY: e.clientY });
      return;
    }
    if (mode === 'perimeter' && perimeter.enabled) {
      const eps = 14 / camera.zoom;
      const hit = Math.abs(x-perimeter.left) <= eps ? 'left' : Math.abs(x-perimeter.right) <= eps ? 'right' : Math.abs(y-perimeter.top) <= eps ? 'top' : Math.abs(y-perimeter.bottom) <= eps ? 'bottom' : null;
      if (hit) { setPerimeterDrag(hit); setDrag({ perimeter: true }); return; }
      return;
    }

    if (mode === 'spawn') {
      const newSpawns = [...spawnPoints];
      newSpawns[spawnSelect] = { ...newSpawns[spawnSelect], x, y };
      setSpawnPoints(newSpawns);
      return;
    }
    if (mode === 'remove') {
      const i = findPlatformAt(x, y);
      if (i >= 0) { setPlatforms(platforms.filter((_, idx) => idx !== i)); return; }
      // remove hazard at point
      const hzIdx = hazards.findIndex(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
      if (hzIdx >= 0) { setHazards(hazards.filter((_, idx) => idx !== hzIdx)); return; }
      // remove object at point (circle hit test)
      const objIdx = objects.findIndex(o => { const r = 20; return Math.hypot(x - o.x, y - o.y) < r + 6; });
      if (objIdx >= 0) { setObjects(objects.filter((_, idx) => idx !== objIdx)); return; }
      const freeIdx = freehandStrokes.findIndex(st => pointNearFreehand(x, y, st));
      if (freeIdx >= 0) { setFreehandStrokes(freehandStrokes.filter((_, idx) => idx !== freeIdx)); if (selectedFreehandIdx === freeIdx) setSelectedFreehandIdx(null); return; }
      return;
    }
    if (mode === 'hazard') {
      const snap = (v) => gridLock ? Math.round(v / 40) * 40 : Math.round(v);
      // Click an existing hazard → select it for editing (size + motion)
      const existIdx = hazards.findIndex(h => x >= h.x - 4 && x <= h.x + h.w + 4 && y >= h.y - 4 && y <= h.y + h.h + 4);
      if (existIdx >= 0) {
        const eh = hazards[existIdx];
        setSelectedHazardIdx(existIdx);
        setHazardType(eh.type);
        setHazardW(eh.w); setHazardH(eh.h);
        if (eh.type === 'moving') { setHazardAxis(eh.axis || 'horizontal'); setHazardSpeed(eh.speed || 2.5); setHazardRange(eh.range || 200); setHazardMotion(false); }
        else if (eh.move) { setHazardMotion(true); setHazardAxis(eh.move.axis || 'horizontal'); setHazardSpeed(eh.move.speed || 2.5); setHazardRange(eh.move.range || 200); }
        else setHazardMotion(false);
        if (eh.type === 'catapult') setCatapultDir(eh.dir || 'right');
        if (eh.type === 'wind') { setWindDir(eh.dir || 'right'); setWindStrength(eh.strength || 3); }
        return;
      }
      const hzOpts = { w: hazardW, h: hazardH,
        ...(hazardType === 'moving' ? { axis: hazardAxis, speed: hazardSpeed, range: hazardRange }
        : hazardType === 'catapult' ? { dir: catapultDir }
        : hazardType === 'wind' ? { dir: windDir, strength: windStrength }
        : {}) };
      const hz = makeHazard(hazardType, snap(x), snap(y), hzOpts);
      // center the hazard on the cursor
      hz.x = snap(x - hz.w / 2); hz.y = snap(y - hz.h / 2);
      if (hz.startX != null) hz.startX = hz.x;
      if (hz.startY != null) hz.startY = hz.y;
      // Apply generic motion to non-moving, non-portal hazards
      if (hazardMotion && hazardType !== 'moving' && hazardType !== 'portal') {
        hz.move = { axis: hazardAxis, speed: hazardSpeed, range: hazardRange, startX: hz.x, startY: hz.y, dir: 1 };
      }
      setHazards([...hazards, hz]);
      setSelectedHazardIdx(null);
      return;
    }
    if (mode === 'move') {
      const snap = (v) => gridLock ? Math.round(v / 40) * 40 : Math.round(v);
      // hazard?
      const hzIdx = hazards.findIndex(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
      if (hzIdx >= 0) {
        const h = hazards[hzIdx];
        setDrag({ x, y, hazardIdx: hzIdx, offsetX: x - h.x, offsetY: y - h.y });
        setSelectedHazardIdx(hzIdx);
        return;
      }
      // object?
      const objIdx = objects.findIndex(o => Math.hypot(x - o.x, y - o.y) < 24);
      if (objIdx >= 0) {
        const o = objects[objIdx];
        setDrag({ x, y, objectIdx: objIdx, offsetX: x - o.x, offsetY: y - o.y });
        return;
      }
      // platform?
      const pi = findPlatformAt(x, y);
      if (pi >= 0) {
        const p = platforms[pi];
        setDrag({ x, y, platformIdx: pi, offsetX: x - p.x, offsetY: y - p.y });
      }
      return;
    }
    if (mode === 'item') {
      const snap = (v) => gridLock ? Math.round(v / 40) * 40 : Math.round(v);
      setObjects([...objects, makeObject(objectType, snap(x), snap(y))]);
      return;
    }
    if (mode === 'motion') {
      const freeIdx = freehandStrokes.findIndex(st => pointNearFreehand(x, y, st));
      if (freeIdx >= 0) {
        setSelectedFreehandIdx(freeIdx); setSelectedMotionId(null); setSelectedHazardIdx(null); setMotionTarget({ kind: 'freehand', index: freeIdx });
        const existing = normalizeMotion(freehandStrokes[freeIdx].motion);
        if (existing) {
          setMotionPattern(existing.mode === 'pingpong' ? 'pingpong' : 'chain');
          setMotionDirection(existing.direction || existing.chain?.[0]?.direction || 'right');
          setMotionDistance(existing.distance || existing.chain?.[0]?.distance || 160);
          setMotionSpeed(existing.speed || existing.chain?.[0]?.speed || 100);
          setMotionLoop(!!existing.loop);
          setMotionChain(existing.chain?.length ? existing.chain.slice(0,10) : [makeMotionStep(existing.direction || 'right', existing.distance || 160, existing.speed || 100)]);
        }
        return;
      }
      const i = findPlatformAt(x, y);
      if (i >= 0) {
        setSelectedMotionId(i); setSelectedHazardIdx(null); setMotionTarget({ kind: 'platform', index: i });
        const existing = normalizeMotion(platforms[i].motion || platforms[i].move);
        if (existing) {
          setMotionPattern(existing.mode === 'pingpong' ? 'pingpong' : 'chain');
          setMotionDirection(existing.direction || existing.chain?.[0]?.direction || 'right');
          setMotionDistance(existing.distance || existing.chain?.[0]?.distance || 160);
          setMotionSpeed(existing.speed || existing.chain?.[0]?.speed || 100);
          setMotionLoop(!!existing.loop);
          setMotionChain(existing.chain?.length ? existing.chain.slice(0,10) : [makeMotionStep(existing.direction || 'right', existing.distance || 160, existing.speed || 100)]);
        }
        return;
      }
      const hi = hazards.findIndex(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
      if (hi >= 0) {
        setSelectedHazardIdx(hi); setSelectedMotionId(null); setMotionTarget({ kind: 'hazard', index: hi });
        const existing = normalizeMotion(hazards[hi].motion || hazards[hi].move);
        if (existing) {
          setMotionPattern(existing.mode === 'pingpong' ? 'pingpong' : 'chain');
          setMotionDirection(existing.direction || existing.chain?.[0]?.direction || 'right');
          setMotionDistance(existing.distance || existing.chain?.[0]?.distance || 160);
          setMotionSpeed(existing.speed || existing.chain?.[0]?.speed || 100);
          setMotionLoop(!!existing.loop);
          setMotionChain(existing.chain?.length ? existing.chain.slice(0,10) : [makeMotionStep(existing.direction || 'right', existing.distance || 160, existing.speed || 100)]);
        }
        return;
      }
      setSelectedMotionId(null); setSelectedHazardIdx(null); setMotionTarget(null);
      return;
    }
    // ADD mode: freehand strokes behave like real editor objects and can be dragged.
    const freeIdx = freehandStrokes.findIndex(st => pointNearFreehand(x, y, st));
    if (freeIdx >= 0) {
      setSelectedFreehandIdx(freeIdx);
      setDrag({ x, y, freehandIdx: freeIdx, lastX: x, lastY: y });
      return;
    }
    // ADD mode: if clicking on an existing platform, drag it instead of drawing a new one
    const i = findPlatformAt(x, y);
    if (i >= 0) {
      const p = platforms[i];
      setDrag({ x, y, platformIdx: i, offsetX: x - p.x, offsetY: y - p.y });
    } else {
      setDrag({ x, y, platformIdx: -1 });
    }
    setMousePos({ x, y });
  };
  const onMove = (e) => {
    const mp = pos(e);
    setMousePos(mp);
    if (drag?.freehand && mode === 'freehand') {
      setDrag(d => {
        const pts = d.points || [];
        const last = pts[pts.length - 1];
        if (!last || Math.hypot(mp.x - last.x, mp.y - last.y) >= 3) return { ...d, points: [...pts, { x: mp.x, y: mp.y }] };
        return d;
      });
      return;
    }
    if (mode === 'select' && selectionDrag && !drag) return;
    if (drag?.cameraPan) {
      const dx = e.clientX - drag.lastScreenX, dy = e.clientY - drag.lastScreenY;
      setCamera(c => ({ ...c, x: c.x + dx, y: c.y + dy }));
      setDrag(d => ({ ...d, lastScreenX: e.clientX, lastScreenY: e.clientY }));
      return;
    }
    if (drag?.perimeter && perimeterDrag) {
      setPerimeter(prev => {
        const n={...prev};
        if(perimeterDrag==='left') n.left=Math.min(x,n.right-40);
        if(perimeterDrag==='right') n.right=Math.max(x,n.left+40);
        if(perimeterDrag==='top') n.top=Math.min(y,n.bottom-40);
        if(perimeterDrag==='bottom') n.bottom=Math.max(y,n.top+40);
        return n;
      });
      return;
    }
    if (!drag) return;
    const snap = (v) => gridLock ? Math.round(v / 40) * 40 : Math.round(v);
    if (drag.freehandIdx >= 0) {
      const dx = mp.x - (drag.lastX ?? mp.x), dy = mp.y - (drag.lastY ?? mp.y);
      if (dx || dy) { setFreehandStrokes(prev => prev.map((q,i)=>i===drag.freehandIdx?{...q,points:q.points.map(pt=>({x:pt.x+dx,y:pt.y+dy}))}:q)); drag.lastX=mp.x; drag.lastY=mp.y; }
      return;
    }
    if (drag.group) {
      const dx=mp.x-(drag.lastX??mp.x), dy=mp.y-(drag.lastY??mp.y);
      const snapDelta=(v)=>gridLock ? Math.round(v/40)*40 : v;
      const sx=snapDelta(dx), sy=snapDelta(dy);
      if(sx||sy){
        setPlatforms(prev=>prev.map((q,i)=>drag.selected.some(z=>z.kind==='platform'&&z.index===i)?{...q,x:q.x+sx,y:q.y+sy}:q));
        setHazards(prev=>prev.map((q,i)=>drag.selected.some(z=>z.kind==='hazard'&&z.index===i)?{...q,x:q.x+sx,y:q.y+sy,move:q.move?{...q.move,startX:(q.move.startX??q.x)+sx,startY:(q.move.startY??q.y)+sy}:q.move}:q));
        setObjects(prev=>prev.map((q,i)=>drag.selected.some(z=>z.kind==='object'&&z.index===i)?{...q,x:q.x+sx,y:q.y+sy,_originX:(q._originX??q.x)+sx,_originY:(q._originY??q.y)+sy}:q));
        setFreehandStrokes(prev=>prev.map((q,i)=>drag.selected.some(z=>z.kind==='freehand'&&z.index===i)?{...q,points:q.points.map(pt=>({x:pt.x+sx,y:pt.y+sy}))}:q));
        drag.lastX=mp.x; drag.lastY=mp.y;
      }
      return;
    }
    if (drag.platformIdx >= 0) {
      const next = [...platforms];
      next[drag.platformIdx] = { ...next[drag.platformIdx], x: snap(mp.x - drag.offsetX), y: snap(mp.y - drag.offsetY) };
      setPlatforms(next);
    }
    if (drag.hazardIdx >= 0) {
      const next = [...hazards];
      const h = next[drag.hazardIdx];
      const nx = snap(mp.x - drag.offsetX), ny = snap(mp.y - drag.offsetY);
      const updated = { ...h, x: nx, y: ny };
      if (h.move) updated.move = { ...h.move, startX: nx, startY: ny };
      if (h.type === 'moving') { updated.startX = nx; updated.startY = ny; }
      next[drag.hazardIdx] = updated;
      setHazards(next);
    }
    if (drag.objectIdx >= 0) {
      const next = [...objects];
      const nx = snap(mp.x - drag.offsetX), ny = snap(mp.y - drag.offsetY);
      next[drag.objectIdx] = { ...next[drag.objectIdx], x: nx, y: ny, _originX: nx, _originY: ny };
      setObjects(next);
    }
  };
  const onUp = (e) => {
    if (drag?.freehand && mode === 'freehand') {
      const points = drag.points || [];
      if (points.length) { const safe = sanitizeFreehandStroke({ material, diameter: Math.max(4, Number(freehandDiameter) || 36), points }); if (safe) setFreehandStrokes(prev => [...prev, safe]); }
      setDrag(null); setMousePos(null);
      return;
    }
    if (mode === 'select' && selectionDrag && !drag) {
      const mp=pos(e); const rect={x:Math.min(selectionDrag.x,mp.x),y:Math.min(selectionDrag.y,mp.y),w:Math.abs(mp.x-selectionDrag.x),h:Math.abs(mp.y-selectionDrag.y)};
      const found=entitiesInRect(rect);
      setSelectedEntities(prev => selectionDrag && (e.shiftKey ? [...prev,...found.filter(a=>!prev.some(b=>b.kind===a.kind&&b.index===a.index))] : found));
      setSelectionDrag(null);setMousePos(null);return;
    }
    if (!drag) return;
    if (drag.freehandIdx >= 0) { setDrag(null); setPerimeterDrag(null); setMousePos(null); return; }
    if (drag.platformIdx < 0) {
      const { x, y } = pos(e);
      const px = Math.min(drag.x, x), py = Math.min(drag.y, y);
      const pw = Math.abs(x - drag.x), ph = Math.abs(y - drag.y);
      if (pw > 20 && ph > 8) {
        const snap = (v) => gridLock ? Math.round(v / 40) * 40 : Math.round(v);
        setPlatforms([...platforms, { x: snap(px), y: snap(py), w: snap(pw), h: Math.max(10, snap(ph)), material, ...(material === 'conveyor' ? { conveyorDir } : {}) }]);
      }
    }
    setDrag(null); setPerimeterDrag(null);
    setMousePos(null);
  };

  // Load a saved stage into the editor for editing (tracks which slot is being edited)
  const loadStage = (stage, idx) => {
    setSelectedEntities([]); setSelectionDrag(null); setClipboardEntities([]); setPasteArmed(false);
    const rawPlatforms = stage.platforms || stage;
    const storedFreehand = (Array.isArray(stage.freehandStrokes) ? stage.freehandStrokes : []).map(st => sanitizeFreehandStroke(st)).filter(Boolean);
    setFreehandStrokes(storedFreehand);
    setPlatforms(Array.isArray(stage.freehandStrokes) ? rawPlatforms.filter(p => !p?._freehandSegment) : rawPlatforms);
    setStageName(stage.name || 'Custom Stage');
    setStageEmoji(stage.emoji || '🎨');
    setBackdrop(stage.backdrop || 'splitcity');
    setPerimeter(stage.killPerimeter || { enabled: true, left: -500, right: 1780, top: -600, bottom: 1170, motions: { left: null, right: null, top: null, bottom: null } });
    setStageCamera(stage.stageCamera || { zoom: stage.cameraZoom || 1, motion: stage.cameraMotion || null });
    const cm = stage.stageCamera?.motion || stage.cameraMotion;
    setCameraMotionEnabled(!!cm);
    if (cm) { setCameraMotionPattern(cm.mode === 'pingpong' ? 'pingpong' : 'chain'); setCameraMotionDirection(cm.direction || cm.chain?.[0]?.direction || 'right'); setCameraMotionDistance(cm.distance || cm.chain?.[0]?.distance || 300); setCameraMotionSpeed(cm.speed || cm.chain?.[0]?.speed || 100); setCameraMotionLoop(cm.loop !== false); setCameraMotionChain(cm.chain?.length ? cm.chain.slice(0,10) : [makeMotionStep(cm.direction || 'right', cm.distance || 300, cm.speed || 100)]); }
    if (stage.spawnPoints) setSpawnPoints(stage.spawnPoints);
    setHazards(stage.hazards || []);
    setObjects(stage.objects || []);
    setEditingIndex(idx);
    setIsDownloaded(!!stage.downloaded);
    setOriginalOwnerId(stage.originalOwnerId || null);
    setTab('editor');
  };

  // Render stage thumbnail preview on a small canvas
  const renderThumbnail = (ctx, stage, w, h) => {
    // Saved stages can come from older versions where the stage itself was
    // stored as the platform array. Normalize both shapes before rendering.
    const safeStage = stage && typeof stage === 'object' ? stage : {};
    const platforms = Array.isArray(safeStage.platforms)
      ? safeStage.platforms
      : Array.isArray(stage)
        ? stage
        : [];
    ctx.clearRect(0, 0, w, h);

    // STAGE_BACKDROPS now stores { id, name } only. Do not read bd.colors
    // here — that was the crash that made SEE STAGES fail to render. Use the
    // same procedural background renderer as the actual stage preview.
    drawStageBackground(ctx, w, h, 0, safeStage.backdrop || 'splitcity', null, null);

    const sx = w / 1280, sy = h / 720;
    platforms.slice(0, 1000).forEach(p => {
      const x=Number(p?.x), y=Number(p?.y), pw=Number(p?.w), ph=Number(p?.h);
      if (![x,y,pw,ph].every(Number.isFinite)) return;
      const mat = MATERIALS.find(m => m.id === (p.material || 'normal')) || MATERIALS[0];
      ctx.fillStyle = mat.color || '#777';
      ctx.fillRect(x * sx, y * sy, Math.max(1, pw * sx), Math.max(2, ph * sy));
      try { drawMaterialOverlay(ctx, { ...p, x: x * sx, y: y * sy, w: Math.max(1,pw * sx), h: Math.max(2,ph * sy) }, 0); } catch {}
    });
    (Array.isArray(safeStage.freehandStrokes) ? safeStage.freehandStrokes : []).slice(0,64).forEach(st => {
      const safe = sanitizeFreehandStroke(st); if (!safe) return;
      try { ctx.beginPath(); ctx.lineWidth=Math.max(1,(safe.diameter||36)*sx); ctx.lineCap='round'; ctx.lineJoin='round'; ctx.strokeStyle=(MATERIALS.find(m=>m.id===safe.material)||MATERIALS[0]).color||'#777'; safe.points.forEach((q,i)=>i?ctx.lineTo(q.x*sx,q.y*sy):ctx.moveTo(q.x*sx,q.y*sy)); ctx.stroke(); } catch {}
    });
    // hazards + objects in thumbnail
    (Array.isArray(safeStage.hazards) ? safeStage.hazards : []).forEach(hz => {
      const def = HAZARD_TYPES.find(t => t.id === hz.type) || HAZARD_TYPES[0];
      ctx.globalAlpha = 0.6; ctx.fillStyle = def.color;
      ctx.fillRect(hz.x * sx, hz.y * sy, Math.max(2, hz.w * sx), Math.max(2, hz.h * sy));
      ctx.globalAlpha = 1;
    });
    (Array.isArray(safeStage.objects) ? safeStage.objects : []).forEach(o => {
      const def = OBJECT_TYPES.find(t => t.id === o.type) || OBJECT_TYPES[0];
      ctx.fillStyle = def.color;
      ctx.beginPath(); ctx.arc(o.x * sx, o.y * sy, Math.max(2, def.size * sx * 0.5), 0, Math.PI * 2); ctx.fill();
    });
  };

  const buildMotion = (pattern, direction, distance, speed, loop, chain) => ({
    enabled: true, mode: pattern === 'pingpong' ? 'pingpong' : 'chain', direction, distance: Number(distance) || 0, speed: Number(speed) || 100, loop: !!loop, chain: (chain || []).slice(0,10).map(s => makeMotionStep(s.direction, s.distance, s.speed))
  });
  const applyMotionToTarget = (motion) => {
    if (!motionTarget) return;
    if (motionTarget.kind === 'platform') setPlatforms(prev => prev.map((p,i) => i === motionTarget.index ? { ...p, move: motion, motion } : p));
    if (motionTarget.kind === 'hazard') setHazards(prev => prev.map((h,i) => i === motionTarget.index ? { ...h, move: motion, motion } : h));
    if (motionTarget.kind === 'freehand') setFreehandStrokes(prev => prev.map((st,i) => i === motionTarget.index ? { ...st, motion } : st));
  };
  const stageHierarchy = [
    ...platforms.map((p, index) => ({ kind: 'platform', index, label: `Platform ${index + 1} · ${MATERIALS.find(m => m.id === p.material)?.name || p.material || 'Normal'}` })),
    ...hazards.map((h, index) => ({ kind: 'hazard', index, label: `Hazard ${index + 1} · ${HAZARD_TYPES.find(t => t.id === h.type)?.name || h.type}` })),
    ...objects.map((o, index) => ({ kind: 'object', index, label: `Item ${index + 1} · ${OBJECT_TYPES.find(t => t.id === o.type)?.name || o.type}` })),
    ...freehandStrokes.map((_, index) => ({ kind: 'freehand', index, label: `Freehand ${index + 1}` })),
    ...spawnPoints.map((_, index) => ({ kind: 'spawn', index, label: `Spawn P${index + 1}` })),
  ].filter(item => item.label.toLowerCase().includes(hierarchySearch.trim().toLowerCase()));

  const stagePreviewData = {
    platforms: [...platforms.filter(p => !p?._freehandSegment), ...expandFreehandToPlatforms(freehandStrokes)],
    freehandStrokes, hazards, objects, spawnPoints, backdrop, killPerimeter: perimeter,
    stageCamera: {
      ...stageCamera,
      zoom: Number(stageCamera.zoom || 1),
      motion: cameraMotionEnabled ? buildMotion(cameraMotionPattern, cameraMotionDirection, cameraMotionDistance, cameraMotionSpeed, cameraMotionLoop, cameraMotionChain) : null
    }
  };

  return (
    <div className="w-full max-w-5xl flex flex-col gap-3">
        <div className="sticky top-0 z-30 mb-3 rounded-xl border-2 border-accent/50 bg-card/95 backdrop-blur p-3 shadow-xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-xs text-accent">EDITOR QUICK START</span>
            <span className="text-[10px] text-muted-foreground">1. Pick a mode → 2. Click/drag → 3. Tune the selected object → 4. SAVE STAGE</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1 text-[9px] font-heading">
            <span className="px-2 py-1 rounded bg-secondary">PLATFORM = place floors</span>
            <span className="px-2 py-1 rounded bg-secondary">SPAWN = P1–P4</span>
            <span className="px-2 py-1 rounded bg-secondary">HAZARD = traps</span>
            <span className="px-2 py-1 rounded bg-secondary">ITEM = pickups</span>
            <span className="px-2 py-1 rounded bg-secondary">MOVE = drag anything</span>
            <span className="px-2 py-1 rounded bg-secondary">MOTION = animate selected object</span>
          </div>
        </div>

      <div className="flex justify-between items-center flex-wrap gap-2">
        <h2 className="text-2xl font-heading text-accent tracking-wider">STAGE EDITOR</h2>
        <div className="flex gap-2 flex-wrap">
          {tab === 'editor' && <><button title="Undo (Ctrl/Cmd+Z)" disabled={historyState.cursor <= 0} onClick={undoEdit} className="px-3 py-1 rounded font-heading text-xs bg-secondary text-secondary-foreground disabled:opacity-40">UNDO</button><button title="Redo (Ctrl/Cmd+Y)" disabled={historyState.cursor >= historyState.length - 1} onClick={redoEdit} className="px-3 py-1 rounded font-heading text-xs bg-secondary text-secondary-foreground disabled:opacity-40">REDO</button><span className="px-2 py-1 rounded bg-secondary/60 text-[9px] text-muted-foreground">HISTORY {Math.max(0, historyState.cursor + 1)}/{historyState.length}</span></>}
          {tab === 'editor' && <button onClick={() => setPreviewOpen(true)} className="px-3 py-1 rounded font-heading text-xs bg-cyan-600 text-white">PREVIEW</button>}
          <button onClick={() => setTab('editor')} className={`px-3 py-1 rounded font-heading text-xs ${tab === 'editor' ? 'bg-accent text-accent-foreground' : 'bg-secondary text-secondary-foreground'}`}>EDIT</button>
          <button onClick={() => setTab('stages')} className={`px-3 py-1 rounded font-heading text-xs ${tab === 'stages' ? 'bg-accent text-accent-foreground' : 'bg-secondary text-secondary-foreground'}`}>SEE STAGES ({savedStages.length})</button>
          {tab === 'stages' && <button onClick={() => setShowWorldStages(true)} className="px-3 py-1 bg-secondary text-secondary-foreground rounded font-heading text-xs"><GameIcon emoji="🌍" size={14} /> WORLD STAGES</button>}
          <button onClick={onBack} className="px-3 py-1 bg-secondary text-secondary-foreground rounded font-heading text-sm"><GameIcon emoji="←" size={14} /> BACK</button>
        </div>
      </div>

      {showWorldStages && (
        <WorldStages
          onBack={() => setShowWorldStages(false)}
          onPlay={(s) => {
            // Import world stage into local custom stages
            const stageData = s.stage_data || {};
            const imported = {
              ...stageData,
              platforms: Array.isArray(stageData.platforms) ? stageData.platforms : [],
              spawnPoints: stageData.spawnPoints || null,
              backdrop: stageData.backdrop || s.backdrop || 'city',
              name: s.name || stageData.name || 'Imported Stage',
              emoji: s.emoji || stageData.emoji || '🎨',
              hazards: Array.isArray(stageData.hazards) ? stageData.hazards : [],
              objects: Array.isArray(stageData.objects) ? stageData.objects : [],
              freehandStrokes: (Array.isArray(stageData.freehandStrokes) ? stageData.freehandStrokes : []).map(st => sanitizeFreehandStroke(st)).filter(Boolean).slice(0,64),
              downloaded: true,
              originalOwnerId: s.owner_user_id,
            };
            onSave?.(imported);
            setShowWorldStages(false);
            setTab('editor');
          }}
          onDownload={(s) => {
            const stageData = s.stage_data || {};
            onSave?.({
              ...stageData,
              platforms: Array.isArray(stageData.platforms) ? stageData.platforms : [],
              spawnPoints: stageData.spawnPoints || null,
              backdrop: stageData.backdrop || s.backdrop || 'city',
              name: s.name || stageData.name || 'Downloaded Stage',
              emoji: s.emoji || stageData.emoji || '🎨',
              hazards: Array.isArray(stageData.hazards) ? stageData.hazards : [],
              objects: Array.isArray(stageData.objects) ? stageData.objects : [],
              freehandStrokes: (Array.isArray(stageData.freehandStrokes) ? stageData.freehandStrokes : []).map(st => sanitizeFreehandStroke(st)).filter(Boolean).slice(0,64),
              downloaded: true,
              originalOwnerId: s.owner_user_id,
            });
          }}
        />
      )}

      {tab === 'stages' && !showWorldStages && (
        <div className="flex flex-col gap-3">
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setShowWorldStages(false)} className="px-3 py-1 bg-accent text-accent-foreground rounded font-heading text-xs">MY STAGES ({savedStages.length})</button>
            <button onClick={() => setShowWorldStages(true)} className="px-3 py-1 bg-secondary text-secondary-foreground rounded font-heading text-xs"><GameIcon emoji="🌍" size={14} /> WORLD STAGES</button>
          </div>
          {savedStages.length === 0 ? (
            <div className="bg-card border border-border rounded-xl p-8 text-center">
              <p className="text-muted-foreground font-body text-sm">No saved stages yet. Create one in the EDIT tab, or browse WORLD STAGES to play stages made by anyone.</p>
              <div className="flex justify-center gap-2 mt-4">
                <button onClick={() => setTab('editor')} className="px-4 py-2 bg-accent text-accent-foreground rounded font-heading text-xs hover:opacity-80">GO TO EDITOR <GameIcon emoji="→" size={14} /></button>
                <button onClick={() => setShowWorldStages(true)} className="px-4 py-2 bg-secondary text-secondary-foreground rounded font-heading text-xs hover:opacity-80"><GameIcon emoji="🌍" size={14} /> WORLD STAGES</button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {savedStages.map((stage, i) => (
                <div key={i} className="bg-card border border-border rounded-xl p-3 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{stage.emoji || <GameIcon emoji="🎨" size={14} />}</span>
                    <span className="font-heading text-sm text-foreground">{stage.name || 'Custom Stage'}</span>
                  </div>
                  <StageThumbnail stage={stage} renderFn={renderThumbnail} />
                  <div className="flex gap-2">
                    <button onClick={() => loadStage(stage, i)} className="flex-1 px-3 py-1.5 bg-accent text-accent-foreground rounded font-heading text-xs hover:opacity-80"><GameIcon emoji="✎" size={14} /> EDIT</button>
                    <button onClick={() => { if (confirm(`Delete "${stage.name || 'Custom Stage'}"?`)) onDeleteStage?.(i); }} className="px-3 py-1.5 bg-destructive text-destructive-foreground rounded font-heading text-xs hover:opacity-80"><GameIcon emoji="🗑" size={14} /> DELETE</button>
                  </div>
                  <p className="text-[9px] text-muted-foreground font-body">
                    {(Array.isArray(stage.platforms) ? stage.platforms : []).length} platforms · {BACKDROPS.find(b => b.id === stage.backdrop)?.name || 'Default'}{((stage.hazards || []).length || (stage.objects || []).length) ? ` · ${(stage.hazards || []).length} hazards · ${(stage.objects || []).length} items` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'editor' && (
        <>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setMode('add')} className={`px-3 py-1 rounded font-heading text-xs ${mode === 'add' ? 'bg-accent text-accent-foreground' : 'bg-secondary text-secondary-foreground'}`}>ADD (drag)</button>
          <button onClick={() => setMode('freehand')} className={`px-3 py-1 rounded font-heading text-xs ${mode === 'freehand' ? 'bg-accent text-accent-foreground' : 'bg-secondary text-secondary-foreground'}`}>FREEHAND</button>
          <button onClick={() => setMode('select')} className={`px-3 py-1 rounded font-heading text-xs ${mode === 'select' ? 'bg-cyan-600 text-white' : 'bg-secondary text-secondary-foreground'}`}>SELECT</button>
          {mode === 'select' && <><button onClick={copySelection} disabled={!selectedEntities.length} className="px-3 py-1 rounded font-heading text-xs bg-secondary text-secondary-foreground disabled:opacity-40">COPY</button><button onClick={pasteSelection} disabled={!clipboardEntities.length} className="px-3 py-1 rounded font-heading text-xs bg-secondary text-secondary-foreground disabled:opacity-40">PASTE</button><button onClick={flipSelectionHorizontally} disabled={!selectedEntities.length} className="px-3 py-1 rounded font-heading text-xs bg-secondary text-secondary-foreground disabled:opacity-40">ROTATE ↔</button><span className="text-[9px] text-muted-foreground">{pasteArmed ? 'CLICK A LOCATION TO PASTE' : `${selectedEntities.length} selected · Shift+drag adds`}</span></>}
          {mode === 'select' && <div className="flex items-center gap-1 flex-wrap border border-border rounded px-2 py-1"><span className="text-[9px] text-muted-foreground mr-1">ALIGN:</span>{[['left','LEFT'],['centerX','CENTER X'],['right','RIGHT'],['top','TOP'],['centerY','CENTER Y'],['bottom','BOTTOM']].map(([key,label])=><button key={key} disabled={selectedEntities.length<2} onClick={()=>alignSelection(key)} className="px-2 py-1 rounded bg-secondary text-secondary-foreground text-[9px] disabled:opacity-40">{label}</button>)}<span className="text-[9px] text-muted-foreground ml-1">DISTRIBUTE:</span><button disabled={selectedEntities.length<3} onClick={()=>distributeSelection('x')} className="px-2 py-1 rounded bg-secondary text-secondary-foreground text-[9px] disabled:opacity-40">HORIZONTAL</button><button disabled={selectedEntities.length<3} onClick={()=>distributeSelection('y')} className="px-2 py-1 rounded bg-secondary text-secondary-foreground text-[9px] disabled:opacity-40">VERTICAL</button></div>}
          <button onClick={() => setMode('cursor')} className={`px-3 py-1 rounded font-heading text-xs ${mode === 'cursor' ? 'bg-cyan-600 text-white' : 'bg-secondary text-secondary-foreground'}`}>CURSOR</button>
          <button onClick={() => setMode('remove')} className={`px-3 py-1 rounded font-heading text-xs ${mode === 'remove' ? 'bg-destructive text-destructive-foreground' : 'bg-secondary text-secondary-foreground'}`}>REMOVE</button>
          <button onClick={() => setMode('spawn')} className={`px-3 py-1 rounded font-heading text-xs ${mode === 'spawn' ? 'bg-green-600 text-white' : 'bg-secondary text-secondary-foreground'}`}>SPAWN</button>
          <button onClick={() => setMode('motion')} className={`px-3 py-1 rounded font-heading text-xs ${mode === 'motion' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>MOTION</button>
          <button onClick={() => setMode('perimeter')} className={`px-3 py-1 rounded font-heading text-xs ${mode === 'perimeter' ? 'bg-red-600 text-white' : 'bg-secondary text-secondary-foreground'}`}>KO PERIMETER</button>
          <button onClick={() => setMode('camera')} className={`px-3 py-1 rounded font-heading text-xs ${mode === 'camera' ? 'bg-indigo-600 text-white' : 'bg-secondary text-secondary-foreground'}`}>CAMERA</button>
          <button onClick={() => setMode('hazard')} className={`px-3 py-1 rounded font-heading text-xs ${mode === 'hazard' ? 'bg-orange-600 text-white' : 'bg-secondary text-secondary-foreground'}`}>HAZARD</button>
          <button onClick={() => setMode('item')} className={`px-3 py-1 rounded font-heading text-xs ${mode === 'item' ? 'bg-purple-600 text-white' : 'bg-secondary text-secondary-foreground'}`}>ITEM</button>
          <button onClick={() => setMode('move')} className={`px-3 py-1 rounded font-heading text-xs ${mode === 'move' ? 'bg-cyan-600 text-white' : 'bg-secondary text-secondary-foreground'}`}>MOVE</button>
          {mode === 'hazard' && (
            <div className="flex items-center gap-1 flex-wrap border border-border rounded-lg px-2 py-1">
              <span className="text-[10px] font-heading text-muted-foreground">TYPE:</span>
              {HAZARD_TYPES.map(t => (
                <button key={t.id} onClick={() => { setHazardType(t.id); setSelectedHazardIdx(null); setHazardW(t.defaultW); setHazardH(t.defaultH); setHazardMotion(false); }} className={`px-2 py-1 rounded font-heading text-[10px] border-2 ${hazardType === t.id ? 'border-accent' : 'border-border'}`} style={{ background: hazardType === t.id ? t.color + '33' : 'transparent' }}>{t.icon} {t.name}</button>
              ))}
              {/* Size + generic motion controls (all hazard types) */}
              <span className="text-[10px] font-heading text-muted-foreground ml-2">W:</span>
              <input type="range" min="20" max="600" step="10" value={hazardW} onChange={e => { const v = parseInt(e.target.value); setHazardW(v); if (selectedHazardIdx != null) setHazards(hazards.map((h, i) => i === selectedHazardIdx ? { ...h, w: v } : h)); }} className="w-16" />
              <span className="text-[9px] w-8">{hazardW}</span>
              <span className="text-[10px] font-heading text-muted-foreground">H:</span>
              <input type="range" min="20" max="400" step="10" value={hazardH} onChange={e => { const v = parseInt(e.target.value); setHazardH(v); if (selectedHazardIdx != null) setHazards(hazards.map((h, i) => i === selectedHazardIdx ? { ...h, h: v } : h)); }} className="w-16" />
              <span className="text-[9px] w-8">{hazardH}</span>
              {hazardType !== 'moving' && hazardType !== 'portal' && (
                <>
                  <span className="text-[10px] font-heading text-muted-foreground ml-2">MOTION:</span>
                  <button onClick={() => {
                    const next = !hazardMotion; setHazardMotion(next);
                    if (selectedHazardIdx != null) setHazards(hazards.map((h, i) => i === selectedHazardIdx ? (next ? { ...h, move: h.move || { axis: hazardAxis, speed: hazardSpeed, range: hazardRange, startX: h.x, startY: h.y, dir: 1 } } : { ...h, move: null }) : h));
                  }} className={`px-2 py-1 rounded font-heading text-[10px] border-2 ${hazardMotion ? 'border-accent bg-accent/20' : 'border-border'}`}>{hazardMotion ? 'ON' : 'OFF'}</button>
                  {hazardMotion && (
                    <>
                      <span className="text-[10px] font-heading text-muted-foreground">AXIS:</span>
                      {['horizontal','vertical'].map(ax => (
                        <button key={ax} onClick={() => { setHazardAxis(ax); if (selectedHazardIdx != null) setHazards(hazards.map((h, i) => i === selectedHazardIdx && h.move ? { ...h, move: { ...h.move, axis: ax } } : h)); }} className={`px-2 py-1 rounded font-heading text-[10px] border-2 ${hazardAxis === ax ? 'border-accent' : 'border-border'}`}>{ax === 'horizontal' ? '← →' : '↑ ↓'}</button>
                      ))}
                      <span className="text-[10px] font-heading text-muted-foreground">SPD:</span>
                      <input type="range" min="0.5" max="6" step="0.5" value={hazardSpeed} onChange={e => { const v = parseFloat(e.target.value); setHazardSpeed(v); if (selectedHazardIdx != null) setHazards(hazards.map((h, i) => i === selectedHazardIdx && h.move ? { ...h, move: { ...h.move, speed: v } } : h)); }} className="w-14" />
                      <span className="text-[9px] w-6">{hazardSpeed}</span>
                      <span className="text-[10px] font-heading text-muted-foreground">RNG:</span>
                      <input type="range" min="40" max="600" step="20" value={hazardRange} onChange={e => { const v = parseInt(e.target.value); setHazardRange(v); if (selectedHazardIdx != null) setHazards(hazards.map((h, i) => i === selectedHazardIdx && h.move ? { ...h, move: { ...h.move, range: v } } : h)); }} className="w-14" />
                      <span className="text-[9px] w-8">{hazardRange}</span>
                    </>
                  )}
                </>
              )}
              {selectedHazardIdx != null && <span className="text-[10px] text-accent font-heading ml-2">EDITING #{selectedHazardIdx + 1}</span>}
              {hazardType === 'moving' && (
                <>
                  <span className="text-[10px] font-heading text-muted-foreground ml-2">AXIS:</span>
                  {['horizontal','vertical'].map(ax => (
                    <button key={ax} onClick={() => {
                      setHazardAxis(ax);
                      if (selectedHazardIdx != null) setHazards(hazards.map((h, i) => i === selectedHazardIdx ? { ...h, axis: ax, vx: ax === 'horizontal' ? (h.speed || hazardSpeed) : 0, vy: ax === 'vertical' ? (h.speed || hazardSpeed) : 0 } : h));
                    }} className={`px-2 py-1 rounded font-heading text-[10px] border-2 ${hazardAxis === ax ? 'border-accent' : 'border-border'}`}>{ax === 'horizontal' ? '← →' : '↑ ↓'}</button>
                  ))}
                  <span className="text-[10px] font-heading text-muted-foreground">SPD:</span>
                  <input type="range" min="0.5" max="6" step="0.5" value={hazardSpeed} onChange={e => {
                    const v = parseFloat(e.target.value); setHazardSpeed(v);
                    if (selectedHazardIdx != null) setHazards(hazards.map((h, i) => i === selectedHazardIdx ? { ...h, speed: v, vx: (h.axis || 'horizontal') === 'horizontal' ? v : 0, vy: (h.axis || 'horizontal') === 'vertical' ? v : 0 } : h));
                  }} className="w-16" />
                  <span className="text-[9px] w-6">{hazardSpeed}</span>
                  <span className="text-[10px] font-heading text-muted-foreground">RNG:</span>
                  <input type="range" min="40" max="600" step="20" value={hazardRange} onChange={e => {
                    const v = parseInt(e.target.value); setHazardRange(v);
                    if (selectedHazardIdx != null) setHazards(hazards.map((h, i) => i === selectedHazardIdx ? { ...h, range: v } : h));
                  }} className="w-16" />
                  <span className="text-[9px] w-8">{hazardRange}</span>
                  {selectedHazardIdx != null && <span className="text-[10px] text-accent font-heading">EDITING SAW #{selectedHazardIdx + 1}</span>}
                </>
              )}
              {hazardType === 'portal' && <span className="text-[10px] text-accent font-heading ml-2">Portals auto-link in pairs (1&2, 3&4…) — a colored dotted line shows each link.</span>}
              {hazardType === 'catapult' && (
                <>
                  <span className="text-[10px] font-heading text-muted-foreground ml-2">DIR:</span>
                  {['left','right','up'].map(d => (
                    <button key={d} onClick={() => setCatapultDir(d)} className={`px-2 py-1 rounded font-heading text-[10px] border-2 ${catapultDir === d ? 'border-accent' : 'border-border'}`}>{d === 'left' ? '←' : d === 'right' ? '→' : '↑'}</button>
                  ))}
                  <span className="text-[10px] text-muted-foreground font-body">Launches fighters on touch.</span>
                </>
              )}
              {hazardType === 'wind' && (
                <>
                  <span className="text-[10px] font-heading text-muted-foreground ml-2">DIR:</span>
                  {['left','right','up','down'].map(d => (
                    <button key={d} onClick={() => setWindDir(d)} className={`px-2 py-1 rounded font-heading text-[10px] border-2 ${windDir === d ? 'border-accent' : 'border-border'}`}>{d === 'left' ? '←' : d === 'right' ? '→' : d === 'up' ? '↑' : '↓'}</button>
                  ))}
                  <span className="text-[10px] font-heading text-muted-foreground">STR:</span>
                  <input type="range" min="1" max="8" step="0.5" value={windStrength} onChange={e => setWindStrength(parseFloat(e.target.value))} className="w-16" />
                  <span className="text-[9px] w-6">{windStrength}</span>
                  <span className="text-[10px] text-muted-foreground font-body">Pushes fighters & items inside the zone.</span>
                </>
              )}
              <span className="text-[10px] text-muted-foreground font-body ml-1">Click canvas to place. REMOVE mode deletes.</span>
            </div>
          )}
          {mode === 'item' && (
            <div className="flex items-center gap-1 flex-wrap border border-border rounded-lg px-2 py-1">
              <span className="text-[10px] font-heading text-muted-foreground">TYPE:</span>
              {OBJECT_TYPES.map(t => (
                <button key={t.id} onClick={() => setObjectType(t.id)} className={`px-2 py-1 rounded font-heading text-[10px] border-2 ${objectType === t.id ? 'border-accent' : 'border-border'}`} style={{ background: objectType === t.id ? t.color + '33' : 'transparent' }}>{t.icon} {t.name}</button>
              ))}
              <span className="text-[10px] text-muted-foreground font-body ml-1">Click canvas to place. REMOVE mode deletes.</span>
            </div>
          )}
          {mode === 'motion' && (
            <div className="flex items-center gap-2 flex-wrap border border-border rounded-lg px-2 py-1">
              <span className="text-[10px] font-heading text-accent">TARGET:</span><span className="text-[10px]">{motionTarget ? `${motionTarget.kind.toUpperCase()} #${motionTarget.index + 1}` : 'CLICK A MATERIAL/HAZARD'}</span>
              <span className="text-[10px] font-heading text-muted-foreground">PATTERN:</span>
              {['pingpong','chain'].map(v => <button key={v} onClick={() => setMotionPattern(v)} className={`px-2 py-1 rounded text-[10px] border-2 ${motionPattern===v?'border-accent':'border-border'}`}>{v === 'pingpong' ? 'BACK/FORTH' : 'CHAIN'}</button>)}
              <span className="text-[10px] font-heading text-muted-foreground">DIR:</span>
              {Object.keys({left:1,right:1,up:1,down:1,upLeft:1,upRight:1,downLeft:1,downRight:1}).map(d => <button key={d} onClick={() => setMotionDirection(d)} className={`px-1.5 py-1 rounded text-[11px] border-2 ${motionDirection===d?'border-accent':'border-border'}`}>{({left:'←',right:'→',up:'↑',down:'↓',upLeft:'↖',upRight:'↗',downLeft:'↙',downRight:'↘'})[d]}</button>)}
              <span className="text-[10px] font-heading text-muted-foreground">SPD</span><input type="range" min="20" max="500" step="10" value={motionSpeed*100} onChange={e=>setMotionSpeed(Number(e.target.value)/100)} className="w-16"/><span className="text-[9px]">{Math.round(motionSpeed*100)}</span>
              <span className="text-[10px] font-heading text-muted-foreground">DIST</span><input type="range" min="0" max="1500" step="10" value={motionDistance} onChange={e=>setMotionDistance(Number(e.target.value))} className="w-16"/><span className="text-[9px]">{motionDistance}</span>
              {motionPattern === 'chain' && <><span className="text-[10px] font-heading text-muted-foreground">LOOP</span><button onClick={()=>setMotionLoop(v=>!v)} className={`px-2 py-1 rounded text-[10px] border-2 ${motionLoop?'border-accent bg-accent/20':'border-border'}`}>{motionLoop?'ON ↻':'OFF'}</button><button onClick={()=>setMotionChain(c=>c.length>=10?c:[...c,makeMotionStep(motionDirection,motionDistance,motionSpeed*100)])} className="px-2 py-1 rounded text-[10px] bg-secondary">+ STEP</button><span className="text-[9px]">{motionChain.length}/10</span><button onClick={()=>setMotionChain(c=>c.length>1?c.slice(0,-1):c)} className="px-2 py-1 rounded text-[10px] bg-secondary">− STEP</button></>}
              <button onClick={()=>applyMotionToTarget(buildMotion(motionPattern,motionDirection,motionDistance,motionSpeed*100,motionLoop,motionChain))} disabled={!motionTarget} className="px-2 py-1 rounded text-[10px] bg-primary text-primary-foreground disabled:opacity-40">APPLY</button>
              <button onClick={()=>{if(motionTarget?.kind==='platform')setPlatforms(p=>p.map((q,i)=>i===motionTarget.index?{...q,move:null,motion:null}:q)); if(motionTarget?.kind==='hazard')setHazards(h=>h.map((q,i)=>i===motionTarget.index?{...q,move:null,motion:null}:q)); if(motionTarget?.kind==='freehand')setFreehandStrokes(st=>st.map((q,i)=>i===motionTarget.index?{...q,move:null,motion:null}:q));}} disabled={!motionTarget} className="px-2 py-1 rounded text-[10px] bg-destructive text-destructive-foreground disabled:opacity-40">CLEAR</button>
              {motionTarget?.kind === 'platform' && <button onClick={()=>setPlatforms(p=>p.map((q,i)=>i===motionTarget.index?{...q,destroyable:!q.destroyable}:q))} className={`px-2 py-1 rounded text-[10px] border-2 ${platforms[motionTarget.index]?.destroyable ? 'border-accent bg-accent/20' : 'border-border'}`}>{platforms[motionTarget.index]?.destroyable ? 'DESTROY ON 💥' : 'DESTROY OFF'}</button>}
              <span className="text-[9px] text-muted-foreground">Chain steps are executed in order. Loop continues from the current endpoint instead of snapping back.</span>
            </div>
          )}
          {mode === 'camera' && (
            <div className="flex items-center gap-2 flex-wrap border border-border rounded-lg px-2 py-1">
              <b className="text-[10px] text-accent">STAGE CAMERA</b>
              <span className="text-[10px]">ZOOM</span><input type="range" min="0.5" max="2" step="0.05" value={stageCamera.zoom} onChange={e=>setStageCamera(c=>({...c,zoom:Number(e.target.value)}))} className="w-20"/><span className="text-[9px]">{Math.round(stageCamera.zoom*100)}%</span>
              <button onClick={()=>setCameraMotionEnabled(v=>!v)} className={`px-2 py-1 rounded text-[10px] border-2 ${cameraMotionEnabled?'border-accent bg-accent/20':'border-border'}`}>{cameraMotionEnabled?'MOTION ON':'MOTION OFF'}</button>
              {cameraMotionEnabled && <><span className="text-[10px]">{cameraMotionPattern==='pingpong'?'BACK/FORTH':'CHAIN'}</span><select value={cameraMotionDirection} onChange={e=>setCameraMotionDirection(e.target.value)} className="bg-secondary text-xs px-1 py-1 rounded"><option value="left">←</option><option value="right">→</option><option value="up">↑</option><option value="down">↓</option><option value="upLeft">↖</option><option value="upRight">↗</option><option value="downLeft">↙</option><option value="downRight">↘</option></select><select value={cameraMotionPattern} onChange={e=>setCameraMotionPattern(e.target.value)} className="bg-secondary text-xs px-1 py-1 rounded"><option value="pingpong">BACK/FORTH</option><option value="chain">CHAIN</option></select><input type="range" min="20" max="500" step="10" value={cameraMotionSpeed} onChange={e=>setCameraMotionSpeed(Number(e.target.value))} className="w-16"/><input type="range" min="20" max="1500" step="10" value={cameraMotionDistance} onChange={e=>setCameraMotionDistance(Number(e.target.value))} className="w-16"/><button onClick={()=>setCameraMotionLoop(v=>!v)} className="px-2 py-1 rounded text-[10px] border border-border">LOOP {cameraMotionLoop?'ON':'OFF'}</button>{cameraMotionPattern==='chain'&&<button onClick={()=>setCameraMotionChain(c=>c.length>=10?c:[...c,makeMotionStep(cameraMotionDirection,cameraMotionDistance,cameraMotionSpeed)])} className="px-2 py-1 rounded text-[10px] bg-secondary">+ STEP</button>}<span className="text-[9px]">{cameraMotionChain.length}/10</span></>}
            </div>
          )}
          {mode === 'perimeter' && <div className="flex items-center gap-2 flex-wrap border border-red-500/30 rounded-lg px-2 py-1">
          <span className="text-[10px] font-heading text-red-300">WALL:</span>
          {['left','right','top','bottom'].map(w => <button key={w} onClick={() => { setPerimeterWall(w); const m = perimeter.motions?.[w]; setPerimeterMotionEnabled(!!m); if (m) { setPerimeterMotionPattern(m.mode === 'pingpong' ? 'pingpong' : 'chain'); setPerimeterMotionDirection(m.direction || m.chain?.[0]?.direction || (w === 'left' || w === 'right' ? 'up' : 'right')); setPerimeterMotionDistance(m.distance || m.chain?.[0]?.distance || 200); setPerimeterMotionSpeed(m.speed || m.chain?.[0]?.speed || 100); setPerimeterMotionLoop(m.loop !== false); setPerimeterMotionChain(m.chain?.length ? m.chain.slice(0,10) : [makeMotionStep(m.direction || 'right', m.distance || 200, m.speed || 100)]); } }} className={`px-2 py-1 rounded text-[10px] border-2 ${perimeterWall===w?'border-red-400 bg-red-500/20':'border-border'}`}>{w.toUpperCase()}</button>)}
          <button onClick={() => { const next = !perimeterMotionEnabled; setPerimeterMotionEnabled(next); const motions = { ...(perimeter.motions || {}) }; motions[perimeterWall] = next ? { enabled:true, mode:perimeterMotionPattern, direction:perimeterMotionDirection, distance:perimeterMotionDistance, speed:perimeterMotionSpeed, loop:perimeterMotionLoop, chain:perimeterMotionChain.slice(0,10) } : null; setPerimeter(p => ({ ...p, motions })); }} className={`px-2 py-1 rounded text-[10px] border-2 ${perimeterMotionEnabled?'border-accent bg-accent/20':'border-border'}`}>{perimeterMotionEnabled?'MOTION ON':'MOTION OFF'}</button>
          {perimeterMotionEnabled && <><select value={perimeterMotionPattern} onChange={e => setPerimeterMotionPattern(e.target.value)} className="bg-secondary rounded px-1 py-1 text-[10px]"><option value="pingpong">BACK/FORTH</option><option value="chain">CHAIN</option></select><select value={perimeterMotionDirection} onChange={e => setPerimeterMotionDirection(e.target.value)} className="bg-secondary rounded px-1 py-1 text-[10px]"><option value="left">←</option><option value="right">→</option><option value="up">↑</option><option value="down">↓</option><option value="upLeft">↖</option><option value="upRight">↗</option><option value="downLeft">↙</option><option value="downRight">↘</option></select><input type="range" min="20" max="1500" step="10" value={perimeterMotionDistance} onChange={e=>setPerimeterMotionDistance(Number(e.target.value))} className="w-16"/><input type="range" min="20" max="500" step="10" value={perimeterMotionSpeed} onChange={e=>setPerimeterMotionSpeed(Number(e.target.value))} className="w-16"/><button onClick={()=>{setPerimeterMotionLoop(v=>!v); setPerimeter(p=>({...p,motions:{...(p.motions||{}),[perimeterWall]:{enabled:true,mode:perimeterMotionPattern,direction:perimeterMotionDirection,distance:perimeterMotionDistance,speed:perimeterMotionSpeed,loop:!perimeterMotionLoop,chain:perimeterMotionChain.slice(0,10)}}}))}} className="px-2 py-1 rounded text-[10px] border border-border">LOOP {perimeterMotionLoop?'ON':'OFF'}</button>{perimeterMotionPattern==='chain'&&<button onClick={()=>setPerimeterMotionChain(c=>c.length>=10?c:[...c,makeMotionStep(perimeterMotionDirection,perimeterMotionDistance,perimeterMotionSpeed)])} className="px-2 py-1 rounded text-[10px] bg-secondary">+ STEP</button>}<span className="text-[9px]">{perimeterMotionChain.length}/10</span></>}
          <button onClick={()=>setPerimeter(p=>({...p,motions:{...(p.motions||{}),[perimeterWall]:null}}))} className="px-2 py-1 rounded text-[10px] bg-destructive text-destructive-foreground">CLEAR WALL MOTION</button>
          <span className="text-[9px] text-muted-foreground">Each wall has its own motion; walls never move as one group.</span>
        </div>}
        {mode === 'spawn' && [0, 1, 2, 3].map(i => (
            <button key={i} onClick={() => setSpawnSelect(i)} className={`px-2 py-1 rounded font-heading text-[10px] ${spawnSelect === i ? 'bg-accent text-accent-foreground' : 'bg-secondary text-secondary-foreground'}`} style={{ color: spawnSelect === i ? '#FFF' : spawnPoints[i].color }}>P{i + 1}</button>
          ))}
          <button onClick={() => setShowGrid(g => !g)} className={`px-3 py-1 rounded font-heading text-xs ${showGrid ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>GRID: {showGrid ? 'ON' : 'OFF'}</button>
          <button onClick={() => setGridLock(g => !g)} className={`px-3 py-1 rounded font-heading text-xs ${gridLock ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>LOCK: {gridLock ? 'ON' : 'OFF'}</button>
          {material === 'conveyor' && (
            <button onClick={() => setConveyorDir(d => -d)} className="px-3 py-1 rounded font-heading text-xs bg-accent text-accent-foreground">CONVEYOR: {conveyorDir > 0 ? <GameIcon emoji="→" size={14} /> : <GameIcon emoji="←" size={14} />}</button>
          )}
          <button onClick={() => setPlatforms([{ x: 40, y: PLAY_H - 120, w: PLAY_W - 80, h: 40, material: 'normal' }, { x: PLAY_W / 2 - 160, y: PLAY_H / 2, w: 320, h: 18, material: 'normal' }])} className="px-3 py-1 bg-secondary text-secondary-foreground rounded font-heading text-xs">RESET</button>
          <button onClick={async () => {
            // Platforms/hazards/objects/spawns are stored in game coords (1280×720),
            // so no scaling is needed — they map 1:1 to the match canvas.
            const stageData = { platforms: [...platforms.filter(p => !p?._freehandSegment), ...expandFreehandToPlatforms(freehandStrokes)], freehandStrokes, name: stageName || 'Custom Stage', emoji: stageEmoji, backdrop, killPerimeter: perimeter, stageCamera: { ...stageCamera, zoom: Number(stageCamera.zoom || 1), motion: cameraMotionEnabled ? buildMotion(cameraMotionPattern, cameraMotionDirection, cameraMotionDistance, cameraMotionSpeed, cameraMotionLoop, cameraMotionChain) : null }, cameraZoom: Number(stageCamera.zoom || 1), cameraMotion: cameraMotionEnabled ? buildMotion(cameraMotionPattern, cameraMotionDirection, cameraMotionDistance, cameraMotionSpeed, cameraMotionLoop, cameraMotionChain) : null, spawnPoints, hazards, objects, _editingIndex: editingIndex, downloaded: isDownloaded, originalOwnerId };
            onSave(stageData);
            // Auto-publish to world — only for stages you created (downloaded stages stay local)
            if (userId && !isDownloaded) {
              setPublishStatus('Publishing…');
              try {
                const entity = stageEntity();
                if (!entity) throw new Error('World Stages entity is not available');
                const existing = typeof entity.filter === 'function' ? await entity.filter({ owner_user_id: userId, name: stageName || 'Custom Stage' }) : [];
                if (existing.length > 0) {
                  // Keep only the most-recently-updated record; update it and delete any older duplicates
                  existing.sort((a, b) => (b.updated_date || '').localeCompare(a.updated_date || ''));
                  const keep = existing[0];
                  await entity.update(keep.id, { stage_data: stageData, backdrop, emoji: stageEmoji });
                  for (const dup of existing.slice(1)) {
                    try { await entity.delete(dup.id); } catch (e) {}
                  }
                } else {
                  await entity.create({ owner_user_id: userId, owner_username: username, name: stageName || 'Custom Stage', description: '', emoji: stageEmoji, backdrop, stage_data: stageData });
                }
                sfx.purchaseSuccess();
                setPublishStatus('Published to world! ✓');
              } catch (e) { setPublishStatus('Publish failed'); sfx.warning(); }
              setTimeout(() => setPublishStatus(''), 3000);
            } else if (isDownloaded) {
              setPublishStatus("Saved locally — downloaded stages don't publish to World Stages.");
              sfx.click();
              setTimeout(() => setPublishStatus(''), 3000);
            }
          }} className="px-4 py-1 bg-primary text-primary-foreground rounded font-heading text-sm">SAVE STAGE</button>
        </div>

      <div className="flex gap-3 flex-wrap items-center bg-card border border-border rounded-xl p-3">
        <span className="text-[10px] font-heading text-muted-foreground">VIEW:</span>
        <button onClick={() => setCamera(c => ({...c, zoom: Math.min(3, c.zoom + 0.1)}))} className="px-2 py-1 bg-secondary rounded text-xs">ZOOM +</button>
        <button onClick={() => setCamera(c => ({...c, zoom: Math.max(0.35, c.zoom - 0.1)}))} className="px-2 py-1 bg-secondary rounded text-xs">ZOOM −</button>
        <span className="text-[10px] font-heading">{Math.round(camera.zoom*100)}%</span>
        <button onClick={() => setCamera({x:0,y:0,zoom:1})} className="px-2 py-1 bg-secondary rounded text-xs">RESET VIEW</button>
        {mode === 'perimeter' && <div className="flex gap-2 flex-wrap items-center">
          <button onClick={() => setPerimeter(p=>({...p,enabled:!p.enabled}))} className="px-2 py-1 rounded text-xs bg-secondary">{perimeter.enabled?'PERIMETER ON':'PERIMETER OFF'}</button>
          <label className="text-[9px]">L <input type="number" value={perimeter.left} onChange={e=>setPerimeter(p=>({...p,left:Number(e.target.value)}))} className="w-16 bg-secondary px-1"/></label>
          <label className="text-[9px]">R <input type="number" value={perimeter.right} onChange={e=>setPerimeter(p=>({...p,right:Number(e.target.value)}))} className="w-16 bg-secondary px-1"/></label>
          <label className="text-[9px]">T <input type="number" value={perimeter.top} onChange={e=>setPerimeter(p=>({...p,top:Number(e.target.value)}))} className="w-16 bg-secondary px-1"/></label>
          <label className="text-[9px]">B <input type="number" value={perimeter.bottom} onChange={e=>setPerimeter(p=>({...p,bottom:Number(e.target.value)}))} className="w-16 bg-secondary px-1"/></label>
          <button onClick={()=>setPerimeter({enabled:false,left:-500,right:1780,top:-600,bottom:1170})} className="px-2 py-1 bg-destructive text-destructive-foreground rounded text-xs">REMOVE</button>
        </div>}
      </div>

      <div className="flex gap-4 flex-wrap items-center bg-card border border-border rounded-xl p-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-heading text-muted-foreground">NAME:</span>
          <input type="text" value={stageName} onChange={e => setStageName(e.target.value)} placeholder="Stage name" maxLength={20}
            className="px-2 py-1 bg-secondary text-secondary-foreground rounded text-xs font-body w-32" />
          <span className="text-[10px] font-heading text-muted-foreground">ICON:</span>
          <input type="text" value={stageEmoji} onChange={e => setStageEmoji(e.target.value)} maxLength={2}
            className="px-2 py-1 bg-secondary text-secondary-foreground rounded text-sm w-10 text-center" />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-heading text-muted-foreground">BACKDROP:</span>
          <select value={backdrop} onChange={e => setBackdrop(e.target.value)} className="px-2 py-1 bg-secondary text-secondary-foreground rounded text-xs font-body">
            {BACKDROPS.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
      </div>

      <div className="flex gap-4 flex-wrap items-center bg-card border border-border rounded-xl p-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-heading text-muted-foreground">MATERIAL:</span>
          {MATERIALS.map(m => (
            <button key={m.id} onClick={() => setMaterial(m.id)}
              className={`px-2 py-1 rounded font-heading text-[10px] border-2 ${material === m.id ? 'border-accent' : 'border-border'}`}
              style={{ backgroundColor: m.color + '33' }}>
              {m.name}
            </button>
          ))}
        </div>
        {mode === 'freehand' && <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-heading text-muted-foreground">FREEHAND DIAMETER:</span>
          <input type="range" min="4" max="180" step="2" value={freehandDiameter} onChange={e => setFreehandDiameter(Number(e.target.value))} className="w-32" />
          <span className="text-[10px] font-heading w-10">{freehandDiameter}px</span>
          <button onClick={() => setFreehandStrokes([])} className="px-2 py-1 rounded text-[10px] bg-destructive text-destructive-foreground">CLEAR FREEHAND</button>
        </div>}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-heading text-accent">STAGE SIZE: FIXED (2280×1770 — full KO perimeter)</span>
          <span className="text-[10px] font-heading text-muted-foreground">SLOTS: {savedStages.length}/10 (includes downloads)</span>
        </div>
        {publishStatus && <p className="text-[10px] font-heading text-accent">{publishStatus}</p>}
      </div>

      <canvas
        ref={canvasRef} width={CANVAS_W} height={CANVAS_H}
        onMouseDown={onDown} onMouseUp={onUp} onMouseMove={onMove}
        onContextMenu={e => e.preventDefault()}
        className="border-2 border-border rounded-lg shadow-2xl w-full"
        style={{ cursor: mode === 'cursor' ? 'grab' : mode === 'remove' ? 'not-allowed' : mode === 'perimeter' ? 'ew-resize' : 'crosshair' }}
      />
      <section className="bg-card border border-border rounded-xl p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-heading text-xs text-accent">STAGE HIERARCHY · {stageHierarchy.length} OBJECTS</h3>
          <input aria-label="Search stage objects" value={hierarchySearch} onChange={e => setHierarchySearch(e.target.value)} placeholder="Search objects…" className="bg-secondary text-foreground border border-border rounded px-2 py-1 text-xs min-w-36" />
        </div>
        {stageHierarchy.length === 0 ? <p className="text-xs text-muted-foreground">No matching objects. Place an object or clear the search.</p> :
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1 max-h-52 overflow-y-auto">
            {stageHierarchy.map(item => {
              const active = item.kind === 'spawn' ? (mode === 'spawn' && spawnSelect === item.index) : selectedEntities.some(sel => sel.kind === item.kind && sel.index === item.index);
              return <button key={`${item.kind}-${item.index}`} onClick={() => { if (item.kind === 'spawn') { setMode('spawn'); setSpawnSelect(item.index); } else { setMode('select'); setSelectedEntities([{ kind: item.kind, index: item.index }]); setPasteArmed(false); } }} className={`text-left text-xs px-2 py-1.5 rounded border ${active ? 'border-accent bg-accent/15 text-foreground' : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground hover:border-primary/50'}`}>{item.label}</button>;
            })}
          </div>}
      </section>

      <div className="bg-card border border-border rounded-xl p-3 text-[10px] text-muted-foreground font-body">
        <p className="font-heading text-accent text-xs mb-1">HOW TO USE</p>
        <p>• <b>ADD mode:</b> Click and drag on the canvas to draw a platform. A blue dotted line shows where the block will be placed — release to confirm.</p>
        <p>• <b>FREEHAND mode:</b> Select a material, choose the diameter, then draw directly on the canvas. Freehand strokes are full editor objects: use ADD/drag to move them, REMOVE to delete them, and MOTION to animate them. They are converted into solid collision segments for fighters and stage items in matches.</p>
        <p>• <b>Right-click:</b> Right-click anywhere on the canvas to instantly place a default-sized block (160×20) using the currently selected material.</p>
        <p>• <b>Grid toggle:</b> Turn the grid on/off for easier alignment.</p>
        <p>• <b>Grid Lock:</b> When ON, platforms snap to 40px grid lines for perfect symmetry.</p>
        <p>• <b>Conveyor Direction:</b> When Conveyor material is selected, use the <GameIcon emoji="→" size={14} />/<GameIcon emoji="←" size={14} /> button to set push direction.</p>
        <p>• <b>REMOVE mode:</b> Click on any platform to delete it.</p>
        <p>• <b>SEE STAGES tab:</b> View, edit, or delete your saved stages.</p>
        <p>• <b>Materials:</b> Ice = near-zero friction. Lava = fall through slowly, take damage, swim up. Water = fall through slowly, swim up. Bounce = launches you upward. Cloud = pass-through, no effect. Spike = damage + knockback. Conveyor = pushes you sideways (direction settable). Acid = damages + disables powers temporarily. Sand = slow to walk on. Quicksand = slowly sinks you. Snow = slowly sinks you, weak jumps. Tar = traps you until hit by an attack. Metal/Glass/Wood/Grass/Rubber/Crystal = normal solid.</p>
        <p>• <b>Name & Icon:</b> Give your stage a name and pick an emoji icon — it shows in the map select screen.</p>
        <p>• <b>Backdrop:</b> Choose from every real stage backdrop already built into Element 6.</p>
        <p>• You can save up to 10 custom stages (this includes stages you download from World Stages — downloads count toward the 10-slot limit).</p>
        <p>• <b>SPAWN mode:</b> Click on the canvas to place a spawn point for P1-P4. Use the P1/P2/P3/P4 buttons to select which player's spawn to move. Spawn points are saved with the stage.</p>
        <p>• <b>MOTION mode:</b> Click any platform to make it move. Set the motion type (<GameIcon emoji="←" size={14} /> <GameIcon emoji="→" size={14} /> horizontal, <GameIcon emoji="↑" size={14} /> <GameIcon emoji="↓" size={14} /> vertical, or STATIC), then adjust SPEED and DISTANCE. A dashed gold line shows the platform's travel range. Click CLEAR to remove motion from the currently selected (orange box) platform. Moving platforms carry any fighter standing on them during a match. Use the DESTROY toggle to mark a platform as destructible — it shows a 💥 icon and crack overlay. Destructible platforms break when hit by attacks during matches and regenerate after 10 seconds.</p>
        <p>• <b>HAZARD mode:</b> Pick a hazard type and click the canvas to place it. Hazards damage fighters during matches. Use REMOVE mode to delete placed hazards.</p>
        <p>• <b>Moving Saw motion:</b> With the Moving Saw type selected, use AXIS (←→ / ↑↓), SPD (speed), and RNG (travel range) to set how a newly placed saw moves. Click an existing saw to select it (orange) and edit its motion live. A dashed line shows the travel path.</p>
        <p>• <b>Portals:</b> Place portals in pairs — they auto-link (1&2, 3&4…). A random-colored dotted line connects each linked pair so you can track them. Fighters teleport between linked portals (1s cooldown).</p>
        <p>• <b>Catapults:</b> Touching a catapult sucks a fighter in, locks them briefly, then launches them in the chosen direction (←, →, or ↑). Pick the direction with the DIR buttons before placing.</p>
        <p>• <b>Wind:</b> A wind zone applies a strong burst in the chosen direction (←, →, ↑, ↓). Set the strength with the STR slider. Both fighters and items inside the zone get pushed each frame.</p>
        <p>• <b>Size:</b> Use the W and H sliders to set the size of any hazard before placing it. Click an existing hazard in HAZARD mode to select it (orange box) and resize it live with the sliders.</p>
        <p>• <b>Motion:</b> Turn the MOTION toggle ON to make a hazard travel back and forth. Set the AXIS (←→ / ↑↓), SPD (speed), and RNG (travel range). Works on Fire, Electric, Water, Wind, and Catapult zones. A dashed line shows the travel path.</p>
        <p>• <b>MOVE mode:</b> Click and drag any hazard, item, or platform to reposition it. Hazards keep their size, motion, and settings when moved.</p>
        <p>• <b>Anti-Gravity material:</b> A semi-transparent field that reverses gravity while a fighter is inside it — they float upward gently. Place it as a platform with the Anti-Grav material selected.</p>
        <p>• <b>ITEM mode:</b> Pick a knockback object type (Heavy, Light, Bouncing, Breakable, Boomerang) and click the canvas to place it. Objects can be hit by attacks to knock them into opponents. Use REMOVE mode to delete placed items.</p>
      </div>
        </>
      )}
    {previewOpen && <StagePreview stage={stagePreviewData} onClose={() => setPreviewOpen(false)} onEdit={() => setPreviewOpen(false)} tools={[
      { id: 'add', label: 'ADD' }, { id: 'select', label: 'SELECT' }, { id: 'move', label: 'MOVE' }, { id: 'motion', label: 'MOTION' }, { id: 'hazard', label: 'HAZARD' }, { id: 'perimeter', label: 'KO PERIMETER' }, { id: 'spawn', label: 'SPAWN' }, { id: 'camera', label: 'CAMERA' }
    ]} onTool={(id) => { setPreviewOpen(false); setMode(id); }} />}
    </div>
  );
}

function pointNearFreehand(x, y, stroke) {
  if (!stroke?.points?.length) return false;
  const r = Math.max(6, (Number(stroke.diameter) || 36) / 2 + 8);
  for (let i = 0; i < stroke.points.length; i++) {
    const a = stroke.points[i];
    if (Math.hypot(x - a.x, y - a.y) <= r) return true;
    if (i > 0) {
      const b = stroke.points[i - 1]; const vx=b.x-a.x, vy=b.y-a.y;
      const len2=vx*vx+vy*vy; const t=len2?Math.max(0,Math.min(1,((x-a.x)*vx+(y-a.y)*vy)/len2)):0;
      const px=a.x+t*vx, py=a.y+t*vy; if (Math.hypot(x-px,y-py)<=r) return true;
    }
  }
  return false;
}

function expandFreehandToPlatforms(strokes = []) {
  return buildFreehandCollisionPlatforms(strokes);
}
