// Cognition · Mémoire spatiale immédiate (protocole 1.0.0)
// Inspiré du test des blocs de Corsi : des carrés s'allument un par un (1 par seconde) ;
// on les touche ensuite dans le même ordre. Deux séquences par longueur, à partir de 2 ;
// on continue tant qu'au moins une séquence sur deux est juste. Empan = plus longue séquence réussie ;
// score total = empan × nombre de séquences justes (Kessels et al., 2000).
// La disposition des 9 carrés est propre à KŌMØ et fixe d'une fois sur l'autre.

import { liveStep } from '../engine/ui.js';

// Positions des 9 carrés (fractions d'un plateau carré), choisies pour éviter les alignements simples.
export const LAYOUT = [
  [0.08, 0.10], [0.58, 0.04], [0.80, 0.30], [0.36, 0.26], [0.12, 0.50],
  [0.54, 0.52], [0.30, 0.76], [0.78, 0.70], [0.04, 0.84],
];

export const PROTOCOL = { start: 2, max: 9, perLength: 2, onMs: 700, offMs: 300 };

// Génère une séquence de longueur n sans répétition ni carré voisin immédiat identique.
export function makeSequence(n, random = Math.random) {
  const pool = LAYOUT.map((_, i) => i);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

// Procédure : renvoie la prochaine longueur, ou null si le test est fini.
export function createSpanTest(p = PROTOCOL) {
  const trials = [];
  let length = p.start;
  let k = 0;
  let done = false;
  return {
    get done() { return done; },
    get length() { return length; },
    answer(correct) {
      trials.push({ length, correct });
      k += 1;
      if (k < p.perLength) return;
      const atLength = trials.filter((t) => t.length === length);
      k = 0;
      if (!atLength.some((t) => t.correct) || length >= p.max) { done = true; return; }
      length += 1;
    },
    result() { return { trials }; },
  };
}

export function analyzeSpan(trials) {
  const okLengths = trials.filter((t) => t.correct).map((t) => t.length);
  const span = okLengths.length ? Math.max(...okLengths) : 0;
  const correct = okLengths.length;
  const flags = trials.length ? [] : ['Aucune séquence enregistrée.'];
  return {
    result: {
      primary: {
        key: 'span', label: 'Empan de mémoire spatiale', value: span, unit: 'carrés', digits: 0,
        explain: 'La plus longue suite de carrés que vous avez retenue et reproduite dans l’ordre. Plus elle est longue, plus votre mémoire de travail visuo-spatiale est efficace.',
      },
      secondary: [
        { key: 'total', label: 'Score total', value: span * correct, unit: '', digits: 0, direction: 'higher-better', explain: 'Empan multiplié par le nombre de séquences justes : plus fin que l’empan seul.' },
        { key: 'correct', label: 'Séquences justes', value: correct, unit: `/ ${trials.length}`, digits: 0, direction: 'higher-better', explain: 'Deux séquences par longueur ; le test s’arrête quand les deux sont manquées.' },
      ],
      direction: 'higher-better',
    },
    quality: { valid: flags.length === 0, flags },
  };
}

function board(ctx) {
  const { h } = ctx;
  const blocks = LAYOUT.map(([x, y], i) => h('button', { class: 'block', type: 'button', 'data-i': i, style: { left: `${5 + x * 88}%`, top: `${5 + y * 88}%` }, 'aria-label': `Carré ${i + 1}` }));
  const el = h('div', { class: 'board' }, blocks);
  return { el, blocks };
}

async function present(ctx, b, seq, p) {
  b.el.classList.add('watch');
  await ctx.wait(600);
  for (const i of seq) {
    b.blocks[i].classList.add('lit');
    ctx.beep(520 + i * 40, 90);
    await ctx.wait(p.onMs);
    b.blocks[i].classList.remove('lit');
    await ctx.wait(p.offMs);
  }
  b.el.classList.remove('watch');
}

function collect(ctx, b, n) {
  return new Promise((resolve) => {
    const taps = [];
    const on = (e) => {
      const i = Number(e.currentTarget.dataset.i);
      e.currentTarget.classList.add('tap');
      const el = e.currentTarget;
      setTimeout(() => el.classList.remove('tap'), 220);
      ctx.vibrate(8);
      taps.push(i);
      if (taps.length === n) {
        b.blocks.forEach((x) => { x.onclick = null; });
        setTimeout(() => resolve(taps), 250);
      }
    };
    b.blocks.forEach((x) => { x.onclick = on; });
  });
}

async function oneTrial(ctx, b, hint, seq, p) {
  hint.textContent = 'Regardez…';
  await present(ctx, b, seq, p);
  hint.textContent = 'À vous : touchez les carrés dans le même ordre';
  const taps = await collect(ctx, b, seq.length);
  const correct = taps.every((v, i) => v === seq[i]);
  b.el.classList.remove('good', 'miss');
  void b.el.offsetWidth;
  b.el.classList.add(correct ? 'good' : 'miss');
  await ctx.wait(700);
  return { seq, taps, correct };
}

async function run(ctx, { random = Math.random } = {}) {
  const { h, stage } = ctx;
  await liveStep(ctx, { art: 'grid', title: 'Retenez l’ordre des carrés', text: 'Des carrés vont s’allumer un par un. Ensuite, touchez-les dans le même ordre. Un essai pour commencer.', ok: 'Commencer', say: 'Retenez l’ordre des carrés qui s’allument.' });
  const b = board(ctx);
  const hint = h('p', { class: 'status-hint center' });
  const counter = h('div', { class: 'rt-counter' }, 'Essai d’entraînement');
  stage.replaceChildren(counter, b.el, hint);
  await oneTrial(ctx, b, hint, makeSequence(2, random), PROTOCOL);
  await liveStep(ctx, { art: 'grid', title: 'C’est parti', text: 'Les suites vont s’allonger d’un carré à chaque palier. Le test s’arrête quand deux suites de même longueur sont manquées.', ok: 'Continuer' });
  stage.replaceChildren(counter, b.el, hint);
  const t = createSpanTest();
  const log = [];
  while (!t.done) {
    counter.textContent = `Suite de ${t.length} carrés`;
    const r = await oneTrial(ctx, b, hint, makeSequence(t.length, random), PROTOCOL);
    log.push({ length: r.seq.length, ...r });
    t.answer(r.correct);
  }
  ctx.beep(880, 150);
  return { method: 'touch', raw: { trials: log }, ...analyzeSpan(t.result().trials) };
}

export default {
  id: 'cognition.spatial-span',
  domain: 'cognitive',
  title: 'Mémoire spatiale',
  short: 'Des carrés s’allument : touchez-les ensuite dans le même ordre.',
  protocolVersion: '1.0.0',
  duration: '4 min',
  sensors: ['Écran tactile'],
  measures: ['Empan de mémoire spatiale', 'Score total'],
  why: 'Retenir une suite de positions pendant quelques secondes fait appel à la mémoire de travail, utile au quotidien pour s’orienter ou suivre une consigne. Elle se suit bien dans le temps, dans les mêmes conditions.',
  evidence: {
    grade: 'B',
    why: 'Le test des blocs de Corsi est un test de neuropsychologie reconnu, avec une procédure standardisée. Ici, la version tactile et la disposition des carrés sont propres à KŌMØ : les normes publiées ne s’appliquent pas directement.',
  },
  safety: null,
  guide: [
    { art: 'quiet', title: 'Au calme, 4 minutes', text: 'Sans distraction ni notification. Tenez le téléphone devant vous.' },
    { art: 'grid', title: 'Regardez, puis reproduisez', text: 'Les carrés s’allument un par un. Quand c’est à vous, touchez-les dans le même ordre.' },
  ],
  methods: null,
  limits: [
    'La version tactile et la disposition des carrés diffèrent du test original : comparez-vous à vos propres résultats.',
    'Un effet d’apprentissage existe : les premières répétitions peuvent progresser sans changement réel.',
    'La fatigue et l’attention du moment influencent le résultat.',
  ],
  references: [
    { label: 'Kessels R.P.C. et al. (2000). The Corsi Block-Tapping Task: standardization and normative data. Applied Neuropsychology, 7(4), 252–258.', url: 'https://researchinformation.umcutrecht.nl/en/publications/the-corsi-block-tapping-task-standardization-and-normative-data/' },
  ],
  run,
};
