import { rm, mkdir, cp, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const root=process.cwd();
const src=join(root,'pulse-v14-src');
const out=join(root,'site','pulse-v14');
const release=spawnSync(process.execPath,['scripts/pulse-v14-release.mjs','20261214-skin-v1'],{cwd:root,stdio:'inherit'});
if(release.status!==0)throw new Error('[pulse-v14] release versioning failed');

// Syntax and integration gates for the consultation runtime before it is copied to the public build.
for (const file of ['consultation/studio.js','consultation/skin-intelligence.mjs']) {
  const check=spawnSync(process.execPath,['--check',join(src,file)],{cwd:root,stdio:'inherit'});
  if(check.status!==0)throw new Error('[pulse-v14] JavaScript syntax check failed: '+file);
}
const sourceHtml=await readFile(join(src,'consultation','index.html'),'utf8');
const sourceStudio=await readFile(join(src,'consultation','studio.js'),'utf8');
if(!sourceHtml.includes('./skin-intelligence.css'))throw new Error('[pulse-v14] Skin stylesheet is not linked');
if(!sourceStudio.includes('mountSkinIntelligence'))throw new Error('[pulse-v14] Skin module is not integrated into consultation');

await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
await cp(src,out,{recursive:true});

const html=await readFile(join(out,'index.html'),'utf8');
const app=await readFile(join(out,'app.js'),'utf8');
for(const required of ['./styles.css','./app.js','Votre santé en mouvement']){
  if(!html.includes(required))throw new Error('[pulse-v14] missing '+required);
}
if(/myodev|myocare/i.test(app))throw new Error('[pulse-v14] legacy Myodev/Myocare reference detected');
if(!app.includes("motion-v1.0"))throw new Error('[pulse-v14] Motion v1.0 binding missing');
console.log('[pulse-v14] patient-first Pulse built');
