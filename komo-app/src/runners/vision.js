// Vision : calibrage de l'écran, acuité de près et de loin, contraste, couleurs, lecture ; discrimination d'orientation.
import { h, sleep } from '../ui/dom.js';
import { screen, aborted, instruction, waitButton } from '../ui/kit.js';
import { AcuityChart, ContrastSteps, Staircase, optotypeMm } from '../signal/psycho.js';
import { grayForLuminance, xyYToRgb } from '../signal/image.js';
import { getKV, setKV } from '../core/store.js';

const CARD_MM = 85.6;
const DIRS = ['droite', 'bas', 'gauche', 'haut'];
const ARROWS = { droite: '→', bas: '↓', gauche: '←', haut: '↑' };

export const deviceKey = () => `${window.screen.width}x${window.screen.height}@${devicePixelRatio}`;

export async function getCalibration() {
  const c = await getKV('calibration');
  return c && c.device === deviceKey() ? c : null;
}

/** Calibrage : ajuster un rectangle à la largeur d'une carte bancaire (85,6 mm). */
export async function calibrate(def, ctx) {
  return new Promise((resolve, reject) => {
    aborted(ctx.signal).catch(reject);
    const card = h('div.card');
    const input = h('input', { type: 'range', min: 150, max: 700, value: 320, step: 1, id: 'cal' });
    const set = () => { card.style.width = `${input.value}px`; card.style.height = `${(input.value * 53.98) / CARD_MM}px`; };
    input.addEventListener('input', set);
    const ok = h('button.btn.primary', { type: 'button', onclick: async () => {
      const pxPerMm = Number(input.value) / CARD_MM;
      await setKV('calibration', { device: deviceKey(), pxPerMm, at: new Date().toISOString() });
      resolve({ values: { pxPerMm }, conditions: { device: deviceKey() }, flags: [], quality: 1 });
    } }, 'C’est la bonne taille');
    screen(ctx, h('h2', 'Calibrage de l’écran'), h('p', 'Posez une carte bancaire (ou toute carte au format standard) sur l’écran, coin contre coin, et ajustez le rectangle pour qu’il ait exactement sa largeur.'), card, h('label.field', 'Largeur', input), h('div.actions', ok));
    set();
  });
}

async function needCalibration(ctx) {
  const c = await getCalibration();
  if (!c) throw new Error('Calibrez d’abord l’écran (Vision › Calibrage de l’écran) : la taille des lettres en dépend.');
  return c.pxPerMm;
}

/** Dessine un E retourné (grille 5×5) de côté sizeDev pixels physiques, orienté vers dir. */
function drawE(canvas, sizeDev, dir, color = '#000', bg = '#fff') {
  const dpr = devicePixelRatio || 1;
  const box = Math.max(sizeDev * 2, 40 * dpr);
  canvas.width = box; canvas.height = box;
  canvas.style.width = `${box / dpr}px`; canvas.style.height = `${box / dpr}px`;
  const c = canvas.getContext('2d');
  c.fillStyle = bg; c.fillRect(0, 0, box, box);
  const u = sizeDev / 5, o = (box - sizeDev) / 2;
  c.save(); c.translate(box / 2, box / 2); c.rotate((DIRS.indexOf(dir) * Math.PI) / 2); c.translate(-box / 2, -box / 2);
  c.fillStyle = color;
  c.fillRect(o, o, u, sizeDev);
  for (const r of [0, 2, 4]) c.fillRect(o, o + r * u, sizeDev, u);
  c.restore();
}

function answerPad(onAnswer) {
  return h('div.arrows', DIRS.map(d => h('button.key', { type: 'button', 'aria-label': d, onclick: () => onAnswer(d) }, ARROWS[d])));
}

const pickDir = prev => { let d; do { d = DIRS[Math.floor(Math.random() * 4)]; } while (d === prev); return d; };

/** Acuité lettre par lettre, E de Snellen orienté, à distance donnée ; une ou deux passes (œil droit, gauche). */
export async function acuity(def, ctx) {
  const pxPerMm = await needCalibration(ctx);
  const o = def.task;
  const dpr = devicePixelRatio || 1;
  const values = {}, flags = [];
  for (const eye of o.eyes) {
    await instruction(ctx, eye === 'OD' ? 'Œil droit' : eye === 'OG' ? 'Œil gauche' : 'Les deux yeux', [
      o.distanceMm === 400 ? 'Tenez l’appareil à 40 cm des yeux (longueur d’une feuille A4 plus la largeur d’une carte bancaire).' : `Posez l’appareil à ${o.distanceMm / 1000} m, à hauteur des yeux.`,
      eye === 'OD' ? 'Couvrez l’œil gauche avec la paume, sans appuyer.' : eye === 'OG' ? 'Couvrez l’œil droit avec la paume, sans appuyer.' : 'Gardez les deux yeux ouverts.',
      'Gardez vos lunettes ou lentilles habituelles.',
      o.voice ? 'Dites la direction des branches du E : « haut », « bas », « gauche » ou « droite ».' : 'Touchez la flèche qui indique la direction des branches du E. Si vous ne savez pas, devinez.'
    ]);
    const chart = new AcuityChart({ start: o.start ?? 1.0, end: -0.3 });
    const canvas = h('canvas.opto');
    const info = h('p.qcount');
    let prev = null, limit = false;
    while (!chart.done) {
      const mm = optotypeMm(chart.line, o.distanceMm);
      const dev = Math.round((mm * pxPerMm * dpr) / 5) * 5;
      const actual = Math.log10(dev / (pxPerMm * dpr) / optotypeMm(0, o.distanceMm));
      if (dev < 5 || Math.abs(actual - chart.line) > 0.05) { limit = true; break; }
      const dir = pickDir(prev); prev = dir;
      drawE(canvas, dev, dir);
      info.textContent = `Ligne ${chart.line.toFixed(1)} logMAR`;
      const ans = o.voice ? await voiceAnswer(ctx, canvas, info) : await new Promise((resolve, reject) => { aborted(ctx.signal).catch(reject); screen(ctx, info, h('div.optobox', canvas), answerPad(resolve)); });
      chart.respond(ans === dir);
    }
    if (limit) flags.push('limite_de_resolution_ecran');
    values[`logMAR${eye}`] = chart.logMAR;
    values[`decimal${eye}`] = 10 ** -chart.logMAR;
  }
  return { values, conditions: { distanceMm: o.distanceMm, pxPerMm }, flags, quality: 1 };
}

/** Réponse vocale (reconnaissance vocale du navigateur), avec réponse au toucher en secours. */
function voiceAnswer(ctx, canvas, info) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) throw new Error('La reconnaissance vocale n’est pas disponible sur ce navigateur : faites ce test avec quelqu’un qui touche les flèches pour vous, ou utilisez Safari sur iPhone ou iPad.');
  return new Promise((resolve, reject) => {
    let r = null, settled = false;
    const finish = d => {
      if (settled) return;
      settled = true;
      if (r) { r.onend = null; try { r.abort(); } catch { /* déjà arrêtée */ } }
      resolve(d);
    };
    aborted(ctx.signal).catch(e => { if (r) { r.onend = null; try { r.abort(); } catch { /* rien */ } } reject(e); });
    const heard = h('p.status', 'Parlez…');
    screen(ctx, info, h('div.optobox', canvas), heard, h('details', h('summary', 'Répondre au toucher'), answerPad(finish)));
    const map = t => /\bhaut\b|\bo\b|\beau\b/.test(t) ? 'haut' : /\bbas\b|\bba\b|\bpas\b/.test(t) ? 'bas' : /gauche|goche/.test(t) ? 'gauche' : /droit|troi/.test(t) ? 'droite' : null;
    r = new SR();
    r.lang = 'fr-FR'; r.interimResults = true; r.maxAlternatives = 3;
    r.onresult = e => {
      for (const res of e.results) for (const alt of res) {
        const d = map(alt.transcript.toLowerCase());
        if (d) { heard.textContent = d; finish(d); return; }
      }
    };
    r.onerror = () => { heard.textContent = 'Je n’ai pas compris : répétez, ou répondez au toucher.'; };
    r.onend = () => { if (!settled) setTimeout(() => { try { r.start(); } catch { /* déjà relancée */ } }, 200); };
    try { r.start(); } catch { heard.textContent = 'Micro indisponible : répondez au toucher.'; }
  });
}

/** Sensibilité au contraste (E de grande taille, contraste décroissant par paliers de 0,15 log). */
export async function contrast(def, ctx) {
  const pxPerMm = await needCalibration(ctx);
  await instruction(ctx, def.title, ['Luminosité de l’écran au maximum, pas de reflet.', 'Tenez l’appareil à 40 cm, les deux yeux ouverts, avec votre correction habituelle.', 'Le E devient de plus en plus pâle : indiquez sa direction, même en devinant.']);
  const dpr = devicePixelRatio || 1;
  const dev = Math.round((optotypeMm(1.3, 400) * pxPerMm * dpr) / 5) * 5;
  const steps = new ContrastSteps({ step: 0.15, max: 1.95 });
  const canvas = h('canvas.opto');
  let prev = null;
  while (!steps.done) {
    const C = steps.contrast, g = grayForLuminance(1 - C);
    const dir = pickDir(prev); prev = dir;
    drawE(canvas, dev, dir, `rgb(${g},${g},${g})`);
    const ans = await new Promise((resolve, reject) => { aborted(ctx.signal).catch(reject); screen(ctx, h('p.qcount', `Contraste ${(C * 100).toFixed(1)} %`), h('div.optobox', canvas), answerPad(resolve)); });
    steps.respond(ans === dir);
  }
  return { values: { logCS: Number.isFinite(steps.passed) ? steps.passed : 0 }, conditions: { pxPerMm }, flags: steps.passed >= 1.95 ? ['limite_de_l_ecran_atteinte'] : [], quality: 1 };
}

/** Vision des couleurs : anneau de Landolt en points colorés sur fond de points gris, le long des axes protan, deutan, tritan. */
const COPUNCTAL = { protan: [0.7465, 0.2535], deutan: [1.4, -0.4], tritan: [0.1748, 0.0] };
const WHITE = [0.3127, 0.329];

function plate(canvas, axis, dist, gap, size) {
  const dpr = devicePixelRatio || 1, W = size * dpr;
  canvas.width = W; canvas.height = W; canvas.style.width = `${size}px`; canvas.style.height = `${size}px`;
  const c = canvas.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, W);
  const [cx, cy] = COPUNCTAL[axis], dx = cx - WHITE[0], dy = cy - WHITE[1], n = Math.hypot(dx, dy);
  const fig = [WHITE[0] + (dx / n) * dist, WHITE[1] + (dy / n) * dist];
  const R = W * 0.3, r = W * 0.17, gapAng = (DIRS.indexOf(gap) * Math.PI) / 2;
  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * W, y = Math.random() * W, rad = W * (0.008 + Math.random() * 0.014);
    const ddx = x - W / 2, ddy = y - W / 2, d = Math.hypot(ddx, ddy);
    if (d > W * 0.48) continue;
    let ang = Math.atan2(ddy, ddx) - gapAng; ang = Math.atan2(Math.sin(ang), Math.cos(ang));
    const inRing = d < R && d > r && !(Math.abs(ang) < 0.35);
    const Y = 0.32 + (Math.random() - 0.5) * 0.18; // bruit de luminance : seule la couleur distingue l'anneau
    const [x0, y0] = inRing ? fig : WHITE;
    const [R8, G8, B8] = xyYToRgb(x0, y0, Y);
    c.fillStyle = `rgb(${R8},${G8},${B8})`;
    c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill();
  }
}

export async function color(def, ctx) {
  await instruction(ctx, def.title, ['Luminosité au maximum, mode nuit et filtres de couleur désactivés (Night Shift, True Tone si possible).', 'Un anneau coloré ouvert apparaît dans les points : indiquez de quel côté il est ouvert.', 'S’il est invisible, devinez.']);
  const values = {};
  const canvas = h('canvas.plate');
  const size = Math.min(340, innerWidth - 40);
  for (const axis of ['protan', 'deutan', 'tritan']) {
    const sc = new Staircase({ start: 0.08, step: 1.6, minStep: 1.25, down: 2, up: 1, min: 0.002, max: 0.12, reversals: 6, useLast: 4, log: true });
    let prev = null;
    while (!sc.done && sc.trials.length < 30) {
      const gap = pickDir(prev); prev = gap;
      plate(canvas, axis, sc.value, gap, size);
      const ans = await new Promise((resolve, reject) => { aborted(ctx.signal).catch(reject); screen(ctx, h('p.qcount', 'De quel côté l’anneau est-il ouvert ?'), h('div.optobox', canvas), answerPad(resolve)); });
      sc.respond(ans === gap);
    }
    values[axis] = sc.threshold * 1000;
  }
  return { values, flags: [], quality: 1 };
}

export const PASSAGES = [
  { title: 'Le marché', text: 'Chaque samedi matin, Paul descend au marché avec son panier en osier. Il commence toujours par le stand des fruits, où la vendeuse lui garde les meilleures pêches. Ensuite, il achète du pain encore chaud, un morceau de fromage et quelques fleurs pour la table. Sur le chemin du retour, il s’arrête au café pour lire le journal au soleil.' },
  { title: 'La promenade', text: 'Après le déjeuner, Claire aime marcher le long de la rivière. Le sentier passe sous de grands arbres, puis longe un petit pont de pierre. Elle y croise souvent un pêcheur patient et deux enfants qui lancent des cailloux dans l’eau. Quand le vent se lève, elle remonte la colline et rentre tranquillement chez elle avant la nuit.' },
  { title: 'Le voyage', text: 'Le train quitte la gare à sept heures précises. Par la fenêtre, Marc regarde défiler les champs, les villages et les clochers. Une dame lui propose un café et lui raconte son dernier séjour à la montagne. Trois heures plus tard, le train ralentit enfin, et Marc aperçoit la mer qui brille sous un ciel parfaitement bleu.' }
];
const words = t => t.toLowerCase().replace(/[’']/g, ' ').replace(/[.,;:!?]/g, ' ').split(/\s+/).filter(Boolean);

function wordErrors(ref, hyp) {
  const a = words(ref), b = words(hyp), d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** Lecture à voix haute d'un texte de taille physique fixe : vitesse (mots/min) et précision. */
export async function reading(def, ctx) {
  const cal = await getCalibration();
  const p = PASSAGES[(ctx.history?.length ?? 0) % PASSAGES.length];
  const n = words(p.text).length;
  await instruction(ctx, def.title, ['Tenez l’appareil à 40 cm, avec votre correction habituelle.', 'Touchez « Commencer » : le texte s’affiche. Lisez-le à voix haute, à votre rythme normal, puis touchez « Terminé ».']);
  const fontPx = cal ? 2.6 * cal.pxPerMm : 17; // hauteur de corps ≈ 2,6 mm si l'écran est calibré
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let transcript = '', rec = null;
  const start = waitButton('Commencer');
  screen(ctx, h('div.actions', start.el));
  await Promise.race([start.clicked, aborted(ctx.signal)]);
  if (SR) {
    rec = new SR(); rec.lang = 'fr-FR'; rec.continuous = true; rec.interimResults = false;
    rec.onresult = e => { transcript = [...e.results].map(r => r[0].transcript).join(' '); };
    try { rec.start(); } catch { rec = null; }
  }
  const end = waitButton('Terminé', 'primary.big');
  screen(ctx, h('article.passage.fixed', { style: { fontSize: `${fontPx}px` } }, h('p', p.text)), h('div.actions', end.el));
  const t0 = performance.now();
  await Promise.race([end.clicked, aborted(ctx.signal)]);
  const dur = (performance.now() - t0) / 1000;
  rec?.stop();
  await sleep(800);
  let errors = NaN, source = 'reconnaissance vocale';
  if (transcript) errors = wordErrors(p.text, transcript);
  if (!transcript) {
    source = 'déclaré';
    errors = await new Promise((resolve, reject) => {
      aborted(ctx.signal).catch(reject);
      screen(ctx, h('h2', 'Combien de mots avez-vous mal lus, sautés ou répétés ?'), h('div.choices', [['Aucun', 0], ['1 ou 2', 1.5], ['3 à 5', 4], ['Plus de 5', 7]].map(([l, v]) => h('button.choice', { type: 'button', onclick: () => resolve(v) }, l))));
    });
  }
  return {
    values: { wpm: (n / dur) * 60, accuracy: Math.max(0, (100 * (n - errors)) / n), duration: dur },
    conditions: { passage: p.title, fontPx: Math.round(fontPx), calibrated: !!cal, accuracySource: source }, flags: [], quality: 1
  };
}

/** Discrimination d'orientation : la ligne de droite penche-t-elle à gauche ou à droite ? Seuil en degrés. */
export async function orientation(def, ctx) {
  await instruction(ctx, def.title, ['Deux traits s’affichent brièvement : celui de gauche est vertical.', 'Indiquez si celui de droite penche vers la gauche ou vers la droite.', 'Répondez même si vous n’êtes pas sûr.']);
  const sc = new Staircase({ start: 8, step: 1.5, minStep: 1.2, down: 2, up: 1, min: 0.3, max: 20, reversals: 8, useLast: 6, log: true });
  const canvas = h('canvas.lines', { width: 600, height: 320 });
  while (!sc.done) {
    const sign = Math.random() < 0.5 ? -1 : 1;
    const c = canvas.getContext('2d');
    const draw = ang => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, 600, 320); c.strokeStyle = '#111'; c.lineWidth = 6; c.lineCap = 'round';
      for (const [x, a] of [[180, 0], [420, ang]]) { const r = (a * Math.PI) / 180; c.beginPath(); c.moveTo(x - 110 * Math.sin(r), 160 + 110 * Math.cos(r)); c.lineTo(x + 110 * Math.sin(r), 160 - 110 * Math.cos(r)); c.stroke(); }
    };
    let resolveAns;
    const ans = new Promise((resolve, reject) => { resolveAns = resolve; aborted(ctx.signal).catch(reject); });
    screen(ctx, h('p.qcount', 'La ligne de droite penche vers…'), h('div.optobox', canvas), h('div.grid2', h('button.key', { type: 'button', onclick: () => resolveAns(-1) }, '← gauche'), h('button.key', { type: 'button', onclick: () => resolveAns(1) }, 'droite →')));
    draw(sign * sc.value);
    await sleep(350, ctx.signal);
    c.fillStyle = '#fff'; c.fillRect(0, 0, 600, 320);
    sc.respond((await ans) === sign);
  }
  return { values: { threshold: sc.threshold }, flags: [], quality: 1 };
}
