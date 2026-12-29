// 25/11/2026 — Refonte du site public KŌMØ Motion : Monaco (Clinique HIRO) et Cannes (Maison Epigenetic).
// Toute dernière passe du build : remplace les accueils (/, /fr/, /en/, /es/) et ajoute la réservation
// et les pages lieux, générées depuis src/refonte-2026/. Aucune autre page n'est modifiée.
// Contrôles : un seul h1, aucun terme retiré, liens internes valides, JSON-LD valide, ressources présentes.
import { mkdir, readFile, writeFile, copyFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const site = join(root, 'site');
const src = join(root, 'src', 'refonte-2026');
const { allPages, textPage } = await import(pathToFileURL(join(src, 'site.mjs')).href);
const { lire, memeTexte } = await import(pathToFileURL(join(src, 'texte.mjs')).href);
const { ROUTES, LANGS, ORIGIN } = await import(pathToFileURL(join(src, 'content.mjs')).href);

// 1. Ressources
const assets = join(site, 'assets', 'refonte');
await mkdir(join(assets, 'fonts'), { recursive: true });
for (const f of ['refonte.css', 'refonte.js', 'corps.js', 'accueil.js', 'booking.js', 'one.js', 'performance.js', 'banc.js', 'programmes.js', 'chezvous.js', 'contact.css', 'og-komo.jpg', 'og-chez.jpg', 'founder.webp']) await copyFile(join(src, f), join(assets, f));
for (const f of await readdir(join(src, 'fonts'))) await copyFile(join(src, 'fonts', f), join(assets, 'fonts', f));
await mkdir(join(assets, 'personnages'), { recursive: true });
for (const f of await readdir(join(src, 'personnages'))) await copyFile(join(src, 'personnages', f), join(assets, 'personnages', f));
await mkdir(join(assets, 'img'), { recursive: true });
for (const d of ['one', 'mer', 'chez']) await mkdir(join(assets, 'img', d), { recursive: true });
for (const e of await readdir(join(src, 'img'), { withFileTypes: true })) if (e.isFile()) await copyFile(join(src, 'img', e.name), join(assets, 'img', e.name));
for (const d of ['one', 'mer', 'chez']) for (const f of await readdir(join(src, 'img', d))) await copyFile(join(src, 'img', d, f), join(assets, 'img', d, f));

// 2. Pages
const pages = allPages();
for (const [rel, html] of Object.entries(pages)) {
  const file = join(site, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html, 'utf8');
}

// 2 bis. Pages de texte (légales, professionnels) : même présentation que l'accueil, contenu repris mot pour mot.
const TEXTES = ['legal', 'privacy', 'cookies', 'terms', 'medical-information', 'intellectual-property', 'cgv', 'partners'];
const reprises = {}, ecarts = [];
for (const slug of TEXTES) {
  const alt = Object.fromEntries(LANGS.map((l) => [l, slug === 'partners' && l === 'en' ? '/partners/' : `/${l}/${slug}/`]));
  for (const pre of ['', 'fr/', 'en/', 'es/']) {
    const rel = `${pre}${slug}/index.html`, file = join(site, rel);
    if (!existsSync(file)) continue;
    const html = await readFile(file, 'utf8');
    if (html.includes('komo-refonte')) { reprises[rel] = html; continue; } // déjà reprise (script relancé seul)
    const x = lire(html);
    if (!x) continue; // simple renvoi vers la version principale
    const neuf = textPage(LANGS.includes(x.langue) ? x.langue : 'en', x, `/${pre}${slug}/`, alt);
    const corps = neuf.slice(neuf.indexOf('<div class="k-wrap k-text">'), neuf.indexOf('</main>'));
    if (!memeTexte(x.source, corps)) ecarts.push(`${rel} : le texte repris diffère de l'original`);
    reprises[rel] = neuf;
    await writeFile(file, neuf, 'utf8');
  }
}
Object.assign(pages, reprises);

// 2 ter. Contact professionnel : formulaire inchangé, couleurs et police de KŌMØ ØNE, menu vers les sections qui existent.
const { T } = await import(pathToFileURL(join(src, 'content.mjs')).href);
const { ACCUEIL } = await import(pathToFileURL(join(src, 'accueil.mjs')).href);
const { PROG } = await import(pathToFileURL(join(src, 'programmes.mjs')).href);
for (const pre of ['', 'fr/', 'es/']) {
  const file = join(site, `${pre}contact/index.html`);
  if (!existsSync(file)) continue;
  let html = await readFile(file, 'utf8');
  if (html.includes('refonte/contact.css')) continue;
  const l = (html.match(/<html lang="(\w\w)/) || [])[1] || 'en', t = T[l], R = ROUTES[l], pro = l === 'en' ? '/partners/' : `/${l}/partners/`;
  const liens = `${['longevite', 'golf', 'combat', 'mesures'].map((k) => `<a href="${R[k]}">${PROG[l].nav[k]}</a>`).join('')}<a href="${R.home}#adresses">${ACCUEIL[l].nav.adresses}</a><a href="${pro}" aria-current="page">${t.footer.pros}</a>`;
  html = html.replace(/(<nav class="pro-home-nav"[^>]*>)[\s\S]*?<\/nav>/, `$1${liens}</nav>`).replace(/(<details class="pro-home-menu"><summary>[^<]*<\/summary><nav>)[\s\S]*?<\/nav>/, `$1${liens}</nav>`)
    .replace('</head>', '<link rel="stylesheet" href="/assets/refonte/contact.css?v=20261223mer">\n</head>');
  if (!html.includes(liens)) ecarts.push(`${pre}contact : menu introuvable`);
  await writeFile(file, html, 'utf8');
}

// 3. Plan du site : ajoute les nouvelles adresses.
const sitemapPath = join(site, 'sitemap.xml');
if (existsSync(sitemapPath)) {
  let xml = await readFile(sitemapPath, 'utf8');
  const today = new Date().toISOString().slice(0, 10);
  const add = [];
  for (const l of LANGS) for (const k of ['book', 'monaco', 'cannes', 'one', 'performance', 'longevite', 'golf', 'combat', 'mesures', 'espace']) {
    const loc = `${ORIGIN}${ROUTES[l][k]}`;
    if (!xml.includes(`<loc>${loc}</loc>`)) add.push(`<url><loc>${loc}</loc><lastmod>${today}</lastmod></url>`);
  }
  const { CHEZ } = await import(pathToFileURL(join(src, 'chezvous.mjs')).href);
  if (!xml.includes(`<loc>${ORIGIN}${CHEZ}</loc>`)) add.push(`<url><loc>${ORIGIN}${CHEZ}</loc><lastmod>${today}</lastmod></url>`);
  // Pages désormais redirigées vers l'accueil ou la réservation (voir vercel.json).
  const before = xml;
  for (const gone of ['/fr/motion/', '/motion/', '/es/motion/', '/fr/reserver-motion-cannes/', '/motion-cannes/', '/partners/motion/', '/fr/partners/motion/', '/es/partners/motion/'])
    xml = xml.replace(new RegExp(`\\s*<url>(?:(?!</url>)[\\s\\S])*?<loc>${ORIGIN.replace(/\./g, '\\.')}${gone}</loc>[\\s\\S]*?</url>`, 'g'), '');
  // Une adresse qui renvoie ailleurs n'a rien à faire dans le plan : Google la signale comme une erreur.
  const renvois = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8')).redirects.filter((r) => !r.has && !r.missing && r.source !== '/:path*')
    .map((r) => new RegExp(`^${r.source.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/:\w+\*/g, '.*').replace(/:\w+/g, '[^/]+').replace(/\/$/, '')}/?$`));
  xml = xml.replace(/\s*<url>(?:(?!<\/url>)[\s\S])*?<loc>([^<]*)<\/loc>[\s\S]*?<\/url>/g, (tout, loc) => (renvois.some((r) => r.test(loc.replace(ORIGIN, '') || '/')) ? '' : tout));
  if (add.length) xml = xml.replace('</urlset>', add.join('\n') + '\n</urlset>');
  if (add.length || xml !== before) await writeFile(sitemapPath, xml, 'utf8');
}

// 4. Contrôles
const fail = [...ecarts];
const FORBIDDEN = [/Motion Age/, /Motion Score/, /200\s?€|€\s?200\b/, /39\s?€|€\s?39\b/, /buy\.stripe\.com/, /reserver-motion-cannes/, /150\+/, /119 param/, /\d\s?€|€\s?\d|\bEUR\b|priceCurrency/];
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
  for (const re of FORBIDDEN) if (re.test(html)) fail.push(`${rel} : terme retiré ${re}`);
  if (!/<html lang="(fr|en|es)"/.test(html)) fail.push(`${rel} : langue absente`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { fail.push(`${rel} : JSON-LD invalide`); } }
  for (const m of html.matchAll(/<script type="application\/json" id="k-i18n">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { fail.push(`${rel} : i18n invalide`); } }
  for (const m of html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) if (!resolves(m[1])) fail.push(`${rel} : lien interne introuvable ${m[1]}`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) fail.push(`${rel} : id en double ${[...new Set(dup)].join(', ')}`);
  for (const m of html.matchAll(/href="#([^"]+)"/g)) if (!ids.includes(m[1])) fail.push(`${rel} : ancre introuvable #${m[1]}`);
}
for (const l of LANGS) {
  const homeHtml = pages[`${l}/index.html`];
  for (const must of ['data-mer', 'data-cinq', 'data-lire', 'id="pourquoi"', 'id="bilan"', 'id="science"', 'id="deroule"', 'id="adresses"', 'id="prestations"', 'id="questions"', 'Clinique HIRO', 'Maison Epigenetic', 'id="one"', ROUTES[l].one, ROUTES[l].performance, ROUTES[l].book, ROUTES[l].monaco, ROUTES[l].cannes, ROUTES[l].longevite, ROUTES[l].golf, ROUTES[l].combat, ROUTES[l].mesures])
    if (!homeHtml.includes(must)) fail.push(`${l}/index.html : manque ${must}`);
}
for (const f of ['refonte.css', 'refonte.js', 'corps.js', 'personnages/helene.txt', 'personnages/philippe.txt', 'personnages/rayan.txt', 'accueil.js', 'booking.js', 'og-komo.jpg', 'img/mer/aube.webp', 'img/mer/jour-m.webp', 'img/mer/couchant.webp', 'founder.webp', 'one.js', 'performance.js', 'banc.js', 'programmes.js', 'fonts/albert-sans-latin-wght-normal.woff2', 'img/one/mer-aube.webp', 'img/one/ipad-seance.webp', 'fonts/manrope-latin-wght-normal.woff2', 'fonts/cormorant-garamond-latin-500-normal.woff2', 'img/hero-walk-1280.webp', 'img/hero-walk-1280.avif', 'img/hero-walk-portrait.avif'])
  if (!existsSync(join(assets, f)) || (await stat(join(assets, f))).size < 1000) fail.push(`ressource manquante ${f}`);

if (fail.length) {
  console.error('[refonte-riviera] ÉCHEC\n  ' + [...new Set(fail)].slice(0, 40).join('\n  '));
  process.exit(1);
}
console.log(`[refonte-riviera] PASS · ${Object.keys(pages).length} pages (accueil, KŌMØ ØNE, réservation, Monaco, Cannes, pages légales et professionnelles en FR/EN/ES) · liens internes et ancres vérifiés`);
