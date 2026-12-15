// Domaine 9 — Vision.
import * as vis from '../runners/vision.js';
import { mean, std, median } from '../signal/dsp.js';
import { metric, IOS, SAME_DEVICE } from './common.js';

const SCREEN = 'Écran calibré avec une carte au format bancaire ; luminosité au maximum ; mode nuit, Night Shift et filtres de couleur désactivés.';
const DIST = 'La distance de lecture n’est pas mesurée par l’appareil : une distance différente change le résultat.';

/** Corrélation de Pearson. */
function corr(a, b) {
  const ma = mean(a), mb = mean(b);
  let s = 0, sa = 0, sb = 0;
  for (let i = 0; i < a.length; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; }
  return s / Math.sqrt(sa * sb || 1);
}

export default [
  {
    id: 'v.calib', domain: 'vision', title: 'Calibrage de l’écran', short: 'Indispensable aux tests de vision', level: 'B', kind: 'computed', minutes: 1, type: 'custom', run: vis.calibrate, utility: true, needs: ['card'],
    setup: ['Une carte au format bancaire (carte de fidélité, carte de transport…).'],
    metrics: [metric('pxPerMm', 'Pixels par millimètre', 'px/mm', 2, { primary: true })],
    fiche: { definition: 'Nombre de pixels CSS par millimètre de l’écran, obtenu en ajustant un rectangle à la largeur d’une carte de 85,6 mm.', sensor: 'Écran tactile.', protocol: 'Ajustement visuel du rectangle contre la carte posée sur l’écran.', algorithm: 'Largeur en pixels / 85,6.', unit: 'px/mm', comparator: 'Densité de pixels donnée par le fabricant.', validity: 'Erreur de l’ordre de 1 à 2 % selon le soin de l’ajustement.', limits: 'À refaire si vous changez d’appareil ou de zoom du navigateur.', ios: 'iPhone et iPad : le zoom de Safari doit rester à 100 %.' }
  },
  {
    id: 'v.near', domain: 'vision', title: 'Acuité visuelle de près', short: 'E orienté à 40 cm, chaque œil', level: 'B', kind: 'measured', minutes: 4, type: 'custom', run: vis.acuity, needs: ['calibration', 'touch'], alsoIn: ['sensory'],
    setup: ['Lumière ambiante normale, sans reflet sur l’écran.', 'Vos lunettes ou lentilles habituelles pour lire.', SCREEN],
    task: { distanceMm: 400, eyes: ['OD', 'OG'], start: 1.0 },
    metrics: [metric('logMAROD', 'Acuité de près, œil droit', 'logMAR', 2, { primary: true }), metric('logMAROG', 'Acuité de près, œil gauche', 'logMAR', 2), metric('decimalOD', 'Œil droit (décimal)', '/10', 1, { kind: 'computed', scale: 10 }), metric('decimalOG', 'Œil gauche (décimal)', '/10', 1, { kind: 'computed', scale: 10 })],
    fiche: { definition: 'Plus petite taille de E dont l’orientation est reconnue à 40 cm, chaque œil, en logMAR (0 = 10/10 ; plus bas = meilleur).', sensor: 'Écran calibré.', feasibility: 'Faisable seul ; la distance doit être respectée.', protocol: 'Lignes de 5 optotypes de 1,0 à −0,3 logMAR par pas de 0,1 ; arrêt à 3 erreurs sur une ligne ; taille arrondie au pixel physique et contrôlée (arrêt si l’écran ne peut plus afficher la taille exacte).', algorithm: 'Cotation lettre par lettre : logMAR = départ + 0,1 − 0,02 × réponses justes.', unit: 'logMAR', comparator: 'Échelle ETDRS de près en éclairage standardisé.', validity: 'Principe validé (E de Snellen, cotation ETDRS). ' + DIST + ' Résolution d’écran limitante pour les meilleures acuités.', confounders: 'Distance, éclairage, correction portée, fatigue, presbytie.', limits: 'Ne détecte ni ne diagnostique aucune maladie de l’œil. ' + SAME_DEVICE, ios: IOS.touch, refs: 'Ferris FL et al. New visual acuity charts for clinical research. Am J Ophthalmol. 1982.' }
  },
  {
    id: 'v.far', domain: 'vision', title: 'Acuité visuelle de loin (2 m)', short: 'Réponses à la voix', level: 'B', kind: 'measured', minutes: 5, type: 'custom', run: vis.acuity, needs: ['calibration', 'speech'], alsoIn: ['sensory'],
    setup: ['Appareil posé debout à hauteur des yeux, à 2 mètres mesurés.', 'Vos lunettes ou lentilles habituelles pour voir de loin.', SCREEN, 'Si la reconnaissance vocale ne marche pas, une autre personne peut toucher les flèches pour vous.'],
    task: { distanceMm: 2000, eyes: ['OD', 'OG'], start: 1.0, voice: true },
    metrics: [metric('logMAROD', 'Acuité de loin, œil droit', 'logMAR', 2, { primary: true }), metric('logMAROG', 'Acuité de loin, œil gauche', 'logMAR', 2)],
    fiche: { definition: 'Acuité de loin à 2 m, chaque œil, réponses orales (haut, bas, gauche, droite).', sensor: 'Écran calibré, micro (reconnaissance vocale du navigateur).', protocol: 'Comme l’acuité de près, à 2 m.', algorithm: 'Cotation lettre par lettre.', unit: 'logMAR', comparator: 'Échelle ETDRS à 4 m.', validity: 'Principe validé ; distance non contrôlée ; la reconnaissance vocale peut se tromper (réponse au toucher possible).', limits: 'Ne remplace pas un examen chez l’ophtalmologiste ou l’opticien. ' + SAME_DEVICE, ios: 'iPhone et iPad (Safari) : reconnaissance vocale disponible selon la version et la langue.', refs: 'Ferris FL et al. Am J Ophthalmol. 1982.' }
  },
  {
    id: 'v.contrast', domain: 'vision', title: 'Sensibilité aux contrastes', short: 'E de plus en plus pâle', level: 'D', kind: 'exploratory', minutes: 3, type: 'custom', run: vis.contrast, needs: ['calibration', 'touch'], alsoIn: ['sensory'],
    setup: [SCREEN, 'Pas de reflet, lumière ambiante modérée.'],
    metrics: [metric('logCS', 'Sensibilité aux contrastes', 'log', 2, { primary: true })],
    fiche: { definition: 'Contraste le plus faible auquel l’orientation d’un grand E est reconnue (logCS ; plus haut = meilleur).', sensor: 'Écran calibré.', protocol: 'Paliers de 0,15 log ; palier réussi avec 2 bonnes réponses sur 3 ; E d’environ 1,3 logMAR à 40 cm.', algorithm: 'Dernier palier réussi ; niveaux de gris calculés par la courbe sRGB.', unit: 'log de sensibilité', comparator: 'Planche de Pelli-Robson.', validity: 'La luminance réelle de l’écran (courbe, luminosité automatique, True Tone) n’est pas mesurée ; les écrans 8 bits limitent les faibles contrastes (plafond signalé). Exploratoire.', limits: 'Exploratoire.', ios: IOS.touch, refs: 'Pelli DG, Robson JG, Wilkins AJ. The design of a new letter chart for measuring contrast sensitivity. Clin Vis Sci. 1988.' }
  },
  {
    id: 'v.color', domain: 'vision', title: 'Vision des couleurs', short: 'Anneaux colorés dans des points', level: 'D', kind: 'exploratory', minutes: 4, type: 'custom', run: vis.color, needs: ['touch'], alsoIn: ['sensory'],
    setup: [SCREEN],
    metrics: [metric('protan', 'Seuil axe rouge (protan)', '×10⁻³', 1, { primary: true }), metric('deutan', 'Seuil axe vert (deutan)', '×10⁻³', 1), metric('tritan', 'Seuil axe bleu-jaune (tritan)', '×10⁻³', 1)],
    fiche: { definition: 'Plus petite différence de chromaticité permettant de voir l’ouverture d’un anneau dessiné en points colorés, le long des trois axes de confusion.', sensor: 'Écran.', protocol: 'Escalier 2-bas/1-haut par axe, bruit de luminance pour empêcher de repérer l’anneau par sa clarté.', algorithm: 'Moyenne géométrique des 4 derniers renversements ; distance dans l’espace de chromaticité CIE 1931 vers le point de copunctualité.', unit: 'distance de chromaticité ×10⁻³', comparator: 'Planches d’Ishihara, anomaloscope, Cambridge Colour Test.', validity: 'Les couleurs réelles de l’écran ne sont pas mesurées (l’écran est supposé sRGB). Exploratoire ; ne permet pas de diagnostiquer un daltonisme.', limits: 'Exploratoire.', ios: IOS.touch, refs: 'Regan BC, Reffin JP, Mollon JD. Luminance noise and the rapid determination of discrimination ellipses in colour deficiency. Vision Res. 1994.' }
  },
  {
    id: 'v.reading', domain: 'vision', title: 'Vitesse de lecture', short: 'Texte à taille fixe', level: 'B', kind: 'measured', minutes: 2, type: 'custom', run: vis.reading, needs: ['touch'], alsoIn: ['cognitive'],
    setup: ['Appareil à 40 cm, correction habituelle de près.', 'Écran calibré de préférence (taille de texte fixe en millimètres).'],
    metrics: [metric('wpm', 'Vitesse de lecture', 'mots/min', 0, { primary: true }), metric('accuracy', 'Exactitude', '%', 0, { level: 'D', kind: 'exploratory' })],
    fiche: { definition: 'Vitesse de lecture à voix haute d’un court texte de taille physique fixe.', sensor: 'Écran, chronomètre ; micro et reconnaissance vocale pour l’exactitude si disponibles.', protocol: 'Un des trois textes KŌMØ ; chronométrage entre « Commencer » et « Terminé ».', algorithm: 'Mots / durée ; exactitude par distance d’édition entre texte et transcription, sinon estimation déclarée.', unit: 'mots par minute', comparator: 'Cartes de lecture standardisées (MNREAD).', validity: 'Vitesse : prometteuse. Exactitude par reconnaissance vocale : exploratoire.', confounders: 'Distance, correction, familiarité du texte.', limits: SAME_DEVICE, ios: IOS.touch }
  },
  {
    id: 'v.eyes', domain: 'vision', title: 'Mouvements des yeux', short: 'Poursuite et saccades par la caméra', level: 'D', kind: 'exploratory', minutes: 1.5, type: 'face', needs: ['camera'], alsoIn: ['neuromotor'],
    setup: ['Appareil posé ou calé à 40 cm, bien en face de vous, bonne lumière sur le visage.', 'Sans lunettes si possible.'],
    face: { mode: 'eyes' },
    analyze({ log, marks }) {
      const P = log.filter(l => l.t >= marks.pursuitStart + 2 && l.t <= marks.pursuitEnd && Number.isFinite(l.gaze));
      const r = P.length > 30 ? corr(P.map(l => l.target), P.map(l => l.gaze)) : NaN;
      const lat = [];
      for (const j of marks.jumps) {
        const pre = log.filter(l => l.t > j.t - 0.3 && l.t <= j.t && Number.isFinite(l.gaze));
        const post = log.filter(l => l.t > j.t && l.t < j.t + 1 && Number.isFinite(l.gaze));
        if (pre.length < 3 || post.length < 10) continue;
        const base = median(pre.map(l => l.gaze)), end = median(post.slice(-5).map(l => l.gaze));
        const amp = end - base;
        if (Math.abs(amp) < 0.03) continue;
        const hit = post.find(l => (l.gaze - base) / amp > 0.5);
        if (hit) lat.push((hit.t - j.t) * 1000);
      }
      const yawSd = std(log.map(l => l.yaw).filter(Number.isFinite));
      const flags = [];
      if (yawSd > 5) flags.push('tete_en_mouvement');
      if (lat.length < 6) flags.push('saccades_peu_detectees');
      return { values: { pursuit: Math.abs(r), saccadeLatency: median(lat), saccades: lat.length, headYawSd: yawSd }, flags, quality: flags.length ? 0.4 : 1, conditions: { fps: Math.round(log.length / (marks.end - marks.pursuitStart)) } };
    },
    metrics: [metric('pursuit', 'Qualité de la poursuite (corrélation)', '', 2, { primary: true }), metric('saccadeLatency', 'Latence des saccades (médiane)', 'ms', 0), metric('saccades', 'Saccades analysées', '/12', 0)],
    fiche: { definition: 'Suivi d’une cible mobile par le regard (corrélation cible-regard) et délai de départ des saccades vers une cible qui saute.', sensor: 'Caméra avant ; position de l’iris par le maillage du visage MediaPipe.', protocol: '16 s de poursuite sinusoïdale (0,25 Hz), puis 12 sauts gauche-droite à intervalles irréguliers.', algorithm: 'Position horizontale normalisée de l’iris dans l’œil ; corrélation avec la cible ; latence = premier instant où le regard a parcouru la moitié du saut.', unit: 'sans unité, ms', comparator: 'Oculomètre de recherche (≥ 250 Hz).', validity: 'À 30 images/s et sans calibrage du regard, la précision temporelle et spatiale est très limitée. Exploratoire.', limits: 'Exploratoire.', ios: IOS.camera }
  },
  {
    id: 'v.optician', domain: 'vision', title: 'Examen de la vue (compte rendu)', short: 'Correction, pression intraoculaire', level: 'E', kind: 'external', minutes: 2, type: 'entry',
    guide: ['Recopiez l’ordonnance ou le compte rendu de l’opticien ou de l’ophtalmologiste.'],
    fields: [
      { key: 'sphOD', label: 'Sphère, œil droit', unit: 'δ', min: -25, max: 25, step: 0.25 }, { key: 'sphOG', label: 'Sphère, œil gauche', unit: 'δ', min: -25, max: 25, step: 0.25 },
      { key: 'cylOD', label: 'Cylindre, œil droit', unit: 'δ', min: -10, max: 10, step: 0.25, optional: true }, { key: 'cylOG', label: 'Cylindre, œil gauche', unit: 'δ', min: -10, max: 10, step: 0.25, optional: true },
      { key: 'add', label: 'Addition (presbytie)', unit: 'δ', min: 0, max: 4, step: 0.25, optional: true },
      { key: 'iopOD', label: 'Pression intraoculaire, œil droit', unit: 'mmHg', min: 5, max: 60, optional: true }, { key: 'iopOG', label: 'Pression intraoculaire, œil gauche', unit: 'mmHg', min: 5, max: 60, optional: true },
      { key: 'date', label: 'Date de l’examen', type: 'date', condition: true }
    ],
    metrics: [metric('sphOD', 'Sphère OD', 'δ', 2, { primary: true }), metric('sphOG', 'Sphère OG', 'δ', 2), metric('add', 'Addition', 'δ', 2), metric('iopOD', 'Pression OD', 'mmHg', 0), metric('iopOG', 'Pression OG', 'mmHg', 0)],
    fiche: { definition: 'Réfraction et pression intraoculaire mesurées par un professionnel.', sensor: 'Aucun capteur du téléphone.', feasibility: 'Impossible avec le téléphone seul (niveau E) : la réfraction, la pression intraoculaire et le fond d’œil exigent des instruments.', algorithm: 'Aucun.', comparator: 'Sans objet.', validity: 'Celle de l’examen réalisé.', limits: 'KŌMØ n’interprète pas ces valeurs.', ios: IOS.none }
  }
];
