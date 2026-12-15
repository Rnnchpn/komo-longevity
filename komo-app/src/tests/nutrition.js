// Domaine 13 — Nutrition et mode de vie. Aucune estimation de calories.
import * as photo from '../runners/photo.js';
import { scale } from '../runners/questionnaire.js';
import { metric, IOS } from './common.js';

const TRAD = 'Traduction KŌMØ à vérifier contre la version française officielle.';

export default [
  {
    id: 'nu.diversity', domain: 'nutrition', title: 'Diversité alimentaire d’hier', short: '10 groupes d’aliments', level: 'C', kind: 'declared', minutes: 1.5, type: 'questionnaire', daily: true,
    items: [{ id: 'groups', type: 'multi', text: 'Hier, de jour comme de nuit, avez-vous mangé au moins une cuillère à soupe de… ?', help: 'Cochez tous les groupes concernés, à la maison comme à l’extérieur.', options: photo.FOOD_GROUPS.map(([v, label]) => ({ v, label })) }],
    score: a => ({ groups: (a.groups ?? []).length }),
    metrics: [metric('groups', 'Groupes d’aliments consommés hier', '/10', 0, { primary: true, ref: v => (v >= 5 ? '5 groupes ou plus : seuil de diversité minimale de l’indicateur de la FAO (défini pour les femmes de 15 à 49 ans).' : 'Moins de 5 groupes : sous le seuil de diversité minimale de la FAO (défini pour les femmes de 15 à 49 ans).') })],
    fiche: { definition: 'Nombre de groupes d’aliments consommés la veille parmi les 10 de l’indicateur de diversité alimentaire minimale.', sensor: 'Aucun.', protocol: 'Rappel des 24 dernières heures.', algorithm: 'Nombre de groupes (0–10).', unit: 'groupes', comparator: 'Rappel alimentaire détaillé.', validity: 'Indicateur validé à l’échelle des populations (adéquation en micronutriments) chez les femmes de 15 à 49 ans ; usage individuel et hors de cette population non validé.', limits: 'Une seule journée n’est pas représentative.', ios: IOS.none, refs: 'FAO. Minimum dietary diversity for women: an updated guide to measurement — from collection to action. Rome; 2021.' }
  },
  {
    id: 'nu.habits', domain: 'nutrition', title: 'Habitudes alimentaires', short: 'Fruits, légumes, protéines, eau', level: 'C', kind: 'declared', minutes: 2, type: 'questionnaire',
    items: [
      { id: 'fv', type: 'number', text: 'Combien de portions de fruits et légumes mangez-vous par jour, en moyenne ?', help: 'Une portion ≈ une poignée ou 80 g.', min: 0, max: 20, unit: 'portions' },
      { id: 'protein', type: 'scale', text: 'Combien de vos repas contiennent une source de protéines (viande, poisson, œufs, laitages, légumineuses, tofu) ?', options: scale(['Aucun', 'Un par jour', 'Deux par jour', 'Tous']) },
      { id: 'fish', type: 'scale', text: 'Combien de fois par semaine mangez-vous du poisson ?', options: scale(['Jamais', 'Moins d’une fois', '1 à 2 fois', 'Plus de 2 fois']) },
      { id: 'legumes', type: 'scale', text: 'Combien de fois par semaine mangez-vous des légumineuses (lentilles, pois chiches, haricots) ?', options: scale(['Jamais', 'Moins d’une fois', '1 à 2 fois', 'Plus de 2 fois']) },
      { id: 'water', type: 'number', text: 'Combien de verres d’eau buvez-vous par jour ?', min: 0, max: 30, unit: 'verres' },
      { id: 'sweet', type: 'scale', text: 'Combien de boissons sucrées (sodas, jus) buvez-vous par jour ?', options: scale(['Aucune', 'Une', 'Deux', 'Trois ou plus']) },
      { id: 'processed', type: 'scale', text: 'À quelle fréquence mangez-vous des plats industriels prêts à consommer, snacks ou fast-food ?', options: scale(['Rarement', 'Chaque semaine', 'Presque tous les jours', 'Plusieurs fois par jour']) }
    ],
    score: a => ({ fv: a.fv, protein: a.protein, fish: a.fish, legumes: a.legumes, water: a.water, sweet: a.sweet, processed: a.processed }),
    metrics: [metric('fv', 'Fruits et légumes', 'portions/j', 0, { primary: true }), metric('water', 'Eau', 'verres/j', 0), metric('protein', 'Repas avec protéines (0–3)', '', 0), metric('sweet', 'Boissons sucrées (0–3)', '', 0), metric('processed', 'Produits ultra-transformés (0–3)', '', 0)],
    fiche: { definition: 'Fréquences déclarées de consommation de grands groupes d’aliments et de boissons.', sensor: 'Aucun.', protocol: '7 questions.', algorithm: 'Réponses brutes, sans score global.', unit: 'portions, échelles', validity: 'Questions KŌMØ non validées (pas de questionnaire de fréquence alimentaire validé).', limits: 'Déclaratif, approximatif.', ios: IOS.none }
  },
  {
    id: 'nu.audit', domain: 'nutrition', title: 'Consommation d’alcool (AUDIT-C)', short: '3 questions', level: 'C', kind: 'declared', minutes: 1, type: 'questionnaire',
    items: [
      { id: 'q1', type: 'scale', text: 'À quelle fréquence buvez-vous de l’alcool ?', options: scale(['Jamais', 'Une fois par mois ou moins', '2 à 4 fois par mois', '2 à 3 fois par semaine', '4 fois par semaine ou plus']) },
      { id: 'q2', type: 'scale', text: 'Combien de verres standard buvez-vous un jour typique où vous buvez ?', help: 'Un verre standard ≈ 10 g d’alcool : un demi de bière, un verre de vin, un apéritif.', when: a => a.q1 > 0, options: scale(['1 ou 2', '3 ou 4', '5 ou 6', '7 à 9', '10 ou plus']) },
      { id: 'q3', type: 'scale', text: 'À quelle fréquence buvez-vous six verres ou plus en une même occasion ?', when: a => a.q1 > 0, options: scale(['Jamais', 'Moins d’une fois par mois', 'Une fois par mois', 'Une fois par semaine', 'Tous les jours ou presque']) }
    ],
    score: a => ({ score: (a.q1 ?? 0) + (a.q2 ?? 0) + (a.q3 ?? 0) }),
    metrics: [metric('score', 'Score AUDIT-C', '/12', 0, { primary: true, ref: (v, r, ctx) => { const th = ctx?.profile?.sex === 'F' ? 3 : 4; return v >= th ? `Score de ${th} ou plus : consommation à risque probable selon les seuils couramment utilisés. Un professionnel de santé peut vous aider à faire le point.` : null; } })],
    fiche: { definition: 'Version courte de l’AUDIT (OMS) : fréquence, quantité habituelle, épisodes de forte consommation.', sensor: 'Aucun.', protocol: '3 questions.', algorithm: 'Somme (0–12).', unit: 'points', comparator: 'Entretien diagnostique.', validity: 'Outil de repérage validé ; seuils variables selon les pays et le sexe. ' + TRAD, limits: 'Repérage, pas un diagnostic.', ios: IOS.none, refs: 'Bush K et al. The AUDIT alcohol consumption questions (AUDIT-C). Arch Intern Med. 1998. — Bradley KA et al. AUDIT-C as a brief screen for alcohol misuse in primary care. Alcohol Clin Exp Res. 2007.' }
  },
  {
    id: 'nu.caffeine', domain: 'nutrition', title: 'Caféine et tabac', short: 'Café, thé, boissons énergisantes, tabac', level: 'C', kind: 'declared', minutes: 1, type: 'questionnaire',
    items: [
      { id: 'coffee', type: 'number', text: 'Combien de cafés buvez-vous par jour ?', min: 0, max: 20, unit: 'tasses' },
      { id: 'tea', type: 'number', text: 'Combien de thés ou boissons au cola par jour ?', min: 0, max: 20, unit: 'tasses' },
      { id: 'energy', type: 'number', text: 'Combien de boissons énergisantes par jour ?', min: 0, max: 10, unit: 'canettes' },
      { id: 'last', type: 'time', text: 'Vers quelle heure prenez-vous votre dernière boisson caféinée ?', default: '15:00', when: a => a.coffee + a.tea + a.energy > 0 },
      { id: 'tobacco', type: 'scale', text: 'Fumez-vous ou vapotez-vous ?', options: scale(['Jamais', 'Ancien fumeur', 'Occasionnellement', 'Tous les jours']) },
      { id: 'cigs', type: 'number', text: 'Combien de cigarettes par jour ?', min: 0, max: 80, when: a => a.tobacco === 3 }
    ],
    score: a => ({ caffeineDrinks: (a.coffee ?? 0) + (a.tea ?? 0) + (a.energy ?? 0), tobacco: a.tobacco, cigs: a.cigs ?? 0 }),
    metrics: [metric('caffeineDrinks', 'Boissons caféinées par jour', '', 0, { primary: true }), metric('tobacco', 'Tabac (0–3)', '', 0), metric('cigs', 'Cigarettes par jour', '', 0)],
    fiche: { definition: 'Consommations déclarées de caféine et de tabac.', sensor: 'Aucun.', protocol: '6 questions au plus.', algorithm: 'Nombre de boissons, sans conversion en milligrammes (teneur trop variable).', unit: 'nombre', validity: 'Questions KŌMØ non validées.', limits: 'Déclaratif.', ios: IOS.none }
  },
  {
    id: 'nu.activity', domain: 'nutrition', title: 'Activité physique (IPAQ court)', short: 'Les 7 derniers jours', level: 'C', kind: 'declared', minutes: 3, type: 'questionnaire', alsoIn: ['motion'],
    items: [
      { id: 'vigDays', type: 'number', text: 'Ces 7 derniers jours, combien de jours avez-vous eu une activité physique intense (au moins 10 minutes d’affilée) ?', help: 'Qui essouffle beaucoup : course, vélo rapide, port de charges lourdes, sport intense.', min: 0, max: 7, unit: 'jours' },
      { id: 'vigMin', type: 'number', text: 'Ces jours-là, combien de minutes au total, en général ?', min: 0, max: 960, unit: 'min', when: a => a.vigDays > 0 },
      { id: 'modDays', type: 'number', text: 'Combien de jours une activité modérée (au moins 10 minutes d’affilée) ?', help: 'Qui essouffle un peu : vélo tranquille, port de charges légères, jardinage. Hors marche.', min: 0, max: 7, unit: 'jours' },
      { id: 'modMin', type: 'number', text: 'Ces jours-là, combien de minutes au total, en général ?', min: 0, max: 960, unit: 'min', when: a => a.modDays > 0 },
      { id: 'walkDays', type: 'number', text: 'Combien de jours avez-vous marché au moins 10 minutes d’affilée ?', min: 0, max: 7, unit: 'jours' },
      { id: 'walkMin', type: 'number', text: 'Ces jours-là, combien de minutes de marche au total, en général ?', min: 0, max: 960, unit: 'min', when: a => a.walkDays > 0 },
      { id: 'sit', type: 'number', text: 'Un jour de semaine, combien d’heures passez-vous assis(e) ?', min: 0, max: 20, unit: 'h' }
    ],
    score: a => {
      const t = m => Math.min(180, m ?? 0); // règle de troncature du protocole IPAQ
      const vig = 8 * t(a.vigMin) * (a.vigDays ?? 0), mod = 4 * t(a.modMin) * (a.modDays ?? 0), walk = 3.3 * t(a.walkMin) * (a.walkDays ?? 0);
      return { met: vig + mod + walk, vigMet: vig, modMet: mod, walkMet: walk, sit: a.sit };
    },
    metrics: [metric('met', 'Activité totale', 'MET-min/sem', 0, { primary: true, kind: 'computed' }), metric('walkMet', 'Dont marche', 'MET-min/sem', 0, { kind: 'computed' }), metric('sit', 'Temps assis un jour de semaine', 'h', 1)],
    fiche: { definition: 'Dépense liée à l’activité physique des 7 derniers jours, en MET-minutes par semaine, selon le questionnaire international d’activité physique (version courte).', sensor: 'Aucun.', protocol: '7 questions.', algorithm: 'MET-min = 8,0 × intense + 4,0 × modéré + 3,3 × marche (minutes × jours), minutes par jour tronquées à 180.', unit: 'MET-min/semaine', comparator: 'Accélérométrie de plusieurs jours.', validity: 'Questionnaire validé, avec une surestimation fréquente de l’activité par rapport aux mesures objectives. ' + TRAD, limits: 'Déclaratif.', ios: IOS.none, refs: 'Craig CL et al. International physical activity questionnaire: 12-country reliability and validity. Med Sci Sports Exerc. 2003.' }
  },
  {
    id: 'nu.meal', domain: 'nutrition', title: 'Photo d’un repas', short: 'Groupes d’aliments, sans calories', level: 'D', kind: 'exploratory', minutes: 1, type: 'custom', run: photo.meal, needs: ['camera'],
    setup: ['Assiette entière, vue du dessus, bonne lumière.'],
    metrics: [metric('groups', 'Groupes d’aliments dans ce repas', '/10', 0, { primary: true, kind: 'declared', level: 'C' })],
    fiche: { definition: 'Groupes d’aliments présents dans un repas photographié : suggestion automatique, confirmation par l’utilisateur.', sensor: 'Caméra arrière ; classifieur d’images générique (EfficientNet-Lite0, catégories ImageNet) sur l’appareil.', protocol: 'Photo, suggestion, case à cocher.', algorithm: 'Correspondance indicative entre étiquettes ImageNet et groupes FAO ; seule la confirmation de l’utilisateur est comptée.', unit: 'groupes', comparator: 'Journal alimentaire annoté par un diététicien.', validity: 'Le classifieur n’est pas conçu pour les repas et se trompe souvent : suggestions exploratoires. Aucune estimation de quantité ni de calories (non fiable par photo).', limits: 'Exploratoire.', ios: IOS.camera }
  }
];
