// Analyses de bout en bout des définitions de tests sur des enregistrements synthétiques (valeurs connues).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { motionRecording, sitToStandProfile } from './synthetic.js';
import { uniform } from '../src/signal/motion.js';

const { registerAll } = await import('../src/tests/index.js');
const { TESTS } = await import('../src/core/catalog.js');
registerAll();

test('m.sts5 : temps des 5 levers retrouvé', () => {
  const prof = sitToStandProfile({ start: 3 });
  const u = uniform(motionRecording({ dur: prof.total + 2, z: prof.z, seed: 11 }), 50);
  const out = TESTS.get('m.sts5').analyze({ u, marks: { 'prep:start': 0, 'prep:end': 2.9, 'test:start': 3, 'test:end': prof.total + 1 } });
  assert.equal(out.values.detected, 5);
  assert.ok(Math.abs(out.values.time - (prof.ends[4] - 3)) < 0.35, `temps ${out.values.time} attendu ${prof.ends[4] - 3}`);
});

test('m.sts30 : levers comptés', () => {
  const prof = sitToStandProfile({ start: 2, n: 9 });
  const u = uniform(motionRecording({ dur: 34, z: prof.z, seed: 12 }), 50);
  const out = TESTS.get('m.sts30').analyze({ u, marks: { 'test:start': 2, 'test:end': 32 } });
  assert.equal(out.values.count, 9);
});

test('c.hr : pouls synthétique retrouvé', () => {
  const fs = 30, hr = 72, t = [], r = [], g = [];
  for (let i = 0; i < 40 * fs; i++) { const x = i / fs; t.push(x); const p = Math.sin(2 * Math.PI * (hr / 60) * x); r.push(180 - 2 * p + 0.2 * Math.sin(2 * Math.PI * 0.2 * x)); g.push(20 - 0.3 * p); }
  const out = TESTS.get('c.hr').analyze({ phases: { rest: { t, r, g, b: g, covered: t.map(() => true), coverage: 1 } } });
  assert.ok(Math.abs(out.values.hr - hr) < 1.5, `pouls ${out.values.hr}`);
});

test('b.single : maintien complet sans perte d’équilibre', () => {
  const u = uniform(motionRecording({ dur: 75, ml: t => 0.003 * Math.sin(2 * Math.PI * 0.4 * t), noise: 0.01, seed: 13 }), 50);
  const out = TESTS.get('b.single').analyze({ u, marks: { 'standR:start': 5, 'standR:end': 35, 'standL:start': 40, 'standL:end': 70 } });
  assert.ok(out.values.heldR > 29 && out.values.heldL > 29, JSON.stringify(out.values));
});

test('me.anthro et me.waist : calculs', () => {
  assert.ok(Math.abs(TESTS.get('me.anthro').compute({ height: 180, weight: 81 }).bmi - 25) < 1e-9);
  assert.ok(Math.abs(TESTS.get('me.waist').compute({ waist: 90, hip: 100, height: 180 }).whtr - 0.5) < 1e-9);
});
