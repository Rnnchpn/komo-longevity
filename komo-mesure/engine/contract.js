// Norme KŌMØ Mesure : ce que chaque test doit déclarer et ce que chaque résultat doit contenir.
// Vérifiée par les tests unitaires pour tous les modules, et par l'application avant d'enregistrer
// une mesure : un résultat hors norme n'est jamais enregistré.

export const GRADES = ['A', 'B', 'C', 'D', 'E'];
export const DIRECTIONS = ['higher-better', 'lower-better', 'neutral'];
const SEMVER = /^\d+\.\d+\.\d+$/;
const ID = /^[a-z]+\.[a-z0-9-]+$/;

const isText = (v) => typeof v === 'string' && v.trim().length > 0;
const isList = (v, min = 1) => Array.isArray(v) && v.length >= min;

// Fiche d'un module. Renvoie la liste des écarts (vide si conforme).
export function checkModule(m, { domains = [], arts = {} } = {}) {
  const e = [];
  const where = m?.id || '(module sans id)';
  const need = (ok, msg) => { if (!ok) e.push(`${where} : ${msg}`); };
  need(ID.test(m?.id || ''), 'id au format domaine.nom');
  need(!domains.length || domains.includes(m.domain), `domaine inconnu « ${m?.domain} »`);
  for (const k of ['title', 'short', 'duration', 'why']) need(isText(m?.[k]), `${k} manquant`);
  need(SEMVER.test(m?.protocolVersion || ''), 'protocolVersion au format x.y.z');
  need(isList(m?.sensors) && m.sensors.every(isText), 'sensors : au moins un capteur');
  need(isList(m?.measures) && m.measures.every(isText), 'measures : ce que le test mesure');
  need(GRADES.includes(m?.evidence?.grade), 'evidence.grade entre A et E');
  need(isText(m?.evidence?.why), 'evidence.why : justification du niveau de preuve');
  need(isList(m?.guide), 'guide : au moins une étape');
  for (const [i, s] of (m?.guide || []).entries()) {
    need(isText(s.title) && isText(s.text), `guide[${i}] : titre et texte`);
    need(!Object.keys(arts).length || Boolean(arts[s.art]), `guide[${i}] : illustration « ${s.art} » inconnue`);
  }
  if (m?.methods !== undefined && m.methods !== null) {
    need(isList(m.methods, 2), 'methods : au moins deux méthodes, sinon null');
    need(m.methods.filter((x) => x.primary).length === 1, 'methods : exactement une méthode recommandée');
    need(m.methods.every((x) => isText(x.value) && isText(x.label)), 'methods : value et label');
  }
  need(m?.safety === null || (isList(m?.safety) && m.safety.every(isText)), 'safety : null ou liste de consignes');
  need(isList(m?.limits) && m.limits.every(isText), 'limits : au moins une limite');
  need(isList(m?.references), 'references : au moins une référence');
  for (const [i, r] of (m?.references || []).entries()) {
    need(isText(r.label) && /^https:\/\//.test(r.url || ''), `references[${i}] : libellé et lien https`);
  }
  need(typeof m?.run === 'function', 'run(ctx, options) manquant');
  return e;
}

function checkMetric(x, where, e, { primary = false } = {}) {
  const need = (ok, msg) => { if (!ok) e.push(`${where} : ${msg}`); };
  need(isText(x?.key) && isText(x?.label), 'key et label');
  need(typeof x?.value === 'number', 'value numérique (NaN si non calculable)');
  need(typeof x?.unit === 'string', 'unit (chaîne, éventuellement vide)');
  need(Number.isInteger(x?.digits) && x.digits >= 0 && x.digits <= 3, 'digits entier entre 0 et 3');
  need(isText(x?.explain), 'explain : explication en mots simples');
  if (!primary) need(DIRECTIONS.includes(x?.direction), 'direction : higher-better, lower-better ou neutral');
}

// Résultat d'analyse { result, quality } (et, en sortie de run, method et raw).
export function checkOutput(out, m = null, { fromRun = false } = {}) {
  const e = [];
  const id = m?.id || 'résultat';
  const r = out?.result;
  if (!r) return [`${id} : result manquant`];
  checkMetric(r.primary, `${id} · primary`, e, { primary: true });
  if (!Array.isArray(r.secondary)) e.push(`${id} : secondary doit être une liste`);
  const keys = new Set([r.primary?.key]);
  for (const s of r.secondary || []) {
    checkMetric(s, `${id} · ${s?.key || 'secondary'}`, e);
    if (keys.has(s?.key)) e.push(`${id} : clé en double « ${s?.key} »`);
    keys.add(s?.key);
  }
  if (!DIRECTIONS.includes(r.direction)) e.push(`${id} : result.direction invalide`);
  const q = out.quality;
  if (typeof q?.valid !== 'boolean' || !Array.isArray(q?.flags)) e.push(`${id} : quality { valid, flags }`);
  else {
    if (!q.flags.every(isText)) e.push(`${id} : chaque alerte de qualité doit être un texte`);
    if (q.valid && q.flags.length) e.push(`${id} : une mesure valide ne peut pas porter d’alerte`);
    if (!q.valid && !q.flags.length) e.push(`${id} : une mesure refusée doit dire pourquoi`);
    if (q.valid && !Number.isFinite(r.primary?.value)) e.push(`${id} : mesure valide sans valeur principale`);
  }
  if (fromRun) {
    if (!isText(out.method)) e.push(`${id} : method manquante`);
    else if (m?.methods && !m.methods.some((x) => x.value === out.method)) e.push(`${id} : méthode « ${out.method} » non déclarée`);
    if (!out.raw || typeof out.raw !== 'object') e.push(`${id} : raw (données brutes) manquant`);
  }
  return e;
}
