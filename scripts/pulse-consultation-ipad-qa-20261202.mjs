// Consultation iPad v3 (02/12/2026) : protocole par parcours, HumanTrak, préhension, performance, questionnaires,
// serveur synchronisé, page /consultation/ publiée, rapport et synthèse calculables sans réseau.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {PROTOCOL,STEPS,TRACKS,TRACK_IDS,STATIONS,stepsForTrack,serverSpec,CONSENT,validateInstrumented,instrumentedRows,placeFor} from '../pulse-v14-src/motion-protocol.mjs';
import {ANIMS} from '../pulse-v14-src/consultation/figures.mjs';
import {groupsForTrack,questionnaireScores,INTAKE_GROUPS} from '../pulse-v14-src/motion-engine/intake-model.mjs';
import {assessPerformance,symmetries} from '../pulse-v14-src/motion-performance.mjs';
import {buildLongevityPlan} from '../pulse-v14-src/motion-longevity-plan.mjs';
import {renderReport} from '../pulse-v14-src/consultation/report.mjs';
const root=process.cwd(),read=p=>readFile(join(root,p),'utf8');

// 1. Protocole v3 : parcours, étapes, animations.
assert.equal(PROTOCOL.code,'KOMO_MOTION_V3');
assert.deepEqual(TRACK_IDS,['longevity','locomotor_longevity','performance','complete']);
assert.equal(STEPS.length,24);
assert.equal(stepsForTrack('complete').length,23);
assert.equal(stepsForTrack('longevity').length,15);
assert.equal(stepsForTrack('performance').length,13);
assert.equal(stepsForTrack('locomotor_longevity').length,13);
for(const s of STEPS){
 assert.ok(Array.isArray(s.tracks)&&s.tracks.length&&s.tracks.every(t=>TRACKS[t]),'parcours de '+s.id);
 if(s.id==='posture_photography')assert.deepEqual(s.tracks,['locomotor_longevity']);
 else assert.ok(s.tracks.includes('complete'),'parcours complet contient '+s.id);
 assert.ok(ANIMS[s.anim],'animation '+s.anim+' pour '+s.id);
}
for(const id of ['dynamo_grip','ht_dorsiflexion','ht_gait','fd_cmj'])assert.ok(stepsForTrack('longevity').some(s=>s.id===id)&&stepsForTrack('performance').some(s=>s.id===id),'socle commun : '+id);
assert.ok(STEPS.filter(s=>s.humantrak).every(s=>s.vald?.app==='HumanTrak'),'tests HumanTrak décrits');
assert.ok(STEPS.find(s=>s.id==='ht_gait').vald.tip.includes('Create custom test'),'test de marche personnalisé expliqué');
assert.equal(STEPS.find(s=>s.id==='sts').vald.test,'Sit to Stand – 30-second');
assert.ok(validateInstrumented('dynamo_grip',{grip_left_n:262.4,grip_right_n:301.5}).ok);
assert.ok(!validateInstrumented('fd_drop_jump',{dj_rsi:1.2,dj_height_cm:28,dj_contact_ms:240}).ok,'hauteur de box obligatoire');
// 2. Serveur : copie du protocole, parcours, saisie iPad, consentement, questionnaires.
const [edge,proto,vald,patientFn,release,app,page,monBilan]=await Promise.all([read('supabase/functions/motion-live-test/index.ts'),read('supabase/functions/motion-live-test/protocol.ts'),
 read('supabase/functions/vald-sync/index.ts'),read('supabase/functions/professional-patient/index.ts'),read('scripts/pulse-v14-release.mjs'),
 read('pulse-v14-src/app.js'),read('pulse-v14-src/consultation/index.html'),read('pulse-v14-src/mon-bilan/mon-bilan.js')]);
assert.ok(proto.includes(JSON.stringify(serverSpec(),null,1)),'protocol.ts synchronisé');
for(const s of ['const TRACKS:string[]=SPEC.tracks','reason:"not_in_track"','protocol:{...protocolStampForTrack(track),track,','["paper_transcription","studio"]','e.origin==="vald_api"?"vald_api_confirmed"',
 'track:typeof p.protocol?.track==="string"'])assert.ok(edge.includes(s),'serveur : '+s);
assert.ok(edge.includes('const CONSENT_VERSION="'+CONSENT.version+'"'),'version du consentement');
for(const k of ['sarcf_strength','fesi_social','frail_weight','evs_minutes','hooper_soreness','sportMain','footDominant'])assert.ok(edge.includes(' '+k+':['),'réponse acceptée : '+k);
// 3. Synchronisation VALD : réservée aux praticiens, aucun nom envoyé, sans identifiants = repli.
for(const s of ['operator_access_required','CODE_RE','configured:false','vald-api-external','prd-${REGION}-api-externalhumantrakv2','/v2022q2/teams/','/v2019q3/teams/'])
 assert.ok(vald.includes(s),'vald-sync : '+s);
assert.ok(!/first_name|last_name/.test(vald.replace(/last_name\.eq/g,'')),'aucun nom envoyé à VALD');
assert.ok(patientFn.includes('phone:phone||null'),'téléphone à l’inscription');
// 4. Questionnaires par parcours.
const perf=groupsForTrack('performance').map(g=>g.id),lon=groupsForTrack('longevity').map(g=>g.id);
assert.ok(perf.includes('hooper')&&perf.includes('sport')&&!perf.includes('sarcf'));
assert.ok(lon.includes('sarcf')&&lon.includes('fesi')&&lon.includes('frail')&&!lon.includes('hooper'));
const q=questionnaireScores({sarcf_strength:'1',sarcf_walk:'1',sarcf_chair:'1',sarcf_stairs:'1',sarcf_falls:'0',fesi_dress:'1',fesi_bath:'2',fesi_chair:'1',fesi_stairs:'2',fesi_reach:'2',fesi_slope:'2',fesi_social:'1',
 frail_fatigue:'most',frail_resistance:'yes',frail_ambulation:'no',frail_illness:'0to4',frail_weight:'no',evs_days:'3',evs_minutes:'60',hooper_sleep:'2',hooper_stress:'3',hooper_fatigue:'4',hooper_soreness:'2'});
assert.equal(q.sarcf.score,4);assert.equal(q.sarcf.risk,true);assert.equal(q.fesi.score,11);assert.equal(q.fesi.level,'moderate');
assert.equal(q.frail.score,2);assert.equal(q.frail.level,'prefrail');assert.equal(q.evs.minutes,180);assert.equal(q.hooper.score,11);
assert.ok(INTAKE_GROUPS.filter(g=>g.tracks).every(g=>g.optional),'nouveaux questionnaires facultatifs');
assert.ok(monBilan.includes("g.tracks.includes(track)"),'page patient filtrée par parcours');
// 5. Performance, plan, rapport.
const results={dynamo_grip:{status:'done',fields:{grip_left_n:250,grip_right_n:320}},dynamo_knee_ext:{status:'done',fields:{knee_ext_left_n:420,knee_ext_right_n:500}},
 dynamo_knee_flex:{status:'done',fields:{knee_flex_left_n:190,knee_flex_right_n:260}},fd_sl_jump:{status:'done',fields:{slj_left_cm:14,slj_right_cm:18}},
 ht_dorsiflexion:{status:'done',fields:{ht_df_left_deg:31,ht_df_right_deg:39}},fd_cmj:{status:'done',fields:{cmj_height_cm:32,cmj_peak_power_wkg:48}},
 fd_drop_jump:{status:'done',fields:{dj_rsi:1.35,dj_height_cm:30,dj_contact_ms:222,dj_box:'30'}},anthropometry:{status:'done',fields:{body_mass_kg:74,height_cm:178,footwear:'socks',walking_aid:'none'}},
 ht_hip_rotation:{status:'skipped',reason:'not_in_track'}};
const sym=symmetries(results);
assert.equal(sym.find(s=>s.id==='slj').zone,'priority');assert.equal(sym.find(s=>s.id==='df').zone,'consolidate');
const p=assessPerformance(results,{sex:'male',age:31});
assert.ok(p.recos.length>=3&&p.hq.some(x=>x.ratio<0.5));
const plan=buildLongevityPlan(results,{sex:'male',age:31});
assert.ok(plan.capacities.some(c=>c.id==='mobility'),'capacité mobilité HumanTrak');
assert.ok(!instrumentedRows(results).some(r=>r.id==='ht_hip_rotation'),'test hors parcours non affiché');
const html=renderReport({results,answers:{},track:'complete',profile:{sex:'male',age:31},plan,perf:p,q:questionnaireScores({}),intake:null,sym,traj:null,
 room:{created_at:'2026-12-02T10:00:00Z'},patient:{},org:{name:'KŌMØ'},steps:STEPS,name:'Test',code:'HIRO-261202-01',age:31,operator:'x',tracks:TRACKS,protocol:PROTOCOL,qTiles:[]});
assert.ok(html.includes('Bilan de mouvement')&&html.includes('Profil performance')&&html.includes('Symétrie gauche-droite')&&(html.match(/class="rp-page/g)||[]).length>=6);
assert.ok(!/âge du mouvement/i.test(html.replace(/aucun « âge du mouvement »/gi,'')),'pas d’âge du mouvement');
// 6. Page publiée et reliée.
assert.ok(release.includes("'consultation/index.html'")&&release.includes("'consultation/manifest.webmanifest'"));
assert.ok(page.includes('./studio.js?v=')&&page.includes('noindex'));
assert.ok(app.includes('href="./consultation/"'),'lien depuis PULSE');
// 7. Installation des stations par parcours : un texte cite un appareil ou un test seulement si la station en contient
//    un dans ce parcours ; la consultation affiche le texte du parcours de la séance.
const MENTIONS=[
 [/HumanTrak/i,s=>/HumanTrak/.test(s.device)],[/\bsauts?\b|jump/i,s=>/saut|jump/i.test(s.title)],[/\bbox\b/i,s=>/\bbox\b/i.test(s.device)],
 [/tabouret/i,s=>/tabouret/i.test(s.device)],[/flexion de genou/i,s=>s.id==='dynamo_knee_flex'],[/flexion de hanche/i,s=>s.id==='dynamo_hip_flex'],
 [/coude/i,s=>s.id==='dynamo_elbow_flex'],[/Sit to Stand/i,s=>/Sit to Stand/.test(s.title+' '+s.device)],[/appui sur un pied/i,s=>/^unipodal_/.test(s.id)],
 [/yeux fermés/i,s=>s.id==='fd_quiet_stand_ec'],[/lever de chaise/i,s=>s.id==='sts'],[/chronom/i,s=>s.id==='gait_4m'],[/marche 3D/i,s=>s.id==='ht_gait']
];
for(const track of TRACK_IDS)for(const k of Object.keys(STATIONS)){
 const steps=stepsForTrack(track).filter(s=>s.block===k);if(!steps.length)continue;
 const text=placeFor(k,track);assert.ok(text.length>20,'installation '+k+' · '+track);
 for(const [re,uses] of MENTIONS)if(re.test(text))assert.ok(steps.some(uses),'station '+k+' · '+track+' : « '+re.source+' » sans test correspondant');
}
for(const k of ['A','B','C','P'])assert.ok(!/HumanTrak|saut|jump|\bbox\b/i.test(placeFor(k,'locomotor_longevity')),'longévité locomotrice '+k+' : ni HumanTrak, ni sauts, ni box');
assert.ok(/flexion de hanche/.test(placeFor('A','locomotor_longevity'))&&!/parcours complet/.test(placeFor('A','locomotor_longevity')),'flexion de hanche au parcours longévité locomotrice');
assert.equal(placeFor('B','inconnu'),STATIONS.B.place,'texte commun pour un parcours sans texte propre');
assert.equal(placeFor('Z','complete'),'','station inconnue');
const studio=await read('pulse-v14-src/consultation/studio.js');
assert.ok(studio.includes('placeFor(step.block,trackOf(c.room))'),'consultation : installation du parcours de la séance');
assert.ok(!/STATIONS\[[^\]]+\]\.place\b|\bst\.place\b/.test(studio),'consultation : jamais le texte commun lu directement');
console.log('[pulse-consultation-ipad-qa] PASS protocole v3 (3 parcours, 23 étapes, animations), serveur synchronisé, VALD, questionnaires, performance, rapport, page /consultation/, installation des stations par parcours');
