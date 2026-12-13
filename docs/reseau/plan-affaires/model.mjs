// KŌMØ 20 · modèle du plan d'affaires du réseau de valises (07/12/2026).
// Module pur, sans dépendance : utilisé par la page du plan (index.html) et par scripts/network-business-qa.mjs.
// Toutes les valeurs par défaut sont des HYPOTHÈSES à remplacer par les vraies (devis VALD, contrats, mesures du pilote).
// Montants en euros. Prix aux clients TTC ; tout le reste HT.

// ── Le bilan de 20 minutes ───────────────────────────────────────────────────────────────────────────────
// Sous-ensemble du protocole KŌMØ Motion v3 (pulse-v14-src/motion-protocol.mjs) : seules des étapes existantes.
// Parcours PULSE « komo20 ». Consentement et questionnaire remplis sur le téléphone du client (QR code PULSE), en salle d'attente.
export const BILAN_20={
 name:'KŌMØ 20',
 minutes:20,
 segments:[
  {id:'accueil',label:'Accueil',minutes:2,detail:'Identité, questions de sécurité. Consentement et questionnaire déjà remplis sur le téléphone du client (QR code PULSE), en salle d’attente.',steps:[]},
  {id:'dynamo',label:'DynaMo, assis',minutes:6,detail:'Préhension des deux mains, extension des deux genoux : 1 essai à 50 % puis 2 maximaux par côté, en alternant.',
   steps:['dynamo_grip','dynamo_knee_ext']},
  {id:'plateformes',label:'Plateformes ForceDecks',minutes:5,detail:'Masse et taille, lever de chaise ×3, appui sur un pied à gauche puis à droite.',
   steps:['anthropometry','fd_sts','unipodal_left','unipodal_right']},
  {id:'marche',label:'Marche 4 m',minutes:1.5,detail:'Deux passages chronométrés, le plus rapide retenu.',steps:['gait_4m']},
  {id:'controle',label:'Contrôle',minutes:2,detail:'Valeurs VALD récupérées et vérifiées, transitions entre stations.',steps:[]},
  {id:'cloture',label:'Clôture',minutes:1.5,detail:'Résultats à l’écran, prochaine étape : visio, rebilan à 6 mois.',steps:[]},
  {id:'marge',label:'Marge',minutes:2,detail:'Imprévus. À mesurer pendant le pilote.',steps:[]}
 ],
 // Ce que le client obtient : 4 capacités + le gabarit, chacune avec la mesure et la référence scientifique.
 measures:[
  {capacity:'Force',test:'Préhension, 2 mains',device:'DynaMo',evidence:'Leong et al., Lancet 2015 : 140 000 adultes dans 17 pays ; chaque 5 kg de force de préhension en moins est associé à 16 % de mortalité en plus.'},
  {capacity:'Force',test:'Extension du genou, 2 jambes',device:'DynaMo',evidence:'Newman et al., J Gerontol A 2006 : chez 2 292 adultes de 70 à 79 ans, la force du quadriceps est associée à la mortalité.'},
  {capacity:'Puissance',test:'Lever de chaise ×3',device:'ForceDecks',evidence:'Cooper et al., BMJ 2010 : méta-analyse, un lever de chaise plus lent est associé à une mortalité plus élevée.'},
  {capacity:'Équilibre',test:'Appui sur un pied, 30 s max',device:'ForceDecks',evidence:'Araujo et al., Br J Sports Med 2022 : 1 702 adultes de 51 à 75 ans ; ne pas tenir 10 s sur une jambe est associé à un risque de décès 1,84 fois plus élevé.'},
  {capacity:'Marche',test:'Vitesse sur 4 m',device:'Chronomètre PULSE',evidence:'Studenski et al., JAMA 2011 : 34 485 adultes de 65 ans et plus ; la vitesse de marche est associée à la survie.'},
  {capacity:'Gabarit',test:'Masse et taille',device:'ForceDecks',evidence:'Sert au calcul de la force relative (par kilo de poids de corps) et de l’IMC.'}
 ],
 // Ce qui reste dans le bilan complet de Renan (60 à 90 min) et sort du bilan de 20 minutes.
 removed:['dynamo_knee_flex','dynamo_hip_abd','dynamo_hip_flex','fd_quiet_stand','fd_quiet_stand_ec','posture_photography']
};

// ── Hypothèses ─────────────────────────────────────────────────────────────────────────────────────────
export const DEFAULTS=Object.freeze({
 // Offre
 prix_bilan_ttc:89, tva:0.20,
 prix_visio_ttc:100, visio_duree_h:0.5,
 // Contrat centre : redevance par bilan, minimum mensuel à partir du 3e mois d'installation, kit de lancement
 redevance_ht:35, minimum_bilans:15, minimum_des_mois:3, kit_centre_ht:990,
 // VALD : abonnement tout compris par valise (2 ForceDecks Mini + DynaMo Plus), engagement de 3 ans
 loyer_vald:450, engagement_vald_mois:36,
 // Déploiement
 valises:20, pilote_valises:3, pilote_mois:3, rythme_valises_mois:2,
 // Demande
 bilans_maturite:40, montee:[0.35,0.6,0.8], capacite_max_valise:300,
 taux_visio:0.15, visio_heures_max:60,
 // Entreprises (journées sur site avec une valise et un opérateur)
 b2b_jours_mois:4, b2b_debut_mois:6, b2b_prix_jour_ht:1490, b2b_bilans_jour:18, b2b_cout_jour:400,
 // Coûts KŌMØ
 controle_min:3, referent_cout_h:45, hebergement_bilan:0.5, frais_paiement:0.015,
 fixes_mois:3500, lancement_unique:25000, kit_cout:250,
 // Temps de Renan
 formation_h:8, coordination_h:12, renan_alerte_h:80,
 // Centre
 operateur_cout_h:40, operateur_min_par_bilan:30,
 horizon:36
});

export const SCENARIOS={
 prudent:{label:'Prudent',bilans_maturite:25,taux_visio:0.10,b2b_jours_mois:2,rythme_valises_mois:1},
 central:{label:'Central'},
 ambitieux:{label:'Ambitieux',bilans_maturite:60,taux_visio:0.20,b2b_jours_mois:8}
};

export function params(over={}){return {...DEFAULTS,...over};}
export function scenario(name,over={}){
 const s=SCENARIOS[name];if(!s)throw new Error('scénario inconnu : '+name);
 const {label,...rest}=s;return params({...rest,...over});
}

const ht=(ttc,tva)=>ttc/(1+tva);
const r2=x=>Math.round(x*100)/100;

// Nombre de valises installées chaque mois (m = 1..horizon) : le pilote, puis `rythme` par mois jusqu'au total.
export function deployment(p){
 const out=[];let installed=0;
 for(let m=1;m<=p.horizon;m++){
  let target=m<=p.pilote_mois?p.pilote_valises:p.pilote_valises+(m-p.pilote_mois)*p.rythme_valises_mois;
  target=Math.min(p.valises,Math.max(0,Math.round(target)));
  out.push(Math.max(0,target-installed));installed=Math.max(installed,target);
 }
 return out;
}

// Coefficient de montée en charge d'une valise installée depuis k mois (k = 1 le mois d'installation).
export function ramp(p,k){return k<1?0:k<=p.montee.length?p.montee[k-1]:1;}

// Économie d'une valise à n bilans par mois, à maturité (hors coûts fixes du réseau).
export function valiseEconomics(p,n){
 const prixHt=ht(p.prix_bilan_ttc,p.tva);
 const facture=Math.max(n,p.minimum_bilans);
 const varKomo=p.controle_min/60*p.referent_cout_h+p.hebergement_bilan;
 const komoRev=facture*p.redevance_ht, komoCost=p.loyer_vald+n*varKomo;
 const operateur=n*p.operateur_min_par_bilan/60*p.operateur_cout_h;
 const centreRev=n*prixHt, centreRed=facture*p.redevance_ht;
 return {
  n,
  komo:{revenus:r2(komoRev),couts:r2(komoCost),marge:r2(komoRev-komoCost)},
  centre:{ventes_ht:r2(centreRev),redevance:r2(centreRed),operateur:r2(operateur),
   marge:r2(centreRev-centreRed-operateur),marge_sans_salaire:r2(centreRev-centreRed),
   heures:r2(n*p.operateur_min_par_bilan/60)}
 };
}

// Où vont les euros d'un bilan, à n bilans par mois et par valise (au-dessus du minimum).
export function bilanSplit(p,n=p.bilans_maturite){
 const prixHt=ht(p.prix_bilan_ttc,p.tva);
 const vald=p.loyer_vald/Math.max(n,p.minimum_bilans);
 const controle=p.controle_min/60*p.referent_cout_h+p.hebergement_bilan;
 const operateur=p.operateur_min_par_bilan/60*p.operateur_cout_h;
 const parts=[
  {id:'tva',label:'TVA',value:p.prix_bilan_ttc-prixHt},
  {id:'operateur',label:'Temps de l’opérateur',value:operateur},
  {id:'centre',label:'Marge du centre',value:prixHt-p.redevance_ht-operateur},
  {id:'vald',label:'Abonnement VALD',value:vald},
  {id:'controle',label:'Contrôle qualité et hébergement',value:controle},
  {id:'komo',label:'Marge KŌMØ',value:p.redevance_ht-vald-controle}
 ];
 return parts.map(x=>({...x,value:r2(x.value)}));
}

// Bilans par valise et par mois pour que KŌMØ couvre l'abonnement VALD seul, puis l'abonnement et les coûts fixes.
export function breakEven(p){
 const unit=p.redevance_ht-(p.controle_min/60*p.referent_cout_h+p.hebergement_bilan);
 if(unit<=0)return {valise:Infinity,reseau:Infinity};
 return {valise:Math.ceil(p.loyer_vald/unit),reseau:Math.ceil((p.loyer_vald+p.fixes_mois/Math.max(1,p.valises))/unit)};
}

// Simulation mois par mois.
export function simulate(over={}){
 const p=params(over);
 const prixHt=ht(p.prix_bilan_ttc,p.tva), visioHt=ht(p.prix_visio_ttc,p.tva);
 const adds=deployment(p);
 const cohorts=[];// {m, count}
 const months=[];let cumul=0,minCumul=0,payback=null,people=0;
 for(let m=1;m<=p.horizon;m++){
  if(adds[m-1])cohorts.push({m,count:adds[m-1]});
  let valises=0,bilans=0,factures=0;
  for(const c of cohorts){
   const k=m-c.m+1;valises+=c.count;
   const n=Math.min(p.capacite_max_valise,p.bilans_maturite*ramp(p,k));
   bilans+=c.count*n;
   factures+=c.count*(k>=p.minimum_des_mois?Math.max(n,p.minimum_bilans):n);
  }
  const b2bJours=m>=p.b2b_debut_mois&&valises>0?p.b2b_jours_mois:0;
  const b2bBilans=b2bJours*p.b2b_bilans_jour;
  const totalBilans=bilans+b2bBilans;
  const visioDemande=totalBilans*p.taux_visio;
  const visioMax=p.visio_heures_max/p.visio_duree_h;
  const visios=Math.min(visioDemande,visioMax);
  const rev={
   redevances:factures*p.redevance_ht,
   visio:visios*visioHt,
   b2b:b2bJours*p.b2b_prix_jour_ht,
   kits:(adds[m-1]||0)*p.kit_centre_ht
  };
  const cost={
   vald:valises*p.loyer_vald,
   controle:totalBilans*p.controle_min/60*p.referent_cout_h,
   hebergement:totalBilans*p.hebergement_bilan,
   paiement:rev.visio*(1+p.tva)*p.frais_paiement,
   b2b:b2bJours*p.b2b_cout_jour,
   kits:(adds[m-1]||0)*p.kit_cout,
   fixes:p.fixes_mois,
   lancement:m===1?p.lancement_unique:0
  };
  const revenus=Object.values(rev).reduce((a,b)=>a+b,0), couts=Object.values(cost).reduce((a,b)=>a+b,0);
  const resultat=revenus-couts;cumul+=resultat;minCumul=Math.min(minCumul,cumul);
  if(payback===null&&m>1&&cumul>=0)payback=m;
  people+=totalBilans;
  const heures={visio:visios*p.visio_duree_h,formation:(adds[m-1]||0)*p.formation_h,coordination:valises?p.coordination_h:0,
   controle:totalBilans*p.controle_min/60};
  months.push({m,valises,nouvelles:adds[m-1]||0,bilans:Math.round(bilans),b2b_jours:b2bJours,b2b_bilans:b2bBilans,
   total_bilans:Math.round(totalBilans),factures:Math.round(factures),visios:Math.round(visios),
   visios_non_servies:Math.round(Math.max(0,visioDemande-visioMax)),
   ca_reseau_ht:r2(bilans*prixHt+rev.b2b+rev.visio),
   rev:Object.fromEntries(Object.entries(rev).map(([k,v])=>[k,r2(v)])),
   cost:Object.fromEntries(Object.entries(cost).map(([k,v])=>[k,r2(v)])),
   revenus:r2(revenus),couts:r2(couts),resultat:r2(resultat),cumul:r2(cumul),
   heures_renan:r2(heures.visio+heures.formation+heures.coordination),heures_controle:r2(heures.controle)});
 }
 const years=[];
 for(let y=0;y*12<p.horizon;y++){
  const ms=months.slice(y*12,y*12+12),sum=k=>r2(ms.reduce((a,x)=>a+x[k],0));
  years.push({annee:y+1,bilans:Math.round(sum('total_bilans')),visios:Math.round(sum('visios')),ca_reseau_ht:sum('ca_reseau_ht'),
   revenus:sum('revenus'),couts:sum('couts'),resultat:sum('resultat'),valises_fin:ms[ms.length-1].valises});
 }
 const last=months[months.length-1];
 const installedTotal=adds.reduce((a,b)=>a+b,0);
 return {p,months,years,
  kpis:{
   bilans_total:Math.round(people),
   resultat_mensuel_final:last.resultat,
   resultat_annuel_final:r2(last.resultat*12),
   cumul:last.cumul,
   tresorerie_min:r2(minCumul),
   payback,
   engagement_vald:r2(installedTotal*p.engagement_vald_mois*p.loyer_vald),
   heures_renan_max:Math.max(...months.map(x=>x.heures_renan)),
   heures_controle_final:last.heures_controle,
   visios_non_servies:months.reduce((a,x)=>a+x.visios_non_servies,0),
   break_even:breakEven(p)
  }};
}
