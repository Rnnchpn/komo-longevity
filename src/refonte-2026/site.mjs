// KŌMØ Motion — gabarits de la refonte. Génère toutes les pages (FR, EN, ES) à partir de content.mjs.
import { readFileSync } from 'node:fs';
import { T, ROUTES, LANGS, LOCALE, ORIGIN, EMAIL, PULSE_URL, DENTAL_URL, DURATIONS, MAPS_CANNES } from './content.mjs';

export const ASSET_VERSION = '20261208k';
// Feuille de style intégrée à chaque page, allégée : aucune requête ne bloque le premier rendu.
const CSS = readFileSync(new URL('./refonte.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};])\s*/g, '$1').replace(/;}/g, '}').trim();
// Photo d'ouverture : recadrage portrait pour les téléphones, trois largeurs ailleurs, AVIF puis WebP.
const HERO_W = [828, 1280, 1672];
const heroSet = (ext) => HERO_W.map((w) => `/assets/refonte/img/hero-walk-${w}.${ext} ${w}w`).join(', ');
const HERO_PRELOAD = `<link rel="preload" as="image" type="image/avif" media="(max-aspect-ratio: 3/4)" href="/assets/refonte/img/hero-walk-portrait.avif" fetchpriority="high">\n<link rel="preload" as="image" type="image/avif" media="(min-aspect-ratio: 3/4)" imagesrcset="${heroSet('avif')}" imagesizes="100vw" fetchpriority="high">\n`;
const A = (p) => `/assets/refonte/${p}?v=${ASSET_VERSION}`;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Les deux prestations, sans tarif : la durée tient lieu de repère.
const offerCards = (t) => `<div class="k-prices">${t.offer.items.map((p) => `<div class="k-price"><div class="k-price__name">${esc(p.name)}</div><div class="k-price__amount k-num">${DURATIONS[p.key]}<span class="k-price__unit">min</span></div><p class="k-price__what">${esc(p.what)}</p></div>`).join('')}</div>`;

// ── Générateurs déterministes (tracés d'illustration) ────────────────────────────────────────────
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function swayPoints(seed, n, amp) {
  // Processus d'Ornstein-Uhlenbeck 2D : ressemble au déplacement du centre de pression en station debout.
  const r = rng(seed); let x = 0, y = 0, vx = 0, vy = 0; const pts = [];
  for (let i = 0; i < n; i++) {
    vx = vx * 0.86 - x * 0.045 + gauss(r) * 0.55; vy = vy * 0.86 - y * 0.03 + gauss(r) * 0.75;
    x += vx * 0.35; y += vy * 0.35; pts.push([x, y]);
  }
  const m = Math.max(...pts.map(([a, b]) => Math.hypot(a, b))) || 1;
  return pts.map(([a, b]) => [a / m * amp, b / m * amp]);
}
function catmull(pts, close = false) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return close ? d + 'Z' : d;
}
function polyLen(pts) { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return Math.ceil(l * 1.08); }
const dec = (lang) => (lang === 'en' ? '.' : ',');
function mixHex(stops, t) {
  const x = Math.max(0, Math.min(1, t)) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(x)), f = x - i;
  const a = stops[i].match(/\w\w/g).map((h) => parseInt(h, 16)), b = stops[i + 1].match(/\w\w/g).map((h) => parseInt(h, 16));
  return '#' + a.map((v, k) => Math.round(v + (b[k] - v) * f).toString(16).padStart(2, '0')).join('').toUpperCase();
}
const num = (lang, x, d = 0) => x.toFixed(d).replace('.', dec(lang));
const pct = (lang, x, d = 1) => (lang === 'en' ? `${num(lang, x, d)}%` : `${num(lang, x, d)} %`);
const asymOf = (a, b) => (Math.abs(a - b) / Math.max(a, b)) * 100;

// Statistiques de stabilométrie : ellipse de confiance à 95 % (χ² à 2 ddl = 5,991) et vitesse moyenne.
function copStats(pts, seconds) {
  const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
  let sxx = 0, syy = 0, sxy = 0, path = 0;
  pts.forEach((p, i) => { sxx += (p[0] - mx) ** 2; syy += (p[1] - my) ** 2; sxy += (p[0] - mx) * (p[1] - my); if (i) path += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); });
  sxx /= n - 1; syy /= n - 1; sxy /= n - 1;
  const tr = (sxx + syy) / 2, dt = Math.sqrt(((sxx - syy) / 2) ** 2 + sxy ** 2), l1 = tr + dt, l2 = Math.max(tr - dt, 1e-9);
  return { mx, my, a: Math.sqrt(5.991 * l1), b: Math.sqrt(5.991 * l2), angle: 0.5 * Math.atan2(2 * sxy, sxx - syy) * 180 / Math.PI, area: Math.PI * 5.991 * Math.sqrt(l1 * l2), vel: path / seconds };
}
// Statokinésigramme : ±25 mm dans une boîte de 200 (rayon utile 84).
function scopeFigure(lang, seed, ampMm, jitter, label, m) {
  const K = 84 / 25, r = rng(seed * 7 + 1);
  const mm = swayPoints(seed, 360, ampMm).map(([x, y]) => [x + gauss(r) * jitter, y + gauss(r) * jitter]);
  const st = copStats(mm, 30);
  const px = mm.map(([x, y]) => [100 + x * K, 100 + y * K]);
  let grid = '';
  for (let k = -5; k <= 5; k++) { const v = (100 + k * 5 * K).toFixed(1), cls = k === 0 ? 'axis' : k % 2 ? 'minor' : 'major'; grid += `<line class="${cls}" x1="${v}" y1="16" x2="${v}" y2="184"/><line class="${cls}" x1="16" y1="${v}" x2="184" y2="${v}"/>`; }
  const svg = `<svg viewBox="0 0 200 200" aria-hidden="true"><rect class="bg" x="16" y="16" width="168" height="168" rx="6"/>${grid}<path class="trace" d="${catmull(px)}" style="--len:${polyLen(px)}"/><ellipse class="ell" cx="${(100 + st.mx * K).toFixed(1)}" cy="${(100 + st.my * K).toFixed(1)}" rx="${(st.a * K).toFixed(1)}" ry="${(st.b * K).toFixed(1)}" transform="rotate(${st.angle.toFixed(1)} ${(100 + st.mx * K).toFixed(1)} ${(100 + st.my * K).toFixed(1)})"/><text x="184" y="196" text-anchor="end">±25 mm</text></svg>`;
  return { st, html: `<figure>${svg}<figcaption><strong>${esc(label)}</strong><dl><div><dt>${esc(m.area)}</dt><dd class="k-num">${Math.round(st.area)}&nbsp;mm²</dd></div><div><dt>${esc(m.vel)}</dt><dd class="k-num">${num(lang, st.vel, 1)}&nbsp;mm/s</dd></div></dl></figcaption></figure>` };
}

const COAST = [[0,236],[60,232],[105,226],[128,224],[150,240],[172,226],[215,214],[262,212],[300,218],[330,236],[352,244],[366,226],[360,204],[352,190],[358,160],[372,132],[400,112],[460,108],[520,110],[575,100],[630,86],[668,76],[690,82],[702,76],[722,62],[740,70],[752,92],[764,96],[772,74],[790,58],[830,48],[870,50],[900,52],[925,40],[945,34],[1000,24]];
function coastSvg(t, highlight = '', light = false) {
  const d = catmull(COAST);
  const dim = (c) => (highlight && highlight !== c ? ' is-dim' : '');
  const lab = (c) => (highlight && highlight !== c ? ' class="faint"' : '');
  let grat = '';
  for (let x = 100; x < 1000; x += 100) grat += `<line class="grat" x1="${x}" y1="0" x2="${x}" y2="300"/>`;
  for (let y = 50; y < 300; y += 100) grat += `<line class="grat" x1="0" y1="${y}" x2="1000" y2="${y}"/>`;
  return `<div class="k-coast${light ? ' is-light' : ''}" data-reveal><svg viewBox="0 0 1000 300" role="img" aria-label="${esc(t.venues.cannes.city)} — ${esc(t.venues.monaco.city)}">
${grat}
<path class="shore" d="${d}" style="--len:${polyLen(COAST) + 40}"/>
<text class="sea-label" x="560" y="250" text-anchor="middle">${esc(t.venues.sea)}</text>
<circle class="dot is-dim" cx="630" cy="86" r="3.5"/><text class="faint" x="630" y="118" text-anchor="middle">${esc(t.venues.nice)}</text>
<circle class="halo" cx="150" cy="240" r="6"/><circle class="dot${dim('cannes')}" cx="150" cy="240" r="6.5"/><text${lab('cannes')} x="150" y="280" text-anchor="middle">${esc(t.venues.cannes.city)}</text><text class="coord${dim('cannes')}" x="150" y="298" text-anchor="middle">${esc(t.venues.cannes.coords)}</text>
<circle class="halo" cx="945" cy="34" r="6"/><circle class="dot${dim('monaco')}" cx="945" cy="34" r="6.5"/><text${lab('monaco')} x="945" y="74" text-anchor="middle">${esc(t.venues.monaco.city)}</text><text class="coord${dim('monaco')}" x="945" y="92" text-anchor="middle">${esc(t.venues.monaco.coords)}</text>
</svg></div>`;
}

function curveSvg(t, uid = 'a') {
  const c = t.measures.curve, m = t.measures;
  const P = [[0,170],[70,170],[95,176],[118,214],[138,196],[160,92],[188,44],[208,70],[226,58],[246,150],[258,250],[380,250],[388,250],[396,14],[410,120],[424,196],[440,158],[458,176],[480,168],[520,170],[600,170]];
  const d = catmull(P);
  const area = catmull(P.slice(4, 11)) + 'L258,250L138,250Z';
  let grid = '';
  for (let x = 100; x < 600; x += 100) grid += `<line class="grid" x1="${x}" y1="0" x2="${x}" y2="250"/>`;
  return `<div class="k-curve"><svg viewBox="0 0 600 300" aria-hidden="true"><defs><linearGradient id="k-brass-fade-${uid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F2A33A" stop-opacity=".32"/><stop offset="1" stop-color="#F2A33A" stop-opacity="0"/></linearGradient></defs>
<rect class="phase" x="70" y="0" width="68" height="250"/><rect class="phase" x="258" y="0" width="134" height="250"/>
${grid}<line class="axis" x1="0" y1="250" x2="600" y2="250"/><line class="base" x1="0" y1="170" x2="600" y2="170"/>
<text class="bw" x="596" y="162" text-anchor="end">${esc(m.bodyWeight)}</text>
<path class="area" d="${area}" fill="url(#k-brass-fade-${uid})"/><path class="line" d="${d}" style="--len:${polyLen(P) + 120}"/>
<circle class="peak" cx="396" cy="14" r="4"/>
<text class="tag" x="104" y="236" text-anchor="middle">${esc(c.dip)}</text><text class="tag" x="188" y="30" text-anchor="middle">${esc(c.push)}</text><text class="tag" x="325" y="238" text-anchor="middle">${esc(c.flight)}</text><text class="tag" x="412" y="18">${esc(c.land)}</text>
<text x="0" y="284">${esc(c.time)}</text><text x="600" y="284" text-anchor="end">${esc(c.force)}&#8202;/&#8202;${esc(c.time).toLowerCase()}</text></svg></div>`;
}

function trajSvg(t, lang) {
  const tr = t.trajectory;
  const xs = [90, 300, 510], vals = [13, 14, 17], mdc = 2, y = (v) => 262 - (v - 8) * 18;
  const pts = xs.map((x, i) => [x, y(vals[i])]);
  const d = `M${pts.map((p) => p.join(',')).join('L')}`;
  const len = Math.ceil(polyLen(pts));
  const sgn = (v) => (v > 0 ? `+${v}` : String(v));
  return `<div class="k-traj" data-reveal><div class="k-vis__label"><span>${esc(tr.fig)}</span><span>${esc(t.example)}</span></div><svg viewBox="0 0 600 334" role="img" aria-label="${esc(tr.metric)}: ${vals.join(', ')}">
<rect class="band" x="40" y="${y(vals[0] + mdc)}" width="520" height="${y(vals[0] - mdc) - y(vals[0] + mdc)}" rx="6"/>
<line class="baseline" x1="40" y1="${y(vals[0])}" x2="560" y2="${y(vals[0])}"/>
<line class="grid" x1="40" y1="262" x2="560" y2="262"/>
<path class="line" d="${d}" style="--len:${len}"/>
${pts.map(([x, yy], i) => `<circle class="pt${i === 2 ? ' is-real' : ''}" cx="${x}" cy="${yy}" r="7"/><text class="val k-num" x="${x}" y="${yy - 20}" text-anchor="middle">${vals[i]}</text><text x="${x}" y="296" text-anchor="middle">${esc(tr.points[i])}</text>${i ? `<text class="delta${i === 2 ? ' is-real' : ''}" x="${x}" y="322" text-anchor="middle">Δ ${sgn(vals[i] - vals[0])}</text>` : ''}`).join('')}
</svg><div class="k-traj__legend"><span class="k-traj__metric">${esc(tr.metric)}</span><span><i class="sw-band"></i>${esc(tr.band)} (±${mdc})</span><span><i class="sw-pt"></i>Δ ${sgn(vals[1] - vals[0])} · ${esc(tr.within)}</span><span><i class="sw-pt is-real"></i>Δ ${sgn(vals[2] - vals[0])} · ${esc(tr.beyond)}</span></div></div>`;
}

// ── Gabarits communs ─────────────────────────────────────────────────────────────────────────────
function head(lang, { title, desc, path, alt, canonical, ld, preload }) {
  const t = T[lang];
  const alts = alt ? Object.entries(alt).map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${ORIGIN}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${ORIGIN}${alt.fr}">` : '';
  return `<!doctype html>
<html lang="${lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${ORIGIN}${canonical || path}">
${alts}
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#0B1E33">
<meta property="og:type" content="website">
<meta property="og:site_name" content="KŌMØ Longevity">
<meta property="og:locale" content="${LOCALE[lang]}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${ORIGIN}${canonical || path}">
<meta property="og:image" content="${ORIGIN}/assets/refonte/og-komo-motion.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${ORIGIN}/assets/refonte/og-komo-motion.jpg">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/refonte/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/refonte/fonts/ibm-plex-mono-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
${preload || ''}<style>${CSS}</style>
<script>document.documentElement.classList.replace('no-js','js')</script>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
<meta name="komo-refonte" content="${ASSET_VERSION}">
</head>`;
}

const NAV = ['bilan', 'science', 'deroule', 'adresses', 'prestations', 'questions'];
function header(lang, page, alt) {
  const t = T[lang], R = ROUTES[lang];
  const h = page === 'home' ? '' : R.home;
  const links = NAV.map((id) => [id, t.nav[id]]);
  const langs = LANGS.map((l) => `<a href="${alt[l]}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('');
  const dark = page === 'home' ? ' is-dark' : '';
  return `<a class="k-skip" href="#contenu">${esc(t.skip)}</a>
<header class="k-header${dark}" data-header>
 <div class="k-wrap k-header__in">
  <a class="k-logo" href="${R.home}">KŌMØ <small>Motion</small></a>
  <nav class="k-nav" aria-label="${esc(t.menu)}">${links.map(([id, label]) => `<a href="${h}#${id}" data-nav="${id}">${esc(label)}</a>`).join('')}</nav>
  <div class="k-header__tools">
   <div class="k-lang" aria-label="Langue / Language / Idioma">${langs}</div>
   <a class="k-space" href="${PULSE_URL}">${esc(t.space)}</a>
   <a class="k-btn k-btn--ink" href="${R.book}"><span>${esc(t.book)}</span></a>
   <button class="k-menu-btn" type="button" aria-expanded="false" aria-controls="k-sheet" data-menu><span class="k-sr">${esc(t.menu)}</span><i></i><i></i></button>
  </div>
 </div>
 <div class="k-progress" aria-hidden="true"><i data-progress></i></div>
</header>
<div class="k-sheet" id="k-sheet" data-sheet hidden>
 ${links.map(([id, label], i) => `<a class="k-sheet__big" href="${h}#${id}"><span class="k-mono">${String(i + 1).padStart(2, '0')}</span>${esc(label)}</a>`).join('')}
 <div class="k-sheet__foot">
  <a class="k-btn k-btn--ink" href="${R.book}">${esc(t.book)}</a>
  <a class="k-sheet__dental" href="${DENTAL_URL[lang]}">${esc(t.dental.menu)}<i aria-hidden="true">→</i></a>
  <div class="k-sheet__row"><a class="k-link" href="${PULSE_URL}">${esc(t.space)}</a><div class="k-lang">${langs}</div></div>
 </div>
</div>`;
}

function footer(lang) {
  const t = T[lang], f = t.footer, R = ROUTES[lang];
  return `<footer class="k-footer">
 <div class="k-wrap">
  <div class="k-footer__top">
   <div class="k-footer__brand"><a class="k-logo" href="${R.home}">KŌMØ <small>Motion</small></a><p>${esc(f.tagline)}</p></div>
   <div><h2>${esc(f.colBilan)}</h2><ul><li><a href="${R.home}#bilan">${esc(f.measures)}</a></li><li><a href="${R.home}#science">${esc(f.science)}</a></li><li><a href="${R.home}#deroule">${esc(f.timeline)}</a></li><li><a href="${R.home}#prestations">${esc(f.offer)}</a></li><li><a href="${R.book}">${esc(f.book)}</a></li></ul></div>
   <div><h2>${esc(f.colPlaces)}</h2><ul><li><a href="${R.monaco}">${esc(t.venues.monaco.city)}</a></li><li><a href="${R.cannes}">${esc(t.venues.cannes.city)}</a></li></ul></div>
   <div><h2>${esc(f.colKomo)}</h2><ul><li><a href="${PULSE_URL}">${esc(f.pulse)}</a></li><li><a href="${DENTAL_URL[lang]}">KŌMØ Dental</a></li><li><a href="/${lang}/partners/">${esc(f.pros)}</a></li><li><a href="/${lang}/contact/">${esc(f.contact)}</a></li><li><a href="mailto:${EMAIL}">${EMAIL}</a></li></ul></div>
   <div><h2>${esc(f.colInfo)}</h2><ul><li><a href="/${lang}/legal/">${esc(f.legal)}</a></li><li><a href="/${lang}/privacy/">${esc(f.privacy)}</a></li><li><a href="/${lang}/cookies/">${esc(f.cookies)}</a></li><li><a href="/${lang}/terms/">${esc(f.terms)}</a></li><li><a href="/${lang}/medical-information/">${esc(f.medical)}</a></li><li><a href="/${lang}/cgv/">${esc(f.cgv)}</a></li></ul></div>
  </div>
  <div class="k-footer__bottom"><p>${esc(f.company)} ${esc(f.disclaimer)}</p><p class="k-mono">© 2026 KŌMØ</p></div>
 </div>
</footer>`;
}

function page(lang, opts, body, scripts = ['refonte.js']) {
  return `${head(lang, opts)}
<body class="k-page--${opts.page}">
${header(lang, opts.page, opts.alt)}
<main id="contenu">
${body}
</main>
${footer(lang)}
${scripts.map((s) => `<script src="${A(s)}" defer></script>`).join('\n')}
</body>
</html>
`;
}

const altFor = (key) => Object.fromEntries(LANGS.map((l) => [l, ROUTES[l][key]]));

// Étiquette de section numérotée, façon publication : « 01 — Le bilan ».
const ORDER = ['bilan', 'science', 'method', 'deroule', 'passport', 'traj', 'adresses', 'prestations', 'founder', 'faq'];
function refLabel(url) {
  const u = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  let m;
  if ((m = u.match(/^doi\.org\/(.+)$/))) return `doi:${m[1]}`;
  if ((m = u.match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/))) return `PMID ${m[1]}`;
  if ((m = u.match(/\/(PMC\d+)/))) return m[1];
  return u.split('/')[0];
}
const eyebrow = (t, key, light = false) => `<p class="k-eyebrow${light ? ' k-eyebrow--light' : ''}"><span>${String(ORDER.indexOf(key) + 1).padStart(2, '0')}</span>${esc(t.eyebrows[key])}</p>`;

// ── Accueil ──────────────────────────────────────────────────────────────────────────────────────
function measureVisual(t, lang, key, uid = 'a') {
  const m = t.measures;
  if (key === 'force') {
    const max = 320;
    const rows = m.force.map(([name, l, r]) => {
      const as = asymOf(l, r), flag = as > 10;
      return `<div class="k-fly__row"><div class="k-fly__name"><span>${esc(name)}</span><em class="k-num${flag ? ' is-flag' : ''}">${esc(m.asym)} ${pct(lang, as)}</em></div><div class="k-fly__bars"><div class="k-fly__l" style="--w:${(l / max).toFixed(3)}"><b class="k-num">${l}</b><i></i></div><div class="k-fly__r" style="--w:${(r / max).toFixed(3)}"><i></i><b class="k-num">${r}</b></div></div></div>`;
    }).join('');
    const ticks = [-300, -200, -100, 0, 100, 200, 300].map((v) => `<span style="left:${(50 + (v / max) * 50).toFixed(2)}%">${Math.abs(v)}</span>`).join('');
    return `<div class="k-vis__label"><span>${esc(m.figs[0])}</span><span>VALD DynaMo · ${esc(m.forceUnit)}</span></div>
<div class="k-fly"><div class="k-fly__legend"><span><i></i>${esc(m.left)}</span><span>${esc(m.right)}<i></i></span></div>${rows}<div class="k-fly__axis">${ticks}</div></div>
<p class="k-vis__note"><i></i>${esc(m.asymRule)}</p>`;
  }
  if (key === 'balance') {
    const eo = scopeFigure(lang, 7, 7.5, 0.35, m.eyesOpen, m), ec = scopeFigure(lang, 23, 12.5, 0.6, m.eyesClosed, m);
    return `<div class="k-vis__label"><span>${esc(m.figs[1])}</span><span>VALD ForceDecks</span></div>
<div class="k-sway">${eo.html}${ec.html}</div>
<div class="k-ratio"><span>${esc(m.romberg)}</span><b class="k-num">${num(lang, ec.st.vel / eo.st.vel, 1)}</b></div>`;
  }
  if (key === 'power') {
    return `<div class="k-vis__label"><span>${esc(m.figs[2])}</span><span>VALD ForceDecks · ${esc(m.curve.force)}</span></div>${curveSvg(t, uid)}
<div class="k-stat"><div><b class="k-num">27&nbsp;cm</b>${esc(m.curve.height)}</div><div><b class="k-num">16</b>${esc(m.curve.chairs)}</div></div>`;
  }
  const speed = 1.24, top = 1.6, at = (v) => `${((v / top) * 100).toFixed(2)}%`;
  return `<div class="k-vis__label"><span>${esc(m.figs[3])}</span><span>4&nbsp;${esc(m.m)} · ${esc(m.gaitUnit)}</span></div>
<div class="k-walk"><div class="k-walk__track"><div class="k-walk__steps">${Array.from({ length: 7 }, (_, i) => `<i style="left:${(4 + i * 14.6).toFixed(1)}%;transition-delay:${(0.25 + i * 0.32).toFixed(2)}s"></i>`).join('')}</div><div class="k-walk__line"></div><div class="k-walk__ticks">${[0, 1, 2, 3, 4].map((n) => `<span><b>${n}&nbsp;${esc(m.m)}</b></span>`).join('')}</div></div></div>
<div class="k-gauge"><div class="k-gauge__head"><span>${esc(m.gaitScale)}</span><b class="k-num">${num(lang, speed, 2)}<small>&nbsp;${esc(m.gaitUnit)}</small></b></div>
<div class="k-gauge__bar"><span class="k-gauge__low" style="width:${at(0.8)}"></span><span class="k-gauge__ref" style="left:${at(1.0)}"></span><span class="k-gauge__you" style="left:${at(speed)}"></span></div>
<div class="k-gauge__ticks">${[0, 0.4, 0.8, 1.2, 1.6].map((v) => `<span style="left:${at(v)}">${num(lang, v, 1)}</span>`).join('')}</div>
<div class="k-gauge__legend"><span><i class="sw-low"></i>${esc(m.gaitLow)}</span><span><i class="sw-ref"></i>${esc(m.gaitRef)}</span></div></div>`;
}

// Repères du corps dans l'image (1672 × 941), placés à la main sur la photo : tête, cou, épaules, coudes, poignets, hanches, genoux, chevilles.
const POSE = { head: [1250, 238], neck: [1251, 299], ls: [1190, 307], rs: [1320, 317], le: [1157, 433], re: [1343, 440], lw: [1143, 540], rw: [1343, 557], lh: [1196, 513], rh: [1300, 513], lk: [1212, 693], rk: [1280, 687], la: [1240, 870], ra: [1263, 843] };
const BONES = [['head', 'neck'], ['neck', 'ls'], ['ls', 'le'], ['le', 'lw'], ['neck', 'rs'], ['rs', 're'], ['re', 'rw'], ['neck', [1248, 513]], ['lh', 'rh'], ['lh', 'lk'], ['lk', 'la'], ['rh', 'rk'], ['rk', 'ra']];

function photoHud(t, lang, tall) {
  // Calque d'annotation dans le repère de l'image : paysage (cadré à droite) ou portrait (recadrage x 960–1560, cadré en haut).
  const p = t.photo, b = [1112, 158, 1392, 880], L = 34;
  const pt = (k) => (Array.isArray(k) ? k : POSE[k]);
  const corners = [[b[0], b[1], 1, 1], [b[2], b[1], -1, 1], [b[0], b[3], 1, -1], [b[2], b[3], -1, -1]]
    .map(([x, y, sx, sy]) => `<path d="M${x},${y + sy * L}V${y}H${x + sx * L}"/>`).join('');
  const bones = BONES.map(([a, c]) => `M${pt(a)}L${pt(c)}`).join('');
  const joints = Object.keys(POSE).map((k, i) => `<circle${k === 'head' ? ' class="is-head"' : ''} cx="${POSE[k][0]}" cy="${POSE[k][1]}" r="${k === 'head' ? 11 : 6}" style="--j:${i}"/>`).join('');
  const label = esc(p.hud).toUpperCase(), note = esc(p.hudNote).toUpperCase(), value = num(lang, 1.24, 2);
  // Portrait : étiquette en haut à gauche, dans le ciel ; libellé sur deux lignes.
  const words = label.split(' '), cut = Math.max(1, words.length - 1);
  // Paysage : l'étiquette s'élargit avec le libellé (IBM Plex Mono 15 px, chasse fixe ≈ 10,8 unités par signe).
  const tw = Math.max(226, Math.round(label.length * 10.8 + 44));
  const tag = tall
    ? `<path class="k-hud__lead" d="M1232,520H1060V300"/>
<g class="k-hud__tag"><rect x="974" y="156" width="190" height="144" rx="18"/><path class="k-hud__bar" d="M992,156H1146"/><text class="k-hud__k" x="992" y="190">${words.slice(0, cut).join(' ')}</text><text class="k-hud__k" x="992" y="211">${words.slice(cut).join(' ')}</text><text class="k-hud__v" x="990" y="256">${value}<tspan class="k-hud__u" dx="6">m/s</tspan></text><text class="k-hud__k is-dim" x="992" y="283">${note}</text></g>`
    : `<path class="k-hud__lead" d="M1268,520H1400V566"/>
<g class="k-hud__tag"><rect x="1400" y="566" width="${tw}" height="128" rx="16"/><path class="k-hud__bar" d="M1418,566H${1400 + tw - 18}"/><text class="k-hud__k" x="1422" y="602">${label}</text><text class="k-hud__v" x="1420" y="652">${value}<tspan class="k-hud__u" dx="8">m/s</tspan></text><text class="k-hud__k is-dim" x="1422" y="678">${note}</text></g>`;
  // Portrait : sans cadre ni balayage, le squelette et l'étiquette suffisent.
  const frame = tall ? '' : `<g class="k-hud__box">${corners}</g>
<rect class="k-hud__scan" x="${b[0] + 6}" y="${b[1]}" width="${b[2] - b[0] - 12}" height="2"/>`;
  return `<svg class="k-hud k-hud--${tall ? 'tall' : 'wide'}" viewBox="${tall ? '960 0 600 941' : '0 0 1672 941'}" preserveAspectRatio="${tall ? 'xMidYMin' : 'xMaxYMid'} slice" aria-hidden="true">
${frame}
<path class="k-hud__pose" d="${bones}" pathLength="1"/>
<g class="k-hud__joints">${joints}</g>
<g class="k-hud__pin"><circle class="ring" cx="1250" cy="520" r="18"/><circle cx="1250" cy="520" r="5"/></g>
${tag}
</svg>`;
}

// Prologue : sept millions d'années de marche, en une figure qui évolue au défilement (evolution.js).
function evoSection(t) {
  const e = t.evo, st = e.stages;
  const ticks = st.slice(0, 6).map((x, i) => `<li data-tick="${i}" style="--i:${i}"><i></i><span>${esc(x.label)}</span></li>`).join('');
  return `<section class="k-evo" data-evo aria-labelledby="k-evo-title" data-unit="${esc(e.unit)}" data-k-speed="${esc(e.speed)}" data-k-cadence="${esc(e.cadence)}" data-u-cadence="${esc(e.cadenceUnit)}">
 <div class="k-evo__pin">
  <canvas class="k-evo__cv" aria-hidden="true"></canvas>
  <div class="k-wrap k-evo__ui">
   <div class="k-evo__head">
    <p class="k-eyebrow k-eyebrow--light"><span>00</span>${esc(e.eyebrow)}</p>
    <h2 class="k-h2" id="k-evo-title">${esc(e.title)}</h2>
   </div>
   <p class="k-evo__clock" aria-hidden="true"><span data-evo-year>−7 000 000</span><small data-evo-unit>${esc(e.unit)}</small></p>
   <ol class="k-evo__stages">${st.map((x, i) => `<li data-stage="${i}"${i === 0 ? ' class="is-on"' : ''}${x.label ? ` data-label="${esc(x.label)}"` : ''}><p class="k-evo__when">${esc(x.when)}</p><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></li>`).join('')}</ol>
   <div class="k-evo__foot" aria-hidden="true">
    <ol class="k-evo__axis"><li class="k-evo__bar"><i data-evo-bar></i></li>${ticks}</ol>
    <p class="k-evo__fig"><span>${esc(e.fig)}</span><span class="k-evo__hint">${esc(e.scroll)}<i></i></span></p>
   </div>
  </div>
  <a class="k-evo__skip" href="#k-apres-prologue">${esc(e.skip)}<i aria-hidden="true"></i></a>
 </div>
</section>`;
}

export function home(lang, path) {
  const t = T[lang], R = ROUTES[lang];
  // Manifeste : la dernière phrase passe du corail au framboise puis au bleu (couleurs foncées, contraste ≥ 3:1 en grand corps).
  const sw = t.statement.split(' ');
  let cut = -1; sw.slice(0, -1).forEach((w, i) => { if (/[.!?]$/.test(w)) cut = i + 1; });
  const hl = (i) => (cut > 0 && i >= cut ? mixHex(['#E0452E', '#C2185B', '#2459D6'], (i - cut) / Math.max(1, sw.length - 1 - cut)) : '');
  const words = sw.map((w, i) => (hl(i) ? `<span class="w is-hl" style="--c:${hl(i)}">${esc(w)}</span>` : `<span class="w">${esc(w)}</span>`)).join(' ');
  // Bandeaux croisés : les quatre capacités, puis les repères pratiques.
  const sparkle = '<i aria-hidden="true"></i>';
  const band = (list, reps) => { const one = list.map((x) => `<span>${esc(x)}</span>${sparkle}`).join(''); return Array(reps).fill(one).join(''); };
  const ribbons = `<div class="k-ribbons" data-ribbons aria-hidden="true">
 <div class="k-ribbon k-ribbon--sun"><div class="k-ribbon__track">${band(t.ribbon[1], 6)}</div></div>
 <div class="k-ribbon k-ribbon--ink"><div class="k-ribbon__track">${band(t.ribbon[0], 6)}</div></div>
</div>`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${ORIGIN}/#org`, name: 'KŌMØ', url: `${ORIGIN}/`, email: EMAIL, logo: `${ORIGIN}/assets/favicon.svg`,
        founder: { '@type': 'Person', name: t.founder.name, jobTitle: t.founder.role },
        address: { '@type': 'PostalAddress', streetAddress: '45 boulevard de la Croisette', postalCode: '06400', addressLocality: 'Cannes', addressCountry: 'FR' } },
      { '@type': 'Service', name: 'KŌMØ Motion', description: t.meta.homeDesc, provider: { '@id': `${ORIGIN}/#org` }, areaServed: ['Monaco', 'Cannes'] },
      { '@type': 'Place', name: 'Maison Epigenetic — KŌMØ Motion Cannes', address: { '@type': 'PostalAddress', streetAddress: 'Place Franklin Roosevelt', postalCode: '06400', addressLocality: 'Cannes', addressCountry: 'FR' } },
      { '@type': 'Place', name: 'Clinique HIRO — KŌMØ Motion Monaco', address: { '@type': 'PostalAddress', postalCode: '06240', addressLocality: 'Beausoleil', addressCountry: 'FR' } },
      { '@type': 'FAQPage', mainEntity: t.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ]
  };
  const v = t.venues, sc = t.science, me = t.method;
  const body = `
<section class="k-hero k-hero--photo" data-hero aria-labelledby="k-hero-title">
 <div class="k-hero__scene">
 <div class="k-hero__cam" data-cam>
 <picture class="k-hero__media">
  <source media="(max-aspect-ratio: 3/4)" type="image/avif" srcset="/assets/refonte/img/hero-walk-portrait.avif">
  <source media="(max-aspect-ratio: 3/4)" type="image/webp" srcset="/assets/refonte/img/hero-walk-portrait.webp">
  <source type="image/avif" srcset="${heroSet('avif')}" sizes="100vw">
  <img src="/assets/refonte/img/hero-walk-1280.webp" srcset="${heroSet('webp')}" sizes="100vw" alt="${esc(t.photo.alt)}" width="1672" height="941" fetchpriority="high" decoding="async">
 </picture>
 <div class="k-hero__sun" aria-hidden="true"></div>
 <div class="k-hero__shade" aria-hidden="true"></div>
 ${photoHud(t, lang)}
 ${photoHud(t, lang, true)}
 </div>
 </div>
 <div class="k-wrap k-hero__grid">
  <div class="k-hero__text">
   <p class="k-eyebrow k-eyebrow--light" data-in="1"><i class="k-pulse" aria-hidden="true"></i>${esc(t.hero.eyebrow)}</p>
   <h1 class="k-h1" id="k-hero-title" data-in="1">${esc(t.hero.title)}</h1>
   <p class="k-hero__lead" data-in="2">${esc(t.hero.lead)}</p>
   <div class="k-hero__cta" data-in="3"><a class="k-btn k-btn--light" href="${R.book}">${esc(t.hero.cta)}</a><a class="k-link" href="#deroule">${esc(t.hero.more)}</a></div>
  </div>
 </div>
 <div class="k-wrap"><dl class="k-specs" data-in="3">${t.specs.map(([n, l]) => `<div><dt class="k-num"${/^\d+$/.test(n) ? ` data-count="${n}"` : ''}>${esc(n)}</dt><dd>${esc(l)}</dd></div>`).join('')}</dl></div>
</section>

${evoSection(t)}

<section class="k-section k-statement-wrap" id="k-apres-prologue" aria-label="KŌMØ Motion">
 <div class="k-wrap"><p class="k-statement" data-statement>${words}</p></div>
</section>
${ribbons}

<section class="k-section" id="bilan" aria-labelledby="k-measures-title">
 <div class="k-wrap">
  ${eyebrow(t, 'bilan')}
  <div class="k-measures__head"><span class="k-measures__14" aria-hidden="true" data-count="14">14</span><div class="k-head" style="margin:0"><h2 class="k-h2" id="k-measures-title"><span class="k-sr">14 </span>${esc(t.measures.title)}</h2><p class="k-lead">${esc(t.measures.lead)}</p></div></div>
  <div class="k-measures__grid">
   <div class="k-panels">
    ${t.measures.panels.map((p, i) => `<article class="k-panel" data-panel="${i}"><div class="k-panel__vis" aria-hidden="true"><div class="k-vis" data-vis-inline>${measureVisual(t, lang, p.key, 'i')}</div></div><span class="k-panel__n" aria-hidden="true">${String(i + 1).padStart(2, '0')} / 04</span><h3 class="k-h3">${esc(p.title)}</h3><p class="k-body">${esc(p.body)}</p><p class="k-panel__meta">${esc(p.meta)}</p></article>`).join('\n    ')}
   </div>
   <div class="k-stage" data-stage aria-hidden="true">
    ${t.measures.panels.map((p, i) => `<div class="k-vis${i === 0 ? ' is-on' : ''}" data-vis="${i}">${measureVisual(t, lang, p.key, 's')}</div>`).join('\n    ')}
    <div class="k-stage__dots">${t.measures.panels.map((_, i) => `<i data-dot="${i}"${i === 0 ? ' class="is-on"' : ''}></i>`).join('')}</div>
   </div>
  </div>
  <p class="k-small k-measures__foot">${esc(t.measures.foot)}</p>
 </div>
</section>

<section class="k-section k-white" id="science" aria-labelledby="k-science-title">
 <div class="k-wrap">
  ${eyebrow(t, 'science')}
  <div class="k-head k-head--split"><h2 class="k-h2" id="k-science-title">${esc(sc.title)}</h2><p class="k-lead">${esc(sc.lead)}</p></div>
  <div class="k-evidence">${sc.items.map((it) => `<article class="k-ev" data-reveal><div class="k-ev__top"><span class="k-ev__tag">${esc(it.tag)}</span><a class="k-ev__ref" href="#ref-${it.ref}" aria-label="${esc(sc.refsTitle)} ${it.ref}">[${it.ref}]</a></div><p class="k-ev__fig k-num${it.fig.length > 5 ? ' is-long' : ''}">${esc(it.fig)}${it.unit ? `<small>${esc(it.unit)}</small>` : ''}</p><p class="k-ev__text">${esc(it.text)}</p><p class="k-ev__who">${esc(it.who)}</p></article>`).join('')}</div>
  <p class="k-evidence__note">${esc(sc.note)}</p>
  <div class="k-refs"><h3 class="k-refs__title">${esc(sc.refsTitle)}</h3><ol>${sc.refs.map(([who, src, what, url], i) => `<li id="ref-${i + 1}"><span class="k-refs__n">${i + 1}</span><span><strong>${esc(who)}</strong> ${esc(src)} ${esc(what)} <a href="${url}" rel="noopener" target="_blank">${esc(refLabel(url))}</a></span></li>`).join('')}</ol></div>
 </div>
</section>

<section class="k-section k-dark k-lab" aria-labelledby="k-method-title">
 <div class="k-wrap">
  ${eyebrow(t, 'method', true)}
  <div class="k-head k-head--split"><h2 class="k-h2" id="k-method-title">${esc(me.title)}</h2><p class="k-lead">${esc(me.lead)}</p></div>
  <ol class="k-rules">${me.items.map(([title, text], i) => `<li data-reveal><span class="k-rules__n">M·${String(i + 1).padStart(2, '0')}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></li>`).join('')}</ol>
 </div>
</section>

<section class="k-section" id="deroule" aria-labelledby="k-timeline-title">
 <div class="k-wrap">
  ${eyebrow(t, 'deroule')}
  <div class="k-head"><h2 class="k-h2" id="k-timeline-title">${esc(t.timeline.title)}</h2><p class="k-lead">${esc(t.timeline.lead)}</p></div>
  <div class="k-timeline" data-reveal aria-hidden="true"><div class="k-tbar"><i></i><i></i><i></i></div><div class="k-tscale"><span>${t.timeline.scale[0]}</span><span>${t.timeline.scale[1]}</span><span><span>${t.timeline.scale[2]}</span><span>${t.timeline.scale[3]}</span></span></div></div>
  <ol class="k-steps">${t.timeline.steps.map((s, i) => `<li class="k-step"><span class="k-step__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><div class="k-step__t"><h3 class="k-h3">${esc(s.t)}</h3><span>${esc(s.d)}</span></div><p class="k-body">${esc(s.b)}</p></li>`).join('')}</ol>
 </div>
</section>

<section class="k-section k-white" aria-labelledby="k-passport-title">
 <div class="k-wrap k-split">
  <div>
   ${eyebrow(t, 'passport')}
   <h2 class="k-h2" id="k-passport-title">${esc(t.passport.title)}</h2>
   <p class="k-lead" style="margin-top:22px">${esc(t.passport.body)}</p>
   <ul class="k-list">${t.passport.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
   <p class="k-small" style="margin-top:28px;max-width:30em">${esc(t.passport.note)}</p>
  </div>
  <div class="k-passport" aria-label="${esc(t.passport.card.title)} — ${esc(t.passport.card.fake)}">
   <div class="k-passport__top"><div><strong>${esc(t.passport.card.title)}</strong><span>${esc(t.passport.card.sub)}</span></div><span class="k-passport__seal" aria-hidden="true">KŌMØ</span></div>
   <div class="k-passport__id"><span>${esc(t.passport.card.ref)}</span><span>${esc(t.passport.card.fake)}</span></div>
   ${t.passport.card.rows.map(([name, a, b, unit]) => {
     const isPair = a !== '';
     if (!isPair) return `<div class="k-prow"><span>${esc(name)}</span><span></span><b class="k-num">${esc(b)}${unit ? `<small style="margin:0 0 0 4px">${esc(unit)}</small>` : ''}</b></div>`;
     const [la, lv] = a.split(' '), as = asymOf(Number(lv), Number(b));
     return `<div class="k-prow"><span>${esc(name)}<em class="k-num${as > 10 ? ' is-flag' : ''}">${esc(t.passport.card.asym)} ${pct(lang, as, 0)}</em></span><b><small>${esc(la)}</small>${esc(lv)}</b><b><small>${esc(unit)}</small>${esc(b)}</b></div>`;
   }).join('')}
   <ol class="k-prio" aria-label="${esc(t.passport.card.prio)}">${t.passport.card.prios.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
   <div class="k-passport__foot"><span>KŌMØ Motion</span><span>${esc(t.passport.card.prio)}</span></div>
  </div>
 </div>
</section>

<section class="k-section" aria-labelledby="k-traj-title">
 <div class="k-wrap k-split">
  <div>${eyebrow(t, 'traj')}<h2 class="k-h2" id="k-traj-title">${esc(t.trajectory.title)}</h2><p class="k-lead" style="margin-top:22px">${esc(t.trajectory.body)}</p></div>
  ${trajSvg(t, lang)}
 </div>
</section>

<section class="k-section k-dark" id="adresses" aria-labelledby="k-venues-title">
 <div class="k-wrap">
  ${eyebrow(t, 'adresses', true)}
  <div class="k-head" style="margin-bottom:0"><h2 class="k-h2" id="k-venues-title">${esc(v.title)}</h2><p class="k-lead">${esc(v.lead)}</p></div>
  ${coastSvg(t)}
  <div class="k-venues">
   ${['monaco', 'cannes'].map((k) => { const x = v[k]; return `<article class="k-venue"><h3 class="k-venue__city">${esc(x.city)}</h3><div class="k-venue__name">${esc(x.name)}</div><p class="k-venue__place">${esc(x.place)} ${esc(x.detail)}</p><div class="k-venue__actions"><a class="k-btn k-btn--light" href="${R.book}?lieu=${k}">${esc(x.cta)}</a><a class="k-link" href="${R[k]}">${esc(x.more)}</a>${k === 'cannes' ? `<a class="k-link" href="${MAPS_CANNES}" rel="noopener" target="_blank">${esc(x.maps)}</a>` : ''}</div></article>`; }).join('\n   ')}
  </div>
  <p class="k-venues__note">${esc(v.note)}</p>
 </div>
</section>

<section class="k-section" id="prestations" aria-labelledby="k-offer-title">
 <div class="k-wrap">
  ${eyebrow(t, 'prestations')}
  <div class="k-head"><h2 class="k-h2" id="k-offer-title">${esc(t.offer.title)}</h2></div>
  ${offerCards(t)}
  <div class="k-prices__foot"><p class="k-body" style="margin:0">${esc(t.offer.note)}</p><a class="k-btn k-btn--ink" href="${R.book}">${esc(t.offer.cta)}</a></div>
 </div>
</section>

<section class="k-section k-white" aria-labelledby="k-founder-title">
 <div class="k-wrap k-founder">
  <div class="k-founder__head">${eyebrow(t, 'founder')}<h2 class="k-h2" id="k-founder-title">${esc(t.founder.title)}</h2></div>
  <div class="k-founder__text"><p>${esc(t.founder.p1)}</p><p>${esc(t.founder.p2)}</p><div class="k-founder__sign"><img src="/assets/refonte/founder.webp" alt="${esc(t.founder.portrait)}" width="400" height="400" loading="lazy" decoding="async"><div><strong>${esc(t.founder.name)}</strong><span>${esc(t.founder.role)}</span></div></div></div>
 </div>
</section>

<section class="k-section k-dark k-dental" aria-labelledby="k-dental-title">
 <div class="k-wrap k-dental__in">
  <div class="k-dental__text">
   <p class="k-eyebrow k-eyebrow--light"><span>${esc(t.dental.tag)}</span>${esc(t.dental.eyebrow)}</p>
   <h2 class="k-h2" id="k-dental-title" data-reveal>${esc(t.dental.title)}</h2>
   <p class="k-lead" data-reveal>${esc(t.dental.lead)}</p>
   <div class="k-dental__cta"><a class="k-btn k-btn--light" href="${DENTAL_URL[lang]}">${esc(t.dental.cta)}</a><a class="k-link" href="${DENTAL_URL[lang]}#waitlist">${esc(t.dental.wait)}</a></div>
  </div>
  <a class="k-dental__img" href="${DENTAL_URL[lang]}" tabindex="-1" aria-hidden="true"><img src="/assets/dental/img/hero-macro.jpg?v=20261209" alt="" width="2400" height="1350" loading="lazy" decoding="async"></a>
 </div>
</section>

<section class="k-section" id="questions" aria-labelledby="k-faq-title">
 <div class="k-wrap">
  ${eyebrow(t, 'faq')}
  <div class="k-head"><h2 class="k-h2" id="k-faq-title">${esc(t.faq.title)}</h2></div>
  <div class="k-faq">${t.faq.items.map(([q, a]) => `<details><summary>${esc(q)}<i aria-hidden="true"></i></summary><div class="k-faq__a"><p>${esc(a)}</p></div></details>`).join('')}</div>
 </div>
</section>

<section class="k-section k-dark k-final-wrap" aria-labelledby="k-final-title">
 <canvas class="k-final__walk" data-walker aria-hidden="true"></canvas>
 <div class="k-wrap k-final">
  <h2 class="k-h2" id="k-final-title">${esc(t.final.title)}</h2>
  <p class="k-lead">${esc(t.final.lead)}</p>
  <div class="k-final__cta"><a class="k-btn k-btn--light" href="${R.book}?lieu=monaco">${esc(v.monaco.cta)}</a><a class="k-btn k-btn--light" href="${R.book}?lieu=cannes">${esc(v.cannes.cta)}</a></div>
 </div>
</section>`;
  return page(lang, { page: 'home', title: t.meta.homeTitle, desc: t.meta.homeDesc, path, canonical: lang === 'fr' ? '/' : R.home, alt: { fr: '/', en: ROUTES.en.home, es: ROUTES.es.home }, ld, preload: HERO_PRELOAD }, body, ['refonte.js', 'evolution.js']);
}

// ── Pages lieux ──────────────────────────────────────────────────────────────────────────────────
export function city(lang, which) {
  const t = T[lang], R = ROUTES[lang], c = t.city, x = c[which], v = t.venues[which];
  const other = which === 'monaco' ? 'cannes' : 'monaco';
  const facts = c.facts.map(([b, s]) => `<div class="k-fact"><b class="k-num">${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
  const ld = { '@context': 'https://schema.org', '@type': 'Service', name: `KŌMØ Motion — ${v.city}`, description: t.meta[`${which}Desc`], provider: { '@type': 'Organization', name: 'KŌMØ', url: `${ORIGIN}/` }, areaServed: v.city };
  const body = `
<section class="k-page-hero">
 <div class="k-wrap">
  <p class="k-eyebrow"><i class="k-pulse" aria-hidden="true"></i>${esc(v.coords)}</p>
  <h1 class="k-city"><span class="k-sr">${esc(c.titleSr)} </span>${esc(v.city)}</h1>
  <p class="k-city-sub">${esc(x.sub)}</p>
  <div class="k-cta-row"><a class="k-btn k-btn--ink" href="${R.book}?lieu=${which}">${esc(v.cta)}</a>${which === 'cannes' ? `<a class="k-link" href="${MAPS_CANNES}" rel="noopener" target="_blank">${esc(v.maps)}</a>` : ''}</div>
  <div class="k-facts">${facts}</div>
 </div>
</section>
<section class="k-section--tight">
 <div class="k-wrap">${coastSvg(t, which, true)}</div>
</section>
<section class="k-section--tight k-white">
 <div class="k-wrap k-blocks">
  <div class="k-block"><h2 class="k-h3">${esc(x.placeTitle)}</h2><p><strong style="color:var(--ink)">${esc(v.name)}</strong></p><p>${esc(x.place)}</p><p>${esc(x.address)}</p></div>
  <div class="k-block"><h2 class="k-h3">${esc(c.bilanTitle)}</h2><p>${esc(c.bilan)}</p><a class="k-link" href="${R.home}#bilan">${esc(c.bilanLink)}</a></div>
  <div class="k-block"><h2 class="k-h3">${esc(c.comeTitle)}</h2><p>${esc(c.come)}</p><a class="k-link" href="${R.home}#questions">${esc(t.nav.questions)}</a></div>
 </div>
</section>
<section class="k-section--tight">
 <div class="k-wrap">
  ${offerCards(t)}
  <div class="k-prices__foot"><p class="k-body" style="margin:0">${esc(t.offer.note)}</p><a class="k-btn k-btn--ink" href="${R.book}?lieu=${which}">${esc(v.cta)}</a></div>
  <div class="k-cross" style="margin-top:clamp(56px,7vw,96px)"><p><strong>${esc(x.crossQ)}</strong> <span class="k-body" style="display:inline">${esc(x.crossA)}</span></p><a class="k-link" href="${R[other]}">${esc(x.crossLink)}</a></div>
 </div>
</section>`;
  return page(lang, { page: which, title: t.meta[`${which}Title`], desc: t.meta[`${which}Desc`], path: R[which], alt: altFor(which), ld }, body);
}

// ── Réservation ──────────────────────────────────────────────────────────────────────────────────
export function booking(lang) {
  const t = T[lang], R = ROUTES[lang], b = t.booking;
  const i18n = {
    lang, email: EMAIL, dateLocale: b.dateLocale, errors: b.errors, mail: b.mail, toChoose: b.toChoose, copied: b.doneCopied, copy: b.doneCopy,
    places: { monaco: { label: b.monaco[0], venue: b.monaco[1] }, cannes: { label: b.cannes[0], venue: b.cannes[1] } },
    services: { bilan: { label: b.bilan[0], minutes: DURATIONS.bilan }, controle: { label: b.controle[0], minutes: DURATIONS.controle } },
    slots: b.slots
  };
  const choice = (name, value, title, sub, extra = '') => `<label class="k-choice"><input type="radio" name="${name}" value="${value}" required><span class="k-choice__box"><strong>${esc(title)}</strong><span>${esc(sub)}</span>${extra}</span></label>`;
  const body = `
<section class="k-page-hero" style="padding-bottom:clamp(32px,4vw,56px)">
 <div class="k-wrap"><h1 class="k-h1" style="font-size:clamp(44px,7vw,96px)">${esc(b.title)}</h1><p class="k-lead" style="margin-top:22px">${esc(b.lead)}</p></div>
</section>
<section style="padding-bottom:clamp(88px,12vw,160px)">
 <div class="k-wrap k-book">
  <div>
   <form class="k-form" data-book novalidate>
    <fieldset class="k-fieldset"><legend><span aria-hidden="true">1</span>${esc(b.s1)}</legend>
     <div class="k-choices">${choice('lieu', 'monaco', b.monaco[0], b.monaco[1])}${choice('lieu', 'cannes', b.cannes[0], b.cannes[1])}</div>
     <p class="k-error" id="err-lieu" role="alert"></p>
    </fieldset>
    <fieldset class="k-fieldset"><legend><span aria-hidden="true">2</span>${esc(b.s2)}</legend>
     <div class="k-choices">${choice('prestation', 'bilan', b.bilan[0], b.bilan[1], `<em class="k-num">${DURATIONS.bilan}\u00A0min</em>`)}${choice('prestation', 'controle', b.controle[0], b.controle[1], `<em class="k-num">${DURATIONS.controle}\u00A0min</em>`)}</div>
     <p class="k-error" id="err-prestation" role="alert"></p>
    </fieldset>
    <fieldset class="k-fieldset"><legend><span aria-hidden="true">3</span>${esc(b.s3)}</legend>
     <div class="k-fields">
      <div class="k-field"><label for="f-date1">${esc(b.date1)}</label><input id="f-date1" name="date1" type="date" required aria-describedby="err-date1"><p class="k-error" id="err-date1"></p></div>
      <div class="k-field"><label for="f-date2">${esc(b.date2)} <small>${esc(b.optional)}</small></label><input id="f-date2" name="date2" type="date" aria-describedby="err-date2"><p class="k-error" id="err-date2"></p></div>
      <div class="k-field k-field--full"><label for="f-slot">${esc(b.slot)}</label><select id="f-slot" name="slot">${b.slots.map((s, i) => `<option value="${i}">${esc(s)}</option>`).join('')}</select></div>
     </div>
    </fieldset>
    <fieldset class="k-fieldset"><legend><span aria-hidden="true">4</span>${esc(b.s4)}</legend>
     <div class="k-fields">
      <div class="k-field"><label for="f-first">${esc(b.first)}</label><input id="f-first" name="first" autocomplete="given-name" maxlength="60" required aria-describedby="err-first"><p class="k-error" id="err-first"></p></div>
      <div class="k-field"><label for="f-last">${esc(b.last)}</label><input id="f-last" name="last" autocomplete="family-name" maxlength="60" required aria-describedby="err-last"><p class="k-error" id="err-last"></p></div>
      <div class="k-field"><label for="f-email">${esc(b.email)}</label><input id="f-email" name="email" type="email" autocomplete="email" inputmode="email" maxlength="150" required aria-describedby="err-email"><p class="k-error" id="err-email"></p></div>
      <div class="k-field"><label for="f-phone">${esc(b.phone)} <small>${esc(b.optional)}</small></label><input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="35"></div>
     </div>
     <label class="k-consent"><input type="checkbox" name="consent" required aria-describedby="err-consent"><span>${esc(b.consent)}</span></label>
     <p class="k-error" id="err-consent"></p>
    </fieldset>
    <div class="k-submit"><button class="k-btn k-btn--ink" type="submit">${esc(b.submit)}</button><p>${esc(b.help)}</p></div>
   </form>
   <div class="k-done" data-done tabindex="-1" aria-live="polite">
    <h2 class="k-h2" style="font-size:clamp(30px,3.6vw,46px)">${esc(b.doneTitle)}</h2>
    <p class="k-lead">${esc(b.doneBody)}</p>
    <pre data-preview></pre>
    <div class="k-done__actions"><a class="k-btn k-btn--ink" data-mailto href="mailto:${EMAIL}">${esc(b.doneOpen)}</a><button class="k-btn k-btn--ghost" type="button" data-copy>${esc(b.doneCopy)}</button><button class="k-btn k-btn--ghost" type="button" data-edit>${esc(b.doneEdit)}</button></div>
    <p class="k-small">${esc(b.doneHelp)}</p>
   </div>
  </div>
  <aside class="k-summary" aria-label="${esc(b.summary)}">
   <h2>${esc(b.summary)}</h2>
   <div class="k-srow"><span>${esc(b.place)}</span><b data-s="place">${esc(b.toChoose)}</b></div>
   <div class="k-srow"><span>${esc(b.service)}</span><b data-s="service">${esc(b.toChoose)}</b></div>
   <div class="k-summary__total"><span>${esc(b.duration)}</span><b class="k-num" data-s="duration">—</b></div>
   <p>${esc(b.payNote)}</p>
  </aside>
 </div>
</section>
<script type="application/json" id="k-i18n">${JSON.stringify(i18n).replace(/</g, '\\u003c')}</script>`;
  return page(lang, { page: 'book', title: t.meta.bookTitle, desc: t.meta.bookDesc, path: R.book, alt: altFor('book') }, body, ['refonte.js', 'booking.js']);
}

export function allPages() {
  const out = {};
  for (const lang of LANGS) {
    const R = ROUTES[lang];
    out[`${lang}/index.html`] = home(lang, R.home);
    out[`${R.book.slice(1)}index.html`] = booking(lang);
    out[`${R.monaco.slice(1)}index.html`] = city(lang, 'monaco');
    out[`${R.cannes.slice(1)}index.html`] = city(lang, 'cannes');
  }
  out['index.html'] = home('fr', '/');
  return out;
}
