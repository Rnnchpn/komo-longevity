import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as V from '../vue.mjs';
import { exemple } from '../exemple.mjs';

const vide = { le: '2027-01-05T09:00:00Z', demandes: { nouvelles: 0, liste: [] }, pulse: { a_remettre: 0 }, one: { a_signer: 0, signalements: 0 } };
test('rien à faire se dit en une phrase', () => { const l = V.aFaire(vide); assert.equal(l.length, 0); assert.equal(V.phrase(l), 'Rien ne vous attend.'); });
test('les demandes passent devant, le reste se compte', () => {
  const x = (i) => ({ qui: `P${i} T.`, sorte: 'rdv', lieu: 'Cannes', date: '2027-02-01', le: '2027-01-03T10:00:00Z' });
  const l = V.aFaire({ ...vide, demandes: { nouvelles: 5, liste: [1, 2, 3, 4, 5].map(x) }, pulse: { a_remettre: 2 }, one: { a_signer: 1, signalements: 0 } });
  assert.deepEqual(l.map((y) => y.sorte), ['demande', 'demande', 'demande', 'demande', 'pulse', 'one']);
  assert.equal(l[0].detail, 'Cannes, pour le 1er février · reçu il y a 2 jours'); assert.equal(l[0].tard, true);
  assert.equal(l[3].titre, 'Deux autres demandes sans réponse'); assert.equal(V.combien(l), 8); assert.equal(V.phrase(l), 'Huit choses vous attendent.');
});
test('une seule chose reste au singulier', () => assert.equal(V.phrase(V.aFaire({ ...vide, one: { a_signer: 1, signalements: 0 } })), 'Une chose vous attend.'));
test('les jours se comptent à Paris, pas à Londres', () => {
  assert.equal(V.ilYA('2027-01-04T22:30:00Z', '2027-01-04T23:30:00Z'), 'hier'); assert.equal(V.ilYA('2027-01-05T08:00:00Z', vide.le), 'aujourd’hui');
  assert.equal(V.quand('2027-01-06T08:30:00Z', vide.le), 'Demain'); assert.equal(V.heure('2027-01-06T08:30:00Z'), '9 h 30'); assert.equal(V.heure('2027-01-06T13:00:00Z'), '14 h'); assert.equal(V.quand('2027-02-01T08:30:00Z', vide.le), 'Lundi 1er février');
});
test('le soleil ne sort jamais de l’horizon', () => { assert.equal(V.place(100, null), null); assert.equal(V.place(310000, 6200), 0.5); assert.equal(V.place(9e8, 6200), 1); });
test('une vente se lit comme on l’écrit', () => {
  const le = new Date(vide.le), bon = { jour: '2027-01-04', programme: 'golf', nombre: '1', montant: '1 800,50 €' };
  assert.deepEqual(V.lireVente(bon, le), { p_jour: '2027-01-04', p_programme: 'golf', p_nombre: 1, p_montant_cents: 180050 });
  for (const x of [{ jour: '' }, { jour: '2027-01-06' }, { programme: 'yoga' }, { nombre: '0' }, { nombre: '1.5' }, { montant: '' }, { montant: 'abc' }, { montant: '-3' }]) assert.ok(V.lireVente({ ...bon, ...x }, le).erreur, JSON.stringify(x));
});
test('l’exemple tient quel que soit le jour du mois', () => {
  for (const d of ['2027-01-01T08:00:00Z', '2027-03-28T00:30:00Z', '2027-12-31T22:59:00Z']) {
    const v = exemple(new Date(d)), mois = V.cle(d).slice(0, 7);
    assert.ok(v.ventes.liste.every((x) => x.jour.startsWith(mois)), d); assert.equal(v.pulse.semaines.length, 12);
    assert.ok(v.one.semaines.every((s) => new Date(s.debut).getUTCDay() === 1), d); assert.equal(V.aFaire(v).length, 3);
  }
});
