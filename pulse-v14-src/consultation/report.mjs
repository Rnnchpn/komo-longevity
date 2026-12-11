// KŌMØ Pulse · rapport de consultation v3 (02/12/2026).
// Pages A4 imprimables (Imprimer → PDF sur l'iPad). Valeurs brutes et unités, zones par repère publié quand il existe,
// suivi personnel sinon. Aucun score composite, aucun « âge du mouvement », aucun diagnostic.
import {instrumentedRows,acquisitionConditions,CONDITION_LABELS,optionLabel} from '../motion-protocol.mjs?v=20261203-consultation-3d';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const fr=(x,d=0)=>finite(x)?(Math.round(x*10**d)/10**d).toFixed(d).replace('.',','):'—';
const dateFr=d=>new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric'}).format(new Date(d));
const ZL={priority:'Priorité',consolidate:'À consolider',solid:'Solide',follow:'Suivi personnel',missing:'Non mesuré'};
const ZC={priority:'#B4434D',consolidate:'#A8741C',solid:'#2F6B4E',follow:'#4D6A86',missing:'#9A9EA4'};

const SOURCES=[
 'Cruz-Jentoft AJ et al. Sarcopenia: revised European consensus (EWGSOP2). Age Ageing 2019 — force basse de préhension, vitesse de marche.',
 'Dodds RM et al. Grip strength across the life course: normative data. PLoS One 2014 — centiles de préhension par âge et sexe.',
 'Leong DP et al. Prognostic value of grip strength (PURE). Lancet 2015 — préhension et mortalité.',
 'Studenski S et al. Gait speed and survival in older adults. JAMA 2011 — vitesse de marche et survie.',
 'Araujo CG et al. Successful 10-second one-legged stance. Br J Sports Med 2022 — appui sur une jambe.',
 'Rikli RE, Jones CJ. Senior Fitness Test, 2013 ; CDC STEADI — lever de chaise 30 s.',
 'Alcazar J et al. Sci Rep 2020 ; J Cachexia Sarcopenia Muscle 2021 — puissance relative au lever de chaise.',
 'Pope R et al. Ankle dorsiflexion range and injury risk. Aust J Physiother 1998 — dorsiflexion en charge.',
 'Malmstrom TK, Morley JE. SARC-F. J Am Med Dir Assoc 2013 · Kempen GI et al. Short FES-I. Age Ageing 2008 · Morley JE et al. FRAIL. J Nutr Health Aging 2012.',
 'Coleman KJ et al. Exercise Vital Sign. Med Sci Sports Exerc 2012 · Hooper SL, Mackinnon LT. Sports Med 1995.',
 'Guralnik JM et al. Short Physical Performance Battery. J Gerontol 1994 — équilibre pieds alignés, 5 levers de chaise.',
 'Podsiadlo D, Richardson S. The timed « Up & Go ». J Am Geriatr Soc 1991.',
 'Mancia G et al. 2023 ESH Guidelines for the management of arterial hypertension. J Hypertens 2023 — tension artérielle.',
 'Alberti KGMM et al. The metabolic syndrome, a new worldwide definition (FID). Lancet 2005 — tour de taille.',
 'American Diabetes Association. Standards of Care in Diabetes. Diabetes Care, édition annuelle — HbA1c et glycémie à jeun.',
 'Canfield Scientific : VISIA Skin Analysis, centiles par âge (base de référence du fabricant).',
 'VALD Performance : protocoles HumanTrak, DynaMo et ForceDecks (base de connaissances VALD, 2026).'
];

function page(title,body,{n,total,name,date,cover=false}={}){
 return `<section class="rp-page${cover?' rp-cover':''}">${cover?'':`<header class="rp-run"><span class="rp-mark">KŌMØ</span><span>${esc(name)} · ${esc(date)}</span></header>`}
  ${title?`<h2 class="rp-h">${esc(title)}</h2>`:''}${body}<footer class="rp-foot"><span>Bilan de mouvement KŌMØ · non diagnostique</span><span>${n} / ${total}</span></footer></section>`;
}
function gauge(g,zone){
 if(!g)return '';
 const pct=v=>Math.max(0,Math.min(100,100*(v-g.min)/(g.max-g.min)));
 const [a,b]=g.cuts;
 return `<div class="rp-gauge"><div class="rp-track"><i style="left:0;width:${pct(a)}%;background:#E9C9C6"></i><i style="left:${pct(a)}%;width:${pct(b)-pct(a)}%;background:#EBD9B4"></i><i style="left:${pct(b)}%;width:${100-pct(b)}%;background:#CFE0D3"></i>
  <b style="left:${pct(g.value)}%"></b>${finite(g.target)?`<s style="left:${pct(g.target)}%"></s>`:''}</div>
  <div class="rp-gl"><span>${esc(fr(g.min,g.decimals))}</span><span>${esc(g.label)} : <strong>${esc(fr(g.value,g.decimals))} ${esc(g.unit)}</strong>${finite(g.target)?' · objectif '+esc(fr(g.target,g.decimals))+' '+esc(g.unit):''}</span><span>${esc(fr(g.max,g.decimals))}</span></div></div>`;
}
function bodyMap(sym){
 const rank={priority:3,consolidate:2,solid:1};const zone={};
 for(const s of sym){if(s.weaker==='balanced')continue;const k=s.region+'_'+s.weaker;if(!zone[k]||rank[s.zone]>rank[zone[k]])zone[k]=s.zone;}
 const col=(r,side)=>zone[r+'_'+side]?ZC[zone[r+'_'+side]]:'#E6E3DD';
 const seg=(x,y,w,h,r,side)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w,h)/2}" fill="${col(r,side)}"/>`;
 return `<svg viewBox="0 0 160 330" class="rp-body"><circle cx="80" cy="26" r="17" fill="#E6E3DD"/><rect x="56" y="48" width="48" height="92" rx="16" fill="#E6E3DD"/>
  ${seg(34,52,16,62,'arm','right')}${seg(110,52,16,62,'arm','left')}${seg(30,116,18,34,'hand','right')}${seg(112,116,18,34,'hand','left')}
  ${seg(56,134,22,26,'hip','right')}${seg(82,134,22,26,'hip','left')}${seg(56,160,22,30,'thigh_front','right')}${seg(82,160,22,30,'thigh_front','left')}
  ${seg(56,190,22,30,'thigh_back','right')}${seg(82,190,22,30,'thigh_back','left')}${seg(57,222,20,20,'knee','right')}${seg(83,222,20,20,'knee','left')}
  ${seg(58,244,18,50,'leg','right')}${seg(84,244,18,50,'leg','left')}${seg(56,296,22,18,'ankle','right')}${seg(82,296,22,18,'ankle','left')}
  <text x="20" y="326" font-size="11" fill="#6A6D73">Droite</text><text x="112" y="326" font-size="11" fill="#6A6D73">Gauche</text></svg>`;
}
const measureRows=ms=>ms.filter(m=>m.value!==null&&m.value!==undefined).map(m=>`<tr><td>${esc(m.label)}</td><td class="rp-n"><strong>${esc(m.value)}</strong> ${esc(m.unit||'')}</td>
 <td class="rp-ref">${esc(m.reference||'')}</td><td><span class="rp-z" style="color:${ZC[m.zone]||ZC.follow}">${esc(ZL[m.zone]||'')}</span></td></tr>`).join('');

export function renderReport(A){
 const date=dateFr(A.room.created_at),name=A.name||'Patient',pages=[];
 const sex=A.profile?.sex==='female'?'femme':A.profile?.sex==='male'?'homme':'';
 const track=A.tracks[A.track]?.label||'';
 const caps=[...(A.plan?.capacities||[]),...(A.perf?.blocks||[]).filter(b=>b.zone!=='missing')];
 const keyOf=c=>{const m=c.measures?.find(x=>x.value!==null&&x.value!==undefined);return m?{v:m.value,u:m.unit,l:m.label}:null;};
 // 1. Couverture et synthèse
 pages.push(['',`<div class="rp-cover-top"><span class="rp-mark rp-big">KŌMØ</span><span>${esc(A.org?.name||'')}</span></div>
  <h1 class="rp-title">Bilan de mouvement</h1>
  <p class="rp-who"><strong>${esc(name)}</strong>${A.age!==null&&A.age!==undefined?' · '+A.age+' ans':''}${sex?' · '+sex:''}${A.code?' · '+esc(A.code):''}<br>${esc(date)} · parcours ${esc(track.toLowerCase())} · protocole ${esc(A.protocol.code)} ${esc(A.protocol.version)}</p>
  <p class="rp-headline">${esc(A.plan?.headline||A.perf?.headline||'')}</p>
  <div class="rp-caps">${caps.map(c=>{const k=keyOf(c);return `<div class="rp-cap"><span class="rp-zdot" style="background:${ZC[c.zone]}"></span><b>${esc(c.name)}</b>
   <span class="rp-kv">${k?`<strong>${esc(k.v)}</strong>${String(k.u||'').startsWith('°')?'':' '}${esc(k.u||'')}`:'—'}</span><span class="rp-kl">${esc(k?.l||'')}</span><span class="rp-z" style="color:${ZC[c.zone]}">${esc(ZL[c.zone])}</span></div>`;}).join('')}</div>
  ${A.qTiles.length?`<div class="rp-qrow">${A.qTiles.slice(0,6).map(([l,v,s])=>`<div><span>${esc(l)}</span><strong>${esc(v)}</strong><em>${esc(s)}</em></div>`).join('')}</div>`:''}
  <p class="rp-note">Les zones situent chaque mesure par rapport à un repère publié quand il existe (sources en dernière page). « Suivi personnel » : pas de repère validé, on compare vos mesures d’un bilan à l’autre. Ce bilan fonctionnel ne pose pas de diagnostic.</p>`,{cover:true}]);
 // 2. Capacités détaillées (longévité)
 if(A.plan){
  pages.push(['Vos capacités',A.plan.capacities.filter(c=>c.zone!=='missing').map(c=>`<div class="rp-block"><div class="rp-bh"><h3>${esc(c.name)}</h3><span class="rp-z" style="color:${ZC[c.zone]}">${esc(ZL[c.zone])}</span></div>
   <p class="rp-why">${esc(c.why)}</p>${c.gauge?gauge(c.gauge,c.zone):''}<table class="rp-t">${measureRows(c.measures)}</table></div>`).join('')]);
 }
 // 3. Symétries et mobilité
 if(A.sym.length){
  pages.push(['Symétrie gauche-droite',`<div class="rp-sym"><div>${bodyMap(A.sym)}<p class="rp-cap2">Vue de face : votre gauche est à droite de l’image. Couleur = zone de l’écart le plus marqué.</p></div>
   <table class="rp-t"><tr><th>Mesure</th><th class="rp-n">Gauche</th><th class="rp-n">Droite</th><th class="rp-n">Écart</th><th></th></tr>
   ${A.sym.map(s=>`<tr><td>${esc(s.label)}</td><td class="rp-n">${esc(fr(s.left,s.unit==='N'?0:1))} ${esc(s.unit)}</td><td class="rp-n">${esc(fr(s.right,s.unit==='N'?0:1))} ${esc(s.unit)}</td>
    <td class="rp-n"><strong>${s.angle?esc(fr(s.gap,0))+'°':esc(fr(s.lsi,0))+' %'}</strong></td><td><span class="rp-z" style="color:${ZC[s.zone]}">${esc(ZL[s.zone])}</span></td></tr>`).join('')}</table></div>
   <p class="rp-note">Force et saut : côté faible ÷ côté fort, repère 90 %, priorité à 85 % et moins. Angles : écart entre les deux côtés, à surveiller dès 5°. Tenez compte de votre côté dominant.</p>`]);
 }
 // 4. Performance
 if(A.perf&&A.perf.measured){
  pages.push(['Profil performance',A.perf.blocks.filter(b=>b.zone!=='missing'&&b.id!=='perf_symmetry').map(b=>`<div class="rp-block"><div class="rp-bh"><h3>${esc(b.name)}</h3><span class="rp-z" style="color:${ZC[b.zone]}">${esc(ZL[b.zone])}</span></div>
   <p class="rp-why">${esc(b.why)}</p><table class="rp-t">${measureRows(b.measures)}</table></div>`).join('')+
   (A.perf.recos.length?`<div class="rp-block"><h3>Axes de travail</h3>${A.perf.recos.map(r=>`<div class="rp-reco"><b>${esc(r.title)}</b><span>${esc(r.detail)}</span><em>Objectif : ${esc(r.target)}</em></div>`).join('')}</div>`:'')]);
 }
 // 5. Programme
 if(A.plan){
  pages.push(['Votre programme de 6 semaines',`${A.plan.priorities.length?`<div class="rp-prios">${A.plan.priorities.map((p,i)=>`<div><span class="rp-pn">${i+1}</span><b>${esc(p.name)}</b><em>${esc(p.objective)}</em><span>${esc(p.basis||'')}</span></div>`).join('')}</div>`:''}
   <table class="rp-t rp-ex"><tr><th>Exercice</th><th>Dose</th><th>Fréquence</th><th>Comment</th></tr>${A.plan.exercises.map(e=>`<tr><td><b>${esc(e.title)}</b><br><span class="rp-ref">${esc(e.relevance)}</span></td><td>${esc(e.dose)}</td><td>${esc(e.frequency)}</td>
    <td>${esc(e.instructions)}<br><span class="rp-ref">Progression : ${esc(e.progression)} · ${esc(e.caution)}</span></td></tr>`).join('')}</table>
   <p class="rp-note">${esc(A.plan.schedule)} ${esc(A.plan.recheck)} ${esc(A.plan.safeguards)}</p>`]);
 }
 // 6. Résultats détaillés, évolution, méthode
 const rows=instrumentedRows(A.results).filter(r=>A.steps.some(s=>s.id===r.id));
 const cond=acquisitionConditions(A.results);
 const condText=Object.entries(CONDITION_LABELS).map(([k,[l,opts]])=>cond[k]?l+' : '+optionLabel(opts,cond[k]):'').filter(Boolean).join(' · ');
 const traj=A.traj&&A.traj.points.length>1?`<h3 class="rp-h3">Évolution</h3><table class="rp-t"><tr><th>Mesure</th>${A.traj.points.map(p=>`<th class="rp-n">${esc(p.label)}</th>`).join('')}<th class="rp-n">Écart</th></tr>
  ${A.traj.rows.slice(0,14).map(r=>`<tr><td>${esc(r.label)}</td>${r.display.map(v=>`<td class="rp-n">${esc(v)}</td>`).join('')}<td class="rp-n"><strong style="color:${r.verdict==='favorable'?ZC.solid:r.verdict==='defavorable'?ZC.priority:'inherit'}">${esc(r.deltaDisplay)}</strong></td></tr>`).join('')}</table>
  ${A.traj.warnings.map(w=>`<p class="rp-note">${esc(w)}</p>`).join('')}`:'';
 pages.push(['Résultats détaillés',`<div class="rp-raw">${rows.map(r=>`<div class="rp-rr"><b>${esc(r.name)}</b><span class="rp-ref">${esc(r.device)}</span>
   ${r.lines.map(l=>`<span>${esc(l)}</span>`).join('')}${r.note?`<span class="rp-ref">Note : ${esc(r.note)}</span>`:''}</div>`).join('')}</div>
  ${condText?`<p class="rp-note">Conditions de mesure : ${esc(condText)}. Mêmes conditions à chaque contrôle.</p>`:''}${traj}`]);
 pages.push(['Méthode et sources',`<p class="rp-why">Mesures réalisées avec VALD HumanTrak (caméra 3D sans marqueur) et DynaMo Plus (dynamomètre), complétées des constantes, de la composition corporelle, de l’analyse de peau Canfield VISIA et du compte rendu de laboratoire ; les plateformes de force ForceDecks Mini ne servent qu’à l’option Performance. Protocole KŌMØ ${esc(A.protocol.version)}. Chaque valeur est relue par le praticien. L’analyse de la marche HumanTrak est un test personnalisé (angles mesurés sur des images clés) : valeurs indicatives, comparables d’un bilan à l’autre dans les mêmes conditions.</p>
  <ol class="rp-src">${SOURCES.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
  <div class="rp-sign"><div><span>${A.track==='locomotor_longevity'?'Opérateur KŌMØ Motion':'Praticien'}</span><b>${esc(A.operator)}</b></div><div><span>Lieu</span><b>${esc(A.org?.name||'')}</b></div><div><span>Prochain contrôle</span><b>${A.traj?.nextControl?esc(dateFr(A.traj.nextControl)):'dans 6 semaines'}</b></div></div>
  <p class="rp-note">Ce document ne remplace pas un avis médical. En cas de douleur, de malaise, de chute ou de symptôme nouveau, consultez votre médecin.</p>`]);
 const total=pages.length;
 return `<style>${CSS}</style><div class="rp-bar"><button id="rpBack">Retour</button><span>Rapport · ${esc(name)}</span><button id="rpPrint" class="rp-pr">Imprimer ou enregistrer en PDF</button></div>
  <div class="rp">${pages.map(([t,b,o],i)=>page(t,b,{...(o||{}),n:i+1,total,name,date})).join('')}</div>`;
}

const CSS=`
body.report-mode{background:#3A3C40}
.rp-bar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:14px;padding:calc(10px + env(safe-area-inset-top,0px)) 20px 10px;background:#0B0C0E;color:#EEE6D4;font:15px "Manrope",system-ui,sans-serif}
.rp-bar span{flex:1;color:#A9ADB3}
.rp-bar button{min-height:46px;padding:0 18px;border-radius:999px;background:#1D1F23;color:#EEE6D4;font-weight:600}
.rp-bar .rp-pr{background:#B8955C;color:#1E170B}
.rp{display:flex;flex-direction:column;align-items:center;gap:18px;padding:22px 10px 60px}
.rp-page{position:relative;width:210mm;min-height:297mm;background:#FFFFFF;color:#0B0C0E;padding:15mm 16mm 18mm;box-shadow:0 20px 60px rgba(0,0,0,.35);font:10pt/1.45 "Manrope",system-ui,sans-serif;overflow:hidden}
.rp-run{display:flex;justify-content:space-between;color:#7C7F86;font-size:8.5pt;border-bottom:.6pt solid #DEDBD4;padding-bottom:3mm;margin-bottom:6mm}
.rp-mark{font-weight:700;font-family:"Manrope",-apple-system,"Segoe UI",Arial,sans-serif;letter-spacing:.16em;color:#0B0C0E}
.rp-big{font-size:22pt}
.rp-foot{position:absolute;left:16mm;right:16mm;bottom:8mm;display:flex;justify-content:space-between;color:#8B8F95;font-size:7.5pt}
.rp-h{font:620 24pt/1.1 "Manrope",-apple-system,"Segoe UI",Arial,sans-serif;margin:0 0 5mm}
.rp-h3{font:620 16pt "Manrope",-apple-system,"Segoe UI",Arial,sans-serif;margin:7mm 0 2mm}
.rp-cover{background:radial-gradient(120% 70% at 100% 0%,#EFE3C8 0,#FFFFFF 55%)}
.rp-cover-top{display:flex;justify-content:space-between;align-items:baseline;color:#6A6D73;font-size:9pt}
.rp-title{font:620 46pt/1 "Manrope",-apple-system,"Segoe UI",Arial,sans-serif;margin:22mm 0 4mm;color:#0B0C0E}
.rp-who{font-size:11pt;color:#4D5056;margin:0 0 10mm}
.rp-who strong{color:#0B0C0E;font-size:13pt}
.rp-headline{font:620 19pt/1.25 "Manrope",-apple-system,"Segoe UI",Arial,sans-serif;max-width:150mm;margin:0 0 8mm;color:#0B0C0E}
.rp-caps{display:grid;grid-template-columns:repeat(3,1fr);gap:3.5mm}
.rp-cap{position:relative;border:.6pt solid #DEDBD4;border-radius:4mm;padding:4mm 4mm 3.5mm;background:#fff;display:flex;flex-direction:column;gap:1mm;min-height:33mm}
.rp-zdot{position:absolute;top:4mm;right:4mm;width:3mm;height:3mm;border-radius:50%}
.rp-cap b{font-size:10pt}
.rp-kv strong{font:620 21pt/1 "Manrope",-apple-system,"Segoe UI",Arial,sans-serif}
.rp-kl{color:#6A6D73;font-size:8pt}
.rp-z{font-size:8.5pt;font-weight:600}
.rp-qrow{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin-top:6mm}
.rp-qrow div{border-top:.6pt solid #DEDBD4;padding-top:2.5mm}
.rp-qrow span{display:block;color:#6A6D73;font-size:8pt}
.rp-qrow strong{font:620 15pt "Manrope",-apple-system,"Segoe UI",Arial,sans-serif}
.rp-qrow em{display:block;font-style:normal;font-size:8pt;color:#4D5056}
.rp-note{color:#6A6D73;font-size:8.3pt;margin:5mm 0 0;max-width:170mm}
.rp-block{border-top:.6pt solid #DEDBD4;padding:3.5mm 0 2mm;break-inside:avoid}
.rp-bh{display:flex;justify-content:space-between;align-items:baseline}
.rp-block h3{font:620 15pt "Manrope",-apple-system,"Segoe UI",Arial,sans-serif;margin:0}
.rp-why{color:#4D5056;margin:1mm 0 2.5mm;font-size:9pt}
.rp-t{width:100%;border-collapse:collapse;font-size:8.8pt}
.rp-t td,.rp-t th{padding:1.6mm 1.5mm;border-bottom:.4pt solid #E9E7E2;vertical-align:top;text-align:left}
.rp-t th{color:#7C7F86;font-weight:500;font-size:8pt}
.rp-n{text-align:right!important;font-variant-numeric:tabular-nums;white-space:nowrap}
.rp-ref{color:#7C7F86;font-size:8pt}
.rp-gauge{margin:1mm 0 3mm}
.rp-track{position:relative;height:3mm;border-radius:2mm;background:#EEE7DA}
.rp-track i{position:absolute;top:0;bottom:0}
.rp-track i:first-child{border-radius:2mm 0 0 2mm}.rp-track i:nth-child(3){border-radius:0 2mm 2mm 0}
.rp-track b{position:absolute;top:-1.2mm;width:1.4mm;height:5.4mm;margin-left:-.7mm;border-radius:1mm;background:#0B0C0E}
.rp-track s{position:absolute;top:-1.2mm;width:0;height:5.4mm;border-left:.8pt dashed #0B0C0E}
.rp-gl{display:flex;justify-content:space-between;color:#7C7F86;font-size:7.5pt;margin-top:1mm}
.rp-gl strong{color:#0B0C0E}
.rp-sym{display:grid;grid-template-columns:45mm 1fr;gap:8mm;align-items:start}
.rp-body{width:45mm;height:auto}
.rp-cap2{font-size:7.5pt;color:#7C7F86}
.rp-reco{display:grid;gap:.6mm;padding:2mm 0;border-bottom:.4pt solid #E9E7E2}
.rp-reco span{color:#4D5056;font-size:8.8pt}.rp-reco em{font-style:normal;color:#8A6A35;font-size:8.5pt}
.rp-prios{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin-bottom:5mm}
.rp-prios div{border:.6pt solid #DEDBD4;border-radius:4mm;padding:3.5mm;background:#fff;display:flex;flex-direction:column;gap:1mm}
.rp-pn{width:6mm;height:6mm;border-radius:50%;background:#0B0C0E;color:#FFFFFF;display:grid;place-items:center;font-size:8pt}
.rp-prios em{font-style:normal;color:#8A6A35;font-size:9pt}.rp-prios span{color:#7C7F86;font-size:7.8pt}
.rp-ex td{font-size:8.4pt}
.rp-raw{columns:2;column-gap:8mm}
.rp-rr{break-inside:avoid;display:flex;flex-direction:column;gap:.5mm;padding:2mm 0;border-bottom:.4pt solid #E9E7E2;font-size:8.4pt}
.rp-src{font-size:8pt;color:#4D5056;padding-left:5mm}
.rp-src li{margin-bottom:1.4mm}
.rp-sign{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin-top:8mm;border-top:.6pt solid #DEDBD4;padding-top:4mm}
.rp-sign span{display:block;color:#7C7F86;font-size:8pt}
@media print{
 @page{size:A4;margin:0}
 body.report-mode{background:#fff}
 .rp-bar{display:none}
 .rp{padding:0;gap:0}
 .rp-page{box-shadow:none;break-after:page;width:210mm;height:297mm}
}
@media (max-width:820px){.rp-page{transform-origin:top center;zoom:.72}}
`;
