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
