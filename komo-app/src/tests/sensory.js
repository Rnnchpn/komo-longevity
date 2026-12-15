// Domaine 15 — Fonctions sensorielles. Les tests de vision et d'audition y sont aussi rattachés (alsoIn).
import * as hr from '../runners/hearing.js';
import * as vis from '../runners/vision.js';
import { scale } from '../runners/questionnaire.js';
import { metric, IOS } from './common.js';

export default [
  {
    id: 'se.pitch', domain: 'sensory', title: 'Discrimination de hauteur', short: 'Lequel des deux sons est le plus aigu ?', level: 'D', kind: 'exploratory', minutes: 3, type: 'custom', run: hr.pitch, needs: ['headphones'], alsoIn: ['hearing'],
    setup: ['Casque ou écouteurs, volume confortable, pièce calme.'],
    metrics: [metric('dfHz', 'Plus petit écart perçu autour de 1000 Hz', 'Hz', 1, { primary: true }), metric('dfPercent', 'Écart relatif', '%', 2)],
    fiche: { definition: 'Plus petite différence de fréquence perçue entre deux sons purs proches de 1000 Hz.', sensor: 'Sortie audio et casque.', protocol: 'Choix forcé entre deux sons de 300 ms ; escalier 2-bas/1-haut sur l’écart (logarithmique) ; fréquence de base variant légèrement.', algorithm: 'Moyenne géométrique des 6 derniers renversements (≈ 71 % de réussite).', unit: 'Hz, %', comparator: 'Procédure psychoacoustique de laboratoire.', validity: 'Méthode classique ; forte influence de l’entraînement musical et de l’attention. Non validé.', limits: 'Exploratoire.', ios: IOS.audio }
  },
  {
    id: 'se.lines', domain: 'sensory', title: 'Orientation des lignes', short: 'Discrimination fine d’orientation', level: 'D', kind: 'exploratory', minutes: 3, type: 'custom', run: vis.orientation, needs: ['touch'], alsoIn: ['vision'],
    setup: ['Appareil à 40 cm, correction habituelle.'],
    metrics: [metric('threshold', 'Plus petite inclinaison perçue', '°', 1, { primary: true })],
    fiche: { definition: 'Plus petite inclinaison d’une ligne par rapport à une ligne verticale de référence, perçue lors d’une présentation brève (350 ms).', sensor: 'Écran.', protocol: 'Choix forcé gauche/droite ; escalier 2-bas/1-haut logarithmique.', algorithm: 'Moyenne géométrique des 6 derniers renversements.', unit: 'degrés', comparator: 'Tâche psychophysique de laboratoire.', validity: 'Limité par le crénelage des lignes à l’écran pour les très petits angles. Non validé.', limits: 'Exploratoire.', ios: IOS.touch }
  },
  {
    id: 'se.smell', domain: 'sensory', title: 'Odorat, goût et toucher', short: 'Questionnaire', level: 'C', kind: 'declared', minutes: 1.5, type: 'questionnaire',
    items: [
      { id: 'smell', type: 'vas', text: 'Comment jugez-vous votre odorat aujourd’hui ?', min: 0, max: 10, left: 'Aucun', right: 'Excellent' },
      { id: 'smellChange', type: 'scale', text: 'Votre odorat a-t-il changé ces derniers mois ?', options: scale(['Non', 'Un peu diminué', 'Très diminué', 'Les odeurs sont déformées']) },
      { id: 'taste', type: 'vas', text: 'Comment jugez-vous votre goût (sucré, salé, acide, amer) ?', min: 0, max: 10, left: 'Aucun', right: 'Excellent' },
      { id: 'numb', type: 'scale', text: 'Avez-vous des fourmillements ou une perte de sensibilité dans les pieds ou les mains ?', options: scale(['Jamais', 'Parfois', 'Souvent', 'En permanence']) }
    ],
    score: a => ({ smell: a.smell, smellChange: a.smellChange, taste: a.taste, numb: a.numb }),
    metrics: [metric('smell', 'Odorat perçu (0–10)', '', 0, { primary: true }), metric('taste', 'Goût perçu (0–10)', '', 0), metric('smellChange', 'Changement de l’odorat (0–3)', '', 0, { ref: v => (v >= 2 ? 'Une baisse importante ou une déformation de l’odorat mérite un avis médical.' : null) }), metric('numb', 'Fourmillements, perte de sensibilité (0–3)', '', 0)],
    fiche: { definition: 'Auto-évaluation de l’odorat, du goût et de la sensibilité des extrémités.', sensor: 'Aucun : le téléphone ne peut pas présenter d’odeurs, et la vibration n’est pas pilotable depuis Safari.', protocol: '4 questions.', algorithm: 'Réponses brutes.', unit: 'échelles', validity: 'L’auto-évaluation de l’odorat est peu sensible : beaucoup de baisses passent inaperçues. Non validé.', limits: 'Déclaratif.', ios: IOS.none }
  },
  {
    id: 'se.smelltest', domain: 'sensory', title: 'Test d’odorat avec un kit', short: 'Saisie du score d’un kit validé', level: 'E', kind: 'external', minutes: 1, type: 'entry',
    guide: ['Réalisez le test avec un kit d’identification d’odeurs validé selon sa notice, puis saisissez le score et le nom du kit.'],
    fields: [{ key: 'score', label: 'Odeurs correctement identifiées', min: 0, max: 40 }, { key: 'items', label: 'Nombre d’odeurs du kit', min: 1, max: 40 }, { key: 'kit', label: 'Nom du kit', type: 'text', condition: true }],
    compute: v => ({ percent: (100 * v.score) / v.items }),
    metrics: [metric('percent', 'Odeurs identifiées', '%', 0, { primary: true, kind: 'computed' }), metric('score', 'Score brut', '', 0)],
    fiche: { definition: 'Score d’identification d’odeurs obtenu avec un kit externe.', sensor: 'Aucun capteur du téléphone.', feasibility: 'Impossible avec le téléphone seul : des odeurs calibrées sont nécessaires.', algorithm: 'Pourcentage de réussite.', comparator: 'Sans objet.', validity: 'Celle du kit utilisé.', limits: 'Les scores de kits différents ne sont pas comparables.', ios: IOS.none }
  }
];
