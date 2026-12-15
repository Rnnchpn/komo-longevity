// Domaine 5 — Neuromoteur.
import { tremor, pronoSupination, ALGO_VERSION as MOTION } from '../signal/motion.js';
import * as nm from '../runners/neuromotor.js';
import { metric, IOS, SAME_DEVICE } from './common.js';

const FLAT = ['Téléphone posé à plat sur une table, assis confortablement.', 'Avant-bras posé sur la table.'];
const HANDS = s => (s === 'R' ? 'main droite' : 'main gauche');

export default [
  {
    id: 'n.tap', domain: 'neuromotor', title: 'Tapotement d’un doigt', short: 'Vitesse et régularité motrice fine', level: 'B', kind: 'measured', minutes: 1.5, type: 'custom', run: nm.tapping, needs: ['touch'], setup: FLAT,
    task: { mode: 'single', dur: 10, hands: ['R', 'L'] },
    metrics: [metric('rateR', 'Fréquence, main droite', 'tapes/s', 1, { primary: true }), metric('rateL', 'Fréquence, main gauche', 'tapes/s', 1), metric('itiCVR', 'Irrégularité, main droite', '%', 0), metric('itiCVL', 'Irrégularité, main gauche', '%', 0), metric('slowingR', 'Ralentissement en fin d’essai, droite', '%', 0, { level: 'D', kind: 'exploratory' }), metric('slowingL', 'Ralentissement en fin d’essai, gauche', '%', 0, { level: 'D', kind: 'exploratory' })],
    fiche: { definition: 'Nombre de tapes par seconde de l’index sur une cible, pendant 10 s, chaque main.', sensor: 'Écran tactile (horodatage des appuis).', feasibility: 'Faisable seul.', protocol: 'Téléphone à plat, compte à rebours, 10 s par main ; seuls les appuis sur la cible comptent.', raw: 'Horodatage et position de chaque appui.', algorithm: 'Fréquence, coefficient de variation des intervalles, ralentissement (dernier tiers vs premier tiers).', unit: 'tapes/s, %', comparator: 'Tapotement sur clavier ou tapping board de laboratoire.', validity: 'Principe classique de la motricité fine ; version tactile non validée. La fréquence maximale dépend de l’écran (taux d’échantillonnage du toucher).', confounders: 'Main dominante, fatigue, froid, taille de l’écran.', limits: SAME_DEVICE, ios: IOS.touch }
  },
  {
    id: 'n.alt', domain: 'neuromotor', title: 'Tapotement alterné', short: 'Deux doigts, deux cibles', level: 'B', kind: 'measured', minutes: 1.5, type: 'custom', run: nm.tapping, needs: ['touch'], setup: FLAT,
    task: { mode: 'alternate', dur: 10, hands: ['R', 'L'] },
    metrics: [metric('rateR', 'Alternances, main droite', '/s', 1, { primary: true }), metric('rateL', 'Alternances, main gauche', '/s', 1), metric('alternationErrorsR', 'Erreurs d’alternance, droite', '', 0), metric('alternationErrorsL', 'Erreurs d’alternance, gauche', '', 0)],
    fiche: { definition: 'Alternances par seconde entre deux cibles avec l’index et le majeur.', sensor: 'Écran tactile.', protocol: '10 s par main.', algorithm: 'Alternances correctes par seconde ; deux appuis successifs sur la même cible = erreur.', unit: '/s', validity: 'Non validé.', limits: SAME_DEVICE, ios: IOS.touch }
  },
  {
    id: 'n.bimanual', domain: 'neuromotor', title: 'Coordination des deux mains', short: 'Tapotement simultané', level: 'D', kind: 'exploratory', minutes: 1, type: 'custom', run: nm.tapping, needs: ['touch'], setup: FLAT,
    task: { mode: 'bimanual', dur: 10 },
    metrics: [metric('asynchrony', 'Décalage entre les mains (médiane)', 'ms', 0, { primary: true }), metric('synchrony', 'Appuis synchronisés', '%', 0), metric('pairRate', 'Paires par seconde', '/s', 1)],
    fiche: { definition: 'Décalage entre les deux index lors de tapes simultanées.', sensor: 'Écran tactile multipoint.', protocol: '10 s, un index sur chaque cible.', algorithm: 'Appariement des appuis gauche-droite à moins de 150 ms ; médiane du décalage.', unit: 'ms, %', validity: 'Non validé ; dépend de la gestion multipoint de l’écran.', limits: 'Exploratoire.', ios: IOS.touch }
  },
  {
    id: 'n.tremor', domain: 'neuromotor', title: 'Tremblement des mains', short: 'Au repos et bras tendu', level: 'D', kind: 'exploratory', minutes: 2.5, type: 'motion', needs: ['motion'], algo: MOTION,
    setup: ['Assis, téléphone tenu à plat dans la paume, écran vers le haut, sans le serrer.'],
    motion: {
      placement: 'Téléphone dans la paume.',
      phases: ['R', 'L'].flatMap(s => [
        { id: `rest${s}`, label: `Repos, ${HANDS(s)}`, text: `Main ${s === 'R' ? 'droite' : 'gauche'} posée sur la cuisse, téléphone dans la paume, détendue.`, say: `Posez la ${HANDS(s)} sur la cuisse, téléphone dans la paume. Détendez-vous et ne bougez plus.`, dur: 15, countdown: 3, go: 'Restez détendu', end: 'Bien' },
        { id: `post${s}`, label: `Bras tendu, ${HANDS(s)}`, text: 'Tendez le bras devant vous, à hauteur d’épaule, téléphone dans la paume.', say: 'Tendez le bras devant vous à hauteur d’épaule, paume vers le haut, et tenez.', dur: 15, countdown: 3, go: 'Tenez', end: 'Relâchez' }
      ])
    },
    analyze({ u, marks }) {
      const v = {}, flags = [];
      for (const s of ['R', 'L']) for (const c of ['rest', 'post']) {
        const r = tremor(u, marks[`${c}${s}:start`] + 2, marks[`${c}${s}:end`]);
        v[`${c}Amp${s}`] = r.amplitude * 1000; // m/s² → mm/s²
        v[`${c}Freq${s}`] = r.peakRatio > 0.25 ? r.frequency : NaN;
        if (r.peakRatio <= 0.25) flags.push(`pas_de_rythme_net_${c}${s}`);
      }
      return { values: v, flags, quality: 1 };
    },
    metrics: [
      metric('postAmpR', 'Intensité bras tendu, droite (3–12 Hz)', 'mm/s²', 0, { primary: true }), metric('postAmpL', 'Intensité bras tendu, gauche', 'mm/s²', 0),
      metric('restAmpR', 'Intensité au repos, droite', 'mm/s²', 0), metric('restAmpL', 'Intensité au repos, gauche', 'mm/s²', 0),
      metric('postFreqR', 'Fréquence dominante bras tendu, droite', 'Hz', 1), metric('postFreqL', 'Fréquence dominante bras tendu, gauche', 'Hz', 1)
    ],
    fiche: { definition: 'Intensité et fréquence des oscillations de la main de 3 à 12 Hz, au repos et bras tendu.', sensor: 'Accéléromètre et gyroscope du téléphone tenu dans la paume.', feasibility: 'Faisable seul.', protocol: '15 s par condition et par main ; 2 premières secondes ignorées.', raw: 'Accélération et vitesse angulaire 3 axes.', algorithm: 'Accélération linéaire filtrée 1–20 Hz, composante principale ; fréquence dominante 3–12 Hz (affichée seulement si le pic concentre plus de 25 % de la puissance) ; intensité RMS 3–12 Hz.', unit: 'mm/s², Hz', comparator: 'Accéléromètre de laboratoire, examen neurologique.', validity: 'Les accéléromètres de téléphone détectent les tremblements marqués ; la masse du téléphone modifie le tremblement et le tremblement physiologique est proche du bruit du capteur. Non validé.', confounders: 'Caféine, stress, fatigue, froid, appui de l’avant-bras.', limits: 'Exploratoire : ne distingue pas les causes et ne pose aucun diagnostic.', ios: IOS.motion }
  },
  {
    id: 'n.prono', domain: 'neuromotor', title: 'Retournements rapides de la main', short: 'Pronation-supination', level: 'B', kind: 'measured', minutes: 1.5, type: 'motion', needs: ['motion'], algo: MOTION,
    setup: ['Assis, coude au corps, téléphone tenu dans la main comme un plateau.'],
    motion: {
      placement: 'Téléphone dans la main.',
      phases: ['R', 'L'].map(s => ({ id: `prono${s}`, label: HANDS(s), text: `${HANDS(s)[0].toUpperCase()}${HANDS(s).slice(1)} : retournez la main paume en haut, paume en bas, le plus vite et le plus amplement possible.`, say: `Avec la ${HANDS(s)}, coude au corps, retournez la main le plus vite et le plus amplement possible, pendant dix secondes.`, dur: 10, countdown: 3, go: 'Partez', end: 'Stop' }))
    },
    analyze({ u, marks }) {
      const v = {};
      for (const s of ['R', 'L']) {
        const r = pronoSupination(u, marks[`prono${s}:start`] + 0.5, marks[`prono${s}:end`]);
        Object.assign(v, { [`rate${s}`]: r.rate, [`cycleCV${s}`]: 100 * r.cycleCV, [`amplitude${s}`]: r.amplitude, [`decrement${s}`]: r.decrement });
      }
      return { values: v, flags: [], quality: 1 };
    },
    metrics: [metric('rateR', 'Cycles par seconde, droite', '/s', 1, { primary: true }), metric('rateL', 'Cycles par seconde, gauche', '/s', 1), metric('amplitudeR', 'Amplitude, droite', '°', 0, { level: 'D', kind: 'exploratory' }), metric('amplitudeL', 'Amplitude, gauche', '°', 0, { level: 'D', kind: 'exploratory' }), metric('decrementR', 'Décrément d’amplitude, droite', '%', 0, { level: 'D', kind: 'exploratory' }), metric('decrementL', 'Décrément d’amplitude, gauche', '%', 0, { level: 'D', kind: 'exploratory' })],
    fiche: { definition: 'Fréquence, régularité et amplitude des mouvements rapides de pronation-supination de l’avant-bras.', sensor: 'Gyroscope du téléphone tenu en main.', protocol: '10 s par main, coude au corps.', algorithm: 'Axe de rotation principal, filtre 0,3–6 Hz, passages par zéro (cycles) ; amplitude par intégration ; décrément entre le premier et le dernier tiers.', unit: '/s, °, %', comparator: 'Capteur inertiel de recherche ; item 3.6 du MDS-UPDRS coté par un neurologue.', validity: 'Le gyroscope mesure bien la vitesse de rotation ; cadence prometteuse, amplitude et décrément exploratoires (dérive de l’intégration).', limits: SAME_DEVICE, ios: IOS.motion, refs: 'Goetz CG et al. Movement Disorder Society-sponsored revision of the Unified Parkinson’s Disease Rating Scale (MDS-UPDRS). Mov Disord. 2008.' }
  },
  {
    id: 'n.spiral', domain: 'neuromotor', title: 'Spirale', short: 'Tracé au doigt', level: 'D', kind: 'exploratory', minutes: 2, type: 'custom', run: nm.spiral, needs: ['touch'], setup: FLAT,
    task: { hands: ['R', 'L'] },
    metrics: [metric('deviationR', 'Écart au guide, droite', '% largeur', 1, { primary: true }), metric('deviationL', 'Écart au guide, gauche', '% largeur', 1), metric('deviationMmR', 'Écart au guide, droite', 'mm', 1), metric('deviationMmL', 'Écart au guide, gauche', 'mm', 1), metric('drawTremorR', 'Part 4–12 Hz du tracé, droite', '%', 0), metric('drawTremorL', 'Part 4–12 Hz du tracé, gauche', '%', 0)],
    fiche: { definition: 'Précision et oscillations du tracé d’une spirale d’Archimède suivie au doigt.', sensor: 'Écran tactile.', protocol: 'Spirale de 3 tours, du centre vers l’extérieur, chaque main.', algorithm: 'Écart radial au guide ; part de puissance 4–12 Hz de l’écart radial rééchantillonné à 60 Hz.', unit: '% largeur, mm, %', comparator: 'Spirale sur tablette graphique (analyse de Pullman).', validity: 'Non validé ; le doigt est moins précis qu’un stylet et l’échantillonnage du toucher limite l’analyse fréquentielle.', limits: 'Exploratoire.', ios: IOS.touch, refs: 'Pullman SL. Spiral analysis: a new technique for measuring tremor with a digitizing tablet. Mov Disord. 1998.' }
  }
];
