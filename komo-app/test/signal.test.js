import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as dsp from '../src/signal/dsp.js';
import * as motion from '../src/signal/motion.js';
import { analyzePPG } from '../src/signal/ppg.js';
import * as audio from '../src/signal/audio.js';
import { rgbToLab, extractRegion, skinRegionMetrics } from '../src/signal/image.js';
import { Staircase, ToneThreshold, AcuityChart, ContrastSteps, DigitsInNoise, optotypeMm } from '../src/signal/psycho.js';
import { angle3, facialAsymmetry, tilt } from '../src/signal/pose.js';
import { rng, gauss, motionRecording, sitToStandProfile } from './synthetic.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} attendu ${b} ± ${tol}, obtenu ${a}`);

test('dsp : fréquence dominante et filtres', () => {
  const fs = 50, x = Array.from({ length: 1000 }, (_, i) => Math.sin(2 * Math.PI * 1.3 * i / fs) + 0.3 * Math.sin(2 * Math.PI * 7 * i / fs));
  near(dsp.dominantFrequency(x, fs, 0.5, 3).freq, 1.3, 0.02);
  const lp = dsp.lowpass(x, fs, 3);
  near(dsp.dominantFrequency(lp, fs, 5, 10).ratio > 0 ? dsp.rms(dsp.bandpass(lp, fs, 6, 8)) : 0, 0, 0.05, 'passe-bas');
  near(dsp.rms(dsp.highpass(x.map(v => v + 5), fs, 0.5)), dsp.rms(x), 0.045, 'passe-haut retire la composante continue');
});

test('dsp : pics, autocorrélation, ellipse', () => {
  const x = [0, 1, 0, 0.2, 0, 3, 0, 1, 0];
  assert.deepEqual(dsp.findPeaks(x, { minProminence: 0.5 }), [1, 5, 7]);
  assert.deepEqual(dsp.findPeaks(x, { minDist: 3, minProminence: 0.5 }), [1, 5]);
  const r = dsp.autocorr(Array.from({ length: 400 }, (_, i) => Math.sin(i / 10)), 100);
  near(r[63], 1, 0.05, 'autocorrélation à une période');
  const rand = rng(3), a = [], b = [];
  for (let i = 0; i < 20000; i++) { a.push(2 * gauss(rand)); b.push(gauss(rand)); }
  near(dsp.ellipseArea95(a, b), Math.PI * 5.991 * 2, 0.6, 'aire 95 %');
  assert.deepEqual(dsp.longestRun([1, 1, 0, 1, 1, 1, 0, 0, 0, 1], 1), { start: 0, end: 5, len: 6 });
});

test('mouvement : cinq levers de chaise', () => {
  const prof = sitToStandProfile({ start: 2 });
  const rec = motionRecording({ dur: prof.total + 2, z: prof.z, seed: 2 });
  const u = motion.uniform(rec, 50);
  const r = motion.fiveTimesSitToStand(u, 1.5);
  assert.equal(r.detected, 5);
  near(r.time, prof.ends[4] - 1.5, 0.2, 'temps des 5 levers');
  assert.equal(motion.chairStand30(u, 1.5).count, 5);
});

test('mouvement : marche et régularité', () => {
  // Marche à 1,8 pas/s : accélération verticale périodique, pas gauche légèrement différent du pas droit.
  const f = 1.8, start = 2, stop = 12;
  // Enveloppe progressive (0,3 s) : un départ instantané créerait une secousse irréaliste.
  const env = t => { const e = Math.min(1, Math.max(0, (t - start) / 0.3), Math.max(0, (stop - t) / 0.3)); return e * e * (3 - 2 * e); };
  const z = t => env(t) * (0.02 * Math.sin(2 * Math.PI * f * (t - start)) + 0.03 * Math.sin(Math.PI * f * (t - start)));
  const rec = motionRecording({ dur: 14, z, seed: 4, noise: 0.05 });
  const u = motion.uniform(rec, 50);
  const w = motion.steadyWalk(u, start, stop);
  near(w.cadence, f * 60, 4, 'cadence');
  assert.ok(w.stepRegularity > 0.6 && w.strideRegularity > w.stepRegularity, 'foulée plus régulière que le pas');
  const tw = motion.timedWalk(u, 1, 8);
  assert.ok(tw.steps >= 15 && tw.steps <= 20, `pas détectés ${tw.steps}`);
  near(tw.time, stop - start, 0.8, 'durée de marche');
});

test('mouvement : oscillations, perte d\'équilibre, tremblement, respiration, pronosupination', () => {
  const calm = motion.uniform(motionRecording({ dur: 20, ml: t => 0.002 * Math.sin(2 * Math.PI * 0.4 * t), ap: t => 0.004 * Math.sin(2 * Math.PI * 0.3 * t), noise: 0.01, seed: 5 }), 50);
  const shaky = motion.uniform(motionRecording({ dur: 20, ml: t => 0.01 * Math.sin(2 * Math.PI * 0.5 * t), ap: t => 0.02 * Math.sin(2 * Math.PI * 0.6 * t), noise: 0.01, seed: 6 }), 50);
  const s1 = motion.sway(calm, 2, 18), s2 = motion.sway(shaky, 2, 18);
  assert.ok(s2.rms > 3 * s1.rms && s2.area95 > s1.area95, 'plus d’oscillations → indicateurs plus élevés');

  const fall = motion.uniform(motionRecording({ dur: 20, ml: t => (t > 9 && t < 9.5 ? 0.03 * (1 - Math.cos(4 * Math.PI * (t - 9))) : 0), noise: 0.01, seed: 7 }), 50);
  const bl = motion.balanceLoss(fall, 2, 15);
  assert.ok(bl.lost && bl.held > 6.5 && bl.held < 7.5, `tenue ${bl.held}`);

  const tr = motion.uniform(motionRecording({ dur: 15, fs: 100, ml: t => 0.0008 * Math.sin(2 * Math.PI * 5.5 * t), noise: 0.005, seed: 8 }), 50);
  near(motion.tremor(tr).frequency, 5.5, 0.2, 'fréquence du tremblement');

  const br = motion.uniform(motionRecording({ dur: 60, ap: t => 0.004 * Math.sin(2 * Math.PI * 0.25 * t), noise: 0.004, seed: 9 }), 25);
  // La respiration incline le téléphone : simulée ici par l'accélération antéro-postérieure.
  near(motion.respiration(br).rate, 15, 1, 'fréquence respiratoire');

  const ps = motion.uniform(motionRecording({ dur: 10, gyro: t => [0, 400 * Math.sin(2 * Math.PI * 3 * t), 0], seed: 10 }), 50);
  near(motion.pronoSupination(ps).rate, 3, 0.25, 'cadence de pronosupination');
});

test('mouvement : fluidité SPARC', () => {
  const fs = 100, n = 100;
  const bell = Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return 30 * t ** 4 - 60 * t ** 3 + 30 * t ** 2; });
  const jerky = bell.map((v, i) => v * (1 + 0.5 * Math.sin(i / 2)));
  const a = motion.sparc(bell, fs), b = motion.sparc(jerky, fs);
  assert.ok(a < -1.2 && a > -2.2, `SPARC cloche ${a}`);
  assert.ok(b < a, 'mouvement saccadé moins fluide');
});

test('mouvement : inclinomètre', () => {
  const rec = { t: [], ax: [], ay: [], az: [] };
  for (let i = 0; i < 400; i++) {
    const t = i / 50, th = t < 2 ? 0 : t < 3 ? ((t - 2) * 60 * Math.PI) / 180 : (60 * Math.PI) / 180;
    rec.t.push(t); rec.ax.push(0); rec.ay.push(9.81 * Math.cos(th)); rec.az.push(9.81 * Math.sin(th));
  }
  near(motion.inclinometerRange(motion.uniform(rec, 50), [0, 1.5]).angle, 60, 1.5, 'angle');
});

test('PPG : fréquence cardiaque et RMSSD', () => {
  const fs = 30, rand = rng(11), t = [], v = [];
  let beat = 0, k = 0;
  const ibis = Array.from({ length: 80 }, (_, i) => 0.8 + 0.03 * Math.sin(i));
  const beats = ibis.map(d => (beat += d));
  for (let i = 0; i < 50 * fs; i++) {
    const ti = i / fs;
    while (k < beats.length - 1 && beats[k + 1] <= ti) k++;
    const ph = (ti - beats[k]) / ibis[k + 1];
    t.push(ti); v.push(180 - 2 * Math.exp(-(((ph - 0.2) / 0.08) ** 2)) + 0.3 * gauss(rand) + 0.02 * ti);
  }
  const r = analyzePPG(t, v);
  near(r.hr, 75, 2, 'FC');
  assert.ok(r.quality > 0.5, `qualité ${r.quality}`);
});

test('audio : F0, phonation, jitter', () => {
  const sr = 16000, dur = 6, rand = rng(12), x = new Float64Array(sr * dur);
  let phase = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / sr, on = t > 1 && t < 5;
    phase += (2 * Math.PI * 150) / sr;
    x[i] = (on ? 0.3 * (Math.sin(phase) + 0.5 * Math.sin(2 * phase) + 0.25 * Math.sin(3 * phase)) : 0) + 0.001 * gauss(rand);
  }
  const f = audio.yin(x.subarray(2 * sr, 2 * sr + 640), sr);
  near(f.f0, 150, 1.5, 'F0');
  const mp = audio.maxPhonationTime(x, sr);
  near(mp.mpt, 4, 0.15, 'durée de phonation');
  const vq = audio.voiceQuality(x, sr);
  assert.ok(vq.jitter < 0.5 && vq.hnr > 15, `voix propre jitter ${vq.jitter} HNR ${vq.hnr}`);
});

test('audio : débit de parole sur syllabes synthétiques', () => {
  const sr = 16000, x = new Float64Array(sr * 8), rand = rng(13);
  let n = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / sr;
    const speaking = (t > 1 && t < 3.5) || (t > 4.2 && t < 7);
    const env = speaking ? Math.max(0, Math.sin(2 * Math.PI * 4 * t)) ** 2 : 0;
    x[i] = 0.3 * env * Math.sin((2 * Math.PI * 130 * i) / sr) + 0.0005 * gauss(rand);
  }
  for (let t = 1; t < 7; t += 0.25) if ((t > 1 && t < 3.5) || (t > 4.2 && t < 7)) n++;
  const m = audio.speechMetrics(x, sr, { words: 12 });
  near(m.syllables, n, 3, 'syllabes');
  assert.ok(m.pauses >= 1, 'pause détectée');
});

test('image : CIELAB et régions', () => {
  const [L, a, b] = rgbToLab(255, 0, 0);
  near(L, 53.24, 0.05); near(a, 80.09, 0.1); near(b, 67.2, 0.1);
  near(rgbToLab(255, 255, 255)[0], 100, 0.01);
  const w = 60, h = 60, data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) { data[i * 4] = 200; data[i * 4 + 1] = 160; data[i * 4 + 2] = 140; data[i * 4 + 3] = 255; }
  for (let y = 28; y < 33; y++) for (let x = 28; x < 33; x++) { const i = (y * w + x) * 4; data[i] = 150; data[i + 1] = 110; data[i + 2] = 95; }
  const m = skinRegionMetrics(extractRegion({ width: w, height: h, data }, { cx: 30, cy: 30, r: 25 }), 1);
  assert.equal(m.spots, 1, 'une tache');
});

test('psychophysique : escalier, audiométrie, acuité, contraste, chiffres dans le bruit', () => {
  const rand = rng(14);
  const sc = new Staircase({ start: 20, step: 4, minStep: 1, down: 2, up: 1, min: 0 });
  while (!sc.done) sc.respond(rand() < 1 / (1 + Math.exp(-(sc.value - 8))));
  near(sc.threshold, 9, 4, 'escalier');

  const tt = new ToneThreshold({ start: -40 });
  while (!tt.done) tt.respond(tt.level >= -62);
  near(tt.threshold, -60, 0, 'seuil tonal');

  const ac = new AcuityChart({ start: 1 });
  while (!ac.done) ac.respond(ac.line >= 0.2);
  near(ac.logMAR, 0.2, 0.05, 'logMAR');
  near(optotypeMm(0, 400), 0.582, 0.002, 'taille optotype');

  const cs = new ContrastSteps();
  while (!cs.done) cs.respond(cs.logCS <= 1.5);
  near(cs.passed, 1.5, 0.001, 'contraste');

  const din = new DigitsInNoise({ start: 0 });
  while (!din.done) din.respond(din.snr > -9);
  near(din.srt, -9, 1.5, 'SRT');
});

test('géométrie : angles et symétrie faciale', () => {
  near(angle3({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }), 90, 1e-9);
  near(tilt({ x: 0, y: 0 }, { x: 10, y: -10 }), 45, 1e-9);
  const pts = Array.from({ length: 478 }, () => ({ x: 0, y: 0 }));
  const set = (i, x, y) => { pts[i] = { x, y }; };
  set(10, 0, -100); set(152, 0, 100);
  for (const [r, l, x, y] of [[33, 263, 40, -20], [133, 362, 15, -20], [61, 291, 25, 50], [234, 454, 60, 0], [105, 334, 30, -40], [159, 386, 28, -25], [145, 374, 28, -15]]) { set(r, -x, y); set(l, x, y); }
  near(facialAsymmetry(pts).index, 0, 1e-9, 'visage symétrique');
});
