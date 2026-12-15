// Domaine 2 — Cardiovasculaire.
import { analyzePPG, bestChannel, ALGO_VERSION as PPG } from '../signal/ppg.js';
import { metric, IOS, SAME_DEVICE } from './common.js';

const FINGER = ['Asseyez-vous, avant-bras posé sur une table, au repos depuis 5 minutes.', 'Posez le bout de l’index sur l’objectif arrière (et le flash), sans appuyer fort.', 'Pas de café ni de tabac dans les 30 minutes précédentes si possible.'];

function ppgOf(ph) {
  if (!ph || ph.t.length < 30) return { hr: NaN, flags: ['enregistrement_trop_court'], quality: 0 };
  const ch = bestChannel(ph.t, { r: ph.r, g: ph.g });
  const r = analyzePPG(ph.t, ph[ch]);
  if (ph.coverage < 0.9) r.flags = [...r.flags, 'doigt_deplace'];
  r.channel = ch;
  return r;
}

/** Fréquence cardiaque d'une fenêtre [a, b] (s, au moins 16 s) d'un enregistrement de pouls. */
function hrWindow(ph, a, b) {
  const idx = ph.t.map((t, i) => (t >= a && t <= b ? i : -1)).filter(i => i >= 0);
  if (idx.length < 30 * 14) return NaN;
  const t = idx.map(i => ph.t[i] - a), r = idx.map(i => ph.r[i]), g = idx.map(i => ph.g[i]);
  const ch = bestChannel(t, { r, g });
  return analyzePPG(t, ch === 'g' ? g : r, { skip: 0 }).hr;
}

const entryFiche = (definition, comparator) => ({
  definition, sensor: 'Aucun capteur du téléphone : valeur saisie depuis un appareil externe ou un compte rendu.', feasibility: 'Impossible avec le téléphone seul (niveau E).',
  algorithm: 'Aucun : la valeur saisie est conservée telle quelle, avec l’appareil et les conditions.', comparator, validity: 'Dépend de l’appareil utilisé (préférer un appareil validé cliniquement).', limits: 'Erreurs de saisie possibles. KŌMØ ne vérifie pas la valeur.', ios: IOS.none
});

export default [
  {
    id: 'c.hr', domain: 'cardio', title: 'Pouls au repos', short: 'Fréquence cardiaque par la caméra', level: 'B', kind: 'measured', minutes: 1.5, type: 'ppg',
    needs: ['camera', 'torch'], setup: FINGER, algo: PPG,
    ppg: { phases: [{ id: 'rest', text: 'Doigt sur l’objectif, ne bougez plus, respirez normalement.', say: 'Posez le bout de l’index sur l’objectif arrière et le flash. Ne bougez plus et respirez normalement.', dur: 40, record: true }] },
    analyze({ phases }) {
      const r = ppgOf(phases.rest);
      return { values: { hr: r.hr, rmssd: r.rmssd, sdnn: r.sdnn, beats: r.beats, signalQuality: r.quality }, flags: r.flags, quality: r.quality, conditions: { channel: r.channel } };
    },
    metrics: [metric('hr', 'Fréquence cardiaque', 'bpm', 0, { primary: true }), metric('rmssd', 'Variabilité (RMSSD)', 'ms', 0, { level: 'D', kind: 'exploratory' }), metric('signalQuality', 'Qualité du signal', '', 2, { kind: 'computed' })],
    fiche: {
      definition: 'Fréquence cardiaque au repos mesurée par photopléthysmographie : variations de couleur du doigt à chaque battement.',
      sensor: 'Caméra arrière et flash.', feasibility: 'Faisable seul. Sans flash utilisable, une source de lumière forte est nécessaire.',
      protocol: 'Assis, au repos 5 min, doigt sur l’objectif ; démarrage automatique quand le doigt couvre l’objectif depuis 1,5 s ; 40 s d’enregistrement dont 4 s de stabilisation ignorées.',
      raw: 'Moyennes des canaux rouge, vert et bleu de chaque image (environ 30 images/s), taux de couverture du doigt.',
      algorithm: 'Choix du canal le plus pulsatile, inversion, rééchantillonnage à 30 Hz, filtre passe-bande 0,7–3,5 Hz (Butterworth, aller-retour). Fréquence par spectre (pic interpolé) et par intervalles entre pics ; moyenne des deux s’ils concordent à 6 bpm près. RMSSD sur intervalles successifs valides (au moins 10).',
      unit: 'battements par minute ; millisecondes', comparator: 'ECG ou ceinture thoracique pendant la même minute.',
      validity: 'Fréquence : plusieurs études montrent un bon accord au repos pour des applications de photopléthysmographie au doigt, variable selon les applications ; algorithme KŌMØ non validé. RMSSD à 30 images/s : précision temporelle limitée (33 ms par image, affinée par interpolation) — exploratoire.',
      confounders: 'Pression du doigt, mouvement, froid (doigts pâles), arythmie, lumière, café, stress, posture.', limits: 'Ne détecte pas les troubles du rythme. ' + SAME_DEVICE, ios: IOS.torch,
      refs: 'Coppetti T et al. Accuracy of smartphone apps for heart rate measurement. Eur J Prev Cardiol. 2017. — Task Force of the ESC and NASPE. Heart rate variability: standards of measurement. Circulation. 1996.'
    }
  },
  {
    id: 'c.recovery', domain: 'cardio', title: 'Récupération du pouls après effort', short: 'Effort modéré d’une minute, puis repos', level: 'D', kind: 'exploratory', minutes: 4, type: 'ppg',
    needs: ['camera', 'torch', 'chair'], setup: [...FINGER, 'Une chaise stable sans accoudoirs.'],
    safety: 'Effort modéré uniquement. Ne faites pas ce test en cas de maladie cardiaque, de douleur thoracique, d’essoufflement inhabituel, de malaise ou si votre médecin vous a déconseillé l’effort. Arrêtez immédiatement en cas de gêne.', algo: PPG,
    ppg: { phases: [
      { id: 'rest', text: 'Repos : doigt sur l’objectif, immobile.', say: 'Doigt sur l’objectif, ne bougez plus.', dur: 30, record: true },
      { id: 'effort', text: 'Posez le téléphone. Levez-vous et rasseyez-vous au rythme des bips pendant une minute.', say: 'Posez le téléphone. Au rythme des bips, levez-vous et rasseyez-vous pendant une minute.', dur: 60, record: false, metronome: 40 },
      { id: 'after', text: 'Asseyez-vous, doigt sur l’objectif tout de suite.', say: 'Asseyez-vous et reposez tout de suite le doigt sur l’objectif.', dur: 80, record: true }
    ] },
    analyze({ phases }) {
      const rest = ppgOf(phases.rest), a = phases.after;
      const last = a?.t.length ? a.t[a.t.length - 1] : 0;
      const hrStart = a ? hrWindow(a, 0, 20) : NaN, hrEnd = a ? hrWindow(a, last - 20, last) : NaN;
      const flags = [...(rest.flags ?? [])];
      if (!Number.isFinite(hrStart) || !Number.isFinite(hrEnd)) flags.push('fenetres_insuffisantes');
      return { values: { hrRest: rest.hr, hrStart, hrEnd, drop: hrStart - hrEnd }, flags, quality: flags.length ? 0.4 : 0.8 };
    },
    metrics: [metric('drop', 'Baisse du pouls pendant la récupération', 'bpm', 0, { primary: true }), metric('hrRest', 'Pouls au repos', 'bpm', 0), metric('hrStart', 'Pouls au début de la récupération', 'bpm', 0), metric('hrEnd', 'Pouls après environ 1 min', 'bpm', 0)],
    fiche: {
      definition: 'Différence entre le pouls juste après un effort modéré standardisé (levers de chaise rythmés) et le pouls environ une minute plus tard.', sensor: 'Caméra arrière et flash.',
      protocol: 'Repos 30 s, effort 60 s (20 levers par minute au métronome), récupération assise 80 s doigt sur l’objectif ; pouls sur les 20 premières et les 20 dernières secondes de la récupération.',
      algorithm: 'Même analyse que le pouls au repos, par fenêtres de 20 s.', unit: 'bpm', comparator: 'ECG ou ceinture thoracique ; épreuve d’effort.',
      validity: 'La récupération de la fréquence cardiaque après épreuve d’effort maximale est un marqueur étudié ; cet effort sous-maximal, les délais de repose du doigt et les fenêtres courtes rendent la mesure exploratoire.',
      confounders: 'Intensité réelle de l’effort, délai avant de reposer le doigt, mouvement, chaleur.', limits: 'Exploratoire : non interprété.', ios: IOS.torch
    }
  },
  {
    id: 'c.bp', domain: 'cardio', title: 'Tension artérielle (tensiomètre)', short: 'Saisie depuis un tensiomètre', level: 'E', kind: 'external', minutes: 4, type: 'entry',
    guide: ['Tensiomètre au bras validé cliniquement, brassard adapté au tour de bras.', 'Assis, dos appuyé, 5 minutes de repos, jambes non croisées, bras posé à hauteur du cœur.', 'Deux mesures à une minute d’intervalle ; saisissez les deux.'],
    fields: [
      { key: 'sys1', label: 'Systolique, mesure 1', unit: 'mmHg', min: 60, max: 260 }, { key: 'dia1', label: 'Diastolique, mesure 1', unit: 'mmHg', min: 30, max: 160 },
      { key: 'sys2', label: 'Systolique, mesure 2', unit: 'mmHg', min: 60, max: 260, optional: true }, { key: 'dia2', label: 'Diastolique, mesure 2', unit: 'mmHg', min: 30, max: 160, optional: true },
      { key: 'pulse', label: 'Pouls affiché', unit: 'bpm', min: 30, max: 220, optional: true },
      { key: 'arm', label: 'Bras', type: 'select', options: [{ v: 'gauche', label: 'Gauche' }, { v: 'droit', label: 'Droit' }], condition: true },
      { key: 'device', label: 'Modèle du tensiomètre', type: 'text', optional: true, condition: true }
    ],
    compute: v => ({ sys: Number.isFinite(v.sys2) ? (v.sys1 + v.sys2) / 2 : v.sys1, dia: Number.isFinite(v.dia2) ? (v.dia1 + v.dia2) / 2 : v.dia1 }),
    metrics: [metric('sys', 'Systolique (moyenne)', 'mmHg', 0, { primary: true, ref: (v, r) => (v >= 140 || r.values.dia >= 90 ? 'Valeur à contrôler : au cabinet, l’hypertension est définie à partir de 140/90 mmHg sur des mesures répétées (recommandations européennes). Parlez-en à votre médecin.' : null) }), metric('dia', 'Diastolique (moyenne)', 'mmHg', 0), metric('pulse', 'Pouls (tensiomètre)', 'bpm', 0)],
    fiche: { ...entryFiche('Pression artérielle mesurée au bras par un tensiomètre automatique, moyenne de deux mesures.', 'Tensiomètre validé (protocoles de validation internationaux).'), protocol: 'Repos 5 min, assis, bras à hauteur du cœur, 2 mesures à 1 min d’intervalle.', unit: 'mmHg' }
  },
  {
    id: 'c.spo2', domain: 'cardio', title: 'Saturation en oxygène (oxymètre)', short: 'Saisie depuis un oxymètre de pouls', level: 'E', kind: 'external', minutes: 1, type: 'entry',
    guide: ['Oxymètre de pouls au doigt, main au chaud, vernis retiré.', 'Assis au repos, attendez une valeur stable pendant 30 s.'],
    fields: [{ key: 'spo2', label: 'SpO₂', unit: '%', min: 70, max: 100 }, { key: 'pulse', label: 'Pouls', unit: 'bpm', min: 30, max: 220, optional: true }, { key: 'device', label: 'Appareil', type: 'text', optional: true, condition: true }],
    metrics: [metric('spo2', 'SpO₂', '%', 0, { primary: true }), metric('pulse', 'Pouls', 'bpm', 0)],
    fiche: { ...entryFiche('Saturation pulsée en oxygène lue sur un oxymètre externe.', 'Gazométrie artérielle.'), unit: '%', confounders: 'Mains froides, vernis, mouvement ; certains oxymètres surestiment la saturation sur peau foncée.' }
  },
  {
    id: 'c.ecg', domain: 'cardio', title: 'ECG d’une montre ou d’un appareil', short: 'Saisie du résultat d’un ECG à une dérivation', level: 'E', kind: 'external', minutes: 1, type: 'entry',
    guide: ['Réalisez l’ECG avec votre montre ou appareil certifié, selon ses instructions.', 'Saisissez le classement affiché par l’appareil, sans l’interpréter.'],
    fields: [
      { key: 'result', label: 'Résultat affiché', type: 'select', options: [{ v: 'sinusal', label: 'Rythme sinusal' }, { v: 'fa', label: 'Signes de fibrillation atriale' }, { v: 'non_concluant', label: 'Non concluant' }, { v: 'autre', label: 'Autre' }], condition: true },
      { key: 'hr', label: 'Fréquence affichée', unit: 'bpm', min: 30, max: 220, optional: true }, { key: 'device', label: 'Appareil', type: 'text', optional: true, condition: true }
    ],
    metrics: [metric('hr', 'Fréquence (appareil ECG)', 'bpm', 0, { primary: true })],
    fiche: { ...entryFiche('Classement du rythme fourni par un appareil ECG à une dérivation (montre, boîtier).', 'ECG 12 dérivations interprété par un médecin.'), unit: 'catégorie ; bpm', limits: 'KŌMØ n’analyse pas le tracé et ne pose aucun diagnostic. Un résultat anormal doit être montré à un médecin.' }
  }
];
