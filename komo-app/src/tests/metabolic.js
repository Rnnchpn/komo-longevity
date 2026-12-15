// Domaine 3 — Métabolisme et mensurations.
import { metric, ageOf, lastValue, IOS } from './common.js';

const bmiClass = v => (v < 18.5 ? 'Insuffisance pondérale' : v < 25 ? 'Corpulence normale' : v < 30 ? 'Surpoids' : v < 35 ? 'Obésité modérée' : v < 40 ? 'Obésité sévère' : 'Obésité massive');

const ext = (definition, extra = {}) => ({
  definition, sensor: 'Aucun capteur du téléphone : valeur saisie depuis un compte rendu de laboratoire ou un appareil.', feasibility: 'Impossible avec le téléphone seul (niveau E).',
  algorithm: 'Aucun : valeur conservée telle quelle avec sa source et sa date.', validity: 'Dépend du laboratoire ou de l’appareil.', limits: 'KŌMØ n’interprète pas ces valeurs ; seul un professionnel de santé peut le faire avec votre contexte.', ios: IOS.none, ...extra
});
const SOURCE = { key: 'source', label: 'Source', type: 'select', condition: true, options: [{ v: 'laboratoire', label: 'Laboratoire' }, { v: 'appareil', label: 'Appareil à domicile' }, { v: 'professionnel', label: 'Professionnel de santé' }] };
const DATE = { key: 'date', label: 'Date du prélèvement ou de la mesure', type: 'date', condition: true };

export default [
  {
    id: 'me.anthro', domain: 'metabolic', title: 'Taille et poids', short: 'Indice de masse corporelle', level: 'C', kind: 'declared', minutes: 2, type: 'entry',
    guide: ['Poids : le matin, à jeun, après être allé aux toilettes, en sous-vêtements, sur une balance posée sur un sol dur.', 'Taille : pieds nus, dos contre un mur, regard horizontal ; marquez le sommet de la tête avec un livre et mesurez au mètre ruban.'],
    fields: [{ key: 'height', label: 'Taille', unit: 'cm', min: 120, max: 230, step: 0.5 }, { key: 'weight', label: 'Poids', unit: 'kg', min: 30, max: 300, step: 0.1 }],
    prefill: ctx => ({ height: lastValue(ctx, 'me.anthro', 'height') }),
    compute: v => ({ bmi: v.weight / (v.height / 100) ** 2 }),
    metrics: [metric('bmi', 'Indice de masse corporelle', 'kg/m²', 1, { primary: true, kind: 'computed', ref: v => `${bmiClass(v)} selon la classification de l’OMS (adulte). L’IMC ne distingue pas muscle et graisse.` }), metric('weight', 'Poids', 'kg', 1), metric('height', 'Taille', 'cm', 1)],
    fiche: { definition: 'Poids et taille mesurés à la maison ; IMC = poids / taille².', sensor: 'Balance et mètre ruban (équipement domestique), saisie manuelle.', feasibility: 'Faisable seul avec une balance.', protocol: 'Poids le matin à jeun ; taille pieds nus contre un mur.', algorithm: 'IMC = kg / m².', unit: 'kg, cm, kg/m²', comparator: 'Balance et toise médicales.', validity: 'IMC : indicateur épidémiologique validé à l’échelle des populations, imparfait pour un individu.', confounders: 'Balance non étalonnée, heure, vêtements, hydratation.', limits: 'Ne distingue pas masse grasse et masse musculaire.', ios: IOS.none, refs: 'World Health Organization. Obesity: preventing and managing the global epidemic. WHO Technical Report Series 894. 2000.' }
  },
  {
    id: 'me.waist', domain: 'metabolic', title: 'Tour de taille et de hanches', short: 'Rapports taille/hauteur et taille/hanches', level: 'C', kind: 'declared', minutes: 3, type: 'entry',
    guide: ['Debout, pieds joints, abdomen relâché, en fin d’expiration normale.', 'Taille : à mi-distance entre la dernière côte et le haut de l’os de la hanche (crête iliaque), ruban horizontal, sans serrer.', 'Hanches : au niveau le plus large des fesses.', 'Mesurez deux fois ; si l’écart dépasse 1 cm, mesurez une troisième fois et notez la moyenne.'],
    fields: [{ key: 'waist', label: 'Tour de taille', unit: 'cm', min: 40, max: 220, step: 0.5 }, { key: 'hip', label: 'Tour de hanches', unit: 'cm', min: 50, max: 220, step: 0.5, optional: true }, { key: 'height', label: 'Taille (hauteur)', unit: 'cm', min: 120, max: 230, step: 0.5 }],
    prefill: ctx => ({ height: lastValue(ctx, 'me.anthro', 'height') }),
    compute: v => ({ whtr: v.waist / v.height, whr: Number.isFinite(v.hip) ? v.waist / v.hip : NaN }),
    metrics: [
      metric('waist', 'Tour de taille', 'cm', 1, { primary: true }),
      metric('whtr', 'Rapport tour de taille / taille', '', 2, { kind: 'computed', ref: v => (v >= 0.5 ? 'Au-dessus du repère de 0,5 proposé dans la littérature (« gardez votre tour de taille sous la moitié de votre taille »).' : 'Sous le repère de 0,5 proposé dans la littérature.') }),
      metric('whr', 'Rapport taille / hanches', '', 2, { kind: 'computed', ref: (v, r, ctx) => { const s = ctx?.profile?.sex; if (!s) return null; const th = s === 'F' ? 0.85 : 0.9; return v >= th ? `Au-dessus du repère de l’OMS (${th} pour les ${s === 'F' ? 'femmes' : 'hommes'}).` : `Sous le repère de l’OMS (${th}).`; } })
    ],
    fiche: { definition: 'Tour de taille et de hanches mesurés au mètre ruban ; rapports à la taille et aux hanches.', sensor: 'Mètre ruban, saisie manuelle.', feasibility: 'Faisable seul ; plus précis avec une aide.', protocol: 'Repères de l’OMS (mi-distance dernière côte – crête iliaque), fin d’expiration.', algorithm: 'Rapports simples.', unit: 'cm, sans unité', comparator: 'Mesure par un professionnel formé.', validity: 'Indicateurs anthropométriques validés en épidémiologie (adiposité abdominale).', confounders: 'Repère choisi, serrage du ruban, repas, respiration.', limits: 'Erreur de mesure de 1 à 2 cm fréquente en auto-mesure.', ios: IOS.none, refs: 'WHO. Waist circumference and waist–hip ratio: report of a WHO expert consultation (2008). 2011. — Ashwell M, Gunn P, Gibson S. Waist-to-height ratio is a better screening tool than waist circumference and BMI for adult cardiometabolic risk factors. Obes Rev. 2012.' }
  },
  {
    id: 'me.findrisc', domain: 'metabolic', title: 'Risque de diabète de type 2 (FINDRISC)', short: 'Questionnaire de risque à 10 ans', level: 'C', kind: 'declared', minutes: 2, type: 'questionnaire',
    prefill: ctx => {
      const age = ageOf(ctx.profile);
      const bmi = lastValue(ctx, 'me.anthro', 'bmi'), waist = lastValue(ctx, 'me.waist', 'waist');
      const p = {};
      if (age) p.age = age < 45 ? 0 : age < 55 ? 2 : age < 65 ? 3 : 4;
      if (Number.isFinite(bmi)) p.bmi = bmi < 25 ? 0 : bmi <= 30 ? 1 : 3;
      if (Number.isFinite(waist) && ctx.profile?.sex) p.waist = ctx.profile.sex === 'F' ? (waist < 80 ? 0 : waist <= 88 ? 3 : 4) : (waist < 94 ? 0 : waist <= 102 ? 3 : 4);
      return p;
    },
    items: ctx => [
      { id: 'age', type: 'scale', text: 'Votre âge', options: [{ v: 0, label: 'Moins de 45 ans' }, { v: 2, label: '45 à 54 ans' }, { v: 3, label: '55 à 64 ans' }, { v: 4, label: 'Plus de 64 ans' }] },
      { id: 'bmi', type: 'scale', text: 'Votre indice de masse corporelle', help: 'Calculé dans « Taille et poids ».', options: [{ v: 0, label: 'Moins de 25 kg/m²' }, { v: 1, label: '25 à 30 kg/m²' }, { v: 3, label: 'Plus de 30 kg/m²' }] },
      { id: 'waist', type: 'scale', text: 'Votre tour de taille', options: ctx.profile?.sex === 'F'
        ? [{ v: 0, label: 'Moins de 80 cm' }, { v: 3, label: '80 à 88 cm' }, { v: 4, label: 'Plus de 88 cm' }]
        : [{ v: 0, label: 'Moins de 94 cm' }, { v: 3, label: '94 à 102 cm' }, { v: 4, label: 'Plus de 102 cm' }] },
      { id: 'activity', type: 'scale', text: 'Pratiquez-vous au moins 30 minutes d’activité physique par jour (travail ou loisirs) ?', options: [{ v: 0, label: 'Oui' }, { v: 2, label: 'Non' }] },
      { id: 'veg', type: 'scale', text: 'À quelle fréquence mangez-vous des légumes, des fruits ou des baies ?', options: [{ v: 0, label: 'Tous les jours' }, { v: 1, label: 'Pas tous les jours' }] },
      { id: 'bpmed', type: 'scale', text: 'Avez-vous déjà pris régulièrement un médicament contre l’hypertension ?', options: [{ v: 0, label: 'Non' }, { v: 2, label: 'Oui' }] },
      { id: 'glucose', type: 'scale', text: 'Vous a-t-on déjà trouvé une glycémie élevée (bilan, maladie, grossesse) ?', options: [{ v: 0, label: 'Non' }, { v: 5, label: 'Oui' }] },
      { id: 'family', type: 'scale', text: 'Des membres de votre famille ont-ils eu un diabète (type 1 ou 2) ?', options: [{ v: 0, label: 'Non' }, { v: 3, label: 'Oui : grands-parents, oncle, tante, cousin germain' }, { v: 5, label: 'Oui : parent, frère, sœur, enfant' }] }
    ],
    score: a => ({ score: ['age', 'bmi', 'waist', 'activity', 'veg', 'bpmed', 'glucose', 'family'].reduce((s, k) => s + (a[k] ?? 0), 0) }),
    metrics: [metric('score', 'Score FINDRISC', '/26', 0, { primary: true, ref: v => `Catégorie publiée : ${v < 7 ? 'risque faible (environ 1 personne sur 100 développe un diabète en 10 ans)' : v <= 11 ? 'risque légèrement augmenté (environ 1 sur 25)' : v <= 14 ? 'risque modéré (environ 1 sur 6)' : v <= 20 ? 'risque élevé (environ 1 sur 3)' : 'risque très élevé (environ 1 sur 2)'}. Score de risque, pas un diagnostic : seule une prise de sang le confirme.` })],
    fiche: { definition: 'Score de risque de développer un diabète de type 2 dans les 10 ans (Finnish Diabetes Risk Score).', sensor: 'Aucun (réponses déclarées ; IMC et tour de taille repris des mesures KŌMØ si disponibles).', feasibility: 'Faisable seul.', protocol: '8 questions, cotation publiée.', algorithm: 'Somme des points (0 à 26).', unit: 'points', comparator: 'Incidence du diabète dans des cohortes.', validity: 'Score validé dans la population finlandaise et étudié dans plusieurs pays européens ; performances variables selon les populations. Traduction KŌMØ à vérifier contre la version française officielle.', confounders: 'Exactitude des réponses et des mesures.', limits: 'N’estime pas la glycémie.', ios: IOS.none, refs: 'Lindström J, Tuomilehto J. The diabetes risk score: a practical tool to predict type 2 diabetes risk. Diabetes Care. 2003.' }
  },
  {
    id: 'me.glucose', domain: 'metabolic', title: 'Glycémie à jeun (laboratoire)', short: 'Saisie d’un résultat', level: 'E', kind: 'external', minutes: 1, type: 'entry',
    fields: [{ key: 'glucose', label: 'Glycémie à jeun', unit: 'g/L', min: 0.3, max: 6, step: 0.01, help: 'En mmol/L, divisez par 5,55 pour obtenir des g/L.' }, SOURCE, DATE],
    metrics: [metric('glucose', 'Glycémie à jeun', 'g/L', 2, { primary: true })], fiche: ext('Glycémie veineuse à jeun ou capillaire, saisie depuis un compte rendu.', { unit: 'g/L' })
  },
  {
    id: 'me.hba1c', domain: 'metabolic', title: 'Hémoglobine glyquée (HbA1c)', short: 'Saisie d’un résultat de laboratoire', level: 'E', kind: 'external', minutes: 1, type: 'entry',
    fields: [{ key: 'hba1c', label: 'HbA1c', unit: '%', min: 3, max: 18, step: 0.1 }, SOURCE, DATE],
    metrics: [metric('hba1c', 'HbA1c', '%', 1, { primary: true })], fiche: ext('Hémoglobine glyquée, reflet de la glycémie moyenne sur environ trois mois.', { unit: '%' })
  },
  {
    id: 'me.lipids', domain: 'metabolic', title: 'Bilan lipidique (laboratoire)', short: 'Cholestérol et triglycérides', level: 'E', kind: 'external', minutes: 2, type: 'entry',
    fields: [{ key: 'tc', label: 'Cholestérol total', unit: 'g/L', min: 0.5, max: 6, step: 0.01 }, { key: 'hdl', label: 'HDL-cholestérol', unit: 'g/L', min: 0.1, max: 2, step: 0.01 }, { key: 'ldl', label: 'LDL-cholestérol', unit: 'g/L', min: 0.1, max: 5, step: 0.01, optional: true }, { key: 'tg', label: 'Triglycérides', unit: 'g/L', min: 0.2, max: 20, step: 0.01 }, SOURCE, DATE],
    compute: v => ({ nonHdl: v.tc - v.hdl }),
    metrics: [metric('ldl', 'LDL-cholestérol', 'g/L', 2, { primary: true }), metric('hdl', 'HDL-cholestérol', 'g/L', 2), metric('tc', 'Cholestérol total', 'g/L', 2), metric('nonHdl', 'Cholestérol non-HDL', 'g/L', 2, { kind: 'computed' }), metric('tg', 'Triglycérides', 'g/L', 2)],
    fiche: ext('Bilan lipidique sanguin saisi depuis un compte rendu de laboratoire ; cholestérol non-HDL calculé.', { unit: 'g/L' })
  },
  {
    id: 'me.bodycomp', domain: 'metabolic', title: 'Composition corporelle (appareil)', short: 'Masse grasse et masse musculaire', level: 'E', kind: 'external', minutes: 1, type: 'entry',
    guide: ['Saisissez les valeurs d’un appareil (balance à impédance, DEXA) en notant l’appareil : les valeurs diffèrent beaucoup d’un appareil à l’autre.'],
    fields: [{ key: 'fat', label: 'Masse grasse', unit: '%', min: 3, max: 70, step: 0.1 }, { key: 'muscle', label: 'Masse musculaire', unit: 'kg', min: 10, max: 120, step: 0.1, optional: true }, { key: 'method', label: 'Méthode', type: 'select', condition: true, options: [{ v: 'impedance', label: 'Balance à impédance' }, { v: 'dexa', label: 'DEXA (absorptiométrie)' }, { v: 'autre', label: 'Autre' }] }, DATE],
    metrics: [metric('fat', 'Masse grasse', '%', 1, { primary: true }), metric('muscle', 'Masse musculaire', 'kg', 1)],
    fiche: ext('Composition corporelle mesurée par un appareil externe.', { unit: '%, kg', comparator: 'DEXA', validity: 'Impédancemétrie grand public : erreurs individuelles importantes, sensibles à l’hydratation. Comparer uniquement avec le même appareil.' })
  }
];
