// KŌMØ Motion — original, non-validated self-report intake.
// NOT the GLFS-25 or a licensed reproduction. No diagnosis or medical score.
export const QUESTIONNAIRE_VERSION='KOMO_MOTION_SELF_REPORT_V1';
const ease=['Aucune difficulté','Une légère difficulté','Une difficulté modérée','Une grande difficulté','Impossible ou évité'];
const interference=['Jamais','Rarement','Parfois','Souvent','Presque toujours'];
const frequency=['5 jours ou plus / semaine','3 à 4 jours / semaine','1 à 2 jours / semaine','Moins d’un jour / semaine','Jamais'];
const EVA_OPTIONS=Array.from({length:11},(_,i)=>[String(i),String(i)]);
const ODI_OPTIONS=Array.from({length:6},(_,i)=>[String(i),String(i)]);
export const EVA_IDS=['evaBack','evaLeg','evaGeneral'];
export const ODI_IDS=Array.from({length:10},(_,i)=>'odi'+(i+1));
export const INTAKE_GROUPS=[
 {id:'profile',title:'Votre profil',subtitle:'Quelques repères pour comprendre vos attentes.',note:'Les réponses ne sont pas utilisées comme diagnostic.',scored:false,questions:[
   {id:'ageBand',label:'Votre tranche d’âge',options:[['under40','Moins de 40 ans'],['40-49','40 à 49 ans'],['50-59','50 à 59 ans'],['60-69','60 à 69 ans'],['70-79','70 à 79 ans'],['80plus','80 ans ou plus'],['undisclosed','Je préfère ne pas répondre']]},
   {id:'goal',label:'Quel est votre objectif prioritaire ?',options:[['independence','Préserver mon autonomie'],['walk','Améliorer mon aisance à la marche'],['strength','Entretenir ma force'],['confidence','Me sentir plus sûr de mes mouvements'],['general','Mieux comprendre ma mobilité']]},
 ]},
 {id:'mobility',title:'Votre mobilité au quotidien',subtitle:'Indiquez votre difficulté habituelle, pas votre meilleure performance.',note:'8 questions originales KŌMØ sur la mobilité perçue ; ce n’est pas le GLFS-25 validé.',weight:.45,questions:[
  {id:'walk10',label:'Marcher dehors pendant 10 minutes',options:ease},
  {id:'stairs',label:'Monter un étage d’escalier',options:ease},
  {id:'chair',label:'Vous relever d’une chaise sans vous précipiter',options:ease},
  {id:'carry',label:'Transporter un sac de courses léger',options:ease},
  {id:'bend',label:'Vous pencher pour ramasser un objet',options:ease},
  {id:'obstacle',label:'Franchir une petite marche ou un trottoir',options:ease},
  {id:'turn',label:'Faire demi-tour en marchant',options:ease},
  {id:'stand',label:'Rester debout quelques minutes',options:ease}
 ]},
 {id:'comfort',title:'Douleur, fatigue et confiance',subtitle:'Comment ces éléments influencent-ils vos mouvements ces derniers jours ?',note:'Questions de ressenti, pas un dépistage médical.',weight:.25,questions:[
  {id:'pain',label:'Une douleur ou gêne vous a limité dans vos mouvements',options:interference},
  {id:'fatigue',label:'La fatigue vous a fait interrompre une activité',options:interference},
  {id:'fear',label:'La crainte de perdre l’équilibre vous a retenu',options:interference},
  {id:'avoid',label:'Vous avez évité une activité à cause d’une gêne ou d’un manque de confiance',options:interference}
 ]},
 {id:'recovery',title:'Récupération et bien-être',subtitle:'Votre ressenti sur les sept derniers jours.',note:'Le sommeil, le stress et la qualité de vie sont présentés séparément des tests physiques.',weight:.15,questions:[
  {id:'sleep',label:'Un sommeil insuffisant a gêné vos journées',options:interference},
  {id:'stress',label:'Le stress a diminué votre disponibilité physique',options:interference},
  {id:'recovered',label:'Vous avez eu du mal à récupérer après l’effort',options:interference},
  {id:'qol',label:'Votre mobilité a diminué votre qualité de vie',options:interference}
 ]},
 {id:'activity',title:'Vos habitudes de mouvement',subtitle:'Choisissez la réponse correspondant le mieux à votre dernière semaine.',note:'Fréquence auto-déclarée, sans estimation de dépense énergétique.',weight:.15,questions:[
  {id:'walkingDays',label:'Jours avec au moins 20 minutes de marche ou d’activité douce',options:frequency},
  {id:'strengthDays',label:'Jours avec un exercice de renforcement adapté',options:['3 jours ou plus','2 jours','1 jour','Moins d’un jour','Jamais']},
  {id:'outdoors',label:'Sorties actives ou déplacements à pied',options:frequency},
  {id:'breaks',label:'Jours où vous avez interrompu une longue période assise pour bouger',options:frequency}
 ]},
 // 22/11/2026 : 5 questions FACULTATIVES, descriptives (sans points ni indice), parmi les repères de longévité
 // les plus documentés : chute récente, activité physique hebdomadaire, temps assis, tabac, nombre de médicaments.
 // Elles ne comptent ni dans les 22 réponses attendues ni dans l'indice déclaré.
 {id:'health',title:'Santé et longévité',subtitle:'Facultatif : cinq repères qui aident à préciser votre programme.',note:'Réponses descriptives, sans score ; elles ne servent pas de diagnostic.',scored:false,optional:true,questions:[
  {id:'falls12',label:'Chutes au cours des 12 derniers mois',options:[['0','Aucune'],['1','Une'],['2plus','Deux ou plus']]},
  {id:'activityMinutes',label:'Activité d’intensité modérée (marche rapide, vélo, natation) par semaine',options:[['lt60','Moins d’1 heure'],['60to149','D’1 heure à 2 h 30'],['150plus','2 h 30 ou plus']]},
  {id:'sittingHours',label:'Temps passé assis par jour, hors sommeil',options:[['lt6','Moins de 6 heures'],['6to8','De 6 à 8 heures'],['gt8','Plus de 8 heures']]},
  {id:'smoking',label:'Tabac',options:[['never','Je n’ai jamais fumé'],['former','J’ai arrêté'],['current','Je fume']]},
  {id:'medications',label:'Médicaments pris chaque jour, sur ordonnance',options:[['0to2','0 à 2'],['3to4','3 à 4'],['5plus','5 ou plus']]}
 ]},
 // 24/11/2026 : douleur (EVA de 0 à 10) et ODI. FACULTATIFS : hors des 22 réponses attendues et hors de l'indice.
 // EVA : douleur moyenne des 7 derniers jours ; changement réel ≥ 2 points (Ostelo 2008).
 {id:'pain',title:'Vos douleurs',subtitle:'Facultatif : votre douleur moyenne ces 7 derniers jours, de 0 (aucune douleur) à 10 (douleur maximale imaginable).',note:'Échelles visuelles analogiques (EVA) de 0 à 10. Un écart de 2 points ou plus entre deux bilans compte comme un changement réel.',scored:false,optional:true,eva:true,questions:[
  {id:'evaBack',label:'Douleur lombaire (bas du dos)',options:EVA_OPTIONS,eva:true},
  {id:'evaLeg',label:'Douleur du membre inférieur (hanche, cuisse, genou, jambe, pied)',options:EVA_OPTIONS,eva:true},
  {id:'evaGeneral',label:'Douleur générale',options:EVA_OPTIONS,eva:true}
 ]},
 // ODI (Oswestry Disability Index) : 10 rubriques notées de 0 à 5, saisies par le praticien d'après le formulaire
 // officiel (version française validée, Vogler 2008), utilisé sous licence Mapi Research Trust. Le texte des
 // réponses reste sur le formulaire officiel. Score = total / (5 × rubriques renseignées) × 100, calculé à partir de 8 rubriques.
 {id:'odi',title:'Oswestry (ODI)',subtitle:'Retentissement d’une douleur du dos ou de la jambe : 10 rubriques notées de 0 à 5, d’après le formulaire officiel rempli par le patient.',credit:'Oswestry Disability Index © Jeremy Fairbank, 1980 · version française validée, utilisée sous licence Mapi Research Trust.',note:'Formulaire ODI officiel, version française validée, utilisé sous licence Mapi Research Trust. Score en % : 0–20 incapacité minime, 21–40 modérée, 41–60 sévère, au-delà de 60 très sévère. Changement réel : 10 points.',scored:false,optional:true,practitionerOnly:true,odi:true,
  questions:['Intensité de la douleur','Soins personnels (se laver, s’habiller)','Soulever des charges','Marche','Position assise','Position debout','Sommeil','Vie sexuelle','Vie sociale','Déplacements et voyages']
   .map((label,i)=>({id:'odi'+(i+1),label,options:ODI_OPTIONS}))},
 // ── Questionnaires v3.0.0 (02/12/2026) ── FACULTATIFS, hors des 22 réponses attendues et hors de l'indice KŌMØ.
 // tracks : parcours dans lesquels le questionnaire est proposé (Longévité, Performance, Complet).
 {id:'laterality',title:'Votre côté dominant',subtitle:'Pour interpréter les écarts entre la droite et la gauche.',note:'Réponses descriptives.',scored:false,optional:true,
  tracks:['longevity','performance','complete'],questions:[
  {id:'handDominant',label:'Main dominante (celle qui écrit)',options:[['right','Droite'],['left','Gauche'],['both','Les deux']]},
  {id:'footDominant',label:'Pied dominant (celui qui frappe un ballon)',options:[['right','Droit'],['left','Gauche'],['both','Les deux']]}
 ]},
 // SARC-F (Malmstrom & Morley, J Am Med Dir Assoc 2013) : dépistage du risque de sarcopénie, recommandé par
 // l'EWGSOP2. 5 items notés 0 à 2 ; total ≥ 4 = risque, à confirmer par la force (préhension) et la performance.
 {id:'sarcf',title:'SARC-F · force au quotidien',subtitle:'Cinq questions sur la force dans la vie de tous les jours.',
  note:'Questionnaire SARC-F (Malmstrom et Morley, 2013), libre d’utilisation. Total de 0 à 10 ; 4 ou plus signale un risque de sarcopénie, à confirmer par les tests.',
  scored:false,optional:true,tracks:['longevity','complete'],instrument:'SARC-F',questions:[
  {id:'sarcf_strength',label:'Quelle difficulté avez-vous à soulever et porter une charge de 4,5 kg (un pack de six bouteilles d’eau de 75 cl) ?',options:[['0','Aucune'],['1','Quelques difficultés'],['2','Beaucoup de difficultés, ou impossible']]},
  {id:'sarcf_walk',label:'Quelle difficulté avez-vous à traverser une pièce à pied ?',options:[['0','Aucune'],['1','Quelques difficultés'],['2','Beaucoup de difficultés, besoin d’une aide, ou impossible']]},
  {id:'sarcf_chair',label:'Quelle difficulté avez-vous à vous lever d’une chaise ou d’un lit ?',options:[['0','Aucune'],['1','Quelques difficultés'],['2','Beaucoup de difficultés, ou impossible sans aide']]},
  {id:'sarcf_stairs',label:'Quelle difficulté avez-vous à monter un escalier de 10 marches ?',options:[['0','Aucune'],['1','Quelques difficultés'],['2','Beaucoup de difficultés, ou impossible']]},
  {id:'sarcf_falls',label:'Combien de fois êtes-vous tombé(e) au cours de l’année écoulée ?',options:[['0','Aucune fois'],['1','1 à 3 fois'],['2','4 fois ou plus']]}
 ]},
 // Short FES-I (Kempen et al., Age Ageing 2008) : inquiétude de chuter, 7 items notés 1 à 4, total 7 à 28.
 // Niveaux (Delbaere 2010) : 7–8 faible, 9–13 modérée, 14–28 élevée. Libellés traduits par KŌMØ.
 {id:'fesi',title:'Short FES-I · confiance dans l’équilibre',subtitle:'Êtes-vous inquiet(e) à l’idée de tomber quand vous…',
  note:'D’après la Short FES-I (Kempen et al., 2008), traduction KŌMØ. Total de 7 à 28 : 7–8 inquiétude faible, 9–13 modérée, 14 ou plus élevée.',
  scored:false,optional:true,tracks:['longevity','complete'],instrument:'Short FES-I',questions:[
  ['fesi_dress','vous habillez ou vous déshabillez'],['fesi_bath','prenez un bain ou une douche'],
  ['fesi_chair','vous asseyez sur une chaise ou vous en relevez'],['fesi_stairs','montez ou descendez un escalier'],
  ['fesi_reach','attrapez un objet au-dessus de votre tête ou par terre'],['fesi_slope','montez ou descendez une pente'],
  ['fesi_social','sortez pour une activité sociale (repas, réunion de famille, office)']
 ].map(([id,label])=>({id,label:'… '+label,options:[['1','Pas du tout inquiet(e)'],['2','Un peu inquiet(e)'],['3','Assez inquiet(e)'],['4','Très inquiet(e)']]}))},
 // FRAIL (Morley et al., J Nutr Health Aging 2012) : 5 items, 0 robuste, 1–2 préfragile, 3–5 fragile.
 {id:'frail',title:'FRAIL · réserve physique',subtitle:'Cinq repères simples de fragilité.',
  note:'Échelle FRAIL (Morley et al., 2012), libre d’utilisation. 0 point : robuste ; 1 à 2 : préfragile ; 3 à 5 : fragile.',
  scored:false,optional:true,tracks:['longevity','complete'],instrument:'FRAIL',questions:[
  {id:'frail_fatigue',label:'Au cours des 4 dernières semaines, vous êtes-vous senti(e) fatigué(e)…',options:[['all','Tout le temps'],['most','La plupart du temps'],['some','Parfois'],['little','Rarement'],['none','Jamais']]},
  {id:'frail_resistance',label:'Avez-vous du mal à monter seul(e) un étage (10 marches) sans vous arrêter ni vous aider ?',options:[['yes','Oui'],['no','Non']]},
  {id:'frail_ambulation',label:'Avez-vous du mal à marcher seul(e) quelques centaines de mètres sans aide ?',options:[['yes','Oui'],['no','Non']]},
  {id:'frail_illness',label:'Parmi ces maladies, combien un médecin vous en a-t-il diagnostiqué ? Hypertension, diabète, cancer, maladie pulmonaire chronique, infarctus, insuffisance cardiaque, angine de poitrine, asthme, arthrose, AVC, maladie rénale.',options:[['0to4','Aucune à 4'],['5plus','5 ou plus']]},
  {id:'frail_weight',label:'Avez-vous perdu plus de 5 % de votre poids au cours de l’année écoulée, sans le vouloir ?',options:[['yes','Oui'],['no','Non']]}
 ]},
 // Exercise Vital Sign (Coleman et al., 2012) : jours × minutes d'activité modérée à soutenue = minutes par semaine.
 {id:'evs',title:'Activité physique',subtitle:'Activité d’intensité modérée à soutenue : marche rapide, vélo, natation, sport…',
  note:'D’après l’Exercise Vital Sign (Coleman et al., 2012). Repère OMS : au moins 150 minutes par semaine.',
  scored:false,optional:true,tracks:['longevity','performance','complete'],instrument:'EVS',questions:[
  {id:'evs_days',label:'En moyenne, combien de jours par semaine faites-vous ce type d’activité ?',options:['0','1','2','3','4','5','6','7'].map(d=>[d,d==='0'?'Aucun':d+' jour'+(d==='1'?'':'s')])},
  {id:'evs_minutes',label:'Ces jours-là, combien de minutes en moyenne ?',options:['0','10','20','30','45','60','90','120','150'].map(m=>[m,m==='150'?'150 min ou plus':m+' min'])}
 ]},
 // Profil sportif (questions originales KŌMØ, parcours Performance).
 {id:'sport',title:'Votre pratique sportive',subtitle:'Pour adapter les repères et le programme à votre sport.',note:'Questions originales KŌMØ, descriptives.',
  scored:false,optional:true,tracks:['performance','complete'],questions:[
  {id:'sportMain',label:'Sport principal',options:[['running','Course à pied'],['football','Football'],['tennis','Tennis, padel'],['golf','Golf'],['cycling','Cyclisme'],['swimming','Natation'],['rugby','Rugby'],['basketball','Basket, hand, volley'],['combat','Sports de combat'],['ski','Ski, sports de glisse'],['strength','Musculation, CrossFit'],['other','Autre']]},
  {id:'sportLevel',label:'Niveau',options:[['leisure','Loisir'],['regional','Compétition régionale'],['national','Compétition nationale'],['elite','International, professionnel']]},
  {id:'sportVolume',label:'Entraînement par semaine',options:[['lt3','Moins de 3 h'],['3to6','3 à 6 h'],['6to10','6 à 10 h'],['gt10','Plus de 10 h']]},
  {id:'sportInjury12',label:'Blessure ayant arrêté ou limité l’entraînement au cours des 12 derniers mois',options:[['0','Aucune'],['1','Une'],['2plus','Deux ou plus']]},
  {id:'sportInjurySite',label:'Si oui, zone de la blessure principale',options:[['none','Aucune'],['ankle','Cheville, pied'],['knee','Genou'],['thigh','Cuisse (ischio-jambiers, quadriceps)'],['hip','Hanche, aine'],['back','Dos'],['shoulder','Épaule'],['other','Autre']]},
  {id:'sportGoal',label:'Objectif principal',options:[['performance','Gagner en performance'],['return','Revenir de blessure'],['prevention','Prévenir les blessures'],['longevity','Durer dans mon sport']]}
 ]},
 // Indice de Hooper (Hooper & Mackinnon, Sports Med 1995) : sommeil, stress, fatigue, courbatures, de 1 à 7.
 {id:'hooper',title:'Forme du jour · indice de Hooper',subtitle:'Comment vous sentez-vous aujourd’hui ? De 1 (excellent) à 7 (très mauvais).',
  note:'Indice de Hooper (Hooper et Mackinnon, 1995). Total de 4 à 28 : plus il est bas, plus vous êtes frais. Il conditionne l’interprétation des sauts et des forces du jour.',
  scored:false,optional:true,tracks:['performance','complete'],instrument:'Hooper',questions:[
  ['hooper_sleep','Qualité du sommeil de la nuit dernière','Excellente','Très mauvaise'],
  ['hooper_stress','Niveau de stress','Très bas','Très élevé'],
  ['hooper_fatigue','Niveau de fatigue','Très frais','Épuisé'],
  ['hooper_soreness','Courbatures, douleurs musculaires','Aucune','Très fortes']
 ].map(([id,label,lo,hi])=>({id,label,scale7:true,options:['1','2','3','4','5','6','7'].map(v=>[v,v==='1'?'1 · '+lo:v==='7'?'7 · '+hi:v])}))}
];
// Questions attendues (les groupes facultatifs n'entrent ni dans la complétude ni dans l'indice).
export const REQUIRED_GROUPS=INTAKE_GROUPS.filter(g=>!g.optional);
export const OPTIONAL_GROUPS=INTAKE_GROUPS.filter(g=>g.optional);
export const SCORING_GROUPS=INTAKE_GROUPS.filter(g=>g.scored!==false);
export const QUESTION_COUNT=REQUIRED_GROUPS.reduce((s,g)=>s+g.questions.length,0);
export const QUESTIONNAIRE_POINTS_VERSION='KOMO_MOTION_SELF_REPORT_POINTS_V1';
// Two contextual answers (age band and goal) have no severity points.
export const SCORED_QUESTION_COUNT=SCORING_GROUPS.reduce((sum,g)=>sum+g.questions.length,0);
export const MAX_QUESTIONNAIRE_POINTS=4*SCORED_QUESTION_COUNT;
export function questionPoints(question,answer){
 if(!question||!Array.isArray(question.options)||typeof question.options[0]!=='string'||
  !validAnswer(question,answer))return null;
 return Number(answer); // 0 = least difficulty, 4 = most difficulty / least activity.
}
export function completeGroup(group,answers){
 return group.questions.every(q=>Object.hasOwn(answers,q.id)&&validAnswer(q,answers[q.id]));
}
export function validAnswer(q,answer){
 if(Array.isArray(q.options)&&typeof q.options[0]==='string')return Number.isInteger(Number(answer))&&String(Number(answer))===String(answer)&&Number(answer)>=0&&Number(answer)<q.options.length;
 return q.options.some(item=>item[0]===answer);
}
export function intakeProgress(answers={}){
 const questions=REQUIRED_GROUPS.flatMap(g=>g.questions);
 const completed=questions.filter(q=>Object.hasOwn(answers,q.id)&&validAnswer(q,answers[q.id])).length;
 return {completed,total:questions.length,percent:Math.round(completed/questions.length*100)};
}
const round=x=>Math.round(x*10)/10;
export function scoreIntake(answers={}){
 const missing=REQUIRED_GROUPS.flatMap(g=>g.questions.filter(q=>
  !Object.hasOwn(answers,q.id)||!validAnswer(q,answers[q.id])).map(q=>q.id));
 const domains={},domainPoints={};
 for(const g of SCORING_GROUPS){
  const answered=g.questions.filter(q=>questionPoints(q,answers[q.id])!==null).length;
  const maximum=4*g.questions.length;
  const points=answered===g.questions.length?
   g.questions.reduce((sum,q)=>sum+questionPoints(q,answers[q.id]),0):null;
  domainPoints[g.id]={points,maximum,answered,total:g.questions.length,weight:g.weight};
  domains[g.id]=points===null?null:round(100*(1-points/maximum));
 }
 // Do not publish a partial composite score: all 22 responses must be valid.
 const complete=missing.length===0;
 const rawPoints=complete?
  SCORING_GROUPS.reduce((sum,g)=>sum+domainPoints[g.id].points,0):null;
 const profileIndex=complete?round(SCORING_GROUPS.reduce(
  (sum,g)=>sum+g.weight*domains[g.id],0)):null;
 return {version:QUESTIONNAIRE_VERSION,scoringVersion:QUESTIONNAIRE_POINTS_VERSION,
  complete,missing,domains,domainPoints,rawPoints,maxPoints:MAX_QUESTIONNAIRE_POINTS,
  scoredQuestions:SCORED_QUESTION_COUNT,descriptiveQuestions:QUESTION_COUNT-SCORED_QUESTION_COUNT,
  profileIndex,label:'Indice fonctionnel déclaré KŌMØ — exploratoire',isValidated:false};
}
export function questionnaireFocus(answers){
 const s=scoreIntake(answers);
 if(!s.complete)return [];
 return [...SCORING_GROUPS].sort((a,b)=>s.domains[a.id]-s.domains[b.id]).slice(0,2)
 .map(g=>({domain:g.id,label:g.title,value:s.domains[g.id]}));
}

// ODI en % (Fairbank 2000) : total / (5 × rubriques renseignées) × 100 ; non calculé sous 8 rubriques.
export function odiScore(answers={}){
 const vals=ODI_IDS.map(id=>answers[id]).filter(v=>typeof v==='string'&&/^[0-5]$/.test(v)).map(Number);
 if(vals.length<8)return {score:null,answered:vals.length,total:10};
 const score=Math.round(vals.reduce((a,b)=>a+b,0)/(5*vals.length)*100);
 const level=score<=20?'incapacité minime':score<=40?'incapacité modérée':score<=60?'incapacité sévère':'incapacité très sévère';
 return {score,answered:vals.length,total:10,level};
}
// EVA (0–10) : valeur entière ou null.
export const evaValue=(answers,id)=>typeof answers?.[id]==='string'&&/^(10|[0-9])$/.test(answers[id])?Number(answers[id]):null;

// ── Scores des questionnaires v3.0.0 : seulement si toutes les réponses de l'instrument sont présentes ──
const pick=(a,ids)=>{const v=ids.map(id=>typeof a?.[id]==='string'?a[id]:null);return v.every(x=>x!==null)?v:null;};
export function sarcfScore(a={}){
 const v=pick(a,['sarcf_strength','sarcf_walk','sarcf_chair','sarcf_stairs','sarcf_falls']);
 if(!v)return null;const score=v.reduce((s,x)=>s+Number(x),0);
 return {score,max:10,risk:score>=4,label:score>=4?'Risque de sarcopénie (≥ 4)':'Pas de signal (< 4)'};
}
export function fesiScore(a={}){
 const v=pick(a,['fesi_dress','fesi_bath','fesi_chair','fesi_stairs','fesi_reach','fesi_slope','fesi_social']);
 if(!v)return null;const score=v.reduce((s,x)=>s+Number(x),0);
 const level=score<=8?'low':score<=13?'moderate':'high';
 return {score,min:7,max:28,level,label:{low:'Inquiétude faible',moderate:'Inquiétude modérée',high:'Inquiétude élevée'}[level]};
}
export function frailScore(a={}){
 const v=pick(a,['frail_fatigue','frail_resistance','frail_ambulation','frail_illness','frail_weight']);
 if(!v)return null;
 const score=(['all','most'].includes(v[0])?1:0)+(v[1]==='yes'?1:0)+(v[2]==='yes'?1:0)+(v[3]==='5plus'?1:0)+(v[4]==='yes'?1:0);
 const level=score===0?'robust':score<=2?'prefrail':'frail';
 return {score,max:5,level,label:{robust:'Robuste',prefrail:'Préfragile',frail:'Fragile'}[level]};
}
export function evsMinutes(a={}){
 const v=pick(a,['evs_days','evs_minutes']);if(!v)return null;
 const minutes=Number(v[0])*Number(v[1]);
 return {minutes,meets:minutes>=150,label:minutes>=150?'Repère OMS atteint (≥ 150 min)':'Sous le repère OMS de 150 min'};
}
export function hooperScore(a={}){
 const v=pick(a,['hooper_sleep','hooper_stress','hooper_fatigue','hooper_soreness']);
 if(!v)return null;const score=v.reduce((s,x)=>s+Number(x),0);
 return {score,min:4,max:28,label:score<=12?'Frais':score<=18?'Fatigue modérée':'Fatigue marquée',items:v.map(Number)};
}
// Groupes de questionnaires proposés dans un parcours (les groupes sans « tracks » le sont partout).
export const groupsForTrack=track=>{const selected=track==='locomotor_longevity'||track==='komo20'?'longevity':(track||'complete');return INTAKE_GROUPS.filter(g=>!g.tracks||g.tracks.includes(selected));};
export function questionnaireScores(a={}){
 return {sarcf:sarcfScore(a),fesi:fesiScore(a),frail:frailScore(a),evs:evsMinutes(a),hooper:hooperScore(a),odi:odiScore(a),
  eva:{back:evaValue(a,'evaBack'),leg:evaValue(a,'evaLeg'),general:evaValue(a,'evaGeneral')}};
}
