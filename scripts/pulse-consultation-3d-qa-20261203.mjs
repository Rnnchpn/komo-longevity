// Consultation iPad v3.1 (03/12/2026) : simulation 3D en direct. Chaque test du protocole a son geste 3D, ses zones
// anatomiques et sa lecture des valeurs saisies ; la page garde la silhouette 2D sans WebGL ; une seule scène WebGL.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {STEPS,stepsForTrack} from '../pulse-v14-src/motion-protocol.mjs';
import {ANIMS} from '../pulse-v14-src/consultation/figures.mjs';
import {ANIM3D,VIEWS,MUSCLES,poseAt,legIK,dataView,activeSide,effort,cmjForce,djForce,stsForce,copPoint,BODY,STAND_Y} from '../pulse-v14-src/consultation/sim-poses.mjs';
const root=process.cwd(),read=p=>readFile(join(root,p),'utf8');
const finite=x=>typeof x==='number'&&Number.isFinite(x);

// 1. Un geste 3D (et un repli 2D) pour chaque test ; poses numériques à toutes les phases.
for(const s of STEPS.filter(s=>s.anim)){
 assert.ok(ANIM3D[s.anim],'geste 3D pour '+s.id);assert.ok(ANIMS[s.anim],'repli 2D pour '+s.id);
}
for(const [id,A] of Object.entries(ANIM3D)){
 assert.ok(VIEWS[A.view],'caméra '+id);
 for(const z of A.zones||[])assert.ok(MUSCLES[z.m],'zone connue '+z.m+' ('+id+')');
 for(let p=0;p<1;p+=0.05){const q=poseAt(id,p,{jumpM:0.35});for(const [k,v] of Object.entries(q))if(typeof v==='number')assert.ok(finite(v),id+' '+k+' à '+p.toFixed(2));}
 if(A.sides){assert.ok(['L','R'].includes(activeSide(id,0.1))&&['L','R'].includes(activeSide(id,0.9)));assert.ok(effort(id,0.3)>0.9,'effort isométrique '+id);}
}
// 2. Cinématique inverse : jambe tendue debout, genou fléchi au squat, saut à la hauteur saisie.
const stand=legIK([BODY.hipW,STAND_Y,0],[0.1,BODY.ankleH,0]);assert.ok(stand.k<10&&Math.abs(stand.hf)<10,'debout jambe presque tendue');
const squat=legIK([BODY.hipW,0.6,-0.16],[0.15,BODY.ankleH,0]);assert.ok(squat.k>90&&squat.k<120,'squat : genou à ~100°');
const apex=Math.max(...Array.from({length:100},(_,i)=>poseAt('cmj',i/100,{jumpM:0.38}).air||0));assert.ok(Math.abs(apex-0.38)<0.01,'apogée = hauteur saisie');
// 3. Courbes : CMJ (1 × poids au repos, vol à 0, pic de propulsion), drop jump, STS, centre de pression borné.
assert.equal(cmjForce(0.1),1);assert.equal(cmjForce(0.65),0);assert.ok(cmjForce(0.43,2.4)>2);
assert.equal(djForce(0.2),0);assert.ok(djForce(0.43)>2);assert.ok(stsForce(0.55)===1);
for(let t=0;t<40;t+=0.37){const [x,y]=copPoint(t,12,20);assert.ok(Math.abs(x)<=6.01&&Math.abs(y)<=10.01,'CoP dans les étendues');}
// 4. Valeurs saisies → données 3D, pour chaque test instrumenté.
const dv=(id,v)=>dataView(id,v);
assert.deepEqual(dv('dynamo_grip',{grip_left_n:262,grip_right_n:318}).columns,{L:262,R:318,unit:'N',label:'Préhension'});
assert.equal(dv('ht_squat',{sq_knee_left_deg:118}).arcs[0].value,118);
assert.equal(dv('fd_cmj',{cmj_height_cm:34.5}).apex,34.5);
assert.ok(Math.abs(dv('gait_4m',{gait_4m_s_1:3.2,gait_4m_s_2:2.9}).speed-4/2.9)<1e-9,'vitesse = 4 m / meilleur passage');
assert.equal(dv('unipodal_right',{sls_right_hold_s:24.5}).hold.s,24.5);
assert.equal(dv('sts',{__count:19}).reps,19);
for(const s of STEPS.filter(s=>s.kind==='fields'&&s.block!=='P')){
 const v={};for(const f of s.fields)v[f.key]=Math.min(f.max,Math.max(f.min,10));
 const d=dataView(s.id,v);assert.ok(Object.keys(d).length,'données 3D pour '+s.id);
}
// 5. Page : moteur chargé à la demande, repli 2D, une seule scène, mise à jour en direct, synthèse 3D.
const [studio,sim,css,page]=await Promise.all([read('pulse-v14-src/consultation/studio.js'),read('pulse-v14-src/consultation/sim3d.mjs'),
 read('pulse-v14-src/consultation/studio.css'),read('pulse-v14-src/consultation/index.html')]);
assert.ok(sim.includes("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js"),'Three.js 0.180.0 (même version que le site)');
assert.ok(sim.includes('webgl_unavailable')&&studio.includes('S.figure=mountFigure(cv,fallback)'),'repli 2D sans WebGL');
assert.ok(studio.includes('if(S.sim)return Promise.resolve(S.sim)')&&sim.includes('attach(container)'),'une seule scène déplacée d’écran en écran');
assert.ok(studio.includes('S.sim.update(simValues(step,e))'),'la simulation suit la saisie');
assert.ok(studio.includes("mountSim($('#simMap'),'map',{map:A.sym})"),'carte du corps 3D en synthèse');
assert.ok(studio.includes('stationIntro(')&&css.includes('.station-intro'),'transition de station');
assert.ok(css.includes('prefers-reduced-motion')&&sim.includes("prefers-reduced-motion: reduce"),'mouvement réduit respecté');
assert.ok(page.includes('rel="modulepreload" href="https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js"'),'Three.js préchargé');
assert.ok(!/âge du mouvement|diagnostic/i.test(sim.replace(/ne mesure pas/,'')),'aucune interprétation dans la simulation');
for(const t of ['longevity','performance','complete'])assert.ok(stepsForTrack(t).every(s=>ANIM3D[s.anim]),'parcours '+t+' entièrement en 3D');
console.log('[pulse-consultation-3d-qa] PASS '+Object.keys(ANIM3D).length+' gestes 3D, zones anatomiques, données saisies en direct, repli 2D, synthèse 3D');
