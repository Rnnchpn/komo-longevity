// Outils de traitement du signal, sans dépendance. Toutes les fonctions sont pures et testées (test/dsp.test.js).

export const sum = a => { let s = 0; for (const v of a) s += v; return s; };
export const mean = a => (a.length ? sum(a) / a.length : NaN);
export function variance(a) {
  if (a.length < 2) return NaN;
  const m = mean(a); let s = 0;
  for (const v of a) s += (v - m) ** 2;
  return s / (a.length - 1);
}
export const std = a => Math.sqrt(variance(a));
export const rms = a => (a.length ? Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length) : NaN);
export const cv = a => std(a) / mean(a);
export function percentile(a, p) {
  if (!a.length) return NaN;
  const s = Float64Array.from(a).sort();
  const i = (s.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i);
  return s[lo] + (s[hi] - s[lo]) * (i - lo);
}
export const median = a => percentile(a, 0.5);
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const round = (v, d = 0) => (Number.isFinite(v) ? Math.round(v * 10 ** d) / 10 ** d : v);

/** Rééchantillonne (interpolation linéaire) une série irrégulière t (s, croissant) sur une grille à fs Hz. */
export function resample(t, x, fs) {
  const n = Math.max(0, Math.floor((t[t.length - 1] - t[0]) * fs) + 1);
  const out = new Float64Array(n);
  let j = 0;
  for (let i = 0; i < n; i++) {
    const ti = t[0] + i / fs;
    while (j < t.length - 2 && t[j + 1] < ti) j++;
    const dt = t[j + 1] - t[j];
    const w = dt > 0 ? (ti - t[j]) / dt : 0;
    out[i] = x[j] + (x[j + 1] - x[j]) * clamp(w, 0, 1);
  }
  return out;
}

export function demean(x) { const m = mean(x); return Float64Array.from(x, v => v - m); }

export function linreg(x, y) {
  const n = x.length, mx = mean(x), my = mean(y);
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  const slope = sxy / sxx;
  return { slope, intercept: my - slope * mx, r2: sxx && syy ? (sxy * sxy) / (sxx * syy) : 0 };
}

export function detrend(x) {
  const idx = Float64Array.from(x, (_, i) => i);
  const { slope, intercept } = linreg(idx, x);
  return Float64Array.from(x, (v, i) => v - (slope * i + intercept));
}

/** Coefficients d'un filtre biquad (RBJ Audio EQ Cookbook). Q = 1/√2 : Butterworth du 2e ordre. */
export function biquad(type, f0, fs, Q = Math.SQRT1_2) {
  const w = (2 * Math.PI * f0) / fs, c = Math.cos(w), al = Math.sin(w) / (2 * Q);
  let b0, b1, b2;
  if (type === 'lowpass') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
  else if (type === 'highpass') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
  else throw new Error('type de filtre inconnu');
  const a0 = 1 + al;
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: (-2 * c) / a0, a2: (1 - al) / a0 };
}

export function filter(k, x) {
  const y = new Float64Array(x.length);
  let x1 = x[0], x2 = x[0], y1 = x[0], y2 = x[0];
  if (k.b0 + k.b1 + k.b2 < 1e-9) { y1 = 0; y2 = 0; } // passe-haut : état initial nul
  for (let i = 0; i < x.length; i++) {
    const v = k.b0 * x[i] + k.b1 * x1 + k.b2 * x2 - k.a1 * y1 - k.a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}

/** Filtrage aller-retour (phase nulle) avec prolongement par réflexion pour limiter les effets de bord. */
export function filtfilt(sections, x) {
  const n = x.length;
  if (n < 4) return Float64Array.from(x);
  const pad = Math.min(n - 1, 3 * 50);
  const ext = new Float64Array(n + 2 * pad);
  for (let i = 0; i < pad; i++) ext[i] = 2 * x[0] - x[pad - i];
  ext.set(x, pad);
  for (let i = 0; i < pad; i++) ext[pad + n + i] = 2 * x[n - 1] - x[n - 2 - i];
  let y = ext;
  for (const k of sections) {
    y = filter(k, y).reverse();
    y = filter(k, y).reverse();
  }
  return y.slice(pad, pad + n);
}

export function lowpass(x, fs, fc, order = 2) {
  return filtfilt(Array.from({ length: order }, () => biquad('lowpass', fc, fs)), x);
}
export function highpass(x, fs, fc, order = 2) {
  return filtfilt(Array.from({ length: order }, () => biquad('highpass', fc, fs)), x);
}
export function bandpass(x, fs, lo, hi, order = 2) {
  return lowpass(highpass(x, fs, lo, order), fs, hi, order);
}

export function movingAverage(x, w) {
  const out = new Float64Array(x.length), h = Math.floor(w / 2);
  let s = 0, n = 0;
  for (let i = 0; i < Math.min(h, x.length); i++) { s += x[i]; n++; }
  for (let i = 0; i < x.length; i++) {
    if (i + h < x.length) { s += x[i + h]; n++; }
    if (i - h - 1 >= 0) { s -= x[i - h - 1]; n--; }
    out[i] = s / n;
  }
  return out;
}

export function diff(x, fs) {
  const out = new Float64Array(x.length);
  for (let i = 1; i < x.length; i++) out[i] = (x[i] - x[i - 1]) * fs;
  out[0] = out[1] ?? 0;
  return out;
}

export function integrate(x, fs) {
  const out = new Float64Array(x.length);
  for (let i = 1; i < x.length; i++) out[i] = out[i - 1] + (x[i] + x[i - 1]) / (2 * fs);
  return out;
}

export const nextPow2 = n => 2 ** Math.ceil(Math.log2(Math.max(2, n)));

/** FFT radix-2 en place. re et im de longueur puissance de 2. inverse=true : transformée inverse normalisée. */
export function fft(re, im, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inverse ? 2 : -2) * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
  if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}

/** Spectre de puissance (fenêtre de Hann, zéro-padding). Renvoie f (Hz) et p (puissance relative). */
export function spectrum(x, fs, minN = 0) {
  const n = nextPow2(Math.max(x.length, minN));
  const re = new Float64Array(n), im = new Float64Array(n);
  const m = mean(x);
  for (let i = 0; i < x.length; i++) re[i] = (x[i] - m) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (x.length - 1)));
  fft(re, im);
  const half = n / 2, f = new Float64Array(half), p = new Float64Array(half);
  for (let k = 0; k < half; k++) { f[k] = (k * fs) / n; p[k] = re[k] ** 2 + im[k] ** 2; }
  return { f, p };
}

/** Fréquence dominante dans [fmin, fmax], avec interpolation parabolique et part de puissance du pic. */
export function dominantFrequency(x, fs, fmin, fmax, minN = 4096) {
  const { f, p } = spectrum(x, fs, minN);
  let best = -1, total = 0;
  for (let k = 1; k < f.length - 1; k++) {
    if (f[k] < fmin || f[k] > fmax) continue;
    total += p[k];
    if (best < 0 || p[k] > p[best]) best = k;
  }
  if (best < 0) return { freq: NaN, ratio: 0 };
  const a = p[best - 1], b = p[best], c = p[best + 1];
  const d = a - 2 * b + c, off = d ? (0.5 * (a - c)) / d : 0;
  const df = f[1] - f[0];
  // Part de puissance autour du pic (±0,1 Hz ou ±2 raies) dans la bande étudiée : indice de qualité.
  const halfWidth = Math.max(2 * df, 0.1);
  let peak = 0;
  for (let k = 1; k < f.length - 1; k++) {
    if (f[k] >= fmin && f[k] <= fmax && Math.abs(f[k] - f[best]) <= halfWidth) peak += p[k];
  }
  return { freq: f[best] + off * df, ratio: total ? peak / total : 0 };
}

export function bandPower(x, fs, lo, hi) {
  const { f, p } = spectrum(x, fs);
  let s = 0, t = 0;
  for (let k = 1; k < f.length; k++) { t += p[k]; if (f[k] >= lo && f[k] <= hi) s += p[k]; }
  return { band: s, total: t, ratio: t ? s / t : 0 };
}

/** Pics locaux avec hauteur, proéminence et distance minimales (en échantillons). */
export function findPeaks(x, { minDist = 1, minHeight = -Infinity, minProminence = 0 } = {}) {
  const cand = [];
  for (let i = 1; i < x.length - 1; i++) {
    if (x[i] > x[i - 1] && x[i] >= x[i + 1] && x[i] >= minHeight) cand.push(i);
  }
  const prom = i => {
    let l = x[i], r = x[i];
    for (let j = i - 1; j >= 0 && x[j] <= x[i]; j--) l = Math.min(l, x[j]);
    for (let j = i + 1; j < x.length && x[j] <= x[i]; j++) r = Math.min(r, x[j]);
    return x[i] - Math.max(l, r);
  };
  const kept = cand.filter(i => prom(i) >= minProminence).sort((a, b) => x[b] - x[a]);
  const out = [];
  for (const i of kept) if (out.every(j => Math.abs(j - i) >= minDist)) out.push(i);
  return out.sort((a, b) => a - b);
}

/** Autocorrélation non biaisée normalisée par la variance, lags 0..maxLag. */
export function autocorr(x, maxLag) {
  const y = demean(x), n = y.length;
  let v = 0;
  for (const a of y) v += a * a;
  v /= n;
  const r = new Float64Array(maxLag + 1);
  for (let k = 0; k <= maxLag && k < n; k++) {
    let s = 0;
    for (let i = 0; i + k < n; i++) s += y[i] * y[i + k];
    r[k] = v ? s / (n - k) / v : 0;
  }
  return r;
}

/** Aire de l'ellipse de confiance à 95 % d'un nuage 2D : π · χ²(0,95 ; 2) · √det(Σ). */
export function ellipseArea95(x, y) {
  const mx = mean(x), my = mean(y), n = x.length;
  let sxx = 0, syy = 0, sxy = 0;
  for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; sxy += (x[i] - mx) * (y[i] - my); }
  sxx /= n - 1; syy /= n - 1; sxy /= n - 1;
  return Math.PI * 5.991 * Math.sqrt(Math.max(0, sxx * syy - sxy * sxy));
}

/** Première composante principale d'un signal multicanal (méthode de la puissance sur la covariance). */
export function firstPrincipal(channels) {
  const c = channels.map(demean), d = c.length, n = c[0].length;
  const cov = Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => {
    let s = 0; for (let k = 0; k < n; k++) s += c[i][k] * c[j][k]; return s / n;
  }));
  let v = Array(d).fill(1 / Math.sqrt(d));
  for (let it = 0; it < 50; it++) {
    const w = cov.map(row => row.reduce((s, a, j) => s + a * v[j], 0));
    const norm = Math.hypot(...w) || 1;
    v = w.map(a => a / norm);
  }
  const out = new Float64Array(n);
  for (let k = 0; k < n; k++) for (let i = 0; i < d; i++) out[k] += c[i][k] * v[i];
  return { signal: out, axis: v };
}

/** Indices des passages par zéro montants. */
export function risingZeroCrossings(x) {
  const out = [];
  for (let i = 1; i < x.length; i++) if (x[i - 1] < 0 && x[i] >= 0) out.push(i);
  return out;
}

/** Longueur de la plus longue suite de booléens vrais, en tolérant des trous de maxGap échantillons. */
export function longestRun(flags, maxGap = 0) {
  let best = { start: -1, end: -1, len: 0 }, start = -1, lastTrue = -1;
  for (let i = 0; i <= flags.length; i++) {
    const on = i < flags.length && flags[i];
    if (on) {
      if (start < 0 || i - lastTrue - 1 > maxGap) {
        if (start >= 0 && lastTrue - start + 1 > best.len) best = { start, end: lastTrue, len: lastTrue - start + 1 };
        start = i;
      }
      lastTrue = i;
    }
  }
  if (start >= 0 && lastTrue - start + 1 > best.len) best = { start, end: lastTrue, len: lastTrue - start + 1 };
  return best;
}

/** Segments contigus de booléens vrais (indices inclusifs). */
export function runs(flags) {
  const out = [];
  let s = -1;
  for (let i = 0; i <= flags.length; i++) {
    const on = i < flags.length && flags[i];
    if (on && s < 0) s = i;
    if (!on && s >= 0) { out.push([s, i - 1]); s = -1; }
  }
  return out;
}
