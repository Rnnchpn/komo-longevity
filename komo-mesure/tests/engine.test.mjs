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
