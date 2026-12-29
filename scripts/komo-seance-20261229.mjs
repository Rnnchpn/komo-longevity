// 29/12/2026 — Outil de séance KŌMØ (Longévité, Golf, Combat) servi sous /seance/. Démonstration, non référencée.
// Copie des fichiers de src/seance et des règles communes de src/programmes, puis contrôles.
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url))), src = join(root, 'src', 'seance'), regles = join(root, 'src', 'programmes'), out = join(root, 'site', 'seance');
const { ASSET_VERSION } = await import(pathToFileURL(join(root, 'src', 'refonte-2026', 'site.mjs')).href);
const essai = spawnSync(process.execPath, ['--test', join(regles, 'tests', 'programmes.test.mjs')], { encoding: 'utf8' });
if (essai.status !== 0) { console.error(essai.stdout); process.exit(1); }

await mkdir(join(out, 'programmes'), { recursive: true });
for (const f of ['protocole.mjs', 'lecture.mjs', 'import-vald.mjs']) await cp(join(regles, f), join(out, 'programmes', f));
for (const f of ['app.mjs', 'exemples.mjs', 'seance.css']) await cp(join(src, f), join(out, f));
const html = (await readFile(join(src, 'index.html'), 'utf8')).replaceAll('%V%', ASSET_VERSION).replaceAll('"seance.css', '"/seance/seance.css').replaceAll('"app.mjs', '"/seance/app.mjs');
await writeFile(join(out, 'index.html'), html, 'utf8');

const fail = [];
if (!/name="robots" content="noindex/.test(html)) fail.push('la page doit rester hors des moteurs de recherche');
for (const m of html.matchAll(/(?:href|src)="(\/[^"?#]+)/g)) if (!existsSync(join(root, 'site', m[1]))) fail.push(`fichier introuvable ${m[1]}`);
for (const f of ['app.mjs', 'exemples.mjs', 'programmes/protocole.mjs', 'programmes/lecture.mjs']) { const t = await readFile(join(out, f), 'utf8'); if (/fetch\(|localStorage|sessionStorage|indexedDB|sendBeacon|XMLHttpRequest/.test(t)) fail.push(`${f} : la démonstration ne doit rien enregistrer ni envoyer`); }
if (existsSync(join(root, 'site', 'sitemap.xml')) && (await readFile(join(root, 'site', 'sitemap.xml'), 'utf8')).includes('/seance/')) fail.push('/seance/ ne doit pas être dans le plan du site');
if (fail.length) { console.error('[seance] ÉCHEC\n  ' + fail.join('\n  ')); process.exit(1); }
console.log('[seance] PASS · outil de séance servi sous /seance/ (démonstration, non référencé), règles testées');
