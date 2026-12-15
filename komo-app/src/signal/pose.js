// Géométrie des points du corps (MediaPipe Pose, 33 points) et du visage (MediaPipe Face Mesh, 478 points).
import { mean, median, findPeaks, lowpass } from './dsp.js';

export const ALGO_VERSION = 'pose-0.1.0';

export const P = {
  nose: 0, lEye: 2, rEye: 5, lEar: 7, rEar: 8, lShoulder: 11, rShoulder: 12, lElbow: 13, rElbow: 14,
  lWrist: 15, rWrist: 16, lHip: 23, rHip: 24, lKnee: 25, rKnee: 26, lAnkle: 27, rAnkle: 28, lHeel: 29, rHeel: 30
};

/** Points en pixels (les coordonnées MediaPipe sont normalisées par la largeur et la hauteur de l'image). */
export const toPx = (lm, w, h) => lm.map(p => ({ x: p.x * w, y: p.y * h, v: p.visibility ?? 1 }));

const deg = r => (r * 180) / Math.PI;

/** Angle au sommet b (°) entre les segments b→a et b→c. */
export function angle3(a, b, c) {
  const v1 = [a.x - b.x, a.y - b.y], v2 = [c.x - b.x, c.y - b.y];
  const d = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2) || 1);
  return deg(Math.acos(Math.max(-1, Math.min(1, d))));
}

/** Inclinaison (°) d'un segment par rapport à l'horizontale, positive si p2 est plus haut que p1 (y image vers le bas). */
export const tilt = (p1, p2) => deg(Math.atan2(p1.y - p2.y, p2.x - p1.x));

/** Inclinaison (°) d'un segment par rapport à la verticale. */
export const fromVertical = (low, high) => deg(Math.atan2(high.x - low.x, low.y - high.y));

const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Posture de face : épaules, bassin, tête, décalage latéral du tronc. */
export function frontPosture(p) {
  const sw = dist(p[P.lShoulder], p[P.rShoulder]);
  const midAnk = mid(p[P.lAnkle], p[P.rAnkle]), midSh = mid(p[P.lShoulder], p[P.rShoulder]);
  return {
    shoulderTilt: tilt(p[P.rShoulder], p[P.lShoulder]),
    pelvisTilt: tilt(p[P.rHip], p[P.lHip]),
    headTilt: tilt(p[P.rEar], p[P.lEar]),
    trunkShift: (100 * (midSh.x - midAnk.x)) / sw, // % de la largeur des épaules
    kneeAngleL: angle3(p[P.lHip], p[P.lKnee], p[P.lAnkle]),
    kneeAngleR: angle3(p[P.rHip], p[P.rKnee], p[P.rAnkle])
  };
}

/** Posture de profil (côté le plus visible) : avancée de la tête, angle cranio-vertébral approché, tronc. */
export function sidePosture(p) {
  const left = p[P.lEar].v + p[P.lShoulder].v + p[P.lHip].v >= p[P.rEar].v + p[P.rShoulder].v + p[P.rHip].v;
  const ear = left ? p[P.lEar] : p[P.rEar], sh = left ? p[P.lShoulder] : p[P.rShoulder];
  const hip = left ? p[P.lHip] : p[P.rHip], knee = left ? p[P.lKnee] : p[P.rKnee], ank = left ? p[P.lAnkle] : p[P.rAnkle];
  const trunk = dist(sh, hip);
  // L'angle cranio-vertébral se mesure normalement depuis C7 ; l'épaule en est une approximation grossière.
  const cva = deg(Math.atan2(sh.y - ear.y, Math.abs(ear.x - sh.x)));
  return {
    side: left ? 'gauche' : 'droit',
    headForward: (100 * Math.abs(ear.x - sh.x)) / trunk,
    craniovertebralApprox: cva,
    trunkLean: fromVertical(hip, sh),
    kneeAngle: angle3(hip, knee, ank),
    bodyLean: fromVertical(ank, sh)
  };
}

/** Amplitudes articulaires mesurées sur une image (°). */
export const rom = {
  shoulderFlexion: (p, s) => angle3(p[s === 'L' ? P.lHip : P.rHip], p[s === 'L' ? P.lShoulder : P.rShoulder], p[s === 'L' ? P.lElbow : P.rElbow]),
  shoulderAbduction: (p, s) => angle3(p[s === 'L' ? P.lHip : P.rHip], p[s === 'L' ? P.lShoulder : P.rShoulder], p[s === 'L' ? P.lElbow : P.rElbow]),
  hipFlexion: (p, s) => 180 - angle3(p[s === 'L' ? P.lShoulder : P.rShoulder], p[s === 'L' ? P.lHip : P.rHip], p[s === 'L' ? P.lKnee : P.rKnee]),
  kneeFlexion: (p, s) => 180 - angle3(p[s === 'L' ? P.lHip : P.rHip], p[s === 'L' ? P.lKnee : P.rKnee], p[s === 'L' ? P.lAnkle : P.rAnkle])
};

/** Squats filmés de face : répétitions (descentes de la hanche), profondeur (angle du genou) et symétrie gauche-droite. */
export function squatAnalysis(frames, fs) {
  // frames : [{ t, p }] points en pixels
  const hipY = frames.map(f => mid(f.p[P.lHip], f.p[P.rHip]).y);
  const legLen = median(frames.map(f => dist(f.p[P.lHip], f.p[P.lAnkle])));
  const y = lowpass(Float64Array.from(hipY), fs, 2);
  const pk = findPeaks(y, { minDist: Math.round(1 * fs), minProminence: 0.15 * legLen });
  const reps = pk.map(i => {
    const p = frames[i].p;
    const l = angle3(p[P.lHip], p[P.lKnee], p[P.lAnkle]), r = angle3(p[P.rHip], p[P.rKnee], p[P.rAnkle]);
    return { t: frames[i].t, kneeL: l, kneeR: r, depth: (100 * (y[i] - Math.min(...y))) / legLen };
  });
  return {
    reps: reps.length,
    kneeAngleMin: reps.length ? mean(reps.map(r => (r.kneeL + r.kneeR) / 2)) : NaN,
    asymmetry: reps.length ? mean(reps.map(r => Math.abs(r.kneeL - r.kneeR))) : NaN,
    depth: reps.length ? mean(reps.map(r => r.depth)) : NaN,
    repDurationCV: reps.length > 2 ? (() => { const d = reps.slice(1).map((r, i) => r.t - reps[i].t); const m = mean(d); return Math.sqrt(mean(d.map(v => (v - m) ** 2))) / m; })() : NaN
  };
}

/* ---------- Visage ---------- */

export const F = { rEyeOut: 33, rEyeIn: 133, lEyeIn: 362, lEyeOut: 263, mouthR: 61, mouthL: 291, noseTip: 1, chin: 152, top: 10, rBrow: 105, lBrow: 334, rLowLid: 145, lLowLid: 374, rUpLid: 159, lUpLid: 386, rCheekEdge: 234, lCheekEdge: 454, rIris: 468, lIris: 473 };

/** Paires de points symétriques du maillage facial (côté droit du sujet, côté gauche). */
const PAIRS = [[33, 263], [133, 362], [61, 291], [234, 454], [105, 334], [159, 386], [145, 374]];

/** Asymétrie faciale : distance moyenne entre chaque point et le reflet de son symétrique, en % de la distance interoculaire. */
export function facialAsymmetry(pts) {
  const a = pts[F.top], b = pts[F.chin];
  const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy;
  const reflect = q => {
    const t = ((q.x - a.x) * dx + (q.y - a.y) * dy) / L2;
    const px = a.x + t * dx, py = a.y + t * dy;
    return { x: 2 * px - q.x, y: 2 * py - q.y };
  };
  const iod = dist(pts[F.rEyeOut], pts[F.lEyeOut]);
  const d = PAIRS.map(([r, l]) => dist(reflect(pts[r]), pts[l]) / iod * 100);
  const openR = dist(pts[F.rUpLid], pts[F.rLowLid]), openL = dist(pts[F.lUpLid], pts[F.lLowLid]);
  return { index: mean(d), eyeOpeningDiff: (100 * Math.abs(openR - openL)) / Math.max(openR, openL), mouthTilt: tilt(pts[F.mouthR], pts[F.mouthL]) };
}

/** Orientation approchée de la tête à partir du maillage (lacet et tangage, en °), pour refuser les photos de travers. */
export function headPose(pts) {
  const l = pts[F.lCheekEdge], r = pts[F.rCheekEdge], n = pts[F.noseTip];
  const mx = (l.x + r.x) / 2, half = Math.abs(l.x - r.x) / 2;
  const yaw = deg(Math.asin(Math.max(-1, Math.min(1, (n.x - mx) / half))));
  const eyeY = (pts[F.rEyeOut].y + pts[F.lEyeOut].y) / 2, faceH = dist(pts[F.top], pts[F.chin]);
  const pitch = ((n.y - eyeY) / faceH - 0.28) * 180; // grossier : 0 quand le nez est à sa position habituelle
  const roll = tilt(pts[F.rEyeOut], pts[F.lEyeOut]);
  return { yaw, pitch, roll };
}

/** Régions de peau définies par rapport aux repères du visage (pixels). iod : distance interoculaire. */
export function skinRegions(pts) {
  const iod = dist(pts[F.rEyeOut], pts[F.lEyeOut]);
  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const brow = mid(pts[F.rBrow], pts[F.lBrow]);
  const fore = lerp(brow, pts[F.top], 0.45);
  const circle = (c, r) => ({ cx: c.x, cy: c.y, r: r * iod });
  const outward = (eyeOut, eyeIn, t) => ({ x: eyeOut.x + (eyeOut.x - eyeIn.x) * t, y: eyeOut.y + (eyeOut.y - eyeIn.y) * t });
  return {
    iod,
    forehead: circle(fore, 0.22),
    cheekR: circle(lerp(lerp(pts[F.rEyeOut], pts[F.mouthR], 0.55), pts[F.rCheekEdge], 0.3), 0.15),
    cheekL: circle(lerp(lerp(pts[F.lEyeOut], pts[F.mouthL], 0.55), pts[F.lCheekEdge], 0.3), 0.15),
    underEyeR: circle({ x: pts[F.rLowLid].x, y: pts[F.rLowLid].y + 0.14 * iod }, 0.08),
    underEyeL: circle({ x: pts[F.lLowLid].x, y: pts[F.lLowLid].y + 0.14 * iod }, 0.08),
    crowR: circle(outward(pts[F.rEyeOut], pts[F.rEyeIn], 0.55), 0.09),
    crowL: circle(outward(pts[F.lEyeOut], pts[F.lEyeIn], 0.55), 0.09),
    nose: circle(pts[F.noseTip], 0.07),
    chin: circle(lerp(pts[F.chin], mid(pts[F.mouthR], pts[F.mouthL]), 0.45), 0.12)
  };
}

/** Position horizontale normalisée de l'iris dans l'œil (0 = coin externe droit, 1 = coin interne), pour le suivi du regard. */
export function gazeRatio(pts) {
  const r = (pts[F.rIris].x - pts[F.rEyeOut].x) / (pts[F.rEyeIn].x - pts[F.rEyeOut].x);
  const l = (pts[F.lIris].x - pts[F.lEyeIn].x) / (pts[F.lEyeOut].x - pts[F.lEyeIn].x);
  return (r + l) / 2;
}
