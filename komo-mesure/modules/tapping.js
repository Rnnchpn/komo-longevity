// Neuromoteur · Tapping alterné (protocole 1.0.0)
// Toucher alternativement deux cibles avec l'index, le plus vite et le plus régulièrement possible,
// 10 secondes par main : main droite puis main gauche.

import { cv, mean, round } from '../engine/stats.js';
import { liveStep } from '../engine/ui.js';

export const PROTOCOL = { durationMs: 10000, hands: ['right', 'left'], minTaps: 10 };

// taps : [{ t (ms depuis le début), target: 'a' | 'b' | null }]
export function analyzeHand(taps, durationMs = PROTOCOL.durationMs) {
  const inTime = taps.filter((x) => x.t >= 0 && x.t <= durationMs);
  const onTarget = inTime.filter((x) => x.target === 'a' || x.target === 'b');
  let alternationErrors = 0;
  for (let i = 1; i < onTarget.length; i += 1) {
    if (onTarget[i].target === onTarget[i - 1].target) alternationErrors += 1;
  }
  const intervals = [];
  for (let i = 1; i < inTime.length; i += 1) intervals.push(inTime[i].t - inTime[i - 1].t);
  return {
    taps: inTime.length,
    rate: inTime.length / (durationMs / 1000),
    accuracy: inTime.length ? (onTarget.length / inTime.length) * 100 : NaN,
    alternationErrors,
    meanInterval: mean(intervals),
    intervalCv: cv(intervals),
  };
}

export function analyzeTapping(byHand, p = PROTOCOL) {
  const right = analyzeHand(byHand.right || [], p.durationMs);
  const left = analyzeHand(byHand.left || [], p.durationMs);
  const total = right.taps + left.taps;
  const asym = (right.taps + left.taps) ? (Math.abs(right.taps - left.taps) / Math.max(right.taps, left.taps)) * 100 : NaN;
  const valid = right.taps >= p.minTaps && left.taps >= p.minTaps;
  return {
    result: {
      primary: { key: 'taps_total', label: 'Touches en 2 × 10 s', value: total, unit: 'touches', digits: 0, explain: 'Nombre total de touches, main droite et main gauche. Plus il est élevé, plus vos gestes fins sont rapides. Ne comparez que des mesures faites sur le même téléphone.' },
      secondary: [
        { key: 'taps_right', label: 'Main droite', value: right.taps, unit: 'touches', digits: 0, direction: 'higher-better', explain: 'Touches en 10 secondes.' },
        { key: 'taps_left', label: 'Main gauche', value: left.taps, unit: 'touches', digits: 0, direction: 'higher-better', explain: 'Touches en 10 secondes.' },
        { key: 'asymmetry', label: 'Écart entre les mains', value: round(asym, 0), unit: '%', digits: 0, direction: 'lower-better', explain: 'Un petit écart en faveur de la main dominante est habituel.' },
        { key: 'regularity_right', label: 'Irrégularité du rythme, droite', value: round(right.intervalCv, 1), unit: '%', digits: 1, direction: 'lower-better', explain: 'Variation de l’intervalle entre deux touches (coefficient de variation). Plus c’est bas, plus le rythme est régulier.' },
        { key: 'regularity_left', label: 'Irrégularité du rythme, gauche', value: round(left.intervalCv, 1), unit: '%', digits: 1, direction: 'lower-better', explain: 'Même calcul pour la main gauche.' },
        { key: 'accuracy', label: 'Touches sur les cibles', value: round(mean([right.accuracy, left.accuracy]), 0), unit: '%', digits: 0, direction: 'higher-better', explain: 'Part des touches tombées dans les cibles A et B.' },
      ],
      direction: 'higher-better',
    },
    detail: { right, left },
    quality: {
      valid,
      flags: valid ? [] : ['Trop peu de touches pour une main : vérifiez la position et recommencez.'],
    },
  };
}

function recordHand(ctx, handLabel) {
  const { h, stage } = ctx;
  return new Promise((resolve) => {
    const taps = [];
    let t0 = null;
    const info = h('div', { class: 'tap-info' }, `${handLabel} : touchez la première cible pour commencer`);
    const clock = h('div', { class: 'tap-clock mono' }, '10,0 s');
    const targetA = h('div', { class: 'tap-target', 'data-target': 'a' }, 'A');
    const targetB = h('div', { class: 'tap-target', 'data-target': 'b' }, 'B');
    const field = h('div', { class: 'tap-field' }, targetA, targetB);
    stage.replaceChildren(info, clock, field);
    let raf = 0;
    const tick = () => {
      const left = Math.max(0, PROTOCOL.durationMs - (performance.now() - t0));
      clock.textContent = `${(left / 1000).toFixed(1).replace('.', ',')} s`;
      if (left > 0) raf = requestAnimationFrame(tick);
    };
    const onDown = (e) => {
      e.preventDefault();
      const now = performance.now();
      const target = e.target.closest?.('.tap-target')?.dataset.target || null;
      if (t0 === null) {
        if (!target) return;
        t0 = now;
        info.textContent = `${handLabel} : alternez A, B, A, B…`;
        raf = requestAnimationFrame(tick);
        setTimeout(() => {
          field.removeEventListener('pointerdown', onDown);
          cancelAnimationFrame(raf);
          resolve(taps);
        }, PROTOCOL.durationMs);
      }
      const el = target === 'a' ? targetA : target === 'b' ? targetB : null;
      if (el) { el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 80); }
      taps.push({ t: now - t0, target });
    };
    field.addEventListener('pointerdown', onDown);
  });
}

export default {
  id: 'neuromotor.tapping',
  domain: 'neuromotor',
  title: 'Tapping alterné',
  short: 'Touchez deux cibles en alternance, 10 secondes par main.',
  protocolVersion: '1.0.0',
  duration: '1 min',
  sensors: ['Écran tactile'],
  evidence: {
    grade: 'B',
    why: 'Le tapping sur smartphone a été étudié surtout dans la maladie de Parkinson. Il n’existe pas encore de repères publiés pour la population générale avec ce protocole : comparez-vous à vous-même.',
  },
  safety: null,
  measures: ['Nombre de touches', 'Asymétrie droite / gauche', 'Régularité du rythme', 'Précision'],
  why: 'La vitesse et la régularité d’un geste fin et répétitif reflètent la commande motrice. Suivie dans le temps, elle montre si vos gestes gardent leur rapidité.',
  guide: [
    { art: 'table', title: 'Téléphone à plat', text: 'Posez le téléphone sur une table, écran vers le haut. Asseyez-vous bien en face.' },
    { art: 'table', title: 'Un seul doigt', text: 'Index seulement, poignet posé sur la table. Touchez A puis B, le plus vite et le plus juste possible.' },
    { art: 'table', title: 'Deux fois 10 secondes', text: 'Main droite d’abord, puis main gauche. Le chronomètre démarre à votre première touche.' },
  ],
  limits: [
    'La taille de l’écran change l’écart entre les cibles : ne comparez que des mesures faites sur le même appareil.',
    'Le résultat dépend de l’effort fourni et de l’entraînement au test.',
  ],
  references: [
    { label: 'Lee C.Y. et al. (2016). A Validation Study of a Smartphone-Based Finger Tapping Application for Quantitative Assessment of Bradykinesia in Parkinson’s Disease. PLoS One, 11(7), e0158852.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4965104' },
  ],
  async run(ctx) {
    await liveStep(ctx, { art: 'table', title: 'Main droite', text: 'Index seulement, poignet posé. Touchez A, puis B, puis A… le plus vite et le plus juste possible. Le chrono part à la première touche.', ok: 'C’est parti', say: 'Main droite. Touchez A puis B, le plus vite possible.' });
    const right = await recordHand(ctx, 'Main droite');
    ctx.beep(660, 150);
    await liveStep(ctx, { art: 'table', title: 'Main gauche', text: 'Même geste avec l’index gauche.', ok: 'C’est parti', say: 'Changez de main.' });
    const left = await recordHand(ctx, 'Main gauche');
    ctx.beep(660, 150);
    return { method: 'touch', raw: { right, left }, ...analyzeTapping({ right, left }) };
  },
};
