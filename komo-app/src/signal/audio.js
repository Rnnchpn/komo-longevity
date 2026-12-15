// Analyse acoustique : voix soutenue, lecture à voix haute, niveau ambiant. Niveaux en dBFS (non calibrés).
import { lowpass, findPeaks, median, mean, std, percentile, fft, nextPow2, longestRun, runs, movingAverage } from './dsp.js';

export const ALGO_VERSION = 'audio-0.1.0';

export const dbfs = r => 20 * Math.log10(Math.max(r, 1e-9));

/** Ramène le signal à environ 16 kHz (filtre anti-repliement puis interpolation). */
export function toRate(x, sr, target = 16000) {
  if (Math.abs(sr - target) < 1) return { x: Float64Array.from(x), sr };
  const y = sr > target ? lowpass(Float64Array.from(x), sr, 0.45 * target, 3) : Float64Array.from(x);
  const n = Math.floor((x.length * target) / sr), out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const p = (i * sr) / target, j = Math.floor(p), w = p - j;
    out[i] = y[j] * (1 - w) + (y[j + 1] ?? y[j]) * w;
  }
  return { x: out, sr: target };
}

/** Niveau par trame (dBFS), pas de hopMs, fenêtre de winMs. */
export function frameDb(x, sr, hopMs = 10, winMs = 30) {
  const hop = Math.round((sr * hopMs) / 1000), win = Math.round((sr * winMs) / 1000);
  const n = Math.max(0, Math.floor((x.length - win) / hop) + 1), db = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    let s = 0;
    for (let i = k * hop; i < k * hop + win; i++) s += x[i] * x[i];
    db[k] = dbfs(Math.sqrt(s / win));
  }
  return { db, hop: hopMs / 1000, win };
}

/** Estimation de F0 par YIN (de Cheveigné et Kawahara, 2002) sur une trame. */
export function yin(frame, sr, fmin = 60, fmax = 500, threshold = 0.15) {
  const tauMin = Math.floor(sr / fmax), tauMax = Math.min(Math.floor(sr / fmin), Math.floor(frame.length / 2));
  const W = frame.length - tauMax;
  if (W < tauMax) return { f0: NaN, aperiodicity: 1 };
  const d = new Float64Array(tauMax + 1);
  for (let tau = 1; tau <= tauMax; tau++) {
    let s = 0;
    for (let i = 0; i < W; i++) { const v = frame[i] - frame[i + tau]; s += v * v; }
    d[tau] = s;
  }
  const cmnd = new Float64Array(tauMax + 1);
  cmnd[0] = 1;
  let run = 0;
  for (let tau = 1; tau <= tauMax; tau++) { run += d[tau]; cmnd[tau] = run ? (d[tau] * tau) / run : 1; }
  let tau = -1;
  for (let t = tauMin; t <= tauMax; t++) {
    if (cmnd[t] < threshold) { while (t + 1 <= tauMax && cmnd[t + 1] < cmnd[t]) t++; tau = t; break; }
  }
  if (tau < 0) {
    let best = tauMin;
    for (let t = tauMin; t <= tauMax; t++) if (cmnd[t] < cmnd[best]) best = t;
    if (cmnd[best] > 0.35) return { f0: NaN, aperiodicity: cmnd[best] };
    tau = best;
  }
  const a = cmnd[tau - 1] ?? cmnd[tau], b = cmnd[tau], c = cmnd[tau + 1] ?? cmnd[tau];
  const den = a - 2 * b + c, off = den ? (0.5 * (a - c)) / den : 0;
  return { f0: sr / (tau + off), aperiodicity: b };
}

/** Suivi de F0 sur tout le signal (NaN quand la trame n'est pas voisée). */
export function pitchTrack(x, sr, hopMs = 10, winMs = 40) {
  const hop = Math.round((sr * hopMs) / 1000), win = Math.round((sr * winMs) / 1000);
  const n = Math.max(0, Math.floor((x.length - win) / hop) + 1), f0 = new Float64Array(n);
  for (let k = 0; k < n; k++) f0[k] = yin(x.subarray ? x.subarray(k * hop, k * hop + win) : x.slice(k * hop, k * hop + win), sr).f0;
  return { f0, hop: hopMs / 1000 };
}

/** Bruit de fond : 10e centile des niveaux de trame. */
export const noiseFloor = db => percentile(db, 0.1);

/** Durée maximale de phonation : plus long « aaa » voisé et continu (trous de moins de 150 ms tolérés). */
export function maxPhonationTime(input, sr0) {
  const { x, sr } = toRate(input, sr0);
  const { db, hop } = frameDb(x, sr, 10, 30);
  const floor = noiseFloor(db), top = percentile(db, 0.98);
  const th = Math.max(floor + 12, top - 30);
  const { f0 } = pitchTrack(x, sr, 10, 40);
  const n = Math.min(db.length, f0.length);
  const voiced = Array.from({ length: n }, (_, i) => db[i] > th && Number.isFinite(f0[i]));
  const best = longestRun(voiced, Math.round(0.15 / hop));
  const seg = best.len ? Array.from(f0.slice(best.start, best.end + 1)).filter(Number.isFinite) : [];
  const flags = [];
  if (top - floor < 20) flags.push('environnement_bruyant_ou_voix_faible');
  if (top > -1.5) flags.push('saturation_micro');
  // Moins d'une seconde de voix continue : pas de phonation détectée (on ne rapporte pas 0 s).
  if (best.len * hop < 1) flags.push('phonation_non_detectee');
  return {
    mpt: best.len * hop >= 1 ? best.len * hop : NaN, meanDb: best.len ? mean(Array.from(db.slice(best.start, best.end + 1))) : NaN,
    f0Mean: mean(seg), f0Sd: std(seg), noiseDb: floor, snr: top - floor, flags, ok: flags.length === 0,
    start: best.start * hop, end: (best.end + 1) * hop
  };
}

/**
 * Lecture à voix haute : durée, pauses, noyaux syllabiques (méthode inspirée de De Jong et Wempe, 2009), débits.
 * words : nombre de mots du texte lu.
 */
export function speechMetrics(input, sr0, { words = NaN } = {}) {
  const { x, sr } = toRate(input, sr0);
  const { db: raw, hop } = frameDb(x, sr, 10, 25);
  const db = movingAverage(raw, 3);
  const floor = noiseFloor(db), top = percentile(db, 0.99);
  const th = Math.max(floor + 10, top - 25);
  const speech = Array.from(db, v => v > th);
  const segs = runs(speech).filter(([a, b]) => b - a >= 5);
  const flags = [];
  if (!segs.length) return { flags: ['aucune_parole_detectee'], ok: false };
  const first = segs[0][0], last = segs[segs.length - 1][1];
  const total = (last - first + 1) * hop;
  // Pauses : silences de 250 ms ou plus entre le premier et le dernier son de parole.
  const silences = runs(Array.from({ length: last - first + 1 }, (_, i) => !speech[first + i])).map(([a, b]) => (b - a + 1) * hop).filter(d => d >= 0.25);
  const phonation = total - silences.reduce((s, d) => s + d, 0);
  // Noyaux syllabiques : pics d'intensité avec un creux d'au moins 2 dB, au-dessus du seuil, voisés.
  const pk = findPeaks(db, { minDist: 8, minHeight: th, minProminence: 2 });
  const win = Math.round(0.04 * sr), hopS = Math.round(hop * sr);
  const syl = pk.filter(k => {
    const s = k * hopS;
    if (s + win > x.length) return false;
    return Number.isFinite(yin(x.subarray(s, s + win), sr, 70, 450, 0.25).f0);
  });
  if (top - floor < 20) flags.push('environnement_bruyant_ou_voix_faible');
  if (top > -1.5) flags.push('saturation_micro');
  return {
    duration: total, phonationTime: phonation, phonationRatio: phonation / total,
    pauses: silences.length, meanPause: silences.length ? mean(silences) : 0,
    breathPauses: silences.filter(d => d >= 0.4).length,
    syllables: syl.length, speechRate: syl.length / total, articulationRate: syl.length / phonation,
    wordsPerMinute: (words / total) * 60, wordsPerBreathGroup: words / (silences.filter(d => d >= 0.4).length + 1),
    meanDb: mean(Array.from(db.slice(first, last + 1)).filter(v => v > th)), noiseDb: floor, snr: top - floor,
    flags, ok: flags.length === 0
  };
}

/** Qualité vocale exploratoire sur voyelle tenue : F0, jitter local, shimmer local, rapport harmoniques/bruit. */
export function voiceQuality(input, sr0) {
  const mp = maxPhonationTime(input, sr0);
  const { x, sr } = toRate(input, sr0);
  if (!(mp.mpt >= 1.5)) return { flags: ['voyelle_trop_courte'], ok: false };
  const mid = (mp.start + mp.end) / 2, half = Math.min(1.5, (mp.end - mp.start) * 0.3);
  const seg = x.subarray(Math.round((mid - half) * sr), Math.round((mid + half) * sr));
  const f0 = mp.f0Mean, T0 = sr / f0;
  const pk = findPeaks(seg, { minDist: Math.round(0.75 * T0), minProminence: 0.1 * std(seg) });
  // Position des pics affinée par interpolation parabolique (sinon la quantification crée un faux jitter).
  const pos = pk.map(p => { const a = seg[p - 1] ?? seg[p], b = seg[p], c = seg[p + 1] ?? seg[p], d = a - 2 * b + c; return p + (d ? (0.5 * (a - c)) / d : 0); });
  const per = pos.slice(1).map((p, i) => (p - pos[i]) / sr);
  const amp = pk.map(p => Math.abs(seg[p]));
  const okP = per.map(p => Math.abs(p * f0 - 1) < 0.3);
  const dT = [], dA = [];
  for (let i = 1; i < per.length; i++) if (okP[i] && okP[i - 1]) { dT.push(Math.abs(per[i] - per[i - 1])); dA.push(Math.abs(amp[i + 1] - amp[i])); }
  const goodP = per.filter((_, i) => okP[i]);
  // HNR par autocorrélation normalisée à la période fondamentale, sur trames de 40 ms.
  const w = Math.round(0.04 * sr), hnrs = [];
  for (let s = 0; s + w + Math.ceil(T0 * 1.2) < seg.length; s += w) {
    let best = 0;
    for (let lag = Math.floor(T0 * 0.8); lag <= Math.ceil(T0 * 1.2); lag++) {
      let a = 0, b = 0, c = 0;
      for (let i = s; i < s + w; i++) { a += seg[i] * seg[i + lag]; b += seg[i] * seg[i]; c += seg[i + lag] * seg[i + lag]; }
      best = Math.max(best, a / Math.sqrt(b * c || 1));
    }
    if (best > 0 && best < 1) hnrs.push(10 * Math.log10(best / (1 - best)));
  }
  return {
    f0, jitter: (100 * mean(dT)) / mean(goodP), shimmer: (100 * mean(dA)) / mean(amp),
    hnr: median(hnrs), cycles: goodP.length, flags: goodP.length < 50 ? ['cycles_insuffisants'] : [], ok: goodP.length >= 50
  };
}

/** Spectre moyen à long terme (magnitude) d'une liste de signaux, pour construire un bruit de même spectre. */
export function ltass(signals, nfft = 1024) {
  const mag = new Float64Array(nfft / 2 + 1);
  let count = 0;
  for (const s of signals) {
    for (let o = 0; o + nfft <= s.length; o += nfft / 2) {
      const re = new Float64Array(nfft), im = new Float64Array(nfft);
      for (let i = 0; i < nfft; i++) re[i] = s[o + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (nfft - 1)));
      fft(re, im);
      for (let k = 0; k <= nfft / 2; k++) mag[k] += re[k] ** 2 + im[k] ** 2;
      count++;
    }
  }
  return Float64Array.from(mag, v => Math.sqrt(v / Math.max(1, count)));
}

/** Bruit de spectre donné (phase aléatoire), normalisé en RMS = 1. */
export function shapedNoise(n, mag, rand = Math.random) {
  const N = nextPow2(n), re = new Float64Array(N), im = new Float64Array(N), m = mag.length - 1;
  for (let k = 1; k < N / 2; k++) {
    const a = mag[Math.min(m, Math.round((k / (N / 2)) * m))], ph = 2 * Math.PI * rand();
    re[k] = a * Math.cos(ph); im[k] = a * Math.sin(ph);
    re[N - k] = re[k]; im[N - k] = -im[k];
  }
  fft(re, im, true);
  const out = Float32Array.from(re.subarray(0, n));
  let s = 0;
  for (const v of out) s += v * v;
  const r = Math.sqrt(s / n) || 1;
  for (let i = 0; i < n; i++) out[i] /= r;
  return out;
}

export function rmsOf(x) { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / x.length); }
