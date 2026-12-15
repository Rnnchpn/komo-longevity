// Cohérence du catalogue : chaque test est complet, chaque domaine est couvert, les parcours existent.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { registerAll, ALL } = await import('../src/tests/index.js');
const { TESTS, DOMAINS, LEVELS, KINDS, PLANS, FICHE_FIELDS, testsForDomain, linkedTests, planMinutes } = await import('../src/core/catalog.js');
registerAll();

const TYPES = ['motion', 'ppg', 'pose', 'face', 'mic', 'questionnaire', 'entry', 'custom'];

test('les 15 domaines ont chacun au moins un test mesurable', () => {
  assert.equal(DOMAINS.length, 15);
  for (const d of DOMAINS) {
    const own = testsForDomain(d.id).filter(t => !t.utility);
    assert.ok(own.length + linkedTests(d.id).length >= 2, `domaine ${d.id} trop peu couvert`);
    assert.ok(own.some(t => t.level !== 'E'), `domaine ${d.id} : aucun test réalisable sans appareil externe`);
  }
});

test('chaque test est complet et cohérent', () => {
  assert.equal(TESTS.size, ALL.length);
  for (const t of TESTS.values()) {
    const where = `test ${t.id}`;
    assert.ok(DOMAINS.some(d => d.id === t.domain), `${where} : domaine inconnu`);
    assert.ok(LEVELS[t.level], `${where} : niveau inconnu`);
    assert.ok(KINDS[t.kind], `${where} : type de donnée inconnu`);
    assert.ok(TYPES.includes(t.type), `${where} : exécuteur inconnu ${t.type}`);
    assert.ok(t.title && t.short, `${where} : titre manquant`);
    assert.ok(t.minutes > 0, `${where} : durée manquante`);
    assert.ok(Array.isArray(t.metrics) && t.metrics.length, `${where} : aucun indicateur déclaré`);
    assert.equal(t.metrics.filter(m => m.primary).length, 1, `${where} : un seul indicateur principal attendu`);
    for (const m of t.metrics) {
      if (m.level) assert.ok(LEVELS[m.level], `${where} : niveau d’indicateur inconnu`);
      if (m.kind) assert.ok(KINDS[m.kind], `${where} : type d’indicateur inconnu`);
    }
    for (const [k] of FICHE_FIELDS) assert.ok(typeof t.fiche[k] === 'string' && t.fiche[k].length > 0, `${where} : fiche ${k} vide`);
    for (const d of t.alsoIn) assert.ok(DOMAINS.some(x => x.id === d), `${where} : alsoIn inconnu ${d}`);
    if (t.type === 'custom') assert.equal(typeof t.run, 'function', `${where} : run manquant`);
    if (['motion', 'ppg', 'pose', 'face', 'mic'].includes(t.type)) assert.equal(typeof t.analyze, 'function', `${where} : analyze manquant`);
    if (t.type === 'questionnaire') assert.ok(t.items && typeof t.score === 'function', `${where} : questions ou score manquants`);
    if (t.type === 'entry') assert.ok(Array.isArray(t.fields), `${where} : champs manquants`);
    if (t.level === 'E') assert.equal(t.kind, 'external', `${where} : niveau E réservé aux saisies externes`);
    if (t.level === 'D') assert.ok(t.metrics.every(m => (m.level ?? 'D') !== 'A'), `${where} : indicateur A dans un test D`);
  }
});

test('aucun test ne prétend au niveau A sans validation propre', () => {
  for (const t of TESTS.values()) {
    assert.notEqual(t.level, 'A', t.id);
    for (const m of t.metrics) assert.notEqual(m.level, 'A', `${t.id}.${m.key}`);
  }
});

test('les parcours ne citent que des tests existants', () => {
  for (const p of Object.values(PLANS)) for (const id of p.tests) assert.ok(TESTS.has(id), `${p.id} → ${id}`);
  // Durées cibles du cahier des charges : Quick Check ≈ 5 min, bilan 10–15 min, bilan étendu 20–30 min (estimations, à mesurer sur de vrais utilisateurs).
  for (const p of Object.values(PLANS)) assert.ok(planMinutes(p) <= p.max, `${p.id} : ${planMinutes(p)} min > ${p.max}`);
});

test('les scores de questionnaires validés suivent la cotation publiée', () => {
  const who5 = TESTS.get('w.who5').score({ q1: 5, q2: 5, q3: 5, q4: 5, q5: 5 });
  assert.equal(who5.score, 100);
  const pss = TESTS.get('w.pss');
  const allNever = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`q${i + 1}`, 0]));
  assert.equal(pss.score(allNever).score, 16); // 4 items inversés × 4
  const brs = TESTS.get('w.brs').score({ q1: 5, q2: 1, q3: 5, q4: 1, q5: 5, q6: 1 });
  assert.equal(brs.score, 5);
  const audit = TESTS.get('nu.audit').score({ q1: 4, q2: 4, q3: 4 });
  assert.equal(audit.score, 12);
  const ipaq = TESTS.get('nu.activity').score({ vigDays: 3, vigMin: 30, modDays: 2, modMin: 300, walkDays: 7, walkMin: 30 });
  assert.equal(ipaq.met, 8 * 30 * 3 + 4 * 180 * 2 + 3.3 * 30 * 7);
  const fr = TESTS.get('me.findrisc').score({ age: 4, bmi: 3, waist: 4, activity: 2, veg: 1, bpmed: 2, glucose: 5, family: 5 });
  assert.equal(fr.score, 26);
});

test('journal de sommeil : nuit qui passe minuit', () => {
  const r = TESTS.get('s.diary').score({ bed: '23:00', lightsOff: '23:30', latency: 30, awakenings: 1, waso: 30, wake: '07:00', up: '07:30', quality: 3, rested: 3 });
  assert.equal(r.tib, 8.5);
  assert.equal(r.tst, 6.5);
});
