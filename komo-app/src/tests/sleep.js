// Domaine 7 — Sommeil et récupération.
import { scale, minutesOf } from '../runners/questionnaire.js';
import { metric, IOS } from './common.js';

const span = (a, b) => ((minutesOf(b) - minutesOf(a)) % 1440 + 1440) % 1440; // minutes de a à b, en passant minuit si besoin
const circDiff = (a, b) => { const d = Math.abs(a - b) % 1440; return Math.min(d, 1440 - d); };
const VAS = (id, text, left, right) => ({ id, type: 'vas', text, min: 0, max: 10, left, right });

export default [
  {
    id: 's.diary', domain: 'sleep', title: 'Journal de sommeil', short: 'Votre dernière nuit', level: 'C', kind: 'declared', minutes: 2, type: 'questionnaire', daily: true,
    items: [
      { id: 'bed', type: 'time', text: 'Hier soir, à quelle heure vous êtes-vous couché(e) ?', default: '23:00' },
      { id: 'lightsOff', type: 'time', text: 'À quelle heure avez-vous essayé de dormir (lumière éteinte) ?', default: '23:15' },
      { id: 'latency', type: 'number', text: 'Combien de temps avez-vous mis à vous endormir ?', min: 0, max: 600, unit: 'min' },
      { id: 'awakenings', type: 'number', text: 'Combien de fois vous êtes-vous réveillé(e) pendant la nuit ?', min: 0, max: 50 },
      { id: 'waso', type: 'number', text: 'Au total, combien de temps ont duré ces réveils ?', min: 0, max: 600, unit: 'min', when: a => a.awakenings > 0 },
      { id: 'wake', type: 'time', text: 'À quelle heure vous êtes-vous réveillé(e) pour de bon ?', default: '07:00' },
      { id: 'up', type: 'time', text: 'À quelle heure vous êtes-vous levé(e) ?', default: '07:15' },
      { id: 'quality', type: 'scale', text: 'Comment jugez-vous la qualité de votre sommeil ?', options: scale(['Très mauvaise', 'Mauvaise', 'Moyenne', 'Bonne', 'Très bonne']) },
      { id: 'rested', type: 'scale', text: 'Vous sentiez-vous reposé(e) au réveil ?', options: scale(['Pas du tout', 'Un peu', 'Moyennement', 'Bien', 'Très bien']) }
    ],
    score: a => {
      const tib = span(a.bed, a.up);
      const tst = Math.max(0, span(a.lightsOff, a.wake) - (a.latency ?? 0) - (a.waso ?? 0));
      return { tst: tst / 60, tib: tib / 60, efficiency: tib ? (100 * tst) / tib : NaN, latency: a.latency, waso: a.waso ?? 0, quality: a.quality, rested: a.rested };
    },
    metrics: [metric('tst', 'Temps de sommeil estimé', 'h', 1, { primary: true }), metric('efficiency', 'Efficacité du sommeil', '%', 0, { kind: 'computed' }), metric('latency', 'Délai d’endormissement', 'min', 0), metric('waso', 'Éveils nocturnes', 'min', 0), metric('quality', 'Qualité perçue (0–4)', '', 0)],
    fiche: { definition: 'Estimation déclarée de la nuit passée : heures de coucher et de lever, délai d’endormissement, éveils, qualité perçue.', sensor: 'Aucun (réponses déclarées).', feasibility: 'Faisable seul, chaque matin.', protocol: 'Questions du matin inspirées du journal de sommeil consensuel ; à remplir dans l’heure qui suit le lever, idéalement 7 à 14 jours de suite.', algorithm: 'Temps au lit = lever − coucher ; temps de sommeil = réveil − extinction − délai − éveils ; efficacité = sommeil / temps au lit.', unit: 'heures, minutes, %', comparator: 'Actigraphie ou polysomnographie.', validity: 'Le journal de sommeil est l’outil de référence déclaratif ; il diffère des mesures objectives (souvent sous-estimation des éveils).', confounders: 'Mémoire, horloge consultée ou non.', limits: 'Aucune information sur les stades du sommeil (impossible sans appareil dédié).', ios: IOS.none, refs: 'Carney CE et al. The consensus sleep diary: standardizing prospective sleep self-monitoring. Sleep. 2012.' }
  },
  {
    id: 's.kss', domain: 'sleep', title: 'Somnolence du moment', short: 'Échelle de somnolence de Karolinska', level: 'C', kind: 'declared', minutes: 0.5, type: 'questionnaire',
    items: [{ id: 'kss', type: 'scale', text: 'Au cours des 10 dernières minutes, comment vous êtes-vous senti(e) ?', options: scale(['Extrêmement éveillé(e)', 'Très éveillé(e)', 'Éveillé(e)', 'Plutôt éveillé(e)', 'Ni éveillé(e) ni somnolent(e)', 'Quelques signes de somnolence', 'Somnolent(e), sans effort pour rester éveillé(e)', 'Somnolent(e), avec un effort pour rester éveillé(e)', 'Très somnolent(e), gros effort, lutte contre le sommeil'], 1) }],
    score: (a, ctx) => ({ kss: a.kss, hour: new Date().getHours() }),
    metrics: [metric('kss', 'Somnolence (1–9)', '', 0, { primary: true, ref: v => (v >= 7 ? 'Score de 7 ou plus : somnolence marquée (repère de la littérature). Évitez de conduire.' : null) })],
    fiche: { definition: 'Niveau de somnolence ressenti sur les 10 dernières minutes, de 1 à 9.', sensor: 'Aucun.', protocol: 'Une question ; l’heure est enregistrée car la somnolence varie au cours de la journée.', algorithm: 'Réponse brute.', unit: 'points (1–9)', comparator: 'Mesures électrophysiologiques de somnolence.', validity: 'Échelle validée et très utilisée. Traduction KŌMØ à vérifier contre la version française de référence.', confounders: 'Heure, repas, caféine.', limits: 'État du moment, pas un trait.', ios: IOS.none, refs: 'Åkerstedt T, Gillberg M. Subjective and objective sleepiness in the active individual. Int J Neurosci. 1990.' }
  },
  {
    id: 's.fatigue', domain: 'sleep', title: 'Fatigue et récupération', short: 'Ressenti du jour', level: 'C', kind: 'declared', minutes: 1, type: 'questionnaire',
    items: [
      VAS('physical', 'Fatigue physique aujourd’hui', 'Aucune', 'Extrême'), VAS('mental', 'Fatigue mentale aujourd’hui', 'Aucune', 'Extrême'),
      VAS('recovered', 'Êtes-vous récupéré(e) de vos derniers efforts ?', 'Pas du tout', 'Complètement'), VAS('soreness', 'Courbatures ou douleurs musculaires', 'Aucune', 'Très fortes')
    ],
    score: a => ({ physical: a.physical, mental: a.mental, recovered: a.recovered, soreness: a.soreness }),
    metrics: [metric('physical', 'Fatigue physique (0–10)', '', 0, { primary: true }), metric('mental', 'Fatigue mentale (0–10)', '', 0), metric('recovered', 'Récupération (0–10)', '', 0), metric('soreness', 'Courbatures (0–10)', '', 0)],
    fiche: { definition: 'Échelles visuelles KŌMØ de fatigue physique et mentale, de récupération et de courbatures.', sensor: 'Aucun.', protocol: '4 curseurs de 0 à 10.', algorithm: 'Réponses brutes, sans score global.', unit: '0–10', validity: 'Items KŌMØ non validés comme échelle.', limits: 'Déclaratif.', ios: IOS.none }
  },
  {
    id: 's.habits', domain: 'sleep', title: 'Rythme de sommeil', short: 'Jours travaillés et jours libres', level: 'C', kind: 'declared', minutes: 2, type: 'questionnaire',
    items: [
      { id: 'workdays', type: 'number', text: 'Combien de jours par semaine travaillez-vous (ou avez-vous des horaires imposés) ?', min: 0, max: 7, unit: 'jours' },
      { id: 'onsetW', type: 'time', text: 'Les jours travaillés, vers quelle heure vous endormez-vous ?', default: '23:30', when: a => a.workdays > 0 },
      { id: 'wakeW', type: 'time', text: 'Les jours travaillés, vers quelle heure vous réveillez-vous ?', default: '07:00', when: a => a.workdays > 0 },
      { id: 'onsetF', type: 'time', text: 'Les jours libres, vers quelle heure vous endormez-vous ?', default: '00:00', when: a => a.workdays < 7 },
      { id: 'wakeF', type: 'time', text: 'Les jours libres, vers quelle heure vous réveillez-vous (sans réveil) ?', default: '08:30', when: a => a.workdays < 7 },
      { id: 'screens', type: 'scale', text: 'Utilisez-vous un écran dans l’heure avant de dormir ?', options: scale(['Jamais', 'Parfois', 'Souvent', 'Tous les soirs']) },
      { id: 'naps', type: 'scale', text: 'Faites-vous la sieste ?', options: scale(['Jamais', 'Parfois', 'Souvent', 'Tous les jours']) },
      { id: 'snoring', type: 'scale', text: 'Vous a-t-on dit que vous ronflez fort ou que vous arrêtez de respirer en dormant ?', options: scale(['Non', 'Ronflement', 'Pauses respiratoires constatées', 'Je ne sais pas']) }
    ],
    score: a => {
      const wd = a.workdays ?? 5, out = { screens: a.screens, naps: a.naps };
      const sdW = wd > 0 ? span(a.onsetW, a.wakeW) : NaN, sdF = wd < 7 ? span(a.onsetF, a.wakeF) : NaN;
      if (Number.isFinite(sdW) && Number.isFinite(sdF)) {
        const msw = (minutesOf(a.onsetW) + sdW / 2) % 1440, msf = (minutesOf(a.onsetF) + sdF / 2) % 1440;
        out.socialJetlag = circDiff(msw, msf) / 60;
        out.midSleepFree = msf / 60;
      }
      out.sleepWeek = ((Number.isFinite(sdW) ? sdW * wd : 0) + (Number.isFinite(sdF) ? sdF * (7 - wd) : 0)) / 7 / 60;
      out.snoring = a.snoring;
      return out;
    },
    metrics: [metric('sleepWeek', 'Durée de sommeil moyenne sur la semaine', 'h', 1, { primary: true, kind: 'computed' }), metric('socialJetlag', 'Décalage horaire social', 'h', 1, { kind: 'computed' }), metric('midSleepFree', 'Milieu du sommeil, jours libres', 'h', 1, { kind: 'computed' })],
    fiche: { definition: 'Horaires habituels de sommeil, jours travaillés et jours libres ; décalage horaire social = écart entre les milieux de sommeil.', sensor: 'Aucun.', protocol: 'Questions inspirées du Munich ChronoType Questionnaire (version simplifiée, non équivalente).', algorithm: 'Durées = réveil − endormissement ; milieux de sommeil ; décalage social = |milieu jours libres − milieu jours travaillés|.', unit: 'heures', comparator: 'Actigraphie de plusieurs semaines.', validity: 'Concept publié et utilisé en épidémiologie ; questions KŌMØ simplifiées non validées. La question sur le ronflement et les pauses respiratoires est un signal à discuter avec un médecin, pas un dépistage validé.', confounders: 'Horaires irréguliers, travail posté, enfants.', limits: 'Déclaratif.', ios: IOS.none, refs: 'Roenneberg T, Wirz-Justice A, Merrow M. Life between clocks: daily temporal patterns of human chronotypes. J Biol Rhythms. 2003. — Wittmann M et al. Social jetlag: misalignment of biological and social time. Chronobiol Int. 2006.' }
  },
  {
    id: 's.wearable', domain: 'sleep', title: 'Nuit mesurée par un appareil', short: 'Saisie depuis une montre ou une bague', level: 'E', kind: 'external', minutes: 1, type: 'entry',
    guide: ['Recopiez les valeurs de votre montre, bague ou bandeau pour la dernière nuit.', 'Les stades de sommeil estimés par ces appareils ne sont pas saisis : leur précision individuelle est limitée.'],
    fields: [{ key: 'tst', label: 'Temps de sommeil', unit: 'h', min: 0, max: 16, step: 0.1 }, { key: 'restHr', label: 'Fréquence cardiaque de repos nocturne', unit: 'bpm', min: 30, max: 120, optional: true }, { key: 'hrv', label: 'Variabilité cardiaque nocturne (selon l’appareil)', unit: 'ms', min: 5, max: 250, optional: true }, { key: 'device', label: 'Appareil', type: 'text', condition: true }],
    metrics: [metric('tst', 'Temps de sommeil (appareil)', 'h', 1, { primary: true }), metric('restHr', 'Fréquence de repos nocturne', 'bpm', 0), metric('hrv', 'Variabilité nocturne (appareil)', 'ms', 0)],
    fiche: { definition: 'Valeurs nocturnes fournies par un appareil porté.', sensor: 'Appareil externe.', feasibility: 'Impossible avec le téléphone seul.', algorithm: 'Aucun (algorithmes propriétaires de l’appareil).', comparator: 'Polysomnographie.', validity: 'Variable selon les appareils ; la variabilité cardiaque n’est pas calculée de la même façon d’une marque à l’autre.', limits: 'Comparer uniquement avec le même appareil.', ios: IOS.none }
  }
];
