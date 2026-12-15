// Optotypes et procédures psychophysiques de la vision, sans dépendance.
// E culbuté (4 orientations), tailles logarithmiques (logMAR), contrastes en log CS.
// Ce fichier ne touche pas au DOM : il est testé avec des observateurs simulés.

export const DIRS = ['right', 'down', 'left', 'up'];
const ANGLE = { right: 0, down: 90, left: 180, up: 270 };
// Nom lu par les lecteurs d'écran, en phrase entière pour être traduit d'un bloc.
const E_LABEL = { right: 'E vers la droite', down: 'E vers le bas', left: 'E vers la gauche', up: 'E vers le haut' };

// Carte au format ID-1 (carte bancaire, carte Vitale, carte d'identité) : ISO/IEC 7810.
export const CARD_MM = { long: 85.6, short: 53.98, radius: 3.18 };

// E dont les trois branches pointent vers « dir ». Grille de 5 × 5 : chaque trait vaut 1/5 de la hauteur.
export function eSvg(dir, sizePx, fill = '#000') {
  const s = Math.max(1, sizePx);
  return `<svg width="${s.toFixed(2)}" height="${s.toFixed(2)}" viewBox="0 0 5 5" aria-label="${E_LABEL[dir]}" role="img"><path d="M0 0H5V1H1V2H5V3H1V4H5V5H0Z" fill="${fill}" transform="rotate(${ANGLE[dir]} 2.5 2.5)"/></svg>`;
}

// Hauteur d'un optotype : 5 minutes d'arc à logMAR 0, multipliées par 10^logMAR.
export function heightMm(logMAR, distanceMm) {
  const angle = (5 / 60) * (Math.PI / 180) * 10 ** logMAR;
  return 2 * distanceMm * Math.tan(angle / 2);
}

// Hauteur d'un optotype pour un angle donné en degrés (test de contraste).
export function heightForDegrees(deg, distanceMm) {
  return 2 * distanceMm * Math.tan(((deg / 2) * Math.PI) / 180);
}

export const decimalFromLogMAR = (x) => 10 ** -x;

// Plus petite ligne affichable : il faut au moins un pixel physique par trait du E (5 pixels de haut).
export function floorLevel(pxPerMm, dpr = 1, distanceMm = 400, minTenths = -3) {
  for (let lv = minTenths; lv <= 10; lv += 1) {
    if (heightMm(lv / 10, distanceMm) * pxPerMm * dpr >= 5) return lv;
  }
  return 10;
}

function directionPicker(random) {
  let last = null;
  return () => {
    let d;
    do { d = DIRS[Math.floor(random() * 4) % 4]; } while (d === last);
    last = d;
    return d;
  };
}

// --- Acuité : format ETDRS (5 E par ligne, lignes de 0,1 logMAR), score lettre par lettre ---------
// Phase 1 : un seul E par ligne, du plus grand au plus petit, jusqu'à la première erreur.
// Phase 2 : lignes complètes à partir de 2 lignes au-dessus de cette erreur. On remonte tant que la
// première ligne n'est pas lue à 4 sur 5 ; on descend jusqu'à une ligne lue à 2 sur 5 ou moins.
// Score = (ligne la plus haute testée + 0,1) − 0,02 × E reconnus.
// Les niveaux sont gardés en dixièmes de logMAR (entiers) pour éviter les erreurs d'arrondi.
export const ACUITY = { distanceMm: 400, top: 10, floor: -3, perLine: 5, solid: 4, stopAt: 2 };

export function createAcuityTest({ top = ACUITY.top, floor = ACUITY.floor, perLine = ACUITY.perLine, random = Math.random } = {}) {
  const pick = directionPicker(random);
  const probe = [];
  const lines = [];
  let phase = 'probe';
  let level = top;
  let cur = null;
  let goingUp = true;
  let done = false;
  let floorReached = false;

  const startLine = (lv) => { cur = { level: lv, correct: 0, n: 0 }; };
  const extremes = () => ({ hi: Math.max(...lines.map((l) => l.level)), lo: Math.min(...lines.map((l) => l.level)) });

  return {
    get done() { return done; },
    next() {
      if (done) return null;
      return { logMAR: (phase === 'probe' ? level : cur.level) / 10, dir: pick(), phase, letter: phase === 'probe' ? 0 : cur.n };
    },
    answer(correct) {
      if (done) return;
      if (phase === 'probe') {
        probe.push({ level, correct });
        if (correct && level - 1 >= floor) { level -= 1; return; }
        phase = 'lines';
        startLine(Math.min(top, level + 2));
        return;
      }
      cur.n += 1;
      if (correct) cur.correct += 1;
      if (cur.n < perLine) return;
      lines.push(cur);
      const { hi, lo } = extremes();
      if (goingUp) {
        if (cur.correct < ACUITY.solid && cur.level < top) { startLine(hi + 1); return; }
        goingUp = false;
        const lowest = lines.find((l) => l.level === lo);
        if (lowest.correct <= ACUITY.stopAt) { done = true; return; }
        if (lo - 1 < floor) { done = true; floorReached = true; return; }
        startLine(lo - 1);
        return;
      }
      if (cur.correct <= ACUITY.stopAt) { done = true; return; }
      if (cur.level - 1 < floor) { done = true; floorReached = true; return; }
      startLine(cur.level - 1);
    },
    result() {
      const { hi } = extremes();
      const letters = lines.reduce((s, l) => s + l.correct, 0);
      const logMAR = Math.round(((hi + 1) / 10 - 0.02 * letters) * 100) / 100;
      return {
        logMAR,
        letters,
        lines: lines.map((l) => ({ logMAR: l.level / 10, correct: l.correct, n: l.n })).sort((a, b) => b.logMAR - a.logMAR),
        probe: probe.map((p) => ({ logMAR: p.level / 10, correct: p.correct })),
        floorReached,
        ceilingFailed: lines.some((l) => l.level === top && l.correct <= ACUITY.stopAt),
      };
    },
  };
}

// --- Contraste : triplets de E, contraste divisé par √2 (0,15 log) à chaque triplet ---------------
// Règle de la planche de Pelli-Robson : arrêt quand 2 E sur 3 sont manqués ;
// score = log CS du triplet le plus pâle où au moins 2 E sur 3 ont été reconnus.

// Niveau de gris (sRGB 8 bits) d'un E de contraste de Weber C sur fond blanc, et contraste réellement obtenu.
export function grayFor(C, gamma = 2.2) {
  const v = Math.round(255 * (1 - C) ** (1 / gamma));
  const actual = 1 - (v / 255) ** gamma;
  return { v, actual, actualLogCS: actual > 0 ? Math.log10(1 / actual) : Infinity };
}

export const CONTRAST = { step: 0.15, max: 2.25, perTriplet: 3, degrees: 2.8, distanceMm: 400 };

export function contrastLevels({ step = CONTRAST.step, max = CONTRAST.max, gamma = 2.2 } = {}) {
  const out = [];
  for (let i = 0; i * step <= max + 1e-9; i += 1) {
    const logCS = Math.round(i * step * 100) / 100;
    const g = grayFor(10 ** -logCS, gamma);
    // Affichable si le gris diffère du blanc et si le contraste obtenu reste à moins d'un demi-pas du contraste visé.
    if (g.v >= 255 || Math.abs(g.actualLogCS - logCS) > step / 2) break;
    out.push({ logCS, gray: g.v, actualLogCS: Math.round(g.actualLogCS * 100) / 100 });
  }
  return out;
}

export function createContrastTest({ levels = contrastLevels(), perTriplet = CONTRAST.perTriplet, random = Math.random } = {}) {
  const pick = directionPicker(random);
  const triplets = [];
  let i = 0;
  let cur = { correct: 0, n: 0 };
  let done = false;
  let floorReached = false;
  return {
    get done() { return done; },
    next() {
      if (done) return null;
      return { ...levels[i], dir: pick(), letter: cur.n };
    },
    answer(correct) {
      if (done) return;
      cur.n += 1;
      if (correct) cur.correct += 1;
      if (cur.n < perTriplet) return;
      triplets.push({ ...levels[i], correct: cur.correct });
      cur = { correct: 0, n: 0 };
      if (triplets[triplets.length - 1].correct < 2) { done = true; return; }
      i += 1;
      if (i >= levels.length) { done = true; floorReached = true; }
    },
    result() {
      const passed = triplets.filter((t) => t.correct >= 2);
      const last = passed[passed.length - 1];
      return {
        logCS: last ? last.logCS : null,
        triplets,
        floorReached,
        screenMax: levels.length ? levels[levels.length - 1].logCS : 0,
        firstFailed: !last,
      };
    },
  };
}

// --- Calibrage de l'écran (pixels CSS par millimètre), gardé sur l'appareil ------------------------
const CAL_KEY = 'komo.mesure.screen';

export function screenSignature(env = globalThis) {
  const s = env.screen || {};
  return `${s.width || 0}x${s.height || 0}@${env.devicePixelRatio || 1}`;
}

export function loadCalibration(storage = globalThis.localStorage, env = globalThis) {
  try {
    const c = JSON.parse(storage?.getItem(CAL_KEY) || 'null');
    if (c && c.signature === screenSignature(env) && c.pxPerMm > 2 && c.pxPerMm < 12) return c;
  } catch { /* calibrage illisible : on recommence */ }
  return null;
}

export function saveCalibration(pxPerMm, storage = globalThis.localStorage, env = globalThis) {
  const c = { pxPerMm: Math.round(pxPerMm * 1000) / 1000, signature: screenSignature(env), at: new Date().toISOString() };
  storage?.setItem(CAL_KEY, JSON.stringify(c));
  return c;
}
