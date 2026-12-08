// 08/12/2026 — KŌMØ Dental : page « The future of oral longevity » (EN /dental/, FR /fr/dental/, ES /es/dental/).
// Passe indépendante, exécutée en fin de build : n'écrit que ses propres pages et site/assets/dental/.
// Contrôles : un seul h1, aucun tarif, aucune promesse de diagnostic, JSON valides, liens internes et ancres,
// implantation de la valise cohérente, ressources présentes.
import { mkdir, readFile, writeFile, copyFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const site = join(root, 'site');
const src = join(root, 'src', 'dental-2026');
const { allDentalPages } = await import(pathToFileURL(join(src, 'page.mjs')).href);
const { ROUTES, LANGS, ORIGIN } = await import(pathToFileURL(join(src, 'content.mjs')).href);
const { checkLayout } = await import(pathToFileURL(join(src, 'box-layout.mjs')).href);

// 1. Ressources
const assets = join(site, 'assets', 'dental');
await mkdir(join(assets, 'fonts'), { recursive: true });
await copyFile(join(src, 'dental.js'), join(assets, 'dental.js'));
await copyFile(join(src, 'og-komo-dental.png'), join(assets, 'og-komo-dental.png'));
const FONTS = ['manrope-latin-wght-normal.woff2', 'manrope-latin-ext-wght-normal.woff2', 'ibm-plex-mono-latin-400-normal.woff2', 'ibm-plex-mono-latin-500-normal.woff2', 'ibm-plex-mono-latin-ext-400-normal.woff2'];
for (const f of FONTS) await copyFile(join(root, 'src', 'refonte-2026', 'fonts', f), join(assets, 'fonts', f));

// 2. Pages
const pages = allDentalPages();
for (const [rel, html] of Object.entries(pages)) {
  const file = join(site, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html, 'utf8');
}

// 3. Plan du site
const sitemapPath = join(site, 'sitemap.xml');
if (existsSync(sitemapPath)) {
  let xml = await readFile(sitemapPath, 'utf8');
  const today = new Date().toISOString().slice(0, 10);
  const add = LANGS.map((l) => `${ORIGIN}${ROUTES[l]}`).filter((loc) => !xml.includes(`<loc>${loc}</loc>`)).map((loc) => `<url><loc>${loc}</loc><lastmod>${today}</lastmod></url>`);
  if (add.length) { xml = xml.replace('</urlset>', add.join('\n') + '\n</urlset>'); await writeFile(sitemapPath, xml, 'utf8'); }
}

// 4. Contrôles
const fail = [];
const FORBIDDEN = [/\d\s?€|€\s?\d|\bEUR\b|priceCurrency/, /\bdiagnos(e|is|tic) (your|of your)\b/i, /dental age score|âge dentaire de|longevity score:/i, /buy\.stripe\.com/];
const resolves = (href) => {
  const clean = decodeURIComponent(href.split('#')[0].split('?')[0]);
  if (!clean || clean === '/') return existsSync(join(site, 'index.html'));
  const p = join(site, clean);
  if (existsSync(p) && !clean.endsWith('/')) return true;
  return existsSync(join(p, 'index.html')) || existsSync(p + '.html');
};
for (const [rel, html] of Object.entries(pages)) {
  const h1 = (html.match(/<h1\b/g) || []).length;
  if (h1 !== 1) fail.push(`${rel} : ${h1} h1`);
  for (const re of FORBIDDEN) if (re.test(html)) fail.push(`${rel} : terme interdit ${re}`);
  if (!/<html lang="(fr|en|es)"/.test(html)) fail.push(`${rel} : langue absente`);
  if (!html.includes('Long live your teeth with KŌMØ.')) fail.push(`${rel} : signature absente`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { fail.push(`${rel} : JSON-LD invalide`); } }
  const lines = html.match(/<script type="application\/json" data-lines>([\s\S]*?)<\/script>/);
  try {
    const L = JSON.parse(lines[1]);
    if (!(L.smile.length === L.life.length && L.life.length === L.ecg.length && L.ecg.length > 100)) fail.push(`${rel} : courbes de tailles différentes`);
  } catch { fail.push(`${rel} : courbes illisibles`); }
  for (const m of html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) if (!resolves(m[1])) fail.push(`${rel} : lien interne introuvable ${m[1]}`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) fail.push(`${rel} : id en double ${[...new Set(dup)].join(', ')}`);
  for (const m of html.matchAll(/href="#([^"]+)"/g)) if (!ids.includes(m[1])) fail.push(`${rel} : ancre introuvable #${m[1]}`);
  for (const m of html.matchAll(/url\(#([^)]+)\)/g)) if (!ids.includes(m[1])) fail.push(`${rel} : référence SVG introuvable #${m[1]}`);
}
for (const e of checkLayout()) fail.push(`valise : ${e}`);
for (const f of ['dental.js', 'og-komo-dental.png', ...FONTS.map((x) => `fonts/${x}`)])
  if (!existsSync(join(assets, f)) || (await stat(join(assets, f))).size < 1000) fail.push(`ressource manquante ${f}`);

if (fail.length) {
  console.error('[komo-dental] ÉCHEC\n  ' + [...new Set(fail)].slice(0, 40).join('\n  '));
  process.exit(1);
}
console.log(`[komo-dental] PASS · ${Object.keys(pages).length} pages (${LANGS.map((l) => ROUTES[l]).join(', ')}) · liens, ancres et courbes vérifiés`);
