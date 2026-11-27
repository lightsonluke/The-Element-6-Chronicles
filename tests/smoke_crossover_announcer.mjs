import assert from 'node:assert/strict';
import { CROSSOVERS, getCrossover, crossoversForChar, getCrossoverColor, getCrossoverAttackColor, getCrossoverParts } from '../replacement_files/crossovers.js';
assert.equal(CROSSOVERS.length, 0);
assert.equal(getCrossover('crossover_pearl_lifeform'), null);
assert.deepEqual(crossoversForChar('pearl'), []);
assert.equal(getCrossoverColor('pearl'), null);
assert.equal(getCrossoverAttackColor('pearl'), null);
assert.deepEqual(getCrossoverParts('pearl'), []);

// Stage clipboard validation rejects malformed/oversized payloads and unknown types.
const { decodeStageClipboard } = await import('../replacement_files/stageClipboard.js');
assert.equal(decodeStageClipboard('not-json').length, 0);
assert.equal(decodeStageClipboard(JSON.stringify([{kind:'evil',data:{x:1,y:1}}])).length, 0);
assert.equal(decodeStageClipboard(JSON.stringify([{kind:'platform',data:{x:1,y:2,w:40,h:10}}])).length, 1);
assert.equal(decodeStageClipboard(JSON.stringify([{kind:'freehand',data:{points:[{x:0,y:0},{x:1,y:1}]}}])).length, 1);
assert.equal(decodeStageClipboard('x'.repeat(2_000_001)).length, 0);

// Mock browser TTS so voice control can be tested deterministically without audio output.
let spoken = [];
let canceled = 0;
let volumeStored = '35';
globalThis.localStorage = { getItem(k) { return k === 'element6_announcer_volume' ? volumeStored : null; } };
class FakeUtterance { constructor(text) { this.text = text; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = null; } }
globalThis.SpeechSynthesisUtterance = FakeUtterance;
globalThis.window = { speechSynthesis: { cancel() { canceled++; }, speak(u) { spoken.push(u); }, getVoices() { return []; } } };
const { announceMenu, stopMenuAnnouncer } = await import('../replacement_files/announcerVoice.js');
assert.equal(announceMenu('Ranked', false), false);
assert.equal(spoken.length, 0);
assert.equal(announceMenu('Enter the Arena', true), true);
assert.equal(spoken[0].text, 'ENTER THE ARENA');
assert.equal(spoken[0].volume, 0.35);
assert.ok(spoken[0].pitch < 0.7 && spoken[0].rate < 0.9);
assert.equal(announceMenu('Enter the Arena', true), false); // duplicate suppression
// Missing stored volume should default to 80%, not mute (Number(null) is 0).
volumeStored = null;
assert.equal(announceMenu('Tournament', true), true);
assert.equal(spoken.at(-1).volume, 0.8);
// Explicit zero remains a valid mute preference.
volumeStored = '0';
assert.equal(announceMenu('Training', true), true);
assert.equal(spoken.at(-1).volume, 0);
stopMenuAnnouncer();
assert.ok(canceled >= 2);
console.log('Crossover-retirement API and mocked announcer tests passed.');
