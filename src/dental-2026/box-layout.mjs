// KŌMØ OralScan Box V1 — implantation de référence (source unique, en millimètres).
// Utilisée par la page publique /dental (vue de dessus) et par les plans du dossier
// (docs/oralscan/box/). Valise de référence : Peli 1560 Protector, intérieur 506 × 380 × 229 mm
// (fiche Peli). Les enveloppes des instruments sont PROVISOIRES tant que les appareils n'ont pas
// été mesurés : chaque compartiment indique la source de sa cote (`dim`).

export const CASE = {
  ref: 'Peli 1560 Protector (référence prototype)',
  interior: { w: 506, d: 380, h: 229 },          // fiche Peli : 50,6 × 38,0 × 22,9 cm
  exterior: { w: 561, d: 455, h: 265 },          // fiche Peli : 56,1 × 45,5 × 26,5 cm
  weightWithFoamKg: 9.1,                          // revendeurs : 9,07 à 9,1 kg selon la référence
  // Répartition couvercle / fond à mesurer sur l'échantillon : hypothèse de travail.
  lidDepth: 45, upperTrayDepth: 75, lowerDepth: 109,
  margin: 16
};

const N = {
  S01: { en: 'Saliva analysis', fr: 'Analyse salivaire', es: 'Análisis salival' },
  S01k: { en: 'Saliva kits', fr: 'Kits salivaires', es: 'Kits salivales' },
  S02: { en: 'Precision scale', fr: 'Balance 0,01 g', es: 'Balanza 0,01 g' },
  S02c: { en: 'Collection', fr: 'Recueil', es: 'Recogida' },
  S03: { en: 'Tongue pressure', fr: 'Pression linguale', es: 'Presión lingual' },
  S03p: { en: 'Probes & tubes', fr: 'Sondes et tubes', es: 'Sondas y tubos' },
  S04: { en: 'Oral motor', fr: 'Oro-motricité', es: 'Oromotricidad' },
  S04m: { en: 'Microphone', fr: 'Microphone', es: 'Micrófono' },
  S05: { en: 'Oral moisture (V2)', fr: 'Humidité buccale (V2)', es: 'Humedad oral (V2)' },
  S06: { en: 'Chewing', fr: 'Mastication', es: 'Masticación' },
  S07: { en: 'Bite (V2)', fr: 'Morsure (V2)', es: 'Mordida (V2)' },
  S08: { en: 'Photography', fr: 'Photographie', es: 'Fotografía' },
  S09: { en: 'Tablet', fr: 'Tablette', es: 'Tableta' },
  DOC: { en: 'Protocol cards', fr: 'Fiches protocole', es: 'Fichas' },
  HYG: { en: 'Hygiene', fr: 'Hygiène', es: 'Higiene' },
  RET: { en: 'Used items', fr: 'Bac retour', es: 'Usado' }
};

// kind : device (instrument), kit (consommable), hygiene, used (matériel utilisé, bac fermé), reserved (V2)
export const LEVELS = {
  upper: [
    { code: 'S09', key: 'S09', kind: 'device', x: 16, y: 16, w: 262, h: 192, depth: 20, dim: 'Apple : iPad Air 11" 247,6 × 178,5 × 6,1 mm + étui' },
    { code: 'S01', key: 'S01', kind: 'device', x: 294, y: 16, w: 196, h: 136, depth: 60, dim: 'provisoire — analyseur salivaire non mesuré' },
    { code: 'S03', key: 'S03', kind: 'device', x: 294, y: 168, w: 196, h: 106, depth: 45, dim: 'provisoire — catalogue JMS : W100 × L110 mm, 45 g (à vérifier)' },
    { code: 'S05', key: 'S05', kind: 'reserved', x: 16, y: 224, w: 170, h: 62, depth: 40, dim: 'réservé V2 — humidimètre (aucun appareil CE identifié)' },
    { code: 'S00', key: 'DOC', kind: 'kit', x: 202, y: 224, w: 76, h: 62, depth: 30, dim: 'fiches A6 plastifiées' },
    { code: 'S04', key: 'S04', kind: 'device', x: 16, y: 302, w: 140, h: 62, depth: 40, dim: 'provisoire — compteur oro-moteur non mesuré' },
    { code: 'S04', key: 'S04m', kind: 'device', x: 172, y: 302, w: 106, h: 62, depth: 40, dim: 'provisoire — microphone à choisir' },
    { code: 'S03', key: 'S03p', kind: 'kit', x: 294, y: 290, w: 196, h: 74, depth: 45, dim: 'boîtes de sondes et tubes (à mesurer)' }
  ],
  lower: [
    { code: 'S02', key: 'S02', kind: 'device', x: 16, y: 16, w: 250, h: 184, depth: 60, dim: 'provisoire — balance 200 g / 0,01 g non mesurée' },
    { code: 'S01', key: 'S01k', kind: 'kit', x: 282, y: 16, w: 208, h: 100, depth: 90, dim: 'boîtes de kits (à mesurer)' },
    { code: 'S06', key: 'S06', kind: 'kit', x: 282, y: 132, w: 208, h: 68, depth: 60, dim: 'gommes, sachets, fond photo' },
    { code: 'S08', key: 'S08', kind: 'device', x: 16, y: 216, w: 190, h: 148, depth: 90, dim: 'provisoire — éclairage photo dans son étui' },
    { code: 'S02', key: 'S02c', kind: 'kit', x: 222, y: 216, w: 120, h: 70, depth: 90, dim: 'tubes 50 mL, godets, paraffine' },
    { code: 'HYG', key: 'HYG', kind: 'hygiene', x: 222, y: 302, w: 120, h: 62, depth: 90, dim: 'gants, lingettes compatibles' },
    { code: 'RET', key: 'RET', kind: 'used', x: 358, y: 216, w: 132, h: 80, depth: 90, dim: 'bac PP fermé, matériel utilisé' },
    { code: 'S07', key: 'S07', kind: 'reserved', x: 358, y: 312, w: 132, h: 52, depth: 60, dim: 'réservé V2' }
  ]
};

export const nameOf = (key, lang) => (N[key] ? N[key][lang] || N[key].en : key);

// Contrôle : chaque compartiment tient dans la valise, aucun ne se chevauche, chaque niveau a sa profondeur.
export function checkLayout() {
  const errs = [];
  const { w, d } = CASE.interior, m = CASE.margin;
  for (const [lvl, items] of Object.entries(LEVELS)) {
    const maxDepth = lvl === 'upper' ? CASE.upperTrayDepth - 10 : CASE.lowerDepth - 10;
    items.forEach((a, i) => {
      if (a.x < m || a.y < m || a.x + a.w > w - m || a.y + a.h > d - m) errs.push(`${lvl}/${a.key} hors valise`);
      if (a.depth > maxDepth) errs.push(`${lvl}/${a.key} trop profond (${a.depth} > ${maxDepth} mm)`);
      items.slice(i + 1).forEach((b) => {
        if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) errs.push(`${lvl} : ${a.key} chevauche ${b.key}`);
      });
    });
  }
  return errs;
}
