// Signature d'une mesure : ce que le téléphone a réellement enregistré, redessiné à partir des données brutes
// gardées avec le résultat (record.raw). Chaque test a la sienne : les essais un par un, le pouls battement par
// battement, le spectre du tremblement, le chemin du tronc vu de dessus… Rien n'est inventé ni extrapolé :
// une signature ne montre que des données de la mesure, et aucune norme.
// Tout est calculé sur le téléphone. Les mots passent par la traduction de l'écran (engine/i18n.js).

import { formatNumber } from './dom.js';
import { fmt } from './i18n.js';
import { median, movingAverage } from './stats.js';
import { resampleMotion, movementEnvelope } from './motion.js';
import { resample, fingerSignal, pos, detrend, powerSpectrum } from './ppg.js';

const W = 320;
const n1 = (v, d = 0) => formatNumber(v, d);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const svg = (h, body) => `<svg viewBox="0 0 ${W} ${h}" class="sig-svg" role="img" aria-hidden="true">${body}</svg>`;
const path = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
// Texte affiché dans le dessin (traduit à l'affichage comme le reste de l'écran).
const svgText = (x, y, text, cls = 'sig-label', anchor = 'start') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${esc(text)}</text>`;
const scale = (v, [d0, d1], [r0, r1]) => r0 + ((v - d0) / ((d1 - d0) || 1)) * (r1 - r0);
const finite = (xs) => xs.filter(Number.isFinite);

// Graduations « rondes » entre lo et hi.
function ticks(lo, hi, count = 4) {
  const raw = (hi - lo) / count;
  const mag = 10 ** Math.floor(Math.log10(raw || 1));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => s >= raw) || raw;
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

// --- Essais un par un (temps de réaction simple et à choix) --------------------------------------------
function trialStrip(trials, { error = () => false } = {}) {
  const H = 170;
  const box = { l: 40, r: W - 14, t: 18, b: H - 26 };
  const shown = trials.filter((t) => !t.early && Number.isFinite(t.rt) && t.rt >= 100 && t.rt <= 1500);
  const rts = shown.map((t) => t.rt);
  if (rts.length < 3) return null;
  const lo = Math.max(0, Math.floor((Math.min(...rts) - 40) / 50) * 50);
  const hi = Math.ceil((Math.max(...rts) + 40) / 50) * 50;
  const x = (i) => scale(i, [0, Math.max(1, trials.length - 1)], [box.l + 6, box.r - 6]);
  const y = (v) => scale(v, [lo, hi], [box.b, box.t + 14]);
  let body = '';
  for (const v of ticks(lo, hi, 3)) body += `<line x1="${box.l}" x2="${box.r}" y1="${y(v)}" y2="${y(v)}" class="sig-grid"/>${svgText(box.l - 6, y(v) + 3, n1(v), 'sig-tick', 'end')}`;
  body += svgText(box.l - 6, box.t + 2, 'ms', 'sig-tick', 'end');
  const med = median(rts);
  body += `<line x1="${box.l}" x2="${box.r}" y1="${y(med)}" y2="${y(med)}" class="sig-median"/>`;
  trials.forEach((t, i) => {
    const d = `style="--i:${i}"`;
    if (t.early) body += `<path d="M${x(i) - 4} ${box.t} l8 8 m0 -8 l-8 8" class="sig-x" ${d}/>`;
    else if (!Number.isFinite(t.rt) || t.rt > 1500) body += `<circle cx="${x(i)}" cy="${box.t + 4}" r="4" class="sig-dot miss" ${d}/>`;
    else if (t.rt >= 100) body += `<circle cx="${x(i)}" cy="${y(t.rt)}" r="5" class="sig-dot ${error(t) ? 'alt' : ''}" ${d}/>`;
  });
  body += svgText(1 + box.l, H - 8, '1', 'sig-tick') + svgText(box.r, H - 8, n1(trials.length), 'sig-tick', 'end');
  const legend = [{ label: 'Un essai', cls: 'dot' }, { label: 'Votre médiane', cls: 'median' }];
  if (trials.some(error)) legend.push({ label: 'Mauvaise case', cls: 'dot-alt' });
  if (trials.some((t) => t.early)) legend.push({ label: 'Trop tôt', cls: 'x' });
  if (trials.some((t) => !t.early && !(t.rt <= 1500))) legend.push({ label: 'Manqué', cls: 'miss' });
  return { svg: svg(H, body), legend, median: med };
}

const reaction = (rec) => {
  const s = trialStrip(rec.raw.trials || []);
  return s && { title: 'Vos essais, un par un', ...s, caption: fmt('De gauche à droite, dans l’ordre où vous les avez faits. La ligne orange est votre médiane, {0} ms : c’est elle qui est retenue.', n1(s.median)) };
};

const choice = (rec) => {
  const s = trialStrip(rec.raw.trials || [], { error: (t) => !t.early && Number.isFinite(t.answer) && t.answer !== t.box });
  return s && { title: 'Vos essais, un par un', ...s, caption: 'De gauche à droite, dans l’ordre où vous les avez faits. Une réponse régulière, sans erreur, compte autant que la vitesse.' };
};

// --- Mémoire spatiale : l'échelle des suites --------------------------------------------------------
const span = (rec) => {
  const log = (rec.raw.trials || []).filter((t) => Number.isFinite(t.length));
  if (!log.length) return null;
  const H = 170;
  const box = { l: 34, r: W - 14, t: 16, b: H - 24 };
  const lens = log.map((t) => t.length);
  const lo = Math.min(...lens) - 1;
  const hi = Math.max(...lens) + 1;
  const x = (i) => scale(i, [0, Math.max(1, log.length - 1)], [box.l + 10, box.r - 10]);
  const y = (v) => scale(v, [lo, hi], [box.b, box.t]);
  let body = '';
  for (let v = lo + 1; v < hi; v += 1) body += `<line x1="${box.l}" x2="${box.r}" y1="${y(v)}" y2="${y(v)}" class="sig-grid"/>${svgText(box.l - 8, y(v) + 3, n1(v), 'sig-tick', 'end')}`;
  body += `<path d="${path(log.map((t, i) => [x(i), y(t.length)]))}" class="sig-line thin" pathLength="1"/>`;
  log.forEach((t, i) => {
    body += `<rect x="${x(i) - 7}" y="${y(t.length) - 7}" width="14" height="14" rx="4" class="sig-block ${t.correct ? '' : 'miss'}" style="--i:${i}"/>`;
  });
  const best = Math.max(0, ...log.filter((t) => t.correct).map((t) => t.length));
  return {
    title: 'Votre échelle de suites',
    svg: svg(H, body),
    legend: [{ label: 'Suite retrouvée', cls: 'block' }, { label: 'Suite manquée', cls: 'block-miss' }],
    caption: best ? fmt('Chaque carré est une suite, de la plus courte à la plus longue. Plus longue suite retrouvée : {0} carrés.', n1(best)) : 'Chaque carré est une suite, de la plus courte à la plus longue.',
  };
};

// --- Tapping : le rythme de chaque main -----------------------------------------------------------
const tapping = (rec) => {
  const hands = [['Main droite', rec.raw.right || []], ['Main gauche', rec.raw.left || []]];
  if (!hands.some(([, taps]) => taps.length)) return null;
  const H = 150;
  const box = { l: 14, r: W - 14 };
  const x = (t) => scale(t, [0, 10000], [box.l, box.r]);
  let body = '';
  hands.forEach(([name, taps], k) => {
    const y = 34 + k * 58;
    body += svgText(box.l, y - 14, name, 'sig-label');
    body += svgText(box.r, y - 14, fmt('{0} touches', n1(taps.filter((t) => t.t >= 0 && t.t <= 10000).length)), 'sig-label muted', 'end');
    body += `<line x1="${box.l}" x2="${box.r}" y1="${y + 10}" y2="${y + 10}" class="sig-grid"/>`;
    taps.filter((t) => t.t >= 0 && t.t <= 10000).forEach((t, i) => {
      const cls = t.target === 'a' ? '' : t.target === 'b' ? 'alt' : 'miss';
      body += `<line x1="${x(t.t)}" x2="${x(t.t)}" y1="${y - 4}" y2="${y + (t.target ? 18 : 10)}" class="sig-tap ${cls}" style="--i:${i}"/>`;
    });
  });
  for (const s of [0, 5, 10]) body += svgText(x(s * 1000), H - 6, `${n1(s)} s`, 'sig-tick', s === 0 ? 'start' : s === 10 ? 'end' : 'middle');
  return {
    title: 'Le rythme de vos doigts',
    svg: svg(H, body),
    legend: [{ label: 'Cible A', cls: 'tap' }, { label: 'Cible B', cls: 'tap-alt' }, { label: 'À côté', cls: 'tap-miss' }],
    caption: 'Chaque trait est une touche, sur les 10 secondes de chaque main. Des traits serrés et réguliers : un geste rapide et stable. Un espacement qui grandit vers la fin peut signaler la fatigue.',
  };
};

// --- Tremblement : spectre de chaque main --------------------------------------------------------------
function tremorSpectrum(arr) {
  const samples = (arr || []).map(([t, ax, ay, az]) => ({ t, ax, ay, az }));
  if (samples.length < 100) return null;
  const rs = resampleMotion(samples, 50);
  const total = [];
  let freqs = null;
  for (const a of [rs.x, rs.y, rs.z]) {
    const s = powerSpectrum(a, 50, 1.5, 15, 0.1);
    freqs = s.freqs;
    s.power.forEach((v, i) => { total[i] = (total[i] || 0) + v; });
  }
  return { freqs, amp: total.map((v) => Math.sqrt(v)) };
}

const tremor = (rec) => {
  const hands = [['Main droite', tremorSpectrum(rec.raw.right), ''], ['Main gauche', tremorSpectrum(rec.raw.left), 'alt']].filter(([, s]) => s);
  if (!hands.length) return null;
  const H = 170;
  const box = { l: 14, r: W - 14, t: 14, b: H - 26 };
  const top = Math.max(...hands.flatMap(([, s]) => s.amp)) || 1;
  const x = (f) => scale(f, [1.5, 15], [box.l, box.r]);
  const y = (a) => scale(a, [0, top], [box.b, box.t]);
  let body = `<rect x="${x(3)}" y="${box.t}" width="${x(12) - x(3)}" height="${box.b - box.t}" class="sig-band"/>`;
  for (const f of [2, 4, 6, 8, 10, 12, 14]) body += svgText(x(f), H - 8, n1(f), 'sig-tick', 'middle');
  body += svgText(box.r, H - 8, 'Hz', 'sig-tick', 'end');
  const peaks = hands.map(([, s]) => {
    let best = 0;
    s.freqs.forEach((f, i) => { if (f >= 3 && f <= 12 && s.amp[i] > s.amp[best]) best = i; });
    return best;
  });
  hands.forEach(([, s, cls], k) => {
    const best = peaks[k];
    body += `<path d="${path(s.freqs.map((f, i) => [x(f), y(s.amp[i])]))}" class="sig-line ${cls}" pathLength="1"/>`;
    body += `<circle cx="${x(s.freqs[best])}" cy="${y(s.amp[best])}" r="4.5" class="sig-dot ${cls}"/>`;
    // Deux pics proches : les étiquettes s'écartent de part et d'autre.
    const other = hands.length > 1 ? hands[1 - k][1].freqs[peaks[1 - k]] : null;
    const near = other !== null && Math.abs(other - s.freqs[best]) < 2.5;
    const side = !near ? 'middle' : s.freqs[best] <= other ? 'end' : 'start';
    const dx = side === 'end' ? -7 : side === 'start' ? 7 : 0;
    body += svgText(x(s.freqs[best]) + dx, y(s.amp[best]) - (near ? 2 : 9), `${n1(s.freqs[best], 1)} Hz`, 'sig-tick strong', side);
  });
  return {
    title: 'Le spectre de vos tremblements',
    svg: svg(H, body),
    legend: hands.map(([name, , cls]) => ({ label: name, cls: cls ? 'line-alt' : 'line' })),
    caption: 'La hauteur du pic dit l’ampleur du tremblement, sa position sa fréquence (dans la zone teintée, celle qui est retenue). Un petit tremblement rapide existe chez tout le monde.',
  };
};

// --- Équilibre : le chemin du tronc vu de dessus, position par position ------------------------------------
const STAGE_SHORT = { together: 'Joints', semitandem: 'Semi-tandem', tandem: 'Tandem', single: 'Un pied' };
const GRACE = { together: 600, semitandem: 600, tandem: 600, single: 1500 };

const balance = (rec) => {
  const stages = rec.raw.stages || [];
  const samples = (rec.raw.samples || []).map(([t, ax, ay, az]) => ({ t, ax, ay, az }));
  if (!stages.length || samples.length < 50) return null;
  const paths = stages.map((st) => {
    const from = st.startT + (GRACE[st.key] ?? 600);
    const to = st.startT + st.heldS * 1000 - (st.lost ? 200 : 0);
    const win = samples.filter((s) => s.t >= from && s.t <= to);
    if (win.length < 10) return { st, pts: [] };
    const mx = win.reduce((a, s) => a + s.ax, 0) / win.length;
    const mz = win.reduce((a, s) => a + s.az, 0) / win.length;
    const xs = movingAverage(win.map((s) => s.ax - mx), 5);
    const zs = movingAverage(win.map((s) => s.az - mz), 5);
    return { st, pts: xs.map((v, i) => [v, zs[i]]) };
  });
  const all = paths.flatMap((p) => p.pts.map(([a, b]) => Math.hypot(a, b))).sort((a, b) => a - b);
  if (!all.length) return null;
  const reach = all[Math.floor(all.length * 0.98)] || all[all.length - 1] || 1;
  const H = 150;
  const cell = W / 4;
  const R = 34;
  let body = '';
  paths.forEach(({ st, pts }, k) => {
    const cx = cell * k + cell / 2;
    const cy = 56;
    body += `<circle cx="${cx}" cy="${cy}" r="${R}" class="sig-ring"/><circle cx="${cx}" cy="${cy}" r="${R / 2}" class="sig-ring faint"/>`;
    if (pts.length) {
      const p = pts.map(([a, b]) => {
        const d = Math.hypot(a, b);
        const f = d > reach ? reach / d : 1;
        return [cx + (a * f / reach) * R, cy + (b * f / reach) * R];
      });
      body += `<path d="${path(p)}" class="sig-line thin ${st.key === 'single' ? 'alt' : ''}" pathLength="1" style="--i:${k}"/>`;
    }
    body += svgText(cx, 112, STAGE_SHORT[st.key] || '', 'sig-label', 'middle');
    body += svgText(cx, 128, `${n1(st.heldS, 1)} s`, 'sig-tick strong', 'middle');
  });
  return {
    title: 'Votre équilibre vu de dessus',
    svg: svg(H, body),
    legend: [],
    caption: 'Le chemin de votre tronc pendant chaque position, à la même échelle pour les quatre. Plus la trace reste petite, plus vous êtes stable.',
  };
};

// --- Pouls : les dernières secondes, battement par battement --------------------------------------------
const heart = (rec) => {
  const frames = (rec.raw.frames || []).map(([t, r, g, b]) => ({ t, r, g, b }));
  if (frames.length < 90) return null;
  const rs = resample(frames, 30);
  const raw = rec.method === 'face' ? pos(rs.r, rs.g, rs.b, 30) : fingerSignal(rs.r, rs.g).signal;
  const sig = movingAverage(detrend(raw, 30), 3);
  const n = Math.min(sig.length, 30 * 8);
  const part = sig.slice(sig.length - n);
  const sorted = part.map(Math.abs).sort((a, b) => a - b);
  const amp = sorted[Math.floor(sorted.length * 0.95)] || 1;
  const bpm = rec.result?.primary?.value;
  const gap = Number.isFinite(bpm) && bpm > 0 ? Math.round((30 * 60) / bpm * 0.6) : 10;
  const peaks = [];
  for (let i = 1; i < part.length - 1; i += 1) {
    if (part[i] <= 0.3 * amp || part[i] < part[i - 1] || part[i] < part[i + 1]) continue;
    const prev = peaks[peaks.length - 1];
    if (prev !== undefined && i - prev < gap) { if (part[i] > part[prev]) peaks[peaks.length - 1] = i; continue; }
    peaks.push(i);
  }
  const H = 140;
  const box = { l: 10, r: W - 10, t: 18, b: H - 26 };
  const x = (i) => scale(i, [0, n - 1], [box.l, box.r]);
  const y = (v) => scale(Math.max(-amp * 1.2, Math.min(amp * 1.2, v)), [-amp * 1.2, amp * 1.2], [box.b, box.t]);
  let body = `<path d="${path(part.map((v, i) => [x(i), y(v)]))}" class="sig-line pulse" pathLength="1"/>`;
  peaks.forEach((i, k) => { body += `<circle cx="${x(i)}" cy="${y(part[i])}" r="4" class="sig-dot alt beat" style="--i:${k}"/>`; });
  const secs = Math.round(n / 30);
  for (let s = 0; s <= secs; s += 2) body += svgText(x(s * 30), H - 6, `${n1(s - secs)} s`, 'sig-tick', s === 0 ? 'start' : s >= secs ? 'end' : 'middle');
  return {
    title: 'Votre pouls, battement par battement',
    svg: svg(H, body),
    legend: [{ label: 'Battement repéré', cls: 'dot-alt' }],
    caption: fmt('Les {0} dernières secondes captées par la caméra : la couleur de la peau change très légèrement à chaque battement. {1} battements repérés sur ce passage.', n1(secs), n1(peaks.length)),
  };
};

// --- Voix : les trois souffles ----------------------------------------------------------------------
const voice = (rec) => {
  const trials = (rec.raw.trials || []).filter((t) => Array.isArray(t.trace) && t.trace.length);
  if (!trials.length) return null;
  const H = 40 + trials.length * 44;
  const maxS = Math.max(...trials.map((t) => t.durationS || 0), ...trials.map((t) => (t.trace[t.trace.length - 1][0] || 0) / 1000)) + 0.5;
  const box = { l: 24, r: W - 52 };
  const x = (s) => scale(s, [0, maxS], [box.l, box.r]);
  const best = Math.max(...trials.map((t) => t.durationS || 0));
  let body = '';
  trials.forEach((t, k) => {
    const cy = 26 + k * 44;
    const pts = t.trace.map(([ms, db]) => [ms / 1000, Math.max(0, Math.min(36, db - (t.floorDb ?? 0)))]).filter(([s]) => s >= 0);
    const top = pts.map(([s, v]) => [x(s), cy - (v / 36) * 16]);
    const bottom = pts.map(([s, v]) => [x(s), cy + (v / 36) * 16]).reverse();
    body += svgText(box.l - 10, cy + 4, n1(k + 1), 'sig-tick', 'end');
    body += `<line x1="${box.l}" x2="${box.r}" y1="${cy}" y2="${cy}" class="sig-grid"/>`;
    if (top.length > 1) body += `<path d="${path(top)}${path(bottom).replace(/^M/, 'L')}Z" class="sig-wave ${t.durationS === best ? 'best' : ''}" style="--i:${k}"/>`;
    if (Number.isFinite(t.durationS)) body += svgText(box.r + 8, cy + 4, `${n1(t.durationS, 1)} s`, `sig-tick ${t.durationS === best ? 'strong' : ''}`);
  });
  for (const s of ticks(0, maxS, 4)) body += svgText(x(s), H - 6, `${n1(s)} s`, 'sig-tick', 'middle');
  return {
    title: 'Vos trois souffles',
    svg: svg(H, body),
    legend: [{ label: 'Meilleur essai', cls: 'wave-best' }],
    caption: 'La forme de chaque « aaa », du départ jusqu’à la fin du son, telle que le micro l’a entendue au-dessus du bruit de la pièce. Une voix tenue régulièrement dessine une bande égale.',
  };
};

// --- Assis-debout et marche : l'intensité du mouvement ----------------------------------------------------
function motionTrace(rec, endS, title, caption) {
  if (rec.method !== 'sensor' || !Array.isArray(rec.raw.samples) || rec.raw.samples.length < 50) return null;
  const samples = rec.raw.samples.map(([t, ax, ay, az]) => ({ t, ax, ay, az }));
  const env = movementEnvelope(samples).filter((e) => e.t >= rec.raw.startT - 500);
  if (env.length < 10 || !Number.isFinite(endS)) return null;
  const spanS = endS + 1;
  const H = 130;
  const box = { l: 10, r: W - 10, t: 16, b: H - 26 };
  const vis = env.filter((e) => e.t <= rec.raw.startT + spanS * 1000);
  const top = Math.max(...vis.map((e) => e.value)) || 1;
  const x = (t) => scale((t - rec.raw.startT) / 1000, [-0.5, spanS], [box.l, box.r]);
  const y = (v) => scale(v, [0, top], [box.b, box.t]);
  let body = `<path d="${path(vis.map((e) => [x(e.t), y(e.value)]))}${path([[x(vis[vis.length - 1].t), box.b], [x(vis[0].t), box.b]]).replace(/^M/, 'L')}Z" class="sig-area"/>`;
  body += `<path d="${path(vis.map((e) => [x(e.t), y(e.value)]))}" class="sig-line" pathLength="1"/>`;
  for (const [t, txt] of [[rec.raw.startT, '0 s'], [rec.raw.startT + endS * 1000, `${n1(endS, 1)} s`]]) {
    body += `<line x1="${x(t)}" x2="${x(t)}" y1="${box.t - 6}" y2="${box.b}" class="sig-mark"/>${svgText(x(t), H - 8, txt, 'sig-tick strong', 'middle')}`;
  }
  return { title, svg: svg(H, body), legend: [{ label: 'Départ et arrivée', cls: 'mark' }], caption };
}

const sts = (rec) => motionTrace(rec, rec.result?.primary?.value, 'Vos cinq levers',
  'L’intensité du mouvement enregistrée par le téléphone contre votre poitrine, du signal de départ à la fin du 5e lever. Chaque vague est un lever ou un retour assis.');
const gait = (rec) => motionTrace(rec, rec.result?.primary?.value > 0 ? (rec.raw.distanceM || 4) / rec.result.primary.value : NaN, 'Vos 4 mètres',
  'L’intensité du mouvement enregistrée par le téléphone, du signal de départ au franchissement de la ligne. Chaque petite vague est un pas.');

// --- Tour de taille / taille : votre repère sur l'échelle de NICE ----------------------------------------------
const waist = (rec) => {
  const v = rec.result?.primary?.value;
  if (!Number.isFinite(v)) return null;
  const H = 96;
  const lo = 0.3;
  const hi = 0.75;
  const box = { l: 14, r: W - 14 };
  const x = (r) => scale(Math.max(lo, Math.min(hi, r)), [lo, hi], [box.l, box.r]);
  const zones = [[lo, 0.4, 'z0'], [0.4, 0.5, 'z1'], [0.5, 0.6, 'z2'], [0.6, hi, 'z3']];
  let body = zones.map(([a, b, c]) => `<rect x="${x(a)}" y="40" width="${x(b) - x(a) - 2}" height="14" rx="7" class="sig-zone ${c}"/>`).join('');
  for (const t of [0.4, 0.5, 0.6]) body += svgText(x(t), 72, n1(t, 1), 'sig-tick', 'middle');
  body += `<g class="sig-pin" style="--x:${x(v)}px"><line x1="${x(v)}" x2="${x(v)}" y1="22" y2="58" class="sig-mark strong"/><circle cx="${x(v)}" cy="22" r="5" class="sig-dot alt"/>${svgText(x(v), 12, n1(v, 2), 'sig-tick strong', 'middle')}</g>`;
  return {
    title: 'Votre repère',
    svg: svg(H, body),
    legend: [{ label: '0,4 à 0,5 : adiposité centrale saine', cls: 'zone-1' }, { label: '0,5 à 0,6 : accrue', cls: 'zone-2' }, { label: '0,6 et plus : élevée', cls: 'zone-3' }],
    caption: 'Les seuils sont ceux de NICE pour l’adulte dont l’IMC est inférieur à 35. Ils situent un risque pour la santé, pas une maladie.',
  };
};

// --- Acuité : votre planche, ligne par ligne ------------------------------------------------------------
const acuity = (rec) => {
  const eyes = [['Œil droit', rec.raw.right], ['Œil gauche', rec.raw.left]].filter(([, e]) => e && Array.isArray(e.lines) && e.lines.length);
  if (!eyes.length) return null;
  const rows = Math.max(...eyes.map(([, e]) => e.lines.length));
  const H = 40 + rows * 24;
  const col = W / eyes.length;
  let body = '';
  eyes.forEach(([name, e], k) => {
    const x0 = col * k;
    body += svgText(x0 + col / 2, 16, name, 'sig-label', 'middle');
    e.lines.forEach((l, r) => {
      const y = 40 + r * 24;
      const size = Math.max(7, Math.min(20, 9 + l.logMAR * 14));
      const n = l.n || 5;
      for (let i = 0; i < n; i += 1) {
        body += `<text x="${x0 + 44 + i * ((col - 64) / Math.max(1, n - 1))}" y="${y}" class="sig-e ${i < l.correct ? '' : 'miss'}" font-size="${size}" text-anchor="middle" style="--i:${r}">E</text>`;
      }
      body += svgText(x0 + 4, y, n1(l.logMAR, 1), 'sig-tick', 'start');
    });
  });
  return {
    title: 'Votre planche, ligne par ligne',
    svg: svg(H, body),
    legend: [{ label: 'E reconnu', cls: 'e' }, { label: 'E manqué', cls: 'e-miss' }],
    caption: 'Chaque ligne est une taille de E, de la plus grande à la plus petite, avec sa valeur en logMAR. Les E foncés ont été reconnus.',
  };
};

// --- Contraste : les E qui pâlissent ------------------------------------------------------------------------
const contrast = (rec) => {
  const tr = rec.raw.triplets || [];
  if (!tr.length) return null;
  const H = 110;
  const step = Math.min(44, (W - 20) / tr.length);
  let body = '';
  tr.forEach((t, i) => {
    const cx = 10 + step * i + step / 2;
    const c = Math.max(0.006, Math.min(1, 10 ** -(t.logCS || 0)));
    body += `<rect x="${cx - step / 2 + 2}" y="10" width="${step - 4}" height="54" rx="8" class="sig-cell"/>`;
    body += `<text x="${cx}" y="49" class="sig-e fixed" font-size="${Math.min(30, step * 0.7)}" text-anchor="middle" style="fill-opacity:${c.toFixed(3)};--i:${i}">E</text>`;
    body += `<circle cx="${cx}" cy="78" r="4" class="sig-dot ${t.correct >= 2 ? '' : 'miss'}"/>`;
    if (i % 2 === 0 || tr.length < 8) body += svgText(cx, 100, n1(t.logCS, 2), 'sig-tick', 'middle');
  });
  return {
    title: 'Les E qui pâlissent',
    svg: svg(H, body),
    legend: [{ label: 'Au moins 2 E sur 3 reconnus', cls: 'dot' }, { label: 'Moins de 2 sur 3', cls: 'miss' }],
    caption: 'Chaque case montre le contraste d’un triplet, du plus foncé au plus pâle, avec sa valeur en log CS. Le score est celui du dernier triplet réussi.',
  };
};

// --- Peau : le teint mesuré, zone par zone ------------------------------------------------------------------
export function labToRgb(L, a, b) {
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const inv = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
  const X = 0.95047 * inv(fx);
  const Y = 1.0 * inv(fy);
  const Z = 1.08883 * inv(fz);
  const lin = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
  return lin.map((c) => {
    const s = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    return Math.round(Math.max(0, Math.min(1, s)) * 255);
  });
}

const SKIN_ZONES = [['cheekA', 'Joue droite'], ['forehead', 'Front'], ['cheekB', 'Joue gauche']];
const skin = (rec) => {
  const z = rec.raw.zones;
  if (!z) return null;
  const present = SKIN_ZONES.filter(([k]) => z[k] && Number.isFinite(z[k].L));
  if (!present.length) return null;
  const H = 128;
  const cell = W / present.length;
  let body = '';
  present.forEach(([k, name], i) => {
    const { L, a, b } = z[k];
    const [r, g, bl] = labToRgb(L, a, b);
    const cx = cell * i + cell / 2;
    body += `<circle cx="${cx}" cy="44" r="32" fill="rgb(${r},${g},${bl})" class="sig-swatch" style="--i:${i}"/>`;
    body += svgText(cx, 96, name, 'sig-label', 'middle');
    body += svgText(cx, 114, `L* ${n1(L, 0)} · a* ${n1(a, 1)}`, 'sig-tick', 'middle');
  });
  return {
    title: 'Votre teint, zone par zone',
    svg: svg(H, body),
    legend: [],
    caption: 'La couleur moyenne mesurée sur chaque zone de la photo, redessinée telle quelle. L* dit la clarté, a* la part de rouge. L’écran de chaque téléphone rend les couleurs un peu différemment.',
  };
};

const BUILDERS = {
  'cognition.reaction': reaction,
  'cognition.choice-rt': choice,
  'cognition.spatial-span': span,
  'neuromotor.tapping': tapping,
  'neuromotor.tremor': tremor,
  'balance.stance': balance,
  'cardio.hr-rest': heart,
  'respiratory.mpt': voice,
  'motion.sts5': sts,
  'motion.gait4m': gait,
  'metabolic.whtr': waist,
  'vision.near-acuity': acuity,
  'vision.contrast': contrast,
  'skin.photo': skin,
};

export const SIGNATURES = Object.keys(BUILDERS);

// { title, svg, legend: [{ label, cls }], caption } ou null si les données brutes ne suffisent pas.
export function signature(record) {
  const make = BUILDERS[record?.moduleId];
  if (!make || !record.raw || !record.quality?.valid) return null;
  try {
    return make(record) || null;
  } catch (err) {
    console.warn('[KŌMØ Mesure] signature indisponible', err);
    return null;
  }
}
