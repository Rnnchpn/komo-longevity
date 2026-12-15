// Cognition · Temps de réaction à choix (protocole 1.0.0)
// Quatre cases ; une croix apparaît dans l'une d'elles ; touchez cette case le plus vite possible.
// Inspiré de la tâche à 4 choix de Deary-Liewald : 4 essais d'entraînement puis 24 essais mesurés
// (6 par case, ordre aléatoire), délai d'attente de 1 à 3 s. Médiane des réponses justes.

import { median, sd, round } from '../engine/stats.js';
import { liveStep, trialDots } from '../engine/ui.js';

export const PROTOCOL = {
  practice: 4,
  perBox: 6,
  boxes: 4,
  foreMinMs: 1000,
  foreMaxMs: 3000,
  anticipationMs: 150,
  missMs: 2000,
  minValid: 18,
};

// trials : [{ box, answer (case touchée ou null), rt (ms ou null), early (touché avant la croix) }]
export function analyzeChoice(trials, p = PROTOCOL) {
  const tooSoon = (t) => t.early || (Number.isFinite(t.rt) && t.rt < p.anticipationMs);
  const correct = trials.filter((t) => !tooSoon(t) && t.answer === t.box && Number.isFinite(t.rt) && t.rt <= p.missMs);
  const errors = trials.filter((t) => !tooSoon(t) && t.answer !== null && t.answer !== t.box).length;
  const anticipations = trials.filter(tooSoon).length;
  const misses = trials.filter((t) => !tooSoon(t) && (t.answer === null || (Number.isFinite(t.rt) && t.rt > p.missMs))).length;
  const rts = correct.map((t) => t.rt);
  const ok = correct.length >= p.minValid;
  return {
    result: {
      primary: {
        key: 'choice_rt', label: 'Temps de réaction à choix', value: round(median(rts)), unit: 'ms', digits: 0,
        explain: 'Temps pour repérer la bonne case et la toucher, en millièmes de seconde (valeur du milieu des réponses justes). Il est plus long que le temps de réaction simple car il faut choisir. Comparez-vous sur le même téléphone.',
      },
      secondary: [
        { key: 'errors', label: 'Erreurs de case', value: errors, unit: `/ ${trials.length}`, digits: 0, direction: 'lower-better', explain: 'Mauvaise case touchée. Aller vite au prix d’erreurs ne fait pas un meilleur score.' },
        { key: 'sd_choice', label: 'Variabilité', value: round(sd(rts)), unit: 'ms', digits: 0, direction: 'lower-better', explain: 'Écart type des réponses justes : la régularité de votre attention.' },
        { key: 'anticipations', label: 'Réponses trop tôt', value: anticipations, unit: '', digits: 0, direction: 'lower-better', explain: 'Touché avant la croix, ou moins de 0,15 s après : c’est de l’anticipation, pas une réaction.' },
        { key: 'misses', label: 'Réponses manquées', value: misses, unit: '', digits: 0, direction: 'lower-better', explain: 'Pas de réponse dans les 2 secondes.' },
      ],
      direction: 'lower-better',
    },
    quality: { valid: ok, flags: ok ? [] : [`Moins de ${p.minValid} réponses justes et valides : refaites le test au calme.`] },
  };
}

function shuffle(arr, random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function trial(ctx, boxes, box, foreMs, p) {
  return new Promise((resolve) => {
    let shownAt = null;
    let missTimer = null;
    const cleanup = () => boxes.forEach((b) => { b.onpointerdown = null; });
    const finish = (answer, at) => {
      clearTimeout(timer);
      clearTimeout(missTimer);
      cleanup();
      boxes[box].classList.remove('on');
      resolve({ box, answer, rt: shownAt !== null && at !== null ? at - shownAt : null, early: shownAt === null });
    };
    boxes.forEach((b, i) => {
      b.onpointerdown = (e) => {
        e.preventDefault();
        const at = performance.now();
        b.classList.add('press');
        setTimeout(() => b.classList.remove('press'), 120);
        if (shownAt === null) { finish(i, null); return; }
        finish(i, at);
      };
    });
    const timer = setTimeout(() => {
      boxes[box].classList.add('on');
      requestAnimationFrame((ts) => { shownAt = ts; });
      missTimer = setTimeout(() => finish(null, null), p.missMs + 200);
    }, foreMs);
  });
}

async function run(ctx, { random = Math.random } = {}) {
  const { h, stage } = ctx;
  const p = PROTOCOL;
  await liveStep(ctx, { art: 'choice', title: 'Touchez la case où apparaît la croix', text: 'Le plus vite possible, sans vous tromper de case. Gardez un doigt de chaque main près de l’écran. D’abord 4 essais d’entraînement.', ok: 'Commencer', say: 'Touchez la case où apparaît la croix.' });
  const counter = h('div', { class: 'rt-counter' });
  const boxes = Array.from({ length: p.boxes }, (_, i) => h('div', { class: 'choice-box', 'data-box': i, role: 'button', 'aria-label': `Case ${i + 1}` }));
  const grid = h('div', { class: 'choice-grid' }, boxes);
  const fore = () => p.foreMinMs + random() * (p.foreMaxMs - p.foreMinMs);
  stage.replaceChildren(counter, grid);
  for (let i = 0; i < p.practice; i += 1) {
    counter.textContent = `Entraînement ${i + 1} / ${p.practice}`;
    await trial(ctx, boxes, i % p.boxes, fore(), p);
  }
  await liveStep(ctx, { art: 'choice', title: 'Entraînement terminé', text: `Maintenant ${p.perBox * p.boxes} essais mesurés, environ une minute et demie.`, ok: 'Continuer' });
  const order = shuffle(Array.from({ length: p.perBox * p.boxes }, (_, i) => i % p.boxes), random);
  const dots = trialDots(h, order.length);
  const time = h('div', { class: 'choice-time', 'aria-live': 'polite' });
  stage.replaceChildren(counter, dots.el, grid, time);
  const trials = [];
  for (let i = 0; i < order.length; i += 1) {
    counter.textContent = `Essai ${i + 1} / ${order.length}`;
    const r = await trial(ctx, boxes, order[i], fore(), p);
    trials.push(r);
    const wrong = r.answer !== null && r.answer !== r.box;
    dots.mark(i, r.early ? 'early' : r.rt === null ? 'miss' : wrong ? 'err' : 'ok');
    time.className = `choice-time ${wrong || r.early ? 'bad' : ''}`;
    time.textContent = r.early ? 'Trop tôt' : r.rt === null ? '' : wrong ? 'Mauvaise case' : `${Math.round(r.rt)} ms`;
  }
  ctx.beep(880, 150);
  return { method: 'touch', raw: { trials: trials.map((t) => ({ ...t, rt: Number.isFinite(t.rt) ? round(t.rt, 1) : null })) }, ...analyzeChoice(trials) };
}

export default {
  id: 'cognition.choice-rt',
  domain: 'cognitive',
  title: 'Temps de réaction à choix',
  short: 'Une croix apparaît dans l’une des quatre cases : touchez-la au plus vite.',
  // 1.1.0 : le temps de chaque essai s'affiche aussitôt après (même mesure, résultats comparables).
  protocolVersion: '1.1.0',
  duration: '3 min',
  sensors: ['Écran tactile'],
  measures: ['Temps de réaction', 'Erreurs', 'Régularité'],
  why: 'Choisir vite et juste fait appel à l’attention et à la vitesse de traitement. Ce test complète le temps de réaction simple : l’écart entre les deux reflète le temps de décision.',
  evidence: {
    grade: 'B',
    why: 'Le temps de réaction à 4 choix est un test de laboratoire reconnu. Sur écran tactile, le geste diffère d’un clavier et la latence dépend de l’appareil : la version KŌMØ n’a pas été validée.',
  },
  safety: null,
  guide: [
    { art: 'quiet', title: 'Au calme, 3 minutes', text: 'Assis, téléphone posé sur une table ou tenu à deux mains. Coupez les notifications.' },
    { art: 'choice', title: 'Quatre cases', text: 'Une croix apparaît dans l’une d’elles. Touchez cette case le plus vite possible, sans vous tromper.' },
  ],
  methods: null,
  limits: [
    'La latence de l’écran et du toucher s’ajoute au résultat : comparez-vous sur le même appareil.',
    'La fatigue, l’heure de la journée et l’entraînement au test influencent le résultat.',
  ],
  references: [
    { label: 'Deary, Liewald & Nissan (2011). A free, easy-to-use, computer-based simple and four-choice reaction time programme: the Deary-Liewald reaction time task. Behavior Research Methods, 43, 258–268.', url: 'https://pubmed.ncbi.nlm.nih.gov/21287123/' },
  ],
  run,
};
