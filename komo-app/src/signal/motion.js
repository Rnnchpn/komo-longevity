// Analyse des enregistrements de mouvement (accéléromètre et gyroscope du téléphone).
// Enregistrement brut : { t:[s], ax,ay,az:[m/s², accélération gravité comprise], gx,gy,gz:[°/s, axes x,y,z du téléphone] }.
// Les algorithmes sont indépendants du signe de l'axe vertical (iOS et Android diffèrent) : on projette sur la gravité estimée.
import {
  resample, lowpass, bandpass, highpass, integrate, findPeaks, autocorr, mean, median, std, rms, cv,
  ellipseArea95, dominantFrequency, percentile, firstPrincipal, risingZeroCrossings, bandPower, diff, nextPow2, fft
} from './dsp.js';

export const G = 9.80665;
export const ALGO_VERSION = 'motion-0.1.0';

/** Rééchantillonne l'enregistrement sur une grille régulière (50 Hz par défaut). */
export function uniform(rec, fs = 50) {
  const t = rec.t;
  if (!t || t.length < 4) throw new Error('Enregistrement trop court');
  const ch = k => (rec[k] && rec[k].length === t.length ? resample(t, rec[k], fs) : new Float64Array(Math.floor((t[t.length - 1] - t[0]) * fs) + 1));
  return { fs, t0: t[0], ax: ch('ax'), ay: ch('ay'), az: ch('az'), gx: ch('gx'), gy: ch('gy'), gz: ch('gz') };
}

const norm3 = (x, y, z) => Math.hypot(x, y, z) || 1;

/** Gravité (passe-bas 0,25 Hz), accélération linéaire et composante verticale (positive vers le haut). */
export function decompose(u) {
  const { fs } = u;
  const gxv = lowpass(u.ax, fs, 0.25), gyv = lowpass(u.ay, fs, 0.25), gzv = lowpass(u.az, fs, 0.25);
  const n = u.ax.length;
  const lx = new Float64Array(n), ly = new Float64Array(n), lz = new Float64Array(n), vert = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    lx[i] = u.ax[i] - gxv[i]; ly[i] = u.ay[i] - gyv[i]; lz[i] = u.az[i] - gzv[i];
    const m = norm3(gxv[i], gyv[i], gzv[i]);
    vert[i] = (lx[i] * gxv[i] + ly[i] * gyv[i] + lz[i] * gzv[i]) / m;
  }
  // Base horizontale : axe x du téléphone (médio-latéral quand il est tenu debout contre le sternum) puis axe antéro-postérieur.
  const gm = [mean(gxv), mean(gyv), mean(gzv)], gn = norm3(...gm);
  const g = gm.map(v => v / gn);
  let ref = Math.abs(g[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const d = ref[0] * g[0] + ref[1] * g[1] + ref[2] * g[2];
  let e1 = ref.map((v, i) => v - d * g[i]);
  const n1 = norm3(...e1); e1 = e1.map(v => v / n1);
  const e2 = [g[1] * e1[2] - g[2] * e1[1], g[2] * e1[0] - g[0] * e1[2], g[0] * e1[1] - g[1] * e1[0]];
  const ml = new Float64Array(n), ap = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    ml[i] = lx[i] * e1[0] + ly[i] * e1[1] + lz[i] * e1[2];
    ap[i] = lx[i] * e2[0] + ly[i] * e2[1] + lz[i] * e2[2];
  }
  return { gx: gxv, gy: gyv, gz: gzv, lx, ly, lz, vert, ml, ap, gUnit: g };
}

/** Vitesse verticale (m/s) : intégration de l'accélération verticale, dérive retirée par passe-haut. */
export function verticalVelocity(u, d = decompose(u)) {
  const a = bandpass(d.vert, u.fs, 0.1, 5);
  return highpass(integrate(a, u.fs), u.fs, 0.15);
}

/** Levers (vitesse verticale positive) et assis (négative) détectés, avec début, pic et fin en secondes. */
export function sitStandEvents(u, d = decompose(u)) {
  const v = verticalVelocity(u, d), fs = u.fs;
  const opts = { minDist: Math.round(0.6 * fs), minHeight: 0.12, minProminence: 0.12 };
  const bounds = (sig, i) => {
    const th = 0.1 * sig[i];
    let s = i, e = i;
    while (s > 0 && sig[s] > th) s--;
    while (e < sig.length - 1 && sig[e] > th) e++;
    return { start: s / fs, peak: i / fs, end: e / fs, vmax: sig[i] };
  };
  const neg = Float64Array.from(v, x => -x);
  // Rebond du filtre passe-haut après le dernier assis : pic faible, écarté s'il est sous 35 % du pic médian.
  const keep = list => { const m = median(list.map(e => e.vmax)); return list.filter(e => e.vmax >= 0.35 * m); };
  return {
    v,
    rises: keep(findPeaks(v, opts).map(i => bounds(v, i))),
    sits: keep(findPeaks(neg, opts).map(i => bounds(neg, i)))
  };
}

/** Cinq levers de chaise : temps entre le signal de départ (tGo, s depuis le début) et la fin du 5e lever. */
export function fiveTimesSitToStand(u, tGo) {
  const { rises } = sitStandEvents(u);
  const after = rises.filter(r => r.peak > tGo);
  const flags = [];
  if (after.length < 5) flags.push('moins_de_5_levers_detectes');
  if (after.length > 6) flags.push('mouvements_parasites');
  const fifth = after[4];
  const time = fifth ? fifth.end - tGo : NaN;
  const reps = after.slice(0, 5).map((r, i, a) => (i ? r.end - a[i - 1].end : r.end - tGo));
  return { time, detected: after.length, reps, rises: after, flags, ok: flags.length === 0 };
}

/** Levers complets en 30 secondes (un lever compte si son pic de vitesse survient avant 30 s). */
export function chairStand30(u, tGo, dur = 30) {
  const { rises } = sitStandEvents(u);
  const n = rises.filter(r => r.peak > tGo && r.peak <= tGo + dur).length;
  return { count: n, flags: n === 0 ? ['aucun_lever_detecte'] : [] };
}

/** Pas : pics de l'accélération verticale filtrée (0,5–3 Hz). Renvoie les temps (s). */
export function detectSteps(u, d = decompose(u), i0 = 0, i1 = u.ax.length) {
  const fs = u.fs;
  const a = bandpass(d.vert, fs, 0.5, 3).slice(i0, i1);
  // Seuil robuste aux secousses de début et de fin : 30 % du 98e centile, 0,5 m/s² au minimum.
  const th = Math.max(0.5, 0.3 * percentile(a, 0.98));
  return findPeaks(a, { minDist: Math.round(0.28 * fs), minHeight: th, minProminence: 0.4 }).map(i => (i + i0) / fs);
}

/** Régularité de la marche par autocorrélation (Moe-Nilssen et Helbostad, 2004). */
export function gaitRegularity(vert, fs) {
  const a = bandpass(vert, fs, 0.3, 8);
  const r = autocorr(a, Math.round(2.4 * fs));
  const best = (lo, hi) => {
    let k = -1;
    for (let i = Math.max(1, Math.round(lo * fs)); i <= Math.min(r.length - 2, Math.round(hi * fs)); i++) {
      if (r[i] >= r[i - 1] && r[i] >= r[i + 1] && (k < 0 || r[i] > r[k])) k = i;
    }
    return k;
  };
  const k1 = best(0.25, 0.85);
  if (k1 < 0) return { stepTime: NaN, stepRegularity: NaN, strideRegularity: NaN, symmetry: NaN };
  const k2 = best((2 * k1 * 0.8) / fs, (2 * k1 * 1.2) / fs);
  const ad1 = r[k1], ad2 = k2 > 0 ? r[k2] : NaN;
  return { stepTime: k1 / fs, stepRegularity: ad1, strideRegularity: ad2, symmetry: ad1 / ad2 };
}

/** Marche chronométrée sur une distance mesurée, départ et arrêt immobiles. */
export function timedWalk(u, tGo, distanceM) {
  const d = decompose(u);
  const steps = detectSteps(u, d).filter(t => t > tGo);
  const flags = [];
  if (steps.length < 4) {
    return { time: NaN, speed: NaN, cadence: NaN, steps: steps.length, flags: ['pas_insuffisants'], ok: false };
  }
  const intervals = steps.slice(1).map((t, i) => t - steps[i]);
  const p = median(intervals);
  const start = steps[0] - p / 2, end = steps[steps.length - 1] + p / 2;
  const time = end - start;
  const reg = gaitRegularity(d.vert.slice(Math.round(start * u.fs), Math.round(end * u.fs)), u.fs);
  if (cv(intervals) > 0.25) flags.push('pas_irreguliers');
  return {
    time, speed: distanceM / time, cadence: (60 * (steps.length - 1)) / (steps[steps.length - 1] - steps[0]),
    steps: steps.length, stepLength: distanceM / steps.length, stepTimeCV: cv(intervals), ...reg, flags, ok: !flags.length
  };
}

/** Marche continue (cadence et régularité sur la partie stable, 2 s retirées à chaque extrémité). */
export function steadyWalk(u, tStart, tEnd) {
  const d = decompose(u), fs = u.fs;
  const i0 = Math.round((tStart + 2) * fs), i1 = Math.round((tEnd - 2) * fs);
  if (i1 - i0 < 5 * fs) return { cadence: NaN, flags: ['marche_trop_courte'], ok: false };
  const steps = detectSteps(u, d, i0, i1);
  const intervals = steps.slice(1).map((t, i) => t - steps[i]);
  const reg = gaitRegularity(d.vert.slice(i0, i1), fs);
  const flags = steps.length < 8 ? ['pas_insuffisants'] : [];
  return {
    cadence: steps.length > 1 ? (60 * (steps.length - 1)) / (steps[steps.length - 1] - steps[0]) : NaN,
    steps: steps.length, stepTimeCV: cv(intervals), ...reg, flags, ok: !flags.length
  };
}

/** Oscillations posturales (téléphone contre le sternum), passe-bas 3,5 Hz. Unités : mg et mg². */
export function sway(u, t0, t1, d = decompose(u)) {
  const fs = u.fs, i0 = Math.round(t0 * fs), i1 = Math.min(u.ax.length, Math.round(t1 * fs));
  const toMg = x => Float64Array.from(x, v => (v / G) * 1000);
  const ml = toMg(lowpass(d.ml, fs, 3.5).slice(i0, i1));
  const ap = toMg(lowpass(d.ap, fs, 3.5).slice(i0, i1));
  const mlc = Float64Array.from(ml, v => v - mean(ml)), apc = Float64Array.from(ap, v => v - mean(ap));
  const jml = diff(mlc, fs), jap = diff(apc, fs);
  const jerk = rms(Array.from(jml, (v, i) => Math.hypot(v, jap[i])));
  let path = 0;
  for (let i = 1; i < mlc.length; i++) path += Math.hypot(mlc[i] - mlc[i - 1], apc[i] - apc[i - 1]);
  return {
    rmsML: rms(mlc), rmsAP: rms(apc), rms: rms(Array.from(mlc, (v, i) => Math.hypot(v, apc[i]))),
    area95: ellipseArea95(mlc, apc), jerk, meanVelocity: path / ((i1 - i0) / fs), duration: (i1 - i0) / fs
  };
}

/** Perte d'équilibre : première secousse nette (accélération linéaire > 2,5 m/s² ou rotation > 90 °/s) après t0 + 0,5 s. */
export function balanceLoss(u, t0, maxDur, d = decompose(u)) {
  const fs = u.fs;
  const mag = lowpass(Float64Array.from(d.lx, (v, i) => Math.hypot(v, d.ly[i], d.lz[i])), fs, 8);
  const rot = Float64Array.from(u.gx, (v, i) => Math.hypot(v, u.gy[i], u.gz[i]));
  const i0 = Math.round((t0 + 0.5) * fs), i1 = Math.min(mag.length, Math.round((t0 + maxDur) * fs));
  for (let i = i0; i < i1; i++) {
    if (mag[i] > 2.5 || rot[i] > 90) return { held: i / fs - t0, lost: true };
  }
  return { held: Math.min(maxDur, (i1 - 1) / fs - t0 + 1 / fs), lost: false };
}

/** Tremblement : spectre 1–20 Hz de l'accélération linéaire, fréquence dominante 3–12 Hz, amplitude RMS 3–12 Hz. */
export function tremor(u, t0 = 0, t1 = Infinity) {
  const fs = u.fs, d = decompose(u);
  const i0 = Math.round(t0 * fs), i1 = Math.min(u.ax.length, Math.round(t1 * fs));
  const axes = [d.lx, d.ly, d.lz].map(a => bandpass(a.slice(i0, i1), fs, 1, Math.min(20, fs / 2 - 1)));
  const pc = firstPrincipal(axes).signal;
  const dom = dominantFrequency(pc, fs, 3, 12);
  const band = axes.map(a => bandpass(a, fs, 3, Math.min(12, fs / 2 - 1)));
  const amp = rms(Array.from(band[0], (v, i) => Math.hypot(v, band[1][i], band[2][i])));
  const gyro = [u.gx, u.gy, u.gz].map(a => bandpass(a.slice(i0, i1), fs, 3, Math.min(12, fs / 2 - 1)));
  const gAmp = rms(Array.from(gyro[0], (v, i) => Math.hypot(v, gyro[1][i], gyro[2][i])));
  const bp = bandPower(pc, fs, 4, 12);
  return { frequency: dom.freq, peakRatio: dom.ratio, amplitude: amp, gyroAmplitude: gAmp, bandRatio: bp.ratio };
}

/** Pronation-supination rapide (téléphone en main) : cadence, régularité, amplitude et décrément. */
export function pronoSupination(u, t0 = 0, t1 = Infinity) {
  const fs = u.fs, i0 = Math.round(t0 * fs), i1 = Math.min(u.ax.length, Math.round(t1 * fs));
  const ch = [u.gx, u.gy, u.gz].map(a => a.slice(i0, i1));
  const k = ch.map(a => std(a)).reduce((b, v, i, arr) => (v > arr[b] ? i : b), 0);
  const w = bandpass(ch[k], fs, 0.3, 6);
  const angle = highpass(integrate(w, fs), fs, 0.2);
  const zc = risingZeroCrossings(w);
  const durs = zc.slice(1).map((z, i) => (z - zc[i]) / fs);
  const amps = zc.slice(1).map((z, i) => {
    let lo = Infinity, hi = -Infinity;
    for (let j = zc[i]; j < z; j++) { lo = Math.min(lo, angle[j]); hi = Math.max(hi, angle[j]); }
    return hi - lo;
  });
  const third = Math.max(1, Math.floor(amps.length / 3));
  const first = mean(amps.slice(0, third)), last = mean(amps.slice(-third));
  return {
    cycles: durs.length, rate: durs.length / ((i1 - i0) / fs), cycleCV: cv(durs), amplitude: mean(amps),
    decrement: amps.length >= 3 ? (100 * (first - last)) / first : NaN, axis: 'xyz'[k]
  };
}

/** Fréquence respiratoire (téléphone posé sur l'abdomen, allongé) : composante principale 0,08–0,8 Hz. */
export function respiration(u, t0 = 0, t1 = Infinity) {
  const fs = u.fs, i0 = Math.round(t0 * fs), i1 = Math.min(u.ax.length, Math.round(t1 * fs));
  const ch = [u.ax, u.ay, u.az].map(a => bandpass(a.slice(i0, i1), fs, 0.08, 0.8));
  const pc = firstPrincipal(ch).signal;
  const dom = dominantFrequency(pc, fs, 0.1, 0.8, 8192);
  const minDist = Math.round((0.6 / (dom.freq || 0.25)) * fs);
  const pk = findPeaks(pc, { minDist, minProminence: 0.3 * std(pc) });
  const iv = pk.slice(1).map((p, i) => (p - pk[i]) / fs);
  const d = decompose(u);
  const motion = rms(Array.from(d.lx.slice(i0, i1), (v, i) => Math.hypot(v, d.ly[i0 + i], d.lz[i0 + i])));
  const flags = [];
  if (dom.ratio < 0.25) flags.push('signal_respiratoire_faible');
  if (motion > 0.6) flags.push('mouvements_parasites');
  return { rate: dom.freq * 60, breaths: pk.length, intervalCV: cv(iv), quality: dom.ratio, flags, ok: !flags.length };
}

/** Fluidité : SPARC, longueur d'arc spectrale (Balasubramanian et al.). Plus proche de 0 = plus fluide. */
export function sparc(speed, fs, { padLevel = 4, fc = 10, ampTh = 0.05 } = {}) {
  const n = nextPow2(speed.length) * 2 ** padLevel;
  const re = new Float64Array(n), im = new Float64Array(n);
  re.set(speed);
  fft(re, im);
  const df = fs / n, kMax = Math.floor(fc / df);
  const mag = new Float64Array(kMax + 1);
  for (let k = 0; k <= kMax; k++) mag[k] = Math.hypot(re[k], im[k]);
  const m0 = Math.max(...mag) || 1;
  for (let k = 0; k <= kMax; k++) mag[k] /= m0;
  let last = 0;
  for (let k = 0; k <= kMax; k++) if (mag[k] >= ampTh) last = k;
  if (last < 1) return NaN;
  let arc = 0;
  for (let k = 1; k <= last; k++) arc += Math.hypot(1 / last, mag[k] - mag[k - 1]);
  return -arc;
}

/** Fluidité d'un geste répété, à partir de la vitesse angulaire du téléphone tenu en main. */
export function movementSmoothness(u, t0 = 0, t1 = Infinity) {
  const fs = u.fs, i0 = Math.round(t0 * fs), i1 = Math.min(u.ax.length, Math.round(t1 * fs));
  const speed = lowpass(Float64Array.from(u.gx.slice(i0, i1), (v, i) => Math.hypot(v, u.gy[i0 + i], u.gz[i0 + i])), fs, 10);
  // Segmente les gestes : vitesse > 20 % du maximum, durée > 0,3 s.
  const th = 0.2 * Math.max(...speed);
  const segs = [];
  let s = -1;
  for (let i = 0; i <= speed.length; i++) {
    const on = i < speed.length && speed[i] > th;
    if (on && s < 0) s = i;
    if (!on && s >= 0) { if (i - s > 0.3 * fs) segs.push([s, i]); s = -1; }
  }
  const vals = segs.map(([a, b]) => sparc(speed.slice(Math.max(0, a - 5), Math.min(speed.length, b + 5)), fs)).filter(Number.isFinite);
  return { sparc: median(vals), movements: vals.length };
}

/** Angle (°) entre deux vecteurs de gravité : inclinomètre. */
export function angleBetween(a, b) {
  const d = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (norm3(...a) * norm3(...b));
  return (Math.acos(Math.max(-1, Math.min(1, d))) * 180) / Math.PI;
}

/** Vecteur de gravité moyen sur une fenêtre. */
export function gravityAt(u, t0, t1) {
  const fs = u.fs, i0 = Math.max(0, Math.round(t0 * fs)), i1 = Math.min(u.ax.length, Math.round(t1 * fs));
  return [mean(u.ax.slice(i0, i1)), mean(u.ay.slice(i0, i1)), mean(u.az.slice(i0, i1))];
}

/** Rotation autour de la verticale (°), par intégration du gyroscope projeté sur la gravité. */
export function verticalRotation(u, d = decompose(u)) {
  const fs = u.fs, n = u.gx.length, w = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const m = norm3(d.gx[i], d.gy[i], d.gz[i]);
    w[i] = (u.gx[i] * d.gx[i] + u.gy[i] * d.gy[i] + u.gz[i] * d.gz[i]) / m;
  }
  return integrate(w, fs);
}

/** Amplitude articulaire avec le téléphone comme inclinomètre : angle maximal par rapport à la position neutre. */
export function inclinometerRange(u, tNeutral = [0, 1.5]) {
  const ref = gravityAt(u, ...tNeutral);
  const fs = u.fs, gx = lowpass(u.ax, fs, 1.5), gy = lowpass(u.ay, fs, 1.5), gz = lowpass(u.az, fs, 1.5);
  // On ne retient que les instants où le téléphone est quasi immobile (|a| proche de g) : position tenue en fin d'amplitude.
  let max = 0, held = 0;
  const i0 = Math.round(tNeutral[1] * fs);
  for (let i = i0; i < gx.length; i++) {
    const still = Math.abs(Math.hypot(u.ax[i], u.ay[i], u.az[i]) - G) < 0.8;
    if (!still) continue;
    held++;
    max = Math.max(max, angleBetween(ref, [gx[i], gy[i], gz[i]]));
  }
  return { angle: max, flags: held < fs ? ['position_non_tenue'] : [] };
}

/** Indice d'immobilité : écart-type de l'accélération linéaire (m/s²) sur la fenêtre. */
export function stillness(u, t0, t1) {
  const d = decompose(u), fs = u.fs, i0 = Math.round(t0 * fs), i1 = Math.min(u.ax.length, Math.round(t1 * fs));
  return rms(Array.from(d.lx.slice(i0, i1), (v, i) => Math.hypot(v, d.ly[i0 + i], d.lz[i0 + i])));
}
