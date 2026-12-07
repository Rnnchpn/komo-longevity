// KŌMØ Motion v3 — profil Performance (02/12/2026).
// Lit les résultats des parcours Performance et Complet : puissance et réactivité (ForceDecks), symétries gauche-droite
// (DynaMo, ForceDecks, HumanTrak), rapport ischio-jambiers / quadriceps, contrôle du mouvement (HumanTrak).
// Aucun score composite. Les zones ne sont pas des diagnostics : elles hiérarchisent le travail, validé par le praticien.
// Repères : symétrie ≥ 90 % (critère usuel de retour au sport, côté faible / côté fort) ; 85 % et moins = priorité.
// Les hauteurs de saut, le RSI et les angles n'ont pas de seuil universel : suivi personnel, d'un bilan à l'autre.
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const fr=(x,d=1)=>finite(x)?(Math.round(x*10**d)/10**d).toFixed(d).replace('.',','):'—';
const done=(r,id)=>r?.[id]?.status==='done'?r[id]:null;
const F=(r,id,k)=>{const x=done(r,id)?.fields?.[k];return finite(x)?x:null};
export const PERFORMANCE_VERSION='KOMO_PERFORMANCE_PROFILE_V1';
export const LSI_SOLID=90,LSI_PRIORITY=85;
const lsiZone=v=>v===null?'missing':v<=LSI_PRIORITY?'priority':v<LSI_SOLID?'consolidate':'solid';
function lsi(l,r){
 if(!finite(l)||!finite(r)||l<=0||r<=0)return null;
 return {lsi:Math.round(1000*Math.min(l,r)/Math.max(l,r))/10,weaker:l<r?'left':r<l?'right':'balanced',left:l,right:r};
}
const sideFr=s=>s==='left'?'gauche':s==='right'?'droite':'équilibré';

// Paires gauche/droite suivies en symétrie (ordre d'affichage du rapport).
export const PAIRS=[
 {id:'grip',label:'Préhension',step:'dynamo_grip',l:'grip_left_n',r:'grip_right_n',unit:'N',region:'hand'},
 {id:'knee_ext',label:'Extension de genou',step:'dynamo_knee_ext',l:'knee_ext_left_n',r:'knee_ext_right_n',unit:'N',region:'thigh_front'},
 {id:'knee_flex',label:'Flexion de genou',step:'dynamo_knee_flex',l:'knee_flex_left_n',r:'knee_flex_right_n',unit:'N',region:'thigh_back'},
 {id:'hip_abd',label:'Abduction de hanche',step:'dynamo_hip_abd',l:'hip_abd_left_n',r:'hip_abd_right_n',unit:'N',region:'hip'},
 {id:'hip_flex',label:'Flexion de hanche',step:'dynamo_hip_flex',l:'hip_flex_left_n',r:'hip_flex_right_n',unit:'N',region:'hip'},
 {id:'elbow',label:'Flexion du coude',step:'dynamo_elbow_flex',l:'elbow_flex_left_n',r:'elbow_flex_right_n',unit:'N',region:'arm'},
 {id:'slj',label:'Saut sur une jambe',step:'fd_sl_jump',l:'slj_left_cm',r:'slj_right_cm',unit:'cm',region:'leg'},
 {id:'df',label:'Dorsiflexion de cheville',step:'ht_dorsiflexion',l:'ht_df_left_deg',r:'ht_df_right_deg',unit:'°',region:'ankle',angle:true},
 {id:'hip_ir',label:'Rotation interne de hanche',step:'ht_hip_rotation',l:'ht_hip_ir_left_deg',r:'ht_hip_ir_right_deg',unit:'°',region:'hip',angle:true},
 {id:'hip_er',label:'Rotation externe de hanche',step:'ht_hip_rotation',l:'ht_hip_er_left_deg',r:'ht_hip_er_right_deg',unit:'°',region:'hip',angle:true},
 {id:'gait_knee',label:'Marche · flexion du genou',step:'ht_gait',l:'htg_knee_left_deg',r:'htg_knee_right_deg',unit:'°',region:'knee',angle:true},
 {id:'slsq_depth',label:'Squat une jambe · profondeur',step:'ht_single_leg_squat',l:'slsq_knee_left_deg',r:'slsq_knee_right_deg',unit:'°',region:'knee',angle:true}
];
// Symétries mesurées, avec la zone : force et saut en %, angles en écart de degrés (5° = à surveiller, 10° = priorité).
export function symmetries(results={}){
 const out=[];
 for(const p of PAIRS){
  const s=lsi(F(results,p.step,p.l),F(results,p.step,p.r));if(!s)continue;
  const gap=Math.abs(s.left-s.right);
  const zone=p.angle?(gap>=10?'priority':gap>=5?'consolidate':'solid'):lsiZone(s.lsi);
  out.push({...p,...s,gap:Math.round(gap*10)/10,zone,
   text:p.angle?fr(gap,0)+'° d’écart'+(s.weaker==='balanced'?'':' · moins mobile à '+sideFr(s.weaker)):
    fr(s.lsi,0)+' %'+(s.weaker==='balanced'?' · équilibré':' · côté faible : '+sideFr(s.weaker))});
 }
 return out;
}
function measure(label,value,unit,zone,reference){return {label,value,unit,zone,reference}}
const worst=(...z)=>{const rank={priority:3,consolidate:2,solid:1,follow:0,missing:-1};return z.filter(Boolean).sort((a,b)=>rank[b]-rank[a])[0]||'missing'};

export function assessPerformance(results={},profile={}){
 const mass=F(results,'anthropometry','body_mass_kg');
 // Puissance et réactivité
 const cmjH=F(results,'fd_cmj','cmj_height_cm'),cmjP=F(results,'fd_cmj','cmj_peak_power_wkg'),cmjR=F(results,'fd_cmj','cmj_rsimod'),cmjA=F(results,'fd_cmj','cmj_asym_pct');
 const djR=F(results,'fd_drop_jump','dj_rsi'),djH=F(results,'fd_drop_jump','dj_height_cm'),djC=F(results,'fd_drop_jump','dj_contact_ms');
 const djBox=done(results,'fd_drop_jump')?.fields?.dj_box||null;
 // Réserve élastique : hauteur du drop jump / hauteur du CMJ (> 1 = l'athlète réutilise bien l'énergie de la chute).
 const elastic=cmjH&&djH?Math.round(100*djH/cmjH)/100:null;
 const power={id:'power',name:'Puissance et réactivité',zone:[cmjH,cmjP,djR].some(x=>x!==null)?'follow':'missing',
  why:'La hauteur et la puissance du saut traduisent la capacité à produire de la force vite ; le RSI du drop jump, la réactivité du tendon et du pied. On les suit d’un bilan à l’autre, dans les mêmes conditions de fraîcheur.',
  measures:[measure('Saut vertical (CMJ) · hauteur',cmjH===null?null:fr(cmjH,1),'cm',cmjH===null?'missing':'follow','suivi personnel'),
   measure('CMJ · puissance maximale',cmjP===null?null:fr(cmjP,1),'W/kg',cmjP===null?'missing':'follow','rapportée au poids · suivi personnel'),
   measure('CMJ · RSI modifié',cmjR===null?null:fr(cmjR,2),'m/s',cmjR===null?'missing':'follow','hauteur ÷ temps de contraction · suivi personnel'),
   measure('Drop jump · RSI',djR===null?null:fr(djR,2),'m/s',djR===null?'missing':'follow',(djBox?'box '+djBox+' cm · ':'')+(djC===null?'':'contact '+fr(djC,0)+' ms · ')+'suivi personnel'),
   measure('Réserve élastique (drop jump ÷ CMJ)',elastic===null?null:fr(elastic,2),'×',elastic===null?'missing':'follow','au-dessus de 1 : bonne réutilisation de l’énergie')]};
 // Symétries
 const sym=symmetries(results);
 const forceSym=sym.filter(s=>!s.angle);
 const asymCmj=cmjA===null?null:{label:'CMJ · asymétrie d’impulsion',value:cmjA,zone:cmjA>15?'priority':cmjA>10?'consolidate':'solid'};
 const symZone=worst(...sym.map(s=>s.zone),asymCmj?.zone);
 const weakest=forceSym.slice().sort((a,b)=>a.lsi-b.lsi)[0]||null;
 const symmetry={id:'perf_symmetry',name:'Symétrie gauche-droite',zone:sym.length||asymCmj?symZone:'missing',
  why:'Un côté nettement plus faible ou plus raide concentre les contraintes : c’est l’un des signaux de blessure les plus suivis en sport. L’objectif usuel est un côté faible à au moins 90 % du côté fort.',
  measures:[...sym.map(s=>measure(s.label,s.angle?fr(s.gap,0):fr(s.lsi,0),s.angle?'° d’écart':'%',s.zone,
    s.angle?'écart à surveiller dès 5°':'côté faible / côté fort · repère 90 %')),
   ...(asymCmj?[measure(asymCmj.label,fr(asymCmj.value,1),'%',asymCmj.zone,'repère : 10 %')]:[])]};
 // Ischio-jambiers / quadriceps (isométrique assis à 90°)
 const hq=['left','right'].map(side=>{const q=F(results,'dynamo_knee_ext','knee_ext_'+side+'_n'),h=F(results,'dynamo_knee_flex','knee_flex_'+side+'_n');
  return q&&h?{side,ratio:Math.round(100*h/q)/100}:null}).filter(Boolean);
 const hqLow=hq.filter(x=>x.ratio<0.5);
 const balance={id:'hq',name:'Équilibre ischio-jambiers / quadriceps',zone:hq.length?(hqLow.length?'consolidate':'follow'):'missing',
  why:'Des ischio-jambiers trop faibles par rapport aux quadriceps sont associés aux lésions musculaires et du genou. Le rapport isométrique dépend du sport et de l’angle de mesure : on le suit d’un bilan à l’autre.',
  measures:hq.map(x=>measure('Rapport I/Q · '+sideFr(x.side),fr(x.ratio,2),'',x.ratio<0.5?'consolidate':'follow','mesure isométrique assise · en dessous de 0,5 : renforcer les ischio-jambiers'))};
 // Contrôle du mouvement (HumanTrak)
 const vl=['left','right'].map(s=>F(results,'ht_single_leg_squat','slsq_valgus_'+s+'_deg'));
 const ohsTrunk=F(results,'ht_overhead_squat','ohs_trunk_deg'),ohsDepth=[F(results,'ht_overhead_squat','ohs_knee_left_deg'),F(results,'ht_overhead_squat','ohs_knee_right_deg')].filter(finite);
 const pel=['left','right'].map(s=>F(results,'ht_single_leg_squat','slsq_pelvis_'+s+'_deg'));
 const control={id:'control',name:'Contrôle du mouvement',zone:[...vl,ohsTrunk,...pel].some(x=>x!==null)||ohsDepth.length?'follow':'missing',
  why:'Le genou qui rentre vers l’intérieur et le bassin qui bascule sur une jambe signalent un défaut de contrôle de hanche, travaillé en renforcement et en proprioception.',
  measures:[...vl.map((v,i)=>measure('Squat une jambe · genou '+(i?'droit':'gauche')+' vers l’intérieur',v===null?null:fr(v,0),'°',v===null?'missing':'follow','HumanTrak · suivi personnel')),
   ...pel.map((v,i)=>v===null?null:measure('Squat une jambe · bascule du bassin, appui '+(i?'droit':'gauche'),fr(v,0),'°','follow','HumanTrak · suivi personnel')).filter(Boolean),
   measure('Squat bras levés · profondeur',ohsDepth.length?fr(Math.min(...ohsDepth),0):null,'°',ohsDepth.length?'follow':'missing','flexion des genoux · HumanTrak'),
   measure('Squat bras levés · tronc',ohsTrunk===null?null:fr(ohsTrunk,0),'°',ohsTrunk===null?'missing':'follow','inclinaison du tronc · HumanTrak')]};
 // Force relative
 const best=(l,r)=>[l,r].filter(finite).length?Math.max(...[l,r].filter(finite)):null;
 const kq=best(F(results,'dynamo_knee_ext','knee_ext_left_n'),F(results,'dynamo_knee_ext','knee_ext_right_n'));
 const gr=best(F(results,'dynamo_grip','grip_left_n'),F(results,'dynamo_grip','grip_right_n'));
 const relative={id:'relative',name:'Force relative',zone:mass&&(kq||gr)?'follow':'missing',
  why:'La force rapportée au poids permet de comparer deux bilans même si le poids change.',
  measures:[measure('Extension de genou · meilleur côté',mass&&kq?fr(kq/mass,1):null,'N/kg',mass&&kq?'follow':'missing','suivi personnel'),
   measure('Préhension · meilleur côté',mass&&gr?fr(gr/mass,1):null,'N/kg',mass&&gr?'follow':'missing','suivi personnel')]};
 const blocks=[power,symmetry,balance,control,relative];
 const measured=blocks.filter(b=>b.zone!=='missing').length;
 // Recommandations performance : ciblées sur ce qui est mesuré.
 const recos=[];
 if(weakest&&weakest.lsi<LSI_SOLID)recos.push({title:'Renforcement unilatéral, côté faible d’abord',
  detail:weakest.label+' : '+fr(weakest.lsi,0)+' %. Fentes bulgares, step-up et presse à une jambe, 3 séries de 6 à 8, côté '+sideFr(weakest.weaker)+' en premier et une série de plus.',target:'Côté faible ≥ 90 % au contrôle'});
 if(hqLow.length)recos.push({title:'Ischio-jambiers',detail:'Nordic hamstring (progressif), pont sur une jambe, soulevé de terre jambes tendues : 2 fois par semaine.',target:'Rapport I/Q ≥ 0,5 des deux côtés'});
 const df=sym.find(s=>s.id==='df');const dfMin=df?Math.min(df.left,df.right):F(results,'ht_dorsiflexion','ht_df_left_deg');
 if((df&&df.gap>=5)||(finite(dfMin)&&dfMin<35))recos.push({title:'Mobilité de cheville',detail:'Genou au mur et mobilisation en fente chargée, tous les jours, côté le plus raide en premier.',target:'Écart < 5° et ≥ 35° de chaque côté'});
 if(djR!==null&&cmjH!==null)recos.push({title:'Pliométrie réactive',detail:'Sauts courts et rapides (pogo, haies basses), contacts brefs, 2 fois par semaine, en dehors des périodes de fatigue.',target:'RSI du drop jump en hausse à 6 semaines'});
 if(vl.some(v=>finite(v)&&v>10))recos.push({title:'Contrôle de la hanche',detail:'Abduction de hanche avec élastique, squat une jambe devant un miroir, réceptions sur une jambe tenues 3 s.',target:'Genou dans l’axe au squat une jambe'});
 return {version:PERFORMANCE_VERSION,blocks,symmetries:sym,hq,elastic,recos,measured,
  headline:measured?(sym.some(s=>s.zone==='priority')?'Une asymétrie marquée est à corriger en priorité.':
   sym.some(s=>s.zone==='consolidate')?'Profil équilibré à affiner : une symétrie est à consolider.':'Profil symétrique : on développe la puissance et la réactivité.'):'Tests de performance non réalisés.'};
}
