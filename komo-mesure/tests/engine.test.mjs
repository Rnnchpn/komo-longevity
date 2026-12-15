import { test } from 'node:test';
import assert from 'node:assert/strict';

import { mean, median, sd, cv, movingAverage } from '../engine/stats.js';
import { detectBursts, movementEnvelope, countPeaks } from '../engine/motion.js';
import { createStore, comparable, previousComparable, CONSENT_VERSION } from '../engine/store.js';
import { analyzeReaction } from '../modules/reaction.js';
import { analyzeTapping, analyzeHand } from '../modules/tapping.js';
import { analyzeSitToStand, analyzeHelperTiming } from '../modules/sit-to-stand.js';
import { analyzeGait, analyzeGaitHelper } from '../modules/gait-speed.js';
import { checkModule, checkOutput } from '../engine/contract.js';
import { ART } from '../engine/art.js';
import { SCENES, HOW, bodyMap, pulseWave, sine } from '../engine/scenes.js';
import { DOMAINS, MODULES, moduleById } from '../modules/index.js';
import { rgbToLab, ita, itaCategory, isSkin } from '../engine/image.js';
import { checkFrame, analyzeSkin, FACE } from '../modules/skin.js';
import { createAcuityTest, createContrastTest, contrastLevels, heightMm, floorLevel, grayFor } from '../engine/optotype.js';
import { analyzeAcuity } from '../modules/vision-acuity.js';
import { analyzeContrast } from '../modules/vision-contrast.js';
import { analyzeHeartRate } from '../engine/ppg.js';
import { fingerCovered } from '../modules/heart-rate.js';
import { analyzeStage, analyzeBalance, STAGES } from '../modules/balance.js';
import { analyzeHand as analyzeTremorHand, analyzeTremor } from '../modules/tremor.js';
import { analyzeChoice } from '../modules/choice-reaction.js';
import { createSpanTest, analyzeSpan, makeSequence, LAYOUT } from '../modules/spatial-span.js';
import { resampleMotion, swayRms } from '../engine/motion.js';
import { levelDb, periodicity } from '../engine/audio.js';
import { phonation, noiseFloor, analyzeMpt } from '../modules/voice-mpt.js';
import { analyzeWaist, band } from '../modules/waist-height.js';
import { createAccount, AUTH, errorMessage, signupData, parseAuthRedirect } from '../engine/account.js';
import { LANGS, keyOf, normalize, pickLang, parseCatalog, parseTemplates, createTranslator, plural, fmt } from '../engine/i18n.js';
import { extractAll, extractFrom, isCitation } from '../i18n/extract.mjs';
import { readFileSync } from 'node:fs';
import { createUsage, cleanMeta, USAGE } from '../engine/usage.js';
import { signature, SIGNATURES, labToRgb } from '../engine/signature.js';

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

test('accueil et domaines : une scène et une explication par domaine, une carte sans note', () => {
  assert.deepEqual(Object.keys(SCENES).sort(), DOMAINS.map((d) => d.id).sort());
  assert.equal(HOW.length, 3);
  for (const d of DOMAINS) {
    assert.match(SCENES[d.id], /^<svg class="scene sc-/, d.id);
    assert.ok(!/NaN|undefined/.test(SCENES[d.id]), d.id);
    for (const k of ['what', 'how', 'why']) assert.ok(d.story?.[k]?.length > 20, `${d.id}.story.${k}`);
  }
  const states = ['done', 'ready', 'soon'];
  const map = bodyMap(DOMAINS, (d) => states[d.number % 3]);
  assert.equal((map.match(/class="seg seg-/g) || []).length, 15);
  assert.equal((map.match(/class="seg seg-done"/g) || []).length, 5);
  assert.ok(DOMAINS.every((d) => map.includes(`href="#/d/${d.id}"`)));
  assert.ok(!/NaN|undefined/.test(map));
  assert.match(pulseWave(0, 180, 100, 40, 3), /^M0 100(C[\d.\s-]+){12}$/);
  assert.match(sine(0, 40, 10, 5, 20), /^M0 10(q[\d.\s-]+){4}$/);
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

// --- Norme commune : chaque fiche et chaque résultat respectent le même contrat ----------------

// --- Équilibre, tremblement, cognition ------------------------------------------

// Station debout : petites oscillations horizontales (bruit) et, en option, la secousse du pied qui se repose.
function stance({ rateHz = 60, totalMs = 12000, sway = 0.08, lossAt = null, seed = 3 }) {
  const rand = rng(seed);
  const out = [];
  for (let t = 0; t <= totalMs; t += 1000 / rateHz) {
    const jolt = lossAt !== null && t >= lossAt && t <= lossAt + 300 ? 6 * Math.sin(2 * Math.PI * 6 * ((t - lossAt) / 1000)) : 0;
    out.push({ t, ax: (rand() - 0.5) * 2 * sway + jolt, ay: (rand() - 0.5) * 2 * sway, az: 9.81 + jolt * 0.5 });
  }
  return out;
}

test('mouvement : rééchantillonnage et oscillations horizontales', () => {
  const rs = resampleMotion(stance({ rateHz: 60, totalMs: 2000 }), 50);
  assert.equal(rs.rateHz, 50);
  assert.ok(Math.abs(rs.x.length - 101) <= 1);
  const calm = swayRms(stance({ sway: 0.05 }), 1000, 9000);
  const shaky = swayRms(stance({ sway: 0.4 }), 1000, 9000);
  assert.ok(calm > 0 && shaky > calm * 4, `${calm} ${shaky}`);
});

test('équilibre : tenue complète, perte d’équilibre et règle de progression', () => {
  const held = analyzeStage(stance({}), 1000, 10, 'together');
  assert.equal(held.held, true);
  assert.equal(held.heldS, 10);
  const lost = analyzeStage(stance({ lossAt: 7200 }), 1000, 10, 'tandem');
  assert.equal(lost.lost, true);
  assert.ok(Math.abs(lost.heldS - 6.2) <= 0.3, `${lost.heldS}`);
  assert.equal(lost.held, false);
  const single = analyzeStage(stance({ totalMs: 30000, lossAt: 21000 }), 1000, 45, 'single');
  assert.ok(Math.abs(single.heldS - 20) <= 0.3, `${single.heldS}`);

  const all = analyzeBalance([held, { ...held, key: 'semitandem' }, { ...held, key: 'tandem' }, { ...single }]);
  assert.equal(all.quality.valid, true);
  assert.equal(all.result.primary.value, single.heldS);
  assert.equal(all.result.secondary.find((x) => x.key === 'stage').value, 4);

  const stopped = analyzeBalance([held, { ...held, key: 'semitandem' }, lost]);
  assert.equal(stopped.result.primary.value, 0);
  assert.equal(stopped.result.secondary.find((x) => x.key === 'stage').value, 2);
  assert.ok(Number.isNaN(stopped.result.secondary.find((x) => x.key === 'sway_single').value));
  assert.deepEqual(STAGES.map((x) => x.maxS), [10, 10, 10, 45]);
});

// Main tendue : tremblement sinusoïdal sur deux axes plus une dérive lente du bras.
function shake({ hz = 6, amp = 0.3, rateHz = 60, totalMs = 16000, drift = 0.4 }) {
  const out = [];
  for (let t = 0; t <= totalMs; t += 1000 / rateHz) {
    const s = t / 1000;
    const tr = amp * Math.sin(2 * Math.PI * hz * s);
    out.push({ t, ax: tr + drift * Math.sin(2 * Math.PI * 0.2 * s), ay: tr * 0.5, az: 9.81 + drift * Math.cos(2 * Math.PI * 0.3 * s) });
  }
  return out;
}

test('tremblement : fréquence et amplitude retrouvées, dérive lente ignorée', () => {
  const a = analyzeTremorHand(shake({ hz: 5, amp: 0.3 }));
  const b = analyzeTremorHand(shake({ hz: 9, amp: 0.3 }));
  assert.ok(Math.abs(a.peakHz - 5) <= 0.3, `${a.peakHz}`);
  assert.ok(Math.abs(b.peakHz - 9) <= 0.3, `${b.peakHz}`);
  // Amplitude efficace d'une sinusoïde : amp/√2 sur x, amp/2/√2 sur y → ≈ 23,7 cm/s² ; la dérive lente ne compte presque pas.
  const expected = Math.sqrt(0.3 ** 2 / 2 + 0.15 ** 2 / 2) * 100;
  assert.ok(Math.abs(a.rmsCm - expected) / expected < 0.25, `${a.rmsCm} vs ${expected}`);
  const small = analyzeTremorHand(shake({ hz: 8, amp: 0.05 }));
  assert.ok(small.rmsCm < a.rmsCm / 3);

  const out = analyzeTremor({ right: a, left: small });
  assert.equal(out.quality.valid, true);
  assert.equal(out.result.primary.value, Math.round(a.rmsCm * 10) / 10);
  const short = analyzeTremor({ right: analyzeTremorHand(shake({ totalMs: 2000 })), left: small });
  assert.equal(short.quality.valid, false);
});

test('réaction à choix : réponses justes, erreurs, anticipations et oublis', () => {
  const trials = [];
  for (let i = 0; i < 20; i += 1) trials.push({ box: i % 4, answer: i % 4, rt: 400 + (i % 5) * 20 });
  trials.push({ box: 0, answer: 2, rt: 380 });
  trials.push({ box: 1, answer: 1, rt: 90 });
  trials.push({ box: 2, answer: 3, rt: null, early: true });
  trials.push({ box: 3, answer: null, rt: null });
  const out = analyzeChoice(trials);
  const get = (k) => out.result.secondary.find((x) => x.key === k).value;
  assert.equal(out.quality.valid, true);
  assert.equal(out.result.primary.value, 440);
  assert.equal(get('errors'), 1);
  assert.equal(get('anticipations'), 2);
  assert.equal(get('misses'), 1);
  assert.equal(analyzeChoice(trials.slice(0, 10)).quality.valid, false);
});

test('mémoire spatiale : procédure de Corsi et score total', () => {
  const seq = makeSequence(5, rng(11));
  assert.equal(new Set(seq).size, 5);
  assert.ok(seq.every((i) => i >= 0 && i < LAYOUT.length));
  // Observateur qui réussit jusqu'à 5 carrés, puis rate tout.
  const t = createSpanTest();
  while (!t.done) t.answer(t.length <= 5);
  const { trials } = t.result();
  assert.deepEqual([...new Set(trials.map((x) => x.length))], [2, 3, 4, 5, 6]);
  const out = analyzeSpan(trials);
  assert.equal(out.result.primary.value, 5);
  assert.equal(out.result.secondary.find((x) => x.key === 'correct').value, 8);
  assert.equal(out.result.secondary.find((x) => x.key === 'total').value, 40);
  // Une seule réussite sur deux suffit pour passer au palier suivant.
  const u = createSpanTest();
  let n = 0;
  while (!u.done) { u.answer(u.length <= 3 || (u.length === 4 && n % 2 === 0)); n += 1; }
  assert.equal(analyzeSpan(u.result().trials).result.primary.value, 4);
  // Toutes les cases tiennent dans le plateau.
  for (const [x, y] of LAYOUT) assert.ok(x >= 0 && y >= 0 && x + 0.16 <= 1 && y + 0.16 <= 1);
});

// --- Voix et silhouette ---------------------------------------------------------

test('micro : niveau sonore et périodicité de la voix', () => {
  const fs = 48000;
  const tone = Float32Array.from({ length: 2048 }, (_, i) => 0.1 * Math.sin((2 * Math.PI * 140 * i) / fs) + 0.05 * Math.sin((2 * Math.PI * 280 * i) / fs));
  const rand = rng(5);
  const noise = Float32Array.from({ length: 2048 }, () => (rand() - 0.5) * 0.2);
  assert.ok(Math.abs(levelDb(Float32Array.from({ length: 1000 }, (_, i) => (i % 2 ? 0.1 : -0.1))) + 20) < 0.01);
  assert.ok(periodicity(tone, fs) > 0.9);
  assert.ok(periodicity(noise, fs) < 0.4);
  assert.equal(levelDb(new Float32Array(100)), -120);
});

// Trace synthétique d'un essai : bruit de pièce, puis voix de start à end (ms après le départ), avec une cassure brève.
function voiceTrace({ start = 600, end = 18600, floor = -62, voice = -24, breakAt = null, rate = 40 }) {
  const out = [];
  for (let t = -1500; t <= end + 2000; t += 1000 / rate) {
    const inVoice = t >= start && t <= end && !(breakAt !== null && t >= breakAt && t < breakAt + 150);
    out.push({ t, db: inVoice ? voice : floor + (t > -400 && t < -200 ? 30 : 0), ac: inVoice ? 0.9 : 0.2 });
  }
  return out;
}

test('voix : début, fin, cassure brève et bruit de la pièce', () => {
  const frames = voiceTrace({ breakAt: 8000 });
  const floorDb = noiseFloor(frames.filter((f) => f.t < 0));
  assert.equal(floorDb, -62);
  const ph = phonation(frames, { goT: 0, floorDb });
  assert.equal(ph.ended, true);
  assert.ok(Math.abs(ph.durationS - 18) <= 0.05, `${ph.durationS}`);
  // Le bip de départ (tonalité pure, juste après le signal) n'est pas pris pour la voix.
  const beep = voiceTrace({ start: 2000, end: 9000 }).map((f) => (f.t >= 0 && f.t < 250 ? { ...f, db: -10, ac: 0.99 } : f));
  assert.ok(Math.abs(phonation(beep, { goT: 0, floorDb }).durationS - 7) <= 0.05);
  // Silence : rien n'est entendu.
  const silent = voiceTrace({ start: 99999, end: 99999 }).filter((f) => f.t < 12000);
  assert.equal(phonation(silent, { goT: 0, floorDb }).start, null);
  // Souffle fort mais non périodique : pas de voix.
  const breath = voiceTrace({}).map((f) => ({ ...f, ac: 0.2 }));
  assert.equal(phonation(breath, { goT: 0, floorDb }).start, null);
});

test('voix : moyenne des 3 essais, meilleur essai et contrôles', () => {
  const out = analyzeMpt([{ durationS: 20.5, floorDb: -60 }, { durationS: 22, floorDb: -60 }, { durationS: 23.5, floorDb: -58 }]);
  assert.equal(out.quality.valid, true);
  assert.equal(out.result.primary.value, 22);
  assert.equal(out.result.secondary.find((x) => x.key === 'mpt_best').value, 23.5);
  assert.equal(out.result.secondary.find((x) => x.key === 'mpt_spread').value, 3);
  assert.equal(analyzeMpt([{ durationS: 20, floorDb: -60 }, { durationS: 0.4, floorDb: -60 }, { durationS: 21, floorDb: -60 }]).quality.valid, false);
  assert.equal(analyzeMpt([{ durationS: 20, floorDb: -30 }, { durationS: 20, floorDb: -60 }, { durationS: 21, floorDb: -60 }]).quality.valid, false);
});

test('silhouette : rapport tour de taille / taille et repères NICE', () => {
  const out = analyzeWaist({ heightCm: 170, waist1Cm: 88, waist2Cm: 89 });
  assert.equal(out.quality.valid, true);
  assert.equal(out.result.primary.value, 0.52);
  assert.match(out.result.primary.explain, /accrue/);
  assert.equal(out.result.secondary.find((x) => x.key === 'waist').value, 88.5);
  assert.equal(band(0.45).label, 'adiposité centrale saine');
  assert.equal(band(0.5).label, 'adiposité centrale accrue');
  assert.equal(band(0.6).label, 'adiposité centrale élevée');
  assert.equal(band(0.39), null);
  assert.equal(analyzeWaist({ heightCm: 170, waist1Cm: 80, waist2Cm: 84 }).quality.valid, false);
  assert.equal(analyzeWaist({ heightCm: 17, waist1Cm: 80, waist2Cm: 80 }).quality.valid, false);
});

// --- Compte KŌMØ ------------------------------------------------------------------

function memStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}

// Faux serveur Supabase Auth : enregistre les appels et répond selon le chemin.
function fakeAuth(routes) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const path = url.replace(`${AUTH.url}/auth/v1/`, '');
    calls.push({ path, init, body: init.body ? JSON.parse(init.body) : null });
    const key = Object.keys(routes).find((k) => path.startsWith(k));
    const [status, body] = key ? routes[key](calls[calls.length - 1]) : [404, {}];
    return { ok: status >= 200 && status < 300, status, json: async () => body };
  };
  return { calls, fetchImpl };
}

const sessionBody = (id = 'u1', exp = 3600) => ({ access_token: `a-${id}`, refresh_token: `r-${id}`, token_type: 'bearer', expires_in: exp, user: { id, email: `${id}@ex.fr` } });

test('compte : connexion, session partagée avec PULSE et déconnexion', async () => {
  const storage = memStorage();
  const { calls, fetchImpl } = fakeAuth({
    'token?grant_type=password': ({ body }) => (body.password === 'bon' ? [200, sessionBody()] : [400, { error_code: 'invalid_credentials' }]),
    'logout': () => [204, null],
  });
  const acc = createAccount({ storage, fetchImpl, now: () => 1_000_000 });
  assert.equal(acc.user(), null);
  const bad = await acc.signIn('u1@ex.fr', 'mauvais');
  assert.equal(bad.ok, false);
  assert.equal(bad.error, 'E-mail ou mot de passe incorrect.');
  const ok = await acc.signIn('u1@ex.fr', 'bon');
  assert.equal(ok.ok, true);
  // Même clé et même format que la bibliothèque Supabase de PULSE.
  const stored = JSON.parse(storage.getItem(AUTH.storageKey));
  assert.equal(stored.refresh_token, 'r-u1');
  assert.equal(stored.expires_at, 1000 + 3600);
  assert.deepEqual(acc.user(), { id: 'u1', email: 'u1@ex.fr' });
  assert.equal(calls[1].init.headers.apikey, AUTH.key);
  await acc.signOut();
  assert.equal(acc.user(), null);
  assert.ok(calls.some((c) => c.path === 'logout?scope=local' && c.init.headers.Authorization === 'Bearer a-u1'));
});

test('compte : renouvellement du jeton sous le verrou partagé, une seule fois', async () => {
  const storage = memStorage();
  let t = 1_000_000;
  const { calls, fetchImpl } = fakeAuth({ 'token?grant_type=refresh_token': () => [200, sessionBody('u1', 3600)] });
  const held = [];
  const locks = { request: async (name, fn) => { held.push(name); return fn(); } };
  const acc = createAccount({ storage, fetchImpl, locks, now: () => t });
  storage.setItem(AUTH.storageKey, JSON.stringify({ ...sessionBody(), expires_at: 1000 + 30 }));
  assert.equal(await acc.accessToken(), 'a-u1');
  assert.equal(calls.length, 1);
  assert.deepEqual(held, [`lock:${AUTH.storageKey}`]);
  // Jeton encore frais : aucun appel.
  assert.equal(await acc.accessToken(), 'a-u1');
  assert.equal(calls.length, 1);
  // Jeton de renouvellement refusé : la session locale est retirée.
  t += 4000 * 1000;
  const refused = createAccount({ storage, fetchImpl: fakeAuth({ 'token?grant_type=refresh_token': () => [400, { error_code: 'refresh_token_not_found' }] }).fetchImpl, locks, now: () => t });
  assert.equal(await refused.accessToken(), null);
  assert.equal(refused.user(), null);
});

test('compte : création avec confirmation par e-mail et messages clairs', async () => {
  const { calls, fetchImpl } = fakeAuth({ signup: () => [200, { id: 'u2', email: 'u2@ex.fr' }], recover: () => [200, {}] });
  const acc = createAccount({ storage: memStorage(), fetchImpl });
  const r = await acc.signUp('u2@ex.fr', 'motdepasse1', { firstName: 'Léa' });
  assert.deepEqual(r, { ok: true, confirm: true });
  assert.ok(calls[0].path.startsWith(`signup?redirect_to=${encodeURIComponent(AUTH.redirect)}`));
  assert.equal(calls[0].body.data.first_name, 'Léa');
  assert.equal((await acc.resetPassword('u2@ex.fr')).ok, true);
  assert.equal(errorMessage({ error_code: 'weak_password' }, 422), 'Mot de passe trop faible : au moins 8 caractères, avec lettres et chiffres.');
  assert.equal(errorMessage(null, 0), 'Pas de connexion internet. Réessayez.');
  const offline = createAccount({ storage: memStorage(), fetchImpl: async () => { throw new Error('offline'); } });
  assert.equal((await offline.signIn('a@b.fr', 'x')).error, 'Pas de connexion internet. Réessayez.');
});

test('compte : inscription alignée sur PULSE, adresse déjà inscrite, renvoi du lien et retour connecté', async () => {
  // Mêmes données que l'inscription patient de PULSE (profil, rôle), plus la source pour KŌMØ Command.
  assert.deepEqual(signupData({ firstName: ' Ana ', lastName: 'Ruiz ', lang: 'es' }), {
    first_name: 'Ana', last_name: 'Ruiz', full_name: 'Ana Ruiz', locale: 'es-ES',
    komo_account_type: 'patient', komo_onboarding_target: 'home', source: 'komo-mesure',
  });
  assert.equal(signupData({ lang: 'xx' }).locale, 'fr-FR');
  // Avec la confirmation par e-mail, une adresse déjà inscrite revient sans erreur mais sans identité.
  const known = createAccount({ storage: memStorage(), fetchImpl: fakeAuth({ signup: () => [200, { id: 'u3', email: 'u3@ex.fr', identities: [] }] }).fetchImpl });
  const dup = await known.signUp('u3@ex.fr', 'motdepasse1', { firstName: 'A', lastName: 'B' });
  assert.equal(dup.ok, false);
  assert.equal(dup.exists, true);
  const taken = createAccount({ storage: memStorage(), fetchImpl: fakeAuth({ signup: () => [422, { error_code: 'user_already_exists' }] }).fetchImpl });
  assert.equal((await taken.signUp('u3@ex.fr', 'motdepasse1')).exists, true);
  // Adresse pas encore confirmée : le code est rendu pour proposer un nouveau lien.
  const { calls, fetchImpl } = fakeAuth({
    'token?grant_type=password': () => [400, { error_code: 'email_not_confirmed' }],
    resend: () => [200, {}],
    user: ({ init }) => (init.headers.Authorization === 'Bearer jeton' ? [200, { id: 'u4', email: 'u4@ex.fr' }] : [401, {}]),
  });
  const storage = memStorage();
  const acc = createAccount({ storage, fetchImpl, now: () => 2_000_000 });
  const pending = await acc.signIn('u4@ex.fr', 'motdepasse1');
  assert.equal(pending.code, 'email_not_confirmed');
  assert.equal((await acc.resendConfirmation('u4@ex.fr')).ok, true);
  const resend = calls.find((c) => c.path.startsWith('resend'));
  assert.deepEqual(resend.body, { type: 'signup', email: 'u4@ex.fr' });
  assert.ok(resend.path.includes(encodeURIComponent(AUTH.redirect)));
  // Le lien de confirmation ramène dans Mesure avec les jetons dans l'adresse : la session est enregistrée comme PULSE.
  assert.equal(parseAuthRedirect('#/history'), null);
  assert.deepEqual(parseAuthRedirect('#error=access_denied&error_code=otp_expired&error_description=x'), { error: 'otp_expired', description: 'x' });
  const tokens = parseAuthRedirect('#access_token=jeton&refresh_token=r4&expires_in=3600&token_type=bearer&type=signup');
  const done = await acc.completeRedirect(tokens);
  assert.deepEqual(done, { ok: true, type: 'signup', user: { id: 'u4', email: 'u4@ex.fr' } });
  const stored = JSON.parse(storage.getItem(AUTH.storageKey));
  assert.equal(stored.refresh_token, 'r4');
  assert.equal(stored.expires_at, 2000 + 3600);
  assert.equal(stored.type, undefined);
  assert.equal(errorMessage({ error_code: 'otp_expired' }, 400), 'Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.');
});

test('langues : choix de la langue, gabarits, pluriels et espaces conservés', () => {
  assert.deepEqual(LANGS.map((l) => l.code), ['fr', 'en', 'es', 'it', 'de']);
  assert.deepEqual(pickLang({ search: '?lang=de', stored: 'en', languages: ['fr-FR'] }), { code: 'de', remember: true });
  assert.deepEqual(pickLang({ stored: 'it', languages: ['fr-FR'] }), { code: 'it', remember: false });
  assert.equal(pickLang({ languages: ['pt-BR', 'es-ES'] }).code, 'es');
  assert.equal(pickLang({ languages: ['ja-JP'] }).code, 'en');
  assert.equal(pickLang({ search: '?lang=xx', languages: [] }).code, 'fr');
  assert.equal(keyOf('  Bonjour   tout le monde '), keyOf('Bonjour tout le monde'));
  assert.equal(normalize(' a \n b '), 'a b');
  const catalog = parseCatalog([
    '# commentaire',
    `${keyOf('Main droite')} Right hand`,
    `${keyOf('{0} : enregistrement trop court.')} {0}: recording too short.`,
    `${keyOf('{0} mesures retenues')} {0} valid measurements`,
    `${keyOf('Ligne un')} Line one\\nline two`,
  ].join('\n'));
  const templates = parseTemplates([
    `${keyOf('{0} : enregistrement trop court.')} {0} : enregistrement trop court.`,
    `${keyOf('{0} mesures retenues')} {0} mesures retenues`,
  ].join('\n'));
  const t = createTranslator(catalog, templates);
  assert.equal(t('Main droite : enregistrement trop court.'), 'Right hand: recording too short.');
  assert.equal(t(plural(3, '{0} mesure retenue', '{0} mesures retenues')), '3 valid measurements');
  assert.equal(t(' Main droite '), ' Right hand ');
  assert.equal(t('Ligne un'), 'Line one\nline two');
  assert.equal(t('72'), '72');
  assert.equal(t('Texte inconnu'), 'Texte inconnu');
  assert.equal(t('Main droite · 2 / 2'), 'Right hand · 2 / 2');
  assert.equal(t('Texte inconnu · 3'), 'Texte inconnu · 3');
  assert.equal(t('4 Main droite'), '4 Right hand');
  assert.equal(t('+0,5 Main droite'), '+0,5 Right hand');
  assert.equal(t('4 unités'), '4 unités');
  assert.equal(fmt('Essai {0} / {1}', 2, 20), 'Essai 2 / 20');
  // Une référence scientifique se cite telle quelle ; une phrase qui cite une année se traduit.
  assert.equal(isCitation('Wang W., den Brinker A.C. & de Haan G. (2017). Algorithmic Principles.'), true);
  assert.equal(isCitation('NICE (2025). Overweight and obesity management.'), true);
  assert.equal(isCitation('Les repères sont ceux de NICE (2025). La mesure est faite par vous-même.'), false);
});

test('langues : chaque texte de l’app est traduit en anglais, espagnol, italien et allemand', async () => {
  const all = await extractAll();
  assert.ok(all.length > 900, `${all.length} textes relevés`);
  const ids = new Set(all.map((s) => s.id));
  assert.equal(ids.size, all.length, 'deux textes différents ont la même clé');
  // Le relevé distingue le texte du code : classes CSS, chemins, références et balises ne sont pas traduits.
  const sample = extractFrom(`h('p', { class: 'muted small' }, 'Bonjour', h('a', { href: '#/consent' }, 'Confidentialité'));
    label(1, 2, 'tour de taille', 'acc'); const u = \`\${n} essais\`; const css = 'translate(4px, 2px)';
    const ref = 'Doe J. (2001). A title. Journal, 1, 2.';`, new Set(['muted', 'small', 'acc']));
  assert.deepEqual(sample.map((s) => s.text), ['Bonjour', 'Confidentialité', 'tour de taille', '{0} essais']);
  const templates = parseCatalog(readFileSync(new URL('../i18n/templates.txt', import.meta.url), 'utf8'));
  assert.deepEqual([...templates.keys()].sort(), all.filter((s) => s.template).map((s) => s.id).sort(), 'templates.txt à régénérer : node komo-mesure/i18n/build.mjs');
  for (const { code } of LANGS.filter((l) => l.code !== 'fr')) {
    const cat = parseCatalog(readFileSync(new URL(`../i18n/${code}.txt`, import.meta.url), 'utf8'));
    const missing = all.filter((s) => !cat.has(s.id));
    assert.deepEqual(missing.map((s) => `${s.id} ${s.text}`), [], `${code} : textes sans traduction`);
    assert.deepEqual([...cat.keys()].filter((id) => !ids.has(id)), [], `${code} : clés qui ne correspondent plus à aucun texte`);
    for (const s of all.filter((x) => x.template)) {
      const want = (s.text.match(/\{\d+\}/g) || []).sort().join();
      const got = (cat.get(s.id).match(/\{\d+\}/g) || []).sort().join();
      assert.equal(got, want, `${code} ${s.id} : trous du gabarit`);
    }
  }
});

test('historique : chaque compte ne voit que ses mesures, rattachement des mesures sans compte', () => {
  let who = null;
  const s = createStore(memStorage(), { owner: () => who });
  const rec = (id) => ({ id, moduleId: 'motion.sts5', protocolVersion: '1.0.0', at: `2026-12-1${id.length}T10:00:00Z` });
  s.add(rec('g'));
  who = 'u1';
  s.add(rec('a1'));
  assert.deepEqual(s.all().map((r) => r.id), ['a1']);
  assert.equal(s.guestCount(), 1);
  who = 'u2';
  s.add(rec('b22'));
  assert.deepEqual(s.all().map((r) => r.id), ['b22']);
  s.remove('a1'); // ne peut pas effacer la mesure d'un autre compte
  who = 'u1';
  assert.deepEqual(s.all().map((r) => r.id), ['a1']);
  assert.equal(s.adopt(), 1);
  assert.deepEqual(s.all().map((r) => r.id).sort(), ['a1', 'g']);
  assert.equal(JSON.parse(s.exportJSON()).records.length, 2);
  assert.deepEqual(s.clear().sort(), ['a1', 'g']);
  who = 'u2';
  assert.deepEqual(s.all().map((r) => r.id), ['b22']);
  who = null;
  assert.equal(s.all().length, 0);
});

test('norme : toutes les fiches de tests sont conformes', () => {
  const ids = MODULES.map((m) => m.id);
  assert.equal(new Set(ids).size, ids.length, 'identifiants uniques');
  for (const m of MODULES) assert.deepEqual(checkModule(m, { domains: DOMAINS.map((d) => d.id), arts: ART }), []);
});

test('norme : tous les résultats, valides ou refusés, sont conformes', () => {
  const sts = [];
  let t = 1000;
  for (let i = 0; i < 9; i += 1) { sts.push({ start: t, end: t + 700 }); t += 1100; }
  const walk = synth({ totalMs: 9000, bursts: [{ start: 2000, end: 6000 }], freqHz: 2, amp: 4 });
  const taps = (n) => Array.from({ length: n }, (_, i) => ({ t: i * (9000 / n), target: i % 2 ? 'b' : 'a' }));
  const rts = Array.from({ length: 20 }, (_, i) => ({ rt: 250 + (i % 5) * 10, early: false }));
  const eye = (x) => ({ logMAR: x, letters: 25, floorReached: false, ceilingFailed: false });
  const cases = [
    ['motion.sts5', analyzeSitToStand(synth({ totalMs: t + 2000, bursts: sts, freqHz: 1.5, amp: 4 }), 1000)],
    ['motion.sts5', analyzeSitToStand(synth({ totalMs: 4000, bursts: [] }), 1000)],
    ['motion.sts5', analyzeHelperTiming(0, 11200)],
    ['motion.sts5', analyzeHelperTiming(0, 300)],
    ['motion.gait4m', analyzeGait(walk, 1500)],
    ['motion.gait4m', analyzeGaitHelper(0, 3500)],
    ['motion.gait4m', analyzeGaitHelper(0, 200)],
    ['neuromotor.tapping', analyzeTapping({ right: taps(50), left: taps(45) })],
    ['neuromotor.tapping', analyzeTapping({ right: taps(3), left: taps(2) })],
    ['cognition.reaction', analyzeReaction(rts)],
    ['cognition.reaction', analyzeReaction(rts.slice(0, 5))],
    ['skin.photo', analyzeSkin(face())],
    ['skin.photo', analyzeSkin(face({ grain: 0 }))],
    ['vision.near-acuity', analyzeAcuity({ right: eye(0.1), left: eye(0.2) })],
    ['vision.near-acuity', analyzeAcuity({ right: { ...eye(1.1), ceilingFailed: true }, left: eye(0.2) })],
    ['vision.contrast', analyzeContrast({ logCS: 1.5, triplets: [{ correct: 3 }], floorReached: false, screenMax: 2.1, firstFailed: false })],
    ['vision.contrast', analyzeContrast({ logCS: null, triplets: [{ correct: 0 }], floorReached: false, screenMax: 2.1, firstFailed: true })],
    ['cardio.hr-rest', analyzeHeartRate(ppgFrames({}), 'finger')],
    ['cardio.hr-rest', analyzeHeartRate(ppgFrames({ pulse: false, noise: 2 }), 'finger')],
    ['balance.stance', analyzeBalance(['together', 'semitandem', 'tandem'].map((k) => analyzeStage(stance({}), 1000, 10, k)).concat([analyzeStage(stance({ totalMs: 30000 }), 1000, 45, 'single')]))],
    ['balance.stance', analyzeBalance([analyzeStage(stance({ rateHz: 10, lossAt: 3000 }), 1000, 10, 'together')])],
    ['neuromotor.tremor', analyzeTremor({ right: analyzeTremorHand(shake({})), left: analyzeTremorHand(shake({ hz: 7 })) })],
    ['neuromotor.tremor', analyzeTremor({ right: analyzeTremorHand(shake({ amp: 4 })), left: analyzeTremorHand(shake({ rateHz: 20 })) })],
    ['cognition.choice-rt', analyzeChoice(Array.from({ length: 24 }, (_, i) => ({ box: i % 4, answer: i % 4, rt: 420 })))],
    ['cognition.choice-rt', analyzeChoice([{ box: 0, answer: null, rt: null }])],
    ['cognition.spatial-span', analyzeSpan([{ length: 2, correct: true }, { length: 2, correct: true }, { length: 3, correct: false }, { length: 3, correct: false }])],
    ['cognition.spatial-span', analyzeSpan([])],
    ['respiratory.mpt', analyzeMpt([{ durationS: 20.5, floorDb: -60 }, { durationS: 22, floorDb: -60 }, { durationS: 23.5, floorDb: -58 }])],
    ['respiratory.mpt', analyzeMpt([])],
    ['metabolic.whtr', analyzeWaist({ heightCm: 170, waist1Cm: 88, waist2Cm: 89 })],
    ['metabolic.whtr', analyzeWaist({ heightCm: 170, waist1Cm: 80, waist2Cm: 90 })],
  ];
  const covered = new Set(cases.map(([id]) => id));
  for (const m of MODULES) assert.ok(covered.has(m.id), `aucun cas de conformité pour ${m.id}`);
  for (const [id, out] of cases) assert.deepEqual(checkOutput(out, moduleById(id)), [], id);
});

test('usage : statistiques anonymes, jamais un résultat, refus et identifiant limité à 13 mois', async () => {
  const mem = () => { const d = new Map(); return { getItem: (k) => (d.has(k) ? d.get(k) : null), setItem: (k, v) => d.set(k, String(v)), removeItem: (k) => d.delete(k) }; };
  // Hors de pulse.komolongevity.com, ou sans accord : rien n'est mis en file.
  const off = createUsage({ storage: mem(), enabled: () => false });
  assert.equal(off.track('mesure_opened', { device: 'phone' }), false);
  const noConsent = createUsage({ storage: mem(), enabled: () => true, allowed: () => false });
  assert.equal(noConsent.track('mesure_opened', { device: 'phone' }), false);

  const storage = mem();
  const calls = [];
  let status = 201;
  let t = Date.parse('2026-12-15T10:00:00Z');
  const usage = createUsage({ storage, enabled: () => true, now: () => t, fetchImpl: async (url, init) => { calls.push({ url, init }); return { ok: status < 300, status }; } });
  assert.equal(usage.track('test_completed', { module: 'balance.stance', protocol: '1.0.0', device: 'phone', valid: true, value: 30, result: { primary: 30 }, email: 'x@y.fr' }), true);
  assert.equal(usage.track('evenement_inconnu', {}), false);
  const [row] = JSON.parse(storage.getItem(USAGE.queueKey));
  assert.equal(row.surface, 'mesure');
  assert.equal(row.entity_id, 'balance.stance');
  assert.equal('user_id' in row, false);
  assert.deepEqual(Object.keys(row.metadata).sort(), ['device', 'module', 'protocol', 'valid']);
  assert.deepEqual(cleanMeta({ value: 12, secondary: [1], kind: 'error', note: 'x'.repeat(65) }), { kind: 'error' });

  // Envoi : la bonne table, la clé publique, puis la file se vide. Une erreur serveur garde la file.
  status = 503;
  assert.equal(await usage.flush(), 0);
  assert.equal(usage.pending(), 1);
  status = 201;
  assert.equal(await usage.flush(), 1);
  assert.equal(usage.pending(), 0);
  assert.equal(calls[1].url, `${AUTH.url}/rest/v1/komo_product_analytics`);
  assert.equal(calls[1].init.headers.apikey, AUTH.key);

  // L'identifiant de l'appareil reste le même, puis change après 13 mois, sans être prolongé par l'usage.
  const id1 = row.anonymous_id;
  t += 200 * 864e5;
  usage.track('mesure_opened', { device: 'phone' });
  t += 200 * 864e5;
  usage.track('mesure_opened', { device: 'phone' });
  const ids = JSON.parse(storage.getItem(USAGE.queueKey)).map((r) => r.anonymous_id);
  assert.equal(ids[0], id1);
  assert.notEqual(ids[1], id1);

  // Refus : la file est vidée et plus rien n'est ajouté.
  usage.setOptOut(true);
  assert.equal(usage.pending(), 0);
  assert.equal(usage.track('mesure_opened', { device: 'phone' }), false);
  usage.setOptOut(false);
  assert.equal(usage.track('mesure_opened', { device: 'phone' }), true);
});

test('signatures : chaque test redessine ses propres données brutes, sans rien inventer', () => {
  assert.deepEqual([...SIGNATURES].sort(), MODULES.map((m) => m.id).sort(), 'une signature par test');
  const rec = (moduleId, raw, value, extra = {}) => ({ moduleId, raw, result: { primary: { value } }, quality: { valid: true }, ...extra });

  // Temps de réaction : un point par essai valide, une croix par essai trop tôt, la médiane citée.
  const trials = Array.from({ length: 20 }, (_, i) => (i === 3 ? { rt: null, early: true } : { rt: 280 + (i % 5) * 10, early: false }));
  const rt = signature(rec('cognition.reaction', { trials }, 300));
  assert.equal((rt.svg.match(/<circle /g) || []).length, 19);
  assert.equal((rt.svg.match(/class="sig-x"/g) || []).length, 1);
  assert.match(rt.caption, /300 ms/);
  assert.ok(rt.legend.some((l) => l.label === 'Trop tôt'));

  // Tremblement : le pic du spectre tombe sur la fréquence du tremblement simulé (6 Hz).
  const sine = (f) => Array.from({ length: 800 }, (_, i) => [i * 20, 0.3 * Math.sin(2 * Math.PI * f * i * 0.02), 0, 9.81]);
  const tr = signature(rec('neuromotor.tremor', { right: sine(6), left: sine(4.5) }, 20));
  assert.match(tr.svg, /6,0 Hz/);
  assert.match(tr.svg, /4,5 Hz/);

  // Équilibre : un chemin par position tenue, à la même échelle.
  const samples = [];
  const stages = ['together', 'semitandem', 'tandem', 'single'].map((key, k) => ({ key, heldS: k === 3 ? 5 : 10, lost: k === 3, startT: k * 20000 }));
  for (const st of stages) for (let t = st.startT; t < st.startT + st.heldS * 1000 + 500; t += 20) samples.push([t, 0.1 * Math.sin(t / 300), 9.81, 0.1 * Math.cos(t / 410)]);
  const bal = signature(rec('balance.stance', { stages, samples }, 5));
  assert.equal((bal.svg.match(/class="sig-line/g) || []).length, 4);

  // Tour de taille : le repère est placé sur la valeur mesurée, entre les seuils de NICE.
  const w = signature(rec('metabolic.whtr', { heightCm: 172, waist1Cm: 86, waist2Cm: 86 }, 0.5));
  assert.match(w.svg, />0,50</);
  assert.equal((w.svg.match(/sig-zone/g) || []).length, 4);

  // Teint : la couleur affichée est celle mesurée (aller-retour CIELAB ↔ sRGB).
  assert.deepEqual(labToRgb(100, 0, 0), [255, 255, 255]);
  assert.deepEqual(labToRgb(0, 0, 0), [0, 0, 0]);
  const [L, a, b] = rgbToLab(196, 140, 112);
  labToRgb(L, a, b).forEach((c, i) => assert.ok(Math.abs(c - [196, 140, 112][i]) <= 1));

  // Pas de signature pour une mesure non retenue, sans données brutes, ou d'un chronométrage à la main.
  assert.equal(signature({ ...rt, moduleId: 'cognition.reaction', raw: { trials }, quality: { valid: false } }), null);
  assert.equal(signature(rec('cognition.reaction', null, 300)), null);
  assert.equal(signature(rec('motion.sts5', { startT: 0, stopT: 9000 }, 9, { method: 'helper' })), null);
});
