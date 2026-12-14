// Catalogue des 15 domaines KŌMØ. Un domaine n'est jamais vide d'information :
// il dit ce qui est disponible, ce qui est prévu, et ce qui n'est pas faisable avec une application web.

import sitToStand from './sit-to-stand.js';
import gaitSpeed from './gait-speed.js';
import tapping from './tapping.js';
import reaction from './reaction.js';
import skin from './skin.js';
import nearAcuity from './vision-acuity.js';
import contrast from './vision-contrast.js';
import heartRate from './heart-rate.js';
import balance from './balance.js';
import tremor from './tremor.js';
import choiceReaction from './choice-reaction.js';
import spatialSpan from './spatial-span.js';
import voiceMpt from './voice-mpt.js';
import waistHeight from './waist-height.js';

export const MODULES = [
  skin, nearAcuity, contrast, heartRate,
  sitToStand, gaitSpeed, balance,
  tapping, tremor,
  reaction, choiceReaction, spatialSpan,
  voiceMpt, waistHeight,
];

export function moduleById(id) {
  return MODULES.find((m) => m.id === id) || null;
}

// status : 'available' | 'planned' | 'native' (application native requise) | 'excluded'
export const DOMAINS = [
  {
    id: 'motion', number: 1, name: 'Mouvement', tagline: 'Se lever, marcher, bouger ses articulations.',
    items: [
      { module: 'motion.sts5', status: 'available' },
      { module: 'motion.gait4m', status: 'available' },
      { title: 'Timed Up and Go', status: 'planned', note: 'Accéléromètre et gyroscope, même moteur que la vitesse de marche.' },
      { title: 'Amplitudes articulaires et posture', status: 'planned', note: 'Caméra et estimation de la pose ; protocole de cadrage à définir.' },
    ],
  },
  {
    id: 'cardiovascular', number: 2, name: 'Cœur', tagline: 'Fréquence cardiaque et récupération.',
    items: [
      { module: 'cardio.hr-rest', status: 'available' },
      { title: 'Récupération après un effort standardisé', status: 'planned', note: 'Fréquence cardiaque avant et après le test assis-debout.' },
      { title: 'Électrocardiogramme, pression artérielle', status: 'excluded', note: 'Niveau E : impossible sans appareil dédié.' },
    ],
  },
  {
    id: 'metabolic', number: 3, name: 'Silhouette et métabolisme', tagline: 'Taille, tour de taille, habitudes.',
    items: [
      { module: 'metabolic.whtr', status: 'available' },
      { title: 'Activité et sédentarité déclarées', status: 'planned', note: 'Questionnaire court (niveau C).' },
      { title: 'Glycémie, cholestérol, composition corporelle', status: 'excluded', note: 'Niveau E : impossible avec le seul téléphone.' },
    ],
  },
  {
    id: 'cognitive', number: 4, name: 'Cognition', tagline: 'Vitesse, attention, mémoire.',
    items: [
      { module: 'cognition.reaction', status: 'available' },
      { module: 'cognition.choice-rt', status: 'available' },
      { module: 'cognition.spatial-span', status: 'available' },
      { title: 'Mémoire verbale immédiate et différée', status: 'planned', note: 'Listes de mots à construire en français, sans reprendre un test protégé.' },
    ],
  },
  {
    id: 'neuromotor', number: 5, name: 'Neuromoteur', tagline: 'Rapidité et régularité des gestes fins.',
    items: [
      { module: 'neuromotor.tapping', status: 'available' },
      { module: 'neuromotor.tremor', status: 'available' },
    ],
  },
  {
    id: 'respiratory', number: 6, name: 'Respiration et voix', tagline: 'Souffle et phonation.',
    items: [
      { module: 'respiratory.mpt', status: 'available' },
      { title: 'Spirométrie', status: 'excluded', note: 'Niveau E : nécessite un spiromètre.' },
    ],
  },
  {
    id: 'sleep', number: 7, name: 'Sommeil et récupération', tagline: 'Régularité, qualité ressentie, vigilance.',
    items: [
      { title: 'Questionnaire de sommeil', status: 'planned', note: 'Niveau C. Licence des questionnaires validés à vérifier avant usage.' },
      { title: 'Stades du sommeil par le téléphone', status: 'excluded', note: 'Niveau D : non fiable sans capteur porté.' },
    ],
  },
  {
    id: 'skin', number: 8, name: 'Peau', tagline: 'Suivi photographique standardisé.',
    items: [
      { module: 'skin.photo', status: 'available' },
      { title: 'Profils droit et gauche', status: 'planned', note: 'Même moteur de cadrage, deux vues de trois quarts.' },
    ],
  },
  {
    id: 'vision', number: 9, name: 'Vision', tagline: 'Acuité de près œil par œil, sensibilité aux contrastes.',
    items: [
      { module: 'vision.near-acuity', status: 'available' },
      { module: 'vision.contrast', status: 'available' },
      { title: 'Vision des couleurs', status: 'planned', note: 'Planches pseudo-isochromatiques libres de droits à concevoir ; dépend de l’écran.' },
      { title: 'Rétine, pression intraoculaire, réfraction', status: 'excluded', note: 'Niveau E.' },
    ],
  },
  {
    id: 'hearing', number: 10, name: 'Audition', tagline: 'Seuils auditifs, droite et gauche.',
    items: [
      { title: 'Audiométrie tonale', status: 'planned', note: 'Valable seulement avec des écouteurs calibrés connus ; liste d’écouteurs à établir.' },
      { title: 'Compréhension de la parole dans le bruit', status: 'planned', note: 'Moins sensible au matériel que l’audiométrie tonale.' },
    ],
  },
  {
    id: 'oral', number: 11, name: 'Bouche et dents', tagline: 'Suivi photographique et habitudes.',
    items: [
      { title: 'Photos guidées des dents et des gencives', status: 'planned', note: 'Observation, jamais diagnostic de carie (niveau C).' },
    ],
  },
  {
    id: 'balance', number: 12, name: 'Équilibre', tagline: 'Tenir debout, sur un pied, en tandem.',
    items: [
      { module: 'balance.stance', status: 'available' },
      { title: 'Équilibre yeux fermés', status: 'planned', note: 'Même moteur ; consignes vocales seules, sécurité à renforcer.' },
    ],
  },
  {
    id: 'nutrition', number: 13, name: 'Alimentation et mode de vie', tagline: 'Habitudes déclarées.',
    items: [
      { title: 'Questionnaire alimentaire court', status: 'planned', note: 'Niveau C ; aucune calorie affichée.' },
    ],
  },
  {
    id: 'wellbeing', number: 14, name: 'Bien-être', tagline: 'Humeur, stress perçu, qualité de vie.',
    items: [
      { title: 'Questionnaires validés', status: 'planned', note: 'Niveau C. Licence à vérifier pour chaque questionnaire.' },
      { title: 'Émotions lues sur le visage ou la voix', status: 'excluded', note: 'Exclu par principe.' },
    ],
  },
  {
    id: 'sensory', number: 15, name: 'Fonctions sensorielles', tagline: 'Vision et audition réunies, sans test en double.',
    items: [
      { module: 'vision.near-acuity', status: 'available', note: 'Même test que dans Vision : un seul historique.' },
      { module: 'vision.contrast', status: 'available', note: 'Même test que dans Vision : un seul historique.' },
      { title: 'Audiométrie et parole dans le bruit', status: 'planned', note: 'Voir Audition : dépend d’écouteurs connus.' },
    ],
  },
];

export const STATUS_LABEL = {
  available: 'Disponible',
  planned: 'En préparation',
  native: 'App native requise',
  excluded: 'Non retenu',
};
