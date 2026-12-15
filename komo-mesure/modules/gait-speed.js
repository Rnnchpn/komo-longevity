// Mouvement · Vitesse de marche sur 4 mètres (protocole 1.0.0)
// Départ arrêté, à allure habituelle, téléphone tenu contre la poitrine.
// Méthode « capteur » : le temps va du début du mouvement à l'arrêt, détectés par l'accéléromètre.
// Les pas sont comptés sur l'accélération verticale pour estimer la cadence.

import { countPeaks, detectBursts, movementEnvelope, sampleRate } from '../engine/motion.js';
import { round } from '../engine/stats.js';
import { liveStep, prepare, countdown, liveStatus } from '../engine/ui.js';

export const PROTOCOL = { distanceM: 4, timeoutMs: 30000, minSampleRateHz: 20, minDurationS: 1.5, maxDurationS: 20 };

export function analyzeGait(samples, startT, distanceM = PROTOCOL.distanceM, p = PROTOCOL) {
  const rate = sampleRate(samples);
  const env = movementEnvelope(samples.filter((s) => s.t >= startT - 500), 300);
  const bursts = detectBursts(env, { onThreshold: 0.9, offThreshold: 0.45, minDurationMs: 800, mergeGapMs: 600 })
    .filter((b) => b.end > startT);
  const flags = [];
  if (!(rate >= p.minSampleRateHz)) flags.push('Fréquence du capteur trop basse sur cet appareil.');
  const walk = bursts.reduce((best, b) => (!best || b.end - b.start > best.end - best.start ? b : best), null);
  if (!walk) flags.push('Aucune marche détectée.');
  else if (walk.open) flags.push('L’arrêt n’a pas été détecté : restez immobile 2 secondes après la ligne d’arrivée.');
  const durationS = walk && !walk.open ? (walk.end - walk.start) / 1000 : NaN;
  if (Number.isFinite(durationS) && (durationS < p.minDurationS || durationS > p.maxDurationS)) {
    flags.push('Durée hors des limites plausibles pour 4 mètres.');
  }
  const steps = walk ? countPeaks(env, { threshold: 1.0, minIntervalMs: 280, from: walk.start, to: walk.end }).length : 0;
  const speed = distanceM / durationS;
  const cadence = Number.isFinite(durationS) ? (steps / durationS) * 60 : NaN;
  const valid = flags.length === 0;
  return {
    result: {
      primary: { key: 'gait_speed', label: 'Vitesse de marche', value: round(speed, 2), unit: 'm/s', digits: 2, explain: 'Distance de 4 mètres divisée par le temps de marche, départ et arrêt compris. Plus c’est rapide, mieux c’est. Comparez-vous surtout à vous-même.' },
      secondary: [
        { key: 'gait_time', label: 'Temps sur 4 m', value: round(durationS, 2), unit: 's', digits: 2, direction: 'lower-better', explain: 'Du premier mouvement à l’arrêt complet.' },
        { key: 'steps', label: 'Pas détectés', value: steps, unit: 'pas', digits: 0, direction: 'neutral', explain: 'Comptés sur les secousses verticales du téléphone.' },
        { key: 'cadence', label: 'Cadence estimée', value: round(cadence, 0), unit: 'pas/min', digits: 0, direction: 'neutral', explain: 'Nombre de pas par minute pendant la marche.' },
      ],
      direction: 'higher-better',
    },
    walk,
    quality: { valid, flags },
  };
}

export function analyzeGaitHelper(startT, stopT, distanceM = PROTOCOL.distanceM) {
  const durationS = (stopT - startT) / 1000;
  const valid = durationS >= PROTOCOL.minDurationS && durationS <= PROTOCOL.maxDurationS;
  return {
    result: {
      primary: { key: 'gait_speed', label: 'Vitesse de marche', value: round(distanceM / durationS, 2), unit: 'm/s', digits: 2, explain: 'Distance de 4 mètres divisée par le temps de marche, départ et arrêt compris. Plus c’est rapide, mieux c’est. Comparez-vous surtout à vous-même.' },
      secondary: [{ key: 'gait_time', label: 'Temps sur 4 m', value: round(durationS, 2), unit: 's', digits: 2, direction: 'lower-better', explain: 'Chronométré par votre proche.' }],
      direction: 'higher-better',
    },
    quality: { valid, flags: valid ? [] : ['Durée hors des limites plausibles pour 4 mètres.'] },
  };
}

async function runSensor(ctx) {
  const permission = await ctx.requestMotionPermission();
  if (permission !== 'granted') {
    return { aborted: true, reason: 'Accès aux capteurs de mouvement refusé. Utilisez le mode avec un proche.' };
  }
  await liveStep(ctx, {
    art: 'tape',
    title: 'Pieds derrière la ligne de départ',
    text: 'Au signal, marchez à votre allure habituelle jusqu’après la ligne d’arrivée, puis arrêtez-vous et ne bougez plus.',
    ok: 'Je suis prêt',
  });
  const rec = ctx.recordMotion();
  await prepare(ctx, {
    seconds: 5,
    art: 'chest',
    title: 'Téléphone contre la poitrine',
    text: 'Tenez-le à plat et restez immobile.',
    say: 'Téléphone contre la poitrine. Restez immobile.',
  });
  const startT = await countdown(ctx, { go: 'Marchez' });
  const status = liveStatus(ctx, { big: 'Marchez', hint: 'Arrêtez-vous juste après la ligne et restez immobile.' });
  let analysis = null;
  let announced = false;
  while (performance.now() - startT < PROTOCOL.timeoutMs) {
    await ctx.wait(300);
    analysis = analyzeGait(rec.samples, startT);
    if (analysis.walk && !analysis.walk.open && !announced) { announced = true; status.set('Stop'); status.hint('Ne bougez plus…'); }
    if (analysis.walk && !analysis.walk.open && performance.now() - analysis.walk.end > 1500) break;
  }
  const samples = rec.stop();
  analysis = analyzeGait(samples, startT);
  ctx.beep(660, 200);
  ctx.say('Terminé.');
  return {
    method: 'sensor',
    raw: { startT, distanceM: PROTOCOL.distanceM, samples: samples.map((s) => [round(s.t, 1), round(s.ax, 3), round(s.ay, 3), round(s.az, 3)]) },
    result: analysis.result,
    quality: analysis.quality,
  };
}

function runHelper(ctx) {
  const { h, stage } = ctx;
  return new Promise((resolve) => {
    const status = h('div', { class: 'big-status mono' }, '0,00 s');
    const btn = h('button', { class: 'btn btn-primary btn-huge', type: 'button' }, 'Départ');
    stage.replaceChildren(h('p', { class: 'muted center' }, 'Le proche touche « Départ » au premier pas, puis « Stop » quand le premier pied franchit la ligne d’arrivée.'), status, btn);
    let startT = null;
    let raf = 0;
    const tick = () => {
      status.textContent = `${((performance.now() - startT) / 1000).toFixed(2).replace('.', ',')} s`;
      raf = requestAnimationFrame(tick);
    };
    btn.onclick = () => {
      if (startT === null) {
        startT = performance.now();
        btn.textContent = 'Stop';
        raf = requestAnimationFrame(tick);
      } else {
        const stopT = performance.now();
        cancelAnimationFrame(raf);
        resolve({ method: 'helper', raw: { startT, stopT, distanceM: PROTOCOL.distanceM }, ...analyzeGaitHelper(startT, stopT) });
      }
    };
  });
}

export default {
  id: 'motion.gait4m',
  domain: 'motion',
  title: 'Vitesse de marche',
  short: 'Marchez 4 mètres à votre allure habituelle.',
  protocolVersion: '1.0.0',
  duration: '2 min',
  sensors: ['Accéléromètre', 'Haut-parleur'],
  evidence: {
    grade: 'B',
    why: 'La vitesse de marche est l’un des indicateurs fonctionnels les mieux étudiés. Ici le départ et l’arrivée sont arrêtés, et le temps est détecté par le téléphone : la valeur est plus lente que dans les études à départ lancé et n’a pas encore été validée par KŌMØ.',
  },
  safety: [
    'Sol plat, sec et dégagé, avec un appui à portée de main.',
    'Gardez vos chaussures habituelles et votre aide à la marche si vous en utilisez une.',
  ],
  measures: ['Vitesse de marche', 'Temps sur 4 mètres', 'Nombre de pas', 'Cadence'],
  why: 'La vitesse à laquelle on marche naturellement résume la force, l’équilibre et l’endurance. C’est l’un des indicateurs fonctionnels les plus étudiés.',
  guide: [
    { art: 'tape', title: 'Tracez 4 mètres', text: 'Mesurez 4 mètres au mètre ruban sur un sol plat. Marquez le départ et l’arrivée avec du ruban adhésif.' },
    { art: 'chest', title: 'Téléphone contre la poitrine', text: 'Tenez-le à plat contre le sternum, bras croisés ou une main posée dessus.' },
    { art: 'walk', title: 'Votre allure habituelle', text: 'Au signal, marchez comme d’habitude, pas le plus vite possible. Arrêtez-vous juste après la ligne.' },
  ],
  methods: [
    { value: 'sensor', label: 'Seul, le téléphone chronomètre', primary: true },
    { value: 'helper', label: 'Avec un proche qui chronomètre' },
  ],
  limits: [
    'Départ et arrêt inclus : ne comparez pas directement aux valeurs publiées à départ lancé.',
    'Une distance mal mesurée fausse le résultat dans la même proportion.',
  ],
  references: [
    { label: 'Studenski S. et al. (2011). Gait speed and survival in older adults. JAMA, 305(1), 50–58.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3080184' },
  ],
  async run(ctx, { method = 'sensor' } = {}) {
    return method === 'helper' ? runHelper(ctx) : runSensor(ctx);
  },
};
