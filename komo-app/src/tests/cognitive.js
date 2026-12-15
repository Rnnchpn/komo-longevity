// Domaine 4 — Cognition.
import { median, mean, std, cv } from '../signal/dsp.js';
import { steadyWalk, ALGO_VERSION as MOTION } from '../signal/motion.js';
import * as cog from '../runners/cognitive.js';
import { metric, CHEST, IOS, SAME_DEVICE } from './common.js';

const RT = 'Temps de réaction mesuré entre l’affichage du stimulus (image suivante affichée) et le toucher. Latences d’écran et de toucher propres à chaque appareil (souvent plusieurs dizaines de ms) : comparaison sur le même appareil uniquement.';
const TOUCH_SETUP = ['Assis, appareil posé à plat ou tenu dans une main, au calme.', 'Utilisez toujours la même main et le même doigt.'];

const rtScore = res => {
  const rts = res.rts;
  return {
    values: { median: median(rts), mean: mean(rts), sd: std(rts), cv: 100 * cv(rts), errors: res.errors, omissions: res.omissions, falseStarts: res.falseStarts, valid: rts.length },
    flags: rts.length < 10 ? ['trop_peu_de_reponses_valides'] : [], quality: rts.length >= 10 ? 1 : 0.4
  };
};

export default [
  {
    id: 'co.srt', domain: 'cognitive', title: 'Temps de réaction simple', short: 'Vitesse de réaction', level: 'B', kind: 'measured', minutes: 1.5, type: 'custom', run: cog.reaction, needs: ['touch'], setup: TOUCH_SETUP,
    task: { mode: 'simple', trials: 20, practice: 3, isi: [1, 3], instructions: ['Touchez la zone dès qu’elle s’allume.', 'Ne touchez pas avant : ce serait un faux départ.', '3 essais d’entraînement, puis 20 essais.'], score: rtScore },
    metrics: [metric('median', 'Temps de réaction (médiane)', 'ms', 0, { primary: true }), metric('cv', 'Variabilité', '%', 0), metric('falseStarts', 'Faux départs', '', 0)],
    fiche: { definition: 'Délai entre l’apparition d’un signal visuel et le toucher de l’écran.', sensor: 'Écran tactile et horloge du navigateur.', feasibility: 'Faisable seul.', protocol: '3 essais d’entraînement, 20 essais, intervalle aléatoire de 1 à 3 s ; réponses < 100 ms comptées comme faux départs.', raw: 'Temps de chaque essai.', algorithm: 'Médiane des temps valides ; coefficient de variation.', unit: 'ms', comparator: 'Boîtier de réponse chronométré.', validity: RT, confounders: 'Fatigue, somnolence, caféine, main utilisée, appareil, mode économie d’énergie.', limits: SAME_DEVICE, ios: IOS.touch, refs: 'Deary IJ, Liewald D, Nissan J. A free, easy-to-use, computer-based simple and four-choice reaction time programme: the Deary-Liewald reaction time task. Behav Res Methods. 2011.' }
  },
  {
    id: 'co.crt', domain: 'cognitive', title: 'Temps de réaction à choix', short: 'Vitesse de décision', level: 'B', kind: 'measured', minutes: 2, type: 'custom', run: cog.reaction, needs: ['touch'], setup: TOUCH_SETUP,
    task: { mode: 'choice', trials: 20, practice: 3, isi: [1, 2.5], instructions: ['Quatre cases : l’une s’allume.', 'Touchez la case allumée le plus vite possible.'], score: rtScore },
    metrics: [metric('median', 'Temps de réaction (médiane)', 'ms', 0, { primary: true }), metric('errors', 'Erreurs', '', 0), metric('cv', 'Variabilité', '%', 0)],
    fiche: { definition: 'Temps de réaction quand il faut choisir parmi quatre réponses.', sensor: 'Écran tactile.', protocol: '20 essais, 4 cases.', algorithm: 'Médiane des réponses justes ; erreurs comptées.', unit: 'ms', comparator: 'Boîtier de réponse.', validity: RT, confounders: 'Taille de l’écran (distance entre cases), main, fatigue.', limits: SAME_DEVICE, ios: IOS.touch, refs: 'Deary IJ, Liewald D, Nissan J. Behav Res Methods. 2011.' }
  },
  {
    id: 'co.gonogo', domain: 'cognitive', title: 'Go / No-go', short: 'Inhibition de la réponse', level: 'B', kind: 'measured', minutes: 2, type: 'custom', run: cog.reaction, needs: ['touch'], setup: TOUCH_SETUP,
    task: { mode: 'gonogo', trials: 40, practice: 4, isi: [0.8, 1.6], feedback: false, instructions: ['Un rond vert : touchez vite.', 'Un rond rouge : ne touchez pas.'], score: res => ({ values: { median: median(res.rts), commissions: res.commissions, commissionRate: (100 * res.commissions) / Math.max(1, res.nogo ?? 0), omissions: res.omissions }, flags: [], quality: 1 }) },
    metrics: [metric('commissionRate', 'Touches sur rouge', '%', 0, { primary: true }), metric('median', 'Temps de réaction (vert)', 'ms', 0), metric('omissions', 'Oublis (vert)', '', 0)],
    fiche: { definition: 'Capacité à retenir une réponse automatique : 75 % de signaux « go », 25 % de « no-go ».', sensor: 'Écran tactile.', protocol: '40 essais, réponse attendue en moins de 800 ms.', algorithm: 'Taux d’erreurs de commission, omissions, médiane des temps sur « go ».', unit: '%, ms', comparator: 'Version de laboratoire.', validity: 'Paradigme classique en neuropsychologie ; version KŌMØ non validée. ' + RT, limits: SAME_DEVICE, ios: IOS.touch }
  },
  {
    id: 'co.pvt', domain: 'cognitive', title: 'Vigilance (3 minutes)', short: 'Attention soutenue', level: 'B', kind: 'measured', minutes: 3.5, type: 'custom', run: cog.reaction, needs: ['touch'], setup: TOUCH_SETUP, alsoIn: ['sleep'],
    task: { mode: 'pvt', duration: 180, practice: 0, isi: [1, 4], instructions: ['Un compteur démarre à l’écran à des moments imprévisibles.', 'Touchez l’écran dès qu’il démarre, pendant 3 minutes.'], score: res => {
      const rts = res.rts;
      return { values: { median: median(rts), lapses: rts.filter(r => r >= 355).length + res.omissions, falseStarts: res.falseStarts, speed: mean(rts.map(r => 1000 / r)) }, flags: rts.length < 20 ? ['trop_peu_de_reponses'] : [], quality: 1 };
    } },
    metrics: [metric('lapses', 'Inattentions (≥ 355 ms)', '', 0, { primary: true }), metric('median', 'Temps de réaction (médiane)', 'ms', 0), metric('speed', 'Vitesse de réponse moyenne (1/TR)', '/s', 2), metric('falseStarts', 'Faux départs', '', 0)],
    fiche: { definition: 'Test de vigilance psychomotrice de 3 minutes : réagir à un compteur qui démarre à intervalles aléatoires.', sensor: 'Écran tactile.', protocol: '3 min, intervalles 1 à 4 s ; inattention = réponse ≥ 355 ms (seuil de la version courte de 3 min) ou absence de réponse.', algorithm: 'Nombre d’inattentions, médiane, vitesse moyenne 1/TR.', unit: 'nombre, ms, 1/s', comparator: 'PVT de référence sur boîtier dédié.', validity: 'PVT : mesure sensible à la privation de sommeil. Seuil de 355 ms défini pour un matériel de référence ; les latences de l’appareil le décalent. ' + RT, limits: SAME_DEVICE, ios: IOS.touch, refs: 'Dinges DF, Powell JW. Microcomputer analyses of performance on a portable, simple visual RT task during sustained operations. Behav Res Methods Instrum Comput. 1985. — Basner M, Mollicone D, Dinges DF. Validity and sensitivity of a brief psychomotor vigilance test (PVT-B) to total and partial sleep deprivation. Acta Astronaut. 2011.' }
  },
  {
    id: 'co.stroop', domain: 'cognitive', title: 'Stroop couleurs', short: 'Contrôle de l’attention', level: 'B', kind: 'measured', minutes: 3, type: 'custom', run: cog.stroop, needs: ['touch', 'color'], setup: TOUCH_SETUP,
    metrics: [metric('interference', 'Effet d’interférence', 'ms', 0, { primary: true }), metric('incongruent', 'Temps, mots incongruents', 'ms', 0), metric('congruent', 'Temps, mots congruents', 'ms', 0), metric('accuracy', 'Exactitude', '%', 0)],
    fiche: { definition: 'Différence de temps pour nommer la couleur de l’encre quand le mot désigne une autre couleur.', sensor: 'Écran tactile.', protocol: '48 essais (24 congruents, 24 incongruents), réponse par touche de couleur.', algorithm: 'Médianes des temps justes par condition ; interférence = incongruent − congruent.', unit: 'ms, %', comparator: 'Stroop papier ou informatisé de laboratoire.', validity: 'Effet Stroop robuste ; version tactile KŌMØ non validée. Non utilisable en cas de trouble de la vision des couleurs.', limits: SAME_DEVICE, ios: IOS.touch, refs: 'Stroop JR. Studies of interference in serial verbal reactions. J Exp Psychol. 1935.' }
  },
  {
    id: 'co.digitspan', domain: 'cognitive', title: 'Empan de chiffres', short: 'Mémoire de travail verbale', level: 'B', kind: 'measured', minutes: 4, type: 'custom', run: cog.digitSpan, needs: ['touch'], setup: TOUCH_SETUP,
    metrics: [metric('forward', 'Empan endroit', 'chiffres', 0, { primary: true }), metric('backward', 'Empan envers', 'chiffres', 0)],
    fiche: { definition: 'Plus longue suite de chiffres retenue et restituée dans l’ordre, puis dans l’ordre inverse.', sensor: 'Écran tactile.', protocol: 'Présentation visuelle d’un chiffre toutes les 1,05 s ; 2 essais par longueur ; arrêt après 2 échecs à la même longueur.', algorithm: 'Plus grande longueur réussie au moins une fois.', unit: 'nombre de chiffres', comparator: 'Empan de chiffres oral administré par un psychologue.', validity: 'Principe validé ; présentation visuelle et version KŌMØ non validées.', limits: 'Effet d’apprentissage à la répétition. ' + SAME_DEVICE, ios: IOS.touch }
  },
  {
    id: 'co.corsi', domain: 'cognitive', title: 'Blocs de Corsi', short: 'Mémoire de travail visuo-spatiale', level: 'B', kind: 'measured', minutes: 3, type: 'custom', run: cog.corsi, needs: ['touch'], setup: TOUCH_SETUP,
    metrics: [metric('span', 'Empan visuo-spatial', 'blocs', 0, { primary: true })],
    fiche: { definition: 'Plus longue séquence de blocs allumés reproduite dans le bon ordre.', sensor: 'Écran tactile.', protocol: '9 blocs, 2 essais par longueur, arrêt après 2 échecs.', algorithm: 'Plus grande longueur réussie.', unit: 'nombre de blocs', comparator: 'Planche de Corsi physique.', validity: 'Principe validé ; version tactile non validée.', limits: SAME_DEVICE, ios: IOS.touch, refs: 'Kessels RP et al. The Corsi block-tapping task: standardization and normative data. Appl Neuropsychol. 2000.' }
  },
  {
    id: 'co.words', domain: 'cognitive', title: 'Liste de mots : apprentissage', short: 'Mémoire épisodique, reconnaissance immédiate', level: 'D', kind: 'exploratory', minutes: 2.5, type: 'custom', run: cog.wordsLearn, needs: ['touch'], setup: TOUCH_SETUP,
    metrics: [metric('score', 'Score de reconnaissance', '', 0, { primary: true }), metric('hits', 'Mots reconnus', '/10', 0), metric('falseAlarms', 'Fausses reconnaissances', '', 0)],
    fiche: { definition: 'Reconnaissance immédiate de 10 mots présentés deux fois, parmi des distracteurs proches.', sensor: 'Écran tactile.', protocol: '2 lectures de 10 mots (1,5 s chacun), puis reconnaissance parmi 20 mots. Trois listes alternées d’une passation à l’autre.', algorithm: 'Mots reconnus moins fausses reconnaissances.', unit: 'points', comparator: 'Tests de mémoire verbale validés (apprentissage de listes).', validity: 'Listes KŌMØ non validées (fréquence et équivalence des listes non contrôlées). Effet plafond probable.', limits: 'Exploratoire.', ios: IOS.touch }
  },
  {
    id: 'co.words.delayed', domain: 'cognitive', title: 'Liste de mots : rappel différé', short: 'Reconnaissance après un délai', level: 'D', kind: 'exploratory', minutes: 1.5, type: 'custom', run: cog.wordsDelayed, needs: ['touch'], requires: 'co.words',
    metrics: [metric('score', 'Score de reconnaissance différée', '', 0, { primary: true }), metric('hits', 'Mots reconnus', '/10', 0), metric('delay', 'Délai depuis l’apprentissage', 'min', 0, { kind: 'computed' })],
    fiche: { definition: 'Reconnaissance des 10 mots appris, après un délai (idéalement 10 à 20 minutes), parmi de nouveaux distracteurs.', sensor: 'Écran tactile.', protocol: 'À faire après « Liste de mots : apprentissage », dans les 24 heures ; signalé si le délai est inférieur à 8 minutes.', algorithm: 'Mots reconnus moins fausses reconnaissances.', unit: 'points', validity: 'Non validé.', limits: 'Exploratoire.', ios: IOS.touch }
  },
  {
    id: 'co.coding', domain: 'cognitive', title: 'Codage symboles-chiffres', short: 'Vitesse de traitement', level: 'B', kind: 'measured', minutes: 2.5, type: 'custom', run: cog.coding, needs: ['touch'], setup: TOUCH_SETUP,
    metrics: [metric('correct', 'Bonnes réponses en 90 s', '', 0, { primary: true }), metric('errors', 'Erreurs', '', 0)],
    fiche: { definition: 'Nombre de symboles convertis en chiffres en 90 secondes à l’aide d’une clé.', sensor: 'Écran tactile.', protocol: 'Clé de 9 symboles affichée en permanence ; 90 s.', algorithm: 'Réponses justes et erreurs.', unit: 'nombre', comparator: 'Digit Symbol Substitution Test papier.', validity: 'Le DSST est sensible aux changements cognitifs ; version tactile KŌMØ non validée.', limits: SAME_DEVICE, ios: IOS.touch, refs: 'Jaeger J. Digit Symbol Substitution Test: the case for sensitivity over specificity in neuropsychological testing. J Clin Psychopharmacol. 2018.' }
  },
  {
    id: 'co.trails', domain: 'cognitive', title: 'Parcours A et B', short: 'Flexibilité mentale', level: 'B', kind: 'measured', minutes: 3, type: 'custom', run: cog.trails, needs: ['touch'], setup: TOUCH_SETUP,
    metrics: [metric('timeB', 'Temps, parcours B', 's', 1, { primary: true }), metric('timeA', 'Temps, parcours A', 's', 1), metric('ratioBA', 'Rapport B / A', '', 2, { kind: 'computed' }), metric('errorsB', 'Erreurs, parcours B', '', 0)],
    fiche: { definition: 'Temps pour relier dans l’ordre 20 ronds numérotés (A), puis en alternant chiffres et lettres (B).', sensor: 'Écran tactile.', protocol: 'Disposition aléatoire, 20 ronds par parcours ; chronomètre du premier au dernier rond.', algorithm: 'Temps, erreurs, rapport et différence B − A.', unit: 's', comparator: 'Trail Making Test papier.', validity: 'Principe validé ; version tactile à 20 ronds (25 sur papier) non équivalente aux normes papier.', limits: 'Taille d’écran : faire le test toujours sur le même appareil.', ios: IOS.touch, refs: 'Reitan RM. Validity of the Trail Making Test as an indicator of organic brain damage. Percept Mot Skills. 1958.' }
  },
  {
    id: 'co.track', domain: 'cognitive', title: 'Poursuite au doigt', short: 'Coordination visuo-motrice', level: 'D', kind: 'exploratory', minutes: 1, type: 'custom', run: cog.tracking, needs: ['touch'], setup: TOUCH_SETUP, alsoIn: ['neuromotor'],
    metrics: [metric('error', 'Écart moyen au point', '% largeur', 1, { primary: true }), metric('errorMm', 'Écart moyen au point', 'mm', 1), metric('onTarget', 'Temps sur la cible', '%', 0)],
    fiche: { definition: 'Précision du suivi au doigt d’un point mobile pendant 30 s.', sensor: 'Écran tactile.', protocol: '30 s, trajectoire pseudo-aléatoire qui accélère.', algorithm: 'Distance moyenne doigt-cible ; en mm si l’écran est calibré.', unit: '% de largeur, mm', validity: 'Non validé.', limits: 'Exploratoire.', ios: IOS.touch }
  },
  {
    id: 'co.dual', domain: 'cognitive', title: 'Marche et calcul (double tâche)', short: 'Coût de la double tâche sur la marche', level: 'D', kind: 'exploratory', minutes: 3, type: 'motion', needs: ['motion', 'space'], alsoIn: ['motion'],
    setup: ['Un couloir ou un trottoir dégagé.'], safety: 'Marchez à une allure sûre ; arrêtez si vous perdez l’équilibre.', algo: MOTION,
    motion: () => {
      const start = 80 + Math.floor(Math.random() * 20);
      return {
        placement: CHEST,
        phases: [
          { id: 'prep', label: 'Installation', text: 'Debout, téléphone contre la poitrine, bras croisés.', say: 'Téléphone contre la poitrine, bras croisés. Ne bougez plus.', dur: 3, still: true },
          { id: 'single', label: 'Marche seule', text: 'Marchez à votre allure habituelle.', say: 'Au signal, marchez à votre allure habituelle pendant trente secondes.', countdown: 3, go: 'Partez', dur: 30, end: 'Arrêtez-vous' },
          { id: 'dual', label: 'Marche et calcul', text: `Marchez en comptant à voix haute à rebours de 3 en 3 à partir de ${start}.`, say: `Maintenant, marchez en comptant à voix haute, à rebours, de trois en trois, à partir de ${start}.`, countdown: 3, go: 'Partez', dur: 30, end: 'Arrêtez-vous' }
        ]
      };
    },
    analyze({ u, marks }) {
      const a = steadyWalk(u, marks['single:start'], marks['single:end']), b = steadyWalk(u, marks['dual:start'], marks['dual:end']);
      return { values: { cadenceSingle: a.cadence, cadenceDual: b.cadence, cost: (100 * (a.cadence - b.cadence)) / a.cadence }, flags: [...a.flags, ...b.flags], quality: a.ok && b.ok ? 1 : 0.4 };
    },
    metrics: [metric('cost', 'Coût de la double tâche (cadence)', '%', 0, { primary: true }), metric('cadenceSingle', 'Cadence, marche seule', 'pas/min', 0), metric('cadenceDual', 'Cadence, marche et calcul', 'pas/min', 0)],
    fiche: { definition: 'Baisse relative de la cadence de marche quand une tâche de calcul mental est ajoutée.', sensor: 'Accéléromètre contre le sternum.', protocol: '30 s de marche seule puis 30 s en comptant à rebours de 3 en 3 à voix haute.', algorithm: 'Cadence sur la partie stable de chaque phase ; coût = (simple − double) / simple.', unit: '%', comparator: 'Vitesse de marche en double tâche sur tapis instrumenté.', validity: 'Le coût de double tâche est étudié dans la littérature sur la marche ; la cadence n’est qu’une partie de l’effet (la vitesse n’est pas mesurée), et le calcul n’est pas enregistré.', limits: 'Exploratoire.', ios: IOS.motion }
  }
];
