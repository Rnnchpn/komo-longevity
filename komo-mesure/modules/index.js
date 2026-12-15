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
    story: {
      what: 'La force des jambes et l’aisance à la marche.',
      how: 'Le téléphone chronomètre deux gestes du quotidien : se lever cinq fois d’une chaise, marcher quatre mètres.',
      why: 'Ce sont des tests de mobilité utilisés en clinique. Refaits dans les mêmes conditions, ils montrent comment vous évoluez.',
    },
    items: [
      { module: 'motion.sts5', status: 'available' },
      { module: 'motion.gait4m', status: 'available' },
      { title: 'Timed Up and Go', status: 'planned', note: 'Accéléromètre et gyroscope, même moteur que la vitesse de marche.' },
      { title: 'Amplitudes articulaires et posture', status: 'planned', note: 'Caméra et estimation de la pose ; protocole de cadrage à définir.' },
    ],
  },
  {
    id: 'cardiovascular', number: 2, name: 'Cœur', tagline: 'Fréquence cardiaque et récupération.',
    story: {
      what: 'Votre fréquence cardiaque au repos.',
      how: 'À chaque battement, le sang change très légèrement la couleur de la peau. La caméra capte ce rythme au bout du doigt, avec le flash, ou sur le visage.',
      why: 'Elle varie avec l’entraînement, la fatigue ou le stress : mesurée toujours au calme et au même moment, ces variations deviennent visibles.',
    },
    items: [
      { module: 'cardio.hr-rest', status: 'available' },
      { title: 'Récupération après un effort standardisé', status: 'planned', note: 'Fréquence cardiaque avant et après le test assis-debout.' },
      { title: 'Électrocardiogramme, pression artérielle', status: 'excluded', note: 'Niveau E : impossible sans appareil dédié.' },
    ],
  },
  {
    id: 'metabolic', number: 3, name: 'Silhouette et métabolisme', tagline: 'Taille, tour de taille, habitudes.',
    story: {
      what: 'La silhouette autour du ventre.',
      how: 'Un mètre ruban, deux mesures du tour de taille et votre taille : l’app calcule le rapport entre les deux.',
      why: 'Le NICE, l’autorité de santé britannique, recommande ce rapport pour estimer la graisse située autour du ventre.',
    },
    items: [
      { module: 'metabolic.whtr', status: 'available' },
      { title: 'Activité et sédentarité déclarées', status: 'planned', note: 'Questionnaire court (niveau C).' },
      { title: 'Glycémie, cholestérol, composition corporelle', status: 'excluded', note: 'Niveau E : impossible avec le seul téléphone.' },
    ],
  },
  {
    id: 'cognitive', number: 4, name: 'Cognition', tagline: 'Vitesse, attention, mémoire.',
    story: {
      what: 'Votre vitesse de réaction, votre attention et votre mémoire de travail.',
      how: 'Réagir à un signal, choisir la bonne case parmi quatre, retenir l’ordre de carrés qui s’allument.',
      why: 'Ce sont des tâches classiques de la psychologie expérimentale. Faites-les au même moment de la journée pour bien vous comparer.',
    },
    items: [
      { module: 'cognition.reaction', status: 'available' },
      { module: 'cognition.choice-rt', status: 'available' },
      { module: 'cognition.spatial-span', status: 'available' },
      { title: 'Mémoire verbale immédiate et différée', status: 'planned', note: 'Listes de mots à construire en français, sans reprendre un test protégé.' },
    ],
  },
  {
    id: 'neuromotor', number: 5, name: 'Neuromoteur', tagline: 'Rapidité et régularité des gestes fins.',
    story: {
      what: 'La rapidité et la régularité de vos gestes fins.',
      how: 'Tapoter deux cibles le plus vite possible, puis tenir le téléphone bras tendu : l’accéléromètre capte les petites oscillations de la main.',
      why: 'La régularité compte autant que la vitesse. Suivre les deux montre comment vos gestes évoluent dans le temps.',
    },
    items: [
      { module: 'neuromotor.tapping', status: 'available' },
      { module: 'neuromotor.tremor', status: 'available' },
    ],
  },
  {
    id: 'respiratory', number: 6, name: 'Respiration et voix', tagline: 'Souffle et phonation.',
    story: {
      what: 'Combien de temps vous tenez un son.',
      how: 'Inspirez à fond, puis tenez un « aaa » le plus longtemps possible. Le micro mesure la durée du son, sur trois essais.',
      why: 'C’est un test simple de la voix utilisé en orthophonie. Il dépend du souffle et du contrôle de la voix.',
    },
    items: [
      { module: 'respiratory.mpt', status: 'available' },
      { title: 'Spirométrie', status: 'excluded', note: 'Niveau E : nécessite un spiromètre.' },
    ],
  },
  {
    id: 'sleep', number: 7, name: 'Sommeil et récupération', tagline: 'Régularité, qualité ressentie, vigilance.',
    story: {
      what: 'La régularité de vos nuits et la qualité ressentie.',
      how: 'Un questionnaire court, en préparation. Posé sur le lit, un téléphone ne sait pas mesurer les stades du sommeil : nous ne le proposerons pas.',
      why: 'Le sommeil pèse sur l’énergie, l’humeur et la récupération : en garder une trace aide à lire vos autres mesures.',
    },
    items: [
      { title: 'Questionnaire de sommeil', status: 'planned', note: 'Niveau C. Licence des questionnaires validés à vérifier avant usage.' },
      { title: 'Stades du sommeil par le téléphone', status: 'excluded', note: 'Niveau D : non fiable sans capteur porté.' },
    ],
  },
  {
    id: 'skin', number: 8, name: 'Peau', tagline: 'Suivi photographique standardisé.',
    story: {
      what: 'L’aspect de votre peau, photo après photo.',
      how: 'La caméra vous guide pour cadrer et éclairer votre visage toujours de la même façon, puis vérifie la lumière, la distance et le cadrage.',
      why: 'Seules des photos prises dans les mêmes conditions se comparent vraiment. Glissez entre deux dates pour voir ce qui a changé.',
    },
    items: [
      { module: 'skin.photo', status: 'available' },
      { title: 'Profils droit et gauche', status: 'planned', note: 'Même moteur de cadrage, deux vues de trois quarts.' },
    ],
  },
  {
    id: 'vision', number: 9, name: 'Vision', tagline: 'Acuité de près œil par œil, sensibilité aux contrastes.',
    story: {
      what: 'Votre acuité de près, œil par œil, et votre sensibilité aux contrastes.',
      how: 'L’écran est d’abord calibré avec une carte. À 40 cm, des E de plus en plus petits, puis de plus en plus pâles : indiquez leur sens.',
      why: 'La vision de près change avec l’âge, souvent sans qu’on s’en rende compte. Ce suivi ne remplace pas une consultation d’ophtalmologie.',
    },
    items: [
      { module: 'vision.near-acuity', status: 'available' },
      { module: 'vision.contrast', status: 'available' },
      { title: 'Vision des couleurs', status: 'planned', note: 'Planches pseudo-isochromatiques libres de droits à concevoir ; dépend de l’écran.' },
      { title: 'Rétine, pression intraoculaire, réfraction', status: 'excluded', note: 'Niveau E.' },
    ],
  },
  {
    id: 'hearing', number: 10, name: 'Audition', tagline: 'Seuils auditifs, droite et gauche.',
    story: {
      what: 'Ce que vous entendez, oreille par oreille.',
      how: 'En préparation : des sons de plus en plus faibles, à droite puis à gauche, avec des écouteurs dont KŌMØ connaît le volume réel.',
      why: 'Sans écouteurs connus, un test d’audition sur téléphone n’est pas fiable. Nous préférons attendre plutôt que proposer une mesure fausse.',
    },
    items: [
      { title: 'Audiométrie tonale', status: 'planned', note: 'Valable seulement avec des écouteurs calibrés connus ; liste d’écouteurs à établir.' },
      { title: 'Compréhension de la parole dans le bruit', status: 'planned', note: 'Moins sensible au matériel que l’audiométrie tonale.' },
    ],
  },
  {
    id: 'oral', number: 11, name: 'Bouche et dents', tagline: 'Suivi photographique et habitudes.',
    story: {
      what: 'L’aspect de vos dents et de vos gencives.',
      how: 'En préparation : des photos guidées, cadrées toujours de la même façon.',
      why: 'Observer, jamais diagnostiquer : les photos servent à suivre et à en parler avec votre dentiste.',
    },
    items: [
      { title: 'Photos guidées des dents et des gencives', status: 'planned', note: 'Observation, jamais diagnostic de carie (niveau C).' },
    ],
  },
  {
    id: 'balance', number: 12, name: 'Équilibre', tagline: 'Tenir debout, sur un pied, en tandem.',
    story: {
      what: 'Le temps que vous tenez dans quatre positions de plus en plus difficiles.',
      how: 'Pieds côte à côte, semi-tandem, tandem, puis sur un pied. Téléphone contre la poitrine, il chronomètre et mesure vos oscillations.',
      why: 'Ce protocole en quatre étapes vient du programme STEADI des CDC américains, consacré à la prévention des chutes.',
    },
    items: [
      { module: 'balance.stance', status: 'available' },
      { title: 'Équilibre yeux fermés', status: 'planned', note: 'Même moteur ; consignes vocales seules, sécurité à renforcer.' },
    ],
  },
  {
    id: 'nutrition', number: 13, name: 'Alimentation et mode de vie', tagline: 'Habitudes déclarées.',
    story: {
      what: 'Vos habitudes alimentaires, telles que vous les décrivez.',
      how: 'En préparation : un questionnaire court. Aucune calorie comptée, aucune photo d’assiette analysée.',
      why: 'Vos habitudes donnent du contexte à vos autres mesures.',
    },
    items: [
      { title: 'Questionnaire alimentaire court', status: 'planned', note: 'Niveau C ; aucune calorie affichée.' },
    ],
  },
  {
    id: 'wellbeing', number: 14, name: 'Bien-être', tagline: 'Humeur, stress perçu, qualité de vie.',
    story: {
      what: 'Votre humeur, votre stress perçu, votre qualité de vie.',
      how: 'En préparation : des questionnaires validés, une fois leur licence vérifiée.',
      why: 'KŌMØ ne lit jamais vos émotions sur votre visage ou dans votre voix : vous seul dites comment vous allez.',
    },
    items: [
      { title: 'Questionnaires validés', status: 'planned', note: 'Niveau C. Licence à vérifier pour chaque questionnaire.' },
      { title: 'Émotions lues sur le visage ou la voix', status: 'excluded', note: 'Exclu par principe.' },
    ],
  },
  {
    id: 'sensory', number: 15, name: 'Fonctions sensorielles', tagline: 'Vision et audition réunies, sans test en double.',
    story: {
      what: 'Vision et audition réunies.',
      how: 'Les mêmes tests que dans Vision et Audition : rien n’est mesuré deux fois, un seul historique.',
      why: 'Voir et entendre se suivent mieux ensemble : ce domaine les rassemble sur une même page.',
    },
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
