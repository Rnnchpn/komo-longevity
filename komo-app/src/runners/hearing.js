// Audition au casque : audiométrie tonale (dBFS), chiffres dans le bruit, paires minimales dans le bruit,
// discrimination de hauteur. Aucun casque n'est calibré : seuils relatifs à l'appareil et au casque utilisés.
import { h, sleep } from '../ui/dom.js';
import { screen, aborted, instruction } from '../ui/kit.js';
import { audioContext } from '../core/sensors.js';
import { ToneThreshold, DigitsInNoise, Staircase, triplet } from '../signal/psycho.js';
import { ltass, shapedNoise, rmsOf } from '../signal/audio.js';
import { mean } from '../signal/dsp.js';

const BASE = import.meta.env?.BASE_URL ?? './';
const DIGITS = ['zero', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
export const PAIRS = [['pain', 'bain'], ['toit', 'doigt'], ['car', 'gare'], ['fou', 'vous'], ['sel', 'zele'], ['chou', 'joue'], ['pont', 'bon'], ['temps', 'dent'], ['quai', 'gai'], ['fer', 'verre']];
const SHOW = { zele: 'zèle' };
const db2g = db => 10 ** (db / 20);

const cache = new Map();
async function loadWord(name) {
  if (cache.has(name)) return cache.get(name);
  const ac = audioContext();
  const res = await fetch(`${BASE}audio/fr/${name}.wav`);
  if (!res.ok) throw new Error(`Son manquant : ${name}`);
  const buf = await ac.decodeAudioData(await res.arrayBuffer());
  const x = buf.getChannelData(0), r = rmsOf(x) || 1;
  const out = { sr: buf.sampleRate, x: Float32Array.from(x, v => v / r) }; // RMS = 1
  cache.set(name, out);
  return out;
}

/** Joue un signal mono (Float32Array) dans une oreille ('R', 'L') ou les deux ('B') ; renvoie la fin. */
function playBuffer(x, sr, ear = 'B', when = 0) {
  const ac = audioContext();
  const buf = ac.createBuffer(2, x.length, sr);
  if (ear !== 'R') buf.copyToChannel(x, 0);
  if (ear !== 'L') buf.copyToChannel(x, 1);
  const s = ac.createBufferSource();
  s.buffer = buf; s.connect(ac.destination);
  const t = ac.currentTime + 0.05 + when;
  s.start(t);
  return { stop: () => { try { s.stop(); } catch { /* fini */ } }, ends: t + x.length / sr };
}

/** Son pur pulsé (3 × 220 ms) au niveau donné (dBFS crête), dans une oreille. */
function pulsedTone(freq, levelDb, ear) {
  const ac = audioContext(), sr = ac.sampleRate, n = Math.round(sr * 1.0), x = new Float32Array(n);
  const a = db2g(levelDb), on = Math.round(0.22 * sr), period = Math.round(0.33 * sr), ramp = Math.round(0.02 * sr);
  for (let p = 0; p < 3; p++) for (let i = 0; i < on; i++) {
    const env = Math.min(1, i / ramp, (on - 1 - i) / ramp);
    x[p * period + i] = a * env * Math.sin((2 * Math.PI * freq * (p * period + i)) / sr);
  }
  return playBuffer(x, sr, ear);
}

function tone(freq, levelDb, dur, sr) {
  const n = Math.round(dur * sr), x = new Float32Array(n), a = db2g(levelDb), ramp = Math.round(0.02 * sr);
  for (let i = 0; i < n; i++) x[i] = a * Math.min(1, i / ramp, (n - 1 - i) / ramp) * Math.sin((2 * Math.PI * freq * i) / sr);
  return x;
}

async function headphoneCheck(ctx) {
  const ac = audioContext();
  for (const ear of ['L', 'R']) {
    let ok = false;
    while (!ok) {
      const play = () => playBuffer(tone(1000, -25, 0.8, ac.sampleRate), ac.sampleRate, ear);
      ok = await new Promise((resolve, reject) => {
        aborted(ctx.signal).catch(reject);
        screen(ctx, h('h2', 'Vérification du casque'), h('p', 'Un son va être joué dans une seule oreille. Où l’entendez-vous ?'),
          h('div.actions', h('button.btn.ghost', { type: 'button', onclick: play }, 'Rejouer')),
          h('div.grid2', h('button.key', { type: 'button', onclick: () => resolve(ear === 'L') }, 'Oreille gauche'), h('button.key', { type: 'button', onclick: () => resolve(ear === 'R') }, 'Oreille droite')));
        play();
      });
      if (!ok) {
        await instruction(ctx, 'Casque inversé ?', ['Le son devait être entendu de l’autre côté.', 'Vérifiez le sens du casque (R = droite, L = gauche) et réessayez.'], 'Réessayer');
      }
    }
  }
}

/**
 * Audiométrie tonale ascendante, par oreille, au casque. Niveaux en dBFS (non calibrés en dB HL).
 * def.task = { freqs, ears }
 */
export async function audiometry(def, ctx) {
  const o = def.task;
  await instruction(ctx, def.title, [
    'Installez-vous dans la pièce la plus calme possible.',
    'Mettez un casque ou des écouteurs filaires (évitez la réduction de bruit active et les aides auditives).',
    'Réglez le volume de l’appareil à mi-course et ne le touchez plus pendant le test.',
    'Touchez « J’entends » dès que vous percevez un bip, même très faible.'
  ]);
  await headphoneCheck(ctx);
  const headphones = await new Promise((resolve, reject) => {
    aborted(ctx.signal).catch(reject);
    const inp = h('input', { type: 'text', placeholder: 'ex. EarPods filaires', value: ctx.prefill?.headphones ?? '' });
    screen(ctx, h('h2', 'Quel casque utilisez-vous ?'), h('p.hint', 'Pour comparer vos résultats, refaites toujours le test avec le même casque et le même volume.'), h('label.field', 'Modèle', inp),
      h('div.actions', h('button.btn.primary', { type: 'button', onclick: () => resolve(inp.value.trim() || 'non précisé') }, 'Continuer')));
  });
  const values = {}, flags = [];
  let catches = 0, falseAlarms = 0;
  const present = async (freq, level, ear, isCatch) => {
    const btn = h('button.btn.primary.huge', { type: 'button' }, 'J’entends');
    let heard = false, pressT = 0;
    btn.addEventListener('pointerdown', () => { heard = true; pressT = audioContext().currentTime; });
    screen(ctx, h('p.qcount', `${ear === 'R' ? 'Oreille droite' : 'Oreille gauche'} · ${freq} Hz`), h('div.actions', btn));
    await sleep(1500 + Math.random() * 2000, ctx.signal); // intervalle irrégulier
    heard = false;
    const t0 = audioContext().currentTime;
    if (!isCatch) pulsedTone(freq, level, ear);
    await sleep(2200, ctx.signal);
    return heard && pressT >= t0;
  };
  for (const ear of o.ears) {
    const order = [1000, ...o.freqs.filter(f => f !== 1000)];
    for (const f of order) {
      const tt = new ToneThreshold({ start: -40, min: -95, max: -5 });
      while (!tt.done) {
        if (Math.random() < 0.15) { catches++; if (await present(f, tt.level, ear, true)) falseAlarms++; }
        tt.respond(await present(f, tt.level, ear, false));
      }
      values[`${ear}${f}`] = tt.threshold;
    }
    // Re-test à 1000 Hz : contrôle de fiabilité
    const re = new ToneThreshold({ start: -40, min: -95, max: -5 });
    while (!re.done) re.respond(await present(1000, re.level, ear, false));
    values[`${ear}1000retest`] = re.threshold;
    if (Math.abs(re.threshold - values[`${ear}1000`]) > 10) flags.push(`retest_1000Hz_ecart_${ear}`);
  }
  for (const ear of o.ears) {
    const v = [500, 1000, 2000, 4000].map(f => values[`${ear}${f}`]).filter(Number.isFinite);
    if (v.length === 4) values[`${ear}PTA`] = mean(v);
  }
  if (Number.isFinite(values.RPTA) && Number.isFinite(values.LPTA)) values.asymmetry = values.RPTA - values.LPTA;
  values.falseAlarmRate = catches ? (100 * falseAlarms) / catches : 0;
  if (catches && falseAlarms / catches > 0.25) flags.push('reponses_sans_son_frequentes');
  if (Object.values(values).some(v => v === Infinity)) flags.push('non_entendu_au_maximum');
  for (const k of Object.keys(values)) if (values[k] === Infinity) values[k] = -5;
  return { values, conditions: { headphones, volume: 'mi-course (déclaré)' }, flags, quality: flags.length ? 0.6 : 1 };
}

/** Clavier numérique pour saisir un triplet. */
function digitPad(ctx, n = 3) {
  return new Promise((resolve, reject) => {
    aborted(ctx.signal).catch(reject);
    const typed = [];
    const show = h('div.typed', '_ _ _');
    const upd = () => { show.textContent = Array.from({ length: n }, (_, i) => typed[i] ?? '_').join(' '); };
    const keys = h('div.pad', [1, 2, 3, 4, 5, 6, 7, 8, 9, 'efface', 0].map(k => h('button.key', { type: 'button', onclick: () => {
      if (k === 'efface') typed.pop(); else if (typed.length < n) typed.push(k);
      upd();
      if (typed.length === n) setTimeout(() => resolve([...typed]), 200);
    } }, k === 'efface' ? '⌫' : String(k))));
    screen(ctx, h('h2', 'Quels chiffres avez-vous entendus ?'), show, keys, h('p.hint', 'Si vous n’êtes pas sûr, devinez.'));
  });
}

/** Mélange un ou plusieurs mots dans un bruit à spectre de parole, au RSB voulu (bruit fixé à −30 dBFS RMS). */
function mixInNoise(words, sr, snr, mag, gap = 0.25) {
  const pre = Math.round(0.5 * sr), g = Math.round(gap * sr);
  const len = pre * 2 + words.reduce((s, w) => s + w.length, 0) + g * (words.length - 1);
  const noise = shapedNoise(len, mag);
  const nLevel = db2g(-30), sLevel = db2g(-30 + snr);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) out[i] = noise[i] * nLevel;
  let o = pre;
  for (const w of words) { for (let i = 0; i < w.length; i++) out[o + i] += w[i] * sLevel; o += w.length + g; }
  const ramp = Math.round(0.05 * sr);
  for (let i = 0; i < ramp; i++) { out[i] *= i / ramp; out[len - 1 - i] *= i / ramp; }
  let peak = 0; for (const v of out) peak = Math.max(peak, Math.abs(v));
  if (peak > 0.98) for (let i = 0; i < len; i++) out[i] *= 0.98 / peak;
  return out;
}

async function resampled(name, sr) {
  const w = await loadWord(name);
  if (w.sr === sr) return w.x;
  const n = Math.round((w.x.length * sr) / w.sr), out = new Float32Array(n), r = w.sr / sr;
  for (let i = 0; i < n; i++) { const p = i * r, k = Math.floor(p), f = p - k; out[i] = (w.x[k] ?? 0) * (1 - f) + (w.x[k + 1] ?? 0) * f; }
  return out;
}

/** Chiffres dans le bruit : 24 triplets, RSB adaptatif 1-haut/1-bas par 2 dB, seuil SRT en dB RSB. */
export async function digitsInNoise(def, ctx) {
  await instruction(ctx, def.title, ['Casque ou écouteurs, volume confortable.', 'Vous allez entendre trois chiffres dans un bruit de fond.', 'Tapez les trois chiffres entendus, dans l’ordre. Devinez si besoin.', 'Environ 4 minutes.']);
  const sr = audioContext().sampleRate;
  const digits = await Promise.all(DIGITS.map(d => resampled(d, sr)));
  const mag = ltass(digits, 1024);
  const din = new DigitsInNoise({ start: 0, step: 2, trials: 24 });
  let ok3 = 0;
  while (!din.done) {
    const tri = triplet();
    screen(ctx, h('p.qcount', `${din.trials.length + 1} / 24`), h('h2', 'Écoutez…'));
    const p = playBuffer(mixInNoise(tri.map(d => digits[d]), sr, din.snr, mag), sr, 'B');
    await sleep((p.ends - audioContext().currentTime) * 1000 + 100, ctx.signal);
    const ans = await digitPad(ctx);
    const correct = ans.every((d, i) => d === tri[i]);
    if (correct) ok3++;
    din.respond(correct);
  }
  return { values: { srt: din.srt, percentCorrect: (100 * ok3) / 24 }, conditions: { stimuli: 'synthèse vocale (provisoire)', noise: 'bruit au spectre des chiffres' }, flags: ['stimuli_non_valides'], quality: 1 };
}

/** Paires minimales dans le bruit : 20 mots à RSB fixe, choix forcé entre les deux mots de la paire. */
export async function minimalPairs(def, ctx) {
  const snr = def.task?.snr ?? -3;
  await instruction(ctx, def.title, ['Casque ou écouteurs, volume confortable.', 'Un mot est prononcé dans un bruit de fond : choisissez le mot entendu parmi deux mots qui se ressemblent.', '20 mots, environ 2 minutes.']);
  const sr = audioContext().sampleRate;
  const names = PAIRS.flat();
  const words = Object.fromEntries(await Promise.all(names.map(async n => [n, await resampled(n, sr)])));
  const mag = ltass(Object.values(words), 1024);
  const trials = PAIRS.flatMap(pair => pair.map(w => ({ pair, w }))).sort(() => Math.random() - 0.5);
  let correct = 0;
  for (let i = 0; i < trials.length; i++) {
    const { pair, w } = trials[i];
    screen(ctx, h('p.qcount', `${i + 1} / ${trials.length}`), h('h2', 'Écoutez…'));
    const p = playBuffer(mixInNoise([words[w]], sr, snr, mag), sr, 'B');
    await sleep((p.ends - audioContext().currentTime) * 1000 + 100, ctx.signal);
    const opts = Math.random() < 0.5 ? pair : [...pair].reverse();
    const ans = await new Promise((resolve, reject) => {
      aborted(ctx.signal).catch(reject);
      screen(ctx, h('p.qcount', `${i + 1} / ${trials.length}`), h('h2', 'Quel mot avez-vous entendu ?'), h('div.grid2', opts.map(o => h('button.key.word', { type: 'button', onclick: () => resolve(o) }, SHOW[o] ?? o))));
    });
    if (ans === w) correct++;
  }
  return { values: { percentCorrect: (100 * correct) / trials.length }, conditions: { snr, stimuli: 'synthèse vocale (provisoire)' }, flags: ['stimuli_non_valides'], quality: 1 };
}

/** Discrimination de hauteur : deux sons, lequel est le plus aigu ? Escalier 2-bas/1-haut sur Δf autour de 1000 Hz. */
export async function pitch(def, ctx) {
  await instruction(ctx, def.title, ['Casque ou écouteurs, volume confortable.', 'Deux sons se suivent : indiquez lequel est le plus aigu.', 'La différence devient de plus en plus fine. Devinez si vous ne savez pas.']);
  const ac = audioContext(), sr = ac.sampleRate;
  const sc = new Staircase({ start: 40, step: 2, minStep: 1.26, down: 2, up: 1, min: 0.5, max: 200, reversals: 10, useLast: 6, log: true });
  while (!sc.done) {
    const base = 1000 * 2 ** ((Math.random() - 0.5) * 0.2); // légère variation de la fréquence de base
    const higherFirst = Math.random() < 0.5;
    const f1 = higherFirst ? base + sc.value : base, f2 = higherFirst ? base : base + sc.value;
    screen(ctx, h('p.qcount', `Essai ${sc.trials.length + 1}`), h('h2', 'Écoutez…'));
    const x = new Float32Array(Math.round(1.1 * sr));
    x.set(tone(f1, -30, 0.3, sr), 0); x.set(tone(f2, -30, 0.3, sr), Math.round(0.8 * sr));
    const p = playBuffer(x, sr, 'B');
    await sleep((p.ends - ac.currentTime) * 1000 + 50, ctx.signal);
    const first = await new Promise((resolve, reject) => {
      aborted(ctx.signal).catch(reject);
      screen(ctx, h('h2', 'Quel son était le plus aigu ?'), h('div.grid2', h('button.key', { type: 'button', onclick: () => resolve(true) }, 'Le 1er'), h('button.key', { type: 'button', onclick: () => resolve(false) }, 'Le 2e')));
    });
    sc.respond(first === higherFirst);
  }
  return { values: { dfHz: sc.threshold, dfPercent: sc.threshold / 10 }, flags: [], quality: 1 };
}

