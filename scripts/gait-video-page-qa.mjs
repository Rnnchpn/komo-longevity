// Analyse vidéo de la marche · page PULSE « marche/ » dans Chromium (13/12/2026).
// Parcours complet sans réseau ni compte : une vraie vidéo WebM est fabriquée dans le navigateur (marche simulée,
// numéro d'image codé en pixels), importée comme sur l'iPad, étalonnée en touchant les deux repères au sol, lue
// image par image ; le détecteur MediaPipe est remplacé par un double qui relit le numéro d'image dans la vidéo et
// renvoie les points simulés correspondants. Le reste est le code réel : décodage vidéo, boucle image par image,
// moteur gait-video.mjs, résultats, revue, export, enregistrement (serveur simulé). Puis la démonstration en
// paysage et en portrait iPad.
// Usage : node scripts/gait-video-page-qa.mjs   (captures dans $GAIT_PAGE_QA_OUT, sinon dossier temporaire)
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join,extname,dirname,normalize} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {synthWalk} from '../pulse-v14-src/motion-engine/gait-synth.mjs';
import {validateInstrumented} from '../pulse-v14-src/motion-protocol.mjs';

const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..'),SRC=join(ROOT,'pulse-v14-src');
const OUT=process.env.GAIT_PAGE_QA_OUT||join(tmpdir(),'gait-video-page-qa');
const {chromium}=createRequire(import.meta.url)('playwright');
const HOST='pulse.local',SUPA='uqlolefsiktbznnymriy.supabase.co';
const TYPES={'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json'};
const SESSION='0b6f3c2e-7d1a-4c55-9a1e-2f4d6b8c9e01',ORG='5a7e2d10-3c4b-4f8a-9d6e-1b2c3d4e5f60';
const log=(...a)=>console.log('[gait-video-page-qa]',...a);

// ── 0. Branchements statiques : page publiée, lien depuis la consultation, contexte dans le fragment ──
const [studio,release,page,marche]=await Promise.all(['pulse-v14-src/consultation/studio.js','scripts/pulse-v14-release.mjs',
 'pulse-v14-src/marche/index.html','pulse-v14-src/marche/marche.js'].map(p=>readFile(join(ROOT,p),'utf8')));
assert.match(release,/'marche\/index\.html'/,'page marche/ dans la liste des pages publiées');
assert.match(studio,/function marcheHref\(\)/,'lien de la consultation vers la page marche');
assert.match(studio,/'\.\.\/marche\/#'\+q/,'contexte passé dans le fragment (#), jamais au serveur');
assert.match(studio,/id="chVideo" href="\$\{esc\(marcheHref\(\)\)\}"/,'bouton sur l’étape marche chronométrée');
assert.match(page,/marche\.js\?v=/,'script versionné');
assert.doesNotMatch(marche,/\.upload\(|storage\.from\(|FormData/,'la vidéo n’est jamais envoyée');

// ── Marche simulée : même graine dans Node (vérité) et dans le navigateur ──
const SYN={passes:2,stand_s:2,seed:11};
const synth=synthWalk(SYN),F=synth.input.frames,DUR=F.at(-1).t;
const truth=synth.truth.spatiotemporal;
assert.ok(F.every((f,i)=>!i||f.t>F[i-1].t),'temps de la simulation croissants');
const BITS=14,CELL=28,PITCH=36,X0=16,Y0=16;   // numéro d'image codé en 14 cases noir/blanc en haut de l'image
assert.ok(F.length<2**BITS);

const STUB=`// Double du détecteur (test) : relit le numéro d'image codé dans la vidéo et renvoie les points simulés.
import {synthWalk} from './gait-synth.mjs';
const F=synthWalk(${JSON.stringify(SYN)}).input.frames;
const cv=document.createElement('canvas');let g=null;
globalThis.__detect={calls:0,codes:[]};
export async function loadPoseLandmarker(){return {detectForVideo(v){
 if(!g){cv.width=v.videoWidth;cv.height=v.videoHeight;g=cv.getContext('2d',{willReadFrequently:true});}
 g.drawImage(v,0,0,cv.width,cv.height);const k=cv.width/960;let idx=0;
 for(let b=0;b<${BITS};b++){const d=g.getImageData(Math.round((${X0}+b*${PITCH}+${CELL}/2)*k),Math.round((${Y0}+${CELL}/2)*k),1,1).data;if(d[0]+d[1]+d[2]>384)idx|=1<<b;}
 globalThis.__detect.calls++;globalThis.__detect.codes.push(idx);
 const f=F[Math.min(idx,F.length-1)];return {landmarks:f&&f.lm?[f.lm]:[]};}};}
export function createPoseEngine(){throw Error('détecteur de test : pas de caméra');}
`;
// supabase-js simulé : la session de la consultation (même stockage) est présente.
const SB_STUB=`export function createClient(){return {auth:{getSession:async()=>({data:{session:{access_token:'test-token'}}})}};}`;

async function route(ctx,server){
 await ctx.route('**/*',async r=>{
  const u=new URL(r.request().url());
  if(u.host===HOST){
   if(u.pathname==='/motion-engine/pose-engine.js')return r.fulfill({status:200,contentType:'text/javascript; charset=utf-8',body:STUB});
   const f=normalize(join(SRC,u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname));
   if(!f.startsWith(SRC)||!existsSync(f))return r.fulfill({status:404,body:'not found'});
   return r.fulfill({status:200,contentType:(TYPES[extname(f)]||'application/octet-stream')+'; charset=utf-8',body:await readFile(f)});
  }
  if(u.host==='fonts.googleapis.com')return r.fulfill({status:200,contentType:'text/css',body:''});
  if(u.host==='esm.sh'&&u.pathname.startsWith('/@supabase/supabase-js'))return r.fulfill({status:200,contentType:'text/javascript',body:SB_STUB});
  if(u.host===SUPA&&u.pathname==='/functions/v1/motion-live-test'&&server)return server(r);
  return r.abort();
 });
}
const watch=(pg,errs,tag)=>{pg.on('console',m=>{if(m.type()==='error')errs.push(tag+' console: '+m.text());});pg.on('pageerror',e=>errs.push(tag+' page: '+e.message));};
const overflow=pg=>pg.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
const toast=async pg=>{await pg.waitForSelector('#toast:not([hidden])',{timeout:8000});const t=await pg.$eval('#toast',e=>e.textContent);await pg.$eval('#toast',e=>e.hidden=true);return t;};

await mkdir(OUT,{recursive:true});
const browser=await chromium.launch();
const errs=[];
try{
 // ── 1. Vidéo importée : de la vidéo aux mesures, dans le navigateur ──
 {
  const posts=[];let reply={status:400,body:{error:'invalid_bulk_entry',step:'video_gait'}};
  const ctx=await browser.newContext({viewport:{width:1180,height:820},deviceScaleFactor:1,hasTouch:true,acceptDownloads:true});
  await route(ctx,async r=>{posts.push({headers:r.request().headers(),body:JSON.parse(r.request().postData()||'{}')});
   return r.fulfill({status:reply.status,contentType:'application/json',body:JSON.stringify(reply.body)});});
  const pg=await ctx.newPage();watch(pg,errs,'vidéo');
  await pg.goto(`http://${HOST}/marche/#session=${SESSION}&org=${ORG}&code=KOMO-0042&age=58&sex=male&h=175`,{waitUntil:'load'});
  // Contexte venu de la consultation
  assert.equal(await pg.inputValue('#pCode'),'KOMO-0042');
  assert.equal(await pg.inputValue('#pAge'),'58');
  assert.equal(await pg.inputValue('#pHeight'),'175');
  assert.equal(await pg.$eval('#backLink',a=>a.hidden),false);
  assert.ok((await pg.$eval('#backLink',a=>a.getAttribute('href'))).endsWith(`../consultation/#/c/${SESSION}/t/gait_4m`),'retour sur l’étape marche');
  assert.ok(await pg.$('#s-setup svg'),'plan d’installation');
  assert.ok(await overflow(pg)<=0,'pas de débordement horizontal');
  await pg.screenshot({path:join(OUT,'1-installation.png'),fullPage:true});

  // Fabrication d'une vraie vidéo WebM (temps réel, ≈ 30 i/s) : silhouette, repères au sol, numéro d'image codé.
  const b64=await pg.evaluate(async({SYN,DUR,BITS,CELL,PITCH,X0,Y0})=>{
   const {synthWalk}=await import('/motion-engine/gait-synth.mjs');
   const F=synthWalk(SYN).input.frames,M=synthWalk(SYN).markers;
   const W=960,H=540,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
   const mime=['video/webm;codecs=vp8','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
   const rec=new MediaRecorder(c.captureStream(30),{mimeType:mime,videoBitsPerSecond:5e6}),chunks=[];
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   const bones=[[11,13],[13,15],[12,14],[14,16],[11,12],[11,23],[12,24],[23,24],[23,25],[25,27],[27,29],[29,31],[27,31],[24,26],[26,28],[28,30],[30,32],[28,32],[7,11],[8,12]];
   let t0=0;
   // Image simulée la plus proche de l'instant enregistré (recherche dichotomique).
   const near=t=>{let lo=0,hi=F.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(F[m].t<=t)lo=m;else hi=m;}return t-F[lo].t<F[hi].t-t?lo:hi;};
   const draw=()=>{const i=near((performance.now()-t0)/1000),lm=F[i].lm;
    g.fillStyle='#3a3f3c';g.fillRect(0,0,W,H);g.fillStyle='#55605a';g.fillRect(0,H*0.9,W,H*0.1);
    g.fillStyle='#f2d16b';for(const p of [M.a,M.b]){g.beginPath();g.arc(p.x*W,p.y*H,7,0,7);g.fill();}
    if(lm){g.strokeStyle='#e8e4da';g.lineWidth=5;g.lineCap='round';g.beginPath();for(const [a,b] of bones){g.moveTo(lm[a].x*W,lm[a].y*H);g.lineTo(lm[b].x*W,lm[b].y*H);}g.stroke();}
    for(let b=0;b<BITS;b++){g.fillStyle=(i>>b)&1?'#ffffff':'#000000';g.fillRect(X0+b*PITCH,Y0,CELL,CELL);}
   };
   t0=performance.now();draw();rec.start(500);
   const iv=setInterval(draw,1000/120);
   await new Promise(r=>setTimeout(r,DUR*1000+400));clearInterval(iv);
   await new Promise(r=>{rec.onstop=r;rec.stop();});
   const u=new Uint8Array(await new Blob(chunks,{type:'video/webm'}).arrayBuffer());let s='';
   for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode(...u.subarray(i,i+0x8000));return btoa(s);
  },{SYN,DUR,BITS,CELL,PITCH,X0,Y0});
  const video=Buffer.from(b64,'base64');
  assert.ok(video.length>50_000,'vidéo enregistrée ('+video.length+' octets)');
  log('vidéo WebM',(video.length/1e6).toFixed(1),'Mo,',DUR.toFixed(1),'s');

  // Import (comme une vidéo de l'app Appareil photo) → écran des repères
  await pg.setInputFiles('#fileInput',{name:'marche.webm',mimeType:'video/webm',buffer:video});
  await pg.waitForSelector('#s-calib:not([hidden])',{timeout:15000});
  assert.equal(await pg.$eval('#calibGo',b=>b.disabled),true,'analyse bloquée sans les deux repères');
  // Toucher les deux repères (calcul du cadre « contain » comme sur l'iPad)
  const at=async p=>pg.$eval('#calibCanvas',(c,p)=>{const r=c.getBoundingClientRect(),k=Math.min(r.width/c.width,r.height/c.height);
   return {x:r.left+(r.width-c.width*k)/2+p.x*c.width*k,y:r.top+(r.height-c.height*k)/2+p.y*c.height*k};},p);
  await pg.$eval('#calibCanvas',c=>c.scrollIntoView({block:'center'}));
  for(const m of [synth.markers.a,synth.markers.b]){const q=await at(m);await pg.mouse.move(q.x,q.y);await pg.mouse.down();await pg.mouse.up();}
  assert.equal(await pg.$eval('#calibGo',b=>b.disabled),false,'deux repères placés');
  assert.match(await pg.$eval('#calibHint',e=>e.textContent),/Repères placés/);
  assert.equal(await pg.inputValue('#distM'),'3,20');
  await pg.screenshot({path:join(OUT,'2-reperes.png')});
  const t0=Date.now();
  await pg.click('#calibGo');
  await pg.waitForSelector('#s-results:not([hidden]) .tiles',{timeout:180000});
  const det=await pg.evaluate(()=>globalThis.__detect);
  log('analyse image par image',det.calls,'images en',((Date.now()-t0)/1000).toFixed(1),'s');
  assert.ok(det.calls>=DUR*20,'images analysées : '+det.calls);
  // Les numéros relus progressent avec la vidéo (décodage réel, pas de saut arrière)
  const back=det.codes.slice(1).filter((c,i)=>c<det.codes[i]-1).length;
  assert.ok(back<=2,'numéros d’image monotones ('+back+' retours)');

  // Export : toutes les mesures, aucune image
  const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('[data-act="export"]')]);
  const raw=await readFile(await dl.path(),'utf8'),out=JSON.parse(raw),r=out.result;
  assert.match(dl.suggestedFilename(),/^marche-KOMO-0042-\d{4}-\d{2}-\d{2}\.json$/);
  assert.equal(out.kind,'komo_gait_video');assert.equal(out.demo,false);assert.equal(out.patient_code,'KOMO-0042');
  assert.doesNotMatch(raw,/blob:|data:video|base64/,'aucune vidéo dans l’export');
  assert.equal(r.ok,true);assert.equal(r.setup.calibration.source,'markers');
  assert.ok(r.setup.fps>=24&&r.setup.fps<=36,'cadence vidéo mesurée '+r.setup.fps);
  const st=r.spatiotemporal,rel=(a,b)=>Math.abs(a-b)/b;
  log('vitesse',st.speed_ms.toFixed(3),'(vérité',truth.speed_ms.toFixed(3)+')','cadence',st.cadence_spm.toFixed(1),'(vérité',truth.cadence_spm.toFixed(1)+')',
   'pas G/D',st.step_length_m.left.toFixed(3),st.step_length_m.right.toFixed(3),'qualité',r.grade);
  assert.ok(rel(st.speed_ms,truth.speed_ms)<0.05,'vitesse à ±5 % sur vraie vidéo 30 i/s');
  assert.ok(rel(st.cadence_spm,truth.cadence_spm)<0.04,'cadence à ±4 %');
  for(const s of ['left','right'])assert.ok(Math.abs(st.step_length_m[s]-truth.step_length_m[s])<0.04,'longueur du pas '+s);
  assert.notEqual(r.grade,'insufficient');
  assert.ok(r.quality.checks.some(c=>c.id==='fps'&&c.status==='warn'),'30 i/s signalé (60 recommandé)');
  // Écran des résultats
  const tiles=await pg.$$eval('.tile .v',e=>e.map(x=>x.textContent));
  assert.equal(tiles.length,4);assert.match(tiles[0],/m\/s/);
  assert.ok(await pg.$('.find'),'« À retenir »');
  assert.ok(await overflow(pg)<=0);
  await pg.screenshot({path:join(OUT,'3-resultats-video.png'),fullPage:true});
  // Revue : la vraie vidéo sous le squelette
  await pg.$eval('.replay',e=>e.scrollIntoView());
  assert.ok(await pg.$('.replay video'),'vidéo dans la revue');
  await pg.click('#rpPlay');await pg.waitForTimeout(800);await pg.click('#rpPlay');
  await pg.screenshot({path:join(OUT,'4-revue.png')});

  // Enregistrement : serveur pas encore redéployé, puis accepté
  await pg.click('[data-act="save"]');
  assert.match(await toast(pg),/fonction « motion-live-test » à redéployer/);
  reply={status:200,body:{ok:true,session:{id:SESSION}}};
  await pg.click('[data-act="save"]');
  assert.equal(await toast(pg),'Enregistré dans la consultation.');
  assert.equal(posts.length,2);
  const p=posts[1];
  assert.equal(p.headers.authorization,'Bearer test-token');
  assert.equal(p.body.action,'operator_results_bulk');assert.equal(p.body.session_id,SESSION);assert.equal(p.body.organization_id,ORG);
  assert.deepEqual(Object.keys(p.body.entries),['video_gait']);
  const e=p.body.entries.video_gait;
  assert.match(e.note,/Vidéo non conservée/);
  assert.ok(JSON.stringify(p.body).length<4000,'seules les mesures partent');
  const v=validateInstrumented('video_gait',{...e.fields});
  assert.ok(v.ok,'champs acceptés par la règle serveur : '+JSON.stringify(v));
  assert.equal(e.fields.vg_calibration,'markers');

  // Nouvel étalonnage sans repères : même détection, échelle par la taille
  await pg.click('[data-act="recalib"]');
  await pg.waitForSelector('#s-calib:not([hidden])');
  await pg.click('#calibSkip');
  await pg.waitForSelector('#s-results:not([hidden]) .tiles');
  assert.equal((await pg.evaluate(()=>globalThis.__detect)).calls,det.calls,'pas de nouvelle détection');
  const [dl2]=await Promise.all([pg.waitForEvent('download'),pg.click('[data-act="export"]')]);
  const r2=JSON.parse(await readFile(await dl2.path(),'utf8')).result;
  assert.equal(r2.setup.calibration.source,'height');
  assert.ok(rel(r2.spatiotemporal.speed_ms,truth.speed_ms)<0.08,'échelle par la taille : vitesse à ±8 %');
  await ctx.close();
 }

 // ── 2. Démonstration, iPad paysage et portrait ──
 for(const [name,w,h] of [['paysage',1180,820],['portrait',820,1180]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:true});
  await route(ctx,null);
  const pg=await ctx.newPage();watch(pg,errs,name);
  await pg.goto(`http://${HOST}/marche/`,{waitUntil:'load'});
  assert.equal(await pg.$eval('#backLink',a=>a.hidden),true,'sans consultation : pas de retour');
  await pg.click('#goDemo');
  await pg.waitForSelector('#s-results:not([hidden]) .tiles',{timeout:15000});
  assert.equal(await pg.$('[data-act="save"]'),null,'pas d’enregistrement hors consultation');
  assert.ok(await overflow(pg)<=0,'pas de débordement ('+name+')');
  assert.match(await pg.$eval('.badge',e=>e.textContent),/qualité/i);
  assert.equal(await pg.$$eval('.chart',e=>e.length),3,'genou, hanche, cheville');
  // Survol d'une courbe : valeurs gauche et droite
  await pg.$eval('.chart',e=>e.scrollIntoView({block:'center'}));
  const hit=await pg.$('.chart .hit'),bb=await hit.boundingBox();
  await pg.mouse.move(bb.x+bb.width*0.7,bb.y+bb.height/2);
  assert.match(await pg.$eval('.chart .tip',e=>e.textContent),/% du cycle · −?\d+° · −?\d+°/);
  await pg.screenshot({path:join(OUT,'5-demo-'+name+'.png'),fullPage:true});
  await ctx.close();
 }
 // Seule erreur attendue : le refus 400 simulé du serveur pas encore redéployé (message affiché au praticien).
 const expected=errs.filter(e=>/^vidéo console: .*status of 400/.test(e));
 assert.equal(expected.length,1,'refus 400 simulé');
 assert.deepEqual(errs.filter(e=>!expected.includes(e)),[],'aucune autre erreur dans la page');
 log('PASS · vidéo WebM réelle importée, repères touchés, analyse image par image, mesures à ±5 %, export sans vidéo, enregistrement (serveur simulé), réétalonnage, démonstration iPad paysage et portrait · captures :',OUT);
}finally{await browser.close();}
