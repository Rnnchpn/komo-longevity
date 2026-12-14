import { test } from 'node:test';
import assert from 'node:assert/strict';

import { mean, median, sd, cv, movingAverage } from '../engine/stats.js';
import { detectBursts, movementEnvelope, countPeaks } from '../engine/motion.js';
import { createStore, comparable, previousComparable, CONSENT_VERSION } from '../engine/store.js';
import { analyzeReaction } from '../modules/reaction.js';
import { analyzeTapping, analyzeHand } from '../modules/tapping.js';
import { analyzeSitToStand, analyzeHelperTiming } from '../modules/sit-to-stand.js';
import { analyzeGait } from '../modules/gait-speed.js';
import { DOMAINS, MODULES, moduleById } from '../modules/index.js';
import { rgbToLab, ita, itaCategory, isSkin } from '../engine/image.js';
import { checkFrame, analyzeSkin, FACE } from '../modules/skin.js';
import { createAcuityTest, createContrastTest, contrastLevels, heightMm, floorLevel, grayFor } from '../engine/optotype.js';
import { analyzeAcuity } from '../modules/vision-acuity.js';
import { analyzeContrast } from '../modules/vision-contrast.js';
import { analyzeHeartRate } from '../engine/ppg.js';
import { fingerCovered } from '../modules/heart-rate.js';

// Signal synthétique : téléphone immobile (gravité sur z), avec des salves de mouvement vertical.
function synth({ rateHz = 60, totalMs, bursts = [], freqHz = 2, amp = 3 }) {
  const out = [];
  for (let t = 0; t <= totalMs; t += 1000 / rateHz) {
    let extra = 0;
    for (const b of bursts) if (t >= b.start && t <= b.end) extra += amp * Math.sin(2 * Math.PI * freqHz * ((t - b.start) / 1000));
    out.push({ t, ax: 0, ay: 0, az: 9.81 + extra });
  }
  return out;
}

test('statistiques de base', () => {
  assert.equal(mean([1, 2, 3]), 2);
  assert.equal(median([3, 1, 2, 10]), 2.5);
  assert.ok(Math.abs(sd([2, 4, 4, 4, 5, 5, 7, 9]) - 2.138) < 0.001);
  assert.ok(Number.isNaN(mean([])));
  assert.ok(Math.abs(cv([10, 10, 10])) < 1e-9);
  assert.deepEqual(movingAverage([1, 1, 4, 1, 1], 3), [1, 2, 2, 2, 1]);
});

test('détection de salves de mouvement', () => {
  const samples = synth({ totalMs: 6000, bursts: [{ start: 1000, end: 2000 }, { start: 3500, end: 4500 }] });
  const bursts = detectBursts(movementEnvelope(samples));
  assert.equal(bursts.length, 2);
  assert.ok(Math.abs(bursts[0].start - 1000) < 250);
  assert.ok(Math.abs(bursts[1].end - 4500) < 400);
});

test('comptage de pas', () => {
  const samples = synth({ totalMs: 5000, bursts: [{ start: 1000, end: 4000 }], freqHz: 2, amp: 4 });
  const env = movementEnvelope(samples);
  const peaks = countPeaks(env, { threshold: 1.0, from: 1000, to: 4000 });
  assert.ok(peaks.length >= 5 && peaks.length <= 7, `pics : ${peaks.length}`);
});

test('assis-debout : 9 mouvements donnent la durée jusqu’à la fin du 9e', () => {
  const bursts = [];
  let t = 1000;
  for (let i = 0; i < 9; i += 1) { bursts.push({ start: t, end: t + 700 }); t += 1100; }
  const samples = synth({ totalMs: t + 2000, bursts, freqHz: 1.5, amp: 4 });
  const a = analyzeSitToStand(samples, 1000);
  assert.equal(a.quality.valid, true, a.quality.flags.join(' '));
  const expected = (bursts[8].end - 1000) / 1000;
  assert.ok(Math.abs(a.result.primary.value - expected) < 0.5, `${a.result.primary.value} vs ${expected}`);
});

test('assis-debout : moins de 9 mouvements = mesure non retenue', () => {
  const samples = synth({ totalMs: 8000, bursts: [{ start: 1000, end: 1700 }, { start: 2100, end: 2800 }], amp: 4 });
  const a = analyzeSitToStand(samples, 1000);
  assert.equal(a.quality.valid, false);
});

test('assis-debout chronométré par un proche', () => {
  assert.equal(analyzeHelperTiming(0, 11200).result.primary.value, 11.2);
  assert.equal(analyzeHelperTiming(0, 500).quality.valid, false);
});

test('vitesse de marche sur 4 m', () => {
  const samples = synth({ totalMs: 9000, bursts: [{ start: 2000, end: 6000 }], freqHz: 1.8, amp: 4 });
  const a = analyzeGait(samples, 1500);
  assert.equal(a.quality.valid, true, a.quality.flags.join(' '));
  assert.ok(Math.abs(a.result.primary.value - 1.0) < 0.15, `vitesse ${a.result.primary.value}`);
});

test('vitesse de marche : arrêt non détecté', () => {
  const samples = synth({ totalMs: 5000, bursts: [{ start: 2000, end: 5000 }], amp: 4 });
  assert.equal(analyzeGait(samples, 1500).quality.valid, false);
});

test('temps de réaction : anticipations et oublis exclus', () => {
  const trials = [
    ...Array.from({ length: 16 }, (_, i) => ({ rt: 250 + i, early: false })),
    { rt: null, early: true },
    { rt: 50, early: false },
    { rt: null, early: false },
    { rt: 2000, early: false },
  ];
  const a = analyzeReaction(trials);
  assert.equal(a.quality.valid, true);
  assert.equal(a.result.primary.value, 258);
  const get = (k) => a.result.secondary.find((s) => s.key === k).value;
  assert.equal(get('valid'), 16);
  assert.equal(get('anticipations'), 2);
  assert.equal(get('misses'), 2);
});

test('temps de réaction : trop peu d’essais valides', () => {
  const a = analyzeReaction(Array.from({ length: 20 }, () => ({ rt: null, early: true })));
  assert.equal(a.quality.valid, false);
});

test('tapping : comptage, alternance et asymétrie', () => {
  const right = Array.from({ length: 50 }, (_, i) => ({ t: i * 190, target: i % 2 ? 'b' : 'a' }));
  const left = Array.from({ length: 40 }, (_, i) => ({ t: i * 240, target: i === 5 ? 'a' : i % 2 ? 'b' : 'a' }));
  const hand = analyzeHand(left);
  assert.equal(hand.taps, 40);
  assert.equal(hand.alternationErrors, 2);
  const a = analyzeTapping({ right, left });
  assert.equal(a.result.primary.value, 90);
  assert.equal(a.result.secondary.find((s) => s.key === 'asymmetry').value, 20);
  assert.equal(a.quality.valid, true);
});

test('historique local, consentement et comparabilité', () => {
  const store = createStore();
  assert.equal(store.hasConsent(), false);
  store.giveConsent(new Date('2026-12-14T10:00:00Z'));
  assert.equal(store.consent().version, CONSENT_VERSION);
  const base = { moduleId: 'motion.sts5', protocolVersion: '1.0.0', method: 'sensor', device: { kind: 'phone' }, quality: { valid: true }, result: { primary: { value: 10 } } };
  const a = store.add({ ...base, id: 'a', at: '2026-12-01T10:00:00Z' });
  store.add({ ...base, id: 'b', at: '2026-12-02T10:00:00Z', method: 'helper' });
  const c = store.add({ ...base, id: 'c', at: '2026-12-10T10:00:00Z' });
  assert.equal(comparable(a, c), true);
  assert.equal(previousComparable(store.forModule('motion.sts5'), c).id, 'a');
  assert.equal(comparable(a, { ...c, protocolVersion: '2.0.0' }), false);
  store.clear();
  assert.equal(store.all().length, 0);
});

test('catalogue : 15 domaines, modules disponibles complets', () => {
  assert.equal(DOMAINS.length, 15);
  assert.deepEqual(DOMAINS.map((d) => d.number), Array.from({ length: 15 }, (_, i) => i + 1));
  for (const d of DOMAINS) for (const it of d.items) if (it.module) assert.ok(moduleById(it.module), it.module);
  for (const m of MODULES) {
    assert.match(m.protocolVersion, /^\d+\.\d+\.\d+$/);
    assert.ok(['A', 'B', 'C', 'D', 'E'].includes(m.evidence.grade));
    assert.ok(m.references.length > 0 && m.limits.length > 0);
  }
});

// --- Peau : images synthétiques -------------------------------------------------

// Générateur pseudo-aléatoire reproductible.
function rng(seed = 7) {
  let x = seed;
  return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
}

// Visage synthétique : fond gris, ovale couleur peau, bruit de luminance (grain), taches et rougeurs optionnelles.
function face({ w = 300, h = 400, skin = [224, 172, 150], gain = 1, leftGain = null, grain = 12, spots = [], cheekRed = 0, empty = false, seed = 7 } = {}) {
  const data = new Uint8ClampedArray(w * h * 4);
  const o = FACE.oval;
  const rand = rng(seed);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4;
      const inside = !empty && ((x / w - o.cx) / o.rx) ** 2 + ((y / h - o.cy) / o.ry) ** 2 <= 1;
      let [r, g, b] = inside ? skin : [60, 60, 60];
      if (inside) {
        const n = (rand() - 0.5) * 2 * grain;
        const inCheek = y / h > 0.5 && y / h < 0.61 && (x / w < 0.41 || x / w > 0.59);
        r += n + (inCheek ? cheekRed : 0);
        g += n;
        b += n;
        for (const s of spots) if ((x - s.x * w) ** 2 + (y - s.y * h) ** 2 <= s.r ** 2) { r -= 30; g -= 30; b -= 30; }
      }
      const k = leftGain !== null && x < w / 2 ? leftGain : gain;
      data[i] = r * k; data[i + 1] = g * k; data[i + 2] = b * k; data[i + 3] = 255;
    }
  }
  return { width: w, height: h, data };
}

test('couleur : CIELAB, ITA° et détection de la peau', () => {
  const [L, a, b] = rgbToLab(255, 255, 255);
  assert.ok(Math.abs(L - 100) < 0.01 && Math.abs(a) < 0.01 && Math.abs(b) < 0.01);
  assert.ok(Math.abs(ita(60, 15) - 33.69) < 0.01);
  assert.equal(itaCategory(33.7), 'intermédiaire');
  assert.equal(isSkin(224, 172, 150), true);
  assert.equal(isSkin(60, 60, 60), false);
});

test('peau : contrôles de cadrage, de lumière et d’uniformité', () => {
  const ok = checkFrame(face({ w: 150, h: 200 }));
  assert.deepEqual(ok.checks, { framed: true, light: true, even: true, still: true });
  assert.equal(checkFrame(face({ w: 150, h: 200, empty: true })).checks.framed, false);
  assert.equal(checkFrame(face({ w: 150, h: 200, gain: 0.35 })).checks.light, false);
  assert.equal(checkFrame(face({ w: 150, h: 200, leftGain: 0.6 })).checks.even, false);
  assert.equal(checkFrame(face({ w: 150, h: 200 }), ok.luma + 20).checks.still, false);
});

test('peau : indices sur un visage synthétique', () => {
  const base = analyzeSkin(face());
  assert.equal(base.quality.valid, true, base.quality.flags.join(' '));
  assert.equal(base.result.primary.key, 'redness');
  const red = analyzeSkin(face({ cheekRed: 25 }));
  assert.ok(red.result.primary.value > base.result.primary.value + 3, 'joues plus rouges → a* plus élevé');
  const cheek = FACE.zones.cheekA;
  const spotted = analyzeSkin(face({ spots: [
    { x: cheek.x + cheek.w * 0.3, y: cheek.y + cheek.h * 0.4, r: 5 },
    { x: cheek.x + cheek.w * 0.7, y: cheek.y + cheek.h * 0.6, r: 4 },
    { x: FACE.zones.cheekB.x + 0.06, y: cheek.y + cheek.h * 0.5, r: 5 },
  ] }));
  const get = (r, k) => r.result.secondary.find((s) => s.key === k).value;
  assert.ok(get(spotted, 'spots') > get(base, 'spots'), 'taches → surface sombre plus grande');
  assert.ok(get(spotted, 'unevenness') > get(base, 'unevenness'), 'taches → teint plus irrégulier');
  const smooth = analyzeSkin(face({ grain: 3 }));
  assert.ok(get(smooth, 'texture') < get(base, 'texture'), 'moins de grain → texture plus faible');
  const blurred = analyzeSkin(face({ grain: 0 }));
  assert.equal(blurred.quality.valid, false, 'image sans détail → refusée pour netteté');
});

// --- Vision : observateurs simulés -----------------------------------------------

// Probabilité de réponse juste pour un choix forcé à 4 orientations : 25 % au hasard, 100 % bien au-dessus du seuil.
const pCorrect = (margin, slope = 0.04) => 0.25 + 0.75 / (1 + Math.exp(-margin / slope));

function simulateAcuity(threshold, seed, floor = -3) {
  const rand = rng(seed);
  const t = createAcuityTest({ floor, random: rand });
  let n = 0;
  while (!t.done && n < 200) {
    const q = t.next();
    t.answer(rand() < pCorrect(q.logMAR - threshold));
    n += 1;
  }
  return { ...t.result(), n };
}

test('vision : taille des E et plus petite taille affichable', () => {
  assert.ok(Math.abs(heightMm(0, 400) - 0.5818) < 0.001, '5 minutes d’arc à 40 cm ≈ 0,58 mm');
  assert.ok(Math.abs(heightMm(1, 400) / heightMm(0, 400) - 10) < 0.01);
  assert.equal(floorLevel(6.04, 3), -3);
  assert.equal(floorLevel(6.0, 1), 2, 'écran peu dense : plus petite ligne à 0,2 logMAR');
});

test('vision : l’acuité simulée retrouve le seuil de l’observateur', () => {
  for (const threshold of [0.5, 0.2, 0.0]) {
    const scores = Array.from({ length: 40 }, (_, k) => simulateAcuity(threshold, 11 + k).logMAR);
    const avg = mean(scores);
    assert.ok(Math.abs(avg - threshold) < 0.08, `seuil ${threshold} → moyenne ${avg.toFixed(3)}`);
    assert.ok(sd(scores) < 0.1, `seuil ${threshold} → écart-type ${sd(scores).toFixed(3)}`);
  }
  const one = simulateAcuity(0.2, 5);
  assert.ok(one.n < 60, 'test court : moins de 60 E par œil');
});

test('vision : plafond de l’écran et grands E non reconnus', () => {
  const sharp = simulateAcuity(-0.3, 3, -1);
  assert.equal(sharp.floorReached, true);
  const blind = simulateAcuity(1.6, 4);
  assert.equal(blind.ceilingFailed, true);
  const a = analyzeAcuity({ right: simulateAcuity(0.1, 8), left: blind });
  assert.equal(a.quality.valid, false);
  const b = analyzeAcuity({ right: { logMAR: 0.0, letters: 30 }, left: { logMAR: 0.3, letters: 20 } });
  assert.equal(b.result.primary.value, 10);
  assert.equal(b.result.secondary.find((x) => x.key === 'interocular').value, 3);
});

test('vision : contraste, niveaux de gris et règle des triplets', () => {
  const g = grayFor(0.5);
  assert.ok(g.v > 128 && g.v < 200 && Math.abs(g.actual - 0.5) < 0.01);
  const levels = contrastLevels();
  assert.equal(levels[0].logCS, 0);
  assert.ok(levels.at(-1).logCS >= 1.8 && levels.at(-1).logCS <= 2.1, `plafond ${levels.at(-1).logCS}`);
  for (const threshold of [1.2, 1.65]) {
    const scores = Array.from({ length: 40 }, (_, k) => {
      const rand = rng(100 + k);
      const t = createContrastTest({ levels, random: rand });
      while (!t.done) { const q = t.next(); t.answer(rand() < pCorrect(threshold - q.logCS, 0.06)); }
      return t.result().logCS;
    });
    assert.ok(Math.abs(mean(scores) - threshold) < 0.15, `seuil ${threshold} → ${mean(scores).toFixed(2)}`);
  }
  const r = analyzeContrast({ logCS: 1.65, triplets: [{ correct: 3 }, { correct: 1 }], floorReached: false, screenMax: 2.1, firstFailed: false });
  assert.equal(r.result.primary.value, 1.65);
  assert.equal(r.quality.valid, true);
});

// --- Cœur : signaux de caméra synthétiques -----------------------------------------

// Pouls synthétique : onde à bpm donné (fondamentale + harmonique), bruit, légère dérive, cadence irrégulière.
function ppgFrames({ bpm = 72, seconds = 30, fps = 30, base = [200, 40, 30], depth = [0.6, 1.2, 0.8], noise = 0.25, seed = 9, pulse = true } = {}) {
  const rand = rng(seed);
  const out = [];
  let t = 0;
  const f = bpm / 60;
  while (t <= seconds * 1000) {
    const s = t / 1000;
    const wave = pulse ? Math.sin(2 * Math.PI * f * s) + 0.4 * Math.sin(4 * Math.PI * f * s + 0.8) : 0;
    const drift = 2 * Math.sin(2 * Math.PI * 0.05 * s);
    const ch = (k) => base[k] - depth[k] * wave + drift + (rand() - 0.5) * 2 * noise * 4;
    out.push({ t, r: ch(0), g: ch(1), b: ch(2) });
    t += 1000 / fps + (rand() - 0.5) * 6;
  }
  return out;
}

test('cœur : pouls au doigt retrouvé et contrôles de qualité', () => {
  assert.equal(fingerCovered({ r: 200, g: 40, b: 30 }), true);
  assert.equal(fingerCovered({ r: 120, g: 110, b: 100 }), false);
  for (const bpm of [52, 72, 110]) {
    const a = analyzeHeartRate(ppgFrames({ bpm, seed: bpm }), 'finger');
    assert.ok(Math.abs(a.result.primary.value - bpm) <= 2, `${bpm} → ${a.result.primary.value}`);
    assert.equal(a.quality.valid, true, a.quality.flags.join(' '));
  }
  const flat = analyzeHeartRate(ppgFrames({ pulse: false, noise: 2 }), 'finger');
  assert.equal(flat.quality.valid, false, 'sans pouls : mesure refusée');
  const short = analyzeHeartRate(ppgFrames({ seconds: 10 }), 'finger');
  assert.ok(short.quality.flags.some((x) => x.includes('trop court')));
  const slow = analyzeHeartRate(ppgFrames({ fps: 8 }), 'finger');
  assert.ok(slow.quality.flags.some((x) => x.includes('trop lente')));
});

test('cœur : pouls par le visage (POS) sur un teint synthétique', () => {
  // Au visage, l'onde est minuscule (≈ 0,5 % de la couleur) et domine dans le vert.
  const frames = ppgFrames({ bpm: 66, base: [170, 120, 100], depth: [0.25, 0.6, 0.3], noise: 0.08, seed: 3 });
  const a = analyzeHeartRate(frames, 'face');
  assert.ok(Math.abs(a.result.primary.value - 66) <= 2, `visage → ${a.result.primary.value}`);
  assert.equal(a.quality.valid, true, a.quality.flags.join(' '));
});
