// KŌMØ 20 — tests du modèle du plan d'affaires (node --test scripts/network-business-qa.mjs).
// Vérifie que le bilan de 20 minutes n'utilise que des étapes existantes du protocole, que le modèle financier
// est cohérent, et que les chiffres écrits en dur dans la page correspondent au modèle.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stepById,stepsForTrack} from '../pulse-v14-src/motion-protocol.mjs?v=20261203-consultation-3d';
import * as M from '../docs/reseau/plan-affaires/model.mjs';

const PAGE=new URL('../docs/reseau/plan-affaires/index.html',import.meta.url);
const flat=s=>s.replace(/&nbsp;| | /g,' ');
const fr=n=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}).format(n).replace(/ | /g,' ');

test('the 20-minute bilan lasts 20 minutes and uses only existing steps of the valise track',()=>{
 const total=M.BILAN_20.segments.reduce((a,s)=>a+s.minutes,0);
 assert.equal(total,M.BILAN_20.minutes);
 assert.equal(M.BILAN_20.minutes,20);
 const valise=new Set(stepsForTrack('locomotor_longevity').map(s=>s.id));
 assert.deepEqual(M.BILAN_20.segments.flatMap(s=>s.steps),stepsForTrack('komo20').map(s=>s.id),'same steps, same order as the PULSE track');
 const used=M.BILAN_20.segments.flatMap(s=>s.steps);
 assert.equal(used.length,7);
 for(const id of used){assert.ok(stepById(id),id+' exists');assert.ok(valise.has(id),id+' is done with the valise');}
 for(const id of M.BILAN_20.removed)assert.ok(stepById(id),id+' exists');
 for(const id of used)assert.ok(!M.BILAN_20.removed.includes(id));
 assert.equal(M.BILAN_20.measures.length,6);
});

test('the euros of a bilan add up to the public price',()=>{
 const p=M.params();
 const parts=M.bilanSplit(p);
 const sum=parts.reduce((a,x)=>a+x.value,0);
 assert.ok(Math.abs(sum-p.prix_bilan_ttc)<0.05,'sum '+sum);
 for(const x of parts)assert.ok(x.value>0,x.id+' positive at the default volume');
});

test('deployment installs the pilot first, then the planned pace, never more than the total',()=>{
 const p=M.params();
 const d=M.deployment(p);
 assert.equal(d[0],p.pilote_valises);
 assert.ok(d.slice(1,p.pilote_mois).every(x=>x===0));
 assert.equal(d.reduce((a,b)=>a+b,0),p.valises);
 assert.equal(M.deployment(M.params({valises:2})).reduce((a,b)=>a+b,0),2);
});

test('the monthly minimum is billed only from the agreed month after installation',()=>{
 const r=M.simulate({bilans_maturite:5,valises:3,b2b_jours_mois:0});
 const p=r.p;
 assert.equal(r.months[0].factures,Math.round(3*5*p.montee[0]));
 assert.equal(r.months[p.minimum_des_mois-1].factures,3*p.minimum_bilans);
});

test('visio hours never exceed the cap; unserved demand is reported',()=>{
 const r=M.simulate(M.scenario('ambitieux'));
 for(const m of r.months)assert.ok(m.visios*r.p.visio_duree_h<=r.p.visio_heures_max+0.5,'month '+m.m);
 assert.ok(r.kpis.visios_non_servies>0);
});

test('scenarios are ordered and break-even is consistent',()=>{
 const [a,b,c]=['prudent','central','ambitieux'].map(s=>M.simulate(M.scenario(s)));
 assert.ok(a.kpis.bilans_total<b.kpis.bilans_total&&b.kpis.bilans_total<c.kpis.bilans_total);
 assert.ok(a.kpis.cumul<b.kpis.cumul&&b.kpis.cumul<c.kpis.cumul);
 const p=M.params(),be=M.breakEven(p),unit=p.redevance_ht-(p.controle_min/60*p.referent_cout_h+p.hebergement_bilan);
 assert.ok(be.valise*unit>=p.loyer_vald&&(be.valise-1)*unit<p.loyer_vald);
 assert.ok(be.reseau>be.valise);
 assert.equal(M.breakEven(M.params({redevance_ht:1})).valise,Infinity);
 assert.throws(()=>M.scenario('inconnu'));
 assert.ok(Object.isFrozen(M.DEFAULTS));
});

test('the figures written in the page match the model',async()=>{
 const html=flat(await readFile(PAGE,'utf8'));
 const r=M.simulate(M.scenario('central'));
 const p=r.p,y2=r.years[1],y3=r.years[2];
 const split=Object.fromEntries(M.bilanSplit(p).map(x=>[x.id,x.value]));
 const centreHt=Math.round(p.prix_bilan_ttc/(1+p.tva)-p.redevance_ht);
 const expected=[
  `${p.prix_bilan_ttc} €`,`${p.prix_bilan_ttc+p.prix_visio_ttc} €`,
  `${fr(y2.bilans)}</strong>`,`${fr(Math.round(y3.resultat/1000)*1000)} €`,
  `${fr(r.kpis.engagement_vald)} €`,
  `<strong>${r.kpis.break_even.valise}</strong>`,`dès ${r.kpis.break_even.valise} bilans par mois`,
  `minimum de ${p.minimum_bilans} bilans`,`${fr(p.kit_centre_ht)} € HT`,`${p.redevance_ht} € HT par bilan`,
  `le centre garde ${centreHt} € HT et KŌMØ ${p.redevance_ht} € HT, dont ${Math.round(split.komo)} € de marge`,
  `${fr(p.b2b_prix_jour_ht)} € HT`,`jusqu’à ${p.b2b_bilans_jour} salariés`,`${p.pilote_valises} valises`
 ];
 for(const s of expected)assert.ok(html.includes(s),'page should contain: '+s);
 assert.ok(r.years[1].bilans>10000,'more than 10 000 bilans in year 2, as the lead says');
 assert.match(html,/<meta name="claude:search" content="[^"]{80,600}">/);
 assert.match(html,/import \* as M from '\.\/model\.mjs'/);
});
