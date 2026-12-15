// Photopléthysmographie par la caméra : doigt posé sur l'objectif (flash allumé si l'appareil le permet).
import { resample, detrend, bandpass, dominantFrequency, findPeaks, median, mean, std } from './dsp.js';

export const ALGO_VERSION = 'ppg-0.1.0';

/** Le doigt couvre-t-il l'objectif ? Image rouge, peu de vert et de bleu, peu de variation spatiale. */
export function fingerCoverage({ r, g, b, spread }) {
  const red = r > 40 && r > 1.5 * g && r > 1.5 * b;
  const uniform = spread === undefined || spread < 40;
  return red && uniform;
}

/**
 * Analyse d'une série de moyennes de canal (une valeur par image).
 * t : temps (s), v : valeurs (canal rouge ou vert). Les 4 premières secondes sont ignorées (stabilisation).
 */
export function analyzePPG(t, v, { fs = 30, skip = 4 } = {}) {
  const flags = [];
  const i0 = t.findIndex(x => x - t[0] >= skip);
  if (i0 < 0 || t[t.length - 1] - t[i0] < 15) {
    return { hr: NaN, flags: ['enregistrement_trop_court'], ok: false, quality: 0 };
  }
  const x = resample(t.slice(i0), v.slice(i0).map(a => -a), fs); // inversion : plus de sang = image plus sombre
  const y = bandpass(detrend(x), fs, 0.7, 3.5);
  const dom = dominantFrequency(y, fs, 0.7, 3.5, 8192);
  const hrFFT = dom.freq * 60;
  const pk = findPeaks(y, { minDist: Math.round(0.33 * fs), minProminence: 0.3 * std(y) });
  const raw = pk.slice(1).map((p, i) => (p - pk[i]) / fs);
  const med = median(raw);
  const keep = raw.map(d => d >= 0.33 && d <= 1.5 && Math.abs(d - med) <= 0.3 * med);
  const ibis = raw.filter((_, i) => keep[i]);
  const hrPeaks = 60 / median(ibis);
  // RMSSD et SDNN calculés seulement sur des intervalles successifs tous deux valides.
  const succ = [];
  for (let i = 1; i < raw.length; i++) if (keep[i] && keep[i - 1]) succ.push(raw[i] - raw[i - 1]);
  const rmssd = succ.length >= 10 ? 1000 * Math.sqrt(mean(succ.map(d => d * d))) : NaN;
  const sdnn = ibis.length >= 10 ? 1000 * std(ibis) : NaN;
  const kept = raw.length ? ibis.length / raw.length : 0;
  const agree = Math.abs(hrFFT - hrPeaks);
  if (agree > 6) flags.push('desaccord_spectre_pics');
  if (kept < 0.75) flags.push('battements_irreguliers_ou_bruit');
  if (dom.ratio < 0.3) flags.push('signal_pulsatile_faible');
  const quality = Math.max(0, Math.min(1, (dom.ratio / 0.6) * 0.5 + kept * 0.5 - (agree > 6 ? 0.3 : 0)));
  return {
    hr: Number.isFinite(hrPeaks) && agree <= 6 ? (hrPeaks + hrFFT) / 2 : hrFFT,
    hrFFT, hrPeaks, ibis, rmssd, sdnn, beats: pk.length, quality, flags, ok: flags.length === 0
  };
}

/** Choisit le canal le plus pulsatile (part de puissance cardiaque la plus élevée). */
export function bestChannel(t, channels, fs = 30) {
  let best = null;
  for (const [name, v] of Object.entries(channels)) {
    if (!v.length || t.length < fs * 10) continue;
    const x = bandpass(detrend(resample(t, v, fs)), fs, 0.7, 3.5);
    const q = dominantFrequency(x, fs, 0.7, 3.5).ratio;
    if (!best || q > best.q) best = { name, q };
  }
  return best ? best.name : 'r';
}
