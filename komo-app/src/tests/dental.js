// Domaine 11 — Bouche et dents. Aucune carie ni poche parodontale ne peut être diagnostiquée par photo.
import * as photo from '../runners/photo.js';
import { scale } from '../runners/questionnaire.js';
import { metric, IOS } from './common.js';

export default [
  {
    id: 'd.photos', domain: 'dental', title: 'Photo des dents et des gencives', short: 'Teinte relative et suivi visuel', level: 'D', kind: 'exploratory', minutes: 2, type: 'custom', run: photo.dental, needs: ['camera'],
    setup: ['Face à une fenêtre, lumière du jour indirecte, sans flash.', 'Une feuille de papier blanc tenue près de la joue (référence de couleur).', 'Dents brossées, pas de café ni de thé juste avant.'],
    metrics: [metric('toothBRel', 'Jaunissement relatif (b* dent − papier)', '', 1, { primary: true }), metric('toothLRel', 'Clarté relative (L* dent − papier)', '', 1), metric('gumARel', 'Rougeur relative de la gencive (a*)', '', 1), metric('toothB', 'b* de la dent (brut)', '', 1), metric('gumA', 'a* de la gencive (brut)', '', 1)],
    fiche: { definition: 'Couleur d’une incisive et de la gencive voisine, relative à une feuille blanche photographiée en même temps.', sensor: 'Caméra avant.', feasibility: 'Faisable seul ; les points sont désignés par l’utilisateur.', protocol: 'Sourire dents serrées, photo, puis toucher le centre d’une incisive, la gencive au-dessus et la feuille blanche.', raw: 'Photo (conservée seulement si vous l’acceptez), positions touchées.', algorithm: 'Moyenne CIELAB d’un petit disque autour de chaque point ; différences dent − papier.', unit: 'unités CIELAB', comparator: 'Spectrophotomètre dentaire ; examen clinique.', validity: 'Couleurs dépendantes de la lumière et de l’appareil ; la référence blanche ne corrige que partiellement. Exploratoire.', confounders: 'Lumière, reflets, salive, angle, colorations récentes.', limits: 'Ne détecte ni caries, ni tartre, ni maladie des gencives. Seul un examen dentaire le peut.', ios: IOS.camera }
  },
  {
    id: 'd.habits', domain: 'dental', title: 'Hygiène et santé de la bouche', short: 'Questionnaire', level: 'C', kind: 'declared', minutes: 2, type: 'questionnaire',
    items: [
      { id: 'brush', type: 'scale', text: 'Combien de fois vous brossez-vous les dents par jour ?', options: scale(['Moins d’une fois', 'Une fois', 'Deux fois', 'Trois fois ou plus']) },
      { id: 'inter', type: 'scale', text: 'Utilisez-vous du fil dentaire ou des brossettes ?', options: scale(['Jamais', 'Parfois', 'Plusieurs fois par semaine', 'Tous les jours']) },
      { id: 'bleed', type: 'scale', text: 'Vos gencives saignent-elles au brossage ?', options: scale(['Jamais', 'Parfois', 'Souvent', 'À chaque brossage']) },
      { id: 'sensitive', type: 'yesno', text: 'Avez-vous des dents sensibles au chaud ou au froid ?' },
      { id: 'pain', type: 'yesno', text: 'Avez-vous actuellement une douleur dentaire ou une dent qui bouge ?' },
      { id: 'dry', type: 'scale', text: 'Avez-vous la bouche sèche ?', options: scale(['Jamais', 'Parfois', 'Souvent', 'En permanence']) },
      { id: 'visit', type: 'scale', text: 'À quand remonte votre dernière visite chez le dentiste ?', options: scale(['Moins de 6 mois', '6 à 12 mois', '1 à 2 ans', 'Plus de 2 ans']) },
      { id: 'sugar', type: 'scale', text: 'Combien de fois par jour mangez-vous ou buvez-vous sucré entre les repas ?', options: scale(['Jamais', 'Une fois', '2 à 3 fois', 'Plus de 3 fois']) }
    ],
    score: a => ({ brush: a.brush, inter: a.inter, bleed: a.bleed, visit: a.visit, sugar: a.sugar, pain: a.pain }),
    metrics: [metric('bleed', 'Saignement des gencives (0–3)', '', 0, { primary: true, ref: v => (v >= 2 ? 'Des saignements fréquents des gencives méritent un avis dentaire.' : null) }), metric('brush', 'Brossages par jour (0–3)', '', 0), metric('inter', 'Nettoyage entre les dents (0–3)', '', 0), metric('visit', 'Ancienneté de la dernière visite (0–3)', '', 0), metric('pain', 'Douleur ou dent mobile', '', 0, { ref: v => (v === 1 ? 'Une douleur ou une dent qui bouge doit être vue par un dentiste.' : null) })],
    fiche: { definition: 'Habitudes d’hygiène bucco-dentaire, signes déclarés et suivi dentaire.', sensor: 'Aucun.', protocol: '8 questions.', algorithm: 'Réponses brutes, sans score global.', unit: 'échelles', validity: 'Questions KŌMØ non validées ; le saignement gingival déclaré est un signal reconnu mais imparfait.', limits: 'Déclaratif.', ios: IOS.none }
  },
  {
    id: 'd.dentist', domain: 'dental', title: 'Bilan dentaire (compte rendu)', short: 'Saisie après une visite', level: 'E', kind: 'external', minutes: 1, type: 'entry',
    fields: [
      { key: 'date', label: 'Date de la visite', type: 'date', condition: true },
      { key: 'caries', label: 'Caries à soigner', unit: 'dents', min: 0, max: 32 },
      { key: 'perio', label: 'État des gencives selon le dentiste', type: 'select', options: [{ v: 'sain', label: 'Sain' }, { v: 'gingivite', label: 'Gingivite' }, { v: 'parodontite', label: 'Parodontite' }, { v: 'inconnu', label: 'Non précisé' }], condition: true },
      { key: 'missing', label: 'Dents absentes (hors dents de sagesse)', unit: 'dents', min: 0, max: 28, optional: true }
    ],
    metrics: [metric('caries', 'Caries à soigner', '', 0, { primary: true }), metric('missing', 'Dents absentes', '', 0)],
    fiche: { definition: 'Résultats d’un examen dentaire.', sensor: 'Aucun capteur du téléphone.', feasibility: 'Impossible par photo : le diagnostic des caries et des poches parodontales exige un examen clinique et des radiographies.', algorithm: 'Aucun.', comparator: 'Sans objet.', validity: 'Celle de l’examen.', limits: 'KŌMØ n’interprète pas ces valeurs.', ios: IOS.none }
  }
];
