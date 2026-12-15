// Domaine 6 — Respiration et voix.
import { respiration, ALGO_VERSION as MOTION } from '../signal/motion.js';
import { maxPhonationTime, speechMetrics, voiceQuality, ALGO_VERSION as AUDIO } from '../signal/audio.js';
import { PASSAGES } from '../runners/vision.js';
import { metric, IOS, SAME_DEVICE } from './common.js';

const QUIET = ['Pièce calme : fenêtres fermées, télévision, musique et ventilation coupées.', 'Téléphone posé ou tenu à environ 20 cm de la bouche, toujours à la même distance.'];
const words = t => t.split(/\s+/).filter(Boolean).length;

const ext = (definition, comparator) => ({ definition, sensor: 'Aucun capteur du téléphone : valeur saisie depuis un appareil ou un compte rendu.', feasibility: 'Impossible avec le téléphone seul (niveau E).', algorithm: 'Aucun.', comparator, validity: 'Dépend de l’appareil et de la qualité de l’effort.', limits: 'KŌMØ n’interprète pas ces valeurs.', ios: IOS.none });

export default [
  {
    id: 'r.rate', domain: 'respiratory', title: 'Fréquence respiratoire au repos', short: 'Téléphone posé sur le ventre', level: 'B', kind: 'measured', minutes: 1.5, type: 'motion', needs: ['motion'], algo: MOTION, alsoIn: ['sleep'],
    setup: ['Allongez-vous sur le dos, au calme.', 'Posez le téléphone à plat sur le ventre, au niveau du nombril, écran vers le haut.'],
    motion: {
      placement: 'Téléphone à plat sur le ventre.',
      phases: [
        { id: 'settle', label: 'Installation', text: 'Allongé sur le dos, téléphone sur le ventre. Respirez normalement.', say: 'Allongez-vous sur le dos, posez le téléphone sur le ventre, et respirez normalement, sans y penser.', dur: 10, still: true },
        { id: 'rest', label: 'Mesure', text: 'Respirez normalement, sans parler ni bouger.', say: 'La mesure commence. Respirez normalement.', dur: 60, end: 'Terminé' }
      ]
    },
    analyze({ u, marks }) {
      const r = respiration(u, marks['rest:start'], marks['rest:end']);
      return { values: { rate: r.rate, breaths: r.breaths, intervalCV: 100 * r.intervalCV, signal: r.quality }, flags: r.flags, quality: Math.min(1, r.quality * 2) };
    },
    metrics: [metric('rate', 'Fréquence respiratoire', 'resp/min', 1, { primary: true }), metric('intervalCV', 'Irrégularité des cycles', '%', 0, { level: 'D', kind: 'exploratory' })],
    fiche: { definition: 'Nombre de cycles respiratoires par minute au repos, allongé.', sensor: 'Accéléromètre du téléphone posé sur l’abdomen.', feasibility: 'Faisable seul.', protocol: '10 s d’installation, 60 s de mesure, respiration spontanée.', raw: 'Accélération 3 axes.', algorithm: 'Filtre 0,08–0,8 Hz, composante principale des trois axes, fréquence dominante du spectre (pic interpolé), comptage des cycles.', unit: 'respirations par minute', comparator: 'Comptage visuel sur 60 s, ceinture thoracique ou capnographie.', validity: 'Le mouvement abdominal est bien capté par un accéléromètre posé ; algorithme KŌMØ non validé.', confounders: 'Parole, mouvements, respiration volontairement contrôlée, position.', limits: SAME_DEVICE, ios: IOS.motion }
  },
  {
    id: 'r.mpt', domain: 'respiratory', title: 'Temps maximal de phonation', short: '« Aaa » le plus longtemps possible', level: 'B', kind: 'measured', minutes: 2, type: 'mic', needs: ['mic'], setup: QUIET, algo: AUDIO,
    safety: 'Arrêtez si vous avez la tête qui tourne.',
    mic: { trials: 3, text: 'Inspirez profondément puis tenez un « aaa » le plus longtemps possible, à voix normale.', say: 'Après le bip, inspirez profondément puis dites « aaa » le plus longtemps possible, d’une voix normale et confortable.', during: 'Tenez le « aaa »…', dur: 45, tap: 'J’ai fini' },
    analyze({ takes }) {
      const r = takes.map(t => maxPhonationTime(t.x, t.sr));
      const ok = r.filter(x => Number.isFinite(x.mpt));
      const best = ok.reduce((b, x) => (x.mpt > (b?.mpt ?? -1) ? x : b), null);
      return { values: { mpt: best?.mpt ?? NaN, trials: ok.length, f0: best?.f0Mean, snr: best?.snr }, flags: [...new Set(r.flatMap(x => x.flags))], quality: best ? 1 : 0 };
    },
    metrics: [metric('mpt', 'Temps maximal de phonation (meilleur essai)', 's', 1, { primary: true })],
    fiche: { definition: 'Durée la plus longue d’une voyelle tenue après une inspiration maximale, sur trois essais.', sensor: 'Micro du téléphone.', feasibility: 'Faisable seul, au calme.', protocol: 'Mesure du bruit de la pièce, puis 3 essais séparés.', raw: 'Signal audio brut (non conservé), niveaux par trame.', algorithm: 'Rééchantillonnage 16 kHz, niveau par trame de 30 ms, détection du voisement (YIN), plus long segment voisé au-dessus du seuil (interruptions < 150 ms tolérées).', unit: 'secondes', comparator: 'Chronomètre manuel par un orthophoniste.', validity: 'Mesure clinique simple, influencée par la motivation et la technique. Détection automatique KŌMØ non validée.', confounders: 'Bruit, effort, apprentissage, intensité vocale.', limits: 'N’est pas une mesure de la fonction pulmonaire. ' + SAME_DEVICE, ios: IOS.mic }
  },
  {
    id: 'r.reading', domain: 'respiratory', title: 'Lecture à voix haute', short: 'Débit de parole et pauses respiratoires', level: 'B', kind: 'measured', minutes: 2, type: 'mic', needs: ['mic'], setup: QUIET, algo: AUDIO, alsoIn: ['cognitive'],
    mic: ctx => {
      const p = PASSAGES[(ctx.history?.length ?? 0) % PASSAGES.length];
      return { trials: 1, text: 'Lisez le texte à voix haute, à votre rythme habituel.', say: 'Après le bip, lisez le texte à voix haute, à votre rythme habituel. Touchez Terminé à la fin.', passage: { ...p, words: words(p.text) }, dur: 120 };
    },
    analyze({ takes, ctx }) {
      const p = PASSAGES[(ctx.history?.length ?? 0) % PASSAGES.length];
      const r = speechMetrics(takes[0].x, takes[0].sr, { words: words(p.text) });
      return { values: { wpm: r.wordsPerMinute, articulationRate: r.articulationRate, pauses: r.pauses, meanPause: r.meanPause, breathPauses: r.breathPauses, wordsPerBreath: r.wordsPerBreathGroup, phonationRatio: 100 * r.phonationRatio }, conditions: { passage: p.title }, flags: r.flags, quality: r.ok ? 1 : 0.5 };
    },
    metrics: [metric('wpm', 'Débit de lecture', 'mots/min', 0, { primary: true }), metric('breathPauses', 'Pauses de plus de 0,4 s', '', 0, { level: 'D', kind: 'exploratory' }), metric('wordsPerBreath', 'Mots par groupe de souffle', '', 1, { level: 'D', kind: 'exploratory' }), metric('articulationRate', 'Vitesse d’articulation', 'syll/s', 1, { level: 'D', kind: 'exploratory' })],
    fiche: { definition: 'Débit de lecture à voix haute d’un court texte, nombre et durée des pauses.', sensor: 'Micro.', protocol: 'Un des trois textes KŌMØ (en alternance), lu à rythme habituel.', algorithm: 'Détection de la parole par seuil d’énergie (bruit de fond + 10 dB), pauses ≥ 250 ms, noyaux syllabiques (pics d’intensité voisés, méthode inspirée de De Jong et Wempe).', unit: 'mots/min, syllabes/s', comparator: 'Annotation manuelle de l’enregistrement.', validity: 'Débit global : prometteur. Syllabes et pauses respiratoires : exploratoires. Les trois textes ne sont pas équivalents de façon démontrée.', confounders: 'Familiarité du texte, vue, bruit, accent.', limits: SAME_DEVICE, ios: IOS.mic, refs: 'De Jong NH, Wempe T. Praat script to detect syllable nuclei and measure speech rate automatically. Behav Res Methods. 2009.' }
  },
  {
    id: 'r.voice', domain: 'respiratory', title: 'Qualité de la voix', short: 'Voyelle tenue', level: 'D', kind: 'exploratory', minutes: 1, type: 'mic', needs: ['mic'], setup: QUIET, algo: AUDIO,
    mic: { trials: 1, text: 'Tenez un « aaa » d’une voix normale pendant 5 secondes.', say: 'Après le bip, dites « aaa » d’une voix normale et confortable, pendant cinq secondes.', during: 'Tenez le « aaa »…', dur: 7 },
    analyze({ takes }) {
      const r = voiceQuality(takes[0].x, takes[0].sr);
      return { values: { f0: r.f0, jitter: r.jitter, shimmer: r.shimmer, hnr: r.hnr }, flags: r.flags, quality: r.ok ? 1 : 0.3 };
    },
    metrics: [metric('f0', 'Fréquence fondamentale', 'Hz', 0, { primary: true }), metric('jitter', 'Jitter local', '%', 2), metric('shimmer', 'Shimmer local', '%', 1), metric('hnr', 'Rapport harmoniques / bruit', 'dB', 1)],
    fiche: { definition: 'Hauteur moyenne et indices de perturbation d’une voyelle tenue.', sensor: 'Micro.', protocol: '5 s de « a » tenu, partie centrale analysée (jusqu’à 3 s).', algorithm: 'F0 par YIN ; jitter et shimmer locaux sur pics de cycles affinés par interpolation ; HNR par autocorrélation normalisée.', unit: 'Hz, %, dB', comparator: 'Logiciel d’analyse acoustique de référence avec micro de mesure.', validity: 'Ces indices sont très sensibles au micro, à la compression et au bruit ; non validés sur téléphone. La voix n’est jamais utilisée pour déduire un état psychologique.', limits: 'Exploratoire.', ios: IOS.mic }
  },
  {
    id: 'r.pef', domain: 'respiratory', title: 'Débit expiratoire de pointe', short: 'Saisie depuis un débitmètre', level: 'E', kind: 'external', minutes: 2, type: 'entry',
    guide: ['Debout, débitmètre remis à zéro.', 'Inspirez à fond, soufflez le plus fort et le plus vite possible.', 'Trois essais ; notez la meilleure valeur.'],
    fields: [{ key: 'pef', label: 'Meilleur des 3 essais', unit: 'L/min', min: 50, max: 900 }, { key: 'device', label: 'Débitmètre', type: 'text', optional: true, condition: true }],
    metrics: [metric('pef', 'Débit expiratoire de pointe', 'L/min', 0, { primary: true })],
    fiche: ext('Débit expiratoire maximal mesuré par un débitmètre de pointe.', 'Spirométrie.')
  },
  {
    id: 'r.spiro', domain: 'respiratory', title: 'Spirométrie (compte rendu)', short: 'VEMS, CVF', level: 'E', kind: 'external', minutes: 2, type: 'entry',
    fields: [{ key: 'fev1', label: 'VEMS', unit: 'L', min: 0.3, max: 7, step: 0.01 }, { key: 'fvc', label: 'CVF', unit: 'L', min: 0.5, max: 9, step: 0.01 }, { key: 'date', label: 'Date', type: 'date', condition: true }],
    compute: v => ({ ratio: v.fev1 / v.fvc }),
    metrics: [metric('fev1', 'VEMS', 'L', 2, { primary: true }), metric('fvc', 'CVF', 'L', 2), metric('ratio', 'VEMS / CVF', '', 2, { kind: 'computed' })],
    fiche: ext('Volumes mesurés par spirométrie chez un professionnel ou avec un spiromètre validé.', 'Spirométrie selon les standards ATS/ERS.')
  }
];
