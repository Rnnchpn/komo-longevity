// KŌMØ PULSE — tests du moteur d'analyse vidéo de la marche (node --test scripts/gait-video-qa.mjs).
// Marches simulées dont on connaît les vraies valeurs (gait-synth.mjs : corps 3D, pieds posés au sol, projection
// d'un iPad à 3,2 m, bruit du détecteur, inversions gauche / droite, côté éloigné moins visible), analysées par le
// moteur (gait-video.mjs). Les tolérances écrites ici sont celles que l'on annonce au praticien.
import test from 'node:test';
import assert from 'node:assert/strict';
import {synthWalk} from '../pulse-v14-src/motion-engine/gait-synth.mjs';
import {analyzeGait,butterLowpass,speedNorm,protocolFields,GAIT_VIDEO,_internals} from '../pulse-v14-src/motion-engine/gait-video.mjs';
import {complementById,validateInstrumented} from '../pulse-v14-src/motion-protocol.mjs';

const run=(synth={},analysis={})=>{
 const s=synthWalk(synth);
 const r=analyzeGait(s.input,{markers:s.markers,height_cm:s.options.height_cm,age:55,sex:'male',...analysis});
 return {s,r};
};
const near=(a,b,tol,msg)=>assert.ok(Math.abs(a-b)<=tol,`${msg} : ${a} au lieu de ${b} (± ${tol})`);
const rel=(a,b,pct,msg)=>assert.ok(Math.abs(a-b)<=Math.abs(b)*pct/100,`${msg} : ${a} au lieu de ${b} (± ${pct} %)`);
const BASE=run();

test('filtre de Butterworth : gain 1 en continu, laisse passer la marche, coupe le bruit, sans déphasage',()=>{
 const fs=60,n=600;
 const dc=butterLowpass(new Array(n).fill(3.2),fs,6);
 assert.ok(dc.every(v=>Math.abs(v-3.2)<1e-9));
 const amp=f=>{const x=Array.from({length:n},(_,i)=>Math.sin(2*Math.PI*f*i/fs));const y=butterLowpass(x,fs,6);
  return Math.max(...y.slice(100,500).map(Math.abs));};
 assert.ok(amp(1)>0.99,'1 Hz conservé');
 assert.ok(amp(2)>0.97,'2 Hz conservé');
 assert.ok(amp(15)<0.05,'15 Hz coupé');
 // Déphasage nul : le pic d'une bosse reste au même endroit.
 const bump=Array.from({length:n},(_,i)=>Math.exp(-(((i-300)/12)**2)));
 const y=butterLowpass(bump,fs,6);
 assert.equal(y.indexOf(Math.max(...y)),300);
});

test('marche de référence : vitesse, cadence, pas et cycle retrouvés à ± 2 %',()=>{
 const {s,r}=BASE,T=s.truth.spatiotemporal;
 assert.equal(r.ok,true);
 assert.equal(r.grade,'good');
 rel(r.spatiotemporal.speed_ms,T.speed_ms,2,'vitesse');
 rel(r.spatiotemporal.pelvis_speed_ms,T.speed_ms,2,'vitesse du bassin');
 rel(r.spatiotemporal.cadence_spm,T.cadence_spm,1,'cadence');
 near(r.spatiotemporal.step_length_m.left,T.step_length_m.left,0.015,'pas gauche (m)');
 near(r.spatiotemporal.step_length_m.right,T.step_length_m.right,0.015,'pas droit (m)');
 near(r.spatiotemporal.stride_length_m.mean,T.stride_length_m,0.025,'longueur de cycle (m)');
 near(r.spatiotemporal.stride_time_s.mean,T.stride_time_s,0.012,'durée de cycle (s)');
 assert.ok(r.spatiotemporal.stride_time_cv_pct<2,'variabilité faible sur une marche régulière');
 assert.ok(r.spatiotemporal.counts.strides.left>=6&&r.spatiotemporal.counts.strides.right>=6,'au moins 6 cycles par côté');
});

test('contacts et décollements : écart à la vérité mesuré et borné (méthode de Zeni)',()=>{
 const {s,r}=BASE;const err={hs:[],to:[]};
 for(const P of r.setup.passes)for(const side of ['left','right'])for(const type of ['hs','to'])for(const t of P[type][side]){
  const d=s.truth.events.filter(e=>e.side===side&&e.type===type).map(e=>t-e.t).reduce((a,b)=>Math.abs(b)<Math.abs(a)?b:a,9);
  assert.ok(Math.abs(d)<0.05,`${type} ${side} à ${t} s : aucun événement vrai à moins de 50 ms`);err[type].push(d*1000);}
 const m=a=>a.reduce((x,y)=>x+y,0)/a.length;
 assert.ok(err.hs.length>=20&&err.to.length>=20);
 // Biais connu sur la marche simulée : contact ≈ 20 ms trop tôt, décollement ≈ 16 ms trop tard.
 near(m(err.hs),-20,10,'biais du contact (ms)');
 near(m(err.to),16,10,'biais du décollement (ms)');
 // Conséquence annoncée : appui surestimé de 2 à 5 points, double appui de 4 à 9 points.
 const T=s.truth.spatiotemporal;
 for(const side of ['left','right']){const d=r.spatiotemporal.stance_pct[side]-T.stance_pct;assert.ok(d>=1&&d<=5,'appui '+side+' : écart '+d);}
 const dd=r.spatiotemporal.double_support_pct-T.double_support_pct;assert.ok(dd>=3&&dd<=9,'double appui : écart '+dd);
});

test('correction des instants (étude de validation) : le décalage déclaré annule le biais',()=>{
 const {s}=BASE;
 const r=analyzeGait(s.input,{markers:s.markers,height_cm:175,event_offsets_ms:{hs:20,to:-16}});
 near(r.spatiotemporal.stance_pct.left,s.truth.spatiotemporal.stance_pct,1.2,'appui gauche corrigé');
 near(r.spatiotemporal.double_support_pct,s.truth.spatiotemporal.double_support_pct,2,'double appui corrigé');
 assert.deepEqual(GAIT_VIDEO.event_offsets_ms,{hs:0,to:0},'aucune correction par défaut tant que la validation n’est pas faite');
});

test('cinématique sagittale du côté proche : pics à ± 3,5° de la vérité',()=>{
 const {s,r}=BASE;
 for(const side of ['left','right']){
  const T=s.truth.kinematics[side],K=r.kinematics[side];
  assert.ok(K.n>=3,'au moins 3 cycles vus de près ('+side+')');
  for(const k of ['knee_ic','knee_lr_max','knee_stance_min','knee_swing_max','hip_max_ext','hip_max_flex','thigh_max_flex','thigh_max_ext','ankle_df_max','ankle_pf_max'])
   near(K.peaks[k],T[k],3.5,side+' '+k);
  near(K.peaks.arm_rom,T.arm_rom,3,side+' balancement du bras');
  assert.equal(K.curves.knee.mean.length,51);
  assert.ok(K.curves.to_pct>55&&K.curves.to_pct<70,'décollement vers 60 % du cycle');
 }
});

test('posture dynamique et posture debout de profil',()=>{
 const {s,r}=BASE,D=r.posture.dynamic,S=r.posture.static,T=s.truth.static;
 near(D.trunk_lean_deg,s.options.trunk_lean_deg,1,'inclinaison du tronc en marchant');
 near(D.head_forward_deg,s.options.head_forward_deg,1.5,'tête en avant en marchant');
 assert.ok(D.pelvis_vertical_cm>2&&D.pelvis_vertical_cm<8,'oscillation verticale du bassin plausible');
 assert.ok(D.arm_swing_si_pct<10,'bras symétriques');
 assert.deepEqual(D.knee_hyperextension,{left:false,right:false});
 assert.ok(S,'posture debout détectée');
 assert.equal(S.side,'right');
 for(const k of ['pp_head_forward_deg','pp_trunk_lean_deg','pp_hip_shift_deg','pp_knee_flex_deg','pp_global_lean_deg'])near(S[k],T[k],1.5,k);
});

test('inversions gauche / droite du détecteur corrigées (rafales et passages entiers inversés)',()=>{
 for(const synth of [{swap_rate_hz:3,swap_max_frames:6,seed:11},{flip_pass_labels:true,seed:12},{fps:30,swap_rate_hz:1.5,seed:13}]){
  const {s,r}=run(synth),T=s.truth.spatiotemporal;
  assert.equal(r.ok,true);
  rel(r.spatiotemporal.speed_ms,T.speed_ms,2,'vitesse '+JSON.stringify(synth));
  near(r.spatiotemporal.step_length_m.left,T.step_length_m.left,0.02,'pas gauche '+JSON.stringify(synth));
  near(r.spatiotemporal.step_length_m.right,T.step_length_m.right,0.02,'pas droit '+JSON.stringify(synth));
  near(r.spatiotemporal.stride_time_s.mean,T.stride_time_s,0.015,'cycle '+JSON.stringify(synth));
  assert.ok(r.spatiotemporal.stride_time_cv_pct<3,'pas de faux cycles '+JSON.stringify(synth));
 }
});

test('côtés anatomiques : asymétrie retrouvée du bon côté, image miroir déclarée',()=>{
 const synth={step_ratio_lr:0.85,seed:21};
 const {s,r}=run(synth),T=s.truth.spatiotemporal;
 near(r.spatiotemporal.step_length_m.left,T.step_length_m.left,0.015,'pas gauche court');
 near(r.spatiotemporal.step_length_m.right,T.step_length_m.right,0.015,'pas droit long');
 assert.equal(r.references.symmetry.step_length_ratio.asymmetric,true,'asymétrie signalée (Patterson 2010)');
 for(const P of r.setup.passes)assert.equal(P.near,P.dir,'vers la droite de l’image, le côté droit fait face à la caméra');
 // Vidéo en miroir : déclarée, les côtés restent justes ; non déclarée, ils s'inversent.
 const m=run({...synth,mirrored:true},{mirrored:true});
 near(m.r.spatiotemporal.step_length_m.left,T.step_length_m.left,0.015,'miroir déclaré : pas gauche');
 const w=run({...synth,mirrored:true});
 assert.ok(w.r.spatiotemporal.step_length_m.left>w.r.spatiotemporal.step_length_m.right,'miroir non déclaré : côtés inversés');
});

test('étalonnage par la taille si pas de repères : ± 4 %, signalé comme estimé',()=>{
 const {s,r}=run({},{markers:null});
 assert.equal(r.setup.calibration.source,'height');
 rel(r.spatiotemporal.speed_ms,s.truth.spatiotemporal.speed_ms,4,'vitesse');
 assert.notEqual(r.grade,'good');
 assert.equal(r.quality.checks.find(c=>c.id==='calibration').status,'warn');
 const none=run({},{markers:null,height_cm:undefined});
 assert.equal(none.r.setup.calibration.source,'fov');
});

test('contrôles de qualité : patient hors de la ligne, trajectoire en biais, cadence vidéo, données trop courtes',()=>{
 const off=run({path_offset_m:0.25,seed:31});
 assert.equal(off.r.quality.checks.find(c=>c.id==='scale').status,'warn');
 near(off.r.setup.calibration.walk_line_m_est,3.45,0.12,'distance réelle de marche estimée');
 const diag=run({diagonal_m:0.4,seed:32});
 assert.notEqual(diag.r.quality.checks.find(c=>c.id==='plane').status,'ok');
 const slow=run({fps:30,seed:33});
 assert.equal(slow.r.quality.checks.find(c=>c.id==='fps').status,'warn');
 assert.equal(slow.r.references.variability.interpretable,false);
 rel(slow.r.spatiotemporal.speed_ms,1.3,2,'vitesse à 30 images/s');
 const short=run({passes:1,seed:34});
 assert.equal(short.r.grade,'insufficient');
 assert.equal(short.r.quality.checks.find(c=>c.id==='passes').status,'fail');
 const empty=analyzeGait({width:1920,height:1080,frames:[]});
 assert.equal(empty.ok,false);assert.equal(empty.error,'corps_non_detecte');
 assert.equal(analyzeGait({frames:[]}).error,'dimensions_video');
});

test('marche lente : repères de vitesse publiés',()=>{
 const {s,r}=run({speed_ms:0.75,cadence_spm:92,seed:41},{age:78,sex:'female'});
 rel(r.spatiotemporal.speed_ms,0.75,2.5,'vitesse lente');
 assert.equal(r.references.speed.band,'slow');
 assert.equal(r.references.speed.norm,1.13);
 assert.equal(speedNorm(55,'male'),1.43);assert.equal(speedNorm(85,'female'),0.94);assert.equal(speedNorm(25,'female'),1.34);
 assert.equal(speedNorm(15,'male'),null);assert.equal(speedNorm(60,'x'),null);
});

test('robustesse : 8 marches différentes (graines), vitesse et cadence toujours à ± 2 %',()=>{
 for(let seed=101;seed<=108;seed++){
  const speed=0.9+0.07*(seed-101),cad=96+3*(seed-101);
  const {r}=run({seed,speed_ms:speed,cadence_spm:cad,swap_rate_hz:1});
  assert.equal(r.ok,true,'graine '+seed);
  rel(r.spatiotemporal.speed_ms,speed,2,'vitesse graine '+seed);
  rel(r.spatiotemporal.cadence_spm,cad,1.5,'cadence graine '+seed);
 }
});

test('complément « video_gait » du protocole : les valeurs du moteur passent la validation du serveur',()=>{
 const spec=complementById('video_gait');
 assert.ok(spec);assert.equal(spec.kind,'fields');
 const f=BASE.r.fields;
 const chk=validateInstrumented('video_gait',f);
 assert.equal(chk.ok,true,JSON.stringify(chk));
 for(const field of spec.fields)if(f[field.key]!==undefined)assert.equal(Math.round(f[field.key]*10**field.decimals)/10**field.decimals,f[field.key],field.key+' arrondi');
 assert.equal(f.vg_quality,'good');assert.equal(f.vg_calibration,'markers');
 assert.equal(protocolFields({ok:false}),null);
});

test('performance : l’analyse d’une séance de 6 passages prend moins de 2 s',()=>{
 const s=synthWalk({seed:5});const t=performance.now();analyzeGait(s.input,{markers:s.markers,height_cm:175});
 assert.ok(performance.now()-t<2000);
 assert.ok(typeof _internals.unswap==='function');
});
