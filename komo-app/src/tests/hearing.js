// Domaine 10 — Audition et ORL.
import * as hr from '../runners/hearing.js';
import { scale } from '../runners/questionnaire.js';
import { metric, IOS, SAME_DEVICE } from './common.js';

const PHONES = ['Casque ou écouteurs filaires de préférence (le Bluetooth ajoute des traitements et un délai).', 'Réduction de bruit active, égaliseur et « adaptation audio » désactivés.', 'Pièce calme. Toujours le même casque d’une fois sur l’autre.'];
const UNCAL = 'Le niveau sonore réel dépend du casque et du volume : les seuils sont en dB relatifs au maximum numérique (dBFS), pas en dB HL. Aucune comparaison avec des normes n’est possible.';
const FREQS = [500, 1000, 2000, 4000, 8000];

export default [
  {
    id: 'h.audio', domain: 'hearing', title: 'Audiométrie tonale au casque', short: 'Seuils de 500 à 8000 Hz, chaque oreille', level: 'D', kind: 'exploratory', minutes: 9, type: 'custom', run: hr.audiometry, needs: ['headphones'], setup: PHONES, alsoIn: ['sensory'],
    safety: 'Si un son est désagréablement fort, retirez le casque. Ne montez jamais le volume au-delà de la mi-course pendant ce test.',
    task: { freqs: FREQS, ears: ['R', 'L'] },
    metrics: [
      metric('RPTA', 'Moyenne 500–4000 Hz, oreille droite', 'dBFS', 0, { primary: true }), metric('LPTA', 'Moyenne 500–4000 Hz, oreille gauche', 'dBFS', 0), metric('asymmetry', 'Écart droite − gauche', 'dB', 0),
      ...FREQS.flatMap(f => [metric(`R${f}`, `${f} Hz, droite`, 'dBFS', 0), metric(`L${f}`, `${f} Hz, gauche`, 'dBFS', 0)]), metric('falseAlarmRate', 'Réponses sans son', '%', 0, { kind: 'computed' })
    ],
    fiche: { definition: 'Niveau le plus faible d’un son pur pulsé entendu, par fréquence et par oreille, au casque.', sensor: 'Sortie audio et casque de l’utilisateur.', feasibility: 'Faisable seul ; non calibré.', protocol: 'Vérification gauche-droite du casque ; méthode ascendante (−10 dB après une réponse, +5 dB sinon ; seuil = niveau entendu 2 fois en montée) ; 15 % d’essais sans son ; re-test à 1000 Hz.', raw: 'Niveau et réponse de chaque présentation.', algorithm: 'Seuils par fréquence, moyenne 500–4000 Hz, taux de fausses alarmes, écart re-test.', unit: 'dBFS', comparator: 'Audiométrie tonale en cabine (dB HL), casque calibré.', validity: 'Procédure inspirée de la norme d’audiométrie (ISO 8253-1). ' + UNCAL + ' Seul l’écart entre les deux oreilles et l’évolution avec le même casque peuvent être suivis.', confounders: 'Casque, volume, bruit ambiant, attention.', limits: 'Exploratoire : ne remplace pas un audiogramme.', ios: IOS.audio, refs: 'ISO 8253-1. Acoustics — Audiometric test methods — Part 1: Pure-tone air and bone conduction audiometry. — Carhart R, Jerger JF. Preferred method for clinical determination of pure-tone thresholds. J Speech Hear Disord. 1959.' }
  },
  {
    id: 'h.din', domain: 'hearing', title: 'Chiffres dans le bruit', short: 'Compréhension dans le bruit', level: 'D', kind: 'exploratory', minutes: 5, type: 'custom', run: hr.digitsInNoise, needs: ['headphones'], setup: PHONES, alsoIn: ['sensory'],
    metrics: [metric('srt', 'Seuil de compréhension (SRT)', 'dB RSB', 1, { primary: true }), metric('percentCorrect', 'Triplets justes', '%', 0)],
    fiche: { definition: 'Rapport signal/bruit pour lequel la moitié des triplets de chiffres sont correctement répétés.', sensor: 'Sortie audio et casque.', protocol: '24 triplets, bruit au spectre moyen des chiffres à niveau fixe, RSB adaptatif de 2 dB (1-haut/1-bas), départ à 0 dB.', algorithm: 'Moyenne des RSB des présentations 5 à 24 et du RSB suivant.', unit: 'dB de rapport signal/bruit (plus bas = meilleur)', comparator: 'Test de chiffres dans le bruit validé (enregistrements calibrés et normes).', validity: 'Principe validé et peu dépendant du volume. Les chiffres KŌMØ sont pour l’instant synthétisés par ordinateur (provisoire) : résultats non comparables aux normes. Exploratoire tant que des enregistrements humains calibrés ne sont pas en place.', limits: 'Exploratoire.', ios: IOS.audio, refs: 'Smits C, Kapteyn TS, Houtgast T. Development and validation of an automatic speech-in-noise screening test by telephone. Int J Audiol. 2004.' }
  },
  {
    id: 'h.pairs', domain: 'hearing', title: 'Mots proches dans le bruit', short: 'Discrimination de paires minimales', level: 'D', kind: 'exploratory', minutes: 2.5, type: 'custom', run: hr.minimalPairs, needs: ['headphones'], setup: PHONES, alsoIn: ['sensory'],
    task: { snr: -3 },
    metrics: [metric('percentCorrect', 'Mots justes', '%', 0, { primary: true })],
    fiche: { definition: 'Pourcentage de mots correctement identifiés parmi deux mots ne différant que d’un son (pain/bain…), dans un bruit.', sensor: 'Sortie audio et casque.', protocol: '20 mots à −3 dB de RSB, choix forcé.', algorithm: 'Pourcentage de bonnes réponses (50 % = hasard).', unit: '%', validity: 'Liste et mots synthétisés KŌMØ non validés.', limits: 'Exploratoire.', ios: IOS.audio }
  },
  {
    id: 'h.tinnitus', domain: 'hearing', title: 'Acouphènes', short: 'Questionnaire', level: 'C', kind: 'declared', minutes: 1.5, type: 'questionnaire',
    items: [
      { id: 'present', type: 'scale', text: 'Entendez-vous des bruits (sifflement, bourdonnement) sans source extérieure ?', options: scale(['Jamais', 'Rarement', 'Souvent', 'En permanence']) },
      { id: 'side', type: 'scale', text: 'De quel côté ?', when: a => a.present > 0, options: scale(['Oreille droite', 'Oreille gauche', 'Les deux', 'Dans la tête']) },
      { id: 'loud', type: 'vas', text: 'Quelle est leur intensité, en moyenne ?', min: 0, max: 10, left: 'Très faible', right: 'Très forte', when: a => a.present > 0 },
      { id: 'bother', type: 'vas', text: 'À quel point vous gênent-ils ?', min: 0, max: 10, left: 'Pas du tout', right: 'Énormément', when: a => a.present > 0 },
      { id: 'sudden', type: 'yesno', text: 'Sont-ils apparus brutalement ces dernières semaines, d’un seul côté, ou avec une baisse d’audition ?', when: a => a.present > 0 }
    ],
    score: a => ({ present: a.present, loud: a.loud ?? 0, bother: a.bother ?? 0, sudden: a.sudden ?? 0 }),
    metrics: [metric('present', 'Fréquence (0–3)', '', 0, { primary: true }), metric('bother', 'Gêne (0–10)', '', 0), metric('loud', 'Intensité (0–10)', '', 0), metric('sudden', 'Apparition brutale ou unilatérale', '', 0, { ref: v => (v === 1 ? 'Un acouphène brutal, d’un seul côté ou avec une baisse d’audition justifie de consulter rapidement un médecin ou un ORL.' : null) })],
    fiche: { definition: 'Présence, latéralité, intensité et gêne des acouphènes, déclarées.', sensor: 'Aucun.', protocol: '5 questions au plus.', algorithm: 'Réponses brutes.', unit: 'échelles', validity: 'Questions KŌMØ non validées ; les questionnaires validés (THI, TFI) ne sont pas reproduits.', limits: 'Déclaratif.', ios: IOS.none }
  },
  {
    id: 'h.hyperacusis', domain: 'hearing', title: 'Gêne aux sons et audition au quotidien', short: 'Questionnaire', level: 'C', kind: 'declared', minutes: 1.5, type: 'questionnaire',
    items: [
      { id: 'conv', type: 'scale', text: 'Avez-vous du mal à suivre une conversation dans un lieu bruyant (restaurant, réunion) ?', options: scale(['Jamais', 'Parfois', 'Souvent', 'Toujours']) },
      { id: 'tv', type: 'scale', text: 'Vos proches trouvent-ils que vous mettez la télévision trop fort ?', options: scale(['Jamais', 'Parfois', 'Souvent', 'Toujours']) },
      { id: 'loudPain', type: 'scale', text: 'Des sons ordinaires (vaisselle, cris d’enfants) vous paraissent-ils trop forts ou douloureux ?', options: scale(['Jamais', 'Parfois', 'Souvent', 'Toujours']) },
      { id: 'noise', type: 'scale', text: 'Êtes-vous exposé(e) à des bruits forts (travail, concerts, outils) sans protection ?', options: scale(['Jamais', 'Parfois', 'Souvent', 'Toujours']) },
      { id: 'aid', type: 'yesno', text: 'Portez-vous des appareils auditifs ?' }
    ],
    score: a => ({ conv: a.conv, tv: a.tv, loudPain: a.loudPain, noise: a.noise, aid: a.aid }),
    metrics: [metric('conv', 'Difficulté dans le bruit (0–3)', '', 0, { primary: true }), metric('loudPain', 'Gêne aux sons forts (0–3)', '', 0), metric('noise', 'Exposition au bruit (0–3)', '', 0)],
    fiche: { definition: 'Difficultés d’écoute au quotidien, sensibilité aux sons, exposition au bruit.', sensor: 'Aucun.', protocol: '5 questions.', algorithm: 'Réponses brutes.', unit: 'échelles 0–3', validity: 'Questions KŌMØ non validées.', limits: 'Déclaratif.', ios: IOS.none }
  },
  {
    id: 'h.audiogram', domain: 'hearing', title: 'Audiogramme (compte rendu)', short: 'Seuils en dB HL', level: 'E', kind: 'external', minutes: 3, type: 'entry',
    guide: ['Recopiez les seuils de votre audiogramme réalisé chez un ORL ou un audioprothésiste.'],
    fields: [...[500, 1000, 2000, 4000].flatMap(f => [{ key: `R${f}`, label: `${f} Hz, oreille droite`, unit: 'dB HL', min: -10, max: 120, step: 5 }, { key: `L${f}`, label: `${f} Hz, oreille gauche`, unit: 'dB HL', min: -10, max: 120, step: 5 }]), { key: 'date', label: 'Date', type: 'date', condition: true }],
    compute: v => ({ RPTA: (v.R500 + v.R1000 + v.R2000 + v.R4000) / 4, LPTA: (v.L500 + v.L1000 + v.L2000 + v.L4000) / 4 }),
    metrics: [metric('RPTA', 'Moyenne 0,5–4 kHz, droite', 'dB HL', 0, { primary: true, kind: 'computed' }), metric('LPTA', 'Moyenne 0,5–4 kHz, gauche', 'dB HL', 0, { kind: 'computed' })],
    fiche: { definition: 'Seuils auditifs mesurés en cabine par un professionnel ; moyenne tonale 0,5–4 kHz.', sensor: 'Aucun capteur du téléphone.', feasibility: 'Impossible avec le téléphone seul : un casque calibré et une cabine sont nécessaires.', algorithm: 'Moyenne des 4 fréquences.', unit: 'dB HL', comparator: 'Sans objet.', validity: 'Celle de l’examen.', limits: 'KŌMØ n’interprète pas l’audiogramme.', ios: IOS.none }
  }
];
