// Équilibre · 4 positions progressives et oscillations du tronc (protocole 1.0.0)
// Positions et règle de progression du test d'équilibre en 4 étapes du CDC (STEADI) :
// pieds côte à côte, semi-tandem, tandem (10 s chacune), puis sur un pied. On ne passe à la position
// suivante que si la précédente est tenue 10 s. Bras croisés, téléphone à plat contre le sternum
// (position des bras du test unipodal de Springer et al., 2007) ; sur un pied, jusqu'à 45 s.
// Le téléphone détecte la perte d'équilibre (secousse du pied reposé) et mesure les oscillations.

import { movementEnvelope, detectBursts, sampleRate, swayRms } from '../engine/motion.js';
import { round } from '../engine/stats.js';
import { liveStep, prepare, countdown, liveStatus } from '../engine/ui.js';

export const STAGES = [
  { key: 'together', label: 'Pieds côte à côte', art: 'feet', maxS: 10, text: 'Pieds joints, côte à côte.' },
  { key: 'semitandem', label: 'Semi-tandem', art: 'semitandem', maxS: 10, text: 'Le bord d’un pied contre le gros orteil de l’autre.' },
  { key: 'tandem', label: 'Tandem', art: 'tandem', maxS: 10, text: 'Un pied juste devant l’autre, le talon contre les orteils.' },
  { key: 'single', label: 'Sur un pied', art: 'oneleg', maxS: 45, text: 'Au signal, levez un pied près de la cheville, sans la toucher.' },
];

export const PROTOCOL = {
  passS: 10,
  minSampleRateHz: 20,
  graceMs: { together: 600, semitandem: 600, tandem: 600, single: 1500 },
  // Seuils de la secousse qui signe la perte d'équilibre (paramètres KŌMØ, à régler sur de vrais appareils).
  loss: { onThreshold: 1.6, offThreshold: 0.8, minDurationMs: 120, mergeGapMs: 200 },
};

// Analyse d'une position : temps tenu (jusqu'à la première secousse) et oscillation pendant la tenue.
export function analyzeStage(samples, startT, maxS, key, p = PROTOCOL) {
  const end = startT + maxS * 1000;
  const env = movementEnvelope(samples.filter((s) => s.t >= startT - 1000 && s.t <= end + 500));
  const graceEnd = startT + (p.graceMs[key] ?? 600);
  const loss = detectBursts(env.filter((e) => e.t >= graceEnd), p.loss)[0] || null;
  const lossT = loss && loss.start < end ? loss.start : null;
  const heldS = Math.min(maxS, ((lossT ?? end) - startT) / 1000);
  const sway = swayRms(samples, graceEnd, lossT ? lossT - 200 : end);
  return { key, heldS: round(heldS, 1), held: lossT === null && heldS >= Math.min(maxS, p.passS), lost: lossT !== null, sway, rate: sampleRate(samples) };
}

const cms = (v) => (Number.isFinite(v) ? round(v * 100, 1) : NaN);

export function analyzeBalance(stages, p = PROTOCOL) {
  const by = Object.fromEntries(stages.map((s) => [s.key, s]));
  const flags = [];
  const rates = stages.map((s) => s.rate).filter(Number.isFinite);
  if (!rates.length || Math.min(...rates) < p.minSampleRateHz) flags.push('Fréquence du capteur trop basse sur cet appareil.');
  const reached = stages.filter((s) => s.key !== 'single' && s.heldS >= p.passS).length + (by.single ? 1 : 0);
  const single = by.single;
  const singleExplain = single
    ? 'Du signal jusqu’au moment où le pied se repose (au maximum 45 s). Plus c’est long, meilleur est l’équilibre. Comparez-vous à vous-même, toujours sur le même pied.'
    : 'Non tenté : la position précédente n’a pas été tenue 10 secondes. C’est la règle de sécurité du test.';
  return {
    result: {
      primary: { key: 'single_leg', label: 'Tenue sur un pied', value: single ? single.heldS : 0, unit: 's', digits: 1, explain: singleExplain },
      secondary: [
        { key: 'stage', label: 'Positions franchies', value: Math.min(4, reached), unit: '/ 4', digits: 0, direction: 'higher-better', explain: 'Une position compte si elle est tenue 10 s ; sur un pied, toute tentative compte.' },
        { key: 'tandem_hold', label: 'Tenue en tandem', value: by.tandem ? by.tandem.heldS : 0, unit: 's', digits: 1, direction: 'higher-better', explain: 'Un pied devant l’autre. Ne pas tenir 10 s signale un risque de chute accru chez la personne âgée (CDC).' },
        { key: 'sway_together', label: 'Oscillations pieds joints', value: cms(by.together?.sway), unit: 'cm/s²', digits: 1, direction: 'lower-better', explain: 'Petits mouvements du tronc pour garder l’équilibre, mesurés par le téléphone. Plus c’est bas, plus vous êtes stable.' },
        { key: 'sway_tandem', label: 'Oscillations en tandem', value: cms(by.tandem?.sway), unit: 'cm/s²', digits: 1, direction: 'lower-better', explain: 'Même mesure, pieds alignés.' },
        { key: 'sway_single', label: 'Oscillations sur un pied', value: cms(single?.sway), unit: 'cm/s²', digits: 1, direction: 'lower-better', explain: 'Même mesure, pendant la tenue sur un pied.' },
      ],
      direction: 'higher-better',
    },
    quality: { valid: flags.length === 0, flags },
  };
}

async function runStage(ctx, stage, rec) {
  await liveStep(ctx, { art: stage.art, title: stage.label, text: `${stage.text} Bras croisés, téléphone à plat contre la poitrine, regard droit devant.`, ok: 'Je suis prêt' });
  await prepare(ctx, {
    seconds: 4,
    art: stage.art,
    title: stage.key === 'single' ? 'Sur les deux pieds, bras croisés' : 'Mettez-vous en position',
    text: 'Téléphone contre la poitrine. Ne bougez plus.',
    say: stage.key === 'single' ? 'Bras croisés. Au signal, levez un pied.' : 'Mettez-vous en position. Ne bougez plus.',
  });
  const startT = await countdown(ctx, { go: stage.key === 'single' ? 'Levez' : 'Tenez' });
  const status = liveStatus(ctx, {
    title: `${stage.label} · ${STAGES.indexOf(stage) + 1} / ${STAGES.length}`,
    big: '0',
    unit: 's',
    bar: true,
    hint: stage.key === 'single' ? 'Reposez le pied dès que vous perdez l’équilibre.' : 'Ne bougez pas les pieds.',
  });
  let last = -1;
  let a = null;
  for (;;) {
    await ctx.wait(200);
    const now = performance.now();
    a = analyzeStage(rec.samples, startT, stage.maxS, stage.key);
    const shown = Math.floor(Math.min(stage.maxS, (now - startT) / 1000));
    if (shown !== last) { last = shown; status.set(String(shown)); }
    status.progress((now - startT) / (stage.maxS * 1000));
    if (a.lost && now - startT > (PROTOCOL.graceMs[stage.key] ?? 600) + 300) break;
    if (now - startT >= stage.maxS * 1000 + 200) break;
  }
  a = analyzeStage(rec.samples, startT, stage.maxS, stage.key);
  ctx.beep(a.lost ? 440 : 880, 200);
  ctx.vibrate(a.lost ? [60, 60, 60] : 80);
  return { ...a, startT };
}

async function run(ctx) {
  const permission = await ctx.requestMotionPermission();
  if (permission !== 'granted') return { aborted: true, reason: 'Accès aux capteurs de mouvement refusé.' };
  const rec = ctx.recordMotion();
  const done = [];
  for (const stage of STAGES) {
    const r = await runStage(ctx, stage, rec);
    done.push(r);
    if (stage.key !== 'single' && r.heldS < PROTOCOL.passS) {
      ctx.say('On s’arrête là.');
      await liveStep(ctx, { art: stage.art, title: 'On s’arrête là', text: 'La position n’a pas été tenue 10 secondes. Pour votre sécurité, le test ne va pas plus loin aujourd’hui.', ok: 'Voir le résultat' });
      break;
    }
    if (stage.key !== 'single') { ctx.say('Bien. Position suivante.'); }
  }
  const samples = rec.stop();
  ctx.say('Terminé.');
  return {
    method: 'sensor',
    raw: {
      stages: done.map(({ key, heldS, lost, startT }) => ({ key, heldS, lost, startT })),
      samples: samples.map((s) => [round(s.t, 1), round(s.ax, 3), round(s.ay, 3), round(s.az, 3)]),
    },
    ...analyzeBalance(done),
  };
}

export default {
  id: 'balance.stance',
  domain: 'balance',
  title: 'Équilibre debout',
  short: 'Quatre positions de plus en plus difficiles, jusqu’à tenir sur un pied.',
  protocolVersion: '1.0.0',
  duration: '3 min',
  sensors: ['Accéléromètre', 'Haut-parleur'],
  measures: ['Tenue sur un pied', 'Positions franchies', 'Oscillations du tronc'],
  why: 'L’équilibre baisse discrètement avec les années, bien avant une chute. Le temps tenu sur un pied et les petites oscillations du tronc permettent de suivre cette capacité, et de voir l’effet d’un entraînement.',
  evidence: {
    grade: 'B',
    why: 'Les positions et leur règle de progression sont celles du test en 4 étapes du CDC ; le temps sur un pied a des valeurs de référence publiées. La détection automatique de la perte d’équilibre et la mesure des oscillations par le téléphone de KŌMØ n’ont pas encore été validées.',
  },
  safety: [
    'Placez-vous dans un coin de pièce ou contre un plan de travail, une chaise devant vous, pour pouvoir vous rattraper.',
    'Pieds nus ou en chaussures plates, sur un sol dur et non glissant.',
    'Si vous avez déjà chuté ou si votre équilibre est fragile, faites le test avec un proche à côté de vous.',
    'Arrêtez en cas de vertige, de douleur ou de malaise.',
  ],
  guide: [
    { art: 'feet', title: 'Quatre positions, 10 secondes chacune', text: 'Pieds côte à côte, puis semi-tandem, puis tandem. On ne passe à la suivante que si la précédente est tenue.' },
    { art: 'oneleg', title: 'Puis sur un pied', text: 'Jusqu’à 45 secondes. Reposez le pied dès que vous perdez l’équilibre : le téléphone le détecte.' },
    { art: 'chest', title: 'Bras croisés, téléphone contre la poitrine', text: 'Tenez-le à plat sur le sternum pendant tout le test, regard fixé droit devant.' },
  ],
  methods: null,
  limits: [
    'La perte d’équilibre est détectée par la secousse du pied qui se repose : un geste brusque du bras peut l’imiter, un pied reposé très doucement peut passer inaperçu.',
    'Les oscillations dépendent de la façon de tenir le téléphone : tenez-le toujours de la même manière.',
    'Les valeurs de référence publiées du test sur un pied ont été obtenues au chronomètre, avec 3 essais : elles servent de repère, pas de verdict.',
    'Ce test ne remplace pas un bilan d’équilibre par un kinésithérapeute ou un médecin.',
  ],
  references: [
    { label: 'Centers for Disease Control and Prevention. STEADI — The 4-Stage Balance Test.', url: 'https://www.cdc.gov/steadi/media/pdfs/STEADI-Assessment-4Stage-508.pdf' },
    { label: 'Springer B.A., Marin R., Cyhan T., Roberts H. & Gill N.W. (2007). Normative values for the unipedal stance test with eyes open and closed. Journal of Geriatric Physical Therapy, 30(1).', url: 'https://geriatrictoolkit.missouri.edu/balance/Normative_Values_for_the_Unipedal_Stance_Test_Springer-JGPT.pdf' },
    { label: 'Mancini M. et al. (2012). ISway: a sensitive, valid and reliable measure of postural control. Journal of NeuroEngineering and Rehabilitation, 9, 59.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3481400' },
  ],
  run,
};
