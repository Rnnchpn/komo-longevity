// KŌMØ — lecture d'un fichier exporté de VALD Hub (CSV). L'appareil propose, le professionnel vérifie.
// Les noms de colonnes ci-dessous viennent de la documentation publique et du connecteur vald-sync. Ils n'ont pas encore été
// essayés sur un vrai export KŌMØ : une colonne inconnue est montrée à l'écran, jamais devinée.
const plat = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** CSV : virgule ou point-virgule, guillemets, retours à la ligne dans les guillemets. */
export function lireCsv(texte) {
  const t = String(texte).replace(/^\uFEFF/, ''), tete = t.split(/\r?\n/, 1)[0] || '', sep = (tete.match(/;/g) || []).length > (tete.match(/,/g) || []).length ? ';' : ',';
  const lignes = []; let champ = '', ligne = [], q = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (q) { if (x === '"') { if (t[i + 1] === '"') { champ += '"'; i++; } else q = false; } else champ += x; }
    else if (x === '"') q = true;
    else if (x === sep) { ligne.push(champ); champ = ''; }
    else if (x === '\n' || x === '\r') { if (x === '\r' && t[i + 1] === '\n') i++; ligne.push(champ); champ = ''; if (ligne.some((y) => y.trim())) lignes.push(ligne); ligne = []; }
    else champ += x;
  }
  ligne.push(champ); if (ligne.some((y) => y.trim())) lignes.push(ligne);
  const [entete = [], ...corps] = lignes;
  return { entete: entete.map((x) => x.trim()), lignes: corps.map((l) => Object.fromEntries(entete.map((k, i) => [k.trim(), (l[i] ?? '').trim()]))) };
}
const nombre = (s) => { const x = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return Number.isFinite(x) ? x : null; };
const trouver = (ligne, motifs) => { for (const k of Object.keys(ligne)) if (motifs.some((m) => m.test(plat(k)))) { const v = nombre(ligne[k]); if (v !== null) return { v, colonne: k }; } return null; };
const texte = (ligne, motifs) => { for (const k of Object.keys(ligne)) if (motifs.some((m) => m.test(plat(k))) && ligne[k]) return ligne[k]; return ''; };

const TYPES = [
  { id: 'cmj', si: /\b(cmj|countermovement)/, champs: [['cmj_hauteur', [/jump height.*imp/, /^jump height/]], ['cmj_puissance', [/peak power.*bm/, /peak power.*kg/]], ['cmj_impulsion', [/^(concentric|positive) (net )?impulse n s$/, /^(net )?concentric impulse/]]] },
  { id: 'saut_tenu', si: /\b(sj|squat jump)\b/, champs: [['sj_hauteur', [/jump height.*imp/, /^jump height/]]] },
  { id: 'traction', si: /\b(imtp|isometric mid thigh)/, champs: [['traction', [/peak vertical force/, /peak force/, /^max force/]]] },
  { id: 'rebonds', si: /\b(hop test|rebound|hj)\b/, champs: [['rebonds', [/\brsi\b/]]] },
  { id: 'pompe', si: /\b(ppu|push up)/, champs: [['pompe', [/peak (takeoff|concentric)? ?force/, /peak vertical force/]]] }
];
const DYNAMO = [['prehension', /grip|prehension/], ['jambe', /knee extension/], ['hanche_abd', /hip abduction/], ['hanche_add', /hip adduction|squeeze/], ['epaule_force', /shoulder external rotation|external rotation.*shoulder/], ['cou_avant', /neck flexion/], ['cou_arriere', /neck extension/]];

/** Rend { propositions: [{ cle, valeur, ligne, colonne }], inconnues: [...] }. Aucune valeur n'est écrite dans la séance ici. */
export function proposer(texteCsv) {
  const { entete, lignes } = lireCsv(texteCsv), propositions = [], inconnues = [];
  lignes.forEach((l, i) => {
    const type = plat(texte(l, [/^test type/, /^test$/, /^type/])), mouvement = plat([texte(l, [/^movement/, /^mouvement/]), texte(l, [/^body region/]), texte(l, [/^position/])].join(' ')), cote = plat(texte(l, [/^laterality/, /^side/, /^limb/, /^cote/]));
    const t = TYPES.find((x) => x.si.test(type));
    if (t) { let n = 0; for (const [cle, motifs] of t.champs) { const r = trouver(l, motifs); if (r) { propositions.push({ cle, valeur: r.v, ligne: i + 2, colonne: r.colonne }); n++; } } if (!n) inconnues.push({ ligne: i + 2, raison: `${texte(l, [/^test type/, /^test$/, /^type/])} : aucune colonne reconnue` }); return; }
    const dyn = DYNAMO.find(([, m]) => m.test(`${mouvement} ${type}`));
    if (dyn) {
      const g = trouver(l, [/^left.*(max|peak) force/, /(max|peak) force.*left/]), d = trouver(l, [/^right.*(max|peak) force/, /(max|peak) force.*right/]);
      const seul = !g && !d ? trouver(l, [/^(max|peak) force/]) : null, simple = dyn[0].startsWith('cou');
      if (seul && simple) propositions.push({ cle: dyn[0], valeur: seul.v, ligne: i + 2, colonne: seul.colonne });
      else if (seul && /left|gauche|^l$/.test(cote)) propositions.push({ cle: `${dyn[0]}_g`, valeur: seul.v, ligne: i + 2, colonne: seul.colonne });
      else if (seul && /right|droit|^r$/.test(cote)) propositions.push({ cle: `${dyn[0]}_d`, valeur: seul.v, ligne: i + 2, colonne: seul.colonne });
      else if (g || d) { if (g) propositions.push({ cle: `${dyn[0]}_g`, valeur: g.v, ligne: i + 2, colonne: g.colonne }); if (d) propositions.push({ cle: `${dyn[0]}_d`, valeur: d.v, ligne: i + 2, colonne: d.colonne }); }
      else inconnues.push({ ligne: i + 2, raison: 'Force ou côté introuvable' });
      return;
    }
    inconnues.push({ ligne: i + 2, raison: type || mouvement ? `Test non reconnu : ${texte(l, [/^test type/, /^movement/, /^type/]) || '?'}` : 'Type de test introuvable' });
  });
  return { entete, propositions, inconnues, lignes: lignes.length };
}
