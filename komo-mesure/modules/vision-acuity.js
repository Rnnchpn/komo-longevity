// Vision · Acuité visuelle de près, œil par œil (protocole 1.0.0)
// E culbuté à 40 cm, tailles en progression logarithmique (0,1 logMAR par ligne, 5 E par ligne),
// score lettre par lettre (0,02 logMAR par E reconnu). Taille calibrée avec une carte au format ID-1.

import { ACUITY, createAcuityTest, heightMm, floorLevel, decimalFromLogMAR } from '../engine/optotype.js';
import { calibrate, chartUI, liveStep, practice } from './vision-ui.js';

const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
const fr = (x, d = 1) => x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const tenth = (logMAR) => round(10 * decimalFromLogMAR(logMAR), 1);

export function analyzeAcuity({ right, left }) {
  const flags = [];
  for (const [eye, r] of [['droit', right], ['gauche', left]]) {
    if (r.ceilingFailed) flags.push(`Œil ${eye} : les plus grands E n’ont pas été reconnus. Vérifiez la distance et vos lunettes ; si cela persiste, consultez.`);
  }
  const best = Math.min(right.logMAR, left.logMAR);
  const gap = Math.abs(right.logMAR - left.logMAR);
  const eyeExplain = (r) => `Soit ${fr(tenth(r.logMAR))}/10 en équivalent décimal. ${r.floorReached ? 'Plus petite taille de l’écran atteinte : résultat plafonné.' : 'Plus le logMAR est bas, meilleure est la vue.'}`;
  return {
    result: {
      primary: {
        key: 'near_acuity_best',
        label: 'Acuité de près · meilleur œil',
        value: tenth(best),
        unit: '/10',
        digits: 1,
        explain: 'Équivalent décimal à 40 cm : 10/10 correspond à la vision de référence (logMAR 0). Une ligne de la planche vaut 0,1 logMAR, soit environ 2/10 autour de 10/10.',
      },
      secondary: [
        { key: 'logmar_right', label: 'Œil droit', value: right.logMAR, unit: 'logMAR', digits: 2, direction: 'lower-better', explain: eyeExplain(right) },
        { key: 'logmar_left', label: 'Œil gauche', value: left.logMAR, unit: 'logMAR', digits: 2, direction: 'lower-better', explain: eyeExplain(left) },
        {
          key: 'interocular', label: 'Écart entre les deux yeux', value: round(gap * 10, 1), unit: gap >= 0.15 ? 'lignes' : 'ligne', digits: 1, direction: 'lower-better',
          explain: gap >= 0.2 ? 'Deux lignes d’écart ou plus : parlez-en à un ophtalmologiste ou un orthoptiste.' : 'Une ligne = 0,1 logMAR. Un petit écart est habituel.',
        },
        { key: 'letters', label: 'E reconnus', value: right.letters + left.letters, unit: '', digits: 0, direction: 'neutral', explain: 'Sur les lignes complètes, deux yeux confondus.' },
      ],
      direction: 'higher-better',
    },
    quality: { valid: flags.length === 0, flags },
  };
}

async function testEye(ctx, ui, { eye, pxPerMm, floor }) {
  const t = createAcuityTest({ floor });
  ui.setTitle(eye);
  let k = 0;
  while (!t.done) {
    const q = t.next();
    ui.progress(Math.min(0.95, k / 30));
    ui.show(q.dir, heightMm(q.logMAR, ACUITY.distanceMm) * pxPerMm);
    const ans = await ui.wait();
    t.answer(ans === q.dir);
    ui.blank();
    k += 1;
    await ctx.wait(160);
  }
  ui.progress(1);
  return t.result();
}

async function run(ctx, { method = 'corrected' } = {}) {
  ctx.keepAwake?.();
  const cal = await calibrate(ctx);
  const dpr = globalThis.devicePixelRatio || 1;
  const floor = floorLevel(cal.pxPerMm, dpr, ACUITY.distanceMm);
  await liveStep(ctx, {
    art: 'distance',
    title: 'Écran à 40 cm',
    text: method === 'corrected' ? 'Gardez vos lunettes de lecture si vous en portez. Tenez l’écran à 40 cm de vos yeux pendant tout le test.' : 'Retirez vos lunettes. Tenez l’écran à 40 cm de vos yeux pendant tout le test.',
    ok: 'Je suis à 40 cm',
    say: 'Tenez l’écran à quarante centimètres de vos yeux.',
  });
  let ui = chartUI(ctx, { title: 'Entraînement' });
  await practice(ctx, ui, heightMm(1.0, ACUITY.distanceMm) * cal.pxPerMm);
  ui.close();

  await liveStep(ctx, { art: 'eyecover', title: 'Couvrez l’œil gauche', text: 'Avec la paume, sans appuyer. Gardez les deux yeux ouverts derrière la main.', ok: 'C’est fait', say: 'Couvrez votre œil gauche avec la paume.' });
  ui = chartUI(ctx, { title: 'Œil droit' });
  const right = await testEye(ctx, ui, { eye: 'Œil droit', pxPerMm: cal.pxPerMm, floor });
  ui.close();

  await liveStep(ctx, { art: 'eyecover', title: 'Changez d’œil : couvrez l’œil droit', text: 'Même distance, même geste.', ok: 'C’est fait', say: 'Couvrez maintenant votre œil droit.' });
  ui = chartUI(ctx, { title: 'Œil gauche' });
  const left = await testEye(ctx, ui, { eye: 'Œil gauche', pxPerMm: cal.pxPerMm, floor });
  ui.close();
  ctx.beep(1100, 90);

  return {
    method,
    raw: { right, left, calibration: { pxPerMm: cal.pxPerMm, at: cal.at }, dpr, floorLogMAR: floor / 10, distanceMm: ACUITY.distanceMm },
    ...analyzeAcuity({ right, left }),
  };
}

export default {
  id: 'vision.near-acuity',
  domain: 'vision',
  title: 'Acuité visuelle de près',
  short: 'Dans quel sens pointe le E\u00a0? Un œil après l’autre, à 40\u00a0cm.',
  protocolVersion: '1.0.0',
  duration: '4 min',
  sensors: ['Écran calibré'],
  measures: ['Œil droit', 'Œil gauche', 'Écart entre les yeux', 'Équivalent en /10'],
  why: 'La vue de près baisse avec l’âge et peut changer d’un œil à l’autre sans qu’on s’en rende compte, car l’autre œil compense. Mesurer chaque œil séparément, dans les mêmes conditions, permet de voir une évolution tôt.',
  evidence: {
    grade: 'B',
    why: 'La planche à progression logarithmique, notée lettre par lettre, est la méthode de référence des études cliniques. Sur téléphone, la distance est tenue à la main et la taille dépend du calibrage : la version KŌMØ n’a pas encore été comparée à un examen en cabinet.',
  },
  safety: null,
  guide: [
    { art: 'card', title: 'Une carte au format carte bancaire', text: 'Carte bancaire, carte Vitale ou carte d’identité : elle sert à mesurer votre écran. Une seule fois par téléphone.' },
    { art: 'light', title: 'Écran lumineux, pièce éclairée', text: 'Montez la luminosité de l’écran au maximum et coupez le mode nuit. Évitez les reflets.' },
    { art: 'distance', title: 'À 40 cm de vos yeux', text: 'Mesurez une fois 40 cm au mètre ruban entre vos yeux et l’écran, et gardez cette distance.' },
    { art: 'eyecover', title: 'Un œil après l’autre', text: 'Vous couvrirez un œil avec la paume, sans appuyer, puis l’autre.' },
    { art: 'swipe', title: 'Dans quel sens pointe le E ?', text: 'Glissez le doigt dans le sens des branches du E, ou touchez la flèche. Si vous hésitez, devinez : c’est prévu. Si vous ne voyez rien, touchez « ? ».' },
  ],
  methods: [
    { value: 'corrected', label: 'Avec ma correction pour lire', text: 'Lunettes ou lentilles de près si vous en portez. Choisissez aussi cette option si vous n’en portez pas.', primary: true },
    { value: 'uncorrected', label: 'Sans mes lunettes', text: 'Pour suivre votre vue sans correction. Comparée seulement aux autres mesures sans lunettes.' },
  ],
  limits: [
    'La distance compte : à 36 cm au lieu de 40, le score paraît meilleur d’environ une demi-ligne.',
    'La luminosité de l’écran et l’éclairage changent le résultat : comparez des mesures faites avec le même téléphone, dans la même pièce.',
    'Ce test ne remplace pas un examen chez l’ophtalmologiste ou l’orthoptiste. Il ne détecte ni glaucome, ni maladie de la rétine.',
    'La finesse de l’écran limite les plus petites tailles : si vous les lisez toutes, le résultat est plafonné.',
  ],
  references: [
    { label: 'Bailey I.L. & Lovie J.E. (1976). New design principles for visual acuity letter charts. American Journal of Optometry and Physiological Optics, 53(11), 740–745.', url: 'https://pubmed.ncbi.nlm.nih.gov/998716/' },
    { label: 'Beck R.W. et al. (2003). A computerized method of visual acuity testing: adaptation of the Early Treatment of Diabetic Retinopathy Study testing protocol. American Journal of Ophthalmology, 135(2), 194–205.', url: 'https://doi.org/10.1016/S0002-9394(02)01825-1' },
  ],
  run,
};
