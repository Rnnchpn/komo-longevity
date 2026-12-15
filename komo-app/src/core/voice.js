// Consignes vocales (synthèse du navigateur) et signaux sonores (bips, métronome).
import { audioContext } from './sensors.js';

let enabled = true;
let voice = null;

export function setVoice(on) { enabled = on; if (!on) speechSynthesis?.cancel(); }
export const voiceEnabled = () => enabled;

function pickVoice() {
  if (voice || !('speechSynthesis' in window)) return voice;
  const vs = speechSynthesis.getVoices();
  voice = vs.find(v => v.lang === 'fr-FR' && /Amélie|Audrey|Thomas|Marie/i.test(v.name)) || vs.find(v => v.lang?.startsWith('fr')) || null;
  return voice;
}

/** Dit un texte ; la promesse se résout à la fin (ou après un délai de sécurité). */
export function say(text, { rate = 1, wait = true } = {}) {
  if (!enabled || !('speechSynthesis' in window) || !text) return Promise.resolve();
  return new Promise(resolve => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR'; u.rate = rate;
    const v = pickVoice(); if (v) u.voice = v;
    const done = () => { clearTimeout(guard); resolve(); };
    const guard = setTimeout(done, 1500 + text.length * 90);
    u.onend = done; u.onerror = done;
    speechSynthesis.speak(u);
    if (!wait) done();
  });
}

/** iOS : la synthèse vocale et l'audio doivent être « débloqués » par un geste de l'utilisateur. */
export function unlockAudio() {
  try {
    const ac = audioContext();
    const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource();
    s.buffer = b; s.connect(ac.destination); s.start(0);
    if ('speechSynthesis' in window && enabled) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
  } catch { /* rien */ }
}

export function beep({ freq = 880, ms = 160, gain = 0.25, when = 0 } = {}) {
  const ac = audioContext();
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.value = freq; o.connect(g); g.connect(ac.destination);
  const t = ac.currentTime + when;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.setValueAtTime(gain, t + ms / 1000 - 0.02);
  g.gain.linearRampToValueAtTime(0, t + ms / 1000);
  o.start(t); o.stop(t + ms / 1000 + 0.02);
}

/** Compte à rebours parlé et bipé ; onTick(n) pour l'affichage. */
export async function countdown(n = 3, onTick, signal) {
  for (let i = n; i > 0; i--) {
    if (signal?.aborted) throw new DOMException('Arrêté', 'AbortError');
    onTick?.(i); beep({ freq: 660, ms: 120 });
    await new Promise(r => setTimeout(r, 1000));
  }
  onTick?.(0); beep({ freq: 1040, ms: 300 });
}

/** Métronome : renvoie stop(). */
export function metronome(bpm, onBeat) {
  const iv = setInterval(() => { beep({ freq: 1200, ms: 50, gain: 0.15 }); onBeat?.(); }, 60000 / bpm);
  return () => clearInterval(iv);
}
