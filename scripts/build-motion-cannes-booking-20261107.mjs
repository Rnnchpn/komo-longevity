import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(dirname(fileURLToPath(import.meta.url)));
const source=join(root,'src/pages/motion-cannes-booking-200.html');
const folder=join(root,'site/fr/reserver-motion-cannes');
await mkdir(folder,{recursive:true});
let html=await readFile(source,'utf8');
const required=[
 'KŌMØ Motion Cannes — Bilan fonctionnel 60 min · 200 €',
 'id="bookingForm"',
 'mailto:contact@komolongevity.com',
 '200 €',
 '60 min',
 'non médical',
 'politique de confidentialité'
];
if(!required.every(x=>html.includes(x)))throw Error('booking page incomplete');
if(!html.includes('form.addEventListener')||!html.includes('reportValidity()'))throw Error('booking form not functional');
html=html.replace(',"availability":"https://schema.org/PreOrder"','');
await writeFile(join(folder,'index.html'),html,'utf8');
// Short print-friendly route for posters, QR codes, and social bios.
const short=join(root,'site/motion-cannes');
await mkdir(short,{recursive:true});
await writeFile(join(short,'index.html'),'<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0;url=/fr/reserver-motion-cannes/"><title>KŌMØ Motion Cannes</title><link rel="canonical" href="https://komolongevity.com/fr/reserver-motion-cannes/"></head><body><p><a href="/fr/reserver-motion-cannes/">Découvrir KŌMØ Motion à Cannes — 200 € / 60 min</a></p></body></html>','utf8');
// 09/12/2026 : plus d'encart « 60 min · 200 € » sur /fr/motion ; la page Motion décrit la consultation Longévité v4
// et l'ancien formulaire n'est servi que derrière la redirection vers /fr/reserver/?lieu=cannes (vercel.json).
console.log('[motion-cannes-booking] French booking request page and short alias built');
