// Photopléthysmographie par la caméra (PPG), sans dépendance.
// Entrée : images résumées en { t (ms), r, g, b } = moyennes des canaux dans la zone utile (0–255).
// - Doigt : le doigt couvre l'objectif, éclairé par le flash ; on suit la variation du vert (et du rouge si besoin).
// - Visage : méthode POS (Wang et al., 2017) sur la zone du front et des joues.

import { mean, median, sd, movingAverage } from './stats.js';

export const HR_BAND_HZ = [0.7, 3.5]; // 42 à 210 battements par minute

// Rééchantillonne à fréquence fixe par interpolation linéaire.
export function resample(frames, rateHz = 30) {
  if (frames.length < 2) return { rateHz, t0: frames[0]?.t ?? 0, r: [], g: [], b: [] };
  const t0 = frames[0].t;
  const t1 = frames[frames.length - 1].t;
  const n = Math.floor(((t1 - t0) / 1000) * rateHz) + 1;
  const out = { rateHz, t0, r: new Array(n), g: new Array(n), b: new Array(n) };
  let j = 0;
  for (let i = 0; i < n; i += 1) {
    const t = t0 + (i * 1000) / rateHz;
    while (j < frames.length - 2 && frames[j + 1].t < t) j += 1;
    const a = frames[j];
    const c = frames[j + 1];
    const w = c.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (c.t - a.t)));
    out.r[i] = a.r + w * (c.r - a.r);
    out.g[i] = a.g + w * (c.g - a.g);
    out.b[i] = a.b + w * (c.b - a.b);
  }
  return out;
}

// Retire la dérive lente (éclairage, pression du doigt) par soustraction d'une moyenne glissante.
export function detrend(signal, rateHz, windowS = 2) {
  const trend = movingAverage(signal, Math.max(3, Math.round(windowS * rateHz)));
  return signal.map((v, i) => v - trend[i]);
}

// POS : projection orthogonale au teint de peau (Wang, den Brinker, Stuijk & de Haan, 2017).
export function pos(r, g, b, rateHz, windowS = 1.6) {
  const n = r.length;
  const l = Math.max(2, Math.round(windowS * rateHz));
  const h = new Array(n).fill(0);
  for (let start = 0; start + l <= n; start += 1) {
    const mr = mean(r.slice(start, start + l)) || 1;
    const mg = mean(g.slice(start, start + l)) || 1;
    const mb = mean(b.slice(start, start + l)) || 1;
    const s1 = [];
    const s2 = [];
    for (let k = start; k < start + l; k += 1) {
      const rn = r[k] / mr;
      const gn = g[k] / mg;
      const bn = b[k] / mb;
      s1.push(gn - bn);
      s2.push(gn + bn - 2 * rn);
    }
    const sd2 = sd(s2);
    const alpha = sd2 > 0 ? sd(s1) / sd2 : 0;
    const win = s1.map((v, i) => v + alpha * s2[i]);
    const m = mean(win);
    for (let k = 0; k < l; k += 1) h[start + k] += win[k] - m;
  }
  return h;
}

// Signal de pouls pour le doigt : vert normalisé, inversé (plus de sang = moins de lumière).
export function fingerSignal(r, g) {
  const useRed = mean(g) < 8; // vert trop sombre : on bascule sur le rouge
  const ch = useRed ? r : g;
  const m = mean(ch) || 1;
  return { signal: ch.map((v) => -(v / m - 1)), channel: useRed ? 'red' : 'green' };
}

// Spectre de puissance par transformée de Fourier directe sur une grille de fréquences (fenêtre de Hann).
export function powerSpectrum(signal, rateHz, fromHz = 0.5, toHz = 4, stepHz = 0.01) {
  const n = signal.length;
  const m = mean(signal);
  const x = signal.map((v, i) => (v - m) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / Math.max(1, n - 1))));
  const freqs = [];
  const power = [];
  for (let f = fromHz; f <= toHz + 1e-9; f += stepHz) {
    let re = 0;
    let im = 0;
    const w = (2 * Math.PI * f) / rateHz;
    for (let i = 0; i < n; i += 1) {
      re += x[i] * Math.cos(w * i);
      im -= x[i] * Math.sin(w * i);
    }
    freqs.push(f);
    power.push(re * re + im * im);
  }
  return { freqs, power };
}

// Fréquence dominante dans la bande cardiaque et rapport signal/bruit (dB), défini comme
// l'énergie autour du pic et de sa première harmonique rapportée au reste de la bande 0,5–4 Hz.
export function dominantRate(signal, rateHz, band = HR_BAND_HZ) {
  const { freqs, power } = powerSpectrum(signal, rateHz, 0.5, 4, 0.01);
  let best = -1;
  for (let i = 0; i < freqs.length; i += 1) {
    if (freqs[i] < band[0] || freqs[i] > band[1]) continue;
    if (best < 0 || power[i] > power[best]) best = i;
  }
  if (best < 0) return { hz: NaN, bpm: NaN, snrDb: -Infinity };
  const f0 = freqs[best];
  let signalE = 0;
  let noiseE = 0;
  for (let i = 0; i < freqs.length; i += 1) {
    const f = freqs[i];
    if (Math.abs(f - f0) <= 0.1 || Math.abs(f - 2 * f0) <= 0.2) signalE += power[i];
    else noiseE += power[i];
  }
  return { hz: f0, bpm: f0 * 60, snrDb: 10 * Math.log10(signalE / (noiseE || 1e-12)) };
}

export const HR_PROTOCOL = {
  minFps: 15,
  minDurationS: 20,
  minSnrDb: -2,
  maxSegmentSpreadBpm: 8,
  segments: 3,
};

// Analyse complète. method : 'finger' | 'face'.
export function analyzeHeartRate(frames, method, p = HR_PROTOCOL) {
  const flags = [];
  const durationS = frames.length > 1 ? (frames[frames.length - 1].t - frames[0].t) / 1000 : 0;
  const fps = durationS > 0 ? (frames.length - 1) / durationS : 0;
  if (fps < p.minFps) flags.push(`Caméra trop lente (${Math.round(fps)} images/s).`);
  if (durationS < p.minDurationS) flags.push('Enregistrement trop court.');

  let coverage = null;
  if (method === 'finger') {
    const covered = frames.filter((f) => f.r > 60 && f.r > 1.4 * f.g && f.r > 1.4 * f.b).length;
    coverage = frames.length ? covered / frames.length : 0;
    if (coverage < 0.9) flags.push('Le doigt ne couvrait pas bien l’objectif et le flash.');
  } else {
    const light = median(frames.map((f) => (f.r + f.g + f.b) / 3));
    if (!(light > 40)) flags.push('Éclairage du visage insuffisant.');
  }

  const rs = resample(frames, 30);
  let raw;
  let channel = 'pos';
  if (method === 'finger') ({ signal: raw, channel } = fingerSignal(rs.r, rs.g));
  else raw = pos(rs.r, rs.g, rs.b, rs.rateHz);
  const signal = detrend(raw, rs.rateHz);

  const whole = signal.length > 30 ? dominantRate(signal, rs.rateHz) : { bpm: NaN, snrDb: -Infinity };
  const segLen = Math.floor(signal.length / p.segments);
  const segBpm = [];
  for (let s = 0; s < p.segments && segLen > 150; s += 1) {
    segBpm.push(dominantRate(signal.slice(s * segLen, (s + 1) * segLen), rs.rateHz).bpm);
  }
  const spread = segBpm.length ? Math.max(...segBpm) - Math.min(...segBpm) : NaN;
  if (!(whole.snrDb >= p.minSnrDb)) flags.push('Signal de pouls trop faible ou trop bruité.');
  if (Number.isFinite(spread) && spread > p.maxSegmentSpreadBpm) flags.push('Pouls instable pendant la mesure : restez immobile et recommencez.');

  return {
    result: {
      primary: {
        key: 'hr_rest', label: 'Fréquence cardiaque au repos', value: Math.round(whole.bpm), unit: 'bpm', digits: 0,
        explain: 'Battements du cœur par minute, assis et au calme. Repère de l’American Heart Association pour l’adulte au repos : 60 à 100 ; plus bas est fréquent chez les sportifs. Suivez surtout votre propre tendance, mesurée dans les mêmes conditions.',
      },
      secondary: [
        { key: 'snr', label: 'Netteté du pouls', value: Math.round(whole.snrDb * 10) / 10, unit: 'dB', digits: 1, direction: 'higher-better', explain: 'Rapport signal/bruit du pouls capté. Plus il est haut, plus la mesure est fiable.' },
        { key: 'stability', label: 'Stabilité pendant la mesure', value: Number.isFinite(spread) ? Math.round(spread) : NaN, unit: 'bpm', digits: 0, direction: 'lower-better', explain: 'Écart entre les trois tiers de l’enregistrement.' },
        { key: 'fps', label: 'Images par seconde', value: Math.round(fps), unit: 'img/s', digits: 0, direction: 'neutral', explain: 'Cadence de la caméra pendant la mesure.' },
        { key: 'duration', label: 'Durée analysée', value: Math.round(durationS), unit: 's', digits: 0, direction: 'neutral', explain: 'Durée de l’enregistrement retenu.' },
      ],
      direction: 'neutral',
    },
    detail: { channel, segmentsBpm: segBpm.map((v) => Math.round(v)), coverage },
    quality: { valid: flags.length === 0, flags },
  };
}
