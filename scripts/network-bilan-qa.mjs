// KŌMØ Réseau — tests du modèle du bilan délégué (node --test scripts/network-bilan-qa.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {PROTOCOL,TRACKS,stepsForTrack,placeFor} from '../pulse-v14-src/motion-protocol.mjs?v=20261203-consultation-3d';
import {NETWORK_STANDARD,VALISE_KEYS,valiseInventory,valiseCheckPassed,reviewSummary,submissionSummary,
 certificationState,ageAt} from '../pulse-v14-src/reseau/network-model.mjs?v=20261203-consultation-3d';

const NET={track:NETWORK_STANDARD.track,protocol_version:NETWORK_STANDARD.protocol_version};

// Un bilan complet et plausible du parcours standard, valeurs symétriques.
function completeProgress(){
 const results={};
 for(const step of stepsForTrack(NETWORK_STANDARD.track)){
  const fields={};
  for(const f of step.fields||[]){
   if(f.optional)continue;
   fields[f.key]=Math.round((f.min+(f.max-f.min)*0.3)*10)/10;
  }
  if(step.id==='anthropometry')Object.assign(fields,{body_mass_kg:70,height_cm:170});
  if(step.id==='gait_4m')Object.assign(fields,{gait_4m_s_1:3.4,gait_4m_s_2:3.5});
  if(step.id==='fd_quiet_stand')Object.assign(fields,{fd_qs_cop_ml_mm:8,fd_qs_cop_ap_mm:12,fd_qs_velocity_mms:15,fd_qs_asym_pct:5});
  if(step.id==='fd_quiet_stand_ec')Object.assign(fields,{fd_qsec_cop_ml_mm:10,fd_qsec_cop_ap_mm:15,fd_qsec_velocity_mms:18});
  if(step.id==='unipodal_left')fields.sls_left_hold_s=30;
  if(step.id==='unipodal_right')fields.sls_right_hold_s=30;
  for(const c of step.choices||[])fields[c.key]=c.options[0][0];
  results[step.id]={status:'done',fields,source:'operator_manual_entry'};
 }
 return {kind:'physical_consultation',safety_confirmed:true,
  protocol:{code:PROTOCOL.code,version:PROTOCOL.version,track:NETWORK_STANDARD.track},results};
}

test('the network standard is the HumanTrak-free track of the current protocol',()=>{
 assert.ok(TRACKS[NETWORK_STANDARD.track]);
 assert.equal(NETWORK_STANDARD.protocol_version,PROTOCOL.version);
 const inv=valiseInventory();
 const ids=inv.devices.map(d=>d.id);
 assert.ok(!ids.includes('humantrak'),'HumanTrak is not in the valise');
 assert.ok(!ids.includes('box'),'the jump box is not needed');
 assert.equal(inv.devices.find(d=>d.id==='forcedecks_mini').count,2);
 assert.ok(ids.includes('dynamo_plus'));
 assert.deepEqual(inv.stations.map(s=>s.id),['A','B','C','P']);
 assert.equal(inv.stations.flatMap(s=>s.steps).length,stepsForTrack(NETWORK_STANDARD.track).length);
});

test('valise check-list keys are identical in the app and in the database',async()=>{
 const sql=await readFile(new URL('../supabase/migrations/20261207120000_network_delegated_bilan.sql',import.meta.url),'utf8');
 const m=/required text\[\] := array\[([^\]]+)\]/.exec(sql);
 assert.ok(m,'required list found in the migration');
 const keys=[...m[1].matchAll(/'([a-z0-9_]+)'/g)].map(x=>x[1]);
 assert.deepEqual(keys,VALISE_KEYS);
});

test('valise stations describe only the network track (no HumanTrak, no jump box)',()=>{
 for(const st of valiseInventory().stations)assert.ok(!/HumanTrak|drop jump|Box de 30|sauts/i.test(st.place),st.id+' : '+st.place);
});

test('valise stations take their installation text from the protocol, for the network track',async()=>{
 for(const st of valiseInventory().stations)assert.equal(st.place,placeFor(st.id,NETWORK_STANDARD.track),st.id);
 const src=await readFile(new URL('../pulse-v14-src/reseau/network-model.mjs',import.meta.url),'utf8');
 assert.ok(!/NETWORK_PLACE|place:\s*'/.test(src),'no installation text written in the network model');
});

test('operator manual and valise sheet are generated from the current protocol',()=>{
 const run=spawnSync(process.execPath,['scripts/network-franchise-docs.mjs','--check'],{cwd:new URL('..',import.meta.url),encoding:'utf8'});
 assert.equal(run.status,0,run.stderr||run.stdout);
});

test('valise check passes only when every item is confirmed',()=>{
 const all=Object.fromEntries(VALISE_KEYS.map(k=>[k,true]));
 assert.equal(valiseCheckPassed(all),true);
 assert.equal(valiseCheckPassed({...all,walkway_4m:false}),false);
 const {safety_zone,...missing}=all;
 assert.equal(valiseCheckPassed(missing),false);
 assert.equal(valiseCheckPassed(null),false);
});

test('a complete, plausible bilan is ready for review with no flag',()=>{
 const s=reviewSummary(completeProgress(),NET);
 assert.equal(s.ready,true);
 assert.equal(s.counts.expected,stepsForTrack(NETWORK_STANDARD.track).length);
 assert.equal(s.counts.done,s.counts.expected);
 assert.deepEqual(s.flags,[]);
 assert.deepEqual(s.retest_candidates,[]);
});

test('missing step, wrong track, older protocol or no safety check block the transmission',()=>{
 const p=completeProgress();delete p.results.gait_4m;
 const s=reviewSummary(p,NET);
 assert.equal(s.ready,false);
 assert.ok(s.flags.some(f=>f.level==='block'&&f.code==='step_missing'&&f.step==='gait_4m'));
 assert.ok(reviewSummary({...completeProgress(),protocol:{version:PROTOCOL.version,track:'performance'}},NET)
  .flags.some(f=>f.code==='track_not_standard'));
 assert.ok(reviewSummary({...completeProgress(),protocol:{version:'2.4.0',track:NETWORK_STANDARD.track}},NET)
  .flags.some(f=>f.code==='protocol_version_mismatch'));
 assert.ok(reviewSummary({...completeProgress(),safety_confirmed:false},NET).flags.some(f=>f.code==='safety_not_confirmed'));
});

test('skips, implausible values and asymmetries guide the referent without blocking',()=>{
 const p=completeProgress();
 p.results.dynamo_hip_flex={status:'skipped',reason:'technical_error',note:''};
 p.results.unipodal_left={status:'skipped',reason:'pain',note:'genou'};
 p.results.gait_4m.fields={gait_4m_s_1:3.0,gait_4m_s_2:4.2};
 p.results.dynamo_grip.fields={grip_left_n:300,grip_right_n:200};
 const s=reviewSummary(p,NET);
 assert.equal(s.ready,true);
 assert.equal(s.counts.skipped,2);
 assert.ok(s.flags.some(f=>f.code==='retest_possible'&&f.step==='dynamo_hip_flex'));
 assert.ok(s.flags.some(f=>f.code==='attention_skip'&&f.step==='unipodal_left'));
 assert.ok(s.flags.some(f=>f.code==='plausibility'&&f.step==='gait_4m'));
 const asym=s.flags.find(f=>f.code==='asymmetry'&&f.step==='dynamo_grip');
 assert.ok(asym&&/33 %/.test(asym.message)&&/droit/.test(asym.message));
 assert.deepEqual(s.retest_candidates.sort(),['dynamo_hip_flex','gait_4m']);
});

test('the summary sent with the bilan carries counts and codes, never a measured value',()=>{
 const p=completeProgress();p.results.dynamo_grip.fields={grip_left_n:312.4,grip_right_n:201.7};
 const sent=JSON.stringify(submissionSummary(reviewSummary(p,NET)));
 assert.ok(!sent.includes('312.4')&&!sent.includes('201.7'));
 assert.ok(!/écart|gauche|droit/i.test(sent),'no wording, only codes');
});

test('certification rules',()=>{
 const net={supervised_bilans_required:5,protocol_version:PROTOCOL.version};
 const now=new Date('2026-12-07T10:00:00Z');
 assert.equal(certificationState(null,net,now).status,'none');
 const training=certificationState({status:'training',supervised_validated:2},net,now);
 assert.deepEqual([training.status,training.mode,training.remaining,training.canSubmit],['training','supervised',3,true]);
 const ok=certificationState({status:'certified',protocol_version:PROTOCOL.version,expires_at:'2027-12-01T00:00:00Z'},net,now);
 assert.deepEqual([ok.status,ok.mode,ok.canSubmit],['certified','certified',true]);
 assert.equal(certificationState({status:'certified',protocol_version:PROTOCOL.version,expires_at:'2026-12-01T00:00:00Z'},net,now).status,'expired');
 assert.equal(certificationState({status:'certified',protocol_version:'2.4.0',expires_at:'2027-12-01T00:00:00Z'},net,now).status,'outdated');
 assert.equal(certificationState({status:'suspended'},net,now).canSubmit,false);
});

test('age at the bilan date',()=>{
 assert.equal(ageAt('1961-04-12','2026-12-07T10:00:00Z'),65);
 assert.equal(ageAt('1961-12-08','2026-12-07T10:00:00Z'),64);
 assert.equal(ageAt(null),null);
});
