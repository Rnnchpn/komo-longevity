import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
// KŌMØ Pulse — synchronisation VALD (02/12/2026).
// Récupère les tests du jour d'un patient dans les API externes VALD (ForceDecks, DynaMo, HumanTrak) et propose
// des valeurs pour les étapes du protocole KŌMØ Motion v3. RIEN n'est enregistré ici : la console iPad affiche
// les propositions, le praticien les vérifie et les enregistre (origine « vald_api »).
// - Réservé aux comptes praticiens membres actifs du centre (même règle que motion-live-test).
// - Le patient est retrouvé dans VALD par son code PULSE (HIRO-AAMMJJ-NN) : profil VALD nommé ou référencé
//   (externalId) avec ce code. Aucun nom n'est envoyé à VALD.
// - Identifiants VALD en secrets Supabase : VALD_CLIENT_ID, VALD_CLIENT_SECRET ; facultatifs : VALD_TENANT_ID,
//   VALD_REGION (euw par défaut), VALD_TOKEN_URL. Sans identifiants : { configured:false }, la console bascule en saisie.
// - Correspondance par nom de métrique (documentation VALD) : à valider sur les premières données réelles.
const U=Deno.env.get("SUPABASE_URL")??"",S=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";
const svc=createClient(U,S,{auth:{persistSession:false}});
const CLIENT_ID=Deno.env.get("VALD_CLIENT_ID")??"",CLIENT_SECRET=Deno.env.get("VALD_CLIENT_SECRET")??"";
const REGION=(Deno.env.get("VALD_REGION")??"euw").toLowerCase().replace(/[^a-z]/g,"")||"euw";
const TOKEN_URL=Deno.env.get("VALD_TOKEN_URL")??"https://security.valdperformance.com/connect/token";
const BASE={
 tenants:`https://prd-${REGION}-api-externaltenants.valdperformance.com`,
 profiles:`https://prd-${REGION}-api-externalprofile.valdperformance.com`,
 forcedecks:`https://prd-${REGION}-api-extforcedecks.valdperformance.com`,
 dynamo:`https://prd-${REGION}-api-extdynamo.valdperformance.com`,
 humantrak:`https://prd-${REGION}-api-externalhumantrakv2.valdperformance.com`
};
const ORIGINS=new Set(["https://pulse.komolongevity.com","https://komolongevity.com"]);
const MEMBER_ROLES=new Set(["owner","clinical_admin","physician","operator","coordinator"]);
const CODE_RE=/^[A-Z]{2,6}-\d{6}-\d{2}$/;
function cors(req:Request){
 const o=req.headers.get("origin")??"";
 const ok=ORIGINS.has(o)||/^https:\/\/komo-longevity-[a-z0-9-]+-rnnchpns-projects\.vercel\.app$/.test(o);
 return {"Access-Control-Allow-Origin":ok?o:"https://pulse.komolongevity.com","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin","Cache-Control":"no-store"};
}
const json=(req:Request,body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors(req),"Content-Type":"application/json; charset=utf-8"}});

let token:{value:string;exp:number}|null=null;
async function valdToken(){
 if(token&&token.exp>Date.now()+60000)return token.value;
 const r=await fetch(TOKEN_URL,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},signal:AbortSignal.timeout(15000),
  body:new URLSearchParams({grant_type:"client_credentials",client_id:CLIENT_ID,client_secret:CLIENT_SECRET,audience:"vald-api-external"}).toString()});
 if(!r.ok)throw new Error("vald_auth_"+r.status);
 const d=await r.json();
 token={value:String(d.access_token||""),exp:Date.now()+Number(d.expires_in||3600)*1000};
 if(!token.value)throw new Error("vald_auth_empty");
 return token.value;
}
async function vget(url:string){
 const r=await fetch(url,{headers:{Authorization:"Bearer "+await valdToken(),Accept:"application/json"},signal:AbortSignal.timeout(20000)});
 if(r.status===204||r.status===404)return null;
 if(!r.ok)throw new Error("vald_http_"+r.status+"_"+new URL(url).hostname.split(".")[0]);
 return await r.json();
}
const list=(x:any,...keys:string[])=>{if(Array.isArray(x))return x;for(const k of keys)if(Array.isArray(x?.[k]))return x[k];return [];};
const num=(x:unknown)=>typeof x==="number"&&Number.isFinite(x)?x:null;
const r1=(x:number,d=1)=>Math.round(x*10**d)/10**d;

// Profil VALD du patient : code PULSE dans le nom, l'identifiant externe ou l'identifiant de synchronisation.
async function findProfile(tenantId:string,code:string){
 const d=await vget(`${BASE.profiles}/profiles?TenantId=${encodeURIComponent(tenantId)}`);
 const all=list(d,"profiles","items");
 const norm=(s:unknown)=>String(s??"").toUpperCase().replace(/\s+/g,"");
 return all.find((p:any)=>[p.externalId,p.syncId,p.givenName,p.familyName,`${p.givenName??""}${p.familyName??""}`].some(v=>norm(v)===code||norm(v).includes(code)))||null;
}

// ── ForceDecks ──
let defs:Map<number,any>|null=null;
async function fdDefinitions(){
 if(defs)return defs;
 const d=await vget(`${BASE.forcedecks}/resultdefinitions`);
 defs=new Map(list(d,"resultDefinitions").map((x:any)=>[Number(x.resultId),x]));
 return defs;
}
type Agg={name:string;unit:string;limb:string;values:number[]};
async function fdTests(tenantId:string,profileId:string,from:string,to:string){
 const since=new Date(new Date(from).getTime()-864e5).toISOString();
 const d=await vget(`${BASE.forcedecks}/tests?tenantId=${tenantId}&modifiedFromUtc=${since}&profileId=${profileId}`);
 const tests=list(d,"tests").filter((t:any)=>t.recordedDateUtc>=from&&t.recordedDateUtc<to);
 const defsMap=await fdDefinitions().catch(()=>new Map());
 const out:any[]=[];
 for(const t of tests.slice(0,30)){
  const trials=list(await vget(`${BASE.forcedecks}/v2019q3/teams/${tenantId}/tests/${t.testId}/trials`));
  const agg=new Map<string,Agg>();
  for(const tr of trials)for(const res of list(tr.results)){
   const def=res.definition||{},meta=defsMap.get(Number(res.resultId))||{};
   const name=String(def.name||meta.resultName||res.resultId),scale=num(meta.resultUnitScaleFactor)??1;
   const v=num(res.value);if(v===null)continue;
   const limb=String(res.limb||tr.limb||"Trial");
   const key=name+"|"+limb;
   if(!agg.has(key))agg.set(key,{name,unit:String(meta.resultUnitName||def.unit||""),limb,values:[]});
   agg.get(key)!.values.push(v*scale);
  }
  out.push({testId:t.testId,type:String(t.testType||"").toUpperCase(),at:t.recordedDateUtc,weight:num(t.weight),
   attributes:list(t.attributes).map((a:any)=>String(a?.attributeValueName||a?.name||a||"")).join(" "),agg:[...agg.values()]});
 }
 return out;
}
const pick=(agg:Agg[],re:RegExp,limb:RegExp=/trial|both|none|^$/i,mode:"max"|"min"|"mean"="max")=>{
 const m=agg.filter(a=>re.test(a.name)&&limb.test(a.limb));if(!m.length)return null;
 const v=m[0].values;if(!v.length)return null;
 return mode==="max"?Math.max(...v):mode==="min"?Math.min(...v):v.reduce((s,x)=>s+x,0)/v.length;
};
// Unités : le facteur d'échelle VALD donne l'unité d'affichage (cm, ms, mm…). Garde-fous si une valeur arrive en SI.
const asCm=(x:number|null)=>x===null?null:x<2?r1(x*100):r1(x);
const asMs=(x:number|null)=>x===null?null:x<5?Math.round(x*1000):Math.round(x);
const asMm=(x:number|null)=>x===null?null:x<1?r1(x*1000):r1(x);

function mapForceDecks(tests:any[]){
 const P:Record<string,any>={};
 const when=(t:any)=>new Date(t.at).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Paris"});
 const weighed=tests.find(t=>num(t.weight));
 if(weighed)P.anthropometry={fields:{body_mass_kg:r1(weighed.weight)},source:"ForceDecks · pesée "+when(weighed),partial:true};
 const qs=tests.filter(t=>/^QS|QUIET/.test(t.type)).sort((a,b)=>a.at.localeCompare(b.at));
 const qsFields=(t:any,pre:string)=>{const f:Record<string,number>={};
  const ml=asMm(pick(t.agg,/CoP Range.*(Medial|ML)/i,/./,"mean")),ap=asMm(pick(t.agg,/CoP Range.*(Anterior|AP)/i,/./,"mean")),
   vel=asMm(pick(t.agg,/^Mean Velocity|CoP Mean Velocity/i,/./,"mean")),asym=pick(t.agg,/Mean Force.*Asym/i,/./,"mean");
  if(ml!==null)f[pre+"_cop_ml_mm"]=ml;if(ap!==null)f[pre+"_cop_ap_mm"]=ap;if(vel!==null)f[pre+"_velocity_mms"]=vel;
  if(pre==="fd_qs"&&asym!==null)f.fd_qs_asym_pct=r1(Math.abs(asym));
  return f;};
 const eo=qs.find(t=>!/closed/i.test(t.attributes))||qs[0],ec=qs.find(t=>/closed/i.test(t.attributes))||(qs.length>1?qs[1]:null);
 if(eo)P.fd_quiet_stand={fields:qsFields(eo,"fd_qs"),source:"ForceDecks · Quiet Stand "+when(eo),partial:true};
 if(ec&&ec!==eo)P.fd_quiet_stand_ec={fields:qsFields(ec,"fd_qsec"),source:"ForceDecks · Quiet Stand yeux fermés "+when(ec)};
 const sts=tests.find(t=>/STS|SIT/.test(t.type));
 if(sts){const f:Record<string,number>={};const tt=pick(sts.agg,/Time to Stand/i,/./,"mean"),a=pick(sts.agg,/Standing Force.*Asym|Asym/i,/./,"mean");
  if(tt!==null)f.fd_sts_time_to_stand_s=Math.round(tt*100)/100;if(a!==null)f.fd_sts_asym_pct=r1(Math.abs(a));
  P.fd_sts={fields:f,source:"ForceDecks · Sit to Stand "+when(sts),partial:true};}
 const cmj=tests.filter(t=>t.type==="CMJ");
 if(cmj.length){const t=cmj[cmj.length-1],f:Record<string,number>={};
  const h=asCm(pick(t.agg,/^Jump Height \(Imp-Mom\)$/i)),pw=pick(t.agg,/Peak Power \/ BM/i),rsi=pick(t.agg,/^RSI-modified/i);
  if(h!==null)f.cmj_height_cm=h;if(pw!==null)f.cmj_peak_power_wkg=r1(pw);if(rsi!==null)f.cmj_rsimod=Math.round(rsi*100)/100;
  P.fd_cmj={fields:f,source:"ForceDecks · CMJ "+when(t)};}
 const dj=tests.find(t=>t.type==="DJ"||/DROP/.test(t.type));
 if(dj){const f:Record<string,number>={};const rsi=pick(dj.agg,/^RSI \(JH \(Flight Time\)\/Contact Time\)/i),h=asCm(pick(dj.agg,/^Jump Height \(Flight Time\)$/i)),ct=asMs(pick(dj.agg,/^Contact Time$/i,/./,"min"));
  if(rsi!==null)f.dj_rsi=Math.round(rsi*100)/100;if(h!==null)f.dj_height_cm=h;if(ct!==null)f.dj_contact_ms=ct;
  P.fd_drop_jump={fields:f,source:"ForceDecks · Drop Jump "+when(dj),partial:true};}
 const slj=tests.filter(t=>t.type==="SLJ"||/SINGLE.?LEG.?JUMP/.test(t.type));
 if(slj.length){const f:Record<string,number>={};
  for(const t of slj){const l=asCm(pick(t.agg,/^Jump Height \(Imp-Mom\)$/i,/left/i)),r=asCm(pick(t.agg,/^Jump Height \(Imp-Mom\)$/i,/right/i));
   if(l!==null)f.slj_left_cm=Math.max(f.slj_left_cm??0,l);if(r!==null)f.slj_right_cm=Math.max(f.slj_right_cm??0,r);}
  P.fd_sl_jump={fields:f,source:"ForceDecks · Single Leg Jump"};}
 const sls=tests.filter(t=>/SLSB|SINGLE.?LEG.?STAND/.test(t.type));
 for(const t of sls){const side=/left/i.test(t.attributes)||t.agg.some((a:Agg)=>/left/i.test(a.limb))?"left":/right/i.test(t.attributes)||t.agg.some((a:Agg)=>/right/i.test(a.limb))?"right":null;
  if(!side)continue;const f:Record<string,number>={};
  const vel=asMm(pick(t.agg,/Mean Velocity/i,/./,"mean")),ml=asMm(pick(t.agg,/CoP Range.*(Medial|ML)/i,/./,"mean")),ap=asMm(pick(t.agg,/CoP Range.*(Anterior|AP)/i,/./,"mean"));
  if(vel!==null)f[`sls_${side}_velocity_mms`]=vel;if(ml!==null)f[`sls_${side}_cop_ml_mm`]=ml;if(ap!==null)f[`sls_${side}_cop_ap_mm`]=ap;
  P["unipodal_"+side]={fields:f,source:"ForceDecks · Single Leg Stand "+when(t),partial:true};}
 return P;
}

// ── DynaMo ──
async function dynamoTests(tenantId:string,profileId:string,from:string,to:string){
 const since=new Date(new Date(from).getTime()-864e5).toISOString();
 const out:any[]=[];
 for(let page=1;page<=4;page++){
  const d=await vget(`${BASE.dynamo}/v2022q2/teams/${tenantId}/tests?modifiedFromUtc=${since}&testFromUtc=${from}&testToUtc=${to}&athleteId=${profileId}&includeRepSummaries=true&page=${page}`);
  const items=list(d,"items");out.push(...items);
  if(!d||page>=Number(d.totalPages||1))break;
 }
 return out.filter((t:any)=>!t.athleteId||String(t.athleteId)===profileId);
}
function mapDynamo(tests:any[]){
 const P:Record<string,any>={};
 const TABLE:[RegExp,string,string,string][]=[
  [/(hand|grip)/i,"dynamo_grip","grip_left_n","grip_right_n"],
  [/knee.*extension/i,"dynamo_knee_ext","knee_ext_left_n","knee_ext_right_n"],
  [/knee.*flexion/i,"dynamo_knee_flex","knee_flex_left_n","knee_flex_right_n"],
  [/hip.*abduction/i,"dynamo_hip_abd","hip_abd_left_n","hip_abd_right_n"],
  [/hip.*flexion/i,"dynamo_hip_flex","hip_flex_left_n","hip_flex_right_n"],
  [/elbow.*flexion/i,"dynamo_elbow_flex","elbow_flex_left_n","elbow_flex_right_n"]];
 for(const t of tests){
  if(String(t.testCategory||"")!=="Strength")continue;
  const name=[t.bodyRegion,t.movement,t.position].filter(Boolean).join(" ");
  const row=TABLE.find(([re])=>re.test(name));if(!row)continue;
  const [,step,lk,rk]=row;const f:Record<string,number>=P[step]?.fields||{};
  for(const s of list(t.repetitionTypeSummaries)){
   const v=num(s.maxForceNewtons);if(v===null)continue;
   const k=s.laterality==="LeftSide"?lk:s.laterality==="RightSide"?rk:null;
   if(k)f[k]=Math.max(f[k]??0,r1(v));
  }
  if(Object.keys(f).length)P[step]={fields:f,source:"DynaMo · "+name};
 }
 return P;
}

// ── HumanTrak ──
async function humantrakTests(tenantId:string,profileId:string,from:string,to:string){
 let cursor=new Date(new Date(from).getTime()-864e5).toISOString();const out:any[]=[];
 for(let i=0;i<6;i++){
  const d=await vget(`${BASE.humantrak}/v2/tests-by-modified-date?TenantId=${tenantId}&ModifiedFromUtc=${encodeURIComponent(cursor)}`);
  const items=list(d,"tests","items");if(!items.length)break;
  out.push(...items.filter((t:any)=>String(t.profileId)===profileId&&String(t.startDateUtc||"")>=from&&String(t.startDateUtc||"")<to));
  const last=items[items.length-1]?.modifiedDateUtc;if(!last||last===cursor)break;cursor=last;
 }
 return out;
}
function htMetric(t:any,re:RegExp,side:"Left"|"Right"|null,agg:"max"|"min"|"avg"="max"){
 for(const g of list(t.metricGroups)){
  const nm=`${g.longName??""} ${g.shortName??""} ${g.code??""}`;
  if(!re.test(nm))continue;
  for(const m of list(g.summaryMeasurements)){
   if(side&&String(m.side||"").toLowerCase()!==side.toLowerCase())continue;
   const v=num(m.aggregates?.[agg]);if(v!==null)return r1(v);
  }
 }
 return null;
}
function mapHumanTrak(tests:any[]){
 const P:Record<string,any>={};
 const code=(t:any)=>String(t.testTypeCode||"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const set=(step:string,src:string,pairs:[string,number|null][])=>{const f:Record<string,number>={};for(const [k,v] of pairs)if(v!==null)f[k]=v;if(Object.keys(f).length)P[step]={fields:f,source:"HumanTrak · "+src};};
 for(const t of tests){
  const c=code(t);
  if(/dorsiflexion/.test(c))set("ht_dorsiflexion","Weight Bearing Dorsiflexion",[["ht_df_left_deg",htMetric(t,/dorsi|ankle/i,"Left")],["ht_df_right_deg",htMetric(t,/dorsi|ankle/i,"Right")]]);
  else if(/hipinternal/.test(c))P.ht_hip_rotation={fields:{...(P.ht_hip_rotation?.fields||{}),...Object.fromEntries([["ht_hip_ir_left_deg",htMetric(t,/internal|rotation/i,"Left")],["ht_hip_ir_right_deg",htMetric(t,/internal|rotation/i,"Right")]].filter(([,v])=>v!==null))},source:"HumanTrak · Seated Hip Rotation",partial:true};
  else if(/hipexternal/.test(c))P.ht_hip_rotation={fields:{...(P.ht_hip_rotation?.fields||{}),...Object.fromEntries([["ht_hip_er_left_deg",htMetric(t,/external|rotation/i,"Left")],["ht_hip_er_right_deg",htMetric(t,/external|rotation/i,"Right")]].filter(([,v])=>v!==null))},source:"HumanTrak · Seated Hip Rotation",partial:true};
  else if(/overheadsquat/.test(c))set("ht_overhead_squat","Overhead Squat",[["ohs_knee_left_deg",htMetric(t,/knee flexion/i,"Left")],["ohs_knee_right_deg",htMetric(t,/knee flexion/i,"Right")],
   ["ohs_trunk_deg",htMetric(t,/trunk|spine/i,null)],["ohs_valgus_left_deg",htMetric(t,/valgus|deviation/i,"Left")],["ohs_valgus_right_deg",htMetric(t,/valgus|deviation/i,"Right")],["ohs_shoulder_deg",htMetric(t,/shoulder flexion/i,null)]]);
  else if(/singlelegsquat/.test(c))set("ht_single_leg_squat","Single Leg Squat",[["slsq_knee_left_deg",htMetric(t,/knee flexion/i,"Left")],["slsq_knee_right_deg",htMetric(t,/knee flexion/i,"Right")],
   ["slsq_valgus_left_deg",htMetric(t,/valgus|deviation/i,"Left")],["slsq_valgus_right_deg",htMetric(t,/valgus|deviation/i,"Right")],
   ["slsq_pelvis_left_deg",htMetric(t,/hip balance|pelvi/i,"Left")],["slsq_pelvis_right_deg",htMetric(t,/hip balance|pelvi/i,"Right")]]);
  else if(/sittostand30|30secondsit|sts30/.test(c)){
   const n=list(t.repetitionCounts).reduce((s:number,x:any)=>s+(num(x.count)??0),0);
   if(n>0)P.sts={value:n,source:"HumanTrak · Sit to Stand 30 s"};
  }
  else if(/squat/.test(c))set("ht_squat","Squat",[["sq_knee_left_deg",htMetric(t,/knee flexion/i,"Left")],["sq_knee_right_deg",htMetric(t,/knee flexion/i,"Right")],
   ["sq_trunk_deg",htMetric(t,/trunk|spine/i,null)],["sq_valgus_left_deg",htMetric(t,/valgus|deviation/i,"Left")],["sq_valgus_right_deg",htMetric(t,/valgus|deviation/i,"Right")]]);
  else if(/custom|marche|gait/.test(c)||list(t.metricGroups).some((g:any)=>/oscillation|fin d.appui/i.test(`${g.longName} ${g.shortName}`)))
   set("ht_gait","Marche de profil (test personnalisé)",[["htg_hip_ext_left_deg",htMetric(t,/appui|hip/i,"Left","avg")],["htg_hip_ext_right_deg",htMetric(t,/appui|hip/i,"Right","avg")],
    ["htg_knee_left_deg",htMetric(t,/oscillation|knee/i,"Left","avg")],["htg_knee_right_deg",htMetric(t,/oscillation|knee/i,"Right","avg")]]);
 }
 return P;
}

Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors(req)});
 if(req.method!=="POST")return json(req,{error:"method_not_allowed"},405);
 const jwt=(req.headers.get("Authorization")??"").replace(/^Bearer\s+/i,"");
 if(!jwt)return json(req,{error:"unauthorized"},401);
 const {data:u,error:ue}=await svc.auth.getUser(jwt);const user=u?.user;
 if(ue||!user)return json(req,{error:"unauthorized"},401);
 let b:any={};try{b=await req.json()}catch{return json(req,{error:"invalid_json"},400)}
 const orgId=String(b.organization_id??"");
 const [{data:role},{data:member}]=await Promise.all([
  svc.from("account_roles").select("role").eq("user_id",user.id).maybeSingle(),
  svc.from("organization_members").select("role,status").eq("organization_id",orgId).eq("user_id",user.id).eq("status","active").maybeSingle()]);
 if(!["admin","professional"].includes(role?.role??"")||!member||!MEMBER_ROLES.has(member.role))return json(req,{error:"operator_access_required"},403);
 const configured=!!(CLIENT_ID&&CLIENT_SECRET);
 if(b.action==="status")return json(req,{ok:true,configured,region:REGION});
 if(b.action!=="fetch")return json(req,{error:"unknown_action"},400);
 if(!configured)return json(req,{ok:true,configured:false});
 const code=String(b.patient_code??"").trim().toUpperCase();
 if(!CODE_RE.test(code))return json(req,{error:"patient_code_required"},422);
 const {data:patient}=await svc.from("patients").select("id").eq("organization_id",orgId).or(`research_subject_code.eq.${code},last_name.eq.${code}`).neq("status","archived").limit(1).maybeSingle();
 if(!patient)return json(req,{error:"patient_not_in_center"},404);
 const day=/^\d{4}-\d{2}-\d{2}$/.test(String(b.date??""))?String(b.date):new Date().toLocaleDateString("en-CA",{timeZone:"Europe/Paris"});
 // Journée de Paris en UTC (marge de 2 h de chaque côté pour l'heure d'été ou d'hiver).
 const from=new Date(new Date(day+"T00:00:00Z").getTime()-2*3600e3).toISOString(),to=new Date(new Date(day+"T00:00:00Z").getTime()+26*3600e3).toISOString();
 try{
  let tenants:string[]=[];
  const envTenant=Deno.env.get("VALD_TENANT_ID")??"";
  if(envTenant)tenants=[envTenant];
  else tenants=list(await vget(`${BASE.tenants}/tenants`),"tenants").map((t:any)=>String(t.id||t.tenantId)).filter(Boolean);
  for(const tenantId of tenants){
   const profile=await findProfile(tenantId,code);
   if(!profile)continue;
   const profileId=String(profile.profileId||profile.id);
   const [fd,dy,ht]=await Promise.all([
    fdTests(tenantId,profileId,from,to).catch(e=>({error:String(e.message||e)})),
    dynamoTests(tenantId,profileId,from,to).catch(e=>({error:String(e.message||e)})),
    humantrakTests(tenantId,profileId,from,to).catch(e=>({error:String(e.message||e)}))]);
   const ok=(x:any)=>Array.isArray(x)?x:[];
   const proposals={...mapForceDecks(ok(fd)),...mapDynamo(ok(dy)),...mapHumanTrak(ok(ht))};
   return json(req,{ok:true,configured:true,day,found:{forcedecks:ok(fd).length,dynamo:ok(dy).length,humantrak:ok(ht).length},
    errors:[fd,dy,ht].filter((x:any)=>x&&!Array.isArray(x)).map((x:any)=>x.error),
    tests:[...ok(fd).map((t:any)=>({device:"ForceDecks",type:t.type,at:t.at})),...ok(dy).map((t:any)=>({device:"DynaMo",type:[t.bodyRegion,t.movement].join(" "),at:t.startTimeUTC})),
     ...ok(ht).map((t:any)=>({device:"HumanTrak",type:t.testTypeCode,at:t.startDateUtc}))],proposals});
  }
  return json(req,{ok:true,configured:true,day,profile_found:false,proposals:{}});
 }catch(e){
  return json(req,{ok:false,configured:true,error:String((e as Error).message||e).slice(0,80)},502);
 }
});
