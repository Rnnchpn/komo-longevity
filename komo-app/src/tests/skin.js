// Domaine 8 — Peau. Photo standardisée du visage : indicateurs exploratoires, utiles surtout pour le suivi visuel.
import { extractRegion, skinRegionMetrics, lightingQuality, sharpness, ALGO_VERSION as IMAGE } from '../signal/image.js';
import { skinRegions, facialAsymmetry } from '../signal/pose.js';
import { scale } from '../runners/questionnaire.js';
import { metric, avg, IOS } from './common.js';

export default [
  {
    id: 'sk.face', domain: 'skin', title: 'Photo de peau standardisée', short: 'Teint, rougeurs, taches, ridules (exploratoire)', level: 'D', kind: 'exploratory', minutes: 2, type: 'face', needs: ['camera'], algo: IMAGE,
    setup: ['Face à une fenêtre, en lumière du jour indirecte, sans soleil direct ni lampe colorée.', 'Visage démaquillé, cheveux dégagés du front, sans lunettes.', 'Même lieu et même heure d’une fois sur l’autre.'],
    face: { mode: 'still' },
    analyze({ image, pts }) {
      const R = skinRegions(pts), s = R.iod / 100;
      const m = k => skinRegionMetrics(extractRegion(image, R[k]), s);
      const cR = m('cheekR'), cL = m('cheekL'), fo = m('forehead'), uR = m('underEyeR'), uL = m('underEyeL'), wR = m('crowR'), wL = m('crowL');
      const light = lightingQuality(cR, cL);
      const flags = [...light.flags];
      if (sharpness(image) < 20) flags.push('photo_floue');
      const values = {
        lightness: avg([cR.L, cL.L, fo.L]), redness: avg([cR.a, cL.a]), rednessArea: 100 * avg([cR.rednessArea, cL.rednessArea]),
        unevenness: avg([cR.unevenness, cL.unevenness, fo.unevenness]), spots: cR.spots + cL.spots + fo.spots,
        darkCircles: avg([cR.L, cL.L]) - avg([uR.L, uL.L]), crowLines: 100 * avg([wR.edgeDensity, wL.edgeDensity]), foreheadLines: 100 * fo.edgeDensity,
        asymmetry: facialAsymmetry(pts).index, lightAsymmetry: light.asymmetry
      };
      return { values, flags, quality: light.ok ? 1 : 0.4, conditions: { interocularPx: Math.round(R.iod) } };
    },
    metrics: [
      metric('lightness', 'Clarté du teint (L*)', '', 1, { primary: true }), metric('redness', 'Rougeur des joues (a*)', '', 1), metric('rednessArea', 'Zones rouges des joues', '%', 1), metric('unevenness', 'Irrégularité du teint', '', 2),
      metric('spots', 'Taches détectées', '', 0), metric('darkCircles', 'Contraste des cernes (ΔL*)', '', 1), metric('crowLines', 'Densité de ridules (pattes d’oie)', '%', 1), metric('foreheadLines', 'Densité de ridules (front)', '%', 1), metric('asymmetry', 'Asymétrie du visage (indice)', '%', 1)
    ],
    fiche: {
      definition: 'Indicateurs colorimétriques et de texture mesurés sur des zones du visage repérées automatiquement, à partir d’une photo prise dans des conditions contrôlées.',
      sensor: 'Caméra avant ; maillage du visage MediaPipe (478 points, sur l’appareil).', feasibility: 'Faisable seul ; très dépendant de la lumière.',
      protocol: 'Contrôle automatique de la distance (distance interoculaire 17 à 34 % de la largeur de l’image), de l’orientation (lacet < 8°, roulis < 6°) ; capture automatique après 1,5 s stable ; points recalculés sur l’image figée.',
      raw: 'Photo (conservée seulement si vous l’acceptez), points du visage.', algorithm: 'Conversion sRGB vers CIELAB (D65) ; zones circulaires proportionnelles à la distance interoculaire ; taches = zones plus sombres de 4 L* que leur voisinage ; ridules = proportion de pixels de fort gradient ; asymétrie = écart des points symétriques reflétés.',
      unit: 'unités CIELAB, %, nombre', comparator: 'Colorimètre de contact, imagerie standardisée de dermatologie (cabine d’éclairage).',
      validity: 'L’appareil photo, sa balance des blancs automatique et la lumière ambiante ne sont pas contrôlés : les valeurs absolues n’ont pas de sens et les écarts d’une séance à l’autre peuvent venir de la lumière. Aucune validation.',
      confounders: 'Lumière, maquillage, soin appliqué, rougeur liée à l’effort ou à la chaleur, distance, modèle de téléphone.',
      limits: 'Exploratoire : ne détecte ni ne surveille aucune lésion (grain de beauté, cancer de la peau). Toute lésion qui change doit être montrée à un médecin.', ios: IOS.camera
    }
  },
  {
    id: 'sk.habits', domain: 'skin', title: 'Peau et soleil', short: 'Phototype, exposition, protection', level: 'C', kind: 'declared', minutes: 2, type: 'questionnaire',
    items: [
      { id: 'phototype', type: 'scale', text: 'Comment votre peau réagit-elle au soleil sans protection ?', options: [{ v: 1, label: 'Brûle toujours, ne bronze jamais' }, { v: 2, label: 'Brûle facilement, bronze peu' }, { v: 3, label: 'Brûle parfois, bronze progressivement' }, { v: 4, label: 'Brûle rarement, bronze facilement' }, { v: 5, label: 'Brûle très rarement, bronze beaucoup' }, { v: 6, label: 'Ne brûle jamais' }] },
      { id: 'sun', type: 'scale', text: 'En été, combien de temps passez-vous au soleil par jour ?', options: scale(['Moins de 30 min', '30 min à 1 h', '1 à 3 h', 'Plus de 3 h']) },
      { id: 'burns', type: 'scale', text: 'Combien de coups de soleil avez-vous eus l’an dernier ?', options: scale(['Aucun', '1', '2 à 3', 'Plus de 3']) },
      { id: 'spf', type: 'scale', text: 'Utilisez-vous une protection solaire sur le visage les jours ensoleillés ?', options: scale(['Jamais', 'Parfois', 'Souvent', 'Toujours']) },
      { id: 'moles', type: 'yesno', text: 'Avez-vous remarqué un grain de beauté ou une tache qui change (taille, forme, couleur) ?' },
      { id: 'smoke', type: 'scale', text: 'Fumez-vous ?', options: scale(['Jamais', 'Ancien fumeur', 'Occasionnellement', 'Tous les jours']) }
    ],
    score: a => ({ phototype: a.phototype, sun: a.sun, burns: a.burns, spf: a.spf, moles: a.moles }),
    metrics: [metric('phototype', 'Phototype déclaré (1–6)', '', 0, { primary: true }), metric('burns', 'Coups de soleil l’an dernier (0–3)', '', 0), metric('spf', 'Protection solaire (0–3)', '', 0), metric('moles', 'Lésion qui change', '', 0, { ref: v => (v === 1 ? 'Une lésion qui change doit être examinée par un médecin ou un dermatologue.' : null) })],
    fiche: { definition: 'Phototype auto-déclaré (inspiré de la classification de Fitzpatrick), exposition et protection solaires.', sensor: 'Aucun.', protocol: '6 questions.', algorithm: 'Réponses brutes.', unit: 'catégories', validity: 'Phototype auto-déclaré : concordance imparfaite avec l’évaluation clinique. Autres questions KŌMØ non validées.', limits: 'Déclaratif.', ios: IOS.none, refs: 'Fitzpatrick TB. The validity and practicality of sun-reactive skin types I through VI. Arch Dermatol. 1988.' }
  }
];
