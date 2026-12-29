// 29/12/2026 — La console de Renan, komolongevity.com/console/ : vue d'ensemble de PULSE et de KŌMØ ØNE.
// Non référencée, jamais mise en cache. Sans compte, on n'y voit que l'exemple aux chiffres inventés (/console/?exemple).
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url))), src = join(root, 'src', 'console'), site = join(root, 'site'), out = join(site, 'console');
const { ASSET_VERSION } = await import(pathToFileURL(join(root, 'src', 'refonte-2026', 'site.mjs')).href);
const essai = spawnSync(process.execPath, ['--test', join(src, 'tests', 'console.test.mjs')], { encoding: 'utf8' });
if (essai.status !== 0) { console.error(essai.stdout); process.exit(1); }
await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
for (const f of ['app.mjs', 'vue.mjs', 'exemple.mjs', 'console.css']) await cp(join(src, f), join(out, f));
const html = (await readFile(join(src, 'index.html'), 'utf8')).replaceAll('%V%', ASSET_VERSION);
await writeFile(join(out, 'index.html'), html, 'utf8');

const fail = [], app = await readFile(join(out, 'app.mjs'), 'utf8'), vercel = JSON.parse(await readFile(join(root, 'vercel.json'), 'utf8'));
if (!/name="robots" content="noindex/.test(html)) fail.push('la console doit rester hors des moteurs de recherche');
for (const m of (html + app).matchAll(/(?:href|src)="(\/(?:assets|console)\/[^"?$]+)/g)) if (!m[1].endsWith('/') && !existsSync(join(site, m[1]))) fail.push(`fichier introuvable ${m[1]}`);
if (/localStorage|service_role|sb_secret/.test(app)) fail.push('rien de durable ni de secret dans la console');
for (const s of ['/console', '/console/', '/console/:path*']) { const h = vercel.headers.find((x) => x.source === s); if (!h || !h.headers.some((y) => y.key === 'Cache-Control' && y.value.includes('no-store')) || !h.headers.some((y) => y.key === 'X-Robots-Tag')) fail.push(`vercel.json : en-têtes de ${s} manquants`); }
for (const f of ['sitemap.xml']) if (existsSync(join(site, f)) && (await readFile(join(site, f), 'utf8')).includes('/console')) fail.push(`${f} cite la console`);
if (fail.length) { console.error('[console] ÉCHEC\n  ' + [...new Set(fail)].join('\n  ')); process.exit(1); }
console.log('[console] PASS · /console/ prête (non référencée), règles testées, exemple aux chiffres inventés');
