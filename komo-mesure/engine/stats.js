// Fonctions statistiques simples, sans dépendance. Toutes ignorent les valeurs non finies.

const finite = (values) => values.filter((v) => Number.isFinite(v));

export function mean(values) {
  const v = finite(values);
  if (!v.length) return NaN;
  return v.reduce((s, x) => s + x, 0) / v.length;
}

export function median(values) {
  const v = finite(values).sort((a, b) => a - b);
  if (!v.length) return NaN;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

// Écart type d'échantillon (n - 1).
export function sd(values) {
  const v = finite(values);
  if (v.length < 2) return NaN;
  const m = mean(v);
  return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1));
}

// Coefficient de variation en pourcentage.
export function cv(values) {
  const m = mean(values);
  if (!Number.isFinite(m) || m === 0) return NaN;
  return (sd(values) / m) * 100;
}

export function round(value, digits = 0) {
  if (!Number.isFinite(value)) return value;
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

// Moyenne glissante centrée sur une fenêtre exprimée en nombre d'échantillons.
export function movingAverage(values, window) {
  const half = Math.max(0, Math.floor(window / 2));
  const out = new Array(values.length);
  let sum = 0;
  let count = 0;
  let lo = 0;
  let hi = -1;
  for (let i = 0; i < values.length; i += 1) {
    const from = Math.max(0, i - half);
    const to = Math.min(values.length - 1, i + half);
    while (hi < to) { hi += 1; sum += values[hi]; count += 1; }
    while (lo < from) { sum -= values[lo]; count -= 1; lo += 1; }
    out[i] = sum / count;
  }
  return out;
}
