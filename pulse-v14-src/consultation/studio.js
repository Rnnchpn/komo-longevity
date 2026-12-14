// KŌMØ Pulse · consultation iPad (v3.0.0, 02/12/2026).
// v3.1 (03/12/2026) : simulation 3D en direct à chaque test (sim3d.mjs : geste, zones anatomiques, appareils VALD,
// valeurs saisies en 3D), transitions de station, carte du corps 3D en synthèse ; silhouette 2D conservée sans WebGL.
// Une page plein écran pour mener toute la consultation sur l'iPad : inscription, consentement, sécurité,
// questionnaires remis au patient, tests HumanTrak · DynaMo · ForceDecks guidés par une silhouette animée,
// saisie éclair au pavé numérique (ou synchronisation VALD), synthèse en direct, rapport et envoi au patient.
// Serveur : motion-live-test (mêmes règles et mêmes bornes que la console historique), professional-patient,
// vald-sync. Les valeurs sont toujours validées par le praticien ; aucune interprétation diagnostique.
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.57.4';
import {PROTOCOL,TRACKS,ACTIVE_TRACK_IDS,stepsForDossier,trackOfDossier,STEPS,STATIONS,SKIP_REASONS,CONSENT,SAFETY_QUESTIONS,stepById,stepsForTrack,outOfTrack,
 validateInstrumented,plausibilityWarnings,symmetry,toNewton,fromNewton,optionLabel,skipReasonLabel} from '../motion-protocol.mjs?v=20261203-consultation-3d';
import {INTAKE_GROUPS,groupsForTrack,questionnaireScores,scoreIntake,validAnswer} from '../motion-engine/intake-model.mjs?v=20261203-consultation-3d';
import {buildLongevityPlan,profileFrom} from '../motion-longevity-plan.mjs?v=20261203-consultation-3d';
import {assessPerformance,symmetries} from '../motion-performance.mjs?v=20261203-consultation-3d';
import {buildTrajectory} from '../motion-v2-trajectory.mjs?v=20261203-consultation-3d';
import {mountFigure} from './figures.mjs?v=20261203-consultation-3d';
import {renderReport} from './report.mjs?v=20261203-consultation-3d';
import {createSim,webglOK} from './sim3d.mjs?v=20261203-consultation-3d';
import {mountSkinIntelligence,clearSkinIntelligence} from './skin-intelligence.mjs?v=20261214-skin-v1';

const SUPABASE_URL='https://uqlolefsiktbznnymriy.supabase.co';
const SUPABASE_KEY='sb_publishable_3sUsinfJ_nMFI44OXozkKQ_jmGG8w7n';
const ENDPOINT=SUPABASE_URL+'/functions/v1/motion-live-test';
const sb=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const CODE_RE=/^[A-Z]{2,6}-\d{6}-\d{2}$/;
const MEMBER_ROLES=['owner','clinical_admin','physician','operator','coordinator'];

const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const frn=(x,d=1)=>finite(x)?(Math.round(x*10**d)/10**d).toFixed(d).replace('.',',').replace('-','−'):'—';
const store={get(k,d=null){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch{return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const app=$('#app');
const ICON={
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 sync:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 0 1-14.3 4.9M4 12A8 8 0 0 1 18.3 7.1"/><path d="M18 3v4.5h-4.5M6 21v-4.5h4.5"/></svg>'
};

const S={user:null,role:null,memberships:[],org:null,patients:[],sessions:[],sessionsAt:0,vald:{configured:false,checked:false},
 consult:null,figure:null,timers:new Set(),sim:null,simFailed:false,navDir:1,lastPct:null};

// ── Simulation 3D (v3.1, 03/12/2026) : un seul moteur pour toute la page, déplacé d'un écran à l'autre ──
let simPromise=null;
function getSim(){
 if(S.sim)return Promise.resolve(S.sim);
 if(S.simFailed||!webglOK())return Promise.resolve(null);
 simPromise||=createSim().then(x=>(S.sim=x)).catch(()=>{S.simFailed=true;return null;});
 return simPromise;
}
const deviceOf=step=>step?.vald?.app||(step?.walkway||step?.chrono||step?.holdTimer&&!step?.vald?'chrono':null);
// Monte la simulation dans un conteneur ; sans WebGL, silhouette 2D animée.
async function mountSim(box,anim,{step=null,values={},map=null,fallback='stand'}={}){
 if(!box)return null;
 const sim=await getSim();
 if(!box.isConnected)return null;
 box.querySelector('.sim-loading')?.remove();
 if(!sim){const cv=document.createElement('canvas');cv.className='fallback';box.append(cv);if(S.figure)S.figure.stop();S.figure=mountFigure(cv,fallback);return null;}
 sim.attach(box);sim.setAnim(anim,{stepId:step?.id||null,device:step?deviceOf(step):anim==='map'?'map':'idle',values});
 if(map)sim.setMap(map);
 return sim;
}
const simLoading='<div class="sim-loading">Simulation 3D</div>';

// ── Utilitaires d'affichage ──
function toast(msg,ms=3200){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t);}
 t.textContent=msg;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>{t.hidden=true},ms);}
function flashSaved(caption=''){let f=$('.saved-flash');if(!f){f=document.createElement('div');f.className='saved-flash';document.body.append(f);}
 f.innerHTML=`<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="ring" cx="60" cy="60" r="52"/><path class="tick" d="M38 62l15 15 30-34"/></svg><b>Enregistré</b>${caption?`<span>${esc(caption)}</span>`:''}`;
 f.classList.remove('go');void f.offsetWidth;f.classList.add('go');navigator.vibrate?.(18);}
// Changement de station : appareil, emplacement et tests de la station, 1,6 s (un appui pour passer).
const STATION_DEV={L:['Biologie','Compte rendu du laboratoire'],V:['Constantes','Tension · balance · toise'],S:['VISIA','Analyse de la peau'],H:['HumanTrak','Posture, équilibre, mobilité'],A:['DynaMo','Force isométrique assise'],B:['ForceDecks','Plateformes de force'],C:['Chaise et marche','Chrono et HumanTrak'],P:['Photographie','Trois vues posturales']};
const POSTURE_PHOTO_VIEWS=[{"id":"front","label":"Vue antérieure","status":"pp_front_status"},{"id":"profile","label":"Vue de profil","status":"pp_profile_status"},{"id":"posterior","label":"Vue postérieure","status":"pp_posterior_status"}];
const posturePhotoUrls=new Map();
function stationIntro(step){
 return new Promise(res=>{
  const st=STATIONS[step.block]||{label:''};const [dev,sub]=step.block==='C'&&trackOf(C().room)==='locomotor_longevity'?['Marche','Chronomètre 4 m']:STATION_DEV[step.block]||['',''];
  const list=trackSteps().filter(s=>s.block===step.block);
  const d=document.createElement('div');d.className='station-intro';d.setAttribute('role','status');
  d.innerHTML=`<div class="si-in"><span class="si-k">Station suivante</span><h2>${esc(dev)}</h2><p>${esc(sub)} · ${list.length} test${list.length>1?'s':''}</p>
   <ol>${list.map((s,i)=>`<li style="--i:${i}">${esc(s.short||s.title)}</li>`).join('')}</ol><span class="si-tap">Toucher pour continuer</span></div>`;
  document.body.append(d);let done=false;
  const end=()=>{if(done)return;done=true;d.classList.add('out');setTimeout(()=>{d.remove();res();},320);};
  d.addEventListener('click',end);setTimeout(end,reducedMotion()?600:1900);
 });
}
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function clearTimers(){for(const t of S.timers){clearInterval(t);clearTimeout(t);}S.timers.clear();}
const go=(h,keep=true)=>{render.keepToast=keep;if(location.hash===h)render();else location.hash=h;};
function confirmBox(title,text,ok='Confirmer',cancel='Annuler'){
 return new Promise(res=>{const d=document.createElement('div');d.className='dialog';
  d.innerHTML=`<div class="box" role="dialog" aria-modal="true"><h3>${esc(title)}</h3><p style="margin:0;color:var(--muted)">${esc(text)}</p>
   <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:8px"><button class="btn ghost small" data-v="0">${esc(cancel)}</button><button class="btn small" data-v="1">${esc(ok)}</button></div></div>`;
  d.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b||e.target===d){d.remove();res(b?.dataset.v==='1');}});
  document.body.append(d);d.querySelector('[data-v="1"]').focus();});
}
function codeOf(p){const c=String(p?.research_subject_code||'').toUpperCase();if(CODE_RE.test(c))return c;
 return CODE_RE.test(String(p?.last_name||''))?String(p.last_name):'';}
function nameOf(p){if(!p)return '';const legacy=CODE_RE.test(String(p.last_name||''))&&(!p.first_name||p.first_name==='Client');
 return legacy?codeOf(p):[p.preferred_name||p.first_name,p.last_name].filter(Boolean).join(' ');}
function ageOf(p,at=new Date()){const b=p?.birth_date?new Date(p.birth_date):null;if(!b||Number.isNaN(b.getTime()))return null;
 let a=at.getFullYear()-b.getFullYear();const m=at.getMonth()-b.getMonth();if(m<0||(m===0&&at.getDate()<b.getDate()))a--;return a;}
const sexLabel=s=>s==='female'?'femme':s==='male'?'homme':'';
const initials=p=>(nameOf(p).split(/\s+/).map(x=>x[0]).join('').slice(0,2)||'·').toUpperCase();
const dateFr=d=>new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric'}).format(new Date(d));
const timeFr=d=>new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit'}).format(new Date(d));
const trackOf=room=>trackOfDossier(room?.progress?.protocol);
const resultsOf=room=>room?.progress?.results&&typeof room.progress.results==='object'?room.progress.results:{};
function progressOf(room){const r=resultsOf(room);const steps=stepsForDossier(room?.progress?.protocol);
 const done=steps.filter(s=>r[s.id]&&!outOfTrack(r[s.id])).length;return {done,total:steps.length,pct:steps.length?Math.round(100*done/steps.length):0};}
const isProd=()=>S.org?.clinical_data_status==='production_enabled';

// ── Serveur ──
const ERRORS={consultation_already_pending:'Une consultation est déjà ouverte sur ce compte.',synthetic_patient_required:'Ce dossier n’est pas autorisé dans ce lieu (démonstration : dossiers fictifs seulement).',
 center_unavailable:'Ce lieu de consultation n’est pas ouvert dans PULSE.',operator_access_required:'Ce compte n’a pas accès à ce lieu.',
 room_unavailable:'Cette consultation n’est plus modifiable (plus de 7 jours ou close).',safety_check_required:'Confirme d’abord les questions de sécurité.',
 stale_state_retry:'Une autre saisie vient d’être enregistrée. Réessaie.',invalid_bulk_entry:'Valeur refusée par le serveur : vérifie la saisie.',
 questionnaire_stale_snapshot:'Le questionnaire a été complété ailleurs ; rechargement.',patient_code_exists:'Ce code existe déjà.',
 invalid_patient_fields:'Vérifie le prénom, le nom, la date de naissance et le sexe.',invalid_patient_email:'Adresse e-mail invalide.',invalid_patient_phone:'Numéro de téléphone invalide.',
 professional_required:'Ce compte n’est pas un compte praticien.',patient_create_scope_required:'Ton rôle dans ce lieu ne permet pas de créer un dossier.',
 consultation_not_completed:'Tous les tests du parcours doivent avoir un résultat avant l’envoi.',unauthorized:'Session expirée : reconnecte-toi.'};
const explain=e=>ERRORS[e]||('Erreur serveur ('+String(e||'inconnue').slice(0,40)+').');
async function token(){const {data:{session}}=await sb.auth.getSession();if(!session?.access_token)throw Error(ERRORS.unauthorized);return session.access_token;}
async function api(action,body={}){
 const res=await fetch(ENDPOINT,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY,Authorization:'Bearer '+await token()},
  body:JSON.stringify({action,organization_id:S.org?.id,...body})});
 let data={};try{data=await res.json()}catch{throw Error('Réponse serveur illisible.')}
 if(!res.ok||data.error){const e=Error(explain(data.error));e.code=data.error;e.detail=data;throw e;}
 return data;
}
async function invoke(fn,body){
 const {data,error}=await sb.functions.invoke(fn,{body});
 if(error||data?.error){let info=data;try{if(!info?.error&&error?.context?.json)info=await error.context.clone().json()}catch{}
  const e=Error(explain(info?.error||error?.message));e.code=info?.error;throw e;}
 return data;
}
async function loadIdentity(){
 const {data:u}=await sb.auth.getUser();S.user=u?.user||null;if(!S.user)return false;
 const role=(await sb.from('account_roles').select('role').eq('user_id',S.user.id).maybeSingle()).data;S.role=role?.role||'member';
 const {data:rows}=await sb.from('organization_members').select('*,organizations(*)').eq('user_id',S.user.id).eq('status','active');
 S.memberships=(rows||[]).filter(m=>m.organizations&&m.organizations.status==='active'&&MEMBER_ROLES.includes(m.role)&&['test_only','production_enabled'].includes(m.organizations.clinical_data_status));
 const saved=store.get('komo_studio_org')||localStorage.getItem('komo_v14_org');
 const m=S.memberships.find(x=>x.organization_id===saved)||S.memberships.find(x=>x.organizations.clinical_data_status==='production_enabled')||S.memberships[0]||null;
 S.org=m?.organizations||null;
 return true;
}
async function loadPatients(){
 if(!S.org){S.patients=[];return;}
 const {data}=await sb.from('patients').select('id,first_name,last_name,preferred_name,birth_date,sex_at_birth,email,phone,research_subject_code,data_classification,status,created_at')
  .eq('organization_id',S.org.id).eq('status','active').order('created_at',{ascending:false}).limit(800);
 S.patients=(data||[]).filter(p=>p.data_classification==='synthetic'||(p.data_classification==='health_data'&&isProd()));
}
async function loadSessions(force=false){
 if(!force&&Date.now()-S.sessionsAt<8000)return S.sessions;
 const r=await api('operator_list');S.sessions=(r.sessions||[]).filter(x=>x.progress?.kind==='physical_consultation');S.sessionsAt=Date.now();return S.sessions;
}
async function checkVald(){
 if(S.vald.checked)return;S.vald.checked=true;
 try{const r=await invoke('vald-sync',{action:'status',organization_id:S.org?.id});S.vald.configured=!!r?.configured;}catch{S.vald.configured=false;}
}
function updateRoom(row){
 if(!row)return;const i=S.sessions.findIndex(x=>x.id===row.id);if(i>=0)S.sessions[i]={...S.sessions[i],...row};else S.sessions.unshift(row);
 if(S.consult?.room?.id===row.id){S.consult.room={...S.consult.room,...row};}
}

// ── Cadre ──
function topBar({back='',title=''}={}){
 const centers=S.memberships.length>1?`<div class="center-pick" role="group" aria-label="Lieu de consultation">${S.memberships.map(m=>`<button data-org="${esc(m.organization_id)}" aria-pressed="${m.organization_id===S.org?.id}">${esc(m.organizations.name.replace(/^KŌMØ\s*/,'').replace(/—\s*/,''))}</button>`).join('')}</div>`:'';
 return `<header class="top">${back?`<button class="back" data-go="${esc(back)}">${ICON.back}<span>${esc(title||'Retour')}</span></button>`:'<div class="mark">KŌMØ<small>PULSE · CONSULTATION</small></div>'}
  <div class="grow"></div>${back?'':centers}<button class="who" id="whoBtn" aria-label="Compte">${esc((S.user?.email||'K')[0].toUpperCase())}</button></header>`;
}
function bindTop(){
 $$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 $$('[data-org]').forEach(b=>b.onclick=async()=>{const m=S.memberships.find(x=>x.organization_id===b.dataset.org);if(!m)return;
  S.org=m.organizations;store.set('komo_studio_org',m.organization_id);S.sessionsAt=0;S.vald.checked=false;await loadPatients();render();toast('Lieu : '+m.organizations.name);});
 const w=$('#whoBtn');if(w)w.onclick=()=>{let m=$('.menu');if(m){m.remove();return;}
  m=document.createElement('div');m.className='menu';
  m.innerHTML=`<div class="cap">${esc(S.user?.email||'')}<br>${esc(S.org?.name||'')}${isProd()?'':' · démonstration'}</div>
   <a href="../#live">Ouvrir PULSE (console classique)</a><button data-act="reload">Actualiser</button><button data-act="out">Se déconnecter</button>`;
  m.addEventListener('click',async e=>{const a=e.target.closest('[data-act]')?.dataset.act;if(a==='out'){await sb.auth.signOut();location.hash='';location.reload();}
   if(a==='reload'){S.sessionsAt=0;await loadPatients();m.remove();render();}});
  document.body.append(m);};
}

// ── Connexion ──
function loginView(msg=''){
 app.innerHTML=`<main class="login"><div class="mark">KŌMØ<small>PULSE · CONSULTATION</small></div><h1>Connexion praticien</h1>
 <p>Le compte PULSE du centre. La session reste ouverte sur cet iPad.</p>
 <div class="field"><label for="em">E-mail</label><input id="em" type="email" autocomplete="username" inputmode="email"></div>
 <div class="field"><label for="pw">Mot de passe</label><input id="pw" type="password" autocomplete="current-password"></div>
 <button class="btn wide" id="lg">Se connecter</button><div class="err" id="lgErr">${esc(msg)}</div></main>`;
 $('#lg').onclick=async()=>{const b=$('#lg');b.disabled=true;
  const {error}=await sb.auth.signInWithPassword({email:$('#em').value.trim(),password:$('#pw').value});
  b.disabled=false;if(error){$('#lgErr').textContent='E-mail ou mot de passe incorrect.';return;}boot();};
}

// ── Accueil ──
async function homeView(){
 const today=new Date();
 app.innerHTML=topBar()+`<main class="home"><div class="greet"><div><h1>${today.getHours()<18?'Bonjour':'Bonsoir'}</h1>
  <p>${esc(dateFr(today))} · ${esc(S.org?.name||'Aucun lieu')}${isProd()?'':' · centre de démonstration, dossiers fictifs'}</p></div>
  <button class="btn" data-go="#/nouveau">${ICON.plus}Nouveau patient</button></div>
  <div class="home-grid"><section><div id="liveList"></div>
   <div class="section-title"><h2>Patients</h2><span id="pcount"></span></div>
   <div class="search">${ICON.search}<input id="q" type="search" placeholder="Nom, prénom ou code dossier" autocomplete="off"></div>
   <div class="list" id="plist"></div></section>
  <aside><div class="new-card"><div class="sim hero-sim" id="heroSim">${simLoading}</div><h2>Consultation ${esc(PROTOCOL.version.split('.')[0])}.0</h2>
   <p>Consultation Longévité : biologie, constantes, peau VISIA, HumanTrak et DynaMo dans un seul parcours, sans plateformes de force. Le patient remplit ses questionnaires sur cet iPad, tu saisis chaque mesure en quelques secondes.</p>
   <div class="vald-state" id="valdState"><span class="dot"></span>Synchronisation VALD : vérification…</div></div>
   <div class="section-title"><h2>Derniers bilans</h2></div><div class="list" id="rlist"><div class="empty">Chargement…</div></div></aside></div></main>`;
 bindTop();
 const draw=()=>{
  const q=$('#q').value.trim().toLowerCase();
  const list=S.patients.filter(p=>!q||[nameOf(p),codeOf(p),p.email].join(' ').toLowerCase().includes(q)).slice(0,40);
  $('#pcount').textContent=S.patients.length+' dossier'+(S.patients.length>1?'s':'');
  $('#plist').innerHTML=list.length?list.map(p=>{const last=S.sessions.find(x=>x.patient_id===p.id);const age=ageOf(p);
   return `<button class="row" data-pat="${esc(p.id)}"><span class="avatar">${esc(initials(p))}</span><span><b>${esc(nameOf(p)||'Dossier sans nom')}</b>
    <span>${esc([codeOf(p),age!==null?age+' ans':'',sexLabel(p.sex_at_birth)].filter(Boolean).join(' · '))}</span></span>
    <span class="meta">${last?esc(last.status==='completed'?'Bilan du '+dateFr(last.created_at):'En cours'):''}</span></button>`;}).join(''):
   `<div class="empty">${q?'Aucun dossier ne correspond. Crée-le avec « Nouveau patient ».':'Aucun dossier dans ce lieu pour l’instant.'}</div>`;
  $$('[data-pat]').forEach(b=>b.onclick=()=>go('#/p/'+b.dataset.pat));
 };
 // Préfiltre Marcel si et seulement si un seul dossier actif porte exactement ce prénom.
 // Le praticien choisit ensuite explicitement le dossier ; aucune session ne démarre automatiquement.
 const marcelMatches=S.patients.filter(p=>String(p.preferred_name||p.first_name||'').trim().toLocaleLowerCase('fr-FR')==='marcel');
 if(marcelMatches.length===1)$('#q').value='Marcel';
 $('#q').addEventListener('input',draw);draw();
 // Démonstration 3D en boucle : les gestes de la consultation Longévité.
 mountSim($('#heroSim'),'squat',{fallback:'walk'}).then(sim=>{if(!sim)return;
  const reel=[['squat','ht_squat'],['grip','dynamo_grip'],['walk3d','ht_gait']];let i=0;
  const show=()=>{const [a,id]=reel[i++%reel.length];sim.setAnim(a,{stepId:id,device:deviceOf(stepById(id)),values:{}});};show();
  const t=setInterval(()=>{if(!$('#heroSim'))return clearInterval(t);show();},6500);S.timers.add(t);});
 try{await loadSessions();}catch(e){toast(e.message);}
 const live=S.sessions.filter(x=>['waiting','ready','active'].includes(x.status));
 $('#liveList').innerHTML=live.length?`<div class="section-title"><h2>En cours</h2></div>`+live.map(x=>{const p=S.patients.find(y=>y.id===x.patient_id);const pr=progressOf(x);const t=trackOf(x);
  return `<button class="live" data-resume="${esc(x.id)}"><span class="ring" style="--p:${pr.pct}"><i>${pr.done}/${pr.total}</i></span><span><b>${esc(nameOf(p)||'Consultation '+x.display_code)}</b><br>
   <span>${esc(TRACKS[t].label)} · commencée à ${esc(timeFr(x.created_at))}</span></span><span class="btn small">Reprendre</span></button>`;}).join(''):'';
 $$('[data-resume]').forEach(b=>b.onclick=()=>go('#/c/'+b.dataset.resume));
 const done=S.sessions.filter(x=>x.status==='completed').slice(0,8);
 $('#rlist').innerHTML=done.length?done.map(x=>{const p=S.patients.find(y=>y.id===x.patient_id);
  return `<button class="row" data-sum="${esc(x.id)}"><span class="avatar">${esc(initials(p))}</span><span><b>${esc(nameOf(p)||x.display_code)}</b><span>${esc(dateFr(x.created_at))} · ${esc(TRACKS[trackOf(x)].label)}</span></span>
   <span class="meta">${x.progress?.patient_release?.released_at?'Envoyé':'À valider'}</span></button>`;}).join(''):'<div class="empty">Les bilans terminés apparaîtront ici.</div>';
 $$('[data-sum]').forEach(b=>b.onclick=()=>go('#/c/'+b.dataset.sum+'/synthese'));
 draw();
 await checkVald();await new Promise(r=>setTimeout(r,0));
 const v=$('#valdState');if(v)v.innerHTML=S.vald.configured?'<span class="dot on"></span>Synchronisation VALD active : les résultats arrivent seuls dans chaque test.':
  '<span class="dot"></span>Synchronisation VALD en attente des identifiants API. Saisie éclair au pavé numérique en attendant.';
}

// ── Fiche patient ──
async function patientView(pid){
 const p=S.patients.find(x=>x.id===pid);if(!p){go('#/');return;}
 const age=ageOf(p);
 app.innerHTML=topBar({back:'#/',title:'Accueil'})+`<main class="sheet"><h1>${esc(nameOf(p))}</h1>
  <p class="lead">${esc([codeOf(p),age!==null?age+' ans':'',sexLabel(p.sex_at_birth),p.email].filter(Boolean).join(' · '))}</p>
  <div class="section-title"><h2>Nouvelle consultation</h2><span>choisis le parcours</span></div>${tracksMarkup('longevity')}
  <div class="section-title"><h2>Bilans</h2></div><div class="list" id="hist"><div class="empty">Chargement…</div></div>
  <div class="err" id="err"></div></main>
  <div class="dock"><button class="btn" id="start">Commencer la consultation</button></div>`;
 bindTop();const figs=mountTrackFigures();
 let track=bindTracks('longevity');
 $('#start').onclick=()=>{figs.forEach(f=>f.stop());startConsultation(p,track());};
 try{const h=await api('operator_patient_history',{patient_id:pid});
  const list=(h.sessions||[]).slice().reverse();
  $('#hist').innerHTML=list.length?list.map(x=>`<button class="row" data-sum="${esc(x.id)}"><span class="avatar">${esc(String(new Date(x.created_at).getDate()))}</span><span><b>${esc(dateFr(x.created_at))}</b><span>${esc(TRACKS[trackOf(x)].label)} · ${esc(x.progress?.protocol?.version?'protocole '+x.progress.protocol.version:'')}</span></span><span class="meta">Synthèse</span></button>`).join(''):
   '<div class="empty">Aucun bilan terminé pour ce dossier.</div>';
  $$('[data-sum]').forEach(b=>b.onclick=()=>go('#/c/'+b.dataset.sum+'/synthese'));
 }catch(e){$('#hist').innerHTML='<div class="empty">'+esc(e.message)+'</div>';}
}
function tracksMarkup(sel){
 return `<div class="tracks" role="radiogroup" aria-label="Parcours">${ACTIVE_TRACK_IDS.map(id=>{const t=TRACKS[id];const n=stepsForTrack(id).length;
  return `<button class="track" role="radio" data-track="${id}" aria-pressed="${id===sel}"><canvas data-anim="${id==='longevity'?'walk':'cmj'}"></canvas>
   <h3>${esc(t.label)}</h3><p>${esc(t.lead)}</p><span class="dur">${n} tests · ${esc(t.duration)}</span></button>`;}).join('')}</div>`;
}
function mountTrackFigures(){return $$('.track canvas').map(c=>mountFigure(c,c.dataset.anim));}
function bindTracks(initial){let cur=initial;$$('[data-track]').forEach(b=>b.onclick=()=>{cur=b.dataset.track;$$('[data-track]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});return ()=>cur;}

// ── Inscription ──
function nextCode(){
 const slug=String(S.org?.slug||'');const prefix=/hiro/.test(slug)?'HIRO':/epigenetic|maison/.test(slug)?'MEC':'KOMO';
 const d=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Paris'}).replace(/-/g,'').slice(2);
 const used=S.patients.map(codeOf).filter(x=>x.startsWith(prefix+'-'+d+'-')).map(x=>Number(x.slice(-2))||0);
 return prefix+'-'+d+'-'+String((used.length?Math.max(...used):0)+1).padStart(2,'0');
}
function registerView(){
 let code=nextCode(),sex='';
 app.innerHTML=topBar({back:'#/',title:'Accueil'})+`<main class="sheet"><h1>Nouveau patient</h1>
 <p class="lead">${isProd()?'Dossier réel du centre. Le code sert de nom du profil dans HumanTrak, DynaMo et ForceDecks : aucun nom n’est envoyé à VALD.':'Centre de démonstration : utilise une identité fictive.'}</p>
 <div class="form-grid">
  <div class="field"><label for="fn">Prénom</label><input id="fn" autocomplete="off" autocapitalize="words" enterkeyhint="next"></div>
  <div class="field"><label for="ln">Nom</label><input id="ln" autocomplete="off" autocapitalize="characters" enterkeyhint="next"></div>
  <div class="field"><label>Date de naissance</label><div class="dob"><input id="dd" inputmode="numeric" maxlength="2" placeholder="JJ" aria-label="Jour"><input id="mm" inputmode="numeric" maxlength="2" placeholder="MM" aria-label="Mois"><input id="yy" inputmode="numeric" maxlength="4" placeholder="AAAA" aria-label="Année"></div><div class="hint" id="ageHint"></div></div>
  <div class="field"><label>Sexe</label><div class="seg" role="radiogroup"><button data-sex="female" aria-pressed="false">Femme</button><button data-sex="male" aria-pressed="false">Homme</button></div><div class="hint">Sert aux repères par âge et par sexe (force, lever de chaise).</div></div>
  <div class="field"><label for="em">E-mail</label><input id="em" type="email" inputmode="email" autocomplete="off" autocapitalize="off"><div class="hint">Pour recevoir le lien de son bilan.</div></div>
  <div class="field"><label for="ph">Téléphone</label><input id="ph" type="tel" inputmode="tel" autocomplete="off"></div>
  <div class="field full"><label>Code dossier</label><div class="code-box"><b id="codeV" class="num">${esc(code)}</b><span>à saisir comme nom du profil dans les applications VALD</span></div></div>
 </div>
 <div class="section-title"><h2>Parcours</h2><span>modifiable jusqu’au premier test</span></div>${tracksMarkup('longevity')}
 <div class="err" id="err"></div></main>
 <div class="dock"><button class="btn ghost" data-go="#/">Annuler</button><button class="btn" id="create">Créer le dossier et commencer</button></div>`;
 bindTop();const figs=mountTrackFigures();const track=bindTracks('longevity');
 const auto=(a,b,n)=>$(a).addEventListener('input',e=>{e.target.value=e.target.value.replace(/\D/g,'');if(e.target.value.length>=n)$(b)?.focus();age();});
 auto('#dd','#mm',2);auto('#mm','#yy',2);auto('#yy','#em',4);
 function dob(){const d=+$('#dd').value,m=+$('#mm').value,y=+$('#yy').value;if(!(d>=1&&d<=31&&m>=1&&m<=12&&y>=1900&&y<=new Date().getFullYear()))return null;
  const iso=y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');const t=new Date(iso+'T12:00:00');return t.getDate()===d?iso:null;}
 function age(){const iso=dob();$('#ageHint').textContent=iso?ageOf({birth_date:iso})+' ans':'';}
 $$('[data-sex]').forEach(b=>b.onclick=()=>{sex=b.dataset.sex;$$('[data-sex]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
 $('#fn').focus();
 $('#create').onclick=async()=>{
  const fn=$('#fn').value.trim(),ln=$('#ln').value.trim(),email=$('#em').value.trim().toLowerCase(),phone=$('#ph').value.trim(),birth=dob();
  const err=m=>{$('#err').textContent=m;};
  if(!fn||!ln)return err('Prénom et nom sont nécessaires.');
  if(!birth)return err('Date de naissance incomplète ou invalide.');
  if(!sex)return err('Choisis le sexe : il sert aux repères par âge et par sexe.');
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return err('Adresse e-mail invalide.');
  const b=$('#create');b.disabled=true;b.textContent='Création du dossier…';
  for(let attempt=0;attempt<3;attempt++){
   try{
    const r=await invoke('professional-patient',{action:'create',organization_id:S.org.id,first_name:fn,last_name:ln,birth_date:birth,sex_at_birth:sex,
     email,phone,research_subject_code:code,create_account:false});
    S.patients.unshift(r.patient);figs.forEach(f=>f.stop());
    toast('Dossier '+code+' créé');await startConsultation(r.patient,track());return;
   }catch(e){
    if(e.code==='patient_code_exists'){await loadPatients();code=nextCode();$('#codeV').textContent=code;continue;}
    err(e.message);break;
   }
  }
  b.disabled=false;b.textContent='Créer le dossier et commencer';
 };
}

// ── Démarrer une consultation ──
async function startConsultation(patient,track){
 try{
  const list=await loadSessions(true);
  const pending=list.filter(x=>['waiting','ready','active'].includes(x.status));
  const same=pending.find(x=>x.patient_id===patient.id);
  if(same){toast('Consultation en cours reprise.');go('#/c/'+same.id);return;}
  if(pending.length){
   const other=S.patients.find(p=>p.id===pending[0].patient_id);
   const ok=await confirmBox('Une consultation est déjà ouverte','Celle de '+(nameOf(other)||'un autre patient')+' n’est pas terminée. La clore pour commencer ? Ses résultats déjà saisis restent dans le dossier.','Clore et commencer');
   if(!ok)return;
   await api('operator_reset_demo_sessions');
  }
  const op=await sb.rpc('start_pulse_operator_session_v1',{p_patient_id:patient.id,p_assessment_id:null});
  if(op.error||!op.data?.session_id)throw Error(op.error?.message||'Préparation impossible.');
  const prep=await api('operator_consultation_prepare',{patient_id:patient.id,operator_session_id:op.data.session_id,track});
  await loadSessions(true);go('#/c/'+prep.session_id);
 }catch(e){toast(e.message,5000);}
}

// ── Consultation : chargement ──
async function loadConsult(sid){
 if(S.consult?.room?.id===sid)return S.consult;
 await loadSessions();let room=S.sessions.find(x=>x.id===sid);
 if(!room){await loadSessions(true);room=S.sessions.find(x=>x.id===sid);}
 if(!room)return null;
 const patient=S.patients.find(p=>p.id===room.patient_id)||null;
 S.consult={room,patient,draft:store.get('komo_studio_draft_'+sid,{}),safety:store.get('komo_studio_safety_'+sid,{answers:{},confirmed:false}),
  answers:{...(room.progress?.questionnaire?.answers||{})},history:null};
 if(room.progress?.safety_confirmed)S.consult.safety.confirmed=true;
 return S.consult;
}
const C=()=>S.consult;
const saveDraft=()=>store.set('komo_studio_draft_'+C().room.id,C().draft);
const saveSafety=()=>store.set('komo_studio_safety_'+C().room.id,C().safety);
function headerWho(){const c=C(),p=c.patient,age=ageOf(p);
 return `<div class="who-line"><h1>${esc(nameOf(p)||'Consultation '+c.room.display_code)}</h1><span class="chip ${trackOf(c.room)}">${esc(TRACKS[trackOf(c.room)].label)}</span>
  <span>${esc([codeOf(p),age!==null?age+' ans':'',sexLabel(p?.sex_at_birth)].filter(Boolean).join(' · '))}</span></div>`;}

// ── Préparation : consentement, sécurité, questionnaires ──
// Même ordre que la page « Mon bilan » : la douleur juste après le profil ; l'ODI (praticien) n'est pas montré.
function patientGroups(){
 const list=groupsForTrack(trackOf(C().room)).filter(g=>!g.practitionerOnly),pain=list.find(g=>g.eva);
 if(!pain)return list;const rest=list.filter(g=>g!==pain),at=rest.findIndex(g=>g.id==='profile');rest.splice(at+1,0,pain);return rest;
}
function qProgress(){const qs=patientGroups().flatMap(g=>g.questions);const a=C().answers;
 const n=qs.filter(q=>Object.hasOwn(a,q.id)&&validAnswer(q,a[q.id])).length;return {n,total:qs.length,pct:qs.length?Math.round(100*n/qs.length):0};}
function prepView(){
 const c=C(),consent=c.room.progress?.consent,sf=c.safety,q=qProgress();
 const yes=SAFETY_QUESTIONS.filter((_,i)=>sf.answers[i]==='yes');
 const allAnswered=SAFETY_QUESTIONS.every((_,i)=>sf.answers[i]);
 app.innerHTML=topBar({back:'#/',title:'Accueil'})+`<main class="prep">${headerWho()}
 <div class="steps3 prep-grid">
  <section class="pcard ${consent?'done':''}" style="grid-area:c"><span class="n">1</span><h2>Consentement</h2>
   <p>${consent?'Donné le '+esc(dateFr(consent.at))+' à '+esc(timeFr(consent.at))+'. Photo de posture : '+(consent.choices?.photo?'oui':'non')+(typeof consent.choices?.skin==='boolean'?' · photos VISIA : '+(consent.choices.skin?'oui':'non'):'')+' · e-mail : '+(consent.choices?.email?'oui':'non')+'.':'Le patient lit et accepte sur l’iPad. Version '+esc(CONSENT.version)+'.'}</p>
   <div class="actions"><button class="btn ${consent?'ghost':''} small" data-go="#/c/${c.room.id}/consent">${consent?'Revoir':'Remettre l’iPad au patient'}</button></div></section>
  <section class="pcard ${sf.confirmed?'done':''}" style="grid-area:s"><span class="n">2</span><h2>Sécurité</h2>
   <div class="safety">${SAFETY_QUESTIONS.map((t,i)=>`<div class="yn"><span>${esc(t)}</span><div class="seg"><button data-sq="${i}" data-v="no" aria-pressed="${sf.answers[i]==='no'}">Non</button><button data-sq="${i}" data-v="yes" aria-pressed="${sf.answers[i]==='yes'}">Oui</button></div></div>`).join('')}</div>
   ${yes.length?`<div class="alert">${yes.length} réponse${yes.length>1?'s':''} « oui » : adapte ou retire les tests concernés (effort maximal, sauts, équilibre sans appui). Un test retiré se marque « non réalisé · sécurité ».</div>`:''}
   <div class="actions"><button class="btn small" id="sfOk" ${allAnswered?'':'disabled'}>${sf.confirmed?'Feu vert confirmé':'Confirmer le feu vert'}</button></div></section>
  <section class="pcard ${q.n===q.total?'done':''}" style="grid-area:q"><span class="n">3</span><h2>Questionnaires</h2>
   <p>${q.n} réponse${q.n>1?'s':''} sur ${q.total}, environ ${Math.max(3,Math.round((q.total-q.n)*0.15))} min. Questionnaire KŌMØ${patientGroups().some(g=>g.instrument)?', '+esc(patientGroups().filter(g=>g.instrument).map(g=>g.instrument).join(', ')):''}.</p>
   <div class="progress-line"><i style="width:${q.pct}%"></i></div>
   <div class="actions"><button class="btn small ${q.n===q.total?'ghost':''}" data-go="#/c/${c.room.id}/patient">Remettre l’iPad au patient</button><button class="btn quiet small" id="qrBtn">QR code</button></div>
   <div id="qrBox"></div></section>
 </div><div class="err" id="err"></div></main>
 <div class="dock"><button class="btn" id="goTests" ${sf.confirmed?'':'disabled'}>${progressOf(c.room).done?'Reprendre les tests':'Commencer les tests'}</button></div>`;
 bindTop();
 $$('[data-sq]').forEach(b=>b.onclick=()=>{sf.answers[b.dataset.sq]=b.dataset.v;if(b.dataset.v==='yes')sf.confirmed=false;saveSafety();prepView();});
 $('#sfOk').onclick=()=>{sf.confirmed=true;sf.at=new Date().toISOString();saveSafety();toast('Feu vert confirmé.');prepView();};
 $('#goTests').onclick=async()=>{const n=nextPending()||stepsForDossier(c.room?.progress?.protocol)[0].id;if(!progressOf(c.room).done)await stationIntro(stepById(n));S.navDir=1;go('#/c/'+c.room.id+'/t/'+n);};
 $('#qrBtn').onclick=async()=>{
  const box=$('#qrBox');box.innerHTML='<p style="color:var(--muted);font-size:14px">Création du lien…</p>';
  try{const r=await api('operator_patient_link',{session_id:c.room.id});updateRoom(r.session);
   box.innerHTML=`<div class="qr"><canvas id="qrc"></canvas></div><p style="color:var(--muted);font-size:13.5px">Le patient scanne avec son téléphone : questionnaire maintenant, résultats après ta validation. Lien valable 60 jours.</p>`;
   const m=await import('https://esm.sh/qrcode@1.5.4');const draw=m.default?.toCanvas||m.toCanvas;await draw($('#qrc'),r.url,{margin:1,width:360,color:{dark:'#1B2924',light:'#ffffff'}});
  }catch(e){box.innerHTML='<p class="err">'+esc(e.message)+'</p>';}
 };
}

// ── Mode patient (consentement, questionnaires) ──
let pmHold=null;
function pmFrame(inner,foot=''){
 return `<div class="pm" role="main"><div class="bar"><div class="mark">KŌMØ<small>PULSE</small></div>
  <button class="exit" id="pmExit" aria-label="Rendre la main au praticien (appui long)"><i></i>Praticien · appui long</button></div>
  <div class="wrap">${inner}</div>${foot?`<div class="foot">${foot}</div>`:''}</div>`;
}
function bindExit(){
 const b=$('#pmExit');if(!b)return;
 const start=e=>{e.preventDefault();b.classList.add('hold');pmHold=setTimeout(()=>{b.classList.remove('hold');go('#/c/'+C().room.id);},1200);};
 const end=()=>{b.classList.remove('hold');clearTimeout(pmHold);};
 b.addEventListener('pointerdown',start);['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,end));
 b.addEventListener('keydown',e=>{if(e.key==='Enter')go('#/c/'+C().room.id);});
}
function consentView(){
 const c=C(),prior=c.room.progress?.consent?.choices||{};
 // Accords donnés activement : aucune case précochée (seules les réponses déjà données sont reprises).
 const choices={retention:prior.retention??false,photo:prior.photo??false,email:prior.email??false};
 let ok=!!c.room.progress?.consent;
 const draw=()=>{app.innerHTML=pmFrame(`<div class="kicker">Avant votre bilan</div><h1>${esc(c.patient?.first_name?'Bienvenue, '+c.patient.first_name:'Bienvenue')}</h1>
  ${CONSENT.info.map(t=>`<p class="legal">${esc(t)}</p>`).join('')}
  ${CONSENT.items.map(it=>{const on=it.required?ok:!!choices[it.key];return `<button class="check" data-ck="${it.key}" aria-pressed="${on}"><span class="box"></span><span>${esc(it.label)}</span></button>`;}).join('')}`,
  `<button class="btn ghost" id="later">Plus tard</button><span style="flex:1"></span><button class="btn" id="agree" ${ok?'':'disabled'}>Je donne mon accord</button>`);
  bindExit();
  $$('[data-ck]').forEach(b=>b.onclick=()=>{const k=b.dataset.ck;if(k==='assessment')ok=!ok;else choices[k]=!choices[k];draw();});
  $('#later').onclick=()=>go('#/c/'+c.room.id);
  $('#agree').onclick=async()=>{const b=$('#agree');b.disabled=true;
   try{const r=await api('operator_consent_save',{session_id:c.room.id,consents:{assessment:true,retention:!!choices.retention,photo:!!choices.photo,skin:!!choices.skin,email:!!choices.email}});
    updateRoom(r.session);app.innerHTML=pmFrame(`<div class="kicker">Merci</div><h1>Votre accord est enregistré.</h1><p>${qProgress().n<qProgress().total?'Quelques questions maintenant, puis votre praticien reprend la main.':'Vous pouvez rendre l’iPad à votre praticien.'}</p>`,
     qProgress().n<qProgress().total?`<span style="flex:1"></span><button class="btn" id="toQ">Répondre aux questions</button>`:'');
    bindExit();$('#toQ')?.addEventListener('click',()=>go('#/c/'+c.room.id+'/patient'));
   }catch(e){toast(e.message);b.disabled=false;}};
 };draw();
}
let qTimer=null,qSaving=null;
async function persistAnswers(){
 const c=C();clearTimeout(qTimer);
 const run=async()=>{try{const r=await api('operator_questionnaire_save',{session_id:c.room.id,answers:c.answers});updateRoom(r.session);}
  catch(e){if(e.code==='questionnaire_stale_snapshot'){await loadSessions(true);const room=S.sessions.find(x=>x.id===c.room.id);
   c.answers={...(room?.progress?.questionnaire?.answers||{}),...c.answers};try{await api('operator_questionnaire_save',{session_id:c.room.id,answers:c.answers});}catch{}}
   else toast('Réponses gardées sur l’iPad, envoi au prochain essai : '+e.message);}};
 qSaving=run();return qSaving;
}
function questionnaireView(){
 const c=C(),groups=patientGroups();
 // Tranche d'âge déduite de la date de naissance du dossier : pas de question inutile.
 const age=ageOf(c.patient);
 if(age!==null&&!c.answers.ageBand){c.answers.ageBand=age<40?'under40':age<50?'40-49':age<60?'50-59':age<70?'60-69':age<80?'70-79':'80plus';persistAnswers();}
 const items=[];groups.forEach(g=>{const qs=g.questions.filter(q=>!(q.id==='ageBand'&&age!==null));if(!qs.length)return;items.push({intro:g});qs.forEach(q=>items.push({g,q}));});
 const firstOpen=items.findIndex(x=>x.q&&!(Object.hasOwn(c.answers,x.q.id)&&validAnswer(x.q,c.answers[x.q.id])));
 let i=Math.max(0,firstOpen<0?items.length:firstOpen-(firstOpen>0&&items[firstOpen-1].intro?1:0));
 const draw=()=>{
  const pr=qProgress();
  if(i>=items.length){
   app.innerHTML=pmFrame(`<div class="kicker">C’est terminé</div><h1>Merci pour vos réponses.</h1><p>Vous pouvez rendre l’iPad à votre praticien : il va maintenant vous guider pour les tests.</p>`,
    `<button class="btn ghost" id="prev">Revoir mes réponses</button><span style="flex:1"></span>`);
   bindExit();$('#prev').onclick=()=>{i=Math.max(0,items.length-1);draw();};return;
  }
  const it=items[i];
  if(it.intro){
   app.innerHTML=pmFrame(`<div class="kicker">${esc(groups.indexOf(it.intro)+1)} / ${groups.length}</div><h1>${esc(it.intro.title)}</h1><p>${esc(it.intro.subtitle||'')}</p>${it.intro.optional?'<p style="font-size:15px">Facultatif : vous pouvez passer une question.</p>':''}`,
    `${i?'<button class="btn ghost" id="prev">Retour</button>':''}<div class="progress-line"><i style="width:${pr.pct}%"></i></div><button class="btn" id="next">Commencer</button>`);
  }else{
   const q=it.q,cur=c.answers[q.id];
   const opts=typeof q.options[0]==='string'?q.options.map((l,k)=>[String(k),l]):q.options;
   const eva=!!q.eva,scale=!!q.scale7;
   app.innerHTML=pmFrame(`<div class="kicker">${esc(it.g.title)}</div><h2>${esc(q.label)}</h2>
    <div class="answers ${eva?'eva':''} ${scale?'scale7':''}">${opts.map(([k,l])=>`<button data-a="${esc(k)}" aria-pressed="${cur===k}">${esc(eva?k:l)}</button>`).join('')}</div>
    ${eva?'<div class="eva-ends"><span>0 · aucune douleur</span><span>10 · douleur maximale imaginable</span></div>':''}`,
    `<button class="btn ghost" id="prev">Retour</button><div class="progress-line"><i style="width:${pr.pct}%"></i></div><button class="btn ghost" id="next">${cur!==undefined?'Suivant':it.g.optional?'Passer':'Suivant'}</button>`);
   $$('[data-a]').forEach(b=>b.onclick=()=>{c.answers[q.id]=b.dataset.a;$$('[data-a]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    clearTimeout(qTimer);qTimer=setTimeout(persistAnswers,700);setTimeout(()=>{i++;draw();},230);});
  }
  bindExit();
  $('#prev')?.addEventListener('click',()=>{i=Math.max(0,i-1);draw();});
  $('#next')?.addEventListener('click',()=>{if(it.q&&!it.g.optional&&c.answers[it.q.id]===undefined){toast('Choisissez une réponse pour continuer.');return;}i++;draw();});
 };
 draw();
}

// ── Tests ──
const DYN_KEY='komo_dynamo_unit';
let dynUnit=localStorage.getItem(DYN_KEY)==='kg'?'kg':'N';
function trackSteps(){return stepsForDossier(C().room?.progress?.protocol);}
function nextPending(after){
 const steps=trackSteps(),r=resultsOf(C().room);const from=after?steps.findIndex(s=>s.id===after):-1;
 const order=[...steps.slice(from+1),...steps.slice(0,Math.max(0,from))];return order.find(s=>!r[s.id])?.id||null;
}
function entryFor(step){
 const c=C(),r=resultsOf(c.room)[step.id],d=c.draft[step.id];
 if(d)return d;
 const e={fields:{},choices:{},value:'',note:r?.note||'',origin:null};
 if(r?.status==='done'){
  for(const f of step.fields||[])if(finite(r.fields?.[f.key]))e.fields[f.key]=String(step.dynamo&&dynUnit==='kg'&&f.unit==='N'?fromNewton(r.fields[f.key],'kg'):r.fields[f.key]).replace('.',',');
  for(const ch of step.choices||[])if(r.fields?.[ch.key])e.choices[ch.key]=r.fields[ch.key];
  if(step.kind==='count'&&finite(r.value))e.value=String(r.value);
 }
 for(const ch of step.choices||[])if(!e.choices[ch.key]&&ch.default)e.choices[ch.key]=ch.default;
 return e;
}
const parseNum=s=>{if(s===undefined||s===null||String(s).trim()===''||s==='-')return null;const v=Number(String(s).replace(',','.').replace('−','-'));return Number.isFinite(v)?v:NaN;};
function numericFields(step,e){
 const out={};
 for(const f of step.fields||[]){let v=parseNum(e.fields[f.key]);if(v===null||Number.isNaN(v))continue;
  if(step.dynamo&&f.unit==='N'&&dynUnit==='kg')v=toNewton(v,'kg');
  out[f.key]=Math.round(v*10**f.decimals)/10**f.decimals;}
 return out;
}
function testsView(stepId){
 const c=C(),steps=trackSteps(),step=steps.find(s=>s.id===stepId)||stepById(stepId);
 if(!step){go('#/c/'+c.room.id);return;}
 if(!c.safety.confirmed){toast('Confirme d’abord le feu vert de sécurité.');go('#/c/'+c.room.id);return;}
 const r=resultsOf(c.room),pr=progressOf(c.room),idx=steps.findIndex(s=>s.id===step.id);
 const e=entryFor(step);c.draft[step.id]=e;
 const st=STATIONS[step.block]||{label:''};
 const rail=Object.keys(STATIONS).map(k=>{const ss=steps.filter(s=>s.block===k);if(!ss.length)return '';
  return `<h4>${esc(STATIONS[k].label)}</h4>`+ss.map(s=>{const res=r[s.id];const cls=res?.status==='done'?'done':res?.status==='skipped'?'skipped':'';
   return `<button data-step="${s.id}" class="${s.id===step.id?'on':''}"><span class="st ${cls} ${s.id===step.id&&!cls?'cur':''}"></span><span>${esc(s.short||s.title)}</span></button>`;}).join('');}).join('');
 const res=r[step.id];
 const fromPct=S.lastPct??pr.pct;S.lastPct=pr.pct;
 app.innerHTML=topBar({back:'#/c/'+c.room.id,title:nameOf(c.patient)||'Préparation'})+`<div class="topprog"><i style="width:${fromPct}%" data-to="${pr.pct}"></i><span>${pr.done} / ${pr.total}</span></div>
 <div class="tests" data-dir="${S.navDir}"><nav class="rail" aria-label="Tests du parcours">${rail}<div style="padding:16px 8px"><button class="btn ghost small wide" id="toSum">Synthèse</button></div></nav>
 <section class="stage"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span class="station">${esc(st.label)} · test ${idx+1} sur ${steps.length}</span>
   <span style="display:flex;gap:6px"><button class="btn quiet small" id="prevStep" ${idx>0?'':'disabled'} aria-label="Test précédent">${ICON.back}</button><button class="btn quiet small" id="nextStep" ${idx<steps.length-1?'':'disabled'} aria-label="Test suivant" style="transform:scaleX(-1)">${ICON.back}</button></span></div>
  <div class="title-line"><h1>${esc(step.title)}</h1></div>
  <div class="chips"><span class="chip dev dev-${esc((deviceOf(step)||'x').toLowerCase())}">${esc(step.device)}</span><span class="chip">${esc(step.trials)}</span>${res?.status==='done'?'<span class="chip longevity">Enregistré</span>':res?.status==='skipped'?'<span class="chip">Non réalisé · '+esc(skipReasonLabel(res.reason))+'</span>':''}</div>
  <div class="sim" id="sim" aria-label="Simulation 3D du geste : ${esc(step.title)}">${simLoading}</div>
  ${step.script?`<div class="say">${esc(step.script)}</div>`:''}
  <div class="tabs" role="tablist"><button role="tab" data-tab="setup" aria-selected="true">Installation</button>${step.vald?'<button role="tab" data-tab="vald" aria-selected="false">Réglages '+esc(step.vald.app)+'</button>':''}<button role="tab" data-tab="ins" aria-selected="false">Consigne complète</button></div>
  <div class="tabpanel" data-panel="setup"><p>${esc(step.setup)}</p></div>
  ${step.vald?`<div class="tabpanel vald" data-panel="vald" hidden><span class="logo">${esc(step.vald.app==='HumanTrak'?'HT':step.vald.app==='DynaMo'?'DY':'FD')}</span><div><b>${esc(step.vald.app)} · ${esc(step.vald.test)}</b><span>${esc(step.vald.settings||'')}</span>${step.vald.tip?`<span style="display:block;margin-top:4px">${esc(step.vald.tip)}</span>`:''}</div></div>`:''}
  <div class="tabpanel" data-panel="ins" hidden><p>${esc(step.instruction)}</p></div>
 </section>
 <aside class="panel"><div class="scroll" id="entry"></div><div class="keys" id="keys"></div>
  <div class="actions"><button class="btn ghost" id="skip">Non réalisé</button><button class="btn" id="save">${res?.status==='done'?'Enregistrer la correction':'Enregistrer'}</button></div></aside></div>`;
 bindTop();
 if(S.figure){S.figure.stop();S.figure=null;}
 requestAnimationFrame(()=>{const b=$('.topprog i');if(b)b.style.width=b.dataset.to+'%';});
 mountSim($('#sim'),step.anim||'stand',{step,values:simValues(step,e),fallback:step.anim||'stand'});
 $$('[data-tab]').forEach(b=>b.onclick=()=>{$$('[data-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));$$('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==b.dataset.tab);});
 const goStep=j=>{S.navDir=j>=idx?1:-1;go('#/c/'+c.room.id+'/t/'+steps[j].id);};
 $$('[data-step]').forEach(b=>b.onclick=()=>goStep(steps.findIndex(s=>s.id===b.dataset.step)));
 $('#toSum').onclick=()=>go('#/c/'+c.room.id+'/synthese');
 $('#prevStep').onclick=()=>idx>0&&goStep(idx-1);
 $('#nextStep').onclick=()=>idx<steps.length-1&&goStep(idx+1);
 swipe($('.stage .title-line'),dir=>{const j=idx+dir;if(j>=0&&j<steps.length)goStep(j);});
 entryPanel(step,e);
 $('#skip').onclick=()=>skipDialog(step);
 $('#save').onclick=()=>saveStep(step);
}
function swipe(el,cb){let x0=null,y0=null;el.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});
 el.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
  if(Math.abs(dx)>90&&Math.abs(dx)>2*Math.abs(dy))cb(dx<0?1:-1);},{passive:true});}

function clearPosturePhotos(sessionId){
 for(const [key,url] of posturePhotoUrls.entries()){
  if(!sessionId||key.startsWith(sessionId+':')){URL.revokeObjectURL(url);posturePhotoUrls.delete(key);}
 }
}
function posturePhotoMarkup(){
 const allowed=C().room.progress?.consent?.choices?.photo===true;
 if(!allowed)return '<div class="photo-capture-note">Consentement photo non recueilli : aucune image ne sera capturée. Les trois vues resteront indiquées comme non réalisées.</div>';
 return '<div class="photo-capture-note">Les images sont affichées temporairement sur cet iPad. Elles ne sont pas téléversées et seront effacées à la validation ou à la fermeture de la page.</div>'+
  '<div class="posture-photo-grid">'+POSTURE_PHOTO_VIEWS.map(v=>{
   const url=posturePhotoUrls.get(C().room.id+':'+v.id)||'';
   return '<label class="posture-photo-card"><strong>'+esc(v.label)+'</strong><input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" data-posture-photo="'+v.id+'"><img data-posture-preview="'+v.id+'" alt="Aperçu temporaire · '+esc(v.label)+'" '+(url?'src="'+esc(url)+'"':'hidden')+'><small data-posture-photo-state="'+v.id+'">'+(url?'Image chargée temporairement':'Aucune image sélectionnée')+'</small></label>';
  }).join('')+'</div>';
}
function bindPosturePhotoInputs(step,e,box){
 if(!step.posturePhoto)return;
 box.querySelectorAll('[data-posture-photo]').forEach(input=>input.onchange=()=>{
  const file=input.files?.[0];if(!file)return;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024*1024){
   toast('Format accepté : JPEG, PNG ou WebP · 8 Mo maximum.');input.value='';return;
  }
  const view=input.dataset.posturePhoto,key=C().room.id+':'+view,old=posturePhotoUrls.get(key);
  if(old)URL.revokeObjectURL(old);
  const url=URL.createObjectURL(file);posturePhotoUrls.set(key,url);
  e.choices['pp_'+view+'_status']='captured';
  const img=box.querySelector('[data-posture-preview="'+view+'"]');if(img){img.src=url;img.hidden=false;}
  const state=box.querySelector('[data-posture-photo-state="'+view+'"]');if(state)state.textContent='Photo disponible dans cette séance uniquement';
  box.querySelectorAll('[data-ch="pp_'+view+'_status"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v==='captured')));
  saveDraft();
 });
}
window.addEventListener('pagehide',()=>clearPosturePhotos());

// Champs remplis par le chrono, dans l'ordre (marche 4 m : deux passages habituels puis le passage rapide).
const chronoKeys=step=>step.chrono||['gait_4m_s_1','gait_4m_s_2'];
function entryPanel(step,e){
 const box=$('#entry');clearTimers();
 const fields=step.fields||[];
 if(!e.focus||!fields.some(f=>f.key===e.focus))e.focus=fields.find(f=>!e.fields[f.key])?.key||fields[0]?.key||null;
 const syncMarkup=S.vald.configured&&step.kind==='fields'?`<div class="sync">${ICON.sync.replace('<svg','<svg width="18" height="18"')}<span id="syncMsg">Résultats VALD de ce test</span><button class="btn quiet small" id="syncBtn">Récupérer</button></div>`:'';
 const unitMarkup=step.dynamo?`<div class="unit-toggle">Écran DynaMo en <button data-unit="N" aria-pressed="${dynUnit==='N'}">N</button><button data-unit="kg" aria-pressed="${dynUnit==='kg'}">kg</button></div>`:'';
 const skinTool=step.id==='visia_skin'?'<div id="skin-intelligence-mount"></div>':'';
 let tool='';
 if(step.posturePhoto)tool=posturePhotoMarkup();
 if(step.walkway||step.chrono)tool=`<div class="chrono"><div class="t num" id="chT">0,00<small> s</small></div><div class="row2"><button class="btn go" id="chGo">Départ</button><button class="btn quiet go" id="chStop" disabled>Arrivée</button></div><div style="color:var(--muted);font-size:13px;text-align:center">${chronoKeys(step).length>1?'Remplit '+chronoKeys(step).map(k=>esc(fields.find(f=>f.key===k)?.label||k).toLowerCase()).join(', puis '):'Remplit la durée'}</div></div>`;
 if(step.holdTimer)tool=`<div class="chrono"><div class="t num" id="hT">0,0<small> / 30 s</small></div><div class="meter"><i id="hM" style="width:0"></i></div><div class="row2"><button class="btn go" id="hGo">Départ · pied levé</button><button class="btn quiet go" id="hStop" disabled>Pied posé</button></div><div style="color:var(--muted);font-size:13px;text-align:center" id="hInfo">Meilleur de 2 essais retenu</div></div>`;
 if(step.kind==='count')tool=`<div class="chrono"><div class="t num" id="cT">30<small> s</small></div><button class="btn tap" id="cTap" disabled>+1 lever</button><div class="row2"><button class="btn quiet" id="cGo">Chrono 30 s</button><button class="btn quiet" id="cReset">Remettre à 0</button></div><div style="color:var(--muted);font-size:13px;text-align:center">Avec HumanTrak : saisis le nombre affiché. Sinon, chrono et +1 à chaque lever complet.</div></div>`;
 const valTile=(key,label,unit,opt,vald)=>{const v=key==='__count'?e.value:e.fields[key];const on=e.focus===key;
  return `<button class="val ${on?'on':''} ${opt?'opt':''}" data-f="${key}"><span class="lbl">${esc(label)}${vald?` <em>· VALD : ${esc(vald)}</em>`:''}</span><span class="v ${v?'':'ph'}">${v?esc(v):'—'}${on?'<span class="caret"></span>':''}</span><span class="u">${esc(unit)}</span></button>`;};
 const tiles=step.kind==='count'?valTile('__count',step.label||'Nombre','levers',false,''):
  fields.map(f=>valTile(f.key,f.label,step.dynamo&&f.unit==='N'?dynUnit:f.unit,f.optional,f.vald)).join('');
 const choices=(step.choices||[]).map(ch=>`<div class="choice"><h6>${esc(ch.label)}</h6><div class="seg">${ch.options.map(([k,l])=>`<button data-ch="${ch.key}" data-v="${esc(k)}" aria-pressed="${e.choices[ch.key]===k}">${esc(l)}</button>`).join('')}</div></div>`).join('');
 const neg=fields.some(f=>f.key===e.focus&&f.min<0);
 box.innerHTML=`${skinTool}${syncMarkup}${unitMarkup}${tool}${tiles}<div id="symBox"></div>${choices}<div id="warnBox"></div>
  <div class="note"><input id="note" placeholder="Note pour ce test (facultatif)" value="${esc(e.note||'')}" maxlength="300"></div>`;
 bindPosturePhotoInputs(step,e,box);
 if(step.id==='visia_skin')mountSkinIntelligence($('#skin-intelligence-mount',box),{
  sessionId:C().room.id,
  consentAt:e.skinConsentAt||null,
  existingSummary:e.skinSummary||'',
  onConsent:at=>{e.skinConsentAt=at;saveDraft();},
  onSummary:summary=>{
   e.skinSummary=summary;
   const marker='[KOMO_SKIN_V1 '+summary+']';
   const base=(e.note||'').replace(/\\s*\\[KOMO_SKIN_V1[^\\]]*\\]/,'').trim();
   const prefix=base?base+' · ':'';
   e.note=(prefix.slice(0,Math.max(0,299-marker.length))+marker).slice(0,300);
   const noteInput=$('#note',box);if(noteInput)noteInput.value=e.note;
   saveDraft();
  }
 });
 const keys=$('#keys');keys.hidden=!!step.posturePhoto;
 keys.innerHTML=`<div class="keypad" role="group" aria-label="Pavé numérique">${['7','8','9','⌫','4','5','6','NEXT','1','2','3',neg?'±':'·','0',step.kind==='count'?'·':','].map(k=>
   k==='NEXT'?'<button class="k-next" data-k="next">Suivant</button>':k==='·'?'<span></span>':`<button data-k="${k}">${k}</button>`).join('')}</div>`;
 const refresh=()=>{saveDraft();entryPanelUpdate(step,e);};
 $$('[data-f]',box).forEach(b=>b.onclick=()=>{e.focus=b.dataset.f;entryPanel(step,e);});
 $$('[data-ch]',box).forEach(b=>b.onclick=()=>{e.choices[b.dataset.ch]=b.dataset.v;$$(`[data-ch="${b.dataset.ch}"]`,box).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));refresh();});
 $$('[data-unit]',box).forEach(b=>b.onclick=()=>{const u=b.dataset.unit;if(u===dynUnit)return;
  for(const f of fields){const v=parseNum(e.fields[f.key]);if(f.unit==='N'&&finite(v))e.fields[f.key]=String(u==='kg'?fromNewton(v,'kg'):toNewton(v,'kg')).replace('.',',');}
  dynUnit=u;localStorage.setItem(DYN_KEY,u);entryPanel(step,e);});
 $('#note',box).oninput=ev=>{e.note=ev.target.value;saveDraft();};
 const key=k=>{
  const fk=e.focus;if(!fk)return;
  if(k==='next'){const order=step.kind==='count'?['__count']:fields.map(f=>f.key);const j=order.indexOf(fk);e.focus=order[(j+1)%order.length];entryPanel(step,e);return;}
  let cur=fk==='__count'?e.value:(e.fields[fk]||'');
  const f=fields.find(x=>x.key===fk),dec=fk==='__count'?0:(f?.decimals??1);
  if(k==='⌫')cur=cur.slice(0,-1);
  else if(k==='±')cur=cur.startsWith('-')?cur.slice(1):'-'+cur;
  else if(k===','){if(dec>0&&!cur.includes(','))cur=(cur===''||cur==='-'?cur+'0':cur)+',';}
  else{const part=cur.split(',');if(part.length===2&&part[1].length>=dec)return;if(cur.replace('-','').replace(',','').length>=6)return;cur=(cur==='0'?'':cur==='-0'?'-':cur)+k;}
  if(fk==='__count')e.value=cur;else e.fields[fk]=cur;
  const tile=$(`[data-f="${fk}"] .v`,box);if(tile){tile.classList.toggle('ph',!cur);tile.innerHTML=(cur?esc(cur):'—')+'<span class="caret"></span>';tile.classList.remove('bump');void tile.offsetWidth;tile.classList.add('bump');}
  e.origin=null;refresh();
 };
 $$('[data-k]',keys).forEach(b=>b.addEventListener('click',()=>key(b.dataset.k)));
 document.onkeydown=ev=>{if(!$('#entry')||ev.target.tagName==='INPUT')return;
  if(/^[0-9]$/.test(ev.key))key(ev.key);else if(ev.key===','||ev.key==='.')key(',');else if(ev.key==='Backspace')key('⌫');else if(ev.key==='Enter')$('#save')?.click();else if(ev.key==='Tab'){ev.preventDefault();key('next');}};
 // Outils de chronométrage
 if(step.walkway||step.chrono){let t0=0,iv=null;const ks=chronoKeys(step);
  $('#chGo').onclick=()=>{t0=performance.now();$('#chGo').disabled=true;$('#chStop').disabled=false;iv=setInterval(()=>{$('#chT').innerHTML=frn((performance.now()-t0)/1000,2)+'<small> s</small>';},40);S.timers.add(iv);};
  $('#chStop').onclick=()=>{clearInterval(iv);const s=(performance.now()-t0)/1000;$('#chGo').disabled=false;$('#chStop').disabled=true;
   const k=ks.find(x=>!e.fields[x])||ks[ks.length-1];e.fields[k]=frn(s,2).replace('−','-');e.focus=k;entryPanel(step,e);refresh();};}
 if(step.holdTimer){let t0=0,iv=null,att=e.attempts||0;const vf=step.value_field;
  const stop=(sec)=>{clearInterval(iv);$('#hGo').disabled=false;$('#hStop').disabled=true;att++;e.attempts=att;
   const best=Math.max(sec,parseNum(e.fields[vf])||0);e.fields[vf]=frn(Math.min(30,best),1);e.focus=vf;
   $('#hInfo').textContent='Essai '+att+' : '+frn(sec,1)+' s · retenu : '+frn(Math.min(30,best),1)+' s';
   const v=$(`[data-f="${vf}"] .v`);if(v)v.innerHTML=esc(e.fields[vf])+'<span class="caret"></span>';refresh();};
  $('#hGo').onclick=()=>{t0=performance.now();$('#hGo').disabled=true;$('#hStop').disabled=false;
   iv=setInterval(()=>{const s=(performance.now()-t0)/1000;$('#hT').innerHTML=frn(Math.min(30,s),1)+'<small> / 30 s</small>';$('#hM').style.width=Math.min(100,s/30*100)+'%';
    if(S.sim?.stepId===step.id)S.sim.update({...simValues(step,e),[vf]:Math.min(30,s)});if(s>=30)stop(30);},50);S.timers.add(iv);};
  $('#hStop').onclick=()=>stop((performance.now()-t0)/1000);}
 if(step.kind==='count'){let iv=null,left=30,n=parseNum(e.value)||0;
  $('#cGo').onclick=()=>{left=30;n=0;e.value='0';$('#cTap').disabled=false;$('#cGo').disabled=true;const t0=performance.now();
   iv=setInterval(()=>{left=Math.max(0,30-(performance.now()-t0)/1000);$('#cT').innerHTML=Math.ceil(left)+'<small> s</small>';
    if(left<=0){clearInterval(iv);$('#cTap').disabled=true;$('#cGo').disabled=false;navigator.vibrate?.(200);toast('30 s : '+n+' levers.');}},100);S.timers.add(iv);};
  $('#cTap').onclick=()=>{n++;e.value=String(n);const v=$('[data-f="__count"] .v');if(v)v.innerHTML=n+'<span class="caret"></span>';refresh();};
  $('#cReset').onclick=()=>{clearInterval(iv);n=0;e.value='';$('#cT').innerHTML='30<small> s</small>';$('#cTap').disabled=true;$('#cGo').disabled=false;entryPanel(step,e);};}
 if($('#syncBtn'))$('#syncBtn').onclick=()=>valdSync(step,e);
 entryPanelUpdate(step,e);
}
function simValues(step,e){const v={...numericFields(step,e),...e.choices};if(step.kind==='count'){const n=parseNum(e.value);if(finite(n))v.__count=n;}return v;}
function entryPanelUpdate(step,e){
 const nums=numericFields(step,e);
 if(S.sim?.container&&S.sim.stepId===step.id)S.sim.update(simValues(step,e));
 const symBox=$('#symBox');
 if(symBox){
  if(step.pair){const [lk,rk]=step.pair;const l=nums[lk],r=nums[rk];const s=symmetry(l,r);
   const max=Math.max(l||0,r||0)||1;const unit=(step.fields.find(f=>f.key===lk)||{}).unit||'';
   symBox.innerHTML=`<div class="sym ${s?'has':''}"><div class="head"><span class="lg">Gauche</span><b>${s?frn(s.lsi_pct,0)+' %'+(s.weaker_side==='balanced'?' · équilibré':' · côté faible : '+(s.weaker_side==='left'?'gauche':'droite')):'Symétrie'}</b><span class="rg">Droite</span></div>
    <div class="bars"><div class="bar l ${s?.weaker_side==='left'?'weak':''}"><i style="width:${finite(l)?Math.round(100*l/max):0}%"></i></div><div class="bar r ${s?.weaker_side==='right'?'weak':''}"><i style="width:${finite(r)?Math.round(100*r/max):0}%"></i></div></div>
    <div class="lr"><span>${finite(l)?frn(l,unit==='°'?0:0)+' '+esc(unit):''}</span><span>${finite(r)?frn(r,0)+' '+esc(unit):''}</span></div></div>`;
  }else symBox.innerHTML='';
 }
 const wb=$('#warnBox');
 if(wb){const w=step.kind==='fields'?plausibilityWarnings(step.id,{...nums,...e.choices}):[];
  wb.innerHTML=(e.origin==='vald_api'?'<div class="ok">Valeurs reçues de VALD : vérifie-les puis enregistre.</div>':'')+w.map(x=>`<div class="warn">${esc(x)}</div>`).join('');}
}
async function valdSync(step,e){
 const c=C(),msg=$('#syncMsg');const code=codeOf(c.patient);
 if(!code){msg.textContent='Dossier sans code : synchronisation impossible.';return;}
 msg.textContent='Recherche dans VALD…';
 try{
  const day=new Date(c.room.created_at).toLocaleDateString('en-CA',{timeZone:'Europe/Paris'});
  if(!c.vald||Date.now()-c.vald.at>60000)c.vald={at:Date.now(),data:await invoke('vald-sync',{action:'fetch',organization_id:S.org.id,patient_code:code,date:day})};
  const d=c.vald.data;
  if(d.configured===false){msg.textContent='Synchronisation VALD non configurée.';return;}
  if(d.profile_found===false){msg.textContent='Aucun profil VALD au code '+code+'.';return;}
  const p=d.proposals?.[step.id];
  if(!p){msg.textContent='Rien pour ce test aujourd’hui dans VALD ('+(d.tests?.length||0)+' tests trouvés).';return;}
  for(const [k,v] of Object.entries(p.fields||{})){const f=(step.fields||[]).find(x=>x.key===k);if(!f)continue;
   e.fields[k]=String(step.dynamo&&f.unit==='N'&&dynUnit==='kg'?fromNewton(v,'kg'):v).replace('.',',');}
  if(finite(p.value))e.value=String(p.value);
  e.origin='vald_api';saveDraft();entryPanel(step,e);
  $('#syncMsg').textContent=p.source+(p.partial?' · complète les valeurs manquantes':'');
 }catch(err){msg.textContent='VALD : '+err.message;}
}
async function saveStep(step){
 const c=C(),e=c.draft[step.id];const btn=$('#save');
 if(step.posturePhoto){
  const consent=c.room.progress?.consent?.choices?.photo===true;
  for(const v of POSTURE_PHOTO_VIEWS){
   if(e.choices[v.status]==='captured'&&(!consent||!posturePhotoUrls.has(c.room.id+':'+v.id))){toast('Reprends la photo « '+v.label+' » : le fichier temporaire n’est plus disponible ou le consentement manque.');return;}
  }
 }
 let entry;
 if(step.kind==='count'){const v=parseNum(e.value);if(!Number.isInteger(v)||v<0||v>step.max){toast('Saisis le nombre de levers (nombre entier).');return;}entry={value:v};}
 else{
  const raw={...numericFields(step,e),...e.choices};
  const chk=validateInstrumented(step.id,raw);
  if(!chk.ok){const key=chk.error.replace(/^(missing|invalid|precision)_/,'');const f=(step.fields||[]).find(x=>x.key===key);const ch=(step.choices||[]).find(x=>x.key===key);
   toast(f?(chk.error.startsWith('missing')?'À saisir : ':'Hors limites ('+frn(f.min,0)+' à '+frn(f.max,0)+' '+f.unit+') : ')+f.label:ch?'À choisir : '+ch.label:'Saisie incomplète.');
   if(f){e.focus=f.key;entryPanel(step,e);}return;}
  entry={fields:chk.fields};
 }
 entry.note=(e.note||'').slice(0,300);if(e.origin==='vald_api')entry.origin='vald_api';
 btn.disabled=true;
 try{
  const r=await api('operator_results_bulk',{session_id:c.room.id,entries:{[step.id]:entry},entry_mode:'studio',safety_confirmed:true,transcribed_by:'practitioner'});
  updateRoom(r.session);if(step.posturePhoto)clearPosturePhotos(c.room.id);if(step.id==='visia_skin')clearSkinIntelligence(c.room.id);delete c.draft[step.id];saveDraft();
  const next=nextPending(step.id),ns=next?stepById(next):null;
  flashSaved(ns?'Suivant : '+(ns.short||ns.title):'Tous les tests sont faits');
  await new Promise(res=>setTimeout(res,760));
  if(ns&&ns.block!==step.block)await stationIntro(ns);
  S.navDir=1;go(next?'#/c/'+c.room.id+'/t/'+next:'#/c/'+c.room.id+'/synthese');
 }catch(err){toast(err.message,4500);btn.disabled=false;}
}
function skipDialog(step){
 const d=document.createElement('div');d.className='dialog';
 d.innerHTML=`<div class="box" role="dialog" aria-modal="true"><h3>Test non réalisé</h3><p style="margin:0;color:var(--muted)">${esc(step.title)} : choisis le motif.</p>
  <div class="opts">${SKIP_REASONS.filter(([k])=>k!=='not_in_track').map(([k,l])=>`<button data-r="${k}">${esc(l)}</button>`).join('')}</div>
  <button class="btn ghost small" data-r="">Annuler</button></div>`;
 d.addEventListener('click',async ev=>{const b=ev.target.closest('[data-r]');if(!b&&ev.target!==d)return;d.remove();if(!b||!b.dataset.r)return;
  try{const r=await api('operator_results_bulk',{session_id:C().room.id,entries:{[step.id]:{skip_reason:b.dataset.r,note:C().draft[step.id]?.note||''}},entry_mode:'studio',safety_confirmed:true});
   updateRoom(r.session);if(step.posturePhoto)clearPosturePhotos(C().room.id);if(step.id==='visia_skin')clearSkinIntelligence(C().room.id);delete C().draft[step.id];saveDraft();const n=nextPending(step.id);go(n?'#/c/'+C().room.id+'/t/'+n:'#/c/'+C().room.id+'/synthese');}
  catch(e){toast(e.message);}});
 document.body.append(d);
}

// ── Synthèse ──
const ZL={priority:'Priorité',consolidate:'À consolider',solid:'Solide',follow:'Suivi',missing:'Non mesuré'};
const ZC={priority:'var(--priority)',consolidate:'var(--consolidate)',solid:'var(--solid)',follow:'var(--follow)',missing:'var(--faint)'};
function gaugeSVG(g,zone){
 const R=34,cx=42,cy=42,len=Math.PI*R*1.5,start=135;
 if(!g)return `<svg class="gauge" viewBox="0 0 84 84" aria-hidden="true"><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(236,226,204,.1)" stroke-width="7" stroke-dasharray="${len} 999" transform="rotate(${start} ${cx} ${cy})" stroke-linecap="round"/></svg>`;
 const t=Math.max(0,Math.min(1,(g.value-g.min)/(g.max-g.min)));
 return `<svg class="gauge" viewBox="0 0 84 84" aria-hidden="true"><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(236,226,204,.1)" stroke-width="7" stroke-dasharray="${len} 999" transform="rotate(${start} ${cx} ${cy})" stroke-linecap="round"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${ZC[zone]||'var(--accent)'}" stroke-width="7" stroke-dasharray="0 999" data-to="${len*t}" transform="rotate(${start} ${cx} ${cy})" stroke-linecap="round" style="transition:stroke-dasharray 1.1s cubic-bezier(.2,.8,.2,1)"/></svg>`;
}
function bodyMapSVG(sym){
 // Vue de face : la gauche du patient est à droite de l'image. Chaque zone prend la couleur de sa symétrie la moins bonne.
 const rank={priority:3,consolidate:2,solid:1};const zone={};
 for(const s of sym){if(s.weaker==='balanced')continue;const k=s.region+'_'+s.weaker;if(!zone[k]||rank[s.zone]>rank[zone[k]])zone[k]=s.zone;}
 const col=(region,side)=>zone[region+'_'+side]?ZC[zone[region+'_'+side]]:'rgba(236,226,204,.14)';
 const op=(region,side)=>zone[region+'_'+side]==='solid'?.45:.95;
 const seg=(x,y,w,h,region,side)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w,h)/2}" fill="${col(region,side)}" opacity="${op(region,side)}"/>`;
 return `<svg viewBox="0 0 160 330" role="img" aria-label="Carte des symétries gauche-droite">
  <circle cx="80" cy="26" r="17" fill="rgba(236,226,204,.14)"/><rect x="56" y="48" width="48" height="92" rx="16" fill="rgba(236,226,204,.14)"/>
  ${seg(34,52,16,62,'arm','right')}${seg(110,52,16,62,'arm','left')}${seg(30,116,18,34,'hand','right')}${seg(112,116,18,34,'hand','left')}
  ${seg(56,134,22,26,'hip','right')}${seg(82,134,22,26,'hip','left')}
  ${seg(56,160,22,30,'thigh_front','right')}${seg(82,160,22,30,'thigh_front','left')}${seg(56,190,22,30,'thigh_back','right')}${seg(82,190,22,30,'thigh_back','left')}
  ${seg(57,222,20,20,'knee','right')}${seg(83,222,20,20,'knee','left')}${seg(58,244,18,50,'leg','right')}${seg(84,244,18,50,'leg','left')}
  ${seg(56,296,22,18,'ankle','right')}${seg(82,296,22,18,'ankle','left')}
  <text x="22" y="326" fill="var(--muted)" font-size="11">Droite</text><text x="112" y="326" fill="var(--muted)" font-size="11">Gauche</text></svg>`;
}
function computeAll(room,patient,history){
 const results=resultsOf(room),answers=room.progress?.questionnaire?.answers||{},track=trackOf(room);
 const profile=profileFrom(patient||{},new Date(room.created_at));
 const plan=track!=='performance'?buildLongevityPlan(results,profile):null;
 const perf=['performance','complete'].includes(track)?assessPerformance(results,profile):null;
 const q=questionnaireScores(answers),intake=scoreIntake(answers);
 const sym=symmetries(results);
 const traj=history?buildTrajectory(history.filter(x=>new Date(x.created_at)<=new Date(room.created_at)||x.id===room.id),{sex:profile.sex,max:4}):null;
 return {results,answers,track,profile,plan,perf,q,intake,sym,traj};
}
async function ensureHistory(){
 const c=C();if(c.history)return c.history;
 try{const h=await api('operator_patient_history',{patient_id:c.room.patient_id});c.history=h.sessions||[];}catch{c.history=[];}
 if(!c.history.some(x=>x.id===c.room.id)&&c.room.status==='completed')c.history.push({...c.room,completed_at:c.room.completed_at||c.room.updated_at});
 return c.history;
}
function qTiles(q,intake,track){
 const t=[];
 if(intake?.complete)t.push(['Indice KŌMØ déclaré',frn(intake.profileIndex,0),'sur 100 · exploratoire','']);
 if(q.sarcf)t.push(['SARC-F',q.sarcf.score+' / 10',q.sarcf.label,q.sarcf.risk?'z-consolidate':'z-solid']);
 if(q.fesi)t.push(['Short FES-I',q.fesi.score+' / 28',q.fesi.label,q.fesi.level==='high'?'z-priority':q.fesi.level==='moderate'?'z-consolidate':'z-solid']);
 if(q.frail)t.push(['FRAIL',q.frail.score+' / 5',q.frail.label,q.frail.level==='frail'?'z-priority':q.frail.level==='prefrail'?'z-consolidate':'z-solid']);
 if(q.evs)t.push(['Activité',q.evs.minutes+' min',q.evs.label,q.evs.meets?'z-solid':'z-consolidate']);
 if(q.hooper)t.push(['Hooper',q.hooper.score+' / 28',q.hooper.label,q.hooper.score>18?'z-consolidate':'z-solid']);
 if(q.odi?.score!==null&&q.odi?.score!==undefined)t.push(['ODI',q.odi.score+' %',q.odi.level,'']);
 for(const [k,l] of [['back','Douleur lombaire'],['leg','Douleur jambe'],['general','Douleur générale']])if(q.eva[k]!==null)t.push([l,q.eva[k]+' / 10','EVA, 7 derniers jours',q.eva[k]>=6?'z-consolidate':'']);
 return t;
}
async function summaryView(){
 const c=C();await ensureHistory();
 const A=computeAll(c.room,c.patient,c.history);
 const pr=progressOf(c.room);const released=!!c.room.progress?.patient_release?.released_at;
 const caps=[...(A.plan?.capacities||[]),...(A.perf?.blocks||[]).filter(b=>b.zone!=='missing')];
 const key=cap=>{const m=cap.measures?.find(x=>x.value!==null&&x.value!==undefined);return m?`${esc(m.value)}<small${String(m.unit||'').startsWith('°')?' style="margin-left:0"':''}>${esc(m.unit||'')}</small>`:'—';};
 const tiles=qTiles(A.q,A.intake,A.track);
 const pending=trackSteps().filter(s=>!A.results[s.id]);
 app.innerHTML=topBar({back:'#/c/'+c.room.id,title:'Préparation'})+`<main class="sum"><div class="sum-head"><div><h1>${esc(nameOf(c.patient))}</h1>
  <p>${esc(dateFr(c.room.created_at))} · parcours ${esc(TRACKS[A.track].label.toLowerCase())} · ${pr.done} tests sur ${pr.total}</p></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap">${pending.length?`<button class="btn ghost small" data-go="#/c/${c.room.id}/t/${pending[0].id}">Reprendre les tests (${pending.length})</button>`:''}
   <button class="btn quiet small" data-go="#/c/${c.room.id}/rapport">Rapport complet</button><button class="btn small" id="release" ${c.room.status==='completed'?'':'disabled'}>${released?'Envoyé au patient':'Valider et envoyer'}</button></div></div>
  <p class="headline">${esc(A.plan?.headline||A.perf?.headline||'')}</p>
  <div class="caps">${caps.map((cap,i)=>`<div class="cap" style="--i:${i}">${gaugeSVG(cap.gauge,cap.zone)}<b>${esc(cap.name)}</b><span class="k">${key(cap)}</span><span class="z z-${cap.zone}">${esc(ZL[cap.zone])}</span></div>`).join('')}</div>
  <div class="two"><section class="card ${A.sym.length?'sym-card':''}"><h3>Symétrie gauche-droite</h3>${A.sym.length?`<div class="body-map">${webglOK()&&!S.simFailed?`<div class="sim map-sim" id="simMap">${simLoading}</div>`:bodyMapSVG(A.sym)}<div class="symlist">${A.sym.map(s=>`<div class="symrow"><span>${esc(s.label)}</span>
   <span class="mini"><i style="width:${s.angle?Math.max(6,100-s.gap*6):Math.max(6,s.lsi)}%;background:${ZC[s.zone]}"></i></span><b>${s.angle?frn(s.gap,0)+'°':frn(s.lsi,0)+' %'}</b></div>`).join('')}</div></div>`:'<div class="empty">Aucune paire gauche-droite mesurée.</div>'}</section>
   <section class="card"><h3>${A.plan?'Priorités à 6 semaines':'Axes de travail'}</h3><div class="prio">${(A.plan?.priorities||[]).map(p=>`<div><b>${esc(p.name)}</b><span>${esc(p.objective)}</span></div>`).join('')}
    ${(A.perf?.recos||[]).map(p=>`<div><b>${esc(p.title)}</b><span>${esc(p.target)}</span></div>`).join('')}${!(A.plan?.priorities?.length||A.perf?.recos?.length)?'<div><b>Entretien</b><span>Capacités mesurées solides : programme d’entretien.</span></div>':''}</div></section></div>
  ${tiles.length?`<section class="card" style="margin-top:22px"><h3>Questionnaires</h3><div class="qgrid">${tiles.map(([l,v,s,z])=>`<div class="qtile"><span>${esc(l)}</span><b>${esc(v)}</b><em class="${z}">${esc(s)}</em></div>`).join('')}</div></section>`:''}
  ${A.traj&&A.traj.points.length>1?`<section class="card" style="margin-top:22px"><h3>Évolution</h3><table class="traj"><tr><th>Mesure</th>${A.traj.points.map(p=>`<th>${esc(p.label)}</th>`).join('')}<th>Écart</th></tr>
   ${A.traj.rows.slice(0,12).map(r=>`<tr><td>${esc(r.label)}</td>${r.display.map(v=>`<td class="n">${esc(v)}</td>`).join('')}<td class="n ${r.verdict==='favorable'?'z-solid':r.verdict==='defavorable'?'z-priority':''}">${esc(r.deltaDisplay)}</td></tr>`).join('')}</table>
   ${A.traj.warnings.map(w=>`<p class="warn" style="margin-top:10px">${esc(w)}</p>`).join('')}</section>`:''}
  <div id="sendBox"></div></main>`;
 bindTop();
 requestAnimationFrame(()=>setTimeout(()=>$$('circle[data-to]').forEach(el=>el.setAttribute('stroke-dasharray',el.dataset.to+' 999')),60));
 countUp($$('.cap .k'));
 if($('#simMap'))mountSim($('#simMap'),'map',{map:A.sym});
 $('#release').onclick=()=>sendToPatient();
}
// Les chiffres des capacités montent jusqu'à leur valeur (virgule décimale conservée).
function countUp(els){
 if(reducedMotion())return;
 for(const el of els){const node=el.firstChild;if(!node||node.nodeType!==3)continue;const txt=node.textContent;const m=/^(−?)(\d+)(?:,(\d+))?$/.exec(txt.trim());if(!m)continue;
  const target=Number(m[2]+'.'+(m[3]||'0')),dec=(m[3]||'').length,t0=performance.now(),D=900;
  const step=now=>{const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);node.textContent=m[1]+(target*e).toFixed(dec).replace('.',',');if(k<1)requestAnimationFrame(step);};
  requestAnimationFrame(step);}
}
async function sendToPatient(){
 const c=C(),box=$('#sendBox');
 try{
  if(!c.room.progress?.patient_release?.released_at){const r=await api('operator_patient_release',{session_id:c.room.id,release:true});updateRoom(r.session);}
  const l=await api('operator_patient_link',{session_id:c.room.id});updateRoom(l.session);
  const p=c.patient,mail=p?.email&&c.room.progress?.consent?.choices?.email;
  const body=encodeURIComponent('Bonjour '+(p?.first_name||'')+',\n\nVotre bilan KŌMØ Motion est prêt. Vous le retrouvez sur ce lien personnel (valable 60 jours) :\n'+l.url+'\n\nÀ très bientôt,\nKŌMØ');
  box.innerHTML=`<section class="card" style="margin-top:22px"><h3>Envoyé au patient</h3><div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap"><div class="qr"><canvas id="qrc"></canvas></div>
   <div style="flex:1;min-width:240px"><p style="color:var(--muted);margin:0 0 12px">Résultats visibles sur la page « Mon bilan » du patient. Le lien ne contient ni nom ni résultat.</p>
   <div style="display:flex;gap:10px;flex-wrap:wrap">${mail?`<a class="btn small" href="mailto:${esc(p.email)}?subject=${encodeURIComponent('Votre bilan KŌMØ')}&body=${body}">Préparer l’e-mail</a>`:''}<button class="btn quiet small" id="copy">Copier le lien</button></div>
   ${p?.email&&!mail?'<p class="warn" style="margin-top:10px">Le patient n’a pas accepté l’envoi par e-mail : remets-lui le QR code.</p>':''}</div></div></section>`;
  $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(l.url);toast('Lien copié.');}catch{toast(l.url,8000);}};
  const btn=$('#release');if(btn)btn.textContent='Envoyé au patient';
  const m=await import('https://esm.sh/qrcode@1.5.4');const draw=m.default?.toCanvas||m.toCanvas;await draw($('#qrc'),l.url,{margin:1,width:360,color:{dark:'#1B2924',light:'#ffffff'}});
 }catch(e){toast(e.message,5000);}
}

// ── Rapport ──
async function reportView(){
 const c=C();await ensureHistory();
 const A=computeAll(c.room,c.patient,c.history);
 document.body.classList.add('report-mode');
 app.innerHTML=renderReport({...A,room:c.room,patient:c.patient,org:S.org,steps:trackSteps(),name:nameOf(c.patient),code:codeOf(c.patient),age:ageOf(c.patient,new Date(c.room.created_at)),
  operator:S.user?.email||'',tracks:TRACKS,stations:STATIONS,protocol:PROTOCOL,qTiles:qTiles(A.q,A.intake,A.track)});
 $('#rpBack')?.addEventListener('click',()=>{document.body.classList.remove('report-mode');go('#/c/'+c.room.id+'/synthese');});
 $('#rpPrint')?.addEventListener('click',()=>window.print());
}

// ── Routeur ──
async function render(){
 clearTimers();document.onkeydown=null;$('.menu')?.remove();const t=$('.toast');if(t&&!render.keepToast)t.hidden=true;render.keepToast=false;
 if(S.figure&&!/\/t\//.test(location.hash)){S.figure.stop();S.figure=null;}
 if(S.sim&&!/\/t\/|\/synthese$|^#?\/?$/.test(location.hash))S.sim.detach();
 if(!/\/rapport$/.test(location.hash))document.body.classList.remove('report-mode');
 const h=location.hash.replace(/^#/,'')||'/';
 const m=h.match(/^\/c\/([0-9a-f-]{36})(?:\/(t)\/([a-z0-9_]+)|\/(synthese|rapport|patient|consent))?$/);
 try{
  if(h==='/'||h==='')return homeView();
  if(h==='/nouveau')return registerView();
  const pm=h.match(/^\/p\/([0-9a-f-]{36})$/);if(pm)return patientView(pm[1]);
  if(m){
   const c=await loadConsult(m[1]);if(!c){toast('Consultation introuvable.');go('#/');return;}
   if(m[2]==='t')return testsView(m[3]);
   if(m[4]==='synthese')return summaryView();
   if(m[4]==='rapport')return reportView();
   if(m[4]==='patient')return questionnaireView();
   if(m[4]==='consent')return consentView();
   return prepView();
  }
  go('#/');
 }catch(e){app.innerHTML=topBar()+`<main class="home"><div class="empty" style="margin-top:40px">${esc(e.message||'Erreur')}</div></main>`;bindTop();}
}
async function boot(){
 const {data:{session}}=await sb.auth.getSession();
 if(!session)return loginView();
 if(!await loadIdentity())return loginView();
 if(!['professional','admin'].includes(S.role))return loginView('Ce compte n’est pas un compte praticien.');
 if(!S.org)return loginView('Aucun lieu de consultation actif pour ce compte.');
 await loadPatients();
 checkVald();
 render();
}
window.addEventListener('hashchange',()=>{if(S.user)render();});
window.addEventListener('beforeunload',e=>{if(qSaving===null)return;});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S.user&&/^#\/$|^$/.test(location.hash)){S.sessionsAt=0;render();}});
boot();
