// Vision · Sensibilité aux contrastes (protocole 1.0.0)
// Grands E (2,8° à 40 cm) de plus en plus pâles sur fond blanc, par triplets, contraste divisé par √2
// à chaque triplet (0,15 log). Règle de la planche de Pelli-Robson : arrêt quand 2 E sur 3 sont manqués,
// score = log CS du triplet le plus pâle lu à 2 sur 3. Les deux yeux ouverts.

import { CONTRAST, contrastLevels, createContrastTest, heightForDegrees, loadCalibration } from '../engine/optotype.js';
import { chartUI, liveStep, practice } from './vision-ui.js';

const fr = (x, d = 2) => x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });

export function analyzeContrast(res) {
  const flags = [];
  if (res.firstFailed) flags.push('Les premiers E, très contrastés, n’ont pas été reconnus : vérifiez la distance, la luminosité et vos lunettes.');
  const score = res.logCS ?? 0;
  const pct = 100 * 10 ** -score;
  return {
    result: {
      primary: {
        key: 'logcs',
        label: 'Sensibilité aux contrastes',
        value: score,
        unit: 'log CS',
        digits: 2,
        explain: `Vous distinguez encore un E à ${fr(pct, pct < 1 ? 2 : 1)} % de contraste. Plus le chiffre est haut, mieux vous voyez les formes pâles. Sur la planche papier de référence, seul un écart d’au moins 0,30 est considéré comme un vrai changement.`,
      },
      secondary: [
        { key: 'faintest', label: 'Contraste le plus faible lu', value: pct, unit: '%', digits: pct < 1 ? 2 : 1, direction: 'lower-better', explain: 'Différence de luminosité entre le E et le fond blanc.' },
        { key: 'triplets', label: 'Triplets réussis', value: res.triplets.filter((t) => t.correct >= 2).length, unit: `/ ${res.triplets.length}`, digits: 0, direction: 'higher-better', explain: res.floorReached ? `Limite de cet écran atteinte (${fr(res.screenMax)} log CS) : résultat plafonné.` : 'Arrêt au premier triplet où 2 E sur 3 ont été manqués.' },
      ],
      direction: 'higher-better',
    },
    quality: { valid: flags.length === 0, flags },
  };
}

async function run(ctx, { method = 'corrected' } = {}) {
  ctx.keepAwake?.();
  const pxPerMm = loadCalibration()?.pxPerMm || ((globalThis.innerWidth || 400) < 600 ? 6.0 : 4.5);
  const size = heightForDegrees(CONTRAST.degrees, CONTRAST.distanceMm) * pxPerMm;
  await liveStep(ctx, {
    art: 'distance',
    title: 'Écran à 40 cm, les deux yeux ouverts',
    text: 'Luminosité au maximum, mode nuit coupé. Les E vont devenir de plus en plus pâles : prenez votre temps, puis devinez si besoin.',
    ok: 'Commencer',
    say: 'Les E vont pâlir. Prenez votre temps, et devinez si vous hésitez.',
  });
  const levels = contrastLevels();
  const ui = chartUI(ctx, { title: 'Entraînement' });
  await practice(ctx, ui, size, 2);
  ui.setTitle('Contraste');
  const t = createContrastTest({ levels });
  let k = 0;
  while (!t.done) {
    const q = t.next();
    ui.progress(Math.min(0.95, k / (levels.length * 3)));
    ui.show(q.dir, size, `rgb(${q.gray},${q.gray},${q.gray})`);
    const ans = await ui.wait();
    t.answer(ans === q.dir);
    ui.blank();
    k += 1;
    await ctx.wait(220);
  }
  ui.close();
  ctx.beep(1100, 90);
  const res = t.result();
  return { method, raw: { ...res, pxPerMm, sizePx: Math.round(size), gamma: 2.2 }, ...analyzeContrast(res) };
}

export default {
  id: 'vision.contrast',
  domain: 'vision',
  title: 'Sensibilité aux contrastes',
  short: 'Des E de plus en plus pâles. Jusqu’où les voyez-vous ?',
  protocolVersion: '1.0.0',
  duration: '2 min',
  sensors: ['Écran'],
  measures: ['Contraste le plus faible lu', 'Sensibilité en log CS'],
  why: 'Voir les formes pâles compte au quotidien : marches, visages, conduite de nuit. La sensibilité aux contrastes peut baisser alors que l’acuité reste bonne, par exemple avec une cataracte qui débute.',
  evidence: {
    grade: 'B',
    why: 'La planche de Pelli-Robson est un test de référence. Sur téléphone, l’écran ne reproduit pas exactement les niveaux de gris de la planche imprimée : la version KŌMØ n’a pas été comparée à la planche, et les résultats ne se comparent qu’avec le même téléphone.',
  },
  safety: null,
  guide: [
    { art: 'light', title: 'Écran lumineux, pièce éclairée', text: 'Luminosité au maximum, mode nuit et adaptation automatique des couleurs coupés. Pas de reflet sur l’écran.' },
    { art: 'distance', title: 'À 40 cm, les deux yeux ouverts', text: 'Avec vos lunettes de lecture si vous en portez.' },
    { art: 'swipe', title: 'Le E va pâlir', text: 'Glissez dans le sens des branches, ou touchez la flèche. Quand vous hésitez, devinez : le test s’arrête de lui-même.' },
  ],
  methods: [
    { value: 'corrected', label: 'Avec ma correction pour lire', text: 'Ou sans lunettes si vous n’en portez pas.', primary: true },
    { value: 'uncorrected', label: 'Sans mes lunettes' },
  ],
  limits: [
    `Un écran 8 bits ne descend pas sous un certain contraste (environ ${fr(contrastLevels().at(-1)?.logCS ?? 2)} log CS avec un réglage d’écran standard) : au-delà, le résultat est plafonné.`,
    'La luminosité, le mode nuit, l’adaptation automatique des couleurs et les reflets modifient les contrastes affichés : gardez les mêmes réglages.',
    'Ce test ne pose aucun diagnostic. Une baisse durable mérite un avis d’ophtalmologiste.',
  ],
  references: [
    { label: 'Pelli D.G., Robson J.G. & Wilkins A.J. (1988). The design of a new letter chart for measuring contrast sensitivity. Clinical Vision Sciences, 2, 187–199.', url: 'https://precision-vision.com/wp-content/uploads/2021/10/b2f0f8ad-pelli-robson-instructions.pdf' },
    { label: 'Elliott D.B., Sanderson K. & Conkey A. (1990). The reliability of the Pelli-Robson contrast sensitivity chart. Ophthalmic and Physiological Optics, 10(1), 21–24.', url: 'https://doi.org/10.1111/j.1475-1313.1990.tb01100.x' },
  ],
  run,
};
