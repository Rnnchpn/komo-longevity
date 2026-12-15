// Tâches cognitives sur écran tactile. Temps mesurés à l'événement pointerdown, depuis l'image où le stimulus s'affiche.
// La latence de l'écran varie selon l'appareil : on ne compare une personne qu'à elle-même, sur le même appareil.
import { h, sleep, frame } from '../ui/dom.js';
import { screen, aborted, waitButton, instruction } from '../ui/kit.js';
import { median, mean, std } from '../signal/dsp.js';

const rand = (a, b) => a + Math.random() * (b - a);
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** Affiche un élément et renvoie l'horodatage de l'image où il apparaît. */
async function show(fn) { fn(); await frame(); return performance.now(); }

/** Attend un appui (pointerdown) sur el, ou un délai. Renvoie { t, target } ou null. */
function nextTap(el, timeout, signal) {
  return new Promise((resolve, reject) => {
    let to;
    const handler = e => { e.preventDefault(); clearTimeout(to); el.removeEventListener('pointerdown', handler); resolve({ t: e.timeStamp, target: e.target, x: e.clientX, y: e.clientY }); };
    el.addEventListener('pointerdown', handler);
    if (timeout) to = setTimeout(() => { el.removeEventListener('pointerdown', handler); resolve(null); }, timeout);
    signal?.addEventListener('abort', () => { clearTimeout(to); el.removeEventListener('pointerdown', handler); reject(new DOMException('Arrêté', 'AbortError')); }, { once: true });
  });
}

/* ---------- Temps de réaction : simple, à choix, go/no-go, vigilance (PVT) ---------- */

export async function reaction(def, ctx) {
  const o = def.task;
  await instruction(ctx, def.title, o.instructions);
  const pad = h('div.rtpad', { 'aria-label': 'Zone de réponse' });
  const info = h('p.status', '');
  screen(ctx, info, pad);
  const res = { rts: [], falseStarts: 0, omissions: 0, commissions: 0, errors: 0, trials: 0 };
  const t0 = performance.now();
  const done = () => (o.duration ? performance.now() - t0 >= o.duration * 1000 : res.trials >= o.trials);
  let k = 0;
  while (!done()) {
    const practice = k < (o.practice ?? 0);
    info.textContent = practice ? 'Essai d’entraînement' : o.duration ? '' : `${res.trials + 1} / ${o.trials}`;
    pad.className = 'rtpad'; pad.replaceChildren();
    // Période d'attente : un appui ici est un faux départ.
    const wait = rand(o.isi[0], o.isi[1]) * 1000;
    const early = await nextTap(pad, wait, ctx.signal);
    if (early) { if (!practice) res.falseStarts++; pad.replaceChildren(h('span.msg', 'Trop tôt')); await sleep(700, ctx.signal); k++; continue; }
    let kind = 'go', cells = null, target = -1;
    const onset = await show(() => {
      if (o.mode === 'choice') {
        target = Math.floor(Math.random() * 4);
        cells = [0, 1, 2, 3].map(i => h(`button.cell${i === target ? '.lit' : ''}`, { type: 'button', 'data-i': i }));
        pad.replaceChildren(h('div.grid4', cells));
      } else if (o.mode === 'gonogo') {
        kind = Math.random() < 0.75 ? 'go' : 'nogo';
        pad.replaceChildren(h(`i.stim.${kind}`));
      } else if (o.mode === 'pvt') {
        pad.classList.add('pvt'); pad.replaceChildren(h('span.counter', '0'));
      } else pad.classList.add('lit');
    });
    let counterRaf = 0;
    if (o.mode === 'pvt') { const c = pad.querySelector('.counter'); const tick = () => { c.textContent = Math.round(performance.now() - onset); counterRaf = requestAnimationFrame(tick); }; tick(); }
    const tap = await nextTap(pad, o.mode === 'gonogo' ? 800 : o.mode === 'pvt' ? 10000 : 3000, ctx.signal);
    cancelAnimationFrame(counterRaf);
    res.trials += practice ? 0 : 1;
    if (!practice) {
      if (o.mode === 'gonogo') {
        if (kind === 'nogo') { if (tap) res.commissions++; res.nogo = (res.nogo ?? 0) + 1; }
        else { res.go = (res.go ?? 0) + 1; if (tap) res.rts.push(tap.t - onset); else res.omissions++; }
      } else if (!tap) res.omissions++;
      else {
        const rt = tap.t - onset;
        const correct = o.mode !== 'choice' || Number(tap.target.closest?.('[data-i]')?.dataset.i) === target;
        if (rt < 100) res.falseStarts++;
        else if (correct) res.rts.push(rt);
        else res.errors++;
      }
    }
    pad.className = 'rtpad';
    if (o.feedback !== false && tap && o.mode !== 'gonogo') pad.replaceChildren(h('span.msg', `${Math.round(tap.t - onset)} ms`));
    else pad.replaceChildren();
    await sleep(o.mode === 'pvt' ? 300 : 500, ctx.signal);
    k++;
  }
  return o.score(res);
}

/* ---------- Stroop couleurs ---------- */

const COLORS = [['rouge', '#D0302F'], ['vert', '#1F8A3B'], ['bleu', '#2453D6'], ['jaune', '#E0B000']];

export async function stroop(def, ctx) {
  await instruction(ctx, def.title, [
    'Un mot de couleur s’affiche, écrit dans une encre de couleur.',
    'Touchez la couleur de l’ENCRE, pas le mot lu.',
    'Allez aussi vite que possible sans vous tromper.'
  ]);
  const trials = shuffle([...Array(24)].map((_, i) => ({ cong: true, ink: i % 4, word: i % 4 })).concat([...Array(24)].map((_, i) => { const ink = i % 4; return { cong: false, ink, word: (ink + 1 + (i % 3)) % 4 }; })));
  const word = h('div.stroopword');
  const buttons = COLORS.map(([name], i) => h('button.btn.choice', { type: 'button', 'data-i': i }, name));
  const pad = h('div.stroop', word, h('div.grid2', buttons));
  screen(ctx, pad);
  const out = { cong: [], inc: [], errors: 0 };
  for (const [n, tr] of trials.entries()) {
    word.textContent = '';
    await sleep(rand(400, 700), ctx.signal);
    const onset = await show(() => { word.textContent = COLORS[tr.word][0].toUpperCase(); word.style.color = COLORS[tr.ink][1]; });
    const tap = await nextTap(pad.querySelector('.grid2'), 4000, ctx.signal);
    if (!tap) { out.errors++; continue; }
    const i = Number(tap.target.closest('[data-i]')?.dataset.i);
    if (i !== tr.ink) { out.errors++; continue; }
    (tr.cong ? out.cong : out.inc).push(tap.t - onset);
    if (n === 3) { /* les 4 premiers essais servent de mise en route mais sont comptés */ }
  }
  const mc = median(out.cong), mi = median(out.inc);
  return { values: { congruent: mc, incongruent: mi, interference: mi - mc, accuracy: (100 * (48 - out.errors)) / 48 }, flags: out.errors > 12 ? ['beaucoup_d_erreurs'] : [], quality: 1 };
}

/* ---------- Empans : chiffres (endroit, envers) et blocs de Corsi ---------- */

export async function digitSpan(def, ctx) {
  const results = {};
  for (const dir of ['forward', 'backward']) {
    await instruction(ctx, dir === 'forward' ? 'Chiffres à l’endroit' : 'Chiffres à l’envers', [
      'Des chiffres apparaissent un par un.',
      dir === 'forward' ? 'Retapez-les dans le même ordre.' : 'Retapez-les dans l’ordre INVERSE (du dernier au premier).'
    ]);
    let len = dir === 'forward' ? 3 : 2, span = 0;
    while (len <= 10) {
      let ok = 0;
      for (let trial = 0; trial < 2; trial++) {
        const seq = []; while (seq.length < len) { const d = Math.floor(Math.random() * 10); if (d !== seq[seq.length - 1]) seq.push(d); }
        const big = h('div.bigdigit', '');
        screen(ctx, h('p.qcount', `${len} chiffres`), big);
        await sleep(600, ctx.signal);
        for (const d of seq) { big.textContent = d; await sleep(800, ctx.signal); big.textContent = ''; await sleep(250, ctx.signal); }
        const answer = await keypad(ctx, len);
        const expect = dir === 'forward' ? seq : [...seq].reverse();
        if (answer.join('') === expect.join('')) ok++;
      }
      if (ok === 0) break;
      span = len; len++;
    }
    results[dir] = span;
  }
  return { values: { forward: results.forward, backward: results.backward }, flags: [], quality: 1 };
}

function keypad(ctx, len) {
  return new Promise((resolve, reject) => {
    aborted(ctx.signal).catch(reject);
    const shown = h('div.entered', '');
    const typed = [];
    const upd = () => { shown.textContent = typed.join(' ') || ' '; };
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'Effacer', 0, 'Valider'].map(k => h('button.key', { type: 'button', onclick: () => {
      if (k === 'Effacer') typed.pop();
      else if (k === 'Valider') { if (typed.length) resolve(typed); return; }
      else if (typed.length < len + 2) typed.push(k);
      upd();
    } }, String(k)));
    screen(ctx, h('p.qcount', 'Votre réponse'), shown, h('div.keypad', keys));
  });
}

const CORSI = [[0.15, 0.2], [0.55, 0.1], [0.85, 0.28], [0.3, 0.45], [0.7, 0.5], [0.1, 0.72], [0.45, 0.75], [0.8, 0.8], [0.5, 0.35]];

export async function corsi(def, ctx) {
  await instruction(ctx, def.title, ['Des carrés s’allument un par un.', 'Touchez-les ensuite dans le même ordre.']);
  let len = 2, span = 0;
  while (len <= 9) {
    let ok = 0;
    for (let trial = 0; trial < 2; trial++) {
      const seq = shuffle([...CORSI.keys()]).slice(0, len);
      const blocks = CORSI.map(([x, y], i) => h('button.block', { type: 'button', 'data-i': i, style: { left: `${x * 85}%`, top: `${y * 85}%` } }));
      const board = h('div.corsi', blocks);
      screen(ctx, h('p.qcount', `${len} carrés`), board);
      await sleep(700, ctx.signal);
      for (const i of seq) { blocks[i].classList.add('lit'); await sleep(700, ctx.signal); blocks[i].classList.remove('lit'); await sleep(250, ctx.signal); }
      const answer = [];
      board.classList.add('active');
      while (answer.length < len) {
        const tap = await nextTap(board, 15000, ctx.signal);
        if (!tap) break;
        const i = tap.target.closest('[data-i]')?.dataset.i;
        if (i === undefined) continue;
        answer.push(Number(i)); blocks[i].classList.add('tap'); setTimeout(() => blocks[i].classList.remove('tap'), 200);
      }
      if (answer.join() === seq.join()) ok++;
      await sleep(400, ctx.signal);
    }
    if (!ok) break;
    span = len; len++;
  }
  return { values: { span }, flags: [], quality: 1 };
}

/* ---------- Liste de mots : apprentissage, reconnaissance immédiate et différée ---------- */

export const WORD_LISTS = [
  { targets: ['tambour', 'cerise', 'fenêtre', 'montagne', 'bougie', 'lapin', 'citron', 'échelle', 'valise', 'nuage'],
    near: ['trompette', 'fraise', 'porte', 'colline', 'lampe', 'souris', 'orange', 'escalier', 'panier', 'orage'],
    late: ['violon', 'prune', 'balcon', 'rivière', 'miroir', 'renard', 'poire', 'chaise', 'sac', 'neige'] },
  { targets: ['guitare', 'pomme', 'jardin', 'bateau', 'horloge', 'cheval', 'tomate', 'marteau', 'lune', 'chapeau'],
    near: ['piano', 'pêche', 'forêt', 'avion', 'réveil', 'mouton', 'carotte', 'pince', 'soleil', 'bonnet'],
    late: ['flûte', 'abricot', 'prairie', 'voilier', 'montre', 'chèvre', 'poivron', 'scie', 'étoile', 'casquette'] },
  { targets: ['crayon', 'banane', 'église', 'rocher', 'couteau', 'tigre', 'oignon', 'ciseaux', 'plage', 'ceinture'],
    near: ['stylo', 'ananas', 'château', 'caillou', 'fourchette', 'lion', 'ail', 'aiguille', 'île', 'cravate'],
    late: ['pinceau', 'mangue', 'moulin', 'falaise', 'cuillère', 'ours', 'poireau', 'clou', 'dune', 'écharpe'] }
];

export async function wordsLearn(def, ctx) {
  const listIndex = (ctx.history?.length ?? 0) % WORD_LISTS.length;
  const list = WORD_LISTS[listIndex];
  await instruction(ctx, def.title, ['Dix mots vont s’afficher, un par un.', 'Retenez-en le plus possible : vous devrez les reconnaître maintenant, puis plus tard.']);
  const big = h('div.bigword', '');
  for (let rep = 0; rep < 2; rep++) {
    screen(ctx, h('p.qcount', rep ? 'Deuxième lecture' : 'Première lecture'), big);
    await sleep(800, ctx.signal);
    for (const w of shuffle(list.targets)) { big.textContent = w; await sleep(1500, ctx.signal); big.textContent = ''; await sleep(250, ctx.signal); }
  }
  const r = await recognition(ctx, list.targets, list.near);
  return { values: r, conditions: { list: listIndex }, flags: [], quality: 1 };
}

export async function wordsDelayed(def, ctx) {
  const learn = ctx.lastOf?.('co.words');
  if (!learn) throw new Error('Faites d’abord la liste de mots (rappel immédiat).');
  const minutes = (Date.now() - new Date(learn.endedAt).getTime()) / 60000;
  if (minutes > 24 * 60) throw new Error('La liste de mots date de plus de 24 heures : refaites d’abord le rappel immédiat.');
  const list = WORD_LISTS[learn.conditions?.list ?? 0];
  await instruction(ctx, def.title, [`Il y a ${Math.round(minutes)} minutes, vous avez appris une liste de dix mots.`, 'Touchez les mots qui en faisaient partie.']);
  const r = await recognition(ctx, list.targets, list.late);
  return { values: { ...r, delay: minutes }, conditions: { list: learn.conditions?.list ?? 0, delayMin: Math.round(minutes) }, flags: minutes < 8 ? ['delai_court'] : [], quality: 1 };
}

function recognition(ctx, targets, distractors) {
  return new Promise((resolve, reject) => {
    aborted(ctx.signal).catch(reject);
    const chosen = new Set();
    const words = shuffle([...targets, ...distractors]);
    const grid = h('div.wordgrid', words.map(w => {
      const b = h('button.choice', { type: 'button', 'aria-pressed': 'false', onclick: () => { chosen.has(w) ? chosen.delete(w) : chosen.add(w); b.classList.toggle('on'); b.setAttribute('aria-pressed', String(chosen.has(w))); } }, w);
      return b;
    }));
    const ok = h('button.btn.primary', { type: 'button', onclick: () => {
      const hits = targets.filter(w => chosen.has(w)).length, fa = distractors.filter(w => chosen.has(w)).length;
      resolve({ hits, falseAlarms: fa, score: hits - fa });
    } }, 'Valider');
    screen(ctx, h('h2', 'Quels mots faisaient partie de la liste ?'), grid, h('div.actions', ok));
  });
}

/* ---------- Codage symboles-chiffres (90 s) ---------- */

const SYMBOLS = ['△', '○', '□', '◇', '☆', '✕', '＋', '◠', '∞'];

export async function coding(def, ctx) {
  await instruction(ctx, def.title, ['En haut, chaque symbole a son chiffre.', 'Quand un symbole apparaît au centre, touchez son chiffre.', 'Vous avez 90 secondes : allez vite, sans erreurs.']);
  const keyMap = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const legend = h('div.codekey', SYMBOLS.map((s, i) => h('div', h('b', s), h('span', keyMap[i]))));
  const sym = h('div.bigdigit', '');
  const pad = h('div.keypad.nine', [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => h('button.key', { type: 'button', 'data-k': k }, String(k))));
  const timer = h('p.status', '90');
  screen(ctx, legend, timer, sym, pad);
  let correct = 0, errors = 0, prev = -1;
  const t0 = performance.now();
  while (performance.now() - t0 < 90000) {
    let i; do { i = Math.floor(Math.random() * 9); } while (i === prev); prev = i;
    sym.textContent = SYMBOLS[i];
    timer.textContent = `${Math.ceil(90 - (performance.now() - t0) / 1000)} s`;
    const tap = await nextTap(pad, 90000 - (performance.now() - t0), ctx.signal);
    if (!tap) break;
    const k = Number(tap.target.closest('[data-k]')?.dataset.k);
    if (!k) continue;
    if (k === keyMap[i]) correct++; else errors++;
  }
  return { values: { correct, errors }, flags: [], quality: 1 };
}

/* ---------- Parcours A et B (adaptation tactile du Trail Making Test) ---------- */

function layout(n, minDist = 0.16) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const pts = [];
    let tries = 0;
    while (pts.length < n && tries < 4000) {
      tries++;
      const p = [rand(0.06, 0.94), rand(0.05, 0.95)];
      if (pts.every(q => Math.hypot((p[0] - q[0]) * 1, (p[1] - q[1]) * 1.4) > minDist)) pts.push(p);
    }
    if (pts.length === n) return pts;
  }
  return [...Array(n)].map((_, i) => [((i % 5) + 0.5) / 5, (Math.floor(i / 5) + 0.5) / Math.ceil(n / 5)]);
}

export async function trails(def, ctx) {
  const out = {};
  for (const part of ['A', 'B']) {
    const labels = part === 'A' ? [...Array(20)].map((_, i) => String(i + 1)) : [...Array(20)].map((_, i) => (i % 2 ? 'ABCDEFGHIJ'[(i - 1) / 2] : String(i / 2 + 1)));
    await instruction(ctx, `Parcours ${part}`, part === 'A'
      ? ['Touchez les ronds dans l’ordre : 1, 2, 3… jusqu’à 20.', 'Allez aussi vite que possible.']
      : ['Alternez chiffres et lettres : 1, A, 2, B, 3, C… jusqu’à J.', 'Allez aussi vite que possible.']);
    const pts = layout(20);
    const svg = h('svg', { svg: true, class: 'trailsvg', viewBox: '0 0 100 140', preserveAspectRatio: 'none' });
    const nodes = labels.map((l, i) => h('button.node', { type: 'button', 'data-i': i, style: { left: `${pts[i][0] * 100}%`, top: `${pts[i][1] * 100}%` } }, l));
    const board = h('div.trails', svg, nodes);
    screen(ctx, h('p.status', `Parcours ${part}`), board);
    let next = 0, errors = 0, t0 = null;
    while (next < labels.length) {
      const tap = await nextTap(board, 0, ctx.signal);
      const i = Number(tap.target.closest('[data-i]')?.dataset.i);
      if (Number.isNaN(i)) continue;
      if (i === next) {
        if (next === 0) t0 = tap.t;
        nodes[i].classList.add('done');
        if (next > 0) {
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          const [a, b] = [pts[next - 1], pts[next]];
          line.setAttribute('x1', a[0] * 100); line.setAttribute('y1', a[1] * 140); line.setAttribute('x2', b[0] * 100); line.setAttribute('y2', b[1] * 140);
          svg.append(line);
        }
        next++;
        if (next === labels.length) out[part] = { time: (tap.t - t0) / 1000, errors };
      } else if (!nodes[i].classList.contains('done')) {
        errors++; nodes[i].classList.add('wrong'); setTimeout(() => nodes[i].classList.remove('wrong'), 300);
      }
    }
  }
  return { values: { timeA: out.A.time, timeB: out.B.time, errorsA: out.A.errors, errorsB: out.B.errors, ratioBA: out.B.time / out.A.time, diffBA: out.B.time - out.A.time }, flags: [], quality: 1 };
}

/* ---------- Poursuite au doigt (coordination visuomotrice) ---------- */

export async function tracking(def, ctx) {
  await instruction(ctx, def.title, ['Posez un doigt sur le point et suivez-le pendant 30 secondes sans lever le doigt.', 'Le point accélère un peu.']);
  const dot = h('i.trackdot');
  const area = h('div.trackarea', dot);
  screen(ctx, h('p.status', 'Posez le doigt sur le point pour démarrer'), area);
  const r = area.getBoundingClientRect();
  const path = t => [0.5 + 0.33 * Math.sin(0.9 * t) + 0.1 * Math.sin(2.3 * t + 1), 0.5 + 0.33 * Math.sin(0.7 * t + 2) + 0.1 * Math.sin(1.9 * t)];
  let finger = null;
  area.addEventListener('pointerdown', e => { finger = [e.clientX, e.clientY]; area.setPointerCapture?.(e.pointerId); });
  area.addEventListener('pointermove', e => { if (finger) finger = [e.clientX, e.clientY]; });
  area.addEventListener('pointerup', () => { finger = null; });
  area.style.touchAction = 'none';
  // Départ quand le doigt touche le point.
  const p0 = path(0);
  dot.style.left = `${p0[0] * 100}%`; dot.style.top = `${p0[1] * 100}%`;
  while (!finger) await sleep(50, ctx.signal);
  const errs = [], t0 = performance.now();
  let on = 0, n = 0, lifted = 0;
  while (performance.now() - t0 < 30000) {
    const t = (performance.now() - t0) / 1000, speed = 1 + t / 30;
    const [x, y] = path(t * speed);
    dot.style.left = `${x * 100}%`; dot.style.top = `${y * 100}%`;
    await frame();
    n++;
    if (!finger) { lifted++; continue; }
    const d = Math.hypot(finger[0] - (r.left + x * r.width), finger[1] - (r.top + y * r.height));
    errs.push(d);
    if (d < 0.06 * r.width) on++;
  }
  const pxPerMm = ctx.calibration?.pxPerMm;
  const meanPx = mean(errs);
  return {
    values: { error: (100 * meanPx) / r.width, errorMm: pxPerMm ? meanPx / pxPerMm : NaN, onTarget: (100 * on) / n, lifted: (100 * lifted) / n },
    flags: lifted / n > 0.2 ? ['doigt_souvent_leve'] : [], quality: 1
  };
}

export const stats = { median, mean, std };
