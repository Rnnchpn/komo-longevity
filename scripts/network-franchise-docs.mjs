// KŌMØ Réseau — documents de franchise générés depuis le protocole (07/12/2026).
// Le manuel de l'opérateur et la fiche de la valise sont produits à partir de pulse-v14-src/motion-protocol.mjs et
// de pulse-v14-src/reseau/network-model.mjs : une étape, une consigne ou un point de contrôle n'existe qu'à un endroit.
//   node scripts/network-franchise-docs.mjs          → écrit docs/reseau/MANUEL_OPERATEUR.md et docs/reseau/VALISE.md
//   node scripts/network-franchise-docs.mjs --check  → échoue si les documents ne correspondent plus au protocole
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {PROTOCOL,TRACKS,SKIP_REASONS,SAFETY_QUESTIONS,CONSENT,stepsForTrack,trackStep} from '../pulse-v14-src/motion-protocol.mjs?v=20261203-consultation-3d';
import {NETWORK_STANDARD,VALISE_CHECKLIST,valiseInventory,REMOTE_REVIEW_ATTESTATION,REVIEW_DECISIONS}
 from '../pulse-v14-src/reseau/network-model.mjs?v=20261203-consultation-3d';

const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const OUT=join(ROOT,'docs','reseau');
const track=NETWORK_STANDARD.track,T=TRACKS[track],steps=stepsForTrack(track).map(s=>trackStep(s,track)),inv=valiseInventory(track);
const head=title=>`# ${title}\n\n> Document généré par \`scripts/network-franchise-docs.mjs\` depuis le protocole ${PROTOCOL.code} `+
 `v${PROTOCOL.version} (parcours « ${T.label} »). Ne pas le modifier à la main : modifier le protocole puis régénérer.\n`;
const num=v=>String(v).replace('.',',');
const bounds=f=>f.min!==undefined&&f.max!==undefined?` (${num(f.min)} à ${num(f.max)}${f.unit==='°'?'°':' '+(f.unit||'')})`:'';

function manual(){
 const L=[head('Manuel de l’opérateur · bilan standard du réseau'),''];
 L.push('## Le bilan en une page','',
  `- Parcours : **${T.label}** · ${T.duration} · ${steps.length} étapes en ${inv.stations.length} stations.`,
  `- ${T.lead}`,
  '- L’opérateur réalise les mesures et les saisit dans la consultation iPad PULSE. Il n’interprète pas les résultats : le référent KŌMØ revoit chaque bilan à distance, échange avec le patient en visio et décide.',
  '- Aucune mesure ne se fait hors protocole. Une étape impossible est déclarée « non réalisée » avec son motif, jamais inventée ni estimée.','');
 L.push('## Déroulé de la journée','',
  '1. **Avant le premier bilan** : contrôle de la valise dans PULSE Réseau (`/reseau/`, carte « Valise du jour »). Sans contrôle conforme, les bilans du jour ne peuvent pas être transmis.',
  '2. **Accueil** : dans la consultation iPad (`/consultation/`), nouveau patient, parcours « '+T.label+' ».',
  '3. **Consentement et questionnaire** : le patient les remplit sur son téléphone avec le QR code PULSE (consentement '+CONSENT.version+', puis questionnaires), en salle d’attente, avant les tests. Ce temps ne compte pas dans la durée du bilan.',
  '4. **Questions de sécurité** (ci-dessous), puis les stations dans l’ordre.',
  '5. **Transmission** : dans PULSE Réseau, le bilan terminé apparaît « À transmettre ». Cocher l’attestation, transmettre.',
  '6. **Visio, si le client l’a choisie** : gardez PULSE Réseau ouvert. Quand le référent appelle, « Rejoindre la visio » apparaît sur le bilan. iPad face au patient.',
  '7. **Décision du référent** : validé (le rapport peut être remis), reprise demandée (refaire les étapes indiquées puis retransmettre) ou orientation vers un médecin (le rapport n’est pas remis).','');
 L.push('### Attestation à la transmission','',`> ${REMOTE_REVIEW_ATTESTATION}`,'');
 L.push('### Décisions possibles du référent','',...REVIEW_DECISIONS.map(([,l,h])=>`- **${l}** : ${h}`),'');
 L.push('## Questions de sécurité (avant le premier test)','',
  'Poser chaque question. Une réponse positive : ne pas réaliser les tests concernés, les déclarer « non réalisés · Sécurité », et le signaler au référent.','',
  ...SAFETY_QUESTIONS.map(q=>`- ${q}`),'');
 L.push('## Motifs de non-réalisation','',...SKIP_REASONS.filter(([k])=>k!=='not_in_track').map(([k,l])=>`- **${l}** (\`${k}\`)`),
  '','« Douleur » et « Sécurité » sont signalés en priorité au référent ; « Erreur technique » et « Appareil indisponible » lui proposent une reprise.','');
 for(const st of inv.stations){
  L.push(`## Station ${st.id} · ${st.label}`,'',`**Installation.** ${st.place}`,'');
  for(const id of st.steps){
   const s=steps.find(x=>x.id===id);
   L.push(`### ${s.title}`,'');
   if(s.device)L.push(`- **Matériel** : ${s.device}`);
   if(s.trials)L.push(`- **Essais** : ${s.trials}`);
   if(s.vald)L.push(`- **App VALD** : ${s.vald.app} · ${s.vald.test}${s.vald.settings?' · '+s.vald.settings:''}`);
   L.push('');
   if(s.setup)L.push(`**Installation du patient.** ${s.setup}`,'');
   if(s.script)L.push(`**À dire.** ${s.script}`,'');
   if(s.instruction)L.push(`**Réalisation.** ${s.instruction}`,'');
   if(s.vald?.tip)L.push(`**Astuce VALD.** ${s.vald.tip}`,'');
   const fields=(s.fields||[]).filter(f=>!f.optional);
   if(fields.length||(s.choices||[]).length){
    L.push('**À saisir dans PULSE.**','');
    for(const f of fields)L.push(`- ${f.label}${f.unit?' · '+f.unit:''}${bounds(f)}${f.vald?' — VALD : « '+f.vald+' »':''}`);
    for(const c of s.choices||[])L.push(`- ${c.label} : ${c.options.map(o=>o[1]).join(' / ')}`);
    L.push('');
   }
  }
 }
 L.push('## Après la décision','',
  '- **Validé** : le rapport peut être remis au patient depuis la consultation (synthèse).',
  '- **Reprise demandée** : refaire uniquement les étapes indiquées, dans le même dossier de la consultation, dans les 7 jours suivant le bilan, après le contrôle de la valise du jour ; puis retransmettre. PULSE refuse la retransmission tant qu’une étape demandée n’a pas été refaite.',
  '- **Orienté vers un médecin** : le rapport n’est pas remis ; le centre organise la consultation médicale avec le patient.','');
 return L.join('\n');
}

function valise(){
 const L=[head('La valise · matériel, installation et contrôle quotidien'),''];
 L.push('## Contenu','','| Appareil | Nombre |','|---|---:|',...inv.devices.map(d=>`| ${d.label} | ${d.count} |`),'');
 if(inv.excluded.length)L.push(`Hors valise (non utilisés par le parcours « ${T.label} ») : ${inv.excluded.join(' · ')}.`,'');
 L.push('À fournir par le centre : iPad avec PULSE (consultation et réseau) et une connexion internet stable pour la visio ; table d’examen stable ; chaise de 43 cm sans accoudoirs ; couloir dégagé d’au moins 6 m (4 m chronométrés + 2 m pour ne pas ralentir avant l’arrivée) ; fond uni pour la photographie posturale ; trousse de secours et procédure d’urgence affichée.','');
 L.push('## Stations','','| Station | Installation | Étapes |','|---|---|---|',
  ...inv.stations.map(s=>`| ${s.id} · ${s.label} | ${s.place.replace(/\|/g,'/')} | ${s.steps.map(id=>steps.find(x=>x.id===id).title).join(' · ')} |`),'');
 L.push(`## Contrôle quotidien (${NETWORK_STANDARD.checklist_version})`,'',
  'Dans PULSE Réseau, carte « Valise du jour », avant le premier bilan. Un seul point non coché rend le contrôle non conforme ; les bilans terminés ce jour-là avant un contrôle conforme ne peuvent pas être transmis.','',
  '| Station | Point de contrôle | Détail |','|---|---|---|',
  ...VALISE_CHECKLIST.map(c=>`| ${c.station||'—'} | ${c.label} | ${c.detail} |`),'');
 return L.join('\n');
}

const docs={'MANUEL_OPERATEUR.md':manual(),'VALISE.md':valise()};
if(process.argv.includes('--check')){
 const stale=[];
 for(const [name,text] of Object.entries(docs)){
  const cur=await readFile(join(OUT,name),'utf8').catch(()=>null);
  if(cur!==text)stale.push(name);
 }
 if(stale.length){console.error('[network-docs] à régénérer : '+stale.join(', ')+' (node scripts/network-franchise-docs.mjs)');process.exit(1);}
 console.log('[network-docs] PASS · documents à jour avec le protocole v'+PROTOCOL.version);
}else{
 await mkdir(OUT,{recursive:true});
 for(const [name,text] of Object.entries(docs))await writeFile(join(OUT,name),text);
 console.log('[network-docs] écrits : '+Object.keys(docs).map(n=>'docs/reseau/'+n).join(', '));
}
