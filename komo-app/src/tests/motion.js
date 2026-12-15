// Domaine 1 — Mouvement et biomécanique.
import { cv, mean } from '../signal/dsp.js';
import { fiveTimesSitToStand, chairStand30, sitStandEvents, timedWalk, steadyWalk, verticalRotation, stillness, movementSmoothness, ALGO_VERSION as MOTION } from '../signal/motion.js';
import { frontPosture, sidePosture, rom, squatAnalysis, P, ALGO_VERSION as POSE } from '../signal/pose.js';
import { liveUniform } from '../runners/motion.js';
import { averageFrames } from '../runners/pose.js';
import { metric, segment, maxTilt, neutralRef, phase, CHEST, IOS, SAME_DEVICE } from './common.js';

const CHAIR = ['Une chaise stable sans accoudoirs (environ 43–45 cm de haut), dossier contre un mur.', 'Chaussures plates ou pieds nus, pieds à plat écartés de la largeur des hanches.'];
const CHAIR_SAFETY = 'Ne faites pas ce test si vous ne pouvez pas vous lever d’une chaise sans l’aide des bras, en cas de douleur aiguë, de vertige ou d’opération récente. Une personne peut rester près de vous.';
const CAM_SETUP = ['Posez l’appareil debout, stable, à hauteur de la taille, à 2 ou 3 mètres.', 'Bonne lumière, vêtements près du corps, fond dégagé.', 'Tout le corps doit être visible à l’écran.'];

/** Arrêt automatique : 5e lever détecté et 1,2 s écoulée depuis. */
const fiveDone = (rec, t0, t) => {
  if (t < 4) return false;
  const u = liveUniform(rec); if (!u) return false;
  const r = fiveTimesSitToStand(u, t0);
  return r.rises.length >= 5 && t0 + t - r.rises[4].end > 1.2;
};

/** Arrêt automatique de marche : immobile 1,5 s après au moins 3 s. */
const stopped = (rec, t0, t) => {
  if (t < 3) return false;
  const u = liveUniform(rec); if (!u) return false;
  const now = rec.t[rec.t.length - 1];
  return stillness(u, now - 1.5, now) < 0.3;
};

const walkPhase = (id, label) => ({ id, label, text: 'Marchez à votre allure habituelle jusqu’au repère, 4 mètres devant vous, et dépassez-le d’un pas avant de vous arrêter.', say: 'Au signal, marchez à votre allure habituelle jusqu’au repère, et arrêtez-vous juste après.', countdown: 3, go: 'Partez', maxDur: 25, until: stopped, tap: 'Je suis arrivé', end: 'Arrêtez-vous' });

export default [
  {
    id: 'm.sts5', domain: 'motion', title: 'Cinq levers de chaise', short: 'Force et puissance des jambes', level: 'B', kind: 'measured', minutes: 2, type: 'motion',
    needs: ['motion', 'chair'], setup: CHAIR, safety: CHAIR_SAFETY, algo: MOTION,
    motion: {
      placement: CHEST,
      phases: [
        phase.prep('Asseyez-vous au fond de la chaise. Téléphone contre la poitrine, bras croisés.', 'Asseyez-vous au fond de la chaise, le dos droit. Tenez le téléphone contre votre poitrine, bras croisés. Ne bougez plus.'),
        { id: 'test', label: 'Test', text: 'Levez-vous complètement puis rasseyez-vous, 5 fois, le plus vite possible, sans les bras.', say: 'Au signal, levez-vous complètement puis rasseyez-vous, cinq fois, le plus vite possible, sans vous aider des bras.', countdown: 3, go: 'Partez', maxDur: 45, until: fiveDone, tap: 'J’ai fini', end: 'Terminé, restez assis' }
      ]
    },
    analyze({ u, marks }) {
      const r = fiveTimesSitToStand(u, marks['test:start']);
      return { values: { time: r.time, detected: r.detected, repCV: 100 * cv(r.reps) }, flags: r.flags, quality: r.ok ? 1 : 0.4 };
    },
    metrics: [metric('time', 'Temps pour 5 levers', 's', 1, { primary: true }), metric('detected', 'Levers détectés', '', 0), metric('repCV', 'Régularité des levers (CV)', '%', 0, { level: 'D', kind: 'exploratory' })],
    fiche: {
      definition: 'Temps nécessaire pour réaliser cinq levers complets d’une chaise, bras croisés, le plus vite possible (« Five Times Sit-to-Stand »).',
      sensor: 'Accéléromètre et gyroscope du téléphone tenu contre le sternum.',
      feasibility: 'Faisable seul avec une chaise ; chronométrage automatique.',
      protocol: 'Assis au fond d’une chaise standard, pieds à plat, bras croisés tenant le téléphone. Compte à rebours sonore, puis 5 levers complets. Le chronomètre s’arrête à la fin du 5e lever (position debout atteinte).',
      raw: 'Accélération (gravité comprise) et vitesse angulaire sur 3 axes, 50 à 100 Hz.',
      algorithm: 'Projection de l’accélération sur la gravité estimée (passe-bas 0,25 Hz), intégration en vitesse verticale (passe-haut 0,15 Hz), détection des pics de vitesse ascendante (hauteur et proéminence ≥ 0,12 m/s, écart ≥ 0,6 s). Fin d’un lever : retour de la vitesse sous 10 % du pic.',
      unit: 'secondes', comparator: 'Chronomètre manuel par un examinateur entraîné, ou centrale inertielle de référence.',
      validity: 'Test clinique largement utilisé. Capteur : accéléromètre adapté. Algorithme KŌMØ : non validé contre chronomètre à ce jour. Résultat final : à valider.',
      confounders: 'Hauteur de la chaise, chaussures, douleur, consigne comprise (lever complet), tenue du téléphone, fatigue.',
      limits: 'Un lever incomplet ou un mouvement parasite peut fausser la détection : l’appli signale les levers manquants. ' + SAME_DEVICE,
      ios: IOS.motion,
      refs: 'Csuka M, McCarty DJ. Simple method for measurement of lower extremity muscle strength. Am J Med. 1985. — Bohannon RW. Reference values for the five-repetition sit-to-stand test. Percept Mot Skills. 2006. — Cruz-Jentoft AJ et al. Sarcopenia: revised European consensus (EWGSOP2). Age Ageing. 2019.'
    }
  },
  {
    id: 'm.sts30', domain: 'motion', title: 'Levers de chaise en 30 secondes', short: 'Endurance des jambes', level: 'B', kind: 'measured', minutes: 2, type: 'motion',
    needs: ['motion', 'chair'], setup: CHAIR, safety: CHAIR_SAFETY, algo: MOTION,
    motion: {
      placement: CHEST,
      phases: [
        phase.prep('Asseyez-vous au fond de la chaise. Téléphone contre la poitrine, bras croisés.', 'Asseyez-vous au fond de la chaise. Téléphone contre la poitrine, bras croisés. Ne bougez plus.'),
        phase.timed('test', 'Test', 'Levez-vous et rasseyez-vous autant de fois que possible en 30 secondes.', 'Au signal, levez-vous complètement et rasseyez-vous autant de fois que possible pendant trente secondes.', 30, { end: 'Stop, rasseyez-vous' })
      ]
    },
    analyze({ u, marks }) {
      const r = chairStand30(u, marks['test:start'], 30);
      return { values: { count: r.count }, flags: r.flags, quality: r.count ? 1 : 0 };
    },
    metrics: [metric('count', 'Levers en 30 s', '', 0, { primary: true })],
    fiche: {
      definition: 'Nombre de levers complets d’une chaise en 30 secondes, bras croisés.',
      sensor: 'Accéléromètre et gyroscope du téléphone tenu contre le sternum.',
      feasibility: 'Faisable seul avec une chaise ; comptage automatique.',
      protocol: 'Assis, bras croisés tenant le téléphone. Compte à rebours, 30 s de levers. Un lever compte si son pic de vitesse ascendante survient dans les 30 s.',
      raw: 'Accélération et vitesse angulaire 3 axes.', algorithm: 'Même détection des levers que le test des cinq levers.', unit: 'nombre de levers',
      comparator: 'Comptage par un examinateur.', validity: 'Test clinique validé (Senior Fitness Test). Comptage automatique KŌMØ non validé.',
      confounders: 'Hauteur de chaise, chaussures, levers incomplets, fatigue.', limits: SAME_DEVICE, ios: IOS.motion,
      refs: 'Jones CJ, Rikli RE, Beam WC. A 30-s chair-stand test as a measure of lower body strength in community-residing older adults. Res Q Exerc Sport. 1999.'
    }
  },
  {
    id: 'm.tug', domain: 'motion', title: 'Lever et marcher chronométré', short: 'Mobilité fonctionnelle (Timed Up and Go)', level: 'B', kind: 'measured', minutes: 2, type: 'motion',
    needs: ['motion', 'chair', 'space'], setup: [...CHAIR, 'Un repère au sol (objet, ruban) à 3 mètres devant la chaise.'], safety: CHAIR_SAFETY + ' Marchez à une allure sûre.', algo: MOTION,
    alsoIn: ['balance'],
    motion: {
      placement: CHEST,
      phases: [
        phase.prep('Assis au fond de la chaise, téléphone contre la poitrine, bras croisés.', 'Asseyez-vous au fond de la chaise, téléphone contre la poitrine. Ne bougez plus.'),
        { id: 'test', label: 'Test', text: 'Levez-vous, marchez jusqu’au repère, faites demi-tour, revenez vous asseoir.', say: 'Au signal, levez-vous, marchez à votre allure habituelle jusqu’au repère, faites demi-tour, revenez et rasseyez-vous.', countdown: 3, go: 'Partez', maxDur: 60, tap: 'Je suis assis',
          until: (rec, t0, t) => {
            if (t < 5) return false;
            const u = liveUniform(rec); if (!u) return false;
            const { rises, sits } = sitStandEvents(u);
            const r = rises.find(x => x.peak > t0);
            const s = r && sits.filter(x => x.peak > r.peak + 2.5).pop();
            return !!s && t0 + t - s.end > 1.5;
          }, end: 'Terminé' }
      ]
    },
    analyze({ u, marks }) {
      const tGo = marks['test:start'], tEnd = marks['test:end'];
      const { rises, sits } = sitStandEvents(u);
      const r = rises.find(x => x.peak > tGo);
      const s = r && sits.filter(x => x.peak > r.peak + 2.5 && x.peak <= tEnd + 0.5).pop();
      const flags = [];
      let time = s ? s.end - tGo : NaN;
      if (!s) { flags.push('fin_detectee_au_toucher'); time = tEnd - tGo; }
      const rot = verticalRotation(u);
      const i0 = Math.round(tGo * u.fs), i1 = Math.min(rot.length, Math.round(tEnd * u.fs));
      let lo = Infinity, hi = -Infinity; for (let i = i0; i < i1; i++) { lo = Math.min(lo, rot[i]); hi = Math.max(hi, rot[i]); }
      if (hi - lo < 270) flags.push('demi_tour_non_detecte');
      return { values: { time, turn: hi - lo }, flags, quality: flags.length ? 0.5 : 1 };
    },
    metrics: [metric('time', 'Temps du parcours', 's', 1, { primary: true }), metric('turn', 'Rotation totale détectée', '°', 0, { level: 'D', kind: 'exploratory' })],
    fiche: {
      definition: 'Temps pour se lever d’une chaise, marcher 3 m, faire demi-tour, revenir et se rasseoir.',
      sensor: 'Accéléromètre et gyroscope du téléphone contre le sternum.', feasibility: 'Faisable seul avec une chaise et un repère à 3 m.',
      protocol: 'Départ assis, compte à rebours, parcours à allure habituelle. Fin : retour de la vitesse verticale à zéro après le dernier assis détecté ; à défaut, toucher « Je suis assis ».',
      raw: 'Accélération et vitesse angulaire 3 axes.', algorithm: 'Détection du premier lever et du dernier assis par la vitesse verticale ; contrôle du demi-tour par intégration de la rotation autour de la verticale.', unit: 'secondes',
      comparator: 'Chronomètre manuel (protocole de Podsiadlo et Richardson).', validity: 'Test clinique validé. Chronométrage automatique KŌMØ non validé.',
      confounders: 'Distance réelle du repère, chaise, chaussures, allure choisie, aide technique.', limits: 'Si l’assis final n’est pas détecté, le temps vient du toucher et est moins précis (signalé). ' + SAME_DEVICE, ios: IOS.motion,
      refs: 'Podsiadlo D, Richardson S. The timed “Up & Go”: a test of basic functional mobility for frail elderly persons. J Am Geriatr Soc. 1991.'
    }
  },
  {
    id: 'm.gait4', domain: 'motion', title: 'Vitesse de marche sur 4 mètres', short: 'Vitesse de marche habituelle', level: 'B', kind: 'measured', minutes: 2, type: 'motion',
    needs: ['motion', 'space'], setup: ['Un couloir dégagé : marquez le départ et un repère à 4 mètres (mesurés au mètre ruban).', 'Chaussures habituelles.'], safety: 'Marchez à votre allure habituelle, sans courir. Aide technique (canne) autorisée si vous l’utilisez d’habitude.', algo: MOTION,
    motion: {
      placement: CHEST,
      phases: [
        { ...phase.prep('Debout, pointes des pieds sur la ligne de départ, téléphone contre la poitrine.', 'Placez-vous debout sur la ligne de départ, téléphone contre la poitrine, bras croisés.'), id: 'prep1' },
        walkPhase('walk1', 'Essai 1'),
        { id: 'back', label: 'Retour', text: 'Revenez à la ligne de départ et retournez-vous.', say: 'Revenez à la ligne de départ, retournez-vous, puis touchez Je suis prêt.', tap: 'Je suis prêt', maxDur: 90 },
        { ...phase.prep('Debout sur la ligne de départ, téléphone contre la poitrine.', 'Téléphone contre la poitrine. Ne bougez plus.'), id: 'prep2' },
        walkPhase('walk2', 'Essai 2')
      ]
    },
    analyze({ u, marks }) {
      const trials = ['walk1', 'walk2'].map(id => {
        const s = marks[`${id}:start`], e = marks[`${id}:end`];
        if (!Number.isFinite(s) || !Number.isFinite(e)) return null;
        return timedWalk(segment(u, Math.max(0, s - 0.5), e + 0.5), 0.5, 4);
      }).filter(Boolean);
      const ok = trials.filter(t => Number.isFinite(t.time));
      const b = ok.sort((a, c) => a.time - c.time)[0];
      if (!b) return { values: {}, flags: ['pas_insuffisants'], quality: 0 };
      const flags = [...new Set(ok.flatMap(t => t.flags))];
      if (ok.length < 2) flags.push('un_seul_essai_valide');
      return { values: { speed: b.speed, time: b.time, cadence: b.cadence, steps: b.steps, stepTimeCV: 100 * b.stepTimeCV, trialDiff: ok.length === 2 ? Math.abs(ok[0].time - ok[1].time) : NaN }, flags, quality: flags.length ? 0.6 : 1, conditions: { distanceM: 4 } };
    },
    metrics: [metric('speed', 'Vitesse de marche (meilleur essai)', 'm/s', 2, { primary: true }), metric('time', 'Temps sur 4 m', 's', 1), metric('cadence', 'Cadence', 'pas/min', 0), metric('stepTimeCV', 'Variabilité du temps de pas', '%', 1, { level: 'D', kind: 'exploratory' })],
    fiche: {
      definition: 'Vitesse de marche habituelle sur 4 mètres, meilleur de deux essais.',
      sensor: 'Accéléromètre du téléphone contre le sternum (détection des pas).', feasibility: 'Faisable seul ; la distance de 4 m doit être mesurée au mètre ruban.',
      protocol: 'Départ arrêté, allure habituelle, deux essais. Durée de marche estimée du premier au dernier pas détecté, plus un demi-intervalle de pas à chaque extrémité. Vitesse = 4 m / durée.',
      raw: 'Accélération 3 axes.', algorithm: 'Accélération verticale filtrée 0,5–3 Hz, pics de pas (seuil = max(0,5 m/s², 30 % du 98e centile), intervalle ≥ 0,28 s). Régularité par autocorrélation.', unit: 'm/s',
      comparator: 'Chronomètre manuel sur 4 m (protocole SPPB) ou tapis de marche instrumenté.', validity: 'Vitesse de marche : marqueur clinique validé. Estimation KŌMØ par les pas : non validée ; la distance réelle dépend du marquage fait par l’utilisateur.',
      confounders: 'Distance réellement marquée, départ lancé ou arrêté, chaussures, sol, consigne d’allure, aide technique.', limits: 'Le début et la fin de la marche sont estimés à partir des pas, pas des lignes au sol. ' + SAME_DEVICE, ios: IOS.motion,
      refs: 'Guralnik JM et al. A short physical performance battery assessing lower extremity function. J Gerontol. 1994. — Studenski S et al. Gait speed and survival in older adults. JAMA. 2011.'
    }
  },
  {
    id: 'm.walk', domain: 'motion', title: 'Marche d’une minute', short: 'Cadence et régularité de la marche', level: 'B', kind: 'measured', minutes: 2, type: 'motion',
    needs: ['motion', 'space'], setup: ['Un long couloir ou un trottoir plat, sans obstacles, idéalement en ligne droite.'], safety: 'Allure habituelle, arrêtez-vous en cas de gêne.', algo: MOTION,
    motion: {
      placement: CHEST,
      phases: [phase.prep('Debout, téléphone contre la poitrine, bras croisés.', 'Téléphone contre la poitrine, bras croisés. Ne bougez plus.'), phase.timed('walk', 'Marche', 'Marchez à votre allure habituelle pendant une minute.', 'Au signal, marchez à votre allure habituelle pendant une minute. Faites demi-tour si nécessaire.', 60)]
    },
    analyze({ u, marks }) {
      const r = steadyWalk(u, marks['walk:start'], marks['walk:end']);
      return { values: { cadence: r.cadence, steps: r.steps, stepTimeCV: 100 * r.stepTimeCV, stepRegularity: r.stepRegularity, strideRegularity: r.strideRegularity, symmetry: r.symmetry }, flags: r.flags, quality: r.ok ? 1 : 0.4 };
    },
    metrics: [metric('cadence', 'Cadence', 'pas/min', 0, { primary: true }), metric('stepTimeCV', 'Variabilité du temps de pas', '%', 1, { level: 'D', kind: 'exploratory' }), metric('strideRegularity', 'Régularité des foulées', '', 2, { level: 'D', kind: 'exploratory' }), metric('symmetry', 'Symétrie des pas (Ad1/Ad2)', '', 2, { level: 'D', kind: 'exploratory' })],
    fiche: {
      definition: 'Cadence et régularité de la marche stabilisée pendant une minute.', sensor: 'Accéléromètre du téléphone contre le sternum.', feasibility: 'Faisable seul.',
      protocol: 'Allure habituelle, 60 s ; les 2 premières et 2 dernières secondes sont exclues.', raw: 'Accélération 3 axes.',
      algorithm: 'Cadence : pics de pas. Régularité : autocorrélation non biaisée de l’accélération verticale (pics au temps de pas et de foulée, Moe-Nilssen et Helbostad).', unit: 'pas/min ; coefficients sans unité',
      comparator: 'Tapis de marche instrumenté ou centrale inertielle lombaire.', validity: 'Méthode d’autocorrélation validée avec un capteur lombaire. Au sternum et avec un téléphone tenu : non validée. Cadence : prometteuse.',
      confounders: 'Demi-tours, pentes, foule, chaussures, tenue du téléphone.', limits: SAME_DEVICE, ios: IOS.motion,
      refs: 'Moe-Nilssen R, Helbostad JL. Estimation of gait cycle characteristics by trunk accelerometry. J Biomech. 2004.'
    }
  },
  {
    id: 'm.squat', domain: 'motion', title: 'Squats filmés', short: 'Profondeur et symétrie du squat', level: 'D', kind: 'exploratory', minutes: 2, type: 'pose',
    needs: ['camera', 'space', 'stand'], setup: CAM_SETUP, safety: 'Gardez une chaise derrière vous si votre équilibre est incertain. Arrêtez en cas de douleur au genou.', algo: POSE,
    pose: { facing: 'user', vertical: true, views: [{ id: 'squat', text: 'De face, pieds écartés : 5 squats lents, bras tendus devant vous.', say: 'Placez-vous de face. Au signal, faites cinq squats lents, bras tendus devant vous.', countdown: 5, track: 25 }] },
    analyze({ views }) {
      const f = views.squat.frames;
      if (f.length < 30) return { values: {}, flags: ['corps_non_detecte'], quality: 0 };
      const fs = (f.length - 1) / (f[f.length - 1].t - f[0].t);
      const r = squatAnalysis(f, fs);
      return { values: { reps: r.reps, kneeAngleMin: r.kneeAngleMin, asymmetry: r.asymmetry, depth: r.depth }, flags: r.reps < 3 ? ['repetitions_insuffisantes'] : [], quality: r.reps >= 3 ? 1 : 0.3 };
    },
    metrics: [metric('reps', 'Répétitions détectées', '', 0, { primary: true }), metric('kneeAngleMin', 'Angle du genou en bas', '°', 0), metric('asymmetry', 'Écart gauche-droite du genou', '°', 0), metric('depth', 'Descente de la hanche', '% jambe', 0)],
    fiche: {
      definition: 'Profondeur et symétrie de squats filmés de face, à partir des points du corps estimés par la caméra.', sensor: 'Caméra avant ; modèle MediaPipe Pose (sur l’appareil).',
      feasibility: 'Faisable seul avec l’appareil posé ; dépend de la lumière et du cadrage.', protocol: '5 squats lents de face, 25 s de suivi.', raw: 'Coordonnées 2D des 33 points du corps par image.',
      algorithm: 'Pics de descente de la hanche (passe-bas 2 Hz), angle hanche-genou-cheville gauche et droit au point bas.', unit: 'degrés, % de longueur de jambe',
      comparator: 'Capture de mouvement optoélectronique.', validity: 'Angles 2D vus de face : projection, erreur importante hors du plan. Non validé.', confounders: 'Distance, angle de la caméra, vêtements amples, lumière.',
      limits: 'Exploratoire : résultat non interprété.', ios: IOS.camera
    }
  },
  {
    id: 'm.posture', domain: 'motion', title: 'Posture debout (photos)', short: 'Alignement de face et de profil', level: 'D', kind: 'exploratory', minutes: 2, type: 'pose',
    needs: ['camera', 'stand'], setup: CAM_SETUP, algo: POSE,
    pose: { facing: 'user', vertical: true, views: [
      { id: 'front', text: 'De face, debout, bras le long du corps, regard droit devant.', say: 'Placez-vous de face, debout naturellement, bras le long du corps.', countdown: 5, dur: 2, photo: true },
      { id: 'side', text: 'De profil, debout naturellement, bras le long du corps.', say: 'Tournez-vous de profil, debout naturellement.', countdown: 5, dur: 2, photo: true }
    ] },
    analyze({ views }) {
      const pf = averageFrames(views.front.frames), ps = averageFrames(views.side.frames);
      if (!pf || !ps) return { values: {}, flags: ['corps_non_detecte'], quality: 0 };
      const f = frontPosture(pf), s = sidePosture(ps);
      return { values: { shoulderTilt: f.shoulderTilt, pelvisTilt: f.pelvisTilt, headTilt: f.headTilt, trunkShift: f.trunkShift, headForward: s.headForward, craniovertebral: s.craniovertebralApprox, trunkLean: s.trunkLean }, conditions: { side: s.side }, flags: [], quality: Math.min(...[P.lShoulder, P.rShoulder, P.lHip, P.rHip].map(k => pf[k].v)) };
    },
    metrics: [metric('shoulderTilt', 'Inclinaison des épaules', '°', 1, { primary: true }), metric('pelvisTilt', 'Inclinaison du bassin', '°', 1), metric('headTilt', 'Inclinaison de la tête', '°', 1), metric('headForward', 'Avancée de la tête (profil)', '% tronc', 0), metric('craniovertebral', 'Angle oreille-épaule (approché)', '°', 0), metric('trunkLean', 'Inclinaison du tronc', '°', 1)],
    fiche: {
      definition: 'Indicateurs géométriques d’alignement debout, de face et de profil, avec photos pour le suivi visuel.', sensor: 'Caméra avant ; MediaPipe Pose.', feasibility: 'Faisable seul, appareil posé.',
      protocol: 'Deux vues de 2 s ; positions moyennées sur la vue ; verticalité de l’appareil contrôlée par l’accéléromètre.', raw: 'Points 2D, photos si vous l’acceptez.',
      algorithm: 'Angles entre points (épaules, hanches, oreilles) et pourcentages de longueurs. L’angle cranio-vertébral utilise l’épaule au lieu de C7 : approximation grossière.', unit: 'degrés, %',
      comparator: 'Photogrammétrie posturale avec marqueurs.', validity: 'Non validé ; erreurs de quelques degrés attendues.', confounders: 'Inclinaison de l’appareil, vêtements, cheveux, position des pieds.',
      limits: 'Exploratoire. Ne permet aucun diagnostic (scoliose, etc.).', ios: IOS.camera
    }
  },
  {
    id: 'm.rom.shoulder', domain: 'motion', title: 'Amplitude des épaules (vidéo)', short: 'Élévation des bras', level: 'D', kind: 'exploratory', minutes: 2, type: 'pose',
    needs: ['camera', 'stand'], setup: CAM_SETUP, safety: 'Ne forcez pas en cas de douleur.', algo: POSE,
    pose: { facing: 'user', vertical: true, views: [
      { id: 'abd', text: 'De face : levez lentement les deux bras sur les côtés, le plus haut possible, puis redescendez.', say: 'De face, levez lentement les deux bras sur les côtés, le plus haut possible, puis redescendez.', countdown: 5, track: 8 },
      { id: 'flex', text: 'De profil : levez lentement le bras le plus proche de l’appareil devant vous, le plus haut possible.', say: 'De profil, levez lentement le bras devant vous, le plus haut possible.', countdown: 5, track: 8 }
    ] },
    analyze({ views }) {
      const maxOver = (frames, fn) => frames.reduce((m, f) => Math.max(m, fn(f.p)), NaN);
      const vis = (p, ks) => ks.every(k => p[k].v > 0.5);
      const abdR = maxOver(views.abd.frames.filter(f => vis(f.p, [P.rHip, P.rShoulder, P.rElbow])), p => rom.shoulderAbduction(p, 'R'));
      const abdL = maxOver(views.abd.frames.filter(f => vis(f.p, [P.lHip, P.lShoulder, P.lElbow])), p => rom.shoulderAbduction(p, 'L'));
      const ff = views.flex.frames;
      const side = ff.length && mean(ff.map(f => f.p[P.lShoulder].v)) >= mean(ff.map(f => f.p[P.rShoulder].v)) ? 'L' : 'R';
      const flex = maxOver(ff, p => rom.shoulderFlexion(p, side));
      return { values: { abdR, abdL, flex }, conditions: { flexSide: side }, flags: Number.isFinite(abdR + abdL + flex) ? [] : ['points_non_visibles'], quality: 1 };
    },
    metrics: [metric('abdR', 'Élévation latérale, droite', '°', 0, { primary: true }), metric('abdL', 'Élévation latérale, gauche', '°', 0), metric('flex', 'Élévation avant (côté filmé)', '°', 0)],
    fiche: {
      definition: 'Angle maximal bras-tronc lors de l’élévation latérale (abduction) et antérieure (flexion), estimé par vidéo.', sensor: 'Caméra avant ; MediaPipe Pose.',
      feasibility: 'Faisable seul, appareil posé.', protocol: 'Mouvement lent jusqu’à l’amplitude maximale, 8 s par vue.', raw: 'Points 2D.', algorithm: 'Angle hanche-épaule-coude maximal sur la vue.', unit: 'degrés',
      comparator: 'Goniomètre manuel ou capture de mouvement.', validity: 'Non validé. Projection 2D : erreur si le bras sort du plan de l’image.', confounders: 'Compensation du tronc, orientation du corps, vêtements.',
      limits: 'Exploratoire.', ios: IOS.camera
    }
  },
  {
    id: 'm.rom.hip', domain: 'motion', title: 'Flexion de hanche (vidéo)', short: 'Montée du genou', level: 'D', kind: 'exploratory', minutes: 2, type: 'pose',
    needs: ['camera', 'stand', 'chair'], setup: [...CAM_SETUP, 'Une chaise à côté de vous pour vous tenir.'], safety: 'Tenez-vous à un appui stable.', algo: POSE,
    pose: { facing: 'user', vertical: true, views: ['R', 'L'].map(s => ({ id: s, text: `De profil, côté ${s === 'R' ? 'droit' : 'gauche'} vers l’appareil : montez le genou ${s === 'R' ? 'droit' : 'gauche'} le plus haut possible, puis redescendez.`, say: `De profil, montez le genou ${s === 'R' ? 'droit' : 'gauche'} le plus haut possible, en vous tenant.`, countdown: 5, track: 8 })) },
    analyze({ views }) {
      const v = {};
      for (const s of ['R', 'L']) v[`hip${s}`] = views[s].frames.reduce((m, f) => Math.max(m, rom.hipFlexion(f.p, s)), NaN);
      return { values: v, flags: [], quality: 1 };
    },
    metrics: [metric('hipR', 'Flexion de hanche droite', '°', 0, { primary: true }), metric('hipL', 'Flexion de hanche gauche', '°', 0)],
    fiche: { definition: 'Angle maximal tronc-cuisse lors de la montée active du genou debout.', sensor: 'Caméra avant ; MediaPipe Pose.', protocol: 'Debout de profil, appui d’une main, 8 s par côté.', algorithm: '180° moins l’angle épaule-hanche-genou.', unit: 'degrés', comparator: 'Goniomètre.', validity: 'Non validé (2D, compensation du bassin).', limits: 'Exploratoire.', ios: IOS.camera }
  },
  {
    id: 'm.rom.knee', domain: 'motion', title: 'Flexion du genou (vidéo)', short: 'Talon vers la fesse', level: 'D', kind: 'exploratory', minutes: 2, type: 'pose',
    needs: ['camera', 'stand', 'chair'], setup: [...CAM_SETUP, 'Une chaise à côté de vous pour vous tenir.'], safety: 'Tenez-vous à un appui stable.', algo: POSE,
    pose: { facing: 'user', vertical: true, views: ['R', 'L'].map(s => ({ id: s, text: `De profil, côté ${s === 'R' ? 'droit' : 'gauche'} vers l’appareil : ramenez le talon ${s === 'R' ? 'droit' : 'gauche'} vers la fesse, le plus loin possible.`, say: 'De profil, ramenez le talon vers la fesse, le plus loin possible, en vous tenant.', countdown: 5, track: 8 })) },
    analyze({ views }) {
      const v = {};
      for (const s of ['R', 'L']) v[`knee${s}`] = views[s].frames.reduce((m, f) => Math.max(m, rom.kneeFlexion(f.p, s)), NaN);
      return { values: v, flags: [], quality: 1 };
    },
    metrics: [metric('kneeR', 'Flexion du genou droit', '°', 0, { primary: true }), metric('kneeL', 'Flexion du genou gauche', '°', 0)],
    fiche: { definition: 'Angle maximal de flexion active du genou, debout.', sensor: 'Caméra avant ; MediaPipe Pose.', protocol: 'Debout de profil, appui d’une main, 8 s par côté.', algorithm: '180° moins l’angle hanche-genou-cheville.', unit: 'degrés', comparator: 'Goniomètre.', validity: 'Non validé (2D).', limits: 'Exploratoire.', ios: IOS.camera }
  },
  {
    id: 'm.rom.neck', domain: 'motion', title: 'Mobilité du cou (inclinomètre)', short: 'Flexion, extension, inclinaisons, rotations', level: 'B', kind: 'measured', minutes: 3, type: 'motion',
    needs: ['motion'], setup: ['Assis droit sur une chaise, dos contre le dossier.', 'Tenez le téléphone à plat contre le front, écran vers l’extérieur, sans appuyer.'], safety: 'Mouvements lents, sans forcer. Ne faites pas ce test en cas de douleur cervicale aiguë, de traumatisme récent ou de vertiges.', algo: MOTION,
    motion: () => {
      const back = id => ({ id, label: 'Retour', text: 'Revenez lentement au centre.', say: 'Revenez au centre.', dur: 3 });
      const move = (id, text) => ({ id, label: 'Mouvement', text, say: `${text} Tenez la position.`, dur: 7 });
      return {
        placement: 'Téléphone à plat contre le front.',
        phases: [
          { id: 'neutral', label: 'Position neutre', text: 'Regard droit devant, tête droite.', say: 'Assis droit, téléphone contre le front, regard droit devant. Ne bougez plus.', dur: 4, still: true },
          move('flex', 'Penchez la tête en avant, menton vers la poitrine.'), back('b1'),
          move('ext', 'Penchez la tête en arrière, regard vers le plafond.'), back('b2'),
          move('latR', 'Penchez l’oreille droite vers l’épaule droite.'), back('b3'),
          move('latL', 'Penchez l’oreille gauche vers l’épaule gauche.'), back('b4'),
          move('rotR', 'Tournez la tête vers la droite.'), back('b5'),
          move('rotL', 'Tournez la tête vers la gauche.'), back('b6')
        ]
      };
    },
    analyze({ u, marks }) {
      const ref = neutralRef(u, marks);
      const v = {}, flags = [];
      for (const id of ['flex', 'ext', 'latR', 'latL']) {
        const r = maxTilt(u, ref, marks[`${id}:start`], marks[`${id}:end`]);
        v[id] = r.angle;
        if (r.heldSec < 1) flags.push(`position_non_tenue_${id}`);
      }
      const rot = verticalRotation(u);
      for (const id of ['rotR', 'rotL']) {
        const i0 = Math.round(marks[`${id}:start`] * u.fs), i1 = Math.min(rot.length, Math.round(marks[`${id}:end`] * u.fs));
        let m = 0; for (let i = i0; i < i1; i++) m = Math.max(m, Math.abs(rot[i] - rot[i0]));
        v[id] = m;
      }
      return { values: v, flags, quality: flags.length ? 0.6 : 1 };
    },
    metrics: [metric('flex', 'Flexion', '°', 0, { primary: true }), metric('ext', 'Extension', '°', 0), metric('latR', 'Inclinaison droite', '°', 0), metric('latL', 'Inclinaison gauche', '°', 0), metric('rotR', 'Rotation droite', '°', 0, { level: 'D', kind: 'exploratory' }), metric('rotL', 'Rotation gauche', '°', 0, { level: 'D', kind: 'exploratory' })],
    fiche: {
      definition: 'Amplitudes actives du cou mesurées en tenant le téléphone contre le front.', sensor: 'Accéléromètre (inclinaisons) et gyroscope (rotations).', feasibility: 'Faisable seul, assis.',
      protocol: 'Position neutre de référence (4 s), puis 6 mouvements de 7 s séparés de retours au centre. Seuls les instants immobiles sont retenus pour les inclinaisons.', raw: 'Accélération et vitesse angulaire 3 axes.',
      algorithm: 'Angle entre le vecteur gravité de référence et le vecteur gravité filtré (passe-bas 1,5 Hz) ; rotations par intégration du gyroscope autour de la verticale (dérive possible).', unit: 'degrés',
      comparator: 'Inclinomètre ou goniomètre cervical (CROM).', validity: 'L’accéléromètre mesure bien un angle par rapport à la gravité. Validité du protocole « téléphone tenu au front » non établie ; rotations par gyroscope exploratoires.',
      confounders: 'Mouvement du tronc, glissement du téléphone, douleur.', limits: SAME_DEVICE, ios: IOS.motion
    }
  },
  {
    id: 'm.rom.ankle', domain: 'motion', title: 'Fente vers le mur (cheville)', short: 'Dorsiflexion de cheville en charge', level: 'B', kind: 'measured', minutes: 3, type: 'motion',
    needs: ['motion', 'wall'], setup: ['Face à un mur, un pied en avant à environ 10 cm du mur.', 'Tenez le téléphone à plat contre le devant du tibia, juste sous le genou, bord court vers le haut.'], safety: 'Appuyez-vous au mur avec l’autre main. Arrêtez en cas de douleur.', algo: MOTION,
    motion: {
      placement: 'Téléphone à plat contre le tibia.',
      phases: ['R', 'L'].flatMap(s => [
        { id: `neutral${s}`, label: s === 'R' ? 'Jambe droite' : 'Jambe gauche', text: `Debout droit, téléphone contre le tibia ${s === 'R' ? 'droit' : 'gauche'}.`, say: `Jambe ${s === 'R' ? 'droite' : 'gauche'} devant. Tenez le téléphone contre le tibia, jambe droite. Ne bougez plus.`, dur: 4, still: true },
        { id: `lunge${s}`, label: 'Fente', text: 'Avancez le genou vers le mur le plus loin possible, talon au sol, et tenez.', say: 'Avancez le genou vers le mur, le plus loin possible, sans décoller le talon. Tenez la position.', dur: 8, end: 'Relâchez' }
      ])
    },
    analyze({ u, marks }) {
      const v = {}, flags = [];
      for (const s of ['R', 'L']) {
        const ref = neutralRef(u, marks, `neutral${s}`);
        const r = maxTilt(u, ref, marks[`lunge${s}:start`], marks[`lunge${s}:end`]);
        v[`ankle${s}`] = r.angle;
        if (r.heldSec < 1) flags.push(`position_non_tenue_${s}`);
      }
      v.asymmetry = Math.abs(v.ankleR - v.ankleL);
      return { values: v, flags, quality: flags.length ? 0.6 : 1 };
    },
    metrics: [metric('ankleR', 'Inclinaison du tibia, droite', '°', 0, { primary: true }), metric('ankleL', 'Inclinaison du tibia, gauche', '°', 0), metric('asymmetry', 'Écart droite-gauche', '°', 0)],
    fiche: {
      definition: 'Inclinaison maximale du tibia vers l’avant en fente, talon au sol (dorsiflexion de cheville en charge).', sensor: 'Accéléromètre du téléphone tenu contre le tibia.', feasibility: 'Faisable seul avec un mur.',
      protocol: 'Référence jambe droite (4 s), puis fente maximale tenue (8 s), chaque côté.', raw: 'Accélération 3 axes.', algorithm: 'Angle entre gravité de référence et gravité pendant la fente, instants immobiles uniquement.', unit: 'degrés',
      comparator: 'Inclinomètre posé sur le tibia ou distance pied-mur.', validity: 'Principe inclinométrique éprouvé ; protocole KŌMØ non validé.', confounders: 'Talon qui se soulève, position du téléphone, rotation du pied.', limits: SAME_DEVICE, ios: IOS.motion
    }
  },
  {
    id: 'm.smooth', domain: 'motion', title: 'Fluidité d’un geste du bras', short: 'Atteinte vers l’avant', level: 'D', kind: 'exploratory', minutes: 1, type: 'motion',
    needs: ['motion'], setup: ['Assis ou debout, téléphone tenu dans la main dominante, contre la poitrine.'], algo: MOTION, alsoIn: ['neuromotor'],
    motion: { placement: 'Téléphone dans la main.', phases: [phase.prep('Téléphone dans la main, contre la poitrine.', 'Tenez le téléphone dans votre main, contre la poitrine. Ne bougez plus.', 3), phase.timed('reach', 'Gestes', 'Tendez le bras vers l’avant puis ramenez le téléphone contre la poitrine, 5 fois, à vitesse naturelle.', 'Au signal, tendez le bras vers l’avant puis ramenez le téléphone, cinq fois, à vitesse naturelle.', 20)] },
    analyze({ u, marks }) {
      const r = movementSmoothness(u, marks['reach:start'], marks['reach:end']);
      return { values: { sparc: r.sparc, movements: r.movements }, flags: r.movements < 4 ? ['gestes_insuffisants'] : [], quality: r.movements >= 4 ? 1 : 0.4 };
    },
    metrics: [metric('sparc', 'Fluidité (SPARC)', '', 2, { primary: true }), metric('movements', 'Gestes analysés', '', 0)],
    fiche: { definition: 'Fluidité des gestes d’atteinte, par la longueur d’arc spectrale (SPARC) de la vitesse angulaire.', sensor: 'Gyroscope.', protocol: '5 gestes aller-retour en 20 s.', algorithm: 'Segmentation des gestes (> 20 % du pic de vitesse), SPARC par geste, médiane.', unit: 'sans unité (plus proche de 0 = plus fluide)', comparator: 'Capture de mouvement.', validity: 'SPARC validé sur la vitesse linéaire de la main ; calcul sur la vitesse angulaire du téléphone non validé.', limits: 'Exploratoire.', ios: IOS.motion, refs: 'Balasubramanian S et al. On the analysis of movement smoothness. J Neuroeng Rehabil. 2015.' }
  }
];
