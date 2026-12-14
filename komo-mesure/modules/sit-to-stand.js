// Mouvement · Assis-debout × 5 (protocole 1.0.0)
// Se lever et s'asseoir 5 fois le plus vite possible, bras croisés, téléphone tenu contre la poitrine.
// Le chronomètre part au signal sonore et s'arrête à la fin du 5e lever.
// Méthode « capteur » : 5 levers + 4 assis = 9 salves de mouvement ; la fin de la 9e marque la fin du test.
// Méthode « aide » : un proche chronomètre avec deux touches.

import { detectBursts, movementEnvelope, sampleRate } from '../engine/motion.js';
import { round } from '../engine/stats.js';

export const PROTOCOL = { repetitions: 5, transitions: 9, timeoutMs: 60000, minSampleRateHz: 20 };

export function analyzeSitToStand(samples, startT, p = PROTOCOL) {
  const rate = sampleRate(samples);
  const after = samples.filter((s) => s.t >= startT - 500);
  const bursts = detectBursts(movementEnvelope(after), { onThreshold: 1.2, offThreshold: 0.6, minDurationMs: 350, mergeGapMs: 200 })
    .filter((b) => b.end > startT);
  const flags = [];
  if (!(rate >= p.minSampleRateHz)) flags.push('Fréquence du capteur trop basse sur cet appareil.');
  if (bursts.length < p.transitions) flags.push(`Seulement ${bursts.length} mouvements détectés sur 9 attendus.`);
  if (bursts.length > p.transitions + 2) flags.push('Mouvements parasites détectés : gardez le téléphone bien plaqué contre la poitrine.');
  const last = bursts[p.transitions - 1];
  const durationS = last && !last.open ? (last.end - startT) / 1000 : NaN;
  const valid = flags.length === 0 && Number.isFinite(durationS);
  return {
    result: {
      primary: { key: 'sts5_time', label: 'Temps pour 5 levers', value: round(durationS, 1), unit: 's', digits: 1 },
      secondary: [
        { key: 'transitions', label: 'Mouvements détectés', value: bursts.length, unit: '/ 9', digits: 0 },
        { key: 'sample_rate', label: 'Fréquence du capteur', value: round(rate, 0), unit: 'Hz', digits: 0 },
      ],
      direction: 'lower-better',
    },
    bursts,
    quality: { valid, flags },
  };
}

export function analyzeHelperTiming(startT, stopT) {
  const durationS = (stopT - startT) / 1000;
  const valid = durationS > 2 && durationS < 60;
  return {
    result: {
      primary: { key: 'sts5_time', label: 'Temps pour 5 levers', value: round(durationS, 1), unit: 's', digits: 1 },
      secondary: [],
      direction: 'lower-better',
    },
    quality: { valid, flags: valid ? [] : ['Durée hors des limites plausibles : recommencez.'] },
  };
}

async function countdown(ctx, status) {
  for (const n of ['3', '2', '1']) {
    status.textContent = n;
    ctx.say(n);
    await ctx.wait(1000);
  }
  status.textContent = 'Partez !';
  ctx.beep(1040, 250);
  ctx.vibrate(120);
  return performance.now();
}

async function runSensor(ctx) {
  const { h, stage } = ctx;
  const permission = await ctx.requestMotionPermission();
  if (permission !== 'granted') {
    return { aborted: true, reason: 'Accès aux capteurs de mouvement refusé. Utilisez le mode avec un proche.' };
  }
  const status = h('div', { class: 'big-status mono' }, 'Prêt');
  const hint = h('p', { class: 'muted center' }, 'Téléphone contre la poitrine, bras croisés. Le test s’arrête seul après le 5e lever.');
  const stopBtn = h('button', { class: 'btn', type: 'button' }, 'Arrêter');
  stage.replaceChildren(status, hint, h('div', { class: 'actions' }, stopBtn));
  const release = await ctx.keepAwake();
  const rec = ctx.recordMotion();
  ctx.say('Asseyez-vous, bras croisés. Au signal, levez-vous et asseyez-vous cinq fois, le plus vite possible.');
  await ctx.wait(5500);
  const startT = await countdown(ctx, status);
  let stopped = false;
  stopBtn.onclick = () => { stopped = true; };
  let analysis = null;
  while (!stopped && performance.now() - startT < PROTOCOL.timeoutMs) {
    await ctx.wait(400);
    analysis = analyzeSitToStand(rec.samples, startT);
    const done = analysis.bursts.filter((b) => !b.open).length;
    status.textContent = `${Math.min(done, PROTOCOL.transitions)} / 9`;
    if (done >= PROTOCOL.transitions && performance.now() - analysis.bursts[PROTOCOL.transitions - 1].end > 800) break;
  }
  const samples = rec.stop();
  release();
  analysis = analyzeSitToStand(samples, startT);
  ctx.beep(660, 200);
  ctx.say('Terminé.');
  return {
    method: 'sensor',
    raw: { startT, samples: samples.map((s) => [round(s.t, 1), round(s.ax, 3), round(s.ay, 3), round(s.az, 3)]) },
    result: analysis.result,
    quality: analysis.quality,
  };
}

async function runHelper(ctx) {
  const { h, stage } = ctx;
  return new Promise((resolve) => {
    const status = h('div', { class: 'big-status mono' }, '0,0 s');
    const btn = h('button', { class: 'btn btn-primary btn-huge', type: 'button' }, 'Départ');
    stage.replaceChildren(h('p', { class: 'muted center' }, 'Le proche touche « Départ » en disant « Partez », puis « Stop » quand la personne est debout après le 5e lever.'), status, btn);
    let startT = null;
    let raf = 0;
    const tick = () => {
      status.textContent = `${((performance.now() - startT) / 1000).toFixed(1).replace('.', ',')} s`;
      raf = requestAnimationFrame(tick);
    };
    btn.onclick = () => {
      if (startT === null) {
        startT = performance.now();
        ctx.beep(1040, 200);
        btn.textContent = 'Stop';
        raf = requestAnimationFrame(tick);
      } else {
        const stopT = performance.now();
        cancelAnimationFrame(raf);
        resolve({ method: 'helper', raw: { startT, stopT }, ...analyzeHelperTiming(startT, stopT) });
      }
    };
  });
}

export default {
  id: 'motion.sts5',
  domain: 'motion',
  title: 'Assis-debout × 5',
  short: 'Levez-vous et asseyez-vous 5 fois, le plus vite possible.',
  protocolVersion: '1.0.0',
  duration: '1 min',
  sensors: ['Accéléromètre', 'Haut-parleur'],
  evidence: {
    grade: 'B',
    why: 'Le test assis-debout × 5 est un test clinique reconnu, avec des valeurs de référence publiées pour le chronométrage manuel. Le chronométrage automatique par le téléphone de KŌMØ n’a pas encore été comparé à un chronomètre ou à une plateforme de force.',
  },
  safety: [
    'Chaise stable, sans roulettes, calée contre un mur.',
    'Hauteur d’assise d’environ 45 cm, pieds à plat.',
    'Arrêtez immédiatement en cas de douleur, de vertige ou d’essoufflement inhabituel.',
    'Si vous avez déjà chuté ou si votre équilibre est fragile, faites le test avec un proche à côté de vous.',
  ],
  measures: ['Temps total', 'Durée de chaque lever', 'Régularité'],
  why: 'Se lever d’une chaise sans les mains demande de la force dans les jambes et de la coordination. C’est l’un des tests fonctionnels les plus utilisés en clinique.',
  guide: [
    { art: 'chair', title: 'Une chaise stable', text: 'Sans roulettes, calée contre un mur. Asseyez-vous au milieu, dos droit, pieds à plat.' },
    { art: 'chest', title: 'Téléphone contre la poitrine', text: 'Croisez les bras en tenant le téléphone à plat contre le sternum. Il détecte chaque lever.' },
    { art: 'chair', title: '5 fois, le plus vite possible', text: 'Au signal sonore, levez-vous complètement puis rasseyez-vous, 5 fois sans vous arrêter.' },
  ],
  methods: [
    { value: 'sensor', label: 'Seul, le téléphone chronomètre', primary: true },
    { value: 'helper', label: 'Avec un proche qui chronomètre' },
  ],
  limits: [
    'Les valeurs publiées ont été obtenues au chronomètre, en clinique : elles servent de repère, pas de verdict.',
    'La hauteur de la chaise et les chaussures changent le résultat : gardez les mêmes d’une fois sur l’autre.',
  ],
  references: [
    { label: 'Bohannon R.W. (2006). Reference values for the five-repetition sit-to-stand test: a descriptive meta-analysis of data from elders. Perceptual and Motor Skills, 103(1), 215–222.', url: 'https://sralab.org/rehabilitation-measures/five-times-sit-stand-test' },
  ],
  async run(ctx, { method = 'sensor' } = {}) {
    return method === 'helper' ? runHelper(ctx) : runSensor(ctx);
  },
};
