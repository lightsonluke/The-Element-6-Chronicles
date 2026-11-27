// Lightweight menu announcer. Uses the browser's speech engine as an accessible
// fallback until a studio/generated voice pack is bundled. Calls are event-driven.
let lastAnnouncement = '';
let lastAt = 0;
export function announceMenu(label, enabled = true) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const phrase = String(label || '').trim().toUpperCase();
  if (!phrase) return false;
  const now = Date.now();
  if (phrase === lastAnnouncement && now - lastAt < 1400) return false;
  lastAnnouncement = phrase;
  lastAt = now;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(phrase);
    // Browser speech is a fallback, not a studio recording; use a lower pitch/rate
    // and expose volume through the Settings audio control.
    utterance.rate = 0.78;
    utterance.pitch = 0.48;
    const storedVolume = localStorage.getItem('element6_announcer_volume');
    // Missing preference must default to audible; Number(null) would incorrectly be 0.
    const savedVolume = storedVolume === null || storedVolume === '' ? 80 : Number(storedVolume);
    utterance.volume = Number.isFinite(savedVolume) ? Math.max(0, Math.min(100, savedVolume)) / 100 : 0.8;
    const voices = window.speechSynthesis.getVoices?.() || [];
    utterance.voice = voices.find(v => /en/i.test(v.lang) && /male|david|mark|daniel|alex/i.test(v.name))
      || voices.find(v => /en/i.test(v.lang)) || null;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch { return false; }
}
export function stopMenuAnnouncer() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}
