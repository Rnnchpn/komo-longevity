import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
// Création d'un dossier patient par un professionnel du centre (version en production, v8 : téléphone facultatif).
// Centre "production_enabled" : dossier réel (health_data) avec prénom, nom, date de naissance, e-mail et code
// HIRO-AAMMJJ-NN (research_subject_code, utilisé dans VALD et sur la feuille de mesures). Centre "test_only" : dossier fictif.
const U=Deno.env.get("SUPABASE_URL")??"",A=Deno.env.get("SUPABASE_ANON_KEY")??"",S=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";
const ORIGINS=new Set(["https://pulse.komolongevity.com","https://komolongevity.com"]);
const ELIGIBLE_ROLES=new Set(["owner","clinical_admin","physician","operator","coordinator"]);
const SEX_VALUES=new Set(["female","male","intersex","unknown","not_stated"]);
function cors(req:Request){
 const origin=req.headers.get("origin")??"";
 return {"Access-Control-Allow-Origin":ORIGINS.has(origin)?origin:"https://pulse.komolongevity.com",
  "Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
}
function json(req:Request,body:unknown,status=200){
 return new Response(JSON.stringify(body),{status,headers:{...cors(req),"Content-Type":"application/json; charset=utf-8"}});
}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors(req)});
 if(req.method!=="POST")return json(req,{error:"method_not_allowed"},405);
 const token=(req.headers.get("Authorization")??"").replace(/^Bearer\s+/i,"");
 if(!token)return json(req,{error:"unauthorized"},401);
 const uc=createClient(U,A,{global:{headers:{Authorization:`Bearer ${token}`}},auth:{persistSession:false}});
 const svc=createClient(U,S,{auth:{persistSession:false}});
 const userResult=await uc.auth.getUser(token),actor=userResult.data?.user;
 if(userResult.error||!actor)return json(req,{error:"unauthorized"},401);
 let body:any={};
 try{body=await req.json()}catch{return json(req,{error:"invalid_json"},400)}
 if(String(body.action??"create")!=="create")return json(req,{error:"unknown_action"},400);
 const organizationId=String(body.organization_id??"").trim();
 const firstName=String(body.first_name??"").trim().slice(0,100),lastName=String(body.last_name??"").trim().slice(0,100);
 const birthDate=String(body.birth_date??"").trim(),sexAtBirth=String(body.sex_at_birth??"").trim();
 const code=String(body.research_subject_code??"").trim().toUpperCase(),email=String(body.email??"").trim().toLowerCase().slice(0,200);
 // Téléphone (02/12/2026, inscription iPad) : facultatif, chiffres, espaces, +, points et tirets uniquement.
 const phone=String(body.phone??"").trim().slice(0,30);
 if(phone&&!/^\+?[0-9 .()-]{6,30}$/.test(phone))return json(req,{error:"invalid_patient_phone"},400);
 if(!organizationId||!firstName||!lastName||!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)||!SEX_VALUES.has(sexAtBirth))
  return json(req,{error:"invalid_patient_fields"},400);
 if(code&&!/^[A-Z]{2,6}-\d{6}-\d{2}$/.test(code))return json(req,{error:"invalid_patient_code"},400);
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return json(req,{error:"invalid_patient_email"},400);
 const [roleResult,membershipResult,orgResult]=await Promise.all([
  svc.from("account_roles").select("role").eq("user_id",actor.id).maybeSingle(),
  svc.from("organization_members").select("role,status,access_scope").eq("organization_id",organizationId).eq("user_id",actor.id).eq("status","active").maybeSingle(),
  svc.from("organizations").select("id,name,status,clinical_data_status").eq("id",organizationId).maybeSingle()
 ]);
 if(roleResult.error)return json(req,{error:"role_check_failed",detail:roleResult.error.message},500);
 if(membershipResult.error)return json(req,{error:"membership_check_failed",detail:membershipResult.error.message},500);
 if(orgResult.error)return json(req,{error:"organization_check_failed",detail:orgResult.error.message},500);
 const accountRole=roleResult.data?.role??"member",isAdmin=accountRole==="admin",membership=membershipResult.data,org=orgResult.data;
 if(!["professional","admin"].includes(accountRole))return json(req,{error:"professional_required"},403);
 if(!org||org.status!=="active")return json(req,{error:"active_organization_required"},409);
 if(!["test_only","production_enabled"].includes(org.clinical_data_status))return json(req,{error:"center_data_status_unavailable"},409);
 if(!isAdmin&&(!membership||!ELIGIBLE_ROLES.has(membership.role)))return json(req,{error:"patient_create_scope_required"},403);
 // Un même code dossier ne peut exister deux fois dans un centre (double appui, deux postes).
 if(code){
  const [byCode,legacy]=await Promise.all([
   svc.from("patients").select("id").eq("organization_id",organizationId).eq("research_subject_code",code).neq("status","archived").limit(1).maybeSingle(),
   svc.from("patients").select("id").eq("organization_id",organizationId).eq("last_name",code).neq("status","archived").limit(1).maybeSingle()]);
  if(byCode.data||legacy.data)return json(req,{error:"patient_code_exists"},409);
 }else{
  const duplicate=await svc.from("patients").select("id").eq("organization_id",organizationId).eq("first_name",firstName)
   .eq("last_name",lastName).neq("status","archived").limit(1).maybeSingle();
  if(duplicate.data&&/^[A-Z]{2,6}-\d{6}-\d{2}$/.test(lastName))return json(req,{error:"patient_code_exists"},409);
 }
 const externalReference=`POC-${Date.now()}-${crypto.randomUUID().slice(0,8)}`,now=new Date().toISOString();
 const classification=org.clinical_data_status==="test_only"?"synthetic":"health_data";
 const patientInsert=await svc.from("patients").insert({organization_id:organizationId,external_reference:externalReference,
  first_name:firstName,last_name:lastName,birth_date:birthDate,sex_at_birth:sexAtBirth,locale:"fr-FR",status:"active",
  research_subject_code:code||null,email:email||null,phone:phone||null,
  created_by:actor.id,data_classification:classification,
  synthetic_attested_at:classification==="synthetic"?now:null,synthetic_attested_by:classification==="synthetic"?actor.id:null
 }).select("*").single();
 if(patientInsert.error)return json(req,{error:"patient_create_failed",detail:patientInsert.error.message},500);
 const patient=patientInsert.data;
 if(membership&&ELIGIBLE_ROLES.has(membership.role)){
  // Le trigger patients_assign_creator affecte déjà le créateur à son dossier.
  // On n'ajoute l'affectation que si elle manque : un doublon n'est jamais une erreur.
  const existing=await svc.from("patient_care_assignments").select("id").eq("patient_id",patient.id)
   .eq("professional_user_id",actor.id).eq("status","active").maybeSingle();
  if(!existing.data){
   const assignmentRole=membership.role==="physician"?"clinical_practitioner":membership.role==="operator"?"motion_operator":
    membership.role==="coordinator"?"coordinator":"primary";
   const assignment=await svc.from("patient_care_assignments").insert({organization_id:organizationId,patient_id:patient.id,
    professional_user_id:actor.id,assignment_role:assignmentRole,access_scope:membership.access_scope==="clinical"?"clinical":"motion",
    status:"active",source:"patient_created",assigned_by:actor.id,assigned_at:now});
   if(assignment.error&&assignment.error.code!=="23505"){
    await svc.from("patients").delete().eq("id",patient.id);
    return json(req,{error:"patient_assignment_failed",detail:assignment.error.message},500);
   }
  }
 }
 return json(req,{ok:true,patient,organization:{id:org.id,name:org.name}});
});
