// 29/12/2026 — Séance KŌMØ des trois programmes (Longévité, Golf, Combat), servie par PULSE : pulse.komolongevity.com/bilans/.
// Démonstration, non référencée. Tout ce dont la page a besoin est copié dans son dossier, en chemins relatifs : sur l'adresse
// de PULSE, les dossiers du site public n'existent pas. Passe après la refonte du site, dont elle reprend les personnages et la feuille.
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url))), src = join(root, 'src', 'seance'), regles = join(root, 'src', 'programmes');
const pulse = join(root, 'site', 'pulse-v14'), out = join(pulse, 'bilans'), refonte = join(root, 'src', 'refonte-2026');
const { ASSET_VERSION } = await import(pathToFileURL(join(refonte, 'site.mjs')).href);
const essai = spawnSync(process.execPath, ['--test', join(regles, 'tests', 'programmes.test.mjs')], { encoding: 'utf8' });
if (essai.status !== 0) { console.error(essai.stdout); process.exit(1); }

await rm(join(root, 'site', 'seance'), { recursive: true, force: true }); // ancienne place, jamais publiée
await rm(out, { recursive: true, force: true });
for (const d of ['programmes', 'commun/fonts', 'commun/img']) await mkdir(join(out, d), { recursive: true });
for (const f of ['protocole.mjs', 'lecture.mjs', 'import-vald.mjs']) await cp(join(regles, f), join(out, 'programmes', f));
for (const f of ['exemples.mjs', 'seance.css']) await cp(join(src, f), join(out, f));
for (const f of ['corps.js', 'performance.js', 'banc.js', 'personnages']) await cp(join(refonte, f), join(out, 'commun', f), { recursive: true });
for (const f of (await readdir(join(refonte, 'fonts'))).filter((x) => x.startsWith('albert'))) await cp(join(refonte, 'fonts', f), join(out, 'commun', 'fonts', f));
await cp(join(refonte, 'img', 'mer'), join(out, 'commun', 'img', 'mer'), { recursive: true });
const local = (t, vers) => t.replaceAll('/assets/refonte/', vers);
await writeFile(join(out, 'commun', 'refonte.css'), local(await readFile(join(refonte, 'refonte.css'), 'utf8'), './'), 'utf8');
for (const f of ['corps.js', 'performance.js', 'banc.js']) await writeFile(join(out, 'commun', f), local(await readFile(join(out, 'commun', f), 'utf8'), './commun/'), 'utf8');
await writeFile(join(out, 'app.mjs'), local(await readFile(join(src, 'app.mjs'), 'utf8'), './commun/'), 'utf8');
const html = local((await readFile(join(src, 'index.html'), 'utf8')).replaceAll('%V%', ASSET_VERSION), './commun/')
  .replace('/assets/favicon.svg', '../icon-motion.svg').replaceAll('"seance.css', '"./seance.css').replaceAll('"app.mjs', '"./app.mjs');
await writeFile(join(out, 'index.html'), html, 'utf8');

const fail = [];
if (!/name="robots" content="noindex/.test(html)) fail.push('la page doit rester hors des moteurs de recherche');
if (/(?:href|src)="\/(?!\/)/.test(html)) fail.push('un chemin absolu ne fonctionne pas sur l’adresse de PULSE');
for (const m of html.matchAll(/(?:href|src)="(\.{1,2}\/[^"?#]+)/g)) if (!existsSync(join(out, m[1]))) fail.push(`fichier introuvable ${m[1]}`);
for (const f of ['app.mjs', 'exemples.mjs', 'seance.css', 'commun/refonte.css', 'commun/corps.js', 'commun/performance.js', 'commun/banc.js']) {
  const t = await readFile(join(out, f), 'utf8'); if (t.includes('/assets/')) fail.push(`${f} : chemin du site public`);
  for (const m of t.matchAll(/url\(\s*["']?(\.\/[^"')?]+)/g)) if (!existsSync(join(out, dirname(f), m[1]))) fail.push(`${f} : fichier introuvable ${m[1]}`);
}
for (const f of ['app.mjs', 'exemples.mjs', 'programmes/protocole.mjs', 'programmes/lecture.mjs']) { const t = await readFile(join(out, f), 'utf8'); if (/fetch\(|localStorage|sessionStorage|indexedDB|sendBeacon|XMLHttpRequest/.test(t)) fail.push(`${f} : la démonstration ne doit rien enregistrer ni envoyer`); }
if (!(await readFile(join(pulse, 'app.js'), 'utf8')).includes('./bilans/')) fail.push('lien PULSE vers ./bilans/ absent');
if (fail.length) { console.error('[bilans] ÉCHEC\n  ' + [...new Set(fail)].join('\n  ')); process.exit(1); }
console.log('[bilans] PASS · séance des trois programmes servie sous pulse.komolongevity.com/bilans/ (démonstration, non référencée), règles testées');
