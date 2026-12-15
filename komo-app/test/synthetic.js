// Générateurs de signaux synthétiques pour les tests (valeurs connues à retrouver).
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}
export function gauss(rand) {
  return Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand());
}

/** Enregistrement de mouvement à partir d'une position verticale z(t) (m) et d'oscillations horizontales. */
export function motionRecording({ dur, fs = 60, z = () => 0, ml = () => 0, ap = () => 0, noise = 0.03, gyro = () => [0, 0, 0], seed = 1, jitter = 0.002 }) {
  const rand = rng(seed), G = 9.80665;
  const rec = { t: [], ax: [], ay: [], az: [], gx: [], gy: [], gz: [] };
  const h = 1e-3;
  const acc = f => t => (f(t + h) - 2 * f(t) + f(t - h)) / (h * h);
  const az = acc(z), aml = acc(ml), aap = acc(ap);
  for (let i = 0; i < dur * fs; i++) {
    const t = i / fs + (rand() - 0.5) * jitter;
    // Téléphone debout contre le sternum : y vertical (vers le haut), x médio-latéral, z antéro-postérieur.
    rec.t.push(t);
    rec.ax.push(aml(t) + noise * gauss(rand));
    rec.ay.push(G + az(t) + noise * gauss(rand));
    rec.az.push(aap(t) + noise * gauss(rand));
    const [wx, wy, wz] = gyro(t);
    rec.gx.push(wx + noise * gauss(rand)); rec.gy.push(wy + noise * gauss(rand)); rec.gz.push(wz + noise * gauss(rand));
  }
  rec.t.sort((a, b) => a - b);
  return rec;
}

/** Profil de 5 levers de chaise : montée et descente de 0,35 m en cosinus. Renvoie z(t) et les fins de lever. */
export function sitToStandProfile({ start = 2, rise = 0.9, hold = 0.3, sit = 0.9, rest = 0.3, n = 5, height = 0.35 }) {
  const ends = [];
  const segs = [];
  let t = start;
  for (let k = 0; k < n; k++) {
    segs.push([t, t + rise, 0, height]); ends.push(t + rise); t += rise + hold;
    segs.push([t, t + sit, height, 0]); t += sit + rest;
  }
  const z = x => {
    let v = 0;
    for (const [a, b, from, to] of segs) {
      if (x >= b) v = to;
      else if (x > a) { v = from + (to - from) * (1 - Math.cos((Math.PI * (x - a)) / (b - a))) / 2; break; }
      else break;
    }
    return v;
  };
  return { z, ends, total: t };
}
