// Traitement des signaux d'accéléromètre communs aux modules Mouvement et Équilibre.
// Entrée : échantillons { t (ms), ax, ay, az } issus de accelerationIncludingGravity (m/s²).

import { movingAverage } from './stats.js';

// Fréquence d'échantillonnage moyenne en Hz.
export function sampleRate(samples) {
  if (samples.length < 2) return NaN;
  const span = samples[samples.length - 1].t - samples[0].t;
  return span > 0 ? ((samples.length - 1) * 1000) / span : NaN;
}

// Sépare gravité et mouvement par un filtre passe-bas à constante de temps tauMs.
// Renvoie pour chaque échantillon l'accélération linéaire verticale (projetée sur la gravité)
// et la norme de l'accélération linéaire totale.
export function linearAcceleration(samples, tauMs = 800) {
  if (!samples.length) return [];
  let gx = samples[0].ax;
  let gy = samples[0].ay;
  let gz = samples[0].az;
  let prevT = samples[0].t;
  return samples.map((s) => {
    const dt = Math.max(0, s.t - prevT);
    prevT = s.t;
    const alpha = dt / (tauMs + dt);
    gx += alpha * (s.ax - gx);
    gy += alpha * (s.ay - gy);
    gz += alpha * (s.az - gz);
    const gNorm = Math.hypot(gx, gy, gz) || 1;
    const lx = s.ax - gx;
    const ly = s.ay - gy;
    const lz = s.az - gz;
    return {
      t: s.t,
      vertical: (lx * gx + ly * gy + lz * gz) / gNorm,
      magnitude: Math.hypot(lx, ly, lz),
    };
  });
}

// Enveloppe de mouvement : norme de l'accélération linéaire lissée sur windowMs.
export function movementEnvelope(samples, windowMs = 250) {
  const lin = linearAcceleration(samples);
  const rate = sampleRate(samples);
  const win = Number.isFinite(rate) ? Math.max(1, Math.round((rate * windowMs) / 1000)) : 1;
  const env = movingAverage(lin.map((p) => p.magnitude), win);
  return lin.map((p, i) => ({ t: p.t, value: env[i], vertical: p.vertical }));
}

// Détecte les salves de mouvement avec hystérésis.
// Une salve commence au-dessus de onThreshold et finit sous offThreshold.
// Les salves séparées de moins de mergeGapMs sont fusionnées ; celles plus courtes que minDurationMs sont écartées.
export function detectBursts(envelope, {
  onThreshold = 1.0,
  offThreshold = 0.5,
  minDurationMs = 300,
  mergeGapMs = 250,
} = {}) {
  const raw = [];
  let start = null;
  for (const p of envelope) {
    if (start === null && p.value >= onThreshold) start = p.t;
    else if (start !== null && p.value < offThreshold) {
      raw.push({ start, end: p.t });
      start = null;
    }
  }
  if (start !== null && envelope.length) raw.push({ start, end: envelope[envelope.length - 1].t, open: true });

  const merged = [];
  for (const b of raw) {
    const last = merged[merged.length - 1];
    if (last && b.start - last.end < mergeGapMs) {
      last.end = b.end;
      last.open = b.open;
    } else merged.push({ ...b });
  }
  return merged.filter((b) => b.end - b.start >= minDurationMs);
}

// Compte les pics de l'accélération verticale (pas) au-dessus d'un seuil,
// séparés d'au moins minIntervalMs, dans l'intervalle [from, to].
export function countPeaks(envelope, { threshold = 1.0, minIntervalMs = 300, from = -Infinity, to = Infinity } = {}) {
  const peaks = [];
  for (let i = 1; i < envelope.length - 1; i += 1) {
    const p = envelope[i];
    if (p.t < from || p.t > to) continue;
    if (p.vertical >= threshold && p.vertical >= envelope[i - 1].vertical && p.vertical > envelope[i + 1].vertical) {
      const last = peaks[peaks.length - 1];
      if (!last || p.t - last.t >= minIntervalMs) peaks.push({ t: p.t, value: p.vertical });
      else if (p.vertical > last.value) peaks[peaks.length - 1] = { t: p.t, value: p.vertical };
    }
  }
  return peaks;
}

// Rééchantillonne les trois axes à fréquence fixe (interpolation linéaire).
export function resampleMotion(samples, rateHz = 50) {
  if (samples.length < 2) return { rateHz, t0: samples[0]?.t ?? 0, x: [], y: [], z: [] };
  const t0 = samples[0].t;
  const n = Math.floor(((samples[samples.length - 1].t - t0) / 1000) * rateHz) + 1;
  const out = { rateHz, t0, x: new Array(n), y: new Array(n), z: new Array(n) };
  let j = 0;
  for (let i = 0; i < n; i += 1) {
    const t = t0 + (i * 1000) / rateHz;
    while (j < samples.length - 2 && samples[j + 1].t < t) j += 1;
    const a = samples[j];
    const c = samples[j + 1];
    const w = c.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (c.t - a.t)));
    out.x[i] = a.ax + w * (c.ax - a.ax);
    out.y[i] = a.ay + w * (c.ay - a.ay);
    out.z[i] = a.az + w * (c.az - a.az);
  }
  return out;
}

// Oscillation posturale : valeur efficace (RMS) de l'accélération horizontale du tronc, en m/s²,
// entre from et to (ms). La gravité est estimée par la moyenne de la fenêtre ; un lissage de 100 ms
// retire le bruit du capteur. Téléphone tenu à plat contre le sternum.
export function swayRms(samples, from = -Infinity, to = Infinity) {
  const win = samples.filter((s) => s.t >= from && s.t <= to);
  if (win.length < 10) return NaN;
  const rs = resampleMotion(win, 50);
  const k = 5;
  const x = movingAverage(rs.x, k);
  const y = movingAverage(rs.y, k);
  const z = movingAverage(rs.z, k);
  const n = x.length;
  const g = [x.reduce((a, b) => a + b, 0) / n, y.reduce((a, b) => a + b, 0) / n, z.reduce((a, b) => a + b, 0) / n];
  const gn = Math.hypot(...g) || 1;
  const u = g.map((v) => v / gn);
  let sum = 0;
  for (let i = 0; i < n; i += 1) {
    const d = [x[i] - g[0], y[i] - g[1], z[i] - g[2]];
    const along = d[0] * u[0] + d[1] * u[1] + d[2] * u[2];
    const hx = d[0] - along * u[0];
    const hy = d[1] - along * u[1];
    const hz = d[2] - along * u[2];
    sum += hx * hx + hy * hy + hz * hz;
  }
  return Math.sqrt(sum / n);
}
