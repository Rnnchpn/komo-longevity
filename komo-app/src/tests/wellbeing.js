// Domaine 14 — Bien-être psychologique. Questionnaires uniquement : aucun état psychologique n'est déduit du visage ou de la voix.
import { scale } from '../runners/questionnaire.js';
import { metric, IOS } from './common.js';

const TRAD = 'Traduction KŌMØ à vérifier contre la version française officielle avant usage public.';
const items = (list, options, preamble) => list.map((text, i) => ({ id: `q${i + 1}`, type: 'scale', text, options, preamble }));

export default [
  {
    id: 'w.who5', domain: 'wellbeing', title: 'Indice de bien-être OMS-5', short: 'Bien-être des deux dernières semaines', level: 'C', kind: 'declared', minutes: 1.5, type: 'questionnaire',
    items: items([
      'Je me suis senti(e) bien et de bonne humeur.', 'Je me suis senti(e) calme et tranquille.', 'Je me suis senti(e) plein(e) d’énergie et vigoureux(se).',
      'Je me suis réveillé(e) en me sentant frais(che) et dispos(e).', 'Ma vie quotidienne a été remplie de choses intéressantes.'
    ], scale(['Jamais', 'De temps en temps', 'Moins de la moitié du temps', 'Plus de la moitié du temps', 'La plupart du temps', 'Tout le temps']), 'Au cours des deux dernières semaines…'),
    score: a => ({ score: 4 * [1, 2, 3, 4, 5].reduce((s, i) => s + (a[`q${i}`] ?? 0), 0) }),
    metrics: [metric('score', 'Bien-être (OMS-5)', '/100', 0, { primary: true, ref: v => (v <= 28 ? 'Score de 28 ou moins : repère publié évoquant une possible dépression. Ce n’est pas un diagnostic ; parlez-en à un médecin ou à un professionnel de santé mentale.' : v <= 50 ? 'Score de 50 ou moins : repère publié de bien-être diminué, à surveiller.' : null) })],
    fiche: { definition: 'Bien-être subjectif sur les deux dernières semaines, 5 items de 0 à 5, score de 0 à 100.', sensor: 'Aucun.', protocol: '5 questions.', algorithm: 'Somme × 4.', unit: 'points (0–100)', comparator: 'Entretien clinique.', validity: 'Échelle validée, libre d’usage, nombreuses traductions. ' + TRAD, limits: 'Ne remplace pas une évaluation clinique.', ios: IOS.none, refs: 'Topp CW, Østergaard SD, Søndergaard S, Bech P. The WHO-5 Well-Being Index: a systematic review of the literature. Psychother Psychosom. 2015.' }
  },
  {
    id: 'w.pss', domain: 'wellbeing', title: 'Stress perçu (PSS-10)', short: 'Le dernier mois', level: 'C', kind: 'declared', minutes: 3, type: 'questionnaire', licence: 'Usage commercial à vérifier auprès des ayants droit.',
    items: items([
      'Avez-vous été dérangé(e) par un événement inattendu ?', 'Vous a-t-il semblé difficile de contrôler les choses importantes de votre vie ?', 'Vous êtes-vous senti(e) nerveux(se) et stressé(e) ?',
      'Vous êtes-vous senti(e) confiant(e) dans votre capacité à gérer vos problèmes personnels ?', 'Avez-vous senti que les choses allaient comme vous le vouliez ?', 'Avez-vous pensé que vous ne pouviez pas assumer toutes les choses que vous deviez faire ?',
      'Avez-vous été capable de maîtriser votre énervement ?', 'Avez-vous senti que vous dominiez la situation ?', 'Vous êtes-vous senti(e) irrité(e) parce que des événements échappaient à votre contrôle ?',
      'Avez-vous trouvé que les difficultés s’accumulaient à un tel point que vous ne pouviez les surmonter ?'
    ], scale(['Jamais', 'Presque jamais', 'Parfois', 'Assez souvent', 'Très souvent']), 'Au cours du dernier mois, combien de fois…'),
    score: a => ({ score: Array.from({ length: 10 }, (_, i) => { const v = a[`q${i + 1}`] ?? 0; return [4, 5, 7, 8].includes(i + 1) ? 4 - v : v; }).reduce((s, v) => s + v, 0) }),
    metrics: [metric('score', 'Stress perçu (PSS-10)', '/40', 0, { primary: true })],
    fiche: { definition: 'Degré auquel les situations du dernier mois ont été vécues comme imprévisibles, incontrôlables et surchargeantes.', sensor: 'Aucun.', protocol: '10 questions de 0 à 4.', algorithm: 'Items 4, 5, 7 et 8 inversés, somme (0–40).', unit: 'points', comparator: 'Pas de seuil diagnostique : score continu à comparer avec soi-même.', validity: 'Échelle validée et très utilisée. ' + TRAD + ' Droits d’usage commercial à vérifier.', limits: 'Ne mesure pas un trouble.', ios: IOS.none, refs: 'Cohen S, Kamarck T, Mermelstein R. A global measure of perceived stress. J Health Soc Behav. 1983. — Cohen S, Williamson G. Perceived stress in a probability sample of the United States. In: The Social Psychology of Health. 1988.' }
  },
  {
    id: 'w.brs', domain: 'wellbeing', title: 'Résilience (Brief Resilience Scale)', short: 'Capacité à rebondir', level: 'C', kind: 'declared', minutes: 1.5, type: 'questionnaire',
    items: items([
      'J’ai tendance à rebondir rapidement après des moments difficiles.', 'J’ai du mal à traverser les événements stressants.', 'Il ne me faut pas longtemps pour me remettre d’un événement stressant.',
      'J’ai du mal à reprendre le dessus quand quelque chose de mauvais arrive.', 'En général, je traverse les périodes difficiles sans trop de peine.', 'J’ai tendance à mettre longtemps à me remettre des revers de la vie.'
    ], scale(['Pas du tout d’accord', 'Pas d’accord', 'Neutre', 'D’accord', 'Tout à fait d’accord'], 1)),
    score: a => ({ score: [1, 2, 3, 4, 5, 6].map(i => { const v = a[`q${i}`] ?? 3; return [2, 4, 6].includes(i) ? 6 - v : v; }).reduce((s, v) => s + v, 0) / 6 }),
    metrics: [metric('score', 'Résilience (BRS)', '/5', 2, { primary: true })],
    fiche: { definition: 'Capacité perçue à se remettre du stress, 6 items de 1 à 5.', sensor: 'Aucun.', protocol: '6 affirmations.', algorithm: 'Items 2, 4, 6 inversés ; moyenne (1–5).', unit: 'points', validity: 'Échelle validée. ' + TRAD, limits: 'Déclaratif.', ios: IOS.none, refs: 'Smith BW et al. The brief resilience scale: assessing the ability to bounce back. Int J Behav Med. 2008.' }
  },
  {
    id: 'w.swls', domain: 'wellbeing', title: 'Satisfaction de vie (SWLS)', short: 'Jugement global sur sa vie', level: 'C', kind: 'declared', minutes: 1.5, type: 'questionnaire',
    items: items([
      'Sur la plupart des plans, ma vie est proche de mon idéal.', 'Mes conditions de vie sont excellentes.', 'Je suis satisfait(e) de ma vie.',
      'Jusqu’à maintenant, j’ai obtenu les choses importantes que je voulais dans la vie.', 'Si je pouvais recommencer ma vie, je n’y changerais presque rien.'
    ], scale(['Fortement en désaccord', 'En désaccord', 'Légèrement en désaccord', 'Ni en désaccord ni en accord', 'Légèrement en accord', 'En accord', 'Fortement en accord'], 1)),
    score: a => ({ score: [1, 2, 3, 4, 5].reduce((s, i) => s + (a[`q${i}`] ?? 4), 0) }),
    metrics: [metric('score', 'Satisfaction de vie (SWLS)', '/35', 0, { primary: true })],
    fiche: { definition: 'Jugement cognitif global de satisfaction de vie, 5 items de 1 à 7.', sensor: 'Aucun.', protocol: '5 affirmations.', algorithm: 'Somme (5–35).', unit: 'points', validity: 'Échelle validée, libre d’usage avec citation. ' + TRAD, limits: 'Déclaratif.', ios: IOS.none, refs: 'Diener E, Emmons RA, Larsen RJ, Griffin S. The Satisfaction With Life Scale. J Pers Assess. 1985.' }
  },
  {
    id: 'w.mood', domain: 'wellbeing', title: 'Humeur et énergie du jour', short: 'Quatre curseurs', level: 'C', kind: 'declared', minutes: 1, type: 'questionnaire', daily: true,
    items: [
      { id: 'mood', type: 'vas', text: 'Votre humeur en ce moment', min: 0, max: 10, left: 'Très mauvaise', right: 'Excellente' },
      { id: 'motivation', type: 'vas', text: 'Votre motivation aujourd’hui', min: 0, max: 10, left: 'Aucune', right: 'Très forte' },
      { id: 'mentalFatigue', type: 'vas', text: 'Votre fatigue mentale', min: 0, max: 10, left: 'Aucune', right: 'Extrême' },
      { id: 'qol', type: 'vas', text: 'Votre qualité de vie en ce moment, globalement', min: 0, max: 10, left: 'Très mauvaise', right: 'Excellente' }
    ],
    score: a => ({ mood: a.mood, motivation: a.motivation, mentalFatigue: a.mentalFatigue, qol: a.qol }),
    metrics: [metric('mood', 'Humeur (0–10)', '', 0, { primary: true }), metric('motivation', 'Motivation (0–10)', '', 0), metric('mentalFatigue', 'Fatigue mentale (0–10)', '', 0), metric('qol', 'Qualité de vie perçue (0–10)', '', 0)],
    fiche: { definition: 'Auto-évaluation instantanée de l’humeur, de la motivation, de la fatigue mentale et de la qualité de vie.', sensor: 'Aucun : l’humeur n’est jamais déduite du visage ou de la voix.', protocol: '4 curseurs.', algorithm: 'Réponses brutes.', unit: '0–10', validity: 'Items KŌMØ non validés comme échelle ; utiles pour suivre ses propres variations.', limits: 'Déclaratif, état du moment.', ios: IOS.none }
  }
];
