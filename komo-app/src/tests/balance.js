// Domaine 12 — Équilibre et vestibulaire.
import { sway, balanceLoss, ALGO_VERSION as MOTION } from '../signal/motion.js';
import { liveUniform } from '../runners/motion.js';
import { metric, CHEST, IOS, SAME_DEVICE } from './common.js';
import { scale } from '../runners/questionnaire.js';

const SAFETY = 'Placez-vous dans un coin de pièce ou près d’un plan de travail, une chaise devant vous. Si vous perdez l’équilibre, rattrapez-vous : le test s’arrête tout seul. Ne faites pas ce test en cas de vertige en cours.';

const STANCES = [
  { id: 'together', label: 'Pieds joints, yeux ouverts', say: 'Pieds joints, les yeux ouverts, regard fixé droit devant.' },
  { id: 'closed', label: 'Pieds joints, yeux fermés', say: 'Pieds joints. Au signal, fermez les yeux et restez immobile.' },
  { id: 'semi', label: 'Semi-tandem', say: 'Placez le bord interne d’un talon contre le gros orteil de l’autre pied, yeux ouverts.' },
  { id: 'tandem', label: 'Tandem', say: 'Placez un pied juste devant l’autre, talon contre orteils, yeux ouverts.' }
];
const HOLD = 20;

const lostLive = maxDur => (rec, t0, t) => {
  if (t < 1.5 || Math.floor(t * 2) % 2) return false; // vérification toutes les secondes
  const u = liveUniform(rec); if (!u) return false;
  return balanceLoss(u, t0, maxDur).lost;
};

export default [
  {
    id: 'b.stances', domain: 'balance', title: 'Équilibre en quatre positions', short: 'Pieds joints, yeux fermés, semi-tandem, tandem', level: 'B', kind: 'measured', minutes: 3, type: 'motion',
    needs: ['motion', 'space'], setup: ['Pieds nus ou chaussettes, sur un sol dur.', 'Un coin de pièce ou un plan de travail à portée de main.'], safety: SAFETY, algo: MOTION,
    motion: {
      placement: CHEST,
      phases: STANCES.flatMap(s => [
        { id: `${s.id}Prep`, label: s.label, text: `Mettez-vous en position : ${s.label.toLowerCase()}. Téléphone contre la poitrine, bras croisés.`, say: `${s.say} Tenez le téléphone contre la poitrine, bras croisés.`, dur: 6 },
        { id: s.id, label: s.label, text: `${s.label} : restez immobile.`, countdown: 3, go: s.id === 'closed' ? 'Fermez les yeux' : 'Tenez', dur: HOLD, until: lostLive(HOLD), end: s.id === 'closed' ? 'Ouvrez les yeux' : 'Relâchez' }
      ])
    },
    analyze({ u, marks }) {
      const v = {}, flags = [];
      for (const s of STANCES) {
        const t0 = marks[`${s.id}:start`], t1 = marks[`${s.id}:end`];
        const loss = balanceLoss(u, t0, HOLD);
        v[`held_${s.id}`] = loss.held;
        const end = loss.lost ? t0 + loss.held : t1;
        if (end - t0 >= 5) v[`sway_${s.id}`] = sway(u, t0 + 1, end - 0.3).area95;
        if (loss.lost) flags.push(`perte_equilibre_${s.id}`);
      }
      if (Number.isFinite(v.sway_together) && Number.isFinite(v.sway_closed)) v.romberg = v.sway_closed / v.sway_together;
      return { values: v, flags, quality: 1 };
    },
    metrics: [
      metric('held_tandem', 'Tandem tenu', 's', 1, { primary: true }), metric('held_semi', 'Semi-tandem tenu', 's', 1), metric('held_closed', 'Yeux fermés tenu', 's', 1), metric('held_together', 'Pieds joints tenu', 's', 1),
      metric('sway_together', 'Oscillations, yeux ouverts (aire 95 %)', 'mg²', 0, { level: 'D', kind: 'exploratory' }), metric('sway_closed', 'Oscillations, yeux fermés (aire 95 %)', 'mg²', 0, { level: 'D', kind: 'exploratory' }), metric('romberg', 'Rapport yeux fermés / ouverts', '', 2, { level: 'D', kind: 'exploratory' })
    ],
    fiche: {
      definition: 'Temps de maintien (jusqu’à 20 s) dans quatre positions de difficulté croissante, et oscillations du tronc mesurées par l’accéléromètre.',
      sensor: 'Accéléromètre et gyroscope du téléphone contre le sternum.', feasibility: 'Faisable seul, consignes vocales.',
      protocol: 'Pieds joints yeux ouverts, pieds joints yeux fermés, semi-tandem, tandem ; 6 s pour se placer, compte à rebours, 20 s par position. Arrêt automatique en cas de perte d’équilibre.',
      raw: 'Accélération et vitesse angulaire 3 axes.',
      algorithm: 'Perte d’équilibre : accélération linéaire > 2,5 m/s² ou rotation > 90 °/s. Oscillations : accélération horizontale (médio-latérale et antéro-postérieure) passe-bas 3,5 Hz, en mg ; aire de l’ellipse de confiance à 95 %.', unit: 'secondes ; mg²',
      comparator: 'Chronomètre (temps tenu) ; plateforme de force ou centrale inertielle lombaire (oscillations).',
      validity: 'Temps tenus : tests cliniques classiques (épreuves de station, Romberg). Détection automatique KŌMØ non validée. Oscillations au sternum : exploratoires.',
      confounders: 'Chaussures, sol, regard, fatigue, tenue du téléphone, respiration.', limits: SAME_DEVICE, ios: IOS.motion,
      refs: 'Rossiter-Fornoff JE et al. A cross-sectional validation study of the FICSIT common data base static balance measures. J Gerontol A. 1995.'
    }
  },
  {
    id: 'b.single', domain: 'balance', title: 'Appui sur un pied', short: 'Équilibre unipodal, droite et gauche', level: 'B', kind: 'measured', minutes: 2, type: 'motion',
    needs: ['motion', 'space'], setup: ['Pieds nus ou chaussettes, sur un sol dur, près d’un appui.'], safety: SAFETY, algo: MOTION, alsoIn: ['motion'],
    motion: {
      placement: CHEST,
      phases: ['R', 'L'].flatMap(s => [
        { id: `prep${s}`, label: s === 'R' ? 'Pied droit' : 'Pied gauche', text: `Préparez-vous à tenir sur le pied ${s === 'R' ? 'droit' : 'gauche'}, yeux ouverts.`, say: `Téléphone contre la poitrine, bras croisés. Au signal, levez le pied ${s === 'R' ? 'gauche et tenez sur le pied droit' : 'droit et tenez sur le pied gauche'}, regard droit devant.`, dur: 5 },
        { id: `stand${s}`, label: s === 'R' ? 'Pied droit' : 'Pied gauche', text: 'Tenez sur un pied, le plus longtemps possible (30 s au maximum).', countdown: 3, go: 'Levez le pied', dur: 30, until: lostLive(30), end: 'Reposez le pied' }
      ])
    },
    analyze({ u, marks }) {
      const v = {}, flags = [];
      for (const s of ['R', 'L']) {
        const t0 = marks[`stand${s}:start`];
        const loss = balanceLoss(u, t0 + 0.7, 30); // 0,7 s pour lever le pied
        v[`held${s}`] = Math.min(30, loss.held + 0.7);
        if (loss.held + 0.7 >= 5) v[`sway${s}`] = sway(u, t0 + 1.5, t0 + 0.7 + loss.held - 0.3).area95;
      }
      v.heldMin = Math.min(v.heldR, v.heldL);
      if (Math.abs(v.heldR - v.heldL) > 10) flags.push('ecart_droite_gauche_important');
      return { values: v, flags, quality: 1 };
    },
    metrics: [metric('heldR', 'Tenu sur le pied droit', 's', 1, { primary: true }), metric('heldL', 'Tenu sur le pied gauche', 's', 1), metric('swayR', 'Oscillations, pied droit', 'mg²', 0, { level: 'D', kind: 'exploratory' }), metric('swayL', 'Oscillations, pied gauche', 'mg²', 0, { level: 'D', kind: 'exploratory' })],
    fiche: {
      definition: 'Temps de maintien sur un pied, yeux ouverts, plafonné à 30 s, chaque côté.', sensor: 'Accéléromètre et gyroscope contre le sternum.', feasibility: 'Faisable seul.',
      protocol: 'Consigne vocale, compte à rebours, lever du pied opposé ; arrêt automatique au premier rattrapage (pied reposé, bras décroisés, pas).',
      raw: 'Accélération et vitesse angulaire 3 axes.', algorithm: 'Perte d’équilibre : secousse > 2,5 m/s² ou rotation > 90 °/s, recherchée après 0,7 s (lever du pied).', unit: 'secondes',
      comparator: 'Chronomètre manuel.', validity: 'Test clinique courant. Détection automatique non validée : un pied reposé en douceur peut ne pas être détecté (toucher l’écran pour arrêter n’est pas possible bras croisés).',
      confounders: 'Chaussures, sol, regard, latéralité.', limits: SAME_DEVICE, ios: IOS.motion,
      refs: 'Springer BA et al. Normative values for the unipedal stance test with eyes open and closed. J Geriatr Phys Ther. 2007. — Araujo CG et al. Successful 10-second one-legged stance performance predicts survival in middle-aged and older individuals. Br J Sports Med. 2022.'
    }
  },
  {
    id: 'b.headturns', domain: 'balance', title: 'Équilibre avec mouvements de tête', short: 'Station debout, tête qui tourne', level: 'D', kind: 'exploratory', minutes: 2, type: 'motion',
    needs: ['motion', 'space'], setup: ['Debout, pieds joints, près d’un appui.'], safety: SAFETY + ' Arrêtez si les mouvements de tête provoquent un vertige.', algo: MOTION,
    motion: {
      placement: CHEST,
      phases: [
        { id: 'prep', label: 'Installation', text: 'Pieds joints, téléphone contre la poitrine, bras croisés.', say: 'Pieds joints, téléphone contre la poitrine, bras croisés.', dur: 5 },
        { id: 'still', label: 'Tête immobile', text: 'Restez immobile, regard droit devant.', countdown: 3, go: 'Tenez', dur: 15, end: 'Bien' },
        { id: 'turns', label: 'Tête qui tourne', text: 'Tournez la tête de gauche à droite, à chaque bip, sans bouger le tronc.', say: 'Maintenant, tournez la tête de gauche à droite à chaque bip, sans bouger le tronc.', countdown: 3, go: 'Allez', dur: 15, metronome: 80, end: 'Stop' }
      ]
    },
    analyze({ u, marks }) {
      const a = sway(u, marks['still:start'] + 1, marks['still:end']).area95, b = sway(u, marks['turns:start'] + 1, marks['turns:end']).area95;
      const lost = balanceLoss(u, marks['turns:start'], 15).lost;
      return { values: { swayStill: a, swayTurns: b, ratio: b / a }, flags: lost ? ['perte_equilibre'] : [], quality: 1 };
    },
    metrics: [metric('ratio', 'Rapport oscillations tête mobile / immobile', '', 2, { primary: true }), metric('swayStill', 'Oscillations, tête immobile', 'mg²', 0), metric('swayTurns', 'Oscillations, tête qui tourne', 'mg²', 0)],
    fiche: { definition: 'Augmentation des oscillations du tronc quand la tête tourne, comparée à la tête immobile.', sensor: 'Accéléromètre contre le sternum.', protocol: '15 s immobile, puis 15 s de rotations de tête au rythme d’un métronome.', algorithm: 'Aire d’oscillation à 95 % pour chaque condition et rapport.', unit: 'mg², rapport', comparator: 'Posturographie dynamique.', validity: 'Non validé ; les mouvements de la tête se transmettent en partie au tronc et au téléphone.', limits: 'Exploratoire. Ne teste pas spécifiquement le système vestibulaire.', ios: IOS.motion }
  },
  {
    id: 'b.dizzy', domain: 'balance', title: 'Vertiges et chutes', short: 'Questionnaire', level: 'C', kind: 'declared', minutes: 2, type: 'questionnaire',
    items: [
      { id: 'falls', type: 'number', text: 'Combien de fois êtes-vous tombé(e) au cours des 12 derniers mois ?', min: 0, max: 50, unit: 'chutes' },
      { id: 'fear', type: 'scale', text: 'Avez-vous peur de tomber ?', options: scale(['Pas du tout', 'Un peu', 'Assez', 'Beaucoup']) },
      { id: 'unsteady', type: 'yesno', text: 'Vous sentez-vous parfois instable en marchant ou debout ?' },
      { id: 'dizzyFreq', type: 'scale', text: 'Au cours du dernier mois, avez-vous eu des vertiges ou des sensations de tête qui tourne ?', options: scale(['Jamais', 'Une ou deux fois', 'Chaque semaine', 'Presque tous les jours']) },
      { id: 'triggers', type: 'multi', text: 'Qu’est-ce qui les déclenche ?', when: a => a.dizzyFreq > 0, options: [{ v: 'lever', label: 'Se lever' }, { v: 'tete', label: 'Tourner la tête ou se retourner au lit' }, { v: 'effort', label: 'Un effort' }, { v: 'spontane', label: 'Rien de particulier' }] },
      { id: 'impact', type: 'scale', text: 'Ces troubles vous gênent-ils dans la vie quotidienne ?', when: a => a.dizzyFreq > 0 || a.unsteady === 1, options: scale(['Pas du tout', 'Un peu', 'Modérément', 'Beaucoup']) }
    ],
    score: a => ({ falls: a.falls, fear: a.fear, dizzyFreq: a.dizzyFreq, impact: a.impact ?? 0 }),
    metrics: [metric('falls', 'Chutes sur 12 mois', '', 0, { primary: true, ref: v => (v >= 1 ? 'Au moins une chute dans l’année : à signaler à votre médecin (repère des recommandations de prévention des chutes).' : null) }), metric('fear', 'Peur de tomber (0–3)', '', 0), metric('dizzyFreq', 'Fréquence des vertiges (0–3)', '', 0), metric('impact', 'Gêne (0–3)', '', 0)],
    fiche: { definition: 'Questions KŌMØ sur les chutes, la peur de tomber, les vertiges et leur retentissement.', sensor: 'Aucun (réponses déclarées).', protocol: 'Questionnaire, 6 questions au plus.', algorithm: 'Réponses brutes, sans score global.', unit: 'nombre, échelles 0–3', validity: 'Questions non validées en tant qu’échelle (les questionnaires validés comme le DHI ne sont pas reproduits).', limits: 'Déclaratif, mémoire des chutes imparfaite.', ios: IOS.none }
  }
];
