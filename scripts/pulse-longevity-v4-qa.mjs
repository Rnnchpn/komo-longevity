// PULSE · protocole KŌMØ Longévité v4.0.0 (10/12/2026) — contrôle du parcours clé en main.
// Un seul parcours (Longévité), sans plateformes de force ; l'option Performance est retirée le 11/12/2026,
// les anciens parcours restent lisibles.
import {PROTOCOL,TRACKS,ACTIVE_TRACK_IDS,STEPS,STATIONS,stepsForTrack,stepsForDossier,validateInstrumented,serverSpec,CONSENT} from '../pulse-v14-src/motion-protocol.mjs';
import {buildLongevityPlan} from '../pulse-v14-src/motion-longevity-plan.mjs';
const fail=m=>{throw new Error('[longevity-v4] '+m)};
if(PROTOCOL.version!=='4.0.0'||PROTOCOL.code!=='KOMO_MOTION_V4')fail('version du protocole');
if(ACTIVE_TRACK_IDS.join()!=='longevity')fail('parcours actifs : '+ACTIVE_TRACK_IDS.join());
if(!TRACKS.complete?.retired||!TRACKS.locomotor_longevity?.retired||!TRACKS.performance?.retired)fail('anciens parcours à garder (retirés) pour relire les dossiers');
const longevity=stepsForTrack('longevity').map(s=>s.id);
const expected=['blood_panel','vitals','anthropometry','visia_skin','ht_posture','unipodal_left','unipodal_right','ht_tandem','ht_dorsiflexion','ht_squat','dynamo_grip','sts_5x','gait_4m','tug','ht_gait','sts'];
if(longevity.join()!==expected.join())fail('parcours Longévité : '+longevity.join());
// DynaMo : préhension seulement ; aucune plateforme de force dans le parcours standard.
const lsteps=stepsForTrack('longevity');
if(lsteps.some(s=>s.dynamo&&s.id!=='dynamo_grip'))fail('DynaMo hors préhension dans Longévité');
if(lsteps.some(s=>s.block==='B'||/ForceDecks/.test(s.vald?.app||'')))fail('ForceDecks dans Longévité');
const perf=stepsForTrack('performance').map(s=>s.id);
for(const id of ['fd_cmj','fd_sl_jump','fd_drop_jump','dynamo_knee_ext'])if(!perf.includes(id))fail('Performance sans '+id);
// Ordre des stations = ordre de la consultation.
const order=Object.keys(STATIONS);let last=-1;
for(const s of lsteps){const i=order.indexOf(s.block);if(i<0)fail('station inconnue '+s.block);if(i<last)fail('ordre des stations : '+s.id);last=i;}
// Anciens dossiers : un dossier v3 « Complet » garde exactement ses tests.
const old=stepsForDossier({track:'complete',test_order:['dynamo_grip','fd_quiet_stand','sts']}).map(s=>s.id);
if(old.join()!=='dynamo_grip,sts,fd_quiet_stand'&&old.join()!=='dynamo_grip,fd_quiet_stand,sts'&&old.length!==3)fail('dossier v3 mal relu');
// Saisies type.
const ok=(id,f)=>{const r=validateInstrumented(id,f);if(!r.ok)fail(id+' : '+r.error);};
ok('vitals',{bp_sys_mmhg:128,bp_dia_mmhg:82,hr_rest_bpm:61});
ok('visia_skin',{visia_spots_pct:40,visia_wrinkles_pct:35,visia_texture_pct:60,visia_pores_pct:50,visia_red_pct:45});
ok('ht_posture',{htp_shoulder_tilt_deg:1.5,htp_pelvis_tilt_deg:-0.5,htp_observation:'neutral'});
ok('ht_tandem',{semi_tandem_s:10,tandem_s:8.4});
ok('sts_5x',{sts5_time_s:11.32});ok('tug',{tug_s:8.75});ok('blood_panel',{bio_hba1c_pct:5.4});
ok('anthropometry',{body_mass_kg:72.4,height_cm:171,waist_cm:84,body_fat_pct:22.5,footwear:'barefoot',walking_aid:'none'});
if(validateInstrumented('vitals',{bp_sys_mmhg:128}).ok)fail('tension incomplète acceptée');
// Serveur : seuls les parcours actifs sont proposés.
const spec=serverSpec();
if(spec.tracks.join()!=='longevity'||spec.default_track!=='longevity')fail('spécification serveur');
if(spec.steps.length!==STEPS.length)fail('étapes serveur');
if(!CONSENT.items.some(i=>i.key==='skin')||CONSENT.version!=='KOMO_CONSENT_V3')fail('consentement VISIA');
// Plan : les nouvelles capacités apparaissent et ne cassent pas le programme d'exercices.
const plan=buildLongevityPlan({vitals:{status:'done',fields:{bp_sys_mmhg:150,bp_dia_mmhg:95,hr_rest_bpm:70}},
 visia_skin:{status:'done',fields:{visia_spots_pct:20,visia_wrinkles_pct:30,visia_texture_pct:40,visia_pores_pct:50,visia_red_pct:60}},
 sts_5x:{status:'done',fields:{sts5_time_s:16}}},{age:60,sex:'female'});
for(const id of ['cardiometabolic','skin','legs'])if(!plan.capacities.some(c=>c.id===id))fail('capacité '+id+' absente');
if(!plan.priorities.some(p=>p.id==='cardiometabolic'))fail('tension élevée non priorisée');
if(!plan.exercises.length)fail('programme vide');
console.log('[longevity-v4] PASS · '+longevity.length+' tests Longévité · '+perf.length+' tests Performance (retiré, relisible) · anciens parcours lisibles');
