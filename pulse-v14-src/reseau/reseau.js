// KŌMØ Pulse · réseau de centres (07/12/2026).
// Trois espaces sur une même page, selon le compte :
//  · Centre (opérateur certifié) : contrôle de la valise du jour, bilans terminés, transmission au référent,
//    visio avec le référent depuis l'iPad du centre ;
//  · Revue (référent KŌMØ) : file des bilans transmis, dossier complet, visio, décision ; certification des opérateurs ;
//  · Réseau (propriétaire du réseau) : indicateurs agrégés par centre, sans donnée patient.
// Le bilan lui-même se fait dans la consultation iPad (../consultation/), parcours « Longévité locomotrice ».
// Toutes les données passent par les fonctions network_* (supabase/migrations/20261207120000_network_delegated_bilan.sql).
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.57.4';
import {TRACKS,STATIONS,stepById,optionLabel} from '../motion-protocol.mjs?v=20261203-consultation-3d';
import {questionnaireScores,scoreIntake} from '../motion-engine/intake-model.mjs?v=20261203-consultation-3d';
import {VALISE_CHECKLIST,valiseInventory,REMOTE_REVIEW_ATTESTATION,reviewSummary,submissionSummary,
 CERTIFICATION_LABELS,certificationState,REVIEW_STATUS,REVIEW_DECISIONS,ageAt,stepTitle} from './network-model.mjs?v=20261203-consultation-3d';
import {createVisio} from './visio.mjs?v=20261203-consultation-3d';

const SUPABASE_URL='https://uqlolefsiktbznnymriy.supabase.co';
const SUPABASE_KEY='sb_publishable_3sUsinfJ_nMFI44OXozkKQ_jmGG8w7n';
const sb=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});

const app=document.getElementById('app');
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const frn=(x,d=1)=>finite(x)?(Math.round(x*10**d)/10**d).toFixed(d).replace('.',',').replace('-','−'):'—';
const TZ='Europe/Paris';
const fmtDate=d=>d?new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:TZ}).format(new Date(d)):'—';
const fmtDay=d=>d?new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:TZ}).format(new Date(d)):'—';
const fmtTime=d=>d?new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:TZ}).format(new Date(d)):'—';
const ago=d=>{if(!d)return '';const m=Math.round((Date.now()-new Date(d).getTime())/60000);
 return m<1?'à l’instant':m<60?'il y a '+m+' min':m<1440?'il y a '+Math.round(m/60)+' h':'il y a '+Math.round(m/1440)+' j';};
const plural=(n,one,many)=>n+' '+(n>1?many:one);

const ERRORS={
 not_authenticated:'Session expirée : reconnectez-vous.',
 kit_not_found:'Valise introuvable ou désactivée.',
 not_center_member:'Ce compte n’est pas membre de ce centre.',
 center_not_in_network:'Ce centre n’est pas rattaché à un réseau.',
 unknown_item:'Contrôle de la valise : élément inconnu, rechargez la page.',
 invalid_items:'Contrôle de la valise invalide.',
 session_not_found:'Bilan introuvable.',
 operator_owner_required:'Seul l’opérateur qui a réalisé le bilan peut le transmettre.',
 session_not_completed:'Le bilan n’est pas terminé.',
 track_not_network_standard:'Ce bilan n’a pas suivi le parcours standard du réseau.',
 protocol_version_mismatch:'Ce bilan a été réalisé avec une autre version du protocole.',
 safety_not_confirmed:'Les questions de sécurité n’ont pas été confirmées avant les tests.',
 consent_attestation_required:'Cochez l’attestation d’information du patient.',
 invalid_summary:'Résumé du bilan invalide.',
 operator_not_enrolled:'Vous n’êtes pas encore inscrit au programme de certification : demandez-le au référent KŌMØ.',
 operator_suspended:'Votre certification est suspendue : contactez le référent KŌMØ.',
 certification_outdated:'Nouvelle version du protocole : une recertification est nécessaire.',
 certification_expired:'Votre certification a expiré : contactez le référent KŌMØ.',
 kit_check_missing:'Aucun contrôle de valise conforme ce jour-là avant la fin du bilan : le contrôle se fait avant le premier bilan de la journée.',
 already_submitted:'Ce bilan a déjà été transmis.',
 retest_not_done:'Refaites d’abord les étapes demandées par le référent dans la consultation.',
 review_not_found:'Dossier introuvable ou non autorisé.',
 review_already_decided:'Ce dossier a déjà reçu une décision.',
 invalid_decision:'Décision invalide.',
 note_too_long:'Note trop longue : 2 000 caractères au plus.',
 referral_reason_required:'Indiquez le motif de l’orientation (10 caractères au moins).',
 retest_steps_required:'Cochez au moins une étape à refaire.',
 invalid_retest_step:'Étape à refaire invalide.',
 network_not_found:'Réseau introuvable ou non autorisé.',
 invalid_status:'Statut invalide.',
 not_a_network_center_member:'Cette personne n’est membre d’aucun centre du réseau.',
 supervised_bilans_missing:'Pas encore assez de bilans supervisés validés pour certifier.',
 review_closed:'Dossier clos : orienté vers un médecin.',
 visio_not_live:'La visio n’est pas ouverte.',
 visio_signal_limit:'Trop de messages de connexion : raccrochez puis relancez la visio.'
};
async function rpc(fn,args={}){
 const {data,error}=await sb.rpc(fn,args);
 if(error){
  const code=(error.message||'').trim();
  throw Object.assign(new Error(ERRORS[code]||'Le service ne répond pas, réessayez ('+code.slice(0,60)+').'),{code});
 }
 return data;
}

let toastTimer=null;
function toast(msg,bad=false){
 $('.toast')?.remove();clearTimeout(toastTimer);
 const t=document.createElement('div');t.className='toast'+(bad?' bad':'');t.setAttribute('role','status');t.textContent=msg;
 document.body.append(t);toastTimer=setTimeout(()=>t.remove(),bad?6000:3600);
}

const S={user:null,ctx:null,seq:0,polls:[],centerId:store.get('komo_reseau_center'),sessions:null,attest:{},
 kitOpen:null,kitDraft:{},queue:null,visio:null,decision:{},liveSeen:new Set()};

const centers=()=>S.ctx?.centers||[];
const refNets=()=>(S.ctx?.networks||[]).filter(n=>n.roles.includes('referent'));
const boardNets=()=>(S.ctx?.networks||[]).filter(n=>n.roles.includes('owner')||n.roles.includes('referent'));
const currentCenter=()=>centers().find(c=>c.id===S.centerId)||centers()[0]||null;
const networkOf=id=>(S.ctx?.networks||[]).find(n=>n.id===id)||null;
const defaultRoute=()=>centers().length?'/centre':refNets().length?'/revue':boardNets().length?'/reseau':'/aucun';

// ── Rafraîchissements périodiques : arrêtés à chaque changement de vue, en pause si l'onglet est caché ──
function poll(ms,fn){
 const seq=S.seq;let busy=false;
 const id=setInterval(async()=>{
  if(seq!==S.seq||document.hidden||busy)return;
  busy=true;try{await fn()}catch(e){console.warn('[reseau] poll',e)}finally{busy=false}
 },ms);
 S.polls.push(id);
}
function stopPolls(){for(const id of S.polls)clearInterval(id);S.polls=[];}

// ── Barre du haut ──
function topBar(active){
 const tabs=[['/centre','Centre',centers().length],['/revue','Revue',refNets().length],
  ['/operateurs','Opérateurs',refNets().length],['/reseau','Réseau',boardNets().length]].filter(t=>t[2]);
 return `<header class="top"><div class="mark">KŌMØ<small>PULSE · RÉSEAU</small></div>
  <nav class="tabs" aria-label="Espaces">${tabs.map(([h,l])=>`<a href="#${h}"${active===h?' aria-current="page"':''}>${esc(l)}</a>`).join('')}</nav>
  <div class="grow"></div><button class="who" id="whoBtn" aria-label="Compte">${esc((S.user?.email||'K')[0].toUpperCase())}</button></header>`;
}
function bindTop(){
 const w=$('#whoBtn');if(!w)return;
 w.onclick=()=>{let m=$('.menu');if(m){m.remove();return;}
  m=document.createElement('div');m.className='menu';
  m.innerHTML=`<div class="cap">${esc(S.user?.email||'')}</div><a href="../consultation/">Ouvrir la consultation</a>
   <button data-act="reload">Actualiser</button><button data-act="out">Se déconnecter</button>`;
  m.addEventListener('click',async e=>{const a=e.target.closest('[data-act]')?.dataset.act;
   if(a==='out'){await leaveVisio();await sb.auth.signOut();location.hash='';location.reload();}
   if(a==='reload'){m.remove();await loadContext();render();}});
  document.body.append(m);};
}

// ── Connexion ──
function loginView(msg=''){
 stopPolls();
 app.innerHTML=`<main class="login"><div class="mark">KŌMØ<small>PULSE · RÉSEAU</small></div><h1>Connexion</h1>
 <p>Centres partenaires et référent KŌMØ : le compte PULSE qui vous a été remis.</p>
 <div class="field"><label for="em">E-mail</label><input id="em" type="email" autocomplete="username" inputmode="email"></div>
 <div class="field"><label for="pw">Mot de passe</label><input id="pw" type="password" autocomplete="current-password"></div>
 <button class="btn wide" id="lg">Se connecter</button><div class="err" id="lgErr">${esc(msg)}</div></main>`;
 const go=async()=>{const b=$('#lg');b.disabled=true;
  const {error}=await sb.auth.signInWithPassword({email:$('#em').value.trim(),password:$('#pw').value});
  b.disabled=false;if(error){$('#lgErr').textContent='E-mail ou mot de passe incorrect.';return;}boot();};
 $('#lg').onclick=go;$('#pw').onkeydown=e=>{if(e.key==='Enter')go();};
}

async function loadContext(){S.ctx=await rpc('network_my_context');return S.ctx;}

async function boot(){
 const {data:{session}}=await sb.auth.getSession();
 if(!session)return loginView();
 S.user=session.user;
 try{await loadContext();}
 catch(e){if(e.code==='not_authenticated')return loginView('Session expirée : reconnectez-vous.');
  app.innerHTML=`<main class="login"><div class="mark">KŌMØ<small>PULSE · RÉSEAU</small></div><p class="err">${esc(e.message)}</p>
   <button class="btn" onclick="location.reload()">Réessayer</button></main>`;return;}
 render();
}

async function leaveVisio(route=null){
 const v=S.visio;if(!v||v.route===route)return;
 S.visio=null;
 await v.ctl.stop(true);
 if(v.side==='referent'){try{await rpc('network_visio_end',{p_review:v.reviewId})}catch{}}
}

async function render(){
 const h=location.hash.replace(/^#/,'')||'/';
 S.seq++;stopPolls();$('.menu')?.remove();
 await leaveVisio(h);
 if(!S.ctx)return;
 const rv=h.match(/^\/revue\/([0-9a-f-]{36})$/);
 if(rv&&refNets().length)return dossierView(rv[1]);
 const vz=h.match(/^\/visio\/([0-9a-f-]{36})$/);
 if(vz&&centers().length)return centerVisioView(vz[1]);
 if(h==='/centre'&&centers().length)return centreView();
 if(h==='/revue'&&refNets().length)return queueView();
 if(h==='/operateurs'&&refNets().length)return operatorsView();
 if(h==='/reseau'&&boardNets().length)return dashboardView();
 const d=defaultRoute();
 if(d!=='/aucun'&&h!==d){location.replace('#'+d);return;}
 app.innerHTML=topBar('')+`<main class="page"><div class="head"><div><h1>Aucun réseau</h1>
  <p>Ce compte n’est rattaché à aucun réseau de centres KŌMØ. Le référent KŌMØ ou le propriétaire du réseau vous y ajoute.</p></div></div></main>`;
 bindTop();
}

// ══════════════════════════════════════════ Centre ══════════════════════════════════════════

function networkParams(c){
 return {track:c.standard_track,protocol_version:c.protocol_version,supervised_bilans_required:c.supervised_bilans_required};
}
function certFor(c){return (S.ctx.certifications||[]).find(x=>x.network_id===c.network_id)||null;}

function certCard(cs,cert,c){
 const head=`<div class="kicker">Votre certification</div><h2>${esc(CERTIFICATION_LABELS[cs.status])}</h2>`;
 if(cs.status==='training'){
  const done=cs.required-cs.remaining;
  return head+`<p>Bilans supervisés validés : <b class="num">${done} / ${cs.required}</b></p>
   <div class="meter" aria-hidden="true"><i style="width:${Math.round(100*done/Math.max(1,cs.required))}%"></i></div>
   <p>Chaque bilan est revu en détail par le référent. Après ${plural(cs.required,'bilan validé','bilans validés')}, il peut vous certifier.</p>`;
 }
 if(cs.status==='certified')return head+`<p>Protocole ${esc(cert.protocol_version)} · valable jusqu’au ${esc(fmtDay(cert.expires_at))}.</p>
  <p>Vos bilans sont transmis au référent pour une revue à distance.</p>`;
 const why={none:'Le référent KŌMØ vous inscrit au programme : vos premiers bilans sont alors supervisés, puis il vous certifie.',
  suspended:'Vous ne pouvez plus transmettre de bilan. Contactez le référent KŌMØ.',
  expired:'La certification dure '+esc(String(c?.certification_months||12))+' mois. Le référent peut la renouveler.',
  outdated:'Le protocole du réseau a changé : le référent doit vous recertifier sur la nouvelle version.'}[cs.status]||'';
 return head+`<p>${why}</p>`;
}

function drawKits(c){
 const box=$('#kitCard');if(!box)return;
 const kits=c.kits||[];
 const open=kits.find(k=>k.id===S.kitOpen);
 if(open){
  const d=S.kitDraft[open.id]||(S.kitDraft[open.id]={items:{},notes:''});
  box.innerHTML=`<div class="kicker">Contrôle de la valise</div><h2>${esc(open.display_name||open.kit_code)}</h2>
   <p>Cochez chaque point vérifié. Un seul point manquant rend le contrôle non conforme.</p>
   <div class="checklist">${VALISE_CHECKLIST.map(it=>`<label class="check"><input type="checkbox" data-item="${it.key}"${d.items[it.key]?' checked':''}>
    <div><b>${it.station?`<span class="st">${esc(it.station)}</span>`:''}${esc(it.label)}</b><span>${esc(it.detail)}</span></div></label>`).join('')}</div>
   <div class="field"><label for="kitNotes">Remarque (facultatif)</label><textarea id="kitNotes" maxlength="500">${esc(d.notes)}</textarea></div>
   <div class="actions"><button class="btn quiet small" id="kitCancel">Annuler</button><button class="btn small" id="kitSave">Enregistrer le contrôle</button></div>`;
  $$('[data-item]',box).forEach(i=>i.onchange=()=>{d.items[i.dataset.item]=i.checked;});
  $('#kitNotes').oninput=e=>{d.notes=e.target.value;};
  $('#kitCancel').onclick=()=>{S.kitOpen=null;drawKits(c);};
  $('#kitSave').onclick=async e=>{
   e.target.disabled=true;
   const items=Object.fromEntries(VALISE_CHECKLIST.map(it=>[it.key,!!d.items[it.key]]));
   try{
    const r=await rpc('network_kit_check_save',{p_kit:open.id,p_items:items,p_notes:d.notes||''});
    S.kitOpen=null;delete S.kitDraft[open.id];
    await loadContext();
    toast(r.passed?'Valise conforme : bonne journée de bilans.':'Contrôle non conforme enregistré : corrigez puis refaites-le.',!r.passed);
    drawKits(currentCenter());
   }catch(err){e.target.disabled=false;toast(err.message,true);}
  };
  return;
 }
 box.innerHTML=`<div class="kicker">Valise du jour</div><h2>${kits.length>1?plural(kits.length,'valise','valises'):'Valise'}</h2>
  ${kits.length?kits.map(k=>`<div class="kit"><b>${esc(k.display_name||k.kit_code)}</b>${k.today?
   (k.today.passed?`<span class="chip ok">Conforme · ${esc(fmtTime(k.today.at))}</span>`:`<span class="chip bad">Non conforme · ${esc(fmtTime(k.today.at))}</span>`):
   '<span class="chip warn">À contrôler</span>'}<button class="btn quiet small" data-kit="${esc(k.id)}">${k.today?.passed?'Refaire':'Contrôler'}</button></div>`).join(''):
   '<p>Aucune valise déclarée pour ce centre. Elle est enregistrée dans PULSE par le référent ou l’administrateur du centre.</p>'}
  <p>${c.kit_check_required?'Avant le premier bilan de la journée. Sans contrôle conforme, les bilans du jour ne peuvent pas être transmis.':'Contrôle recommandé avant le premier bilan de la journée.'}</p>`;
 $$('[data-kit]',box).forEach(b=>b.onclick=()=>{S.kitOpen=b.dataset.kit;drawKits(c);});
}

function newBilanCard(c){
 const inv=valiseInventory(c.standard_track),t=TRACKS[c.standard_track]||{};
 return `<div class="kicker">Nouveau bilan</div><h2>${esc(t.label||c.standard_track)}</h2>
  <p>${esc(t.duration||'')} · ${esc(t.lead||'')}</p>
  <details class="inv"><summary>Contenu de la valise et stations</summary>
   <ul>${inv.devices.map(d=>`<li>${d.count>1?d.count+' × ':''}${esc(d.label)}</li>`).join('')}</ul>
   <ul>${inv.stations.map(s=>`<li><b>${esc(s.id)}</b> · ${esc(s.label)} : ${s.steps.length} ${s.steps.length>1?'étapes':'étape'}</li>`).join('')}</ul></details>
  <div class="actions"><a class="btn small" href="../consultation/#/nouveau">Ouvrir la consultation</a></div>
  <p class="hint">Dans la consultation, choisissez le parcours « ${esc(t.label||'')} ».</p>`;
}

async function loadSessions(c){S.sessions=await rpc('network_center_sessions',{p_center:c.id});return S.sessions;}

function certBlockMessage(cs){
 return {none:ERRORS.operator_not_enrolled,suspended:ERRORS.operator_suspended,expired:ERRORS.certification_expired,
  outdated:ERRORS.certification_outdated}[cs.status]||'';
}
function statusChip(r){
 const cls={submitted:'gold',in_review:'gold',validated:'ok',retest_requested:'warn',referred:'bad'}[r.status]||'';
 return `<span class="chip ${cls}">${esc(REVIEW_STATUS[r.status]||r.status)}</span>`;
}
function retestDone(x,r){
 const at=new Date(r.decided_at||0).getTime();
 return (r.retest_steps||[]).filter(id=>new Date(x.progress?.results?.[id]?.recorded_at||0).getTime()>at);
}

function sessionItem(x,c,cs){
 const r=x.review,net=networkParams(c);
 const live=r&&r.visio_status==='live'&&r.status!=='referred';
 const chips=[];
 if(x.track!==c.standard_track)chips.push('<span class="chip bad">Hors parcours du réseau</span>');
 chips.push(r?statusChip(r):x.mine?'<span class="chip warn">À transmettre</span>':'<span class="chip">Non transmis</span>');
 if(r?.mode==='supervised')chips.push('<span class="chip info">Supervisé</span>');
 if(r?.cycle>1)chips.push(`<span class="chip">Reprise ${r.cycle-1}</span>`);
 if(live)chips.push('<span class="chip live">Visio en cours</span>');
 if(x.data_classification==='synthetic')chips.push('<span class="chip">Fictif</span>');
 let body='';
 if(live)body+=`<div class="row-actions"><p>Le référent vous attend en visio avec le patient.</p>
  <a class="btn small" href="#/visio/${esc(r.id)}">Rejoindre la visio</a></div>`;
 if(x.mine&&x.progress&&(!r||r.status==='retest_requested')){
  const sum=reviewSummary(x.progress,net);
  const blocks=sum.flags.filter(f=>f.level==='block'),others=sum.flags.filter(f=>f.level!=='block');
  let ready=sum.ready&&cs.canSubmit;
  if(r?.status==='retest_requested'){
   const done=retestDone(x,r),todo=(r.retest_steps||[]).filter(id=>!done.includes(id));
   if(todo.length)ready=false;
   body+=`<div><p><b>Reprise demandée par le référent</b>${r.decision_note?' : « '+esc(r.decision_note)+' »':''}</p></div>
    <div class="steps-redo">${(r.retest_steps||[]).map(id=>`<a href="../consultation/#/c/${esc(x.session_id)}/t/${esc(id)}">${done.includes(id)?'✓ ':''}${esc(stepTitle(id))}</a>`).join('')}</div>
    <p class="hint">${todo.length?'Refaites '+(todo.length>1?'ces étapes':'cette étape')+' dans la consultation (même dossier, dans les 7 jours suivant le bilan), après le contrôle de la valise du jour, puis retransmettez.':'Étapes refaites : vous pouvez retransmettre.'}</p>`;
  }
  body+=`<p class="num">${sum.counts.done} / ${sum.counts.expected} étapes réalisées${sum.counts.skipped?' · '+plural(sum.counts.skipped,'non réalisée','non réalisées'):''}${sum.vald_confirmed?' · '+plural(sum.vald_confirmed,'confirmée','confirmées')+' par VALD':''}</p>`;
  if(blocks.length)body+=`<ul class="flags">${blocks.map(f=>`<li class="block">${esc(f.message)}</li>`).join('')}</ul>`;
  if(others.length)body+=`<details class="inv"><summary>Le référent verra ${plural(others.length,'point','points')} à vérifier</summary>
   <ul class="flags" style="margin-top:8px">${others.map(f=>`<li class="${f.level}">${esc(f.message)}</li>`).join('')}</ul></details>`;
  if(!cs.canSubmit)body+=`<p class="err">${esc(certBlockMessage(cs))}</p>`;
  else if(sum.ready){
   body+=`<label class="attest"><input type="checkbox" data-attest="${esc(x.session_id)}"${S.attest[x.session_id]?' checked':''}><span>${esc(REMOTE_REVIEW_ATTESTATION)}</span></label>
    <div class="row-actions"><button class="btn small" data-submit="${esc(x.session_id)}"${ready&&S.attest[x.session_id]?'':' disabled'}>${r?'Retransmettre au référent':'Transmettre au référent'}</button>
    ${cs.mode==='supervised'?'<span class="hint">Bilan supervisé : le référent le revoit en détail.</span>':''}</div>`;
  }
 }else if(r?.status==='validated'){
  body+=`<p>Validé ${esc(ago(r.decided_at))}${r.decision_note?' · « '+esc(r.decision_note)+' »':''}. Le rapport peut être remis au patient depuis la consultation.</p>
   ${x.mine?`<div class="row-actions"><a class="btn quiet small" href="../consultation/#/c/${esc(x.session_id)}/synthese">Ouvrir la synthèse</a></div>`:''}`;
 }else if(r?.status==='referred'){
  body+=`<p class="err">Orienté vers un médecin : ${esc(r.decision_note||'motif transmis au centre')}.</p>
   <p class="hint">Le rapport n’est pas remis au patient. Le centre organise la consultation médicale.</p>`;
 }else if(r&&!live){
  body+=`<p>Transmis ${esc(ago(r.submitted_at))}. Gardez cette page ouverte : le référent peut vous appeler en visio.</p>`;
 }else if(!x.mine&&!r){
  body+='<p class="hint">Bilan réalisé par un autre opérateur du centre : lui seul peut le transmettre.</p>';
 }
 return `<article class="item${live||r?.status==='retest_requested'?' attention':''}" data-session="${esc(x.session_id)}">
  <div class="item-head"><div><b>${esc(x.patient_label)}</b><div class="sub">${esc(x.display_code||'')} · terminé ${esc(fmtDate(x.completed_at))}</div></div>
  <div class="chips">${chips.join('')}</div></div>${body}</article>`;
}

function drawSessions(c,cs){
 const box=$('#slist');if(!box)return;
 const list=S.sessions||[];
 $('#scount').textContent=list.length?plural(list.length,'bilan','bilans')+' · 30 derniers jours':'';
 box.innerHTML=list.length?list.map(x=>sessionItem(x,c,cs)).join(''):
  '<div class="empty">Aucun bilan terminé ces 30 derniers jours. Les bilans du parcours standard apparaissent ici dès la fin de la consultation.</div>';
 $$('[data-attest]',box).forEach(i=>i.onchange=()=>{S.attest[i.dataset.attest]=i.checked;drawSessions(c,cs);});
 $$('[data-submit]',box).forEach(b=>b.onclick=async()=>{
  const x=list.find(s=>s.session_id===b.dataset.submit);if(!x)return;
  b.disabled=true;
  try{
   const sum=reviewSummary(x.progress,networkParams(c));
   const r=await rpc('network_review_submit',{p_session:x.session_id,p_summary:submissionSummary(sum),p_consent_attested:S.attest[x.session_id]===true});
   delete S.attest[x.session_id];
   toast(r.mode==='supervised'?'Bilan transmis : le référent le revoit en détail.':'Bilan transmis au référent.');
   await loadSessions(c);drawSessions(c,cs);
  }catch(e){b.disabled=false;toast(e.message,true);}
 });
}

async function centreView(){
 const c=currentCenter();S.centerId=c.id;store.set('komo_reseau_center',c.id);
 const seq=S.seq;
 const cs=certificationState(certFor(c),networkParams(c));
 const pick=centers().length>1?`<div class="tabs" role="group" aria-label="Centre">${centers().map(x=>
  `<a href="#/centre" data-center="${esc(x.id)}"${x.id===c.id?' aria-current="page"':''}>${esc(x.name)}</a>`).join('')}</div>`:'';
 app.innerHTML=topBar('/centre')+`<main class="page">
  <div class="head"><div><div class="kicker">${esc(c.network_name)}</div><h1>${esc(c.name)}</h1>
   <p>${c.city?esc(c.city)+' · ':''}Parcours « ${esc(TRACKS[c.standard_track]?.label||c.standard_track)} » · protocole ${esc(c.protocol_version)}${c.clinical_data_status==='production_enabled'?'':' · centre en test : dossiers fictifs uniquement'}</p></div>${pick}</div>
  <div class="grid3"><section class="card" id="certCard">${certCard(cs,certFor(c),c)}</section><section class="card" id="kitCard"></section>
   <section class="card">${newBilanCard(c)}</section></div>
  <div class="section-title"><h2>Bilans terminés</h2><span id="scount"></span></div>
  <div class="list" id="slist"><div class="empty">Chargement…</div></div></main>`;
 bindTop();
 $$('[data-center]').forEach(a=>a.onclick=e=>{e.preventDefault();S.centerId=a.dataset.center;S.sessions=null;render();});
 drawKits(c);
 try{await loadSessions(c);}catch(e){if(seq===S.seq)$('#slist').innerHTML=`<div class="empty">${esc(e.message)}</div>`;return;}
 if(seq!==S.seq)return;
 drawSessions(c,cs);
 const announce=()=>{for(const x of S.sessions||[]){const r=x.review;
  if(r?.visio_status==='live'&&!S.liveSeen.has(r.id)){S.liveSeen.add(r.id);toast('Le référent vous appelle en visio : '+x.patient_label.replace(/\.$/,'')+'.');}}};
 announce();
 poll(6000,async()=>{
  const before=JSON.stringify(S.sessions);
  await loadSessions(c);
  if(seq!==S.seq||JSON.stringify(S.sessions)===before)return;
  announce();drawSessions(c,cs);
 });
}

// ── Visio côté centre (iPad face au patient) ──
const VISIO_TEXT={idle:['','Prêt'],starting:['','Ouverture de la caméra…'],waiting:['gold','Connexion…'],calling:['gold','Connexion…'],
 connected:['ok','En visio'],reconnecting:['warn','Reconnexion…'],failed:['bad','Connexion impossible'],ended:['','Visio terminée']};
function visioControls(ctl,root=document){
 const mic=$('#vmic',root),cam=$('#vcam',root),flip=$('#vflip',root);
 if(mic)mic.onclick=()=>{const on=ctl.toggle('audio');if(on!==null)mic.textContent=on?'Couper le micro':'Rétablir le micro';};
 if(cam)cam.onclick=()=>{const on=ctl.toggle('video');if(on!==null)cam.textContent=on?'Couper la caméra':'Rétablir la caméra';};
 if(flip)flip.onclick=async()=>{try{const f=await ctl.flip();flip.textContent=f==='user'?'Caméra arrière':'Caméra avant';}
  catch{toast('Impossible de changer de caméra sur cet appareil.',true);}};
}
function centerVisioView(reviewId){
 const x=(S.sessions||[]).find(s=>s.review?.id===reviewId);
 app.innerHTML=topBar('/centre')+`<main class="visio-page">
  <div class="head"><div><div class="kicker">Visio avec le référent KŌMØ</div><h1>${esc(x?.patient_label||'Revue à distance')}</h1>
   <p>Chiffrée entre les deux appareils, sans enregistrement.</p></div>
   <a class="btn ghost small" href="#/centre">Retour aux bilans</a></div>
  <div class="stage"><video class="remote" id="rv" autoplay playsinline></video><video class="local" id="lv" autoplay playsinline muted hidden></video>
   <div class="status"><span class="chip" id="vst">Prêt</span></div>
   <div class="idle" id="vidle"><p>Placez l’iPad face au patient, visage et épaules visibles, sans contre-jour.</p>
    <button class="btn" id="vjoin">Rejoindre la visio</button><p class="err" id="verr"></p></div></div>
  <div class="visio-bar" id="vbar" hidden><button class="btn quiet small" id="vmic">Couper le micro</button><button class="btn quiet small" id="vcam">Couper la caméra</button>
   <button class="btn quiet small" id="vflip">Caméra arrière</button><button class="btn danger small" id="vleave">Quitter la visio</button></div>
  <p class="hint">Caméra arrière : le référent voit le patient réaliser un mouvement. Revenez ensuite à la caméra avant.</p></main>`;
 bindTop();
 const route='/visio/'+reviewId;
 $('#vjoin').onclick=async()=>{
  $('#vjoin').disabled=true;$('#verr').textContent='';
  await leaveVisio();
  const ctl=createVisio({sb,reviewId,side:'center',localVideo:$('#lv'),remoteVideo:$('#rv'),onState:(st,detail)=>{
   if(S.visio?.ctl!==ctl&&st!=='failed'&&st!=='ended')return;
   const [cls,label]=VISIO_TEXT[st]||['',st];
   const chip=$('#vst');if(chip){chip.className='chip '+cls;chip.textContent=st==='waiting'?'Connexion au référent…':label;}
   if(st==='connected')$('#vidle')?.setAttribute('hidden','');
   if(st==='failed'||st==='ended'||(st==='waiting'&&detail)){
    $('#vidle')?.removeAttribute('hidden');
    const b=$('#vjoin');if(b){b.disabled=false;b.textContent=st==='ended'?'Réessayer':'Rejoindre la visio';}
    if($('#verr'))$('#verr').textContent=detail||'';
    if(st==='failed'||st==='ended'){$('#vbar')?.setAttribute('hidden','');if(S.visio?.ctl===ctl)S.visio=null;}
   }
  }});
  S.visio={ctl,route,side:'center',reviewId};
  try{await ctl.start();$('#vbar')?.removeAttribute('hidden');$('#lv')?.removeAttribute('hidden');visioControls(ctl);}
  catch(e){if(S.visio?.ctl===ctl)S.visio=null;$('#vjoin').disabled=false;}
 };
 $('#vleave').onclick=async()=>{await leaveVisio();location.hash='#/centre';};
}

// ══════════════════════════════════════════ Référent ══════════════════════════════════════════

async function queueView(){
 const seq=S.seq;
 app.innerHTML=topBar('/revue')+`<main class="page"><div class="head"><div><div class="kicker">Référent KŌMØ</div><h1>Bilans à revoir</h1>
  <p id="qsub">Chargement…</p></div></div><div class="list" id="qlist"></div></main>`;
 bindTop();
 const draw=()=>{
  const q=S.queue||[],open=q.filter(r=>['submitted','in_review'].includes(r.status));
  $('#qsub').textContent=(open.length?plural(open.length,'bilan en attente','bilans en attente'):'Aucun bilan en attente')+' · décisions des 7 derniers jours en dessous';
  $('#qlist').innerHTML=q.length?q.map(r=>`<a class="item${['submitted','in_review'].includes(r.status)?' attention':''}" href="#/revue/${esc(r.id)}">
   <div class="item-head"><div><b>${esc(r.center)}${r.city?' · '+esc(r.city):''}</b>
    <div class="sub">Bilan ${esc(r.display_code||'')} · ${esc(r.operator||'opérateur')} · transmis ${esc(ago(r.submitted_at))}</div></div>
    <div class="chips">${statusChip(r)}${r.mode==='supervised'?'<span class="chip info">Supervisé</span>':''}${r.cycle>1?`<span class="chip">Reprise ${r.cycle-1}</span>`:''}
     ${r.counts?`<span class="chip num">${r.counts.done??'?'} / ${r.counts.expected??'?'}</span>`:''}${r.warnings?`<span class="chip warn">${plural(r.warnings,'point','points')} à vérifier</span>`:''}
     ${r.visio_status==='live'?'<span class="chip live">Visio ouverte</span>':''}</div></div></a>`).join(''):
   '<div class="empty">Aucun bilan transmis pour l’instant.</div>';
 };
 try{S.queue=await rpc('network_review_queue');}catch(e){$('#qsub').textContent=e.message;return;}
 if(seq!==S.seq)return;
 draw();
 poll(10000,async()=>{const before=JSON.stringify(S.queue);S.queue=await rpc('network_review_queue');
  if(seq===S.seq&&JSON.stringify(S.queue)!==before)draw();});
}

const SEX={female:'Femme',male:'Homme',intersex:'Intersexe',unknown:'Non précisé'};
const SOURCE={vald_api_confirmed:['ok','VALD confirmé'],operator_manual_entry:['','Saisie opérateur'],photo_measurement:['info','Mesure sur photo'],
 operator_manual_observation:['','Observation opérateur']};
function stepValues(step,s){
 const spec=stepById(step.id)||{};
 const f=s.fields||{},d=s.derived||{},rows=[];
 for(const field of spec.fields||[])if(finite(f[field.key]))
  rows.push([field.label,frn(f[field.key],field.decimals??1)+(field.unit==='°'?'°':' '+(field.unit||''))]);
 for(const c of spec.choices||[])if(f[c.key])rows.push([c.label,optionLabel(c.options,f[c.key])||String(f[c.key])]);
 if(finite(d.gait_speed_ms))rows.push(['Vitesse de marche',frn(d.gait_speed_ms,2)+' m/s']);
 if(s.symmetry)rows.push(['Symétrie',frn(s.symmetry.lsi_pct,0)+' %'+(s.symmetry.weaker_side==='balanced'?' · équilibrée':' · plus faible : '+(s.symmetry.weaker_side==='left'?'gauche':'droit'))]);
 return rows;
}
function stepBlock(st,flags){
 const mine=flags.filter(f=>f.step===st.id&&f.code!=='step_missing');
 if(st.status==='missing')return `<div class="step missing"><div class="step-head"><b>${esc(st.title)}</b><div class="chips"><span class="chip bad">Non saisi</span></div></div></div>`;
 if(st.status==='skipped')return `<div class="step${mine.some(f=>f.level==='warn')?' flagged':''}"><div class="step-head"><b>${esc(st.title)}</b>
  <div class="chips"><span class="chip ${mine.some(f=>f.level==='warn')?'warn':'info'}">Non réalisé · ${esc(st.reason_label)}</span></div></div>
  ${st.note?`<div class="note">Note : ${esc(st.note)}</div>`:''}</div>`;
 const [scls,slabel]=SOURCE[st.source]||['',st.source?'Source : '+st.source:'Source non précisée'];
 const rows=stepValues(st,st);
 return `<div class="step${mine.some(f=>f.level==='warn')?' flagged':''}"><div class="step-head"><b>${esc(st.title)}</b>
  <div class="chips"><span class="chip ${scls}">${esc(slabel)}</span>${mine.some(f=>f.code==='asymmetry')?'<span class="chip info">Écart G/D</span>':''}</div></div>
  ${rows.length?`<div class="vals">${rows.map(([k,v])=>`<div><span>${esc(k)}</span><em>${esc(v)}</em></div>`).join('')}</div>`:''}
  ${st.warnings.map(w=>`<div class="warn">${esc(w)}</div>`).join('')}
  ${st.note?`<div class="note">Note : ${esc(st.note)}</div>`:''}</div>`;
}
function questionnaireTiles(answers){
 if(!answers||!Object.keys(answers).length)return '<p class="hint">Questionnaire non rempli.</p>';
 const q=questionnaireScores(answers),intake=scoreIntake(answers),t=[];
 if(intake?.complete)t.push(['Indice KŌMØ déclaré',frn(intake.profileIndex,0),'sur 100 · exploratoire']);
 if(q.sarcf)t.push(['SARC-F',q.sarcf.score+' / 10',q.sarcf.label]);
 if(q.fesi)t.push(['Short FES-I',q.fesi.score+' / 28',q.fesi.label]);
 if(q.frail)t.push(['FRAIL',q.frail.score+' / 5',q.frail.label]);
 if(q.evs)t.push(['Activité',q.evs.minutes+' min',q.evs.label]);
 if(q.odi?.score!==null&&q.odi?.score!==undefined)t.push(['ODI',q.odi.score+' %',q.odi.level]);
 for(const [k,l] of [['back','Douleur lombaire'],['leg','Douleur jambe'],['general','Douleur générale']])
  if(q.eva[k]!==null)t.push([l,q.eva[k]+' / 10','EVA, 7 derniers jours']);
 return t.length?`<div class="tiles">${t.map(([a,b,c])=>`<div class="tile"><span>${esc(a)}</span><b>${esc(b)}</b><small>${esc(c||'')}</small></div>`).join('')}</div>`:
  '<p class="hint">Questionnaire incomplet : aucun score calculable.</p>';
}

function decisionCard(d,sum){
 const r=d.review;
 if(!['submitted','in_review'].includes(r.status)){
  return `<div class="kicker">Décision</div><h3>${esc(REVIEW_STATUS[r.status]||r.status)}</h3>
   ${r.decision_note?`<p>« ${esc(r.decision_note)} »</p>`:''}
   ${(r.retest_steps||[]).length?`<p>Étapes à refaire : ${r.retest_steps.map(id=>esc(stepTitle(id))).join(', ')}.</p>`:''}
   <p class="hint">Décision enregistrée et transmise au centre.</p>`;
 }
 const st=S.decision[r.id]||(S.decision[r.id]={choice:null,note:'',steps:new Set(sum.retest_candidates)});
 const steps=sum.steps.filter(s=>s.status!=='out_of_track');
 return `<div class="kicker">Décision</div><h3>Votre revue</h3>
  ${r.mode==='supervised'?'<p>Bilan supervisé : une validation compte pour la certification de l’opérateur.</p>':''}
  <div class="seg" role="group" aria-label="Décision">${REVIEW_DECISIONS.map(([k,l,h])=>`<button data-decision="${k}" aria-pressed="${st.choice===k}"><b>${esc(l)}</b><span>${esc(h)}</span></button>`).join('')}</div>
  <div id="retestPick" ${st.choice==='retest_requested'?'':'hidden'}><p class="hint">Étapes à refaire (présélection : mesures à vérifier et reprises possibles).</p>
   <div class="pick">${steps.map(s=>`<label><input type="checkbox" data-step="${esc(s.id)}"${st.steps.has(s.id)?' checked':''}>${esc(s.title)}</label>`).join('')}</div></div>
  <div class="field"><label for="dnote">${st.choice==='referred'?'Motif de l’orientation (transmis au centre)':'Note pour l’opérateur (facultatif)'}</label>
   <textarea id="dnote" maxlength="2000">${esc(st.note)}</textarea></div>
  <button class="btn wide" id="decide"${st.choice?'':' disabled'}>Enregistrer la décision</button>`;
}
function bindDecision(d,sum){
 const box=$('#decisionCard');if(!box)return;
 const r=d.review,st=S.decision[r.id];if(!st)return;
 $$('[data-decision]',box).forEach(b=>b.onclick=()=>{st.choice=b.dataset.decision;box.innerHTML=decisionCard(d,sum);bindDecision(d,sum);});
 $$('[data-step]',box).forEach(i=>i.onchange=()=>{if(i.checked)st.steps.add(i.dataset.step);else st.steps.delete(i.dataset.step);});
 const note=$('#dnote',box);if(note)note.oninput=()=>{st.note=note.value;};
 const go=$('#decide',box);
 if(go)go.onclick=async()=>{
  go.disabled=true;
  try{
   await rpc('network_review_decide',{p_review:r.id,p_decision:st.choice,p_note:st.note||'',
    p_retest_steps:st.choice==='retest_requested'?[...st.steps]:[]});
   Object.assign(r,{status:st.choice,decision_note:(st.note||'').trim(),retest_steps:st.choice==='retest_requested'?[...st.steps]:[]});
   delete S.decision[r.id];
   toast({validated:'Bilan validé : le centre est prévenu.',retest_requested:'Reprise demandée au centre.',referred:'Orientation enregistrée et transmise au centre.'}[r.status]);
   box.innerHTML=decisionCard(d,sum);
   if(r.status==='referred'&&S.visio?.reviewId===r.id)await leaveVisio();
   drawReferentVisio(d);
  }catch(e){go.disabled=false;toast(e.message,true);}
 };
}

function drawReferentVisio(d){
 const box=$('#visioCard');if(!box)return;
 const r=d.review,running=S.visio?.reviewId===r.id;
 box.innerHTML=`<div class="kicker">Visio avec le centre</div>
  <div class="stage"><video class="remote" id="rv" autoplay playsinline></video>${running?'<video class="local" id="lv" autoplay playsinline muted></video>':''}
   <div class="status"><span class="chip" id="vst">${running?'En attente du centre…':'Fermée'}</span></div>
   ${running?'':`<div class="idle"><p>${r.status==='referred'?'Dossier clos.':'Le centre voit votre appel dans sa liste de bilans et le rejoint d’un geste.'}</p></div>`}</div>
  <div class="visio-bar">${running?`<button class="btn quiet small" id="vmic">Couper le micro</button><button class="btn quiet small" id="vcam">Couper la caméra</button>
   <button class="btn danger small" id="vend">Raccrocher</button>`:`<button class="btn small" id="vstart"${r.status==='referred'?' disabled':''}>Appeler le centre</button>`}</div>
  <p class="hint">Pair à pair, chiffrée, sans enregistrement. Le patient est dans la pièce avec l’opérateur.</p>`;
 if(running){
  const v=S.visio;
  $('#lv').srcObject=v.local;$('#rv').srcObject=v.remote;
  visioControls(v.ctl,box);
  $('#vend').onclick=async()=>{await leaveVisio();drawReferentVisio(d);};
  return;
 }
 $('#vstart')?.addEventListener('click',async e=>{
  e.target.disabled=true;
  try{await rpc('network_visio_start',{p_review:r.id});}catch(err){e.target.disabled=false;toast(err.message,true);return;}
  // Les éléments vidéo sont recréés à chaque dessin : le contrôleur suit les éléments courants.
  const views={local:null,remote:null};
  const proxy=kind=>({set srcObject(v){views[kind]=v;const el=$(kind==='local'?'#lv':'#rv');if(el){el.srcObject=v;el.play?.().catch(()=>{});}},
   get srcObject(){return views[kind]},set muted(m){const el=$('#lv');if(el)el.muted=m;},play(){return Promise.resolve();}});
  const ctl=createVisio({sb,reviewId:r.id,side:'referent',localVideo:proxy('local'),remoteVideo:proxy('remote'),onState:(st,detail)=>{
   const chip=$('#vst');if(!chip||S.visio?.ctl!==ctl)return;
   const [cls,label]=VISIO_TEXT[st]||['',st];
   chip.className='chip '+cls;chip.textContent=st==='waiting'?(detail||'En attente du centre…'):st==='failed'?detail||label:label;
   if(st==='failed')toast(detail||'Connexion impossible.',true);
  }});
  S.visio={ctl,route:'/revue/'+r.id,side:'referent',reviewId:r.id,get local(){return views.local},get remote(){return views.remote}};
  drawReferentVisio(d);
  try{await ctl.start();}
  catch(err){console.warn('[visio] start',err);await leaveVisio();drawReferentVisio(d);}
 });
}

async function dossierView(id){
 const seq=S.seq;
 app.innerHTML=topBar('/revue')+`<main class="page"><p class="hint">Ouverture du dossier…</p></main>`;
 bindTop();
 let d;
 try{d=await rpc('network_review_dossier',{p_review:id});}
 catch(e){if(seq===S.seq)app.innerHTML=topBar('/revue')+`<main class="page"><div class="empty">${esc(e.message)}</div></main>`;bindTop();return;}
 if(seq!==S.seq)return;
 const net=networkOf(d.review.network_id)||refNets()[0];
 const params={track:net.standard_track,protocol_version:net.protocol_version};
 const sum=reviewSummary({protocol:d.session.protocol,results:d.session.results,safety_confirmed:d.session.safety_confirmed},params);
 const p=d.patient||{},age=ageAt(p.birth_date,d.session.completed_at);
 const byStation=new Map();
 for(const st of sum.steps){if(st.status==='out_of_track')continue;if(!byStation.has(st.station))byStation.set(st.station,[]);byStation.get(st.station).push(st);}
 const blocks=sum.flags.filter(f=>f.level==='block'),warns=sum.flags.filter(f=>f.level==='warn'),infos=sum.flags.filter(f=>f.level==='info');
 app.innerHTML=topBar('/revue')+`<main class="page">
  <div class="head"><div class="patient"><div><div class="kicker">${esc(d.center.name)}${d.center.city?' · '+esc(d.center.city):''} · bilan ${esc(d.session.display_code||'')}</div>
   <h1>${esc([p.first_name,p.last_name].filter(Boolean).join(' '))}</h1>
   <div class="facts">${age!==null?`<span class="chip">${age} ans</span>`:''}${p.sex_at_birth?`<span class="chip">${esc(SEX[p.sex_at_birth]||p.sex_at_birth)}</span>`:''}
    ${p.data_classification==='synthetic'?'<span class="chip">Dossier fictif</span>':''}<span class="chip">${esc(fmtDate(d.session.completed_at))}</span>
    <span class="chip">${esc(d.operator||'opérateur')}</span>${d.review.mode==='supervised'?'<span class="chip info">Supervisé</span>':'<span class="chip ok">Opérateur certifié</span>'}
    ${d.review.cycle>1?`<span class="chip warn">Reprise ${d.review.cycle-1}</span>`:''}</div></div></div>
   <a class="btn ghost small" href="#/revue">Retour à la file</a></div>
  <div class="grid2"><div>
   <section class="card" style="margin-bottom:18px"><div class="kicker">Complétude</div>
    <h3 class="num">${sum.counts.done} / ${sum.counts.expected} étapes réalisées${sum.counts.skipped?' · '+plural(sum.counts.skipped,'non réalisée','non réalisées'):''}</h3>
    <p>${sum.vald_confirmed?plural(sum.vald_confirmed,'mesure confirmée','mesures confirmées')+' par la synchronisation VALD · ':''}Parcours « ${esc(TRACKS[sum.track]?.label||sum.track||'?')} » · protocole ${esc(sum.protocol_version||'?')}</p>
    ${blocks.length||warns.length||infos.length?`<ul class="flags">${[...blocks,...warns,...infos].map(f=>`<li class="${f.level}">${esc(f.message)}</li>`).join('')}</ul>`:'<p>Aucun point à signaler : mesures complètes et plausibles.</p>'}</section>
   ${[...byStation].map(([k,steps])=>`<section class="station"><h3><small>${esc(k)}</small>${esc(STATIONS[k]?.label||k)}</h3>${steps.map(s=>stepBlock(s,sum.flags)).join('')}</section>`).join('')}
   <section class="station"><h3><small>Q</small>Questionnaire du patient</h3>${questionnaireTiles(d.session.questionnaire)}</section>
  </div><aside class="side"><section class="card" id="visioCard"></section><section class="card" id="decisionCard">${decisionCard(d,sum)}</section></aside></div></main>`;
 bindTop();
 drawReferentVisio(d);
 bindDecision(d,sum);
}

// ── Opérateurs et certification ──
const ROLE={operator:'Opérateur',physician:'Médecin',clinical_admin:'Admin. clinique',coordinator:'Coordination'};
async function operatorsView(){
 const seq=S.seq;
 app.innerHTML=topBar('/operateurs')+`<main class="page"><div class="head"><div><div class="kicker">Référent KŌMØ</div><h1>Opérateurs</h1>
  <p>Inscription, certification et suspension. Un opérateur en formation transmet des bilans supervisés ; il est certifiable après le nombre de bilans validés fixé par le réseau.</p></div></div>
  <div id="ops"><div class="empty">Chargement…</div></div></main>`;
 bindTop();
 const draw=async()=>{
  const parts=[];
  for(const n of refNets()){
   const ops=await rpc('network_operators',{p_network:n.id});
   const params={supervised_bilans_required:n.supervised_bilans_required,protocol_version:n.protocol_version};
   parts.push(`<div class="section-title"><h2>${esc(n.name)}</h2><span>${plural(ops.length,'personne','personnes')} · certification après ${plural(n.supervised_bilans_required,'bilan supervisé validé','bilans supervisés validés')}, valable ${n.certification_months} mois</span></div>
    <div class="table-wrap"><table class="table"><thead><tr><th>Opérateur</th><th>Centre</th><th>Statut</th><th class="n">Supervisés validés</th><th>Échéance</th><th></th></tr></thead><tbody>
    ${ops.map(o=>{
     const cs=certificationState(o.status==='none'?null:{status:o.status,supervised_validated:o.supervised_validated,protocol_version:o.protocol_version,expires_at:o.expires_at},params);
     const cls={certified:'ok',training:'info',suspended:'bad',expired:'warn',outdated:'warn'}[cs.status]||'';
     const acts=[];
     if(cs.status==='none')acts.push(['training','Inscrire']);
     if(cs.status==='suspended')acts.push(['training','Réinscrire']);
     if(cs.status==='training')acts.push(['certified','Certifier',o.supervised_validated<n.supervised_bilans_required]);
     if(cs.status==='expired'||cs.status==='outdated')acts.push(['certified','Recertifier',o.supervised_validated<n.supervised_bilans_required]);
     if(['training','certified','expired','outdated'].includes(cs.status))acts.push(['suspended','Suspendre']);
     return `<tr><td><b>${esc(o.email||o.user_id)}</b><div class="hint">${esc(ROLE[o.role]||o.role)}</div></td><td>${esc(o.center)}</td>
      <td><span class="chip ${cls}">${esc(CERTIFICATION_LABELS[cs.status])}</span></td>
      <td class="n">${o.supervised_validated} / ${n.supervised_bilans_required}</td><td>${o.expires_at?esc(fmtDay(o.expires_at)):'—'}</td>
      <td><div class="row-actions">${acts.map(([st,l,off])=>`<button class="btn ${st==='suspended'?'ghost':'quiet'} small" data-net="${esc(n.id)}" data-user="${esc(o.user_id)}" data-status="${st}"${off?' disabled title="Bilans supervisés insuffisants"':''}>${esc(l)}</button>`).join('')}</div></td></tr>`;
    }).join('')||'<tr><td colspan="6" class="hint">Aucun membre dans les centres de ce réseau.</td></tr>'}</tbody></table></div>`);
  }
  if(seq!==S.seq)return;
  $('#ops').innerHTML=parts.join('')||'<div class="empty">Aucun réseau.</div>';
  $$('[data-status]').forEach(b=>b.onclick=async()=>{
   b.disabled=true;
   try{await rpc('network_certify_operator',{p_network:b.dataset.net,p_user:b.dataset.user,p_status:b.dataset.status});
    toast({training:'Opérateur inscrit : ses prochains bilans sont supervisés.',certified:'Opérateur certifié.',suspended:'Opérateur suspendu.'}[b.dataset.status]);
    await draw();}
   catch(e){b.disabled=false;toast(e.message,true);}
  });
 };
 try{await draw();}catch(e){$('#ops').innerHTML=`<div class="empty">${esc(e.message)}</div>`;}
}

// ══════════════════════════════════════════ Propriétaire du réseau ══════════════════════════════════════════

const turnaround=h=>h===null||h===undefined?'—':Number(h)<1?Math.max(1,Math.round(Number(h)*60))+' min':frn(Number(h),1)+' h';
const DATA_STATUS={test_only:['','Test · fictif'],audit_pending:['warn','Audit en cours'],production_enabled:['ok','Production'],suspended:['bad','Suspendu']};
async function dashboardView(){
 const seq=S.seq;
 app.innerHTML=topBar('/reseau')+`<main class="page"><div id="dash"><div class="empty">Chargement…</div></div>
  <p class="hint" style="margin-top:16px">Indicateurs agrégés par centre : aucune donnée patient, aucune valeur de mesure.</p></main>`;
 bindTop();
 const parts=[];
 try{
  for(const n of boardNets()){
   const d=await rpc('network_dashboard',{p_network:n.id});
   const cs=d.centers||[],sum=k=>cs.reduce((a,c)=>a+(Number(c[k])||0),0);
   parts.push(`<div class="head"><div><div class="kicker">Réseau</div><h1>${esc(d.network.name)}</h1>
     <p>Parcours « ${esc(TRACKS[d.network.standard_track]?.label||d.network.standard_track)} » · protocole ${esc(d.network.protocol_version)} · ${plural(cs.length,'centre','centres')}</p></div></div>
    <div class="kpis"><div class="kpi"><span>Bilans transmis · 30 j</span><b class="num">${sum('bilans_30d')}</b></div>
     <div class="kpi"><span>En attente de revue</span><b class="num">${sum('pending')}</b></div>
     <div class="kpi"><span>Validés · 30 j</span><b class="num">${sum('validated_30d')}</b></div>
     <div class="kpi"><span>Opérateurs certifiés</span><b class="num">${sum('operators_certified')}</b></div>
     <div class="kpi"><span>Valises actives</span><b class="num">${sum('kits_active')}</b></div></div>
    <div class="table-wrap"><table class="table"><thead><tr><th>Centre</th><th>Données</th><th class="n">Valises</th><th class="n">Jours contrôlés · 7 j</th>
     <th class="n">Opérateurs cert. / form.</th><th class="n">Bilans · 30 j</th><th class="n">En attente</th><th class="n">Validés</th><th class="n">Reprises</th><th class="n">Orientés</th><th class="n">Délai médian</th></tr></thead><tbody>
    ${cs.map(c=>{const [cls,l]=DATA_STATUS[c.clinical_data_status]||['',c.clinical_data_status];
     return `<tr><td><b>${esc(c.name)}</b>${c.city?`<div class="hint">${esc(c.city)}</div>`:''}</td><td><span class="chip ${cls}">${esc(l)}</span></td>
      <td class="n">${c.kits_active}</td><td class="n">${c.kit_check_days_7d}</td><td class="n">${c.operators_certified} / ${c.operators_training}</td>
      <td class="n">${c.bilans_30d}</td><td class="n">${c.pending}</td><td class="n">${c.validated_30d}</td><td class="n">${c.retest_30d}</td><td class="n">${c.referred_30d}</td>
      <td class="n">${turnaround(c.median_turnaround_h)}</td></tr>`;}).join('')||'<tr><td colspan="11" class="hint">Aucun centre rattaché.</td></tr>'}
    </tbody></table></div>`);
  }
 }catch(e){if(seq===S.seq)$('#dash').innerHTML=`<div class="empty">${esc(e.message)}</div>`;return;}
 if(seq!==S.seq)return;
 $('#dash').innerHTML=parts.join('<div style="height:34px"></div>');
}

window.addEventListener('hashchange',()=>{render();});
window.addEventListener('pagehide',()=>{if(S.visio)S.visio.ctl.stop(true);});
sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'){S.ctx=null;S.user=null;loginView();}});
boot();
