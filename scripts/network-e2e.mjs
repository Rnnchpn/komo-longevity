// KŌMØ Réseau — parcours complet dans un vrai navigateur, sur une base PostgreSQL JETABLE (07/12/2026).
// La page /reseau/ est servie telle quelle ; le client Supabase est remplacé par un client minimal qui appelle les
// VRAIES fonctions network_* (migration appliquée à la base jetable), en se faisant passer pour l'utilisateur connecté
// (rôle authenticated + request.jwt.claims, comme PostgREST). Visio WebRTC réelle entre deux navigateurs (caméras
// simulées par Chromium). Ne jamais pointer ce script vers Supabase.
//
//   createdb … && NETWORK_E2E_DATABASE_URL=postgres://postgres@127.0.0.1:5432/network_e2e node scripts/network-e2e.mjs
//   (base vide ; psql et Playwright requis ; captures dans NETWORK_E2E_OUT, par défaut un dossier temporaire ;
//    NETWORK_E2E_SITE=/chemin/site/pulse-v14 pour tester la version compilée)
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {join,normalize,extname,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {PROTOCOL,stepsForTrack} from '../pulse-v14-src/motion-protocol.mjs?v=20261203-consultation-3d';
import {INTAKE_GROUPS} from '../pulse-v14-src/motion-engine/intake-model.mjs?v=20261203-consultation-3d';
import {NETWORK_STANDARD,VALISE_KEYS} from '../pulse-v14-src/reseau/network-model.mjs?v=20261203-consultation-3d';
const NSTEPS=stepsForTrack(NETWORK_STANDARD.track).length;

const DB=process.env.NETWORK_E2E_DATABASE_URL;
if(!DB){console.error('NETWORK_E2E_DATABASE_URL requis (base PostgreSQL jetable et vide).');process.exit(2);}
if(/supabase\.(co|com)|pooler\.supabase/.test(DB)){console.error('Refus : jamais sur un hôte Supabase.');process.exit(2);}
const OUT=process.env.NETWORK_E2E_OUT||join(tmpdir(),'network-e2e');
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
// NETWORK_E2E_SITE : servir une version compilée (ex. site/pulse-v14) au lieu des sources.
const SRC=process.env.NETWORK_E2E_SITE||join(ROOT,'pulse-v14-src');
const {chromium}=createRequire(import.meta.url)('playwright');

// ── psql ──
function psql(sql,vars={}){
 return new Promise((resolve,reject)=>{
  const args=[DB,'-X','-q','-A','-t','-v','ON_ERROR_STOP=1'];
  for(const [k,v] of Object.entries(vars))args.push('-v',k+'='+v);
  const p=spawn('psql',args,{stdio:['pipe','pipe','pipe']});
  let out='',err='';
  p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>err+=d);
  p.on('close',code=>code===0?resolve(out.trim()):reject(Object.assign(new Error((/ERROR:\s+(.+)/.exec(err)||[])[1]||err.trim()),{stderr:err})));
  p.stdin.end(sql);
 });
}
const U={referent:'00000000-0000-4000-8000-00000000a001',owner:'00000000-0000-4000-8000-00000000a002',operator:'00000000-0000-4000-8000-00000000a003'};
const EMAIL={'referent@komo.test':U.referent,'xavier@cercle.test':U.owner,'operateur@cercle.test':U.operator};
const ORG='00000000-0000-4000-8000-00000000b001',ORG2='00000000-0000-4000-8000-00000000b002';
const NET='00000000-0000-4000-8000-00000000c001',KIT='00000000-0000-4000-8000-00000000d001';
const PATIENT='00000000-0000-4000-8000-00000000e001',SESSION='00000000-0000-4000-8000-00000000f001';

// Bilan complet du parcours standard, valeurs plausibles, avec deux points à revoir : 2e passage de marche
// incohérent (contrôle de plausibilité) et écart gauche/droite en préhension.
function seededProgress(){
 const at=new Date().toISOString(),results={};
 for(const step of stepsForTrack(NETWORK_STANDARD.track)){
  const fields={};
  for(const f of step.fields||[])if(!f.optional)fields[f.key]=Math.round((f.min+(f.max-f.min)*0.3)*10)/10;
  if(step.id==='anthropometry')Object.assign(fields,{body_mass_kg:68,height_cm:166});
  if(step.id==='gait_4m')Object.assign(fields,{gait_4m_s_1:3.0,gait_4m_s_2:4.2});
  if(step.id==='fd_quiet_stand')Object.assign(fields,{fd_qs_cop_ml_mm:8,fd_qs_cop_ap_mm:12,fd_qs_velocity_mms:15,fd_qs_asym_pct:5});
  if(step.id==='fd_quiet_stand_ec')Object.assign(fields,{fd_qsec_cop_ml_mm:10,fd_qsec_cop_ap_mm:15,fd_qsec_velocity_mms:18});
  if(step.id==='unipodal_left')fields.sls_left_hold_s=22;
  if(step.id==='unipodal_right')fields.sls_right_hold_s=30;
  if(step.id==='dynamo_grip')Object.assign(fields,{grip_left_n:300,grip_right_n:200});
  for(const c of step.choices||[])fields[c.key]=c.options[0][0];
  results[step.id]={status:'done',fields,source:step.id==='dynamo_grip'?'vald_api_confirmed':'operator_manual_entry',recorded_at:at};
 }
 const answers={};
 for(const g of INTAKE_GROUPS)for(const q of g.questions||[])if(q.options?.length)answers[q.id]=q.options[Math.min(1,q.options.length-1)][0];
 return {kind:'physical_consultation',safety_confirmed:true,
  protocol:{code:PROTOCOL.code,version:PROTOCOL.version,track:NETWORK_STANDARD.track},results,questionnaire:{answers}};
}

async function setupDatabase(){
 if(await psql(`select to_regclass('public.care_networks') is not null`)==='t')
  throw new Error('La base contient déjà le schéma réseau : utilisez une base vide.');
 await psql(await readFile(join(ROOT,'supabase/tests/network_stub_schema.sql'),'utf8'));
 await psql(await readFile(join(ROOT,'supabase/migrations/20261207120000_network_delegated_bilan.sql'),'utf8'));
 await psql(`
  insert into auth.users (id, email) values ('${U.referent}', 'referent@komo.test'), ('${U.owner}', 'xavier@cercle.test'),
   ('${U.operator}', 'operateur@cercle.test');
  insert into public.organizations (id, name, slug, status, clinical_data_status, city) values
   ('${ORG}', 'Cercle Paris — Saint-Germain', 'cercle-paris-saint-germain', 'active', 'test_only', 'Paris 6e'),
   ('${ORG2}', 'Cercle Paris — Neuilly', 'cercle-paris-neuilly', 'active', 'test_only', 'Neuilly-sur-Seine');
  insert into public.organization_members (organization_id, user_id, role, status) values ('${ORG}', '${U.operator}', 'operator', 'active');
  insert into public.device_kits (id, organization_id, kit_code, display_name, status) values ('${KIT}', '${ORG}', 'VALISE-01', 'Valise Saint-Germain', 'active');
  insert into public.patients (id, organization_id, first_name, last_name, birth_date, sex_at_birth, data_classification) values
   ('${PATIENT}', '${ORG}', 'Camille', 'Fictive', '1961-04-12', 'female', 'synthetic');
  insert into public.care_networks (id, slug, name) values ('${NET}', 'cercle-paris', 'Cercle Paris');
  insert into public.care_network_centers (network_id, organization_id) values ('${NET}', '${ORG}'), ('${NET}', '${ORG2}');
  insert into public.care_network_members (network_id, user_id, role) values ('${NET}', '${U.referent}', 'referent'), ('${NET}', '${U.owner}', 'owner');`);
}
// La consultation iPad (edge function, hors de ce test) termine le bilan : même écriture que l'edge function.
const finishBilan=()=>psql(`insert into public.pulse_motion_live_sessions (id, organization_id, patient_id, operator_user_id, display_code, status, progress, created_at, completed_at)
 values ('${SESSION}', '${ORG}', '${PATIENT}', '${U.operator}', '482913', 'completed', :'p'::jsonb, now() - interval '80 minutes', clock_timestamp())`,{p:JSON.stringify(seededProgress())});
const redoGait=()=>psql(`update public.pulse_motion_live_sessions set progress = jsonb_set(progress, '{results,gait_4m}',
 jsonb_build_object('status', 'done', 'fields', jsonb_build_object('gait_4m_s_1', 3.3, 'gait_4m_s_2', 3.4), 'source', 'operator_manual_entry',
  'recorded_at', to_jsonb(clock_timestamp()))), completed_at = clock_timestamp(), updated_at = now() where id = '${SESSION}'`);

// ── Appels « PostgREST » : la fonction est exécutée en tant qu'utilisateur authentifié ──
let PROCS=null;
async function procs(){
 if(PROCS)return PROCS;
 const rows=JSON.parse(await psql(`select coalesce(json_agg(json_build_object('name', p.proname, 'args', p.proargnames,
  'types', (select json_agg(format_type(t, null) order by i) from unnest(p.proargtypes::oid[]) with ordinality u(t, i)))), '[]')
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname like 'network\\_%' and has_function_privilege('authenticated', p.oid, 'execute')`));
 PROCS=new Map(rows.map(r=>[r.name,(r.args||[]).map((a,i)=>({name:a,type:r.types[i]}))]));
 return PROCS;
}
const pgArray=a=>'{'+a.map(x=>'"'+String(x).replace(/["\\]/g,'\\$&')+'"').join(',')+'}';
let rpcCount=0;
async function rpc(uid,fn,args){
 const sig=(await procs()).get(fn);
 if(!sig)return {status:404,body:{message:'unknown function'}};
 const vars={claims:uid?JSON.stringify({sub:uid,role:'authenticated'}):''},parts=[];
 sig.forEach((a,i)=>{
  if(!(a.name in args))return;
  const v=args[a.name];
  if(v===null){parts.push(`${a.name} => null`);return;}
  vars['a'+i]=a.type==='jsonb'?JSON.stringify(v):Array.isArray(v)?pgArray(v):String(v);
  parts.push(`${a.name} => :'a${i}'::${a.type}`);
 });
 rpcCount++;
 try{
  const out=await psql(`begin;\nselect set_config('request.jwt.claims', :'claims', true) \\g /dev/null\nset local role authenticated;\n`+
   `select public.${fn}(${parts.join(', ')});\ncommit;\n`,vars);
  return {status:200,body:out===''?null:JSON.parse(out)};
 }catch(e){return {status:400,body:{message:e.message}};}
}

const STUB=`export function createClient(){
 const KEY='e2e-auth',listeners=[];
 const me=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}};
 return {auth:{
  async getSession(){const u=me();return {data:{session:u?{access_token:u.id,user:u}:null}}},
  async signInWithPassword({email,password}){
   const r=await fetch('/__e2e/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password})});
   if(!r.ok)return {data:null,error:{message:'Invalid login credentials'}};
   const u=await r.json();localStorage.setItem(KEY,JSON.stringify(u));return {data:{user:u},error:null};},
  async signOut(){localStorage.removeItem(KEY);for(const f of listeners)f('SIGNED_OUT',null);return {error:null}},
  onAuthStateChange(f){listeners.push(f);return {data:{subscription:{unsubscribe(){}}}}}},
  async rpc(fn,args){const u=me();
   const r=await fetch('/rest/v1/rpc/'+fn,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+(u?.id||'')},body:JSON.stringify(args||{})});
   const j=await r.json();return r.ok?{data:j,error:null}:{data:null,error:{message:j.message}};}};
}`;

const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'};
function startServer(){
 const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://x');
  const send=(status,body,type='application/json')=>{res.writeHead(status,{'content-type':type,'cache-control':'no-store'});res.end(typeof body==='string'||Buffer.isBuffer(body)?body:JSON.stringify(body));};
  if(req.method==='POST'){
   let raw='';for await(const c of req)raw+=c;
   const body=raw?JSON.parse(raw):{};
   if(url.pathname==='/__e2e/login'){const id=EMAIL[body.email];return id&&body.password==='e2e'?send(200,{id,email:body.email}):send(400,{message:'bad'});}
   const m=/^\/rest\/v1\/rpc\/([a-z_]+)$/.exec(url.pathname);
   if(m){const uid=(req.headers.authorization||'').replace(/^Bearer\s*/,'')||null;const r=await rpc(uid,m[1],body);return send(r.status,r.body);}
   return send(404,{message:'not found'});
  }
  let path=decodeURIComponent(url.pathname);if(path.endsWith('/'))path+='index.html';
  const file=normalize(join(SRC,path));
  if(!file.startsWith(SRC))return send(403,'',TYPES['.html']);
  try{send(200,await readFile(file),TYPES[extname(file)]||'application/octet-stream');}catch{send(404,'not found','text/plain');}
 });
 return new Promise(r=>server.listen(0,'127.0.0.1',()=>r(server)));
}

// ── Scénario ──
const results=[];let shot=0;
async function step(name,fn){
 try{await fn();results.push(['PASS',name]);console.log('PASS ',name);}
 catch(e){results.push(['FAIL',name,e.message]);console.log('FAIL ',name,'—',e.message.split('\n')[0]);throw e;}
}
function assert(c,msg){if(!c)throw new Error(msg);}

await mkdir(OUT,{recursive:true});
await setupDatabase();
const server=await startServer();
const BASE='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']});
const consoleErrors=[],consoleLog=[];
async function newPage(who,opts){
 const ctx=await browser.newContext({...opts,permissions:['camera','microphone'],locale:'fr-FR',timezoneId:'Europe/Paris'});
 await ctx.route('https://esm.sh/**',r=>r.fulfill({status:200,contentType:'text/javascript',body:STUB}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
 const page=await ctx.newPage();
 page.on('console',m=>{consoleLog.push(who+' · '+m.type()+' · '+m.text());if(m.type()==='error'||(m.type()==='warning'&&/\[reseau\]/.test(m.text())))consoleErrors.push(who+' · '+m.text());});
 page.on('pageerror',e=>consoleErrors.push(who+' · '+e.message));
 page.on('requestfinished',async r=>{if(!/\/rest\/v1\/rpc\//.test(r.url()))return;const res=await r.response();
  if(res&&res.status()>=400)consoleLog.push(who+' · rpc '+r.url().split('/').pop()+' '+res.status()+' '+(await res.text().catch(()=>'')).slice(0,200));});
 return page;
}
async function login(page,email){
 await page.goto(BASE+'/reseau/');
 await page.fill('#em',email);await page.fill('#pw','e2e');await page.click('#lg');
 await page.waitForSelector('.top');
}
const snap=async(page,name,scale=false)=>{
 shot++;const p=join(OUT,String(shot).padStart(2,'0')+'-'+name+'.png');
 if(scale){
  const vp=page.viewportSize();
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:vp.width,height:vp.height,deviceScaleFactor:2,mobile:false});
  await page.screenshot({path:p,fullPage:false});
  await cdp.send('Emulation.clearDeviceMetricsOverride');await cdp.detach();
 }else await page.screenshot({path:p,fullPage:false});
 return p;
};
const text=page=>page.evaluate(()=>document.body.innerText);

let ref,op,owner;
try{
 ref=await newPage('référent',{viewport:{width:1440,height:900}});
 op=await newPage('opérateur',{viewport:{width:1180,height:820},hasTouch:true});

 await step('le référent arrive sur la file de revue, vide',async()=>{
  await login(ref,'referent@komo.test');
  await ref.waitForSelector('text=Aucun bilan transmis');
  assert(ref.url().endsWith('#/revue'),'route '+ref.url());
 });
 await step('le référent inscrit l’opérateur du centre (formation)',async()=>{
  await ref.click('a[href="#/operateurs"]');
  const row=ref.locator('tr',{hasText:'operateur@cercle.test'});
  await row.getByRole('button',{name:'Inscrire'}).click();
  await row.locator('text=En formation').waitFor();
  assert(await row.getByRole('button',{name:'Certifier'}).isDisabled(),'certification impossible avant les bilans supervisés');
 });
 await step('l’opérateur voit son centre, sa formation et la valise à contrôler',async()=>{
  await login(op,'operateur@cercle.test');
  assert(op.url().endsWith('#/centre'),'route '+op.url());
  const t=await text(op);
  for(const s of ['Cercle Paris — Saint-Germain','En formation','0 / 5','À contrôler','KŌMØ 20'])assert(t.includes(s),'absent : '+s);
  assert(!(await op.locator('a[href="#/revue"]').count()),'pas d’accès revue pour l’opérateur');
 });
 await step('contrôle de la valise : non conforme puis conforme',async()=>{
  await op.getByRole('button',{name:'Contrôler'}).click();
  const boxes=op.locator('[data-item]');
  assert(await boxes.count()===VALISE_KEYS.length,VALISE_KEYS.length+' points de contrôle');
  // Un point manquant : non conforme (la liste suit la valise KŌMØ 20, 8 points au 13/12/2026).
  for(let i=0;i<VALISE_KEYS.length-1;i++)await boxes.nth(i).check();
  await op.getByRole('button',{name:'Enregistrer le contrôle'}).click();
  await op.locator('#kitCard .chip.bad',{hasText:'Non conforme'}).waitFor();
  await op.getByRole('button',{name:'Contrôler'}).click();
  for(let i=0;i<VALISE_KEYS.length;i++)await boxes.nth(i).check();
  await snap(op,'centre-controle-valise');
  await op.getByRole('button',{name:'Enregistrer le contrôle'}).click();
  await op.locator('#kitCard .chip.ok',{hasText:'Conforme'}).waitFor();
 });
 await step('le bilan terminé dans la consultation apparaît « à transmettre », avec ses points à revoir',async()=>{
  await finishBilan();
  await op.locator('[data-session] >> text=À transmettre').waitFor({timeout:15000});
  const t=await text(op);
  assert(t.includes(`${NSTEPS} / ${NSTEPS} étapes réalisées`),'complétude');
  assert(t.includes('Le référent verra'),'points à revoir annoncés');
  assert(await op.locator('[data-submit]').isDisabled(),'transmission bloquée sans attestation');
 });
 await step('transmission au référent après l’attestation d’information du patient',async()=>{
  await op.locator('[data-attest]').check();
  await snap(op,'centre-transmission',true);
  await op.locator('[data-submit]').click();
  await op.locator('[data-session] >> text=Transmis · en attente du référent').waitFor();
 });
 await step('le bilan arrive dans la file du référent',async()=>{
  await ref.click('a[href="#/revue"]');
  await ref.locator('a.item',{hasText:'Saint-Germain'}).waitFor({timeout:15000});
  const t=await text(ref);
  assert(t.includes('Supervisé')&&t.includes(`${NSTEPS} / ${NSTEPS}`),'mode et complétude');
  assert(!t.includes('Camille'),'pas de nom de patient dans la file');
 });
 await step('dossier complet : identité, mesures, points à vérifier, questionnaire',async()=>{
  await ref.locator('a.item',{hasText:'Saint-Germain'}).click();
  await ref.waitForSelector('#decisionCard');
  const t=await text(ref);
  for(const s of ['Camille Fictive','65 ans','Femme','Dossier fictif',`${NSTEPS} / ${NSTEPS} étapes réalisées`,'VALD confirmé','écart gauche/droite','SARC-F','Marche 4 m'])
   assert(t.includes(s),'absent : '+s);
  assert(await ref.locator('.step.flagged').count()>0,'mesure signalée');
 });
 await step('le référent appelle le centre en visio',async()=>{
  await ref.getByRole('button',{name:'Appeler le centre'}).click();
  await ref.locator('#vst',{hasText:'En attente du centre'}).waitFor();
 });
 await step('l’iPad du centre affiche l’appel et le rejoint',async()=>{
  await op.getByRole('link',{name:'Rejoindre la visio'}).waitFor({timeout:15000});
  await op.getByRole('link',{name:'Rejoindre la visio'}).click();
  await op.getByRole('button',{name:'Rejoindre la visio'}).click();
  await op.locator('#vst',{hasText:'En visio'}).waitFor({timeout:20000});
  await ref.locator('#vst',{hasText:'En visio'}).waitFor({timeout:20000});
  await op.waitForFunction(()=>document.querySelector('#rv')?.videoWidth>0,null,{timeout:15000});
  await ref.waitForFunction(()=>document.querySelector('#rv')?.videoWidth>0,null,{timeout:15000});
 });
 await step('caméra arrière puis micro coupé, sans couper l’appel',async()=>{
  await op.getByRole('button',{name:'Caméra arrière'}).click();
  await op.getByRole('button',{name:'Caméra avant'}).waitFor();
  await op.getByRole('button',{name:'Couper le micro'}).click();
  await op.getByRole('button',{name:'Rétablir le micro'}).waitFor();
  await ref.waitForTimeout(1500);
  assert(await ref.evaluate(()=>document.querySelector('#rv').videoWidth>0),'image reçue après bascule');
  await op.getByRole('button',{name:'Rétablir le micro'}).click();
  await snap(op,'centre-visio',true);
  await snap(ref,'referent-dossier-visio',true);
 });
 await step('le référent demande une reprise de la marche (présélectionnée)',async()=>{
  await ref.getByRole('button',{name:/Demander une reprise/}).click();
  const gait=ref.locator('[data-step="gait_4m"]');
  assert(await gait.isChecked(),'marche 4 m présélectionnée');
  await ref.fill('#dnote','Deuxième passage chronométré à refaire, départ arrêté.');
  await ref.getByRole('button',{name:'Enregistrer la décision'}).click();
  await ref.locator('#decisionCard >> text=Reprise demandée').waitFor();
 });
 await step('le référent raccroche ; la visio se ferme sur l’iPad',async()=>{
  await ref.getByRole('button',{name:'Raccrocher'}).click();
  await ref.locator('#vst',{hasText:'Fermée'}).waitFor();
  await op.locator('#verr',{hasText:'terminée'}).waitFor({timeout:10000});
  assert(await psql(`select count(*) from public.network_visio_signals`)==='0','signaux effacés');
 });
 await step('le centre voit la reprise ; retransmission bloquée tant que l’étape n’est pas refaite',async()=>{
  await op.getByRole('link',{name:'Retour aux bilans'}).click();
  await op.locator('[data-session] >> text=Reprise demandée par le référent').waitFor();
  assert((await text(op)).includes('Deuxième passage chronométré'),'note du référent');
  await op.locator('[data-attest]').check();
  assert(await op.locator('[data-submit]').isDisabled(),'bloqué avant la reprise');
 });
 await step('l’étape refaite, le bilan est retransmis (cycle 2)',async()=>{
  await redoGait();
  await op.locator('text=Étapes refaites').waitFor({timeout:15000});
  await op.locator('[data-submit]').click();
  await op.locator('[data-session] >> text=Transmis · en attente du référent').waitFor();
 });
 await step('le référent valide le bilan repris',async()=>{
  await ref.click('a[href="#/revue"]');
  await ref.locator('a.item',{hasText:'Reprise 1'}).waitFor({timeout:15000});
  await ref.locator('a.item',{hasText:'Reprise 1'}).click();
  await ref.getByRole('button',{name:/Valider le bilan/}).click();
  await ref.getByRole('button',{name:'Enregistrer la décision'}).click();
  await ref.locator('#decisionCard >> text=Validé par le référent').waitFor();
 });
 await step('la validation compte pour la certification (1 / 5)',async()=>{
  await ref.click('a[href="#/operateurs"]');
  await ref.locator('tr',{hasText:'operateur@cercle.test'}).locator('text=1 / 5').waitFor();
 });
 await step('le centre voit le bilan validé',async()=>{
  await op.locator('[data-session] >> text=Validé par le référent').waitFor({timeout:15000});
  await snap(op,'centre-valide');
 });
 await step('Xavier (propriétaire du réseau) voit les indicateurs par centre, sans donnée patient',async()=>{
  owner=await newPage('propriétaire',{viewport:{width:1440,height:900}});
  await login(owner,'xavier@cercle.test');
  assert(owner.url().endsWith('#/reseau'),'route '+owner.url());
  const row=owner.locator('tr',{hasText:'Saint-Germain'});
  await row.waitFor();
  const cells=await row.locator('td').allInnerTexts();
  assert(cells[5]==='1'&&cells[7]==='1'&&cells[8]==='1','bilans / validés / reprises : '+cells.join(' | '));
  const t=await text(owner);
  assert(!t.includes('Camille')&&!t.includes('482913'),'aucune donnée patient');
  assert(!(await owner.locator('a[href="#/revue"]').count()),'pas d’accès aux dossiers');
  await snap(owner,'reseau-tableau-de-bord',true);
 });
 await step('journal : ouvertures du dossier, visio et décisions tracées',async()=>{
  const rows=Object.fromEntries((await psql(`select action || '=' || count(*) from public.network_review_events group by action order by action`)).split('\n').map(l=>l.split('=')));
  assert(Number(rows.dossier_opened)===2,'2 ouvertures de dossier : '+JSON.stringify(rows));
  assert(Number(rows.decided)===2&&Number(rows.visio_started)===1&&Number(rows.visio_ended)===1&&Number(rows.resubmitted)===1,JSON.stringify(rows));
 });
 await step('sur téléphone, le référent a la visio en tête du dossier',async()=>{
  const phone=await newPage('référent · iPhone',{viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
  await login(phone,'referent@komo.test');
  await phone.locator('a.item',{hasText:'Saint-Germain'}).click();
  await phone.waitForSelector('#visioCard');
  const [v,first,d]=await phone.evaluate(()=>['#visioCard','.station','#decisionCard'].map(s=>document.querySelector(s).getBoundingClientRect().top));
  assert(v<first&&first<d,'ordre visio → dossier → décision : '+[v,first,d].join(' / '));
  assert(await phone.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'pas de défilement horizontal');
  await snap(phone,'referent-telephone');
 });
 await step('aucune erreur dans la console des navigateurs',async()=>{
  assert(consoleErrors.length===0,consoleErrors.join('\n'));
 });
}catch(e){
 for(const [p,n] of [[ref,'referent'],[op,'operateur'],[owner,'proprietaire']])if(p)await snap(p,'echec-'+n).catch(()=>{});
 if(consoleErrors.length)console.log('console :\n'+consoleErrors.join('\n'));
 console.log('journal navigateur (fin) :\n'+consoleLog.slice(-25).join('\n'));
}finally{
 await browser.close();server.close();
}
const failed=results.filter(r=>r[0]==='FAIL').length;
console.log(`network e2e: ${results.length-failed} passed, ${failed} failed · ${rpcCount} appels de fonctions · captures : ${OUT}`);
process.exit(failed?1:0);
