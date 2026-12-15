// Cognition · Temps de réaction simple (protocole 1.0.0)
// Toucher l'écran dès que le disque change de couleur. 3 essais d'entraînement puis 20 essais mesurés.

import { median, sd, round } from '../engine/stats.js';
import { liveStep, trialDots } from '../engine/ui.js';

export const PROTOCOL = {
  practiceTrials: 3,
  trials: 20,
  foreperiodMinMs: 1500,
  foreperiodMaxMs: 4000,
  anticipationMs: 100,
  missMs: 1500,
  minValidTrials: 15,
};

// trials : [{ rt (ms) | null, early: bool }]
export function analyzeReaction(trials, p = PROTOCOL) {
  const anticipations = trials.filter((t) => t.early || (Number.isFinite(t.rt) && t.rt < p.anticipationMs)).length;
  const misses = trials.filter((t) => !t.early && (t.rt === null || t.rt > p.missMs)).length;
  const valid = trials
    .filter((t) => !t.early && Number.isFinite(t.rt) && t.rt >= p.anticipationMs && t.rt <= p.missMs)
    .map((t) => t.rt);
  const ok = valid.length >= p.minValidTrials;
  return {
    result: {
      primary: { key: 'median_rt', label: 'Temps de réaction médian', value: round(median(valid)), unit: 'ms', digits: 0, explain: 'Temps qui sépare l’apparition du signal et votre toucher, en millièmes de seconde. La valeur du milieu de vos essais est retenue. Plus c’est court, plus vous êtes rapide. L’écran du téléphone ajoute son propre délai : comparez-vous sur le même appareil.' },
      secondary: [
        { key: 'sd_rt', label: 'Variabilité', value: round(sd(valid)), unit: 'ms', digits: 0, direction: 'lower-better', explain: 'Écart type des temps de réaction. Une réponse régulière d’un essai à l’autre reflète une attention stable.' },
        { key: 'valid', label: 'Essais valides', value: valid.length, unit: `/ ${trials.length}`, digits: 0, direction: 'higher-better', explain: 'Essais ni trop tôt, ni manqués.' },
        { key: 'anticipations', label: 'Réponses trop tôt', value: anticipations, unit: '', digits: 0, direction: 'lower-better', explain: 'Touché avant le signal, ou moins de 0,1 s après.' },
        { key: 'misses', label: 'Réponses manquées', value: misses, unit: '', digits: 0, direction: 'lower-better', explain: 'Pas de réponse dans les 1,5 s.' },
      ],
      direction: 'lower-better',
    },
    quality: {
      valid: ok,
      flags: ok ? [] : [`Moins de ${p.minValidTrials} essais valides : refaites le test au calme.`],
    },
  };
}

function oneTrial(ctx, zone, label, foreperiod) {
  return new Promise((resolve) => {
    let shownAt = null;
    let timer = null;
    let missTimer = null;
    zone.className = 'rt-zone rt-wait';
    label.textContent = 'Attendez…';
    const onDown = (e) => {
      e.preventDefault();
      const at = performance.now();
      zone.removeEventListener('pointerdown', onDown);
      clearTimeout(timer);
      clearTimeout(missTimer);
      if (shownAt === null) {
        zone.className = 'rt-zone rt-early';
        label.textContent = 'Trop tôt';
        setTimeout(() => resolve({ rt: null, early: true }), 700);
      } else {
        resolve({ rt: at - shownAt, early: false });
      }
    };
    zone.addEventListener('pointerdown', onDown);
    timer = setTimeout(() => {
      zone.className = 'rt-zone rt-go';
      label.textContent = 'Touchez !';
      requestAnimationFrame((ts) => { shownAt = ts; });
      missTimer = setTimeout(() => {
        zone.removeEventListener('pointerdown', onDown);
        resolve({ rt: null, early: false });
      }, PROTOCOL.missMs + 200);
    }, foreperiod);
  });
}

export default {
  id: 'cognition.reaction',
  domain: 'cognitive',
  title: 'Temps de réaction',
  short: 'Touchez l’écran dès que le disque change de couleur.',
  // 1.1.0 : le temps de chaque essai s'affiche aussitôt après (même mesure, résultats comparables).
  protocolVersion: '1.1.0',
  duration: '2 min',
  sensors: ['Écran tactile'],
  evidence: {
    grade: 'B',
    why: 'Le temps de réaction simple est un test de laboratoire reconnu. Sur téléphone, la latence de l’écran et du toucher varie selon l’appareil : comparez-vous d’abord à vous-même, sur le même appareil.',
  },
  safety: null,
  measures: ['Temps de réaction médian', 'Variabilité', 'Réponses trop tôt', 'Réponses manquées'],
  why: 'Le temps de réaction simple mesure la vitesse de traitement : percevoir un signal et y répondre. Sa régularité d’un essai à l’autre compte autant que sa moyenne.',
  guide: [
    { art: 'quiet', title: 'Au calme, 2 minutes', text: 'Asseyez-vous, téléphone posé sur une table. Coupez les notifications.' },
    { art: 'table', title: 'Toujours le même doigt', text: 'Index de la main dominante, posé près de l’écran.' },
    { art: 'welcome', title: 'Touchez dès que c’est orange', text: '3 essais pour s’entraîner, puis 20 essais mesurés. Si vous touchez trop tôt, l’essai ne compte pas.' },
  ],
  limits: [
    'La latence d’affichage et de toucher (souvent plusieurs dizaines de millisecondes) s’ajoute au résultat et dépend de l’appareil.',
    'La fatigue, la caféine et l’heure de la journée influencent le résultat.',
  ],
  references: [
    { label: 'Deary, Liewald & Nissan (2011). A free, easy-to-use, computer-based simple and four-choice reaction time programme: the Deary-Liewald reaction time task. Behavior Research Methods, 43, 258–268.', url: 'https://pubmed.ncbi.nlm.nih.gov/21287123/' },
  ],
  async run(ctx, { random = Math.random } = {}) {
    const { h, stage } = ctx;
    await liveStep(ctx, { art: 'welcome', title: 'Touchez dès que le disque devient orange', text: 'Gardez le doigt près de l’écran. D’abord 3 essais pour vous entraîner.', ok: 'Commencer', say: 'Touchez l’écran dès que le disque devient orange.' });
    const label = h('div', { class: 'rt-label' }, 'Prêt');
    const counter = h('div', { class: 'rt-counter' });
    const zone = h('div', { class: 'rt-zone', role: 'button', 'aria-label': 'Zone de réponse' }, h('div', { class: 'rt-disc' }), label);
    stage.replaceChildren(counter, zone);
    const foreperiod = () => PROTOCOL.foreperiodMinMs + random() * (PROTOCOL.foreperiodMaxMs - PROTOCOL.foreperiodMinMs);

    for (let i = 0; i < PROTOCOL.practiceTrials; i += 1) {
      counter.textContent = `Entraînement ${i + 1} / ${PROTOCOL.practiceTrials}`;
      await oneTrial(ctx, zone, label, foreperiod());
    }
    await liveStep(ctx, { art: 'welcome', title: 'Entraînement terminé', text: `Maintenant ${PROTOCOL.trials} essais mesurés, environ une minute.`, ok: 'Continuer' });
    const dots = trialDots(h, PROTOCOL.trials);
    stage.replaceChildren(counter, dots.el, zone);
    const trials = [];
    for (let i = 0; i < PROTOCOL.trials; i += 1) {
      counter.textContent = `Essai ${i + 1} / ${PROTOCOL.trials}`;
      const r = await oneTrial(ctx, zone, label, foreperiod());
      trials.push({ ...r, index: i });
      const ok = !r.early && Number.isFinite(r.rt) && r.rt >= PROTOCOL.anticipationMs && r.rt <= PROTOCOL.missMs;
      dots.mark(i, r.early || (Number.isFinite(r.rt) && r.rt < PROTOCOL.anticipationMs) ? 'early' : ok ? 'ok' : 'miss');
      if (ok) {
        zone.className = 'rt-zone rt-done';
        label.textContent = `${Math.round(r.rt)} ms`;
        await ctx.wait(650);
      }
    }
    return { method: 'touch', raw: { trials }, ...analyzeReaction(trials) };
  },
};
