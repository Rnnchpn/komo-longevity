// KŌMØ Réseau — bilan délégué (07/12/2026).
// Un opérateur certifié réalise le bilan standard dans un centre partenaire, avec la valise ; le référent KŌMØ
// revoit le dossier à distance et échange avec le patient en visioconférence.
// Tout est dérivé du protocole standardisé — motion-protocol.mjs — : aucune étape, consigne ou borne recopiée.
// Aucune interprétation diagnostique : les signalements portent sur la complétude et la qualité des mesures.
import {PROTOCOL,TRACKS,STATIONS,stepsForTrack,stepById,outOfTrack,plausibilityWarnings,symmetry,skipReasonLabel}
 from '../motion-protocol.mjs?v=20261203-consultation-3d';

// Norme du réseau : le parcours « Longévité locomotrice », sans HumanTrak, tient dans une valise.
export const NETWORK_STANDARD=Object.freeze({
 track:'locomotor_longevity',
 protocol_code:PROTOCOL.code,
 protocol_version:PROTOCOL.version,
 checklist_version:'VALISE_V1'
});

// Contrôle de la valise, avant le premier bilan de la journée. Les clés sont aussi listées dans la migration
// supabase/migrations/20261207120000_network_delegated_bilan.sql (un test vérifie qu'elles sont identiques).
export const VALISE_CHECKLIST=Object.freeze([
 {key:'forcedecks_zero',station:'B',label:'ForceDecks Mini × 2 : connectées, à plat sur un sol dur, tare faite',
  detail:'App ForceDecks ouverte sur le compte du centre. Les deux plateformes affichent 0 à vide.'},
 {key:'forcedecks_mass_check',station:'B',label:'Pesée de contrôle : écart ≤ 1 kg avec la masse de référence du centre',
  detail:'Même masse de référence chaque jour (ou l’opérateur pesé sur la balance de référence).'},
 {key:'dynamo_ready',station:'A',label:'DynaMo Plus chargé et connecté, poignée de préhension et pad présents',
  detail:'App DynaMo ouverte, unité affichée connue (N ou kg).'},
 {key:'vald_apps',station:null,label:'Apps VALD synchronisées, aucun test de la veille en attente d’envoi',
  detail:'Les profils patients sont créés sous leur code PULSE, jamais sous leur nom.'},
 {key:'walkway_4m',station:'C',label:'Couloir de 4 m balisé, sol non glissant, zone d’élan et d’arrêt dégagée',
  detail:'Repères de départ et d’arrivée visibles ; mètre ruban vérifié.'},
 {key:'chair_table',station:'A',label:'Table d’examen stable et chaise de 43 cm sans accoudoirs contre le mur',
  detail:'Assis au bord de la table, les pieds du patient ne touchent pas le sol.'},
 {key:'photo_setup',station:'P',label:'Photographie posturale : fond uni, repères au sol, iPad à hauteur du bassin',
  detail:'Distance fixe, corps entier visible, lumière sans contre-jour.'},
 {key:'ipad_visio',station:null,label:'iPad chargé, PULSE connecté, caméra et micro autorisés pour la visio',
  detail:'Réseau du centre testé : la visio avec le référent doit pouvoir démarrer à la fin du bilan.'},
 {key:'safety_zone',station:null,label:'Zone dégagée, appui à portée de main, procédure d’urgence du centre connue',
  detail:'Un mur ou un dossier à portée pour les équilibres ; trousse de secours et numéro d’urgence affichés.'}
]);
export const VALISE_KEYS=VALISE_CHECKLIST.map(x=>x.key);

// Une étape est réalisée avec le matériel déclaré par le protocole ; la valise ne contient que ce qui sert au parcours.
const DEVICE_USE={
 humantrak:steps=>steps.some(s=>s.block==='H'||/^ht_/.test(s.id)),
 box:steps=>steps.some(s=>s.id==='fd_drop_jump'),
 stopwatch:steps=>steps.some(s=>s.block==='C'||s.kind==='count')
};
// Installation des stations pour le parcours du réseau : les textes communs du protocole (STATIONS) citent HumanTrak,
// les sauts, la box et les étapes d'autres parcours. Ceux-ci reprennent les consignes des étapes de ce parcours.
const NETWORK_PLACE={locomotor_longevity:{
 A:'Patient assis au bord de la table d’examen, du début à la fin de la station : préhension, extension puis flexion de genou, '+
  'abduction puis flexion de hanche. App DynaMo ouverte, profil au code PULSE.',
 B:'Chaise de 43 cm sans accoudoirs contre le mur, plateformes juste devant, un appui (mur ou dossier) à portée de main. '+
  'Pesée et taille, équilibre debout yeux ouverts puis yeux fermés, Sit to Stand, puis appui sur un pied. App ForceDecks ouverte, profil au code PULSE.',
 C:'Couloir droit et dégagé : ligne de départ à 0 m, ligne d’arrivée à 4 m, un repère 2 m plus loin pour que le patient ne ralentisse pas avant l’arrivée. '+
  'Chaussage et aide de marche identiques au début du bilan.'
}};
export function valiseInventory(track=NETWORK_STANDARD.track){
 const steps=stepsForTrack(track);
 const devices=PROTOCOL.device_set.filter(d=>(DEVICE_USE[d.id]||(()=>true))(steps))
  .map(d=>({id:d.id,label:d.label,count:d.count}));
 const stations=[...new Set(steps.map(s=>s.block))].filter(k=>STATIONS[k])
  .map(k=>({id:k,label:STATIONS[k].label,place:NETWORK_PLACE[track]?.[k]||STATIONS[k].place,steps:steps.filter(s=>s.block===k).map(s=>s.id)}));
 return {track,track_label:TRACKS[track]?.label||track,duration:TRACKS[track]?.duration||'',devices,stations,
  excluded:PROTOCOL.device_set.filter(d=>!devices.some(x=>x.id===d.id)).map(d=>d.label)};
}

export function valiseCheckPassed(items){
 return !!items&&VALISE_KEYS.every(k=>items[k]===true);
}

// Le patient doit savoir que le référent revoit ses résultats à distance et peut lui parler en visio.
// Le consentement du protocole (KOMO_CONSENT_V2) ne le couvre pas encore : l'opérateur l'atteste à la transmission.
export const REMOTE_REVIEW_ATTESTATION='Le patient a été informé que ses résultats sont revus à distance par le référent KŌMØ, '+
 'qui peut échanger avec lui en visioconférence (sans enregistrement), et il l’a accepté.';

const LSI_ATTENTION=80;
const ATTENTION_SKIPS=new Set(['safety','pain']);
const RETEST_SKIPS=new Set(['technical_error','device_unavailable']);

// Résumé de revue : complétude, mesures à vérifier, écarts gauche/droite, motifs de non-réalisation.
// « block » empêche la transmission ; « warn » et « info » guident le référent.
export function reviewSummary(progress,network=NETWORK_STANDARD){
 const p=progress&&typeof progress==='object'?progress:{};
 const results=p.results&&typeof p.results==='object'?p.results:{};
 const track=p.protocol?.track||null,version=p.protocol?.version||null;
 const flags=[];
 const flag=(level,code,message,step=null)=>flags.push({level,code,message,...(step?{step}:{})});
 if(track!==network.track)
  flag('block','track_not_standard','Parcours « '+(TRACKS[track]?.label||track||'inconnu')+' » : la norme du réseau est « '+TRACKS[network.track].label+' ».');
 if(version!==network.protocol_version)
  flag('block','protocol_version_mismatch','Protocole '+(version||'inconnu')+' : le réseau applique la version '+network.protocol_version+'.');
 if(p.safety_confirmed!==true)flag('block','safety_not_confirmed','Les questions de sécurité n’ont pas été confirmées avant les tests.');
 const steps=stepsForTrack(TRACKS[track]?track:network.track).map(step=>{
  const r=results[step.id];
  const base={id:step.id,title:step.title,station:step.block,station_label:STATIONS[step.block]?.label||step.block};
  if(!r||(r.status!=='done'&&r.status!=='skipped')){
   flag('block','step_missing','Étape non saisie : '+step.title+'.',step.id);
   return {...base,status:'missing',warnings:[],symmetry:null};
  }
  if(r.status==='skipped'){
   if(outOfTrack(r))return {...base,status:'out_of_track',warnings:[],symmetry:null};
   if(ATTENTION_SKIPS.has(r.reason))flag('warn','attention_skip',step.title+' : non réalisé · '+skipReasonLabel(r.reason)+'.',step.id);
   else if(RETEST_SKIPS.has(r.reason))flag('warn','retest_possible',step.title+' : non réalisé · '+skipReasonLabel(r.reason)+' — reprise possible.',step.id);
   else flag('info','skipped',step.title+' : non réalisé · '+skipReasonLabel(r.reason)+'.',step.id);
   return {...base,status:'skipped',reason:r.reason,reason_label:skipReasonLabel(r.reason),note:r.note||'',warnings:[],symmetry:null};
  }
  const fields=r.fields&&typeof r.fields==='object'?r.fields:{};
  const warnings=plausibilityWarnings(step.id,fields);
  for(const w of warnings)flag('warn','plausibility',step.title+' : '+w,step.id);
  const sym=Array.isArray(step.pair)?symmetry(fields[step.pair[0]],fields[step.pair[1]]):null;
  if(sym&&sym.lsi_pct<LSI_ATTENTION)
   flag('info','asymmetry',step.title+' : écart gauche/droite de '+Math.round(100-sym.lsi_pct)+' % (côté le plus faible : '+
    (sym.weaker_side==='left'?'gauche':'droit')+') — à vérifier en revue.',step.id);
  return {...base,status:'done',fields,derived:r.derived||{},source:r.source||null,note:r.note||'',warnings,symmetry:sym};
 });
 const counted=steps.filter(s=>s.status!=='out_of_track');
 const counts={expected:counted.length,done:counted.filter(s=>s.status==='done').length,
  skipped:counted.filter(s=>s.status==='skipped').length,missing:counted.filter(s=>s.status==='missing').length};
 const retest=[...new Set(flags.filter(f=>f.step&&(f.code==='plausibility'||f.code==='retest_possible')).map(f=>f.step))];
 return {track,protocol_version:version,steps,counts,flags,retest_candidates:retest,
  ready:!flags.some(f=>f.level==='block'),
  vald_confirmed:counted.filter(s=>s.source==='vald_api_confirmed').length};
}

// Ce qui est transmis avec le bilan : uniquement des comptes et des codes, jamais de valeur de mesure.
export function submissionSummary(summary){
 return {counts:summary.counts,ready:summary.ready,vald_confirmed:summary.vald_confirmed,
  flags:summary.flags.map(f=>({level:f.level,code:f.code,...(f.step?{step:f.step}:{})})).slice(0,60)};
}

// Certification de l'opérateur dans le réseau.
export const CERTIFICATION_LABELS={none:'Non inscrit',training:'En formation',certified:'Certifié',expired:'Certification expirée',
 suspended:'Suspendu',outdated:'À recertifier (nouvelle version du protocole)'};
export function certificationState(cert,network={},now=new Date()){
 const required=network.supervised_bilans_required??5;
 if(!cert)return {status:'none',canSubmit:false,mode:null,remaining:required,required};
 const remaining=Math.max(0,required-(cert.supervised_validated||0));
 if(cert.status==='suspended')return {status:'suspended',canSubmit:false,mode:null,remaining,required};
 if(cert.status==='training')return {status:'training',canSubmit:true,mode:'supervised',remaining,required};
 if(cert.status==='certified'){
  if(network.protocol_version&&cert.protocol_version!==network.protocol_version)
   return {status:'outdated',canSubmit:false,mode:null,remaining,required};
  if(cert.expires_at&&new Date(cert.expires_at)<=now)return {status:'expired',canSubmit:false,mode:null,remaining,required};
  return {status:'certified',canSubmit:true,mode:'certified',remaining:0,required};
 }
 return {status:'none',canSubmit:false,mode:null,remaining,required};
}

export const REVIEW_STATUS={
 submitted:'Transmis · en attente du référent',in_review:'En revue',validated:'Validé par le référent',
 retest_requested:'Reprise demandée',referred:'Orienté vers un médecin'
};
export const REVIEW_DECISIONS=[
 ['validated','Valider le bilan','Le rapport peut être remis au patient.'],
 ['retest_requested','Demander une reprise','L’opérateur refait les étapes cochées puis retransmet le bilan.'],
 ['referred','Orienter vers un médecin','Le bilan est arrêté ; le motif est transmis au centre.']
];

export function ageAt(birthDate,at=new Date()){
 if(!birthDate)return null;
 const b=new Date(birthDate+'T00:00:00Z'),d=new Date(at);
 if(Number.isNaN(b.getTime())||Number.isNaN(d.getTime()))return null;
 let age=d.getUTCFullYear()-b.getUTCFullYear();
 const m=d.getUTCMonth()-b.getUTCMonth();
 if(m<0||(m===0&&d.getUTCDate()<b.getUTCDate()))age--;
 return age;
}

export const stepTitle=id=>stepById(id)?.title||id;
