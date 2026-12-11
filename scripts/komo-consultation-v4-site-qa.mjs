// 09/12/2026 — Contrôle final du site public : une seule consultation décrite, celle du protocole PULSE v4.
// Échec du build si une page publique annonce encore l'ancien bilan (14 mesures, 60 min sur plateformes
// de force, encart Cannes « présentiel de 60 minutes ») ou si l'accueil ne compte pas le bon nombre de mesures.
import {readFile,readdir} from 'node:fs/promises';
import {join,relative,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {stepsForTrack,DEFAULT_TRACK,PROTOCOL} from '../pulse-v14-src/motion-protocol.mjs';

const root=dirname(dirname(fileURLToPath(import.meta.url)));
const site=join(root,'site');
const N=stepsForTrack(DEFAULT_TRACK).length;
// Outils internes (PULSE) et anciennes adresses servies uniquement derrière une redirection de vercel.json.
const SKIP=/^(pulse-v1\d|pulse|bilan-en-ligne|fr\/bilan-en-ligne|en\/motion-online|es\/motion-online|motion-cannes|fr\/reserver-motion-cannes|circle|fr\/circle|es\/circle)\//;
const STALE=[
 [/\b14(?:&nbsp;|\s| )(?:mesures|measurements|mediciones)\b/i,'14 mesures'],
 [/(?:plateformes de force et (?:au )?dynamomètre|force (?:plates|platforms) and a dynamometer|plataformas de fuerza y (?:un )?dinamómetro)/i,'plateformes de force + dynamomètre'],
 [/VALD ForceDecks/,'ForceDecks présenté comme instrument du bilan'],
 [/plateformes de force et sauts|force plates and jumps|plataformas de fuerza y saltos|option Performance|Performance option|opción Performance/i,'option Performance sur plateformes de force (absente de la consultation v4)'],
 [/présentiel de 60 minutes|60 minutes (?:avec un opérateur|with an operator)|60 minutos con un operador/i,'ancien bilan de 60 minutes'],
 [/data-motion-cannes-booking-200/,'encart Cannes 60 min · 200 €']
];
async function pages(dir,out=[]){
 for(const e of await readdir(dir,{withFileTypes:true})){
  const p=join(dir,e.name);
  if(e.isDirectory())await pages(p,out);
  else if(e.name.endsWith('.html'))out.push(p);
 }
 return out;
}
const fail=[];let checked=0;
for(const p of await pages(site)){
 const rel=relative(site,p).split('\\').join('/');
 if(SKIP.test(rel))continue;
 checked++;
 const h=await readFile(p,'utf8');
 for(const [re,label] of STALE)if(re.test(h))fail.push(`${rel} : ${label}`);
}
for(const rel of ['index.html','fr/index.html','en/index.html','es/index.html']){
 const h=await readFile(join(site,rel),'utf8');
 if(!h.includes(`data-count="${N}"`))fail.push(`${rel} : le compteur de mesures n'affiche pas ${N}`);
 if(!/HumanTrak/.test(h)||!/VISIA/.test(h))fail.push(`${rel} : HumanTrak ou VISIA absent de l'accueil`);
}
if(fail.length){console.error('[consultation-v4-site] ÉCHEC\n  '+fail.slice(0,30).join('\n  '));process.exit(1)}
console.log(`[consultation-v4-site] PASS · ${checked} pages publiques · protocole ${PROTOCOL.version} · ${N} mesures annoncées · aucune trace de l'ancien bilan`);
