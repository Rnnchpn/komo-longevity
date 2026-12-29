import test from 'node:test';
import assert from 'node:assert/strict';
import { TESTS, PROGRAMMES, DISCIPLINES, SOURCES, DOMAINES, APPAREILS, tousLesTests, testsDe, minutesDe } from '../protocole.mjs';
import { securite, retenue, ecart, coherenceSaut, lire, lireSeance, priorites, appuis, rendezVous } from '../lecture.mjs';
import { lireCsv, proposer } from '../import-vald.mjs';

const oui = Object.fromEntries(['thorax', 'operation', 'grossesse', 'douleur', 'tete'].map((k) => [k, false]));
const ok = { systole: 128, diastole: 78, reponses: oui };

test('chaque test a un domaine, un appareil et des champs valides', () => {
  const cles = new Set();
  for (const [id, t] of Object.entries(TESTS)) {
    assert.ok(DOMAINES[t.domaine], id); t.appareils.forEach((a) => assert.ok(APPAREILS[a], `${id} ${a}`)); assert.ok(t.consigne && t.protocole && t.minutes > 0, id);
    if (t.repere) assert.ok(SOURCES[t.repere.source], id);
    for (const c of t.champs) { assert.ok(!cles.has(c.cle), c.cle); cles.add(c.cle); if (!c.choix) assert.ok(c.min < c.max && ['max', 'min', 'moyenne'].includes(c.garder), c.cle); }
  }
});
test('les programmes et les disciplines ne citent que des tests connus, sans doublon', () => {
  for (const p of Object.keys(PROGRAMMES)) for (const d of p === 'combat' ? Object.keys(DISCIPLINES) : [undefined]) { const l = tousLesTests(p, { discipline: d, options: PROGRAMMES[p].options }); l.forEach((x) => assert.ok(TESTS[x], x)); assert.equal(new Set(l).size, l.length, `${p} ${d}`); }
});
test('l’appui sur un pied passe toujours avant le premier saut', () => {
  for (const p of Object.keys(PROGRAMMES)) { const l = tousLesTests(p, { discipline: 'mma', options: PROGRAMMES[p].options }), s = l.findIndex((x) => TESTS[x].saut); if (s > -1) assert.ok(l.indexOf('appui') < s, p); }
});
test('les tests tiennent dans le rendez-vous, accueil et explication compris', () => {
  assert.ok(minutesDe(tousLesTests('longevite')) <= 40); assert.ok(minutesDe(tousLesTests('golf')) + 21 <= 60);
  for (const d of Object.keys(DISCIPLINES)) assert.ok(minutesDe(tousLesTests('combat', { discipline: d })) + 24 <= 75, d);
});
test('sécurité : tension, alerte, choc à la tête, douleur, décision écrite', () => {
  assert.deepEqual(securite(ok).raisons, []); assert.ok(securite(ok).complet && securite(ok).saut);
  assert.equal(securite({ ...ok, systole: 180 }).effort, false); assert.equal(securite({ ...ok, diastole: 110 }).effort, false); assert.equal(securite({ ...ok, systole: 179, diastole: 109 }).effort, true);
  assert.equal(securite({ ...ok, reponses: { ...oui, thorax: true } }).effort, false); assert.equal(securite({ ...ok, reponses: { ...oui, tete: true } }).report, true);
  const d = securite({ ...ok, reponses: { ...oui, douleur: true } }); assert.ok(d.effort && !d.saut);
  assert.equal(securite({ ...ok, reponses: { ...oui, operation: true } }).effort, false); assert.equal(securite({ ...ok, reponses: { ...oui, operation: true }, decision: 'Vu avec le chirurgien.' }).effort, true);
  assert.equal(securite({}).complet, false);
});
test('valeur retenue : meilleur essai, temps le plus court, moyenne', () => {
  assert.equal(retenue(TESTS.cmj.champs[0], [28.4, 31.2, NaN]), 31.2); assert.equal(retenue(TESTS.chaise5.champs[0], [11.24]), 11.2); assert.equal(retenue(TESTS.reaction.champs[0], [300, 330, 360]), 330); assert.equal(retenue(TESTS.cmj.champs[0], []), null);
});
test('écart gauche-droite, en % du plus fort ou en degrés', () => {
  const e = ecart(TESTS.hanche_add, 240, 300); assert.equal(e.points, 20); assert.equal(e.faible, 'gauche'); assert.ok(e.net);
  assert.equal(ecart(TESTS.hanche_add, 270, 300).net, false); assert.equal(ecart(TESTS.cheville, 32, 38).unite, '°'); assert.ok(ecart(TESTS.cheville, 32, 38).net); assert.equal(ecart(TESTS.cheville, null, 38), null);
});
test('saut : hauteur et impulsion doivent raconter la même histoire', () => {
  const h = 30, m = 80, J = m * Math.sqrt(2 * 9.81 * h / 100); assert.ok(coherenceSaut(h, J, m).ok); assert.equal(coherenceSaut(h, J * 1.3, m).ok, false);
});
test('mots : repère publié, point de départ, stable, progrès, recul, non comparable', () => {
  const a = TESTS.appui, m = TESTS.prehension, s = TESTS.cmj, c = TESTS.chaise5;
  assert.equal(lire(a, a.champs[0], 9.9).mot, 'Sous le repère'); assert.equal(lire(a, a.champs[0], 10).mot, 'Dans le repère');
  assert.equal(lire(m, m.champs[0], 200, { sexe: 'F' }).mot, 'Dans le repère'); assert.equal(lire(m, m.champs[0], 200, { sexe: 'M' }).mot, 'Sous le repère');
  assert.equal(lire(c, c.champs[0], 15.1).mot, 'Sous le repère'); assert.equal(lire(s, s.champs[0], 30).mot, 'Point de départ');
  assert.equal(lire(s, s.champs[0], 32, { avant: 30 }).mot, 'Stable'); assert.equal(lire(s, s.champs[0], 33.1, { avant: 30 }).mot, 'En progrès'); assert.equal(lire(s, s.champs[0], 26, { avant: 30 }).mot, 'En recul');
  assert.equal(lire(s, s.champs[0], 33, { avant: 30, memeAppareil: false }).mot, 'Non comparable'); assert.equal(lire(s, s.champs[0], null).mot, 'Non mesuré');
  assert.equal(lire(c, c.champs[0], 11, { avant: 14 }).suite, 'En progrès');
});
test('lecture d’une séance : domaines, priorités au plus trois, une par domaine', () => {
  const s = { programme: 'golf', profil: { sexe: 'M' }, essais: { appui_g: [7.2], appui_d: [22], hanche_add_g: [200, 210], hanche_add_d: [300], hanche_abd_g: [200], hanche_abd_d: [280], cmj_hauteur: [22], chaise5: [16.4] }, avant: { valeurs: { cmj_hauteur: 28 } } };
  const l = lireSeance(s), p = priorites(l); assert.equal(l.faits, 5); assert.equal(p.length, 3); assert.equal(new Set(p.map((x) => x.domaine)).size, 3); assert.equal(p[0].poids, 3);
  assert.ok(p.every((x) => /\d/.test(x.fait))); assert.ok(appuis(l).length <= 3);
});
test('aucun mot interdit dans les textes générés', () => {
  const tout = JSON.stringify([TESTS, PROGRAMMES, DOMAINES]); assert.doesNotMatch(tout, /âge biologique|score global|diagnostic|garanti/i);
});
test('rendez-vous de suivi', () => {
  assert.deepEqual(rendezVous('longevite', '2027-01-04').map((x) => x.date), ['2027-02-15', '2027-03-29']); assert.deepEqual(rendezVous('combat', '2027-01-04', '2027-03-06').map((x) => x.date), ['2027-02-04', '2027-02-28']); assert.equal(rendezVous('golf', '2027-01-04')[0].date, '2027-03-01');
});
test('import VALD : virgule, point-virgule, côté, ligne inconnue jamais devinée', () => {
  assert.equal(lireCsv('a;b\n"1;2";3').lignes[0].a, '1;2');
  const csv = 'Name,Test Type,Date,BW [KG],Jump Height (Imp-Mom) [cm],Peak Power / BM [W/kg],Concentric Impulse [N s]\nK-0012,CMJ,04/01/2027,80,31.4,44.2,199\nK-0012,Mystery,04/01/2027,80,,,';
  const r = proposer(csv); assert.deepEqual(r.propositions.map((x) => [x.cle, x.valeur]), [['cmj_hauteur', 31.4], ['cmj_puissance', 44.2], ['cmj_impulsion', 199]]); assert.equal(r.inconnues.length, 1);
  const d = proposer('Name;Movement;Laterality;Max Force (N)\nK;Grip Squeeze;Left;412,5\nK;Hip Adduction;Right;301\nK;Neck Flexion;;140'); assert.deepEqual(d.propositions.map((x) => [x.cle, x.valeur]), [['prehension_g', 412.5], ['hanche_add_d', 301], ['cou_avant', 140]]);
});
