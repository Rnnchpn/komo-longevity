// KŌMØ — règles de lecture d'une séance. Fonctions pures, testées dans tests/programmes.test.mjs.
// Aucun score global, aucun âge du corps, aucun diagnostic. Un résultat se dit avec un mot, et son chiffre juste à côté.
import { TESTS, SECURITE, TENSION, PROGRAMMES, DOMAINES, SOURCES, testsDe } from './protocole.mjs';

const G = 9.81;
const arrondi = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
export const nb = (x, d = 0) => (x === null || x === undefined || Number.isNaN(x) ? '—' : (x < 0 ? '−' : '') + Math.abs(x).toFixed(d).replace('.', ','));

// ── Sécurité ─────────────────────────────────────────────────────────────────────────────────────
/** Ce que la tension et les réponses autorisent. `effort`, `saut`, `cou` : permis ou non. `raisons` : à afficher telles quelles. */
export function securite({ systole, diastole, reponses = {}, decision = '', age = null } = {}) {
  const raisons = [], ouvertes = SECURITE.filter((q) => reponses[q.cle] === undefined);
  const tension = Number.isFinite(systole) && Number.isFinite(diastole);
  let [effort, saut, cou, report] = [true, true, true, false];
  if (tension && (systole >= TENSION.systole || diastole >= TENSION.diastole)) { effort = saut = cou = false; raisons.push(`Tension à ${systole}/${diastole} : aucun test physique. Avis médical le jour même.`); }
  for (const q of SECURITE) {
    if (reponses[q.cle] !== true) continue;
    if (q.bloque === 'effort') { effort = saut = cou = false; raisons.push('Signe d’alerte à l’effort : aucun test physique. Avis médical.'); }
    if (q.bloque === 'tete') { report = true; effort = saut = cou = false; raisons.push('Choc à la tête récent : la séance est reportée. La reprise se décide avec un médecin.'); }
    if (q.bloque === 'saut') { saut = false; raisons.push('Douleur aujourd’hui : pas de saut.'); }
    if (q.bloque === 'decision' && !decision.trim()) { effort = saut = cou = false; raisons.push('Une réponse demande votre décision écrite avant tout test physique.'); }
  }
  return { complet: tension && !ouvertes.length, effort, saut, cou, report, raisons: [...new Set(raisons)], sppb: Number.isFinite(age) && age >= 70 };
}

// ── Valeurs ──────────────────────────────────────────────────────────────────────────────────────
const nombres = (essais) => (essais || []).filter((x) => Number.isFinite(x));
/** La valeur retenue, selon la règle du champ. Les essais bruts ne sont jamais modifiés. */
export function retenue(champ, essais) {
  const l = nombres(essais); if (!l.length) return null;
  const v = champ.garder === 'min' ? Math.min(...l) : champ.garder === 'moyenne' ? l.reduce((a, b) => a + b, 0) / l.length : Math.max(...l);
  return arrondi(v, champ.dec);
}
export const horsPlage = (champ, v) => Number.isFinite(v) && (v < champ.min || v > champ.max);
/** Écart gauche-droite : en % du côté le plus fort, ou en unités pour les angles. */
export function ecart(test, g, d) {
  if (!Number.isFinite(g) || !Number.isFinite(d) || Math.max(g, d) <= 0) return null;
  const abs = Math.abs(g - d), points = test.ecart?.unite === '°' ? abs : (abs / Math.max(g, d)) * 100;
  return { points: Math.round(points), unite: test.ecart?.unite || '%', faible: g === d ? null : g < d ? 'gauche' : 'droite', net: Boolean(test.ecart) && Math.round(points) > test.ecart.points, seuil: test.ecart?.points ?? null };
}
/** Saut : la hauteur déduite de l'impulsion et du poids doit retrouver la hauteur saisie. */
export function coherenceSaut(hauteur, impulsion, poids) {
  if (![hauteur, impulsion, poids].every(Number.isFinite) || poids <= 0) return null;
  const attendue = ((impulsion / poids) ** 2 / (2 * G)) * 100;
  return { attendue: arrondi(attendue, 1), ok: Math.abs(attendue - hauteur) <= Math.max(2, hauteur * 0.1) };
}

const seuilDe = (repere, sexe) => (repere?.sexe ? repere.sexe[sexe] ?? null : repere?.seuil ?? null);
/** La marge en valeur absolue, pour une valeur donnée. */
const margeDe = (test, avant) => (test.marge?.abs ?? (test.marge?.pct ? Math.abs(avant) * test.marge.pct / 100 : null));

/** Le mot d'une mesure. `avant` : valeur retenue du bilan précédent, même protocole et même appareil. */
export function lire(test, champ, v, { sexe, avant = null, memeAppareil = true } = {}) {
  if (!Number.isFinite(v)) return { mot: 'Non mesuré', ton: 'neutre' };
  const seuil = seuilDe(test.repere, sexe), haut = champ.sens !== 'bas';
  const bon = seuil === null ? null : haut ? v >= seuil : v <= seuil;
  let suite = null;
  if (Number.isFinite(avant)) {
    if (!memeAppareil) suite = 'Non comparable';
    else if (test.marge?.seuil) { const b = haut ? avant >= test.marge.seuil : avant <= test.marge.seuil, n = haut ? v >= test.marge.seuil : v <= test.marge.seuil; suite = b === n ? 'Stable' : n ? 'En progrès' : 'En recul'; }
    else { const m = margeDe(test, avant), e = haut ? v - avant : avant - v; suite = m === null || Math.abs(e) < m - 1e-9 ? 'Stable' : e > 0 ? 'En progrès' : 'En recul'; }
  }
  const mot = bon === null ? suite || 'Point de départ' : bon ? 'Dans le repère' : 'Sous le repère';
  return { mot, suite, seuil, bon, ton: bon === false || suite === 'En recul' ? 'attention' : bon || suite === 'En progrès' ? 'bien' : 'neutre' };
}

/** Une séance entière, mise à plat : une ligne par mesure, un groupe par domaine. */
export function lireSeance(seance) {
  const { programme, profil = {}, essais = {}, appareils = {}, avant = null, options = [] } = seance;
  const lignes = [];
  for (const poste of testsDe(programme, { discipline: profil.discipline, options })) for (const id of poste.tests) {
    const test = TESTS[id], ligne = { id, test, domaine: test.domaine, mesures: [], fait: false, ecart: null, saute: seance.sautes?.[id] || null };
    for (const champ of test.champs) {
      if (champ.choix) { const v = essais[champ.cle]?.[0] ?? null; ligne.mesures.push({ champ, valeur: v, lecture: { mot: v || 'Non mesuré', ton: v === 'Compensation nette' ? 'attention' : 'neutre' }, avant: avant?.valeurs?.[champ.cle] ?? null }); if (v) ligne.fait = true; continue; }
      const v = retenue(champ, essais[champ.cle]), a = avant?.valeurs?.[champ.cle] ?? null;
      const meme = !avant?.appareils?.[id] || !appareils[id] || avant.appareils[id] === appareils[id];
      ligne.mesures.push({ champ, valeur: v, avant: a, lecture: lire(test, champ, v, { sexe: profil.sexe, avant: a, memeAppareil: meme }) });
      if (v !== null) ligne.fait = true;
    }
    const [g, d] = ['g', 'd'].map((k) => ligne.mesures.find((m) => m.champ.cote === k)?.valeur);
    ligne.ecart = ecart(test, g, d); lignes.push(ligne);
  }
  const domaines = [...new Set(lignes.map((l) => l.domaine))].map((d) => { const l = lignes.filter((x) => x.domaine === d), faits = l.filter((x) => x.fait); return { id: d, nom: DOMAINES[d], lignes: l, faits: faits.length, total: l.length, attention: faits.filter((x) => x.ecart?.net || x.mesures.some((m) => m.lecture.ton === 'attention')).length }; });
  return { lignes, domaines, faits: lignes.filter((l) => l.fait).length, total: lignes.length };
}

// ── Priorités : un brouillon, que le professionnel corrige et signe ──────────────────────────────
const TRAVAIL = {
  equilibre: 'Tenir sur un pied, un peu chaque jour, près d’un appui.', mobilite: 'Gagner en souplesse par des mouvements lents, sans douleur.', rotation: 'Tourner le buste et les hanches séparément, deux à trois fois par semaine.', force: 'Renforcer deux fois par semaine, en augmentant la charge peu à peu.', hanches: 'Renforcer les hanches côté par côté, en commençant par le plus faible.', haut: 'Renforcer épaules et cou lentement, sans à-coup.', puissance: 'Pousser vite : se lever, monter, sauter si le geste est sûr.', quotidien: 'Se lever d’une chaise sans les mains, plusieurs fois par jour.', sport: 'Travailler ce geste avec votre coach.', jeu: 'En parler avec votre professeur.'
};
/** Au plus trois priorités. Chaque phrase cite sa mesure. Jamais de cause, jamais de prédiction. */
export function priorites(lecture) {
  const l = [];
  for (const x of lecture.lignes) {
    if (!x.fait) continue;
    const sous = x.mesures.filter((m) => m.lecture.bon === false), recul = x.mesures.filter((m) => m.lecture.suite === 'En recul');
    if (sous.length) l.push({ id: x.id, poids: 3, domaine: x.domaine, titre: x.test.nom, fait: `${sous.map((m) => `${m.champ.cote ? `${m.champ.nom.toLowerCase()} ` : ''}${nb(m.valeur, m.champ.dec)} ${m.champ.unite}`).join(', ')}. Repère publié : ${x.test.repere.texte}.`, travail: TRAVAIL[x.domaine] });
    else if (recul.length) l.push({ id: x.id, poids: 2, domaine: x.domaine, titre: x.test.nom, fait: `${recul.map((m) => `${m.champ.cote ? `${m.champ.nom.toLowerCase()} ` : ''}de ${nb(m.avant, m.champ.dec)} à ${nb(m.valeur, m.champ.dec)} ${m.champ.unite}`).join(', ')}. L’écart dépasse la marge de mesure.`, travail: TRAVAIL[x.domaine] });
    else if (x.ecart?.net) l.push({ id: x.id, poids: 1 + Math.min(0.9, x.ecart.points / 100), domaine: x.domaine, titre: x.test.nom, fait: `${x.ecart.points} ${x.ecart.unite === '%' ? '%' : 'degrés'} d’écart, côté ${x.ecart.faible} plus faible.`, ecart: true, travail: TRAVAIL[x.domaine] });
  }
  const vus = new Set();
  return l.sort((a, b) => b.poids - a.poids).filter((x) => !vus.has(x.domaine) && vus.add(x.domaine)).slice(0, 3).map((x) => ({ ...x, fait: x.fait[0].toUpperCase() + x.fait.slice(1) }));
}
/** Ce qui va bien : un repère tenu ou un progrès au-delà de la marge. Trois au plus. */
export function appuis(lecture) {
  return lecture.lignes.filter((x) => x.fait).flatMap((x) => {
    const p = x.mesures.filter((m) => m.lecture.suite === 'En progrès');
    if (p.length) return [{ id: x.id, poids: 2, titre: x.test.nom, fait: p.map((m) => `${m.champ.cote ? `${m.champ.nom.toLowerCase()} ` : ''}de ${nb(m.avant, m.champ.dec)} à ${nb(m.valeur, m.champ.dec)} ${m.champ.unite}`).join(', ') }];
    if (x.mesures.length && x.mesures.every((m) => m.lecture.bon === true)) return [{ id: x.id, poids: 1, titre: x.test.nom, fait: `${x.mesures.map((m) => `${m.champ.cote ? `${m.champ.nom.toLowerCase()} ` : ''}${nb(m.valeur, m.champ.dec)} ${m.champ.unite}`).join(', ')}. Dans le repère.` }];
    return [];
  }).sort((a, b) => b.poids - a.poids).slice(0, 3);
}

// ── Prochain rendez-vous ─────────────────────────────────────────────────────────────────────────
const plus = (iso, jours) => { const x = new Date(`${iso}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + jours); return x.toISOString().slice(0, 10); };
/** Longévité : 6 et 12 semaines. Golf : 8 semaines. Combat : à mi-chemin, puis la semaine du combat si la date est connue. */
export function rendezVous(programme, jour, combat = null) {
  if (programme === 'longevite') return [{ nom: 'Contrôle', date: plus(jour, 42) }, { nom: 'Bilan de suivi', date: plus(jour, 84) }];
  if (programme === 'golf') return [{ nom: 'Contrôle', date: plus(jour, 56) }];
  if (combat && combat > plus(jour, 13)) { const j = Math.round((Date.parse(combat) - Date.parse(jour)) / 864e5); return [{ nom: 'Mi-préparation', date: plus(jour, Math.round(j / 2)) }, { nom: 'Dernière semaine', date: plus(combat, -6) }]; }
  return [{ nom: 'Mi-préparation', date: plus(jour, 28) }, { nom: 'Dernière semaine', date: plus(jour, 56) }];
}
export { PROGRAMMES, SOURCES };
