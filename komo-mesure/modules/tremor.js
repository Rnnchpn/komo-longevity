// Neuromoteur · Tremblement postural des mains (protocole 1.0.0)
// Assis, bras tendu devant soi à hauteur d'épaule, téléphone à plat dans la paume, 20 s par main.
// L'accéléromètre enregistre le tremblement ; on mesure l'amplitude efficace (cm/s²) entre 2 et 15 Hz,
// ce qui écarte les mouvements lents du bras, et la fréquence dominante entre 3 et 12 Hz. Aucune interprétation
// diagnostique : un tremblement physiologique, petit et rapide, existe chez tout le monde.

import { resampleMotion, sampleRate } from '../engine/motion.js';
import { powerSpectrum } from '../engine/ppg.js';
import { round } from '../engine/stats.js';
import { liveStep, prepare, countdown, liveStatus } from '../engine/ui.js';

export const PROTOCOL = {
  durationS: 20,
  settleS: 3,
  rateHz: 50,
  rmsBand: [2, 15],
  band: [3, 12],
  minSampleRateHz: 40,
  // Au-delà, le bras a bougé (paramètre KŌMØ, à régler sur de vrais appareils).
  maxRmsCm: 150,
};

// samples : [{ t, ax, ay, az }] pour une main, déjà limités à la fenêtre d'analyse.
// Spectre (fenêtre de Hann) de chaque axe sur la grille naturelle fs/N ; l'amplitude efficace de la bande
// 2–15 Hz se déduit de l'énergie du spectre (théorème de Parseval), ce qui écarte les mouvements lents du bras
// sans filtre approximatif. Le spectre est summé sur les trois axes : indépendant de l'orientation du téléphone.
export function analyzeHand(samples, p = PROTOCOL) {
  const rate = sampleRate(samples);
  const rs = resampleMotion(samples, p.rateHz);
  const n = rs.x.length;
  if (n < p.rateHz * 5) return { rmsCm: NaN, peakHz: NaN, rate };
  const step = p.rateHz / n;
  let wsum = 0;
  for (let i = 0; i < n; i += 1) wsum += (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1))) ** 2;
  const from = Math.ceil(p.rmsBand[0] / step) * step;
  let freqs = null;
  const total = [];
  for (const a of [rs.x, rs.y, rs.z]) {
    const s = powerSpectrum(a, p.rateHz, from, p.rmsBand[1], step);
    freqs = s.freqs;
    s.power.forEach((v, i) => { total[i] = (total[i] || 0) + v; });
  }
  const energy = total.reduce((a, b) => a + b, 0);
  const rmsCm = Math.sqrt((2 * energy) / (n * wsum)) * 100;
  let best = -1;
  freqs.forEach((f, i) => { if (f >= p.band[0] && f <= p.band[1] && (best < 0 || total[i] > total[best])) best = i; });
  return { rmsCm, peakHz: best >= 0 ? freqs[best] : NaN, rate };
}

export function analyzeTremor({ right, left }, p = PROTOCOL) {
  const flags = [];
  for (const [name, hnd] of [['droite', right], ['gauche', left]]) {
    if (!(hnd.rate >= p.minSampleRateHz)) flags.push(`Main ${name} : fréquence du capteur trop basse sur cet appareil.`);
    else if (!Number.isFinite(hnd.rmsCm)) flags.push(`Main ${name} : enregistrement trop court.`);
    else if (hnd.rmsCm > p.maxRmsCm) flags.push(`Main ${name} : le bras a bougé pendant la mesure. Recommencez en gardant le bras immobile.`);
  }
  const worst = Math.max(right.rmsCm, left.rmsCm);
  return {
    result: {
      primary: {
        key: 'tremor_max', label: 'Tremblement bras tendu · main la plus concernée', value: round(worst, 1), unit: 'cm/s²', digits: 1,
        explain: 'Intensité des petites secousses de la main tenue en l’air, mesurées par le téléphone. Tout le monde a un léger tremblement naturel. Suivez votre propre tendance : une hausse nette et durable mérite d’en parler à un médecin.',
      },
      secondary: [
        { key: 'tremor_right', label: 'Main droite', value: round(right.rmsCm, 1), unit: 'cm/s²', digits: 1, direction: 'lower-better', explain: 'Amplitude efficace entre 2 et 15 Hz.' },
        { key: 'tremor_left', label: 'Main gauche', value: round(left.rmsCm, 1), unit: 'cm/s²', digits: 1, direction: 'lower-better', explain: 'Amplitude efficace entre 2 et 15 Hz.' },
        { key: 'freq_right', label: 'Fréquence dominante, droite', value: round(right.peakHz, 1), unit: 'Hz', digits: 1, direction: 'neutral', explain: 'Nombre d’oscillations par seconde du tremblement, entre 3 et 12 Hz.' },
        { key: 'freq_left', label: 'Fréquence dominante, gauche', value: round(left.peakHz, 1), unit: 'Hz', digits: 1, direction: 'neutral', explain: 'Même mesure pour la main gauche.' },
      ],
      direction: 'lower-better',
    },
    quality: { valid: flags.length === 0, flags },
  };
}

async function recordHand(ctx, rec, hand) {
  await liveStep(ctx, {
    art: 'arm',
    title: hand === 'right' ? 'Main droite' : 'Main gauche',
    text: 'Assis, bras tendu devant vous à hauteur d’épaule, téléphone à plat dans la paume, écran vers le haut. Ne serrez pas.',
    ok: 'Je suis prêt',
  });
  await prepare(ctx, { seconds: 3, art: 'arm', title: 'Tendez le bras', text: 'Gardez-le immobile, sans forcer.', say: 'Tendez le bras et gardez-le immobile.' });
  const startT = await countdown(ctx, { go: 'Tenez' });
  const status = liveStatus(ctx, { title: hand === 'right' ? 'Main droite' : 'Main gauche', big: String(PROTOCOL.durationS), unit: 's', bar: true, hint: 'Bras tendu, immobile. Respirez normalement.' });
  requestAnimationFrame(() => status.progress(0));
  for (let s = PROTOCOL.durationS - 1; s >= 0; s -= 1) {
    await ctx.wait(1000);
    status.set(String(s));
    status.progress((PROTOCOL.durationS - s) / PROTOCOL.durationS);
  }
  ctx.beep(880, 150);
  const from = startT + PROTOCOL.settleS * 1000;
  const to = startT + PROTOCOL.durationS * 1000 - 500;
  return rec.samples.filter((x) => x.t >= from && x.t <= to);
}

async function run(ctx) {
  const permission = await ctx.requestMotionPermission();
  if (permission !== 'granted') return { aborted: true, reason: 'Accès aux capteurs de mouvement refusé.' };
  const rec = ctx.recordMotion();
  const rightS = await recordHand(ctx, rec, 'right');
  ctx.say('Reposez le bras. Main gauche maintenant.');
  const leftS = await recordHand(ctx, rec, 'left');
  rec.stop();
  ctx.say('Terminé.');
  const right = analyzeHand(rightS);
  const left = analyzeHand(leftS);
  const pack = (arr) => arr.map((s) => [round(s.t, 1), round(s.ax, 4), round(s.ay, 4), round(s.az, 4)]);
  return { method: 'sensor', raw: { right: pack(rightS), left: pack(leftS) }, ...analyzeTremor({ right, left }) };
}

export default {
  id: 'neuromotor.tremor',
  domain: 'neuromotor',
  title: 'Tremblement des mains',
  short: 'Bras tendu, téléphone dans la main, 20 secondes par main.',
  protocolVersion: '1.0.0',
  duration: '2 min',
  sensors: ['Accéléromètre'],
  measures: ['Intensité du tremblement', 'Fréquence', 'Droite et gauche'],
  why: 'Le tremblement des mains varie avec la fatigue, le café, le stress, certains médicaments et parfois une maladie. Le mesurer toujours de la même façon permet de voir s’il change avec le temps, plutôt que de se fier à l’impression.',
  evidence: {
    grade: 'B',
    why: 'L’accéléromètre est un instrument reconnu pour mesurer l’intensité et la fréquence d’un tremblement, et le téléphone a été utilisé chez des patients atteints de Parkinson. La version KŌMØ, en population générale, n’a pas été validée ; la variation naturelle d’un jour à l’autre est importante.',
  },
  safety: null,
  guide: [
    { art: 'arm', title: 'Assis, bras tendu', text: 'Bras tendu devant vous à hauteur d’épaule, coude non appuyé. Le téléphone repose à plat dans la paume.' },
    { art: 'arm', title: '20 secondes par main', text: 'Main droite puis main gauche. Gardez le bras immobile et respirez normalement.' },
    { art: 'quiet', title: 'Dans les mêmes conditions', text: 'Même moment de la journée, sans café ni effort juste avant : le tremblement varie beaucoup selon ces facteurs.' },
  ],
  methods: null,
  limits: [
    'L’accéléromètre capte aussi les mouvements du bras et la rotation du téléphone : un bras qui fatigue augmente le chiffre.',
    'Le tremblement fluctue beaucoup d’une heure et d’un jour à l’autre : seule une tendance sur plusieurs mesures a du sens.',
    'Cette mesure ne distingue pas les types de tremblement et ne pose aucun diagnostic.',
  ],
  references: [
    { label: 'Elble R.J. & McNames J. (2016). Using portable transducers to measure tremor severity. Tremor and Other Hyperkinetic Movements, 6, 375.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4872171' },
    { label: 'Kostikis N., Hristu-Varsakelis D., Arnaoutoglou M. & Kotsavasiloglou C. (2015). A smartphone-based tool for assessing parkinsonian hand tremor. IEEE Journal of Biomedical and Health Informatics, 19(6), 1835–1842.', url: 'https://doi.org/10.1109/JBHI.2015.2471093' },
  ],
  run,
};
