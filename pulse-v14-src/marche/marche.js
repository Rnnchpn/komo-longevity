// KŌMØ Pulse · analyse vidéo de la marche et de la posture dynamique sur iPad (13/12/2026).
// 1. Installation (iPad à 3,2 m de la ligne de marche) et patient ; 2. enregistrement avec la caméra arrière, ou
// import d'une vidéo de l'app Appareil photo ; 3. on pointe les deux repères au sol (échelle métrique) ;
// 4. les points du corps sont détectés image par image sur l'iPad (MediaPipe, même détecteur que le reste de PULSE) ;
// 5. le moteur motion-engine/gait-video.mjs calcule les paramètres ; 6. résultats, revue image par image, export,
// enregistrement dans la consultation (complément « video_gait »).
// La vidéo reste dans la mémoire de l'iPad : elle n'est ni envoyée ni enregistrée. Seules les mesures le sont,
// et seulement quand le praticien appuie sur « Enregistrer dans la consultation ».
import {analyzeGait,GAIT_VIDEO,TYPICAL} from '../motion-engine/gait-video.mjs?v=20261203-consultation-3d';

const SUPABASE_URL='https://uqlolefsiktbznnymriy.supabase.co';
const SUPABASE_KEY='sb_publishable_3sUsinfJ_nMFI44OXozkKQ_jmGG8w7n';
const ENDPOINT=SUPABASE_URL+'/functions/v1/motion-live-test';

const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fin=x=>typeof x==='number'&&Number.isFinite(x);
const frn=(x,d=1)=>fin(x)?x.toFixed(d).replace('.',',').replace('-','−'):'—';
const num=v=>{const n=parseFloat(String(v??'').trim().replace(',','.').replace('−','-'));return Number.isFinite(n)?n:NaN;};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const median=a=>{const b=a.filter(Number.isFinite).sort((x,y)=>x-y);if(!b.length)return NaN;const m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2;};
const once=(el,ev,ms=0)=>new Promise(res=>{el.addEventListener(ev,res,{once:true});if(ms)setTimeout(res,ms);});
const ICON={
 ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 warn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>',
 fail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7"/></svg>'
};
const GRADE={good:['Enregistrement de bonne qualité','ok'],acceptable:['Qualité acceptable · à vérifier','warn'],insufficient:['Qualité insuffisante','fail']};
const CALIB={markers:'repères au sol',height:'taille du patient (estimée)',fov:'angle de champ (approximatif)'};

const S={ctx:{},video:null,frames:null,markers:null,result:null,abort:false,stream:null,live:null,recorder:null,demo:false,calibPts:[]};

function toast(msg,ms=4200){const t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,ms);}
function show(id){for(const s of $$('.screen'))s.hidden=s.id!==id;window.scrollTo({top:0});}

// ── Contexte : ouverte depuis la consultation, les informations passent dans le fragment (#), jamais au serveur ──
function readContext(){
 const h=new URLSearchParams(location.hash.slice(1));
 S.ctx={session:h.get('session')||'',org:h.get('org')||''};
 if(h.get('code'))$('#pCode').value=h.get('code');
 if(h.get('age'))$('#pAge').value=h.get('age');
 if(['male','female'].includes(h.get('sex')))$('#pSex').value=h.get('sex');
 if(h.get('h'))$('#pHeight').value=String(h.get('h')).replace('.',',');
 if(S.ctx.session){const b=$('#backLink');b.hidden=false;
  if(/^[A-Za-z0-9-]{8,64}$/.test(S.ctx.session))b.href='../consultation/#/c/'+S.ctx.session+'/t/gait_4m';}
 const code=$('#pCode').value.trim();if(code){$('#who').textContent=code;$('#who').hidden=false;}
}
function patient(){
 const age=num($('#pAge').value),h=num($('#pHeight').value);
 return {code:$('#pCode').value.trim().toUpperCase(),age:age>=18&&age<=110?age:undefined,
  sex:$('#pSex').value||undefined,height_cm:h>=100&&h<=230?h:undefined};
}

// ── Caméra ──
async function openCamera(){
 if(!navigator.mediaDevices?.getUserMedia){toast('Caméra indisponible dans ce navigateur. Importe une vidéo à la place.');return;}
 show('s-camera');$('#recBtn').disabled=true;
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},
   width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:60,min:24}}});
  S.stream=stream;const v=$('#live');v.srcObject=stream;await v.play().catch(()=>{});
  const st=stream.getVideoTracks()[0]?.getSettings?.()||{};
  const fps=Math.round(st.frameRate||0);
  $('#chipRes').textContent=(st.width&&st.height?st.width+' × '+st.height:'Caméra')+(fps?' · '+fps+' i/s':'');
  $('#chipRes').className='chip '+(fps>=50?'ok':'no');
  if(st.height&&st.width&&st.height>st.width)$('#camHint').textContent='Tourne l’iPad à l’horizontale : le patient doit traverser l’image de gauche à droite.';
  $('#recBtn').disabled=false;
  try{
   const {createPoseEngine}=await import('../motion-engine/pose-engine.js?v=20261203-consultation-3d');
   S.live=await createPoseEngine(v,$('#liveOverlay'),framing,()=>{$('#chipBody').textContent='Détecteur arrêté';},{mirror:false,accuracy:'full'});
  }catch{$('#chipBody').textContent='Détecteur indisponible (cadrage à l’œil)';}
 }catch(e){
  closeCamera();show('s-setup');
  toast('Caméra inaccessible : autorise la caméra pour cette page (Réglages › Safari › Caméra), ou importe une vidéo.');
 }
}
function framing(points){
 const need=[0,7,8,11,12,23,24,25,26,27,28,29,30,31,32];
 const chip=$('#chipBody');if(!chip)return;
 if(!points){chip.textContent='Personne dans le champ';chip.className='chip no';return;}
 const inside=need.every(i=>points[i]&&points[i].x>0.01&&points[i].x<0.99&&points[i].y>0.01&&points[i].y<0.99&&(points[i].visibility??1)>0.5);
 const top=Math.min(...[0,7,8].map(i=>points[i]?.y??1)),bottom=Math.max(...[29,30,31,32].map(i=>points[i]?.y??0));
 const size=bottom-top;
 chip.textContent=inside?'Corps entier visible ✓'+(size<0.45?' · patient petit dans l’image : iPad trop loin ?':''):'Corps coupé : recule ou recadre';
 chip.className='chip '+(inside?'ok':'no');
}
function closeCamera(){
 try{S.live?.stop()}catch{}S.live=null;
 for(const t of S.stream?.getTracks?.()||[])t.stop();S.stream=null;
 const v=$('#live');if(v)v.srcObject=null;
}
function toggleRecord(){
 if(S.recorder&&S.recorder.state==='recording'){S.recorder.stop();return;}
 if(!window.MediaRecorder){toast('Enregistrement impossible ici : filme avec l’app Appareil photo puis importe la vidéo.');return;}
 const types=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'];
 const mime=types.find(t=>MediaRecorder.isTypeSupported?.(t))||'';
 let rec;try{rec=new MediaRecorder(S.stream,{...(mime?{mimeType:mime}:{}),videoBitsPerSecond:12_000_000});}
 catch{toast('Enregistrement impossible : importe une vidéo de l’app Appareil photo.');return;}
 const chunks=[];rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};
 const t0=performance.now();const chip=$('#chipRec');chip.hidden=false;
 const iv=setInterval(()=>{const s=Math.floor((performance.now()-t0)/1000);chip.textContent='● '+String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');},250);
 rec.onstop=()=>{clearInterval(iv);chip.hidden=true;$('#recBtn').textContent='Démarrer l’enregistrement';$('#recBtn').classList.replace('rec','go');
  const blob=new Blob(chunks,{type:rec.mimeType||mime||'video/mp4'});closeCamera();S.recorder=null;
  if(blob.size<1000){toast('Vidéo vide : recommence l’enregistrement.');show('s-setup');return;}
  loadVideo(blob,'camera');};
 rec.start(1000);S.recorder=rec;
 $('#recBtn').textContent='Arrêter l’enregistrement';$('#recBtn').classList.replace('go','rec');
 $('#camHint').textContent='3 s debout de profil au milieu, puis 3 allers et 3 retours. Arrête quand le patient est sorti du champ.';
}

// ── Vidéo ──
async function loadVideo(blob,source){
 if(S.video?.url)URL.revokeObjectURL(S.video.url);
 const url=URL.createObjectURL(blob);
 const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=url;
 try{
  await new Promise((res,rej)=>{v.onloadedmetadata=res;v.onerror=()=>rej(new Error('format'));});
  // Vidéos de MediaRecorder : durée parfois inconnue tant qu'on n'a pas lu jusqu'au bout.
  if(!Number.isFinite(v.duration)){v.currentTime=1e7;await once(v,'durationchange',2000);v.currentTime=0;await once(v,'seeked',1500);}
 }catch{URL.revokeObjectURL(url);toast('Vidéo illisible sur cet iPad (format). Essaie une vidéo de l’app Appareil photo.');show('s-setup');return;}
 S.video={url,el:v,width:v.videoWidth,height:v.videoHeight,duration:v.duration,source};
 S.frames=null;S.result=null;S.markers=null;S.demo=false;S.calibPts=[];
 if(v.videoHeight>v.videoWidth)toast('Vidéo verticale : l’analyse marche mieux à l’horizontale (champ plus large).',5000);
 openCalib();
}

// ── Repères au sol ──
function openCalib(){
 show('s-calib');
 const c=$('#calibCanvas'),v=S.video.el;c.width=v.videoWidth;c.height=v.videoHeight;
 $('.stage.calib').style.aspectRatio=v.videoWidth+' / '+v.videoHeight;
 $('#scrub').value=0;seekCalib(0);updateCalibUI();
}
async function seekCalib(frac){
 const v=S.video.el;v.pause();v.currentTime=clamp(frac,0,1)*(v.duration||0);
 await once(v,'seeked',1500);drawCalib();
}
function drawCalib(loupeAt){
 const c=$('#calibCanvas'),g=c.getContext('2d'),v=S.video.el;
 g.drawImage(v,0,0,c.width,c.height);
 const r=Math.max(6,c.width/200);
 g.lineWidth=Math.max(2,c.width/640);
 const pts=S.calibPts.map(p=>[p.x*c.width,p.y*c.height]);
 if(pts.length===2){g.strokeStyle='#E2C995';g.setLineDash([12,8]);g.beginPath();g.moveTo(...pts[0]);g.lineTo(...pts[1]);g.stroke();g.setLineDash([]);
  g.font=`600 ${Math.round(c.width/48)}px Inter,sans-serif`;g.fillStyle='#E2C995';g.textAlign='center';
  g.fillText(frn(num($('#markerM').value),2)+' m',(pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2-r*2);}
 pts.forEach((p,i)=>{g.strokeStyle='#111A17';g.fillStyle='#C9A96E';g.beginPath();g.arc(p[0],p[1],r,0,Math.PI*2);g.fill();g.stroke();
  g.beginPath();g.moveTo(p[0]-r*3,p[1]);g.lineTo(p[0]+r*3,p[1]);g.moveTo(p[0],p[1]-r*3);g.lineTo(p[0],p[1]+r*3);g.strokeStyle='#C9A96E';g.stroke();
  g.font=`600 ${Math.round(c.width/45)}px Inter,sans-serif`;g.fillStyle='#EEE6D4';g.textAlign='center';g.fillText(i?'B':'A',p[0],p[1]-r*4);});
 if(loupeAt){
  const L=$('#loupeCanvas'),lg=L.getContext('2d'),z=3,w=L.width/z;
  lg.fillStyle='#000';lg.fillRect(0,0,L.width,L.height);
  lg.drawImage(c,loupeAt.x*c.width-w/2,loupeAt.y*c.height-w/2,w,w,0,0,L.width,L.height);
  lg.strokeStyle='#E2C995';lg.lineWidth=1.5;lg.beginPath();lg.moveTo(L.width/2,0);lg.lineTo(L.width/2,L.height);lg.moveTo(0,L.height/2);lg.lineTo(L.width,L.height/2);lg.stroke();
 }
}
// Coordonnées normalisées dans l'image, en tenant compte du cadre (object-fit: contain).
function toNorm(ev,canvas){
 const r=canvas.getBoundingClientRect(),k=Math.min(r.width/canvas.width,r.height/canvas.height);
 const ox=(r.width-canvas.width*k)/2,oy=(r.height-canvas.height*k)/2;
 return {x:clamp((ev.clientX-r.left-ox)/(canvas.width*k),0,1),y:clamp((ev.clientY-r.top-oy)/(canvas.height*k),0,1),
  px:ev.clientX-r.left,py:ev.clientY-r.top};
}
function calibPointer(){
 const c=$('#calibCanvas'),loupe=$('#loupe');let drag=null;
 const move=ev=>{const p=toNorm(ev,c);drag=p;loupe.hidden=false;loupe.style.left=(p.px-80)+'px';loupe.style.top=Math.max(0,p.py-200)+'px';drawCalib(p);};
 c.addEventListener('pointerdown',ev=>{c.setPointerCapture(ev.pointerId);move(ev);});
 c.addEventListener('pointermove',ev=>{if(drag)move(ev);});
 const up=()=>{if(!drag)return;loupe.hidden=true;
  const p={x:drag.x,y:drag.y};drag=null;
  if(S.calibPts.length<2)S.calibPts.push(p);
  else{const d=S.calibPts.map(q=>Math.hypot(q.x-p.x,q.y-p.y));S.calibPts[d[0]<d[1]?0:1]=p;}
  drawCalib();updateCalibUI();};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>{drag=null;loupe.hidden=true;drawCalib();});
}
function updateCalibUI(){
 const n=S.calibPts.length;
 $('#calibGo').disabled=n!==2;
 $('#calibHint').textContent=n===0?'Touche le repère A, là où le scotch touche le sol. Une loupe s’affiche sous ton doigt ; fais glisser le curseur pour choisir une image où les repères sont bien visibles.':
  n===1?'Touche maintenant le repère B.':'Repères placés. Touche près d’un repère pour le corriger, puis lance l’analyse.';
}

// ── Détection des points du corps, image par image ──
async function detectAndAnalyse(){
 const v=S.video.el;
 show('s-analyse');S.abort=false;
 const bar=$('#anBar'),text=$('#anText');bar.style.width='0%';
 if(S.frames){runEngine();return;}
 text.textContent='Chargement du détecteur (une seule fois, ≈ 10 Mo)…';
 let lmk;
 try{const {loadPoseLandmarker}=await import('../motion-engine/pose-engine.js?v=20261203-consultation-3d');lmk=await loadPoseLandmarker('full');}
 catch{show('s-calib');toast('Détecteur indisponible : vérifie la connexion internet (le modèle se télécharge une fois).');return;}
 const frames=[],base=performance.now()+1000,times=[],deltas=[];let last=-1;
 const simplify=lm=>lm.map(p=>({x:+p.x.toFixed(5),y:+p.y.toFixed(5),z:+(p.z||0).toFixed(4),visibility:+(p.visibility??1).toFixed(3)}));
 const detectAt=t=>{const t0=performance.now();
  try{const r=lmk.detectForVideo(v,base+t*1000);frames.push({t,lm:r.landmarks?.[0]?simplify(r.landmarks[0]):null});}catch{frames.push({t,lm:null});}
  times.push(performance.now()-t0);};
 const started=performance.now();
 const report=t=>{const f=clamp(t/(v.duration||1),0,1);bar.style.width=(f*100).toFixed(1)+'%';
  const el=(performance.now()-started)/1000,eta=f>0.02?el*(1-f)/f:NaN;
  const fps=1/median(deltas);
  text.textContent=`${frames.length} images analysées · ${Math.round(f*100)} %`+(fin(fps)?` · vidéo ${Math.round(fps)} i/s`:'')+(fin(eta)?` · encore ≈ ${Math.ceil(eta)} s`:'');};
 v.pause();v.currentTime=0;await once(v,'seeked',1500);
 if('requestVideoFrameCallback' in HTMLVideoElement.prototype){
  // Lecture ralentie : chaque image présentée est analysée ; la vitesse s'adapte au temps de calcul.
  await new Promise(resolve=>{
   let done=false;const finish=()=>{if(!done){done=true;v.pause();resolve();}};
   const onFrame=(now,meta)=>{
    if(S.abort){finish();return;}
    const t=meta.mediaTime;
    if(t>last+1e-4){if(last>=0)deltas.push(t-last);last=t;detectAt(t);
     if(times.length%12===0){const m=median(times.slice(-12))/1000,src=1/(median(deltas)||1/30);v.playbackRate=clamp(0.75/(src*m),0.1,1);}
     report(t);}
    if(v.ended)finish();else v.requestVideoFrameCallback(onFrame);
   };
   v.addEventListener('ended',()=>setTimeout(finish,300),{once:true});
   v.playbackRate=0.3;v.requestVideoFrameCallback(onFrame);
   v.play().catch(()=>finish());
  });
 }else{
  // Repli : déplacement image par image (30 i/s).
  for(let t=0;t<(v.duration||0)&&!S.abort;t+=1/30){v.currentTime=t;await once(v,'seeked',3000);detectAt(t);deltas.push(1/30);report(t);}
 }
 v.playbackRate=1;
 if(S.abort){show('s-calib');toast('Analyse arrêtée.');return;}
 S.frames=frames;
 runEngine();
}
function runEngine(){
 const p=patient(),dist=num($('#distM').value);
 const opts={markers:S.markers,height_cm:p.height_cm,age:p.age,sex:p.sex,mirrored:$('#mirrored').checked,
  distance_m:dist>=1.5&&dist<=8?dist:GAIT_VIDEO.distance_m};
 const res=analyzeGait({width:S.video.width,height:S.video.height,frames:S.frames},opts);
 S.result=res;S.analysedAt=new Date();
 renderResults();
}
async function demo(){
 const {synthWalk}=await import('../motion-engine/gait-synth.mjs?v=20261203-consultation-3d');
 if(!$('#pAge').value)$('#pAge').value='58';
 if(!$('#pSex').value)$('#pSex').value='male';
 if(!$('#pHeight').value)$('#pHeight').value='175';
 const p=patient();
 const s=synthWalk({height_cm:p.height_cm||175,seed:1+Math.floor(Math.random()*999),speed_ms:1.22,cadence_spm:108,step_ratio_lr:0.94,
  arm_swing_deg:{left:34,right:26}});
 if(S.video?.url)URL.revokeObjectURL(S.video.url);
 S.video={url:null,el:null,width:s.input.width,height:s.input.height,duration:s.input.frames.at(-1).t,source:'demo'};
 S.frames=s.input.frames;S.markers=s.markers;S.demo=true;
 runEngine();
}

// ── Résultats ──
function renderResults(){
 const r=S.result,el=$('#s-results');show('s-results');
 const g=GRADE[r.grade]||GRADE.insufficient;
 const checks=(r.quality?.checks||[]).map(c=>`<li class="${c.status}">${ICON[c.status]}<span>${esc(c.label)}</span><span class="val">${esc(checkValue(c))}</span>${c.advice?`<span class="adv">${esc(c.advice)}</span>`:''}</li>`).join('');
 const head=`<div class="res-head"><div><p class="kicker">${S.demo?'Démonstration · marche simulée':'Analyse vidéo de la marche'}</p><h1>Résultats</h1></div><div class="grow"></div>
  <span class="badge ${r.grade}">${ICON[g[1]]}${esc(g[0])}</span></div>
  <p class="meta">${esc(metaLine(r))}</p>`;
 if(!r.ok){
  el.innerHTML=head+`<div class="card"><h3>L’analyse n’a pas pu aboutir</h3><p class="note">${esc(failText(r))}</p><ul class="checks">${checks}</ul></div>
   <div class="res-actions"><button class="btn go" data-act="recalib" type="button">Revoir les repères</button><button class="btn quiet" data-act="new" type="button">Nouvelle vidéo</button></div>`;
  return;
 }
 const st=r.spatiotemporal,ref=r.references,K=r.kinematics,D=r.posture.dynamic,Sp=r.posture.static;
 const speed=ref.speed;
 const tiles=`<div class="tiles">
  ${tile('Vitesse de marche',frn(st.speed_ms,2),'m/s',speed?`${esc(speed.text)}${speed.pct_of_norm?` <b>${speed.pct_of_norm} %</b> du repère pour l’âge et le sexe (${frn(speed.norm,2)} m/s).`:''}`:'')}
  ${tile('Cadence',frn(st.cadence_spm,0),'pas/min',`Durée du cycle <b>${frn(st.stride_time_s.mean,2)} s</b>`)}
  ${tile('Longueur du pas',`${frn(cm(st.step_length_m.left),0)} · ${frn(cm(st.step_length_m.right),0)}`,'cm',`<span class="lr"><i class="dot l"></i>gauche</span> · <span class="lr"><i class="dot r"></i>droit</span>${st.step_length_height?` · <b>${frn(st.step_length_height,2)}</b> × la taille`:''}`)}
  ${tile('Double appui',frn(st.double_support_pct,0),'% du cycle',`Appui <b>${frn(st.stance_pct.left,0)} %</b> à gauche, <b>${frn(st.stance_pct.right,0)} %</b> à droite`)}
 </div>`;
 const rows=[
  ['Longueur du pas',cm(st.step_length_m.left),cm(st.step_length_m.right),'cm',0,ratioTxt(st.symmetry.step_length_ratio)],
  ['Durée du pas',st.step_time_s.left,st.step_time_s.right,'s',2,ratioTxt(st.symmetry.step_time_ratio)],
  ['Longueur du cycle',cm(st.stride_length_m.left),cm(st.stride_length_m.right),'cm',0,''],
  ['Durée du cycle',st.stride_time_s.left,st.stride_time_s.right,'s',2,''],
  ['Appui',st.stance_pct.left,st.stance_pct.right,'%',1,ratioTxt(st.symmetry.stance_ratio)],
  ['Oscillation',st.swing_pct.left,st.swing_pct.right,'%',1,ratioTxt(st.symmetry.swing_ratio)],
  ['Simple appui',st.single_support_pct.left,st.single_support_pct.right,'%',1,'']
 ].map(([l,a,b,u,d,s])=>`<tr><td>${l}</td><td class="n">${frn(a,d)} ${u}</td><td class="n">${frn(b,d)} ${u}</td><td class="n">${s}</td></tr>`).join('');
 const table=`<div class="card"><h3>Paramètres spatio-temporels</h3>
  <table><thead><tr><th></th><th class="n"><span class="lr"><i class="dot l"></i>Gauche</span></th><th class="n"><span class="lr"><i class="dot r"></i>Droit</span></th><th class="n">Rapport</th></tr></thead><tbody>${rows}
  <tr><td>Double appui (total)</td><td class="n" colspan="2">${frn(st.double_support_pct,1)} %</td><td></td></tr>
  <tr><td>Variabilité de la durée du cycle</td><td class="n" colspan="2">${frn(st.stride_time_cv_pct,1)} %</td><td class="n">${ref.variability&&!ref.variability.interpretable?'non interprétable':''}</td></tr>
  <tr><td>Rapport de marche (pas / cadence)</td><td class="n" colspan="2">${frn(st.walk_ratio*1000,2)} mm·min/pas</td><td></td></tr>
  <tr><td>Vitesse du bassin (contrôle)</td><td class="n" colspan="2">${frn(st.pelvis_speed_ms,2)} m/s</td><td></td></tr>
  </tbody></table>
  <p class="note" style="margin-top:10px">Cycles complets : ${st.counts.strides.left} à gauche, ${st.counts.strides.right} à droite · ${st.counts.steps.left+st.counts.steps.right} pas. Appui et double appui par la méthode de Zeni, sans correction : sur marche simulée, l’appui est surestimé d’environ 3 points (validation en cours).</p></div>`;
 const sym=symCard(ref.symmetry);
 const charts=K.left.n||K.right.n?`<div class="card"><h3>Cinématique sagittale · côté filmé de près</h3>
  <div class="legend"><span class="lr"><i class="dot l"></i>Gauche (${K.left.n} cycle${K.left.n>1?'s':''})</span><span class="lr"><i class="dot r"></i>Droit (${K.right.n} cycle${K.right.n>1?'s':''})</span><span>Moyenne ± écart-type · 0 % = contact du talon</span></div>
  <div class="grid3">${cycleChart('Genou · flexion','knee',K)}${cycleChart('Hanche · cuisse / tronc','hip',K)}${cycleChart('Cheville · flexion dorsale','ankle',K)}</div>
  ${peaksTable(K)}</div>`:'';
 const posture=`<div class="card"><h3>Posture</h3><div class="grid2"><div>
  <table><thead><tr><th>En marchant</th><th class="n">Valeur</th></tr></thead><tbody>
  <tr><td>Inclinaison du tronc (+ en avant)</td><td class="n">${frn(D.trunk_lean_deg,1)}°</td></tr>
  <tr><td>Tête en avant des épaules</td><td class="n">${frn(D.head_forward_deg,1)}°</td></tr>
  <tr><td>Oscillation verticale du bassin</td><td class="n">${frn(D.pelvis_vertical_cm,1)} cm</td></tr>
  <tr><td><span class="lr"><i class="dot l"></i>Balancement du bras gauche</span></td><td class="n">${frn(D.arm_swing_deg.left,0)}°</td></tr>
  <tr><td><span class="lr"><i class="dot r"></i>Balancement du bras droit</span></td><td class="n">${frn(D.arm_swing_deg.right,0)}°</td></tr>
  <tr><td>Asymétrie du balancement des bras</td><td class="n">${frn(D.arm_swing_si_pct,0)} %</td></tr>
  <tr><td>Genou en arrière en appui (récurvatum)</td><td class="n">${hyper(D.knee_hyperextension)}</td></tr>
  </tbody></table></div><div>
  ${Sp?`<table><thead><tr><th>Debout, de profil (${Sp.side==='right'?'côté droit':'côté gauche'}, ${frn(Sp.duration_s,1)} s)</th><th class="n">Valeur</th></tr></thead><tbody>
  <tr><td>Avancée de la tête (oreille / épaule)</td><td class="n">${frn(Sp.pp_head_forward_deg,1)}°</td></tr>
  <tr><td>Inclinaison du tronc (épaule / hanche)</td><td class="n">${frn(Sp.pp_trunk_lean_deg,1)}°</td></tr>
  <tr><td>Position du bassin (hanche / cheville)</td><td class="n">${frn(Sp.pp_hip_shift_deg,1)}°</td></tr>
  <tr><td>Flexion du genou (− : genou en arrière)</td><td class="n">${frn(Sp.pp_knee_flex_deg,1)}°</td></tr>
  <tr><td>Inclinaison globale (oreille / cheville)</td><td class="n">${frn(Sp.pp_global_lean_deg,1)}°</td></tr>
  </tbody></table><p class="note">Mêmes définitions que la posture sur photo de profil ; angles par rapport à la verticale, positifs vers l’avant.</p>`:
  `<p class="note">Pas de posture debout : le patient n’est pas resté immobile de profil au moins une seconde au début de la vidéo.</p>`}
  </div></div></div>`;
 const quality=`<div class="card"><h3>Contrôle de qualité</h3><ul class="checks">${checks}</ul></div>`;
 const method=`<div class="card"><h3>Ce que mesure cette analyse</h3><p class="note">
  <b>Mesuré</b> : vitesse, cadence, longueur et durée des pas et des cycles, temps d’appui, symétrie gauche / droite, à partir d’une vidéo de profil étalonnée en mètres (repères au sol, correction de la perspective à ${frn(r.setup.distance_m,1)} m). <b>Indicatif</b> : angles du genou, de la hanche et de la cheville dans le plan de la marche, posture du tronc et de la tête, balancement des bras ; ils sont mesurés en 2D sur le côté filmé de près.
  <b>Pas mesuré</b> : mouvements hors du plan (rotations, bassin de face, largeur du pas), forces au sol, activité musculaire. Ce n’est pas une analyse quantifiée de laboratoire en 3D ni un diagnostic.
  La vidéo est restée sur cet iPad ; elle n’est ni envoyée ni conservée. Repères : Bohannon et Williams Andrews 2011, Studenski et al. 2011 (vitesse), Patterson et al. 2010 (symétrie), Perry et Burnfield 2010 (profil sagittal), Zeni et al. 2008 (contacts).</p></div>`;
 const replay=`<div class="card replay"><h3>Revoir l’analyse</h3><div class="stage" id="rpStage" style="aspect-ratio:${S.video.width} / ${S.video.height}">${S.video.el?'<video id="rpVideo" playsinline muted></video>':''}<canvas id="rpCanvas"></canvas>
  <div class="chips"><span class="chip" id="rpEvent">—</span></div></div>
  <div class="ctrl"><button class="btn quiet" id="rpPlay" type="button">Lecture</button><input type="range" id="rpSeek" min="0" max="1000" value="0" aria-label="Position"><select id="rpRate" aria-label="Vitesse"><option value="0.25">× 0,25</option><option value="0.5" selected>× 0,5</option><option value="1">× 1</option></select></div>
  <p class="note">Squelette détecté sur chaque image (bleu : gauche, ambre : droit) et contacts du talon. Vérifie que les jambes ne sont pas confondues et que les pieds sont bien suivis.</p></div>`;
 const actions=`<div class="res-actions">
  ${S.ctx.session?'<button class="btn go" data-act="save" type="button">Enregistrer dans la consultation</button>':''}
  <button class="btn quiet" data-act="export" type="button">Exporter (fichier)</button>
  <button class="btn quiet" data-act="print" type="button">Imprimer</button>
  ${S.demo?'':'<button class="btn quiet" data-act="recalib" type="button">Revoir les repères</button>'}
  <button class="btn quiet" data-act="new" type="button">Nouvelle analyse</button></div>`;
 el.innerHTML=head+tiles+findingsCard(r)+`<div class="grid2">${table}${sym}</div>`+charts+posture+quality+replay+method+actions;
 bindCharts(el);mountReplay();
}
const cm=m=>fin(m)?m*100:NaN;
// À retenir : observations factuelles tirées des mesures et des repères publiés ; ni diagnostic, ni seuil inventé.
function findingsCard(r){
 const st=r.spatiotemporal,ref=r.references,D=r.posture.dynamic,K=r.kinematics,items=[];
 const add=(status,text,sub='')=>items.push(`<li class="${status}">${ICON[status]}<span>${text}${sub?`<small>${sub}</small>`:''}</span></li>`);
 const side=s=>s==='left'?'gauche':'droit';
 const sp=ref.speed;
 if(sp){
  if(sp.band==='slow')add('warn',`Vitesse de marche lente : ${frn(st.speed_ms,2)} m/s`,'Sous 0,8 m/s (Studenski et al., JAMA 2011).');
  else if(sp.band==='watch')add('warn',`Vitesse à surveiller : ${frn(st.speed_ms,2)} m/s`,'Entre 0,8 et 1,0 m/s (Studenski et al., JAMA 2011).');
  else if(sp.pct_of_norm&&sp.pct_of_norm<85)add('warn',`Vitesse à ${sp.pct_of_norm} % du repère pour l’âge et le sexe`,`Repère ${frn(sp.norm,2)} m/s (Bohannon et Williams Andrews 2011).`);
  else add('ok',`Vitesse de marche ${frn(st.speed_ms,2)} m/s`,sp.pct_of_norm?`${sp.pct_of_norm} % du repère pour l’âge et le sexe.`:'1,0 m/s ou plus.');
 }
 const sym=ref.symmetry||{};
 if(sym.step_length_ratio?.asymmetric){const l=st.step_length_m.left,rr=st.step_length_m.right;
  add('warn',`Pas plus court à ${side(l<rr?'left':'right')} : rapport ${frn(sym.step_length_ratio.value,2)}`,'Au-delà de la limite de l’adulte sain (1,08 ; Patterson et al. 2010).');}
 if(sym.stance_ratio?.asymmetric||sym.swing_ratio?.asymmetric){const l=st.stance_pct.left,rr=st.stance_pct.right;
  add('warn',`Appui plus long à ${side(l>rr?'left':'right')}`,'Asymétrie des temps d’appui ou d’oscillation au-delà des limites de Patterson et al. 2010.');}
 if(!sym.step_length_ratio?.asymmetric&&!sym.stance_ratio?.asymmetric&&!sym.swing_ratio?.asymmetric&&fin(sym.step_length_ratio?.value))add('ok','Pas et temps d’appui symétriques');
 const al=D.arm_swing_deg.left,ar=D.arm_swing_deg.right;
 if(fin(D.arm_swing_si_pct)&&D.arm_swing_si_pct>=25)add('warn',`Bras ${side(al<ar?'left':'right')} moins balancé (${frn(Math.min(al,ar),0)}° contre ${frn(Math.max(al,ar),0)}°)`,'Écart de '+frn(D.arm_swing_si_pct,0)+' % : observation à confronter à l’examen.');
 for(const s of ['left','right']){const p=K[s].peaks||{};
  if(fin(p.knee_swing_max)&&p.knee_swing_max<50)add('warn',`Flexion du genou ${side(s)} en oscillation faible : ${frn(p.knee_swing_max,0)}°`,'Profil typique 55 à 70° (Perry et Burnfield 2010).');
  if(fin(p.thigh_max_ext)&&p.thigh_max_ext<5)add('warn',`Extension de hanche ${side(s)==='gauche'?'gauche':'droite'} limitée en fin d’appui`,'Cuisse en arrière de la verticale : '+frn(p.thigh_max_ext,0)+'° (typique 5 à 20°).');
  if(D.knee_hyperextension?.[s])add('warn',`Genou ${side(s)} en arrière pendant l’appui`,'Extension au-delà de 5° : vérifier sur la revue image par image.');}
 if(r.grade!=='good')add('warn','Qualité de l’enregistrement à vérifier','Voir le contrôle de qualité plus bas avant d’interpréter.');
 return `<div class="card"><h3>À retenir</h3><ul class="find">${items.join('')}</ul>
  <p class="note" style="margin-top:12px">Observations tirées des mesures et de repères publiés, à confronter à l’examen clinique : ce n’est pas un diagnostic.</p></div>`;
}
const ratioTxt=x=>fin(x)?frn(x,2):'';
function tile(k,v,u,s){return `<div class="tile"><span class="k">${esc(k)}</span><span class="v num">${v}<small>${esc(u)}</small></span><span class="s">${s}</span></div>`;}
function hyper(h){const s=[];if(h?.left)s.push('gauche');if(h?.right)s.push('droit');return s.length?'Oui · '+s.join(', '):'Non';}
function checkValue(c){const v=c.value;if(v===null||v===undefined)return '';
 if(typeof v==='object')return Object.entries(v).map(([k,x])=>(k==='left'?'G ':k==='right'?'D ':k+' ')+x).join(' · ');
 if(c.id==='calibration')return CALIB[v]||v;
 const unit={fps:' i/s',steady:' %',agreement:' %',plane:' %',scale:' %',swaps:' /s'}[c.id]||'';
 return (typeof v==='number'?frn(v,c.id==='visibility'?2:1):String(v))+unit;}
function metaLine(r){const s=r.setup||{};const p=patient();
 return [p.code||null,S.analysedAt?new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeStyle:'short'}).format(S.analysedAt):null,
  s.calibration?'Échelle : '+(CALIB[s.calibration.source]||s.calibration.source):null,fin(s.fps)?Math.round(s.fps)+' images/s':null,
  s.passes?s.passes.length+' passage'+(s.passes.length>1?'s':''):null,
  s.calibration?.walk_line_m_est&&Math.abs(s.calibration.scale_check_pct)>=5?'patient à ≈ '+frn(s.calibration.walk_line_m_est,2)+' m':null].filter(Boolean).join(' · ');}
function failText(r){
 if(r.error==='corps_non_detecte')return 'Le corps n’a pas été détecté sur assez d’images. Le patient doit être entier dans l’image, de profil, bien éclairé.';
 if(r.error==='dimensions_video')return 'Dimensions de la vidéo inconnues.';
 return 'Pas assez de pas complets pour calculer les paramètres. Il faut des passages entiers, dans les deux sens, en marche lancée.';}
function symCard(sym){
 if(!sym)return '';
 const rows=[['Longueur du pas','step_length_ratio'],['Temps d’appui','stance_ratio'],['Temps d’oscillation','swing_ratio']].map(([l,k])=>{
  const s=sym[k];if(!s||!fin(s.value))return '';
  const w=clamp((s.value-1)/0.3,0,1)*100,lim=(s.limit-1)/0.3*100,status=s.asymmetric?'warn':'ok';
  return `<div class="sym-row"><span class="lab">${l}</span><div class="sym-track" title="${frn(s.value,3)}"><span class="base"></span><span class="fill" style="width:${w.toFixed(1)}%"></span><span class="lim" style="left:${lim.toFixed(1)}%"></span></div>
   <span class="flag ${status}">${ICON[status]}${frn(s.value,2)} ${s.asymmetric?'au-delà':'dans le repère'}</span></div>`;}).join('');
 return `<div class="card"><h3>Symétrie gauche / droite</h3><div class="sym">${rows}</div>
  <p class="note" style="margin-top:12px">Rapport du plus grand au plus petit côté (1,00 = symétrie parfaite ; échelle de 1,00 à 1,30). Pointillés : limite haute observée chez l’adulte sain (Patterson et al., Gait Posture 2010).</p></div>`;
}
const PEAKS=[
 ['Genou · flexion au contact du talon','knee_ic'],['Genou · flexion maximale en début d’appui','knee_lr_max'],['Genou · extension maximale en appui','knee_stance_min'],
 ['Genou · flexion maximale en oscillation','knee_swing_max'],['Cuisse · flexion maximale (verticale)','thigh_max_flex'],['Cuisse · extension maximale en fin d’appui','thigh_max_ext'],
 ['Hanche · extension maximale (cuisse / tronc)','hip_max_ext'],['Cheville · flexion dorsale maximale en appui','ankle_df_max'],['Cheville · flexion plantaire à la propulsion','ankle_pf_max'],
 ['Bras · amplitude du balancement','arm_rom']];
function peaksTable(K){
 const rows=PEAKS.map(([l,k])=>{const t=TYPICAL[k];const a=K.left.peaks[k],b=K.right.peaks[k];
  const out=v=>t&&fin(v)&&(v<t[0]-3||v>t[1]+3)?` <span class="flag warn" title="hors du repère typique">${ICON.warn}</span>`:'';
  return `<tr><td>${l}</td><td class="n">${frn(a,0)}°${out(a)}</td><td class="n">${frn(b,0)}°${out(b)}</td><td class="n">${t?t[0]+' à '+t[1]+'°':'—'}</td></tr>`;}).join('');
 return `<table style="margin-top:14px"><thead><tr><th>Pic (moyenne des cycles)</th><th class="n"><span class="lr"><i class="dot l"></i>Gauche</span></th><th class="n"><span class="lr"><i class="dot r"></i>Droit</span></th><th class="n">Profil typique</th></tr></thead><tbody>${rows}</tbody></table>
  <p class="note" style="margin-top:8px">Profil typique de l’adulte (Perry et Burnfield 2010) : ordres de grandeur, pas des normes. Angles 2D indicatifs ; comparer surtout d’une séance à l’autre, dans les mêmes conditions.</p>`;
}
// Courbe d'un angle sur le cycle (0 à 100 %), gauche et droite, moyenne ± écart-type.
function cycleChart(title,key,K){
 const W=360,H=210,ml=34,mr=28,mt=12,mb=26,pw=W-ml-mr,ph=H-mt-mb;
 const sides=['left','right'].filter(s=>K[s].n&&K[s].curves?.[key]);
 const vals=sides.flatMap(s=>K[s].curves[key].mean.map((m,i)=>[m-(K[s].curves[key].sd[i]||0),m+(K[s].curves[key].sd[i]||0)]).flat());
 let lo=Math.floor(Math.min(...vals)/10)*10,hi=Math.ceil(Math.max(...vals)/10)*10;if(hi-lo<20)hi=lo+20;
 const step=hi-lo>60?20:10;
 const X=p=>ml+p/100*pw,Y=v=>mt+(hi-v)/(hi-lo)*ph;
 const grid=[];for(let v=lo;v<=hi;v+=step)grid.push(`<line x1="${ml}" x2="${W-mr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/>`);
 const yt=[];for(let v=lo;v<=hi;v+=step)yt.push(`<text x="${ml-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end">${String(v).replace('-','−')}°</text>`);
 const xt=[0,20,40,60,80,100].map(p=>`<text x="${X(p).toFixed(1)}" y="${H-8}" text-anchor="middle">${p}${p===100?' %':''}</text>`).join('');
 const color={left:'var(--left)',right:'var(--right)'};
 const paths=[],bands=[],ends=[];
 for(const s of sides){const c=K[s].curves[key];
  const pts=c.mean.map((m,i)=>[X(i*2),Y(m)]);
  paths.push(`<path class="ln" stroke="${color[s]}" d="M${pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')}"/>`);
  const up=c.mean.map((m,i)=>[X(i*2),Y(m+(c.sd[i]||0))]),dn=c.mean.map((m,i)=>[X(i*2),Y(m-(c.sd[i]||0))]).reverse();
  bands.push(`<path class="band" fill="${color[s]}" d="M${[...up,...dn].map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')}Z"/>`);
  ends.push({s,y:pts[50][1],x:pts[50][0]});}
 // Étiquettes de fin de courbe, écartées si elles se chevauchent.
 if(ends.length===2&&Math.abs(ends[0].y-ends[1].y)<13){const m=(ends[0].y+ends[1].y)/2,o=ends[0].y<=ends[1].y?-1:1;ends[0].ly=m+o*7;ends[1].ly=m-o*7;}
 const endMarks=ends.map(e=>`<circle cx="${e.x.toFixed(1)}" cy="${e.y.toFixed(1)}" r="4" fill="${color[e.s]}" stroke="var(--panel)" stroke-width="2"/><text class="end" x="${(e.x+8).toFixed(1)}" y="${((e.ly??e.y)+4).toFixed(1)}">${e.s==='left'?'G':'D'}</text>`).join('');
 const toP=median(sides.map(s=>K[s].curves.to_pct));
 const ref=fin(toP)?`<line class="ref" x1="${X(toP).toFixed(1)}" x2="${X(toP).toFixed(1)}" y1="${mt}" y2="${mt+ph}"/><text class="ref-t" x="${(X(toP)+4).toFixed(1)}" y="${mt+10}">décollement</text>`:'';
 const zero=lo<0&&hi>0?`<line x1="${ml}" x2="${W-mr}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="rgba(236,226,204,.22)"/>`:'';
 const data=encodeURIComponent(JSON.stringify(Object.fromEntries(sides.map(s=>[s,K[s].curves[key].mean]))));
 return `<div><h4 style="margin:0 0 6px;font:600 14px var(--sans);color:var(--text)">${esc(title)}</h4>
  <div class="chart" data-curves="${data}" data-geo="${[W,H,ml,mr,mt,mb,lo,hi].join(',')}">
  <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)} en degrés selon le pourcentage du cycle de marche">
  <g class="grid">${grid.join('')}</g>${zero}<g class="axis">${yt.join('')}${xt}</g>${bands.join('')}${ref}${paths.join('')}${endMarks}
  <line class="cross" x1="0" x2="0" y1="${mt}" y2="${mt+ph}" visibility="hidden"/>
  <rect class="hit" x="${ml}" y="0" width="${pw}" height="${H}"/></svg><div class="tip" hidden></div></div></div>`;
}
function bindCharts(root){
 for(const ch of $$('.chart',root)){
  const curves=JSON.parse(decodeURIComponent(ch.dataset.curves));const [W,H,ml,mr,mt,mb]=ch.dataset.geo.split(',').map(Number);
  const svg=$('svg',ch),cross=$('.cross',ch),tip=$('.tip',ch),hit=$('.hit',ch);
  const move=ev=>{const r=svg.getBoundingClientRect(),k=r.width/W;const x=(ev.clientX-r.left)/k;
   const p=clamp((x-ml)/(W-ml-mr)*100,0,100),i=Math.round(p/2);const px=ml+i*2/100*(W-ml-mr);
   cross.setAttribute('x1',px);cross.setAttribute('x2',px);cross.setAttribute('visibility','visible');
   tip.hidden=false;tip.style.left=(px*k)+'px';tip.style.top=(mt*k+8)+'px';
   tip.innerHTML=`${i*2} % du cycle`+(curves.left?` · <span class="lr"><i class="dot l"></i>${frn(curves.left[i],0)}°</span>`:'')+(curves.right?` · <span class="lr"><i class="dot r"></i>${frn(curves.right[i],0)}°</span>`:'');};
  hit.addEventListener('pointermove',move);hit.addEventListener('pointerdown',move);
  hit.addEventListener('pointerleave',()=>{cross.setAttribute('visibility','hidden');tip.hidden=true;});
 }
}

// ── Revue : squelette et contacts, image par image ──
const BONES={mid:[[11,12],[23,24],[11,23],[12,24]],left:[[11,13],[13,15],[23,25],[25,27],[27,29],[29,31],[27,31]],right:[[12,14],[14,16],[24,26],[26,28],[28,30],[30,32],[28,32]]};
function mountReplay(){
 const c=$('#rpCanvas');if(!c)return;
 c.width=S.video.width;c.height=S.video.height;
 const g=c.getContext('2d'),frames=S.frames.filter(f=>f.lm),times=frames.map(f=>f.t);
 const dur=S.video.duration||times.at(-1)||1;
 const events=(S.result.setup?.passes||[]).flatMap(p=>['left','right'].flatMap(s=>p.hs[s].map(t=>({t,s}))));
 const v=$('#rpVideo');let t=0,playing=false,raf=0,lastNow=0;
 if(v){v.src=S.video.url;v.muted=true;v.playsInline=true;}
 const nearest=tt=>{let lo=0,hi=times.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(times[m]<tt)lo=m;else hi=m;}
  return Math.abs(times[lo]-tt)<Math.abs(times[hi]-tt)?frames[lo]:frames[hi];};
 const draw=()=>{
  g.clearRect(0,0,c.width,c.height);
  if(!v){g.fillStyle='#0B1210';g.fillRect(0,0,c.width,c.height);
   if(S.markers){g.strokeStyle='rgba(236,226,204,.35)';g.lineWidth=3;const a=S.markers.a,b=S.markers.b;
    g.beginPath();g.moveTo(0,a.y*c.height);g.lineTo(c.width,b.y*c.height);g.stroke();
    g.fillStyle='#C9A96E';for(const m of [a,b]){g.fillRect(m.x*c.width-4,m.y*c.height-14,8,28);}}}
  const f=frames.length?nearest(t):null;
  if(f&&Math.abs(f.t-t)<0.2){
   const P=i=>[f.lm[i].x*c.width,f.lm[i].y*c.height];g.lineCap='round';g.lineWidth=Math.max(3,c.width/320);
   for(const [side,col] of [['mid','#E2C995'],['left','#5B9BD5'],['right','#C28D3C']]){g.strokeStyle=col;
    for(const [a,b] of BONES[side]){g.beginPath();g.moveTo(...P(a));g.lineTo(...P(b));g.stroke();}}
   g.fillStyle='#E2C995';g.beginPath();g.arc(...P(0),Math.max(4,c.width/240),0,Math.PI*2);g.fill();
  }
  const ev=events.find(e=>Math.abs(e.t-t)<0.07);
  $('#rpEvent').textContent=ev?'Contact du talon '+(ev.s==='left'?'gauche':'droit'):frn(t,2)+' s';
  $('#rpSeek').value=Math.round(t/dur*1000);
 };
 const loop=now=>{if(!playing)return;
  if(v)t=v.currentTime;else{t+=(now-(lastNow||now))/1000*Number($('#rpRate').value);lastNow=now;if(t>=dur){t=dur;stop();}}
  draw();raf=requestAnimationFrame(loop);};
 const stop=()=>{playing=false;cancelAnimationFrame(raf);v?.pause();$('#rpPlay').textContent='Lecture';};
 $('#rpPlay').onclick=()=>{if(playing){stop();return;}playing=true;lastNow=0;$('#rpPlay').textContent='Pause';
  if(v){v.playbackRate=Number($('#rpRate').value);if(t>=dur-0.05)v.currentTime=0;v.play().catch(stop);v.onended=stop;}else if(t>=dur)t=0;
  raf=requestAnimationFrame(loop);};
 $('#rpRate').onchange=()=>{if(v)v.playbackRate=Number($('#rpRate').value);};
 $('#rpSeek').oninput=e=>{t=Number(e.target.value)/1000*dur;if(v){v.currentTime=t;}draw();};
 if(v)v.addEventListener('seeked',draw);
 // Première image avec un passage, pour que la revue montre tout de suite quelqu'un.
 const firstPass=S.result.setup?.passes?.[0];t=firstPass?firstPass.t0+0.5:0;
 if(v){v.addEventListener('loadeddata',()=>{v.currentTime=t;},{once:true});}else draw();
}

// ── Enregistrement, export ──
function noteText(){const r=S.result,s=r.setup;
 return `Vidéo de profil à ${frn(s.distance_m,1)} m · ${CALIB[s.calibration.source]||s.calibration.source} · ${Math.round(s.fps||0)} i/s · ${s.passes.length} passages · qualité ${GRADE[r.grade]?.[0]||r.grade}. Vidéo non conservée.`.slice(0,300);}
async function save(){
 const r=S.result;
 if(!S.ctx.session){toast('Ouvre cette page depuis la consultation pour enregistrer dans le dossier.');return;}
 if(!r?.ok||!r.fields){toast('Analyse insuffisante : rien à enregistrer.');return;}
 if(S.demo){toast('Démonstration : rien n’est enregistré.');return;}
 if(r.grade==='insufficient'&&!confirm('Qualité insuffisante. Enregistrer quand même ces mesures ?'))return;
 const btn=$('[data-act="save"]');btn.disabled=true;
 try{
  const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.57.4');
  const sb=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true}});
  const {data:{session}}=await sb.auth.getSession();
  if(!session?.access_token)throw Error('Session expirée : reconnecte-toi dans la consultation, puis reviens ici.');
  const res=await fetch(ENDPOINT,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY,Authorization:'Bearer '+session.access_token},
   body:JSON.stringify({action:'operator_results_bulk',organization_id:S.ctx.org||undefined,session_id:S.ctx.session,
    entries:{video_gait:{fields:r.fields,note:noteText()}},entry_mode:'studio',safety_confirmed:true,transcribed_by:'practitioner'})});
  let data={};try{data=await res.json();}catch{}
  if(!res.ok||data.error){
   if(data.error==='invalid_bulk_entry'&&data.step==='video_gait')
    throw Error('Le serveur PULSE ne connaît pas encore la mesure vidéo (fonction « motion-live-test » à redéployer). Exporte le fichier en attendant.');
   throw Error({room_unavailable:'Cette consultation n’est plus modifiable.',unauthorized:'Session expirée : reconnecte-toi.',safety_check_required:'Confirme d’abord les questions de sécurité dans la consultation.',stale_state_retry:'Une autre saisie vient d’être enregistrée : réessaie.'}[data.error]||'Erreur serveur ('+String(data.error||res.status).slice(0,40)+').');
  }
  toast('Enregistré dans la consultation.');
 }catch(e){toast(e.message||'Enregistrement impossible.',6500);}
 finally{btn.disabled=false;}
}
function exportFile(){
 const r=S.result,p=patient();
 const out={kind:'komo_gait_video',version:r.version,patient_code:p.code||null,analysed_at:S.analysedAt?.toISOString(),demo:S.demo,
  inputs:{age:p.age??null,sex:p.sex??null,height_cm:p.height_cm??null},result:r};
 const blob=new Blob([JSON.stringify(out,null,1)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download=`marche-${(p.code||'patient').replace(/[^A-Za-z0-9-]/g,'')}-${new Date().toISOString().slice(0,10)}.json`;
 document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);
}

// ── Branchements ──
function bind(){
 $('#goCamera').onclick=openCamera;
 $('#fileInput').onchange=e=>{const f=e.target.files?.[0];e.target.value='';if(f)loadVideo(f,'import');};
 $('#goDemo').onclick=()=>demo().catch(()=>toast('Démonstration indisponible.'));
 $('#camBack').onclick=()=>{if(S.recorder?.state==='recording'){S.recorder.onstop=null;S.recorder.stop();S.recorder=null;}closeCamera();show('s-setup');};
 $('#recBtn').onclick=toggleRecord;
 $('#scrub').oninput=e=>seekCalib(Number(e.target.value)/1000);
 $('#calibReset').onclick=()=>{S.calibPts=[];drawCalib();updateCalibUI();};
 $('#markerM').oninput=()=>drawCalib();
 $('#calibGo').onclick=()=>{const m=num($('#markerM').value);
  if(!(m>=0.5&&m<=8)){toast('Écart entre les repères : entre 0,5 et 8 m.');return;}
  S.markers={a:S.calibPts[0],b:S.calibPts[1],meters:m};detectAndAnalyse();};
 $('#calibSkip').onclick=()=>{if(!patient().height_cm){toast('Sans repères, saisis la taille du patient (écran précédent) : elle donne l’échelle.');}
  S.markers=null;detectAndAnalyse();};
 $('#anCancel').onclick=()=>{S.abort=true;};
 $('#s-results').addEventListener('click',e=>{const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;
  if(a==='save')save();else if(a==='export')exportFile();else if(a==='print')window.print();
  else if(a==='recalib'){if(S.video?.el)openCalib();}
  else if(a==='new'){S.frames=null;S.result=null;S.demo=false;show('s-setup');}});
 $('#pCode').addEventListener('input',()=>{const c=$('#pCode').value.trim();$('#who').textContent=c.toUpperCase();$('#who').hidden=!c;});
 calibPointer();
 // La vidéo ne survit pas à la page : mémoire libérée en partant.
 addEventListener('pagehide',()=>{closeCamera();if(S.video?.url)URL.revokeObjectURL(S.video.url);});
}
readContext();bind();
if(new URLSearchParams(location.search).has('demo'))demo();
