// KŌMØ — gabarits du site public (FR, EN, ES). Accueil refait le 23/12/2026 autour d'une seule question : pourquoi mesurer.
import { readFileSync } from 'node:fs';
import { T, ROUTES, LANGS, LOCALE, ORIGIN, EMAIL, PULSE_URL, DENTAL_URL, DURATIONS, MAPS_CANNES, N_MEASURES, ONE_URL } from './content.mjs';
import { ACCUEIL, DOMAINES, ETUDES } from './accueil.mjs';
import { LIENS, SOURCES, DISCIPLINES } from './performance.mjs';
import { CHEZ, CHEZVOUS, HOME, assessment, consultation } from './chezvous.mjs';
/** Le bilan chez soi : une page en français, un lien direct en anglais, rien en espagnol. */
const chezSoi = (lang, o) => (lang === 'fr' ? { ...CHEZVOUS, pied: 'Bilan chez soi', href: CHEZ } : lang === 'en' ? { ...HOME, href: assessment(o) } : null);

export const ASSET_VERSION = '20261224suite';
// Feuille de style intégrée à chaque page, allégée : aucune requête ne bloque le premier rendu.
const CSS = readFileSync(new URL('./refonte.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};])\s*/g, '$1').replace(/;}/g, '}').trim();
const A = (p) => `/assets/refonte/${p}?v=${ASSET_VERSION}`;
// Le texte est protégé, et l'espace devant ? ! : ; » ne se coupe jamais en fin de ligne.
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/ ([?!:;»])/g, '\u00A0$1').replace(/« /g, '«\u00A0');
// Les deux prestations, sans tarif : la durée tient lieu de repère.
const offerCards = (t) => `<div class="k-prices">${t.offer.items.map((p) => `<div class="k-price"><div class="k-price__name">${esc(p.name)}</div><div class="k-price__amount k-num">${DURATIONS[p.key]}<span class="k-price__unit">min</span></div><p class="k-price__what">${esc(p.what)}</p></div>`).join('')}</div>`;
const num = (lang, x, d = 0) => x.toFixed(d).replace('.', lang === 'en' ? '.' : ',');

// ── La côte, de Cannes à Monaco ──────────────────────────────────────────────────────────────────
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
const COAST = [[0,236],[60,232],[105,226],[128,224],[150,240],[172,226],[215,214],[262,212],[300,218],[330,236],[352,244],[366,226],[360,204],[352,190],[358,160],[372,132],[400,112],[460,108],[520,110],[575,100],[630,86],[668,76],[690,82],[702,76],[722,62],[740,70],[752,92],[764,96],[772,74],[790,58],[830,48],[870,50],[900,52],[925,40],[945,34],[1000,24]];
function coastSvg(t, highlight = '', light = false) {
  const d = catmull(COAST);
  const dim = (c) => (highlight && highlight !== c ? ' is-dim' : '');
  const lab = (c) => (highlight && highlight !== c ? ' class="faint"' : '');
  return `<div class="k-coast${light ? ' is-light' : ''}" data-reveal><svg viewBox="0 0 1000 300" role="img" aria-label="${esc(t.venues.cannes.city)} — ${esc(t.venues.monaco.city)}">
<path class="shore" d="${d}" style="--len:${polyLen(COAST) + 40}"/>
<text class="sea-label" x="560" y="250" text-anchor="middle">${esc(t.venues.sea)}</text>
<circle class="dot is-dim" cx="630" cy="86" r="3.5"/><text class="faint" x="630" y="118" text-anchor="middle">${esc(t.venues.nice)}</text>
<circle class="halo" cx="150" cy="240" r="6"/><circle class="dot${dim('cannes')}" cx="150" cy="240" r="6.5"/><text${lab('cannes')} x="150" y="280" text-anchor="middle">${esc(t.venues.cannes.city)}</text>
<circle class="halo" cx="945" cy="34" r="6"/><circle class="dot${dim('monaco')}" cx="945" cy="34" r="6.5"/><text${lab('monaco')} x="945" y="74" text-anchor="middle">${esc(t.venues.monaco.city)}</text>
</svg></div>`;
}


// ── Gabarits communs ─────────────────────────────────────────────────────────────────────────────
function head(lang, { title, desc, path, alt, canonical, ld, preload, robots, seule, image }) {
  const t = T[lang], og = `${ORIGIN}/assets/refonte/${image || 'og-komo.jpg'}`;
  const alts = alt && !seule ? Object.entries(alt).map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${ORIGIN}${p}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${ORIGIN}${alt.fr}">` : '';
  return `<!doctype html>
<html lang="${lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${ORIGIN}${canonical || path}">
${alts}
<meta name="robots" content="${robots || 'index, follow, max-image-preview:large'}">
<meta name="theme-color" content="#F6F3EE">
<meta name="color-scheme" content="light">
<meta property="og:type" content="website">
<meta property="og:site_name" content="KŌMØ">
<meta property="og:locale" content="${LOCALE[lang]}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${ORIGIN}${canonical || path}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${og}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/refonte/fonts/albert-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${preload || ''}<style>${CSS}</style>
<script>document.documentElement.classList.replace('no-js','js')</script>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
<meta name="komo-refonte" content="${ASSET_VERSION}">
</head>`;
}

// Le signe : un demi-soleil posé sur l'horizon, avec son reflet.
const SIGN = '<svg class="k-sign" viewBox="8 34 84 38" aria-hidden="true"><path d="M46 56A16 16 0 0 1 78 56Z" fill="var(--soleil)"/><path d="M12 56H88" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M51 66H73" stroke="var(--soleil)" stroke-width="4" stroke-linecap="round"/></svg>';
const LOGO = (href) => `<a class="k-logo" href="${href}">${SIGN}<span>KŌMØ</span></a>`;
const NAV = ['pourquoi', 'bilan', 'deroule', 'adresses'];
function header(lang, page, alt) {
  const t = T[lang], a = ACCUEIL[lang], R = ROUTES[lang], h = page === 'home' ? '' : R.home;
  const langs = LANGS.map((l) => `<a href="${alt[l]}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('');
  const vers = (cle, href, nom, cls) => `<a${cls ? ` class="${cls}"` : page === cle ? ' class="is-here"' : ''} href="${href}"${page === cle ? ' aria-current="page"' : ''}>${esc(nom)}</a>`;
  const perf = (cls) => `${vers('performance', R.performance, t.perf.nav, cls)}${lang === 'fr' ? vers('chez', CHEZ, CHEZVOUS.nav, cls) : ''}`;
  return `<a class="k-skip" href="#contenu">${esc(t.skip)}</a>
<header class="k-header" data-header>
 <div class="k-header__in">
  ${LOGO(R.home)}
  <nav class="k-nav" aria-label="${esc(t.menu)}">${NAV.map((id) => `<a href="${h}#${id}" data-nav="${id}">${esc(a.nav[id])}</a>`).join('')}${perf('')}</nav>
  <div class="k-header__tools">
   <div class="k-lang" aria-label="Langue / Language / Idioma">${langs}</div>
   <a class="k-space" href="${PULSE_URL}">${esc(t.space)}</a>
   <a class="k-btn" href="${R.book}">${esc(t.book)}</a>
   <button class="k-menu-btn" type="button" aria-expanded="false" aria-controls="k-sheet" data-menu><span class="k-sr">${esc(t.menu)}</span><i></i><i></i></button>
  </div>
 </div>
</header>
<div class="k-sheet" id="k-sheet" data-sheet hidden>
 ${NAV.map((id) => `<a class="k-sheet__big" href="${h}#${id}">${esc(a.nav[id])}</a>`).join('')}${perf('k-sheet__big')}
 <div class="k-sheet__foot">
  <a class="k-btn k-btn--light" href="${R.book}">${esc(a.hero.cta)}</a>
  <div class="k-sheet__row"><a class="k-link" href="${PULSE_URL}">${esc(t.space)}</a><div class="k-lang">${langs}</div></div>
 </div>
</div>`;
}

function footer(lang) {
  const t = T[lang], f = t.footer, R = ROUTES[lang], a = ACCUEIL[lang];
  const col = (titre, liens) => `<div><h2>${esc(titre)}</h2><ul>${liens.map(([href, x]) => `<li><a href="${href}">${esc(x)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="k-footer">
 <div class="k-wrap">
  <div class="k-footer__top">
   <div class="k-footer__brand">${LOGO(R.home)}<p>${esc(a.hero.title)}</p></div>
   ${col(a.footer.visit, [[`${R.home}#pourquoi`, a.footer.why], [`${R.home}#bilan`, a.footer.measures], [`${R.home}#deroule`, a.footer.how], [R.monaco, t.venues.monaco.city], [R.cannes, t.venues.cannes.city], [R.book, f.book], ...(chezSoi(lang) ? [[chezSoi(lang, 'site-footer').href, chezSoi(lang).pied]] : [])])}
   ${col('KŌMØ', [[R.performance, `KŌMØ ${t.perf.nav}`], [R.one, t.one.nav], [DENTAL_URL[lang], 'KŌMØ Dental'], [PULSE_URL, f.pulse], [`/${lang}/partners/`, f.pros], [`/${lang}/contact/`, f.contact], [`mailto:${EMAIL}`, EMAIL]])}
   ${col(f.colInfo, [[`/${lang}/legal/`, f.legal], [`/${lang}/privacy/`, f.privacy], [`/${lang}/cookies/`, f.cookies], [`/${lang}/terms/`, f.terms], [`/${lang}/medical-information/`, f.medical], [`/${lang}/cgv/`, f.cgv]])}
  </div>
  <div class="k-footer__bottom"><p>${esc(f.company)} ${esc(f.disclaimer)}</p><p>© 2026 KŌMØ</p></div>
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

// ── Accueil : pourquoi, quoi, comment, où ────────────────────────────────────────────────────────
const MER = (l, prio) => `<img src="${A(`img/mer/${l}.webp`)}" srcset="${A(`img/mer/${l}-m.webp`)} 1500w, ${A(`img/mer/${l}.webp`)} 2400w" sizes="(max-aspect-ratio: 8/5) 160svh, 100vw" alt="" width="2400" height="1500"${prio ? ' fetchpriority="high"' : ''} decoding="async">`;
const HERO_W = [828, 1280, 1672];
const heroSet = (ext) => HERO_W.map((w) => `/assets/refonte/img/hero-walk-${w}.${ext} ${w}w`).join(', ');

const tete = (lum, sx, sy, dedans, titre) => `<section class="k-tete" data-horizon data-mer-${lum} data-sx="${sx}" data-sy="${sy}" aria-labelledby="${titre}">
 ${MER(lum, true)}<canvas class="k-mer__eau" data-eau aria-hidden="true"></canvas><i class="k-mer__voile"></i><div class="k-mer__ciel" aria-hidden="true"><i class="k-soleil" data-soleil></i></div>
 <div class="k-wrap">${dedans}</div>
</section>`;
const PRE = (l) => `<link rel="preload" as="image" type="image/webp" href="${A(`img/mer/${l}.webp`)}" imagesrcset="${A(`img/mer/${l}-m.webp`)} 1500w, ${A(`img/mer/${l}.webp`)} 2400w" imagesizes="(max-aspect-ratio: 8/5) 160svh, 100vw" fetchpriority="high">\n`;
// Bande « lire un résultat », commune à l'accueil et à KŌMØ ØNE
const lire = (lang) => { const r = ACCUEIL[lang].result, min = 0.4, max = 1.6, de = 1.08, au = 1.24, at = (x) => `${(((x - min) / (max - min)) * 100).toFixed(2)}%`; return `<div class="k-lire" data-lire role="img" aria-label="${esc(r.aria)}">
   ${MER('jour')}<canvas class="k-mer__eau" data-eau></canvas><i class="k-lire__voile"></i>
   <div class="k-mer__ciel"><i class="k-soleil" data-soleil></i></div>
   <div class="k-lire__axe" data-axe data-de="${de}" data-a="${au}" data-min="${min}" data-max="${max}"><i class="k-lire__avant" style="left:${at(de)}"></i><span class="k-lire__mot" style="left:${at(de)}">${esc(r.before)}<b class="k-num">${num(lang, de, 2)}</b></span><span class="k-lire__bout">${esc(r.slow)}</span><span class="k-lire__bout est-fin">${esc(r.fast)}</span></div>
   <p class="k-lire__val"><span>${esc(r.metric)}, ${esc(r.today)}</span><b class="k-num"><span data-val data-dec="${lang === 'en' ? '.' : ','}">${num(lang, au, 2)}</span><small>m/s</small></b><em>${esc(r.note)}</em></p>
  </div>`; };

export function home(lang, path) {
  const t = T[lang], R = ROUTES[lang], a = ACCUEIL[lang], y = a.why, m = a.measures, r = a.result, h = a.how, v = t.venues;
  const src = (k, texte) => `<a class="k-src" href="${ETUDES[k]}" rel="noopener" target="_blank">${esc(texte)}</a>`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${ORIGIN}/#org`, name: 'KŌMØ', url: `${ORIGIN}/`, email: EMAIL, logo: `${ORIGIN}/assets/favicon.svg`,
        founder: { '@type': 'Person', name: t.founder.name, jobTitle: t.founder.role },
        address: { '@type': 'PostalAddress', streetAddress: '45 boulevard de la Croisette', postalCode: '06400', addressLocality: 'Cannes', addressCountry: 'FR' } },
      { '@type': 'Service', name: t.offer.items[0].name, description: t.meta.homeDesc, provider: { '@id': `${ORIGIN}/#org` }, areaServed: ['Monaco', 'Cannes'] },
      { '@type': 'Place', name: 'Maison Epigenetic — KŌMØ Cannes', address: { '@type': 'PostalAddress', streetAddress: 'Place Franklin Roosevelt', postalCode: '06400', addressLocality: 'Cannes', addressCountry: 'FR' } },
      { '@type': 'Place', name: 'Clinique HIRO — KŌMØ Monaco', address: { '@type': 'PostalAddress', postalCode: '06240', addressLocality: 'Beausoleil', addressCountry: 'FR' } },
      { '@type': 'FAQPage', mainEntity: a.faq.items.map(([q, x]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: x } })) }
    ]
  };
  const body = `
<section class="k-mer" data-mer aria-labelledby="k-h1">
 <div class="k-mer__fixe" aria-hidden="true">
  ${['aube', 'jour', 'couchant'].map((l, i) => `<div class="k-mer__lum">${MER(l, !i)}</div>`).join('')}
  <canvas class="k-mer__eau" data-eau></canvas>
  <i class="k-mer__voile"></i>
  <div class="k-mer__ciel"><i class="k-soleil" data-soleil></i><i class="k-mer__fil" data-fil></i>
   <svg><defs><clipPath id="k-c1"><rect width="0" height="100%"/></clipPath><clipPath id="k-c2"><rect width="0" height="100%"/></clipPath></defs><g clip-path="url(#k-c1)"><path data-seul/></g><g clip-path="url(#k-c2)"><path data-avec/></g><text data-mot-seul text-anchor="end">${esc(y.alone)}</text><text data-mot-avec text-anchor="middle">${esc(y.trained)}</text></svg>
   <span class="k-mer__res" data-reserve>${esc(y.reserve)}</span>
  </div><span class="k-mer__besoin" data-besoin>${esc(y.need)}</span>
  <i class="k-mer__sol" data-sol></i>${[30, 50, 70].map((n) => `<span class="k-mer__age" data-age="${n}">${n}${y.age ? ` ${esc(y.age)}` : ''}</span>`).join('')}
  <canvas class="k-mer__corps" data-corps></canvas>
 </div>
 <div class="k-mer__pas k-mer__pas--un"><div class="k-mer__txt k-wrap">
  <h1 class="k-h1" id="k-h1">${esc(a.hero.title)}</h1>
  <p class="k-lead">${esc(a.hero.lead)}</p>
  <div class="k-hero__cta"><a class="k-btn k-btn--light" href="${R.book}">${esc(a.hero.cta)}</a><a class="k-link" href="#pourquoi">${esc(a.hero.why)}</a></div>
 </div></div>
 <div data-section="pourquoi">
  <h2 class="k-sr">${esc(y.title)}</h2>
  ${y.steps.map(([x, z], i) => `<div class="k-mer__pas"${i ? '' : ' id="pourquoi"'}><div class="k-mer__txt k-wrap"><h3>${esc(x)}</h3><p>${esc(z)}${i === 3 ? ` ${src('fiatarone', y.source)}` : ''}</p>${i === 3 ? `<p class="k-mer__note">${esc(y.note)}</p>` : ''}</div></div>`).join('\n  ')}
 </div>
</section>

<section class="k-section k-plage" id="bilan" data-section="bilan" aria-labelledby="k-bilan">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-bilan">${esc(m.title)}</h2><p class="k-lead">${esc(m.lead)}</p></div>
  <div class="k-cinq" data-cinq data-actif="chaise">
   <div class="k-cinq__vue" data-vue aria-hidden="true">${DOMAINES.map(([, g]) => `<i class="k-cinq__fond" data-fond="${g}"><b></b></i>`).join('')}<span class="k-cinq__ciel"><i class="k-cinq__soleil"></i></span><i class="k-cinq__ligne"></i><canvas></canvas></div>
   <div class="k-cinq__txt">${DOMAINES.map(([k, g, e]) => { const [nom, q, quoi, pourquoi, s] = m[k]; return `<article class="k-bloc" data-bloc="${g}"><p class="k-bloc__nom">${esc(nom)}</p><h3>${esc(q)}</h3><dl><div><dt>${esc(m.how)}</dt><dd>${esc(quoi)}</dd></div><div><dt>${esc(m.why)}</dt><dd>${esc(pourquoi)} ${src(e, s)}</dd></div></dl></article>`; }).join('')}</div>
  </div>
  <details class="k-seize" id="mesures"><summary><span>${esc(m.all[0])} <b data-count="${N_MEASURES}">${N_MEASURES}</b> ${esc(m.all[1])}</span><i aria-hidden="true"></i></summary><div class="k-seize__g">${m.list.map(([n, o, l]) => `<div><h3>${esc(n)}</h3><p>${esc(o)}</p><ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></details>
 </div>
</section>

${chezSoi(lang) ? `<section class="k-section--tight k-chez-bande" aria-labelledby="k-chez-t"><div class="k-wrap"><a class="k-chez" href="${chezSoi(lang, 'site-home').href}" data-reveal><picture><source media="(max-width:900px)" srcset="${A('img/chez/mental.webp')}"><img src="${A('img/chez/large.webp')}" alt="" width="1800" height="900" loading="lazy" decoding="async"></picture><span class="k-chez__t"><strong id="k-chez-t">${esc(chezSoi(lang).carte.titre)}</strong><span>${esc(chezSoi(lang).carte.texte)}</span><em>${esc(chezSoi(lang).carte.lien)}</em></span></a></div></section>

` : ''}<section class="k-section k-sable" id="one" aria-labelledby="k-res">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-res">${esc(r.title)}</h2><p class="k-lead">${esc(r.lead)}</p></div>
  ${lire(lang)}
  <ul class="k-trois">${r.points.map(([x, z]) => `<li data-reveal><h3 class="k-h3">${esc(x)}</h3><p>${esc(z)}</p></li>`).join('')}</ul>
  <p class="k-suite-lien"><a class="k-link" href="${R.one}">${esc(r.one)}</a></p>
 </div>
</section>

<section class="k-section" id="deroule" data-section="deroule" aria-labelledby="k-how">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-how">${esc(h.title)}</h2></div>
  <ol class="k-temps" id="prestations" data-reveal>${h.steps.map(([x, z], i) => `<li style="--n:${i}"><i aria-hidden="true"></i><h3 class="k-h3">${esc(x)}</h3><p>${esc(z)}</p></li>`).join('')}</ol>
  <div class="k-temps__fin"><a class="k-btn k-btn--light" href="${R.book}">${esc(a.hero.cta)}</a><p>${esc(h.note)}</p></div>
  <a class="k-perf" href="${R.performance}" data-reveal><img src="${A('img/mer/couchant-m.webp')}" alt="" width="1500" height="938" loading="lazy" decoding="async"><i class="k-perf__soleil" aria-hidden="true"></i><canvas data-geste="golf" aria-hidden="true"></canvas><span class="k-perf__t"><strong>${esc(a.perf.title)}</strong><span>${esc(a.perf.text)}</span><em>${esc(a.perf.link)}</em></span></a>
 </div>
</section>

<section class="k-section k-lagon" id="adresses" data-section="adresses" aria-labelledby="k-ou">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-ou">${esc(a.places.title)}</h2><p class="k-lead">${esc(a.places.lead)}</p></div>
  ${coastSvg(t)}
  <div class="k-lieux">${['cannes', 'monaco'].map((k) => { const x = v[k]; return `<article><h3>${esc(x.city)}</h3><p><strong>${esc(x.name)}</strong><br>${esc(x.place)}</p><p class="k-lieux__l"><a class="k-link" href="${R.book}?lieu=${k}">${esc(x.cta)}</a><a class="k-link" href="${R[k]}">${esc(x.more)}</a></p></article>`; }).join('')}</div>
  <div class="k-docteur" data-reveal><img src="/assets/refonte/founder.webp" alt="${esc(t.founder.portrait)}" width="400" height="400" loading="lazy" decoding="async"><div><h2 class="k-h3">${esc(a.doctor.title)}</h2><p>${esc(a.doctor.text)}</p><p class="k-docteur__n"><strong>${esc(t.founder.name)}</strong><br>${esc(t.founder.role)}</p></div></div>
 </div>
</section>

<section class="k-section" id="questions" aria-labelledby="k-faq">
 <div class="k-wrap k-qr">
  <h2 class="k-h2" id="k-faq">${esc(a.faq.title)}</h2>
  <div class="k-faq">${a.faq.items.map(([q, x]) => `<details><summary>${esc(q)}<i aria-hidden="true"></i></summary><div class="k-faq__a"><p>${esc(x)}</p></div></details>`).join('')}
   <details id="science"><summary>${esc(a.sources.title)}<i aria-hidden="true"></i></summary><div class="k-faq__a"><ul class="k-etudes">${a.sources.items.map(([k, x, z]) => `<li><a href="${ETUDES[k]}" rel="noopener" target="_blank">${esc(x)}</a><span>${esc(z)}</span></li>`).join('')}</ul><p>${esc(a.sources.note)}</p></div></details>
  </div>
 </div>
</section>

<section class="k-fin" aria-labelledby="k-fin">
 <picture><source media="(max-aspect-ratio: 3/4)" type="image/avif" srcset="/assets/refonte/img/hero-walk-portrait.avif"><source media="(max-aspect-ratio: 3/4)" type="image/webp" srcset="/assets/refonte/img/hero-walk-portrait.webp"><source type="image/avif" srcset="${heroSet('avif')}" sizes="100vw"><img src="/assets/refonte/img/hero-walk-1280.webp" srcset="${heroSet('webp')}" sizes="100vw" alt="${esc(a.photo)}" width="1672" height="941" loading="lazy" decoding="async"></picture>
 <div class="k-wrap k-fin__t" data-reveal><h2 class="k-h1" id="k-fin">${esc(a.final.title)}</h2><p class="k-lead">${esc(a.final.lead)}</p><a class="k-btn k-btn--light" href="${R.book}">${esc(a.hero.cta)}</a></div>
</section>`;
  const preload = `${PRE('aube')}<link rel="preload" as="fetch" href="${A('personnages/helene.txt')}" crossorigin>\n`;
  return page(lang, { page: 'home', title: t.meta.homeTitle, desc: t.meta.homeDesc, path, canonical: lang === 'fr' ? '/' : R.home, alt: { fr: '/', en: ROUTES.en.home, es: ROUTES.es.home }, ld, preload }, body, ['refonte.js', 'corps.js', 'accueil.js']);
}

// ── KŌMØ ØNE : l'application des centres ─────────────────────────────────────────────────────────
const WORLDS = ['longevity', 'performance', '360'];
const IMG = (f) => `/assets/refonte/img/one/${f}.webp?v=${ASSET_VERSION}`;
const sea = (light, sun = 0.72, mobile = false, sunM = 0) => `<div class="k-sea" data-sea data-sun="${sun}"${sunM ? ` data-sun-m="${sunM}"` : ''} aria-hidden="true"><div class="k-sea__in"><img src="${IMG(`mer-${light}`)}" alt="" width="3540" height="1230"${mobile ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"><canvas></canvas></div><i></i></div>`;
export function one(lang) {
  const t = T[lang], R = ROUTES[lang], o = t.one, w = o.worlds, rd = o.read;
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'KŌMØ ØNE', alternateName: 'KOMO ONE', url: ONE_URL, applicationCategory: 'HealthApplication', operatingSystem: 'iPadOS, iOS, Web', inLanguage: 'fr', description: o.metaDesc, provider: { '@type': 'Organization', name: 'KŌMØ', url: `${ORIGIN}/` } };
  const body = `
${tete('jour', 0.74, 0.16, `<h1 class="k-h1" id="k-one-h1" aria-label="KOMO ONE">KŌMØ ØNE</h1><p class="k-tete__sous">${esc(o.hero.lead)}</p><div class="k-hero__cta"><a class="k-btn k-btn--light" href="${ONE_URL}">${esc(o.hero.open)}</a><a class="k-link" href="${R.book}">${esc(o.hero.book)}</a></div>`, 'k-one-h1')}

<section class="k-section k-feuille" aria-labelledby="k-worlds-title">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-worlds-title">${esc(w.title)}</h2><p class="k-lead">${esc(w.lead)}</p></div>
  <div class="k-worlds k-worlds--full">${WORLDS.map((id) => `<article class="k-world" id="${id === '360' ? 'bilan-360' : id}"><img src="${IMG(`univers-${id}`)}" alt="" width="820" height="860" loading="lazy" decoding="async"><div class="k-world__t"><h3>${esc(o.universe[id].name)}</h3><p>${esc(o.universe[id].line)}</p></div><dl>${w[id].map(([n, d]) => `<div><dt>${esc(n)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>${id === 'performance' ? `<p class="k-world__plus"><a class="k-link" href="${R.performance}">KŌMØ ${esc(t.perf.nav)}</a></p>` : ''}</article>`).join('')}</div>
  <p class="k-one__ask">${esc(w.ask)} <a class="k-link" href="mailto:${EMAIL}">${esc(w.write)}</a></p>
 </div>
</section>

<section class="k-section k-sable" aria-labelledby="k-read-title">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-read-title">${esc(rd.title)}</h2><p class="k-lead">${esc(rd.lead)}</p></div>
  ${lire(lang)}
 </div>
</section>

<section class="k-section" aria-labelledby="k-use-title">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-use-title">${esc(o.steps.title)}</h2></div>
  <ol class="k-uses">${o.steps.items.map(([a, b, f, alt]) => `<li class="k-use${f.startsWith('ipad') ? ' is-ipad' : ''}"><div class="k-use__t"><h3 class="k-h3">${esc(a)}</h3><p class="k-body">${esc(b)}</p></div><img src="${IMG(f)}" alt="${esc(alt)}" ${f.startsWith('ipad') ? 'width="1770" height="1230"' : 'width="780" height="1688"'} loading="lazy" decoding="async"></li>`).join('')}</ol>
  <p class="k-small">${esc(o.steps.note)}</p>
 </div>
</section>

<section class="k-section k-white" aria-labelledby="k-never-title">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-never-title">${esc(o.rules.title)}</h2></div>
  <ul class="k-never">${o.rules.items.map(([a, b]) => `<li><h3 class="k-h3">${esc(a)}</h3><p class="k-body">${esc(b)}</p></li>`).join('')}</ul>
 </div>
</section>

<section class="k-section k-one-end" aria-labelledby="k-code-title">
 <div class="k-wrap">
  <h2 class="k-h2" id="k-code-title">${esc(o.final.title)}</h2>
  <p class="k-lead">${esc(o.final.lead)}${o.final.lang ? ` ${esc(o.final.lang)}` : ''}</p>
  <div class="k-hero__cta"><a class="k-btn k-btn--light" href="${ONE_URL}">${esc(o.hero.open)}</a><a class="k-link" href="${R.book}">${esc(o.hero.book)}</a></div>
 </div>
</section>`;
  return page(lang, { page: 'one', title: o.metaTitle, desc: o.metaDesc, path: R.one, alt: altFor('one'), ld, preload: PRE('jour') }, body, ['refonte.js', 'corps.js', 'accueil.js']);
}

// ── KŌMØ Performance : golf et sports de combat ──────────────────────────────────────────────────
const json = (id, o) => `<script type="application/json" id="${id}">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
export function performance(lang) {
  const t = T[lang], R = ROUTES[lang], p = t.perf, h = p.hero, j = p.jump, g = p.golf, c = p.combat, w = p.ways, f = p.form;
  // Liens avec la vitesse de club : de −0,5 à 1,05 sur l'axe ; sans lien démontré si l'intervalle contient zéro.
  const at = (v) => (((v + 0.5) / 1.55) * 100).toFixed(2), src = (url, texte) => `<a class="k-link" href="${url}" rel="noopener">${esc(texte)}</a>`;
  const pour = {}; for (const [d, l] of Object.entries(DISCIPLINES)) for (const x of l) (pour[x] ||= []).push(d);
  const champ = (k, type, plus = '') => `<div class="k-field"><label for="d-${k}">${esc(f[k])}${k === 'org' ? ` <small data-club>${esc(f.optional)}</small>` : ''}</label><input id="d-${k}" name="${k}" type="${type}" aria-describedby="err-${k}" ${plus}><p class="k-error" id="err-${k}" role="alert"></p></div>`;
  const ld = { '@context': 'https://schema.org', '@type': 'Service', name: 'KŌMØ Performance', serviceType: p.metaTitle.split(' | ')[0], description: p.metaDesc, url: `${ORIGIN}${R.performance}`, areaServed: ['Cannes', 'Monaco', "Côte d'Azur"], provider: { '@type': 'Organization', name: 'KŌMØ', url: `${ORIGIN}/`, email: EMAIL } };
  const body = `
<section class="k-one-hero k-jump-hero" data-hero aria-labelledby="k-perf-h1">
 ${sea('aube', 0.74, true)}
 <canvas class="k-jump-hero__cv" data-saut data-place="640" data-place-m="292" aria-hidden="true"></canvas>
 <div class="k-wrap k-one-hero__in">
  <h1 class="k-h1" id="k-perf-h1" data-in="1">${esc(h.title)}</h1>
  <p class="k-hero__lead" data-in="2">${esc(h.lead)}</p>
  <div class="k-hero__cta" data-in="3"><a class="k-btn k-btn--light" href="#demande" data-type="day">${esc(h.club)}</a><a class="k-link" href="#demande" data-type="solo">${esc(h.solo)}</a></div>
 </div>
 <p class="k-wrap k-jump-hero__leg">${esc(h.legend)}</p>
</section>

<section class="k-section k-lecture" aria-labelledby="k-lire">
 <div class="k-wrap">
  <div class="k-head k-head--split"><h2 class="k-h2" id="k-lire">${esc(j.title)}</h2><p class="k-lead">${esc(j.lead)}</p></div>
  <div data-lecture>
   <div class="k-lecture__fig"><canvas aria-hidden="true"></canvas>
    <dl class="k-lecture__v">${[['force', j.force, j.weight], ['height', j.height, 'cm'], ['speed', j.speed, 'm/s']].map(([k, n, u]) => `<div><dt>${esc(n)}</dt><dd><b class="k-num" data-v="${k}">${k === 'force' ? num(lang, 1, 1) : '0'}</b> ${esc(u)}</dd></div>`).join('')}</dl>
   </div>
   <div class="k-lecture__c"><button type="button" aria-label="${esc(j.play)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="est-lecture" d="M8 5.5v13l11-6.5z"/><path class="est-pause" d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z"/></svg></button><input type="range" min="0" max="1000" step="1" value="0" aria-label="${esc(j.range)}"></div>
   <ol class="k-phases">${j.phases.map(([a, b]) => `<li data-phase><button type="button">${esc(a)}</button><p>${esc(b)}</p></li>`).join('')}</ol>
  </div>
  <p class="k-small">${esc(j.note)}</p>
 </div>
 ${json('k-saut', { dec: lang === 'en' ? '.' : ',', phases: j.phases.map((x) => x[0]), force: j.force, weight: j.weight, play: j.play, pause: j.pause })}
</section>

<section class="k-section k-white k-golf" id="golf" aria-labelledby="k-golf-t">
 <div class="k-wrap">
  <div class="k-head k-head--split"><h2 class="k-h2" id="k-golf-t">${esc(g.title)}</h2><p class="k-lead">${esc(g.lead)}</p></div>
  <div class="k-golf__g">
   <figure class="k-liens" data-reveal>
    <div class="k-liens__axe" aria-hidden="true"><span style="left:${at(0)}%">${esc(g.none)}</span><span>${esc(g.strong)}</span></div>
    <ul aria-label="${esc(g.aria)}">${LIENS.map(([k, v, a, b], i) => `<li class="${a > 0 ? '' : 'est-nul'}" style="--n:${i}"><span>${esc(g.rows[k])}</span><i aria-hidden="true" style="--z:${at(0)}%"><s style="left:${at(a)}%;width:${(at(b) - at(a)).toFixed(2)}%"></s><u style="left:${at(v)}%"></u></i><b class="k-num">${num(lang, v, 2).replace('-', '\u2212')}<span class="k-sr"> (${num(lang, a, 2)} / ${num(lang, b, 2)})</span></b></li>`).join('')}</ul>
    <figcaption class="k-small">${esc(g.legend)} ${src(SOURCES.brennan, g.source)}</figcaption>
   </figure>
   <div class="k-geste"><i aria-hidden="true"></i><canvas data-geste="golf" aria-hidden="true"></canvas></div>
  </div>
  <div class="k-duo">
   <div><h3 class="k-h3">${esc(g.train)}</h3><p class="k-body">${esc(g.trainBody)}</p><p class="k-small">${src(SOURCES.entrainement, g.trainSource)}</p></div>
   <div><h3 class="k-h3">${esc(g.what)}</h3><ul class="k-points">${g.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  </div>
 </div>
</section>

<section class="k-read k-fight" id="combat" aria-labelledby="k-combat-t">
 ${sea('couchant', 0.25, false, 0.5)}
 <canvas class="k-fight__cv" data-geste="combat" aria-hidden="true"></canvas>
 <div class="k-wrap k-fight__in">
  <div class="k-fight__t"><h2 class="k-h2" id="k-combat-t">${esc(c.title)}</h2><p class="k-lead">${esc(c.lead)}</p>
  <div data-disciplines>
   <fieldset class="k-pick"><legend class="k-sr">${esc(c.pick)}</legend>${Object.keys(DISCIPLINES).map((d, i) => `<label><input type="radio" name="discipline" value="${d}"${i ? '' : ' checked'}><span>${esc(c.names[d])}</span></label>`).join('')}</fieldset>
   <h3>${esc(c.own)}</h3>
   <ul class="k-tests" aria-live="polite">${Object.entries(pour).map(([k, l]) => `<li data-pour="${l.join(' ')}"><strong>${esc(c.tests[k][0])}</strong><span>${esc(c.tests[k][1])}</span></li>`).join('')}</ul>
   <h3>${esc(c.core)}</h3><p class="k-fight__core">${esc(c.coreList)}</p>
  </div></div>
 </div>
</section>
<section class="k-fight-n"><div class="k-wrap k-duo"><p class="k-body">${esc(c.proof)} ${src(SOURCES.boxe, c.proofSource)}</p><p class="k-body k-garde">${esc(c.safety)}</p></div></section>

<section class="k-section" id="formats" aria-labelledby="k-ways">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-ways">${esc(w.title)}</h2></div>
  <ul class="k-ways">${w.items.map(([a, b, k]) => `<li><h3 class="k-h3">${esc(a)}</h3><p class="k-body">${esc(b)}</p><a class="k-link" href="#demande" data-type="${k}">${esc(w.ask)}<span class="k-sr"> : ${esc(a)}</span></a></li>`).join('')}</ul>
 </div>
</section>

<section class="k-section k-white" aria-labelledby="k-limites">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-limites">${esc(p.limits.title)}</h2></div>
  <ul class="k-never k-never--3">${p.limits.items.map(([a, b]) => `<li><h3 class="k-h3">${esc(a)}</h3><p class="k-body">${esc(b)}</p></li>`).join('')}</ul>
 </div>
</section>

<section class="k-section k-demande" id="demande" aria-labelledby="k-dem">
 <div class="k-wrap k-demande__g">
  <div><h2 class="k-h2" id="k-dem">${esc(f.title)}</h2><p class="k-lead">${esc(f.lead)}</p><p class="k-demande__m"><a class="k-link" href="mailto:${EMAIL}">${EMAIL}</a></p></div>
  <div>
   <form class="k-form" data-demande novalidate>
    <fieldset class="k-fieldset"><legend>${esc(f.type)}</legend><div class="k-choices k-choices--3">${w.items.map(([a, , k], i) => `<label class="k-choice"><input type="radio" name="type" value="${k}"${i ? '' : ' checked'}><span class="k-choice__box"><strong>${esc(a)}</strong></span></label>`).join('')}</div></fieldset>
    <div class="k-fields">${champ('first', 'text', 'autocomplete="given-name" maxlength="60" required')}${champ('last', 'text', 'autocomplete="family-name" maxlength="60" required')}${champ('email', 'email', 'autocomplete="email" inputmode="email" maxlength="150" required')}${champ('org', 'text', 'autocomplete="organization" maxlength="120"')}
     <div class="k-field k-field--full"><label for="d-message">${esc(f.message)} <small>${esc(f.optional)}</small></label><textarea id="d-message" name="message" rows="4" maxlength="1500" placeholder="${esc(f.hint)}"></textarea></div>
     <div class="k-miel" aria-hidden="true"><label for="d-url">URL</label><input id="d-url" name="companyUrl" type="text" tabindex="-1" autocomplete="off"></div>
    </div>
    <div><label class="k-consent"><input type="checkbox" name="consent" required aria-describedby="err-consent"><span>${esc(f.consent)}</span></label><p class="k-error" id="err-consent" role="alert"></p><p class="k-small k-demande__p"><a class="k-link" href="/${lang}/privacy/">${esc(f.privacy)}</a></p></div>
    <div class="k-submit"><button class="k-btn k-btn--ink" type="submit">${esc(f.submit)}</button></div>
   </form>
   <div class="k-suite" data-suite tabindex="-1" role="status" hidden><h3 class="k-h3"></h3><p class="k-body"></p><div class="k-hero__cta"><a class="k-btn k-btn--light" href="mailto:${EMAIL}">${esc(f.open)}</a><button class="k-btn k-btn--ghost" type="button">${esc(f.retry)}</button></div></div>
  </div>
 </div>
 ${json('k-demande', { lang, mail: EMAIL, subject: f.subject, alone: f.alone, types: Object.fromEntries(w.items.map(([a, , k]) => [k, a])), errors: f.errors, sending: f.sending, okTitle: f.okTitle, okBody: f.okBody, failTitle: f.failTitle, failBody: f.failBody })}
</section>`;
  return page(lang, { page: 'performance', title: p.metaTitle, desc: p.metaDesc, path: R.performance, alt: altFor('performance'), ld, preload: `<link rel="preload" as="image" type="image/webp" href="${IMG('mer-aube')}" fetchpriority="high">\n` }, body, ['refonte.js', 'one.js', 'corps.js', 'performance.js']);
}

// ── Pages lieux ──────────────────────────────────────────────────────────────────────────────────
export function city(lang, which) {
  const t = T[lang], R = ROUTES[lang], c = t.city, x = c[which], v = t.venues[which];
  const other = which === 'monaco' ? 'cannes' : 'monaco';
  const facts = c.facts.map(([b, s]) => `<div class="k-fact"><b class="k-num">${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
  const ld = { '@context': 'https://schema.org', '@type': 'Service', name: `KŌMØ Motion — ${v.city}`, description: t.meta[`${which}Desc`], provider: { '@type': 'Organization', name: 'KŌMØ', url: `${ORIGIN}/` }, areaServed: v.city };
  const body = `
${tete(which === 'monaco' ? 'aube' : 'jour', which === 'monaco' ? 0.78 : 0.7, which === 'monaco' ? 0.05 : 0.15, `<h1 class="k-h1" id="k-ville"><span class="k-sr">${esc(c.titleSr)} </span>${esc(v.city)}</h1><p class="k-tete__sous">${esc(x.sub)}</p><div class="k-hero__cta"><a class="k-btn" href="${R.book}?lieu=${which}">${esc(v.cta)}</a>${which === 'cannes' ? `<a class="k-link" href="${MAPS_CANNES}" rel="noopener" target="_blank">${esc(v.maps)}</a>` : ''}</div>`, 'k-ville')}
<div class="k-feuille">
<section class="k-section--tight"><div class="k-wrap"><div class="k-facts">${facts}</div></div></section>
<section class="k-section--tight">
 <div class="k-wrap">${coastSvg(t, which, true)}</div>
</section>
<section class="k-section--tight k-white">
 <div class="k-wrap k-blocks">
  <div class="k-block"><h2 class="k-h3">${esc(x.placeTitle)}</h2><p><strong style="color:var(--tx)">${esc(v.name)}</strong></p><p>${esc(x.place)}</p><p>${esc(x.address)}</p></div>
  <div class="k-block"><h2 class="k-h3">${esc(c.bilanTitle)}</h2><p>${esc(c.bilan)}</p><a class="k-link" href="${R.home}#bilan">${esc(c.bilanLink)}</a></div>
  <div class="k-block"><h2 class="k-h3">${esc(c.comeTitle)}</h2><p>${esc(c.come)}</p><a class="k-link" href="${R.home}#questions">${esc(ACCUEIL[lang].faq.title.replace(/\.$/, ''))}</a></div>
 </div>
</section>
<section class="k-section--tight">
 <div class="k-wrap">
  ${offerCards(t)}
  <div class="k-prices__foot"><p class="k-body">${esc(t.offer.note)}</p><a class="k-btn k-btn--ink" href="${R.book}?lieu=${which}">${esc(v.cta)}</a></div>
  <div class="k-cross"><p><strong>${esc(x.crossQ)}</strong> <span class="k-body" style="display:inline">${esc(x.crossA)}</span></p><a class="k-link" href="${R[other]}">${esc(x.crossLink)}</a></div>
 </div>
</section>
</div>`;
  return page(lang, { page: which, title: t.meta[`${which}Title`], desc: t.meta[`${which}Desc`], path: R[which], alt: altFor(which), ld, preload: PRE(which === 'monaco' ? 'aube' : 'jour') }, body, ['refonte.js', 'corps.js', 'accueil.js']);
}

// ── Réservation ──────────────────────────────────────────────────────────────────────────────────
export function booking(lang) {
  const t = T[lang], R = ROUTES[lang], b = t.booking;
  const i18n = {
    lang, email: EMAIL, dateLocale: b.dateLocale, errors: b.errors, mail: b.mail, toChoose: b.toChoose, copied: b.doneCopied, copy: b.doneCopy, sending: b.sending, done: { okTitle: b.okTitle, okBody: b.okBody, title: b.doneTitle, body: b.doneBody },
    places: { monaco: { label: b.monaco[0], venue: b.monaco[1] }, cannes: { label: b.cannes[0], venue: b.cannes[1] } },
    services: { bilan: { label: b.bilan[0], minutes: DURATIONS.bilan }, controle: { label: b.controle[0], minutes: DURATIONS.controle } },
    slots: b.slots
  };
  const choice = (name, value, title, sub, extra = '') => `<label class="k-choice"><input type="radio" name="${name}" value="${value}" required><span class="k-choice__box"><strong>${esc(title)}</strong><span>${esc(sub)}</span>${extra}</span></label>`;
  const body = `
<section class="k-page-hero">
 <div class="k-wrap"><h1 class="k-h1">${esc(b.title)}</h1><p class="k-lead">${esc(b.lead)}</p></div>
</section>
<section class="k-suite-page">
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
     <div class="k-miel" aria-hidden="true"><label for="f-url">URL</label><input id="f-url" name="companyUrl" type="text" tabindex="-1" autocomplete="off"></div>
     <label class="k-consent"><input type="checkbox" name="consent" required aria-describedby="err-consent"><span>${esc(b.consent)}</span></label>
     <p class="k-error" id="err-consent"></p>
    </fieldset>
    <div class="k-submit"><button class="k-btn k-btn--ink" type="submit">${esc(b.submit)}</button><p>${esc(b.help)}</p></div>
   </form>
   <div class="k-done" data-done tabindex="-1" aria-live="polite">
    <h2 class="k-h2" style="font-size:clamp(30px,3.6vw,46px)">${esc(b.doneTitle)}</h2>
    <p class="k-lead">${esc(b.doneBody)}</p>
    <pre data-preview data-secours></pre>
    <div class="k-done__actions" data-secours><a class="k-btn k-btn--ink" data-mailto href="mailto:${EMAIL}">${esc(b.doneOpen)}</a><button class="k-btn k-btn--ghost" type="button" data-copy>${esc(b.doneCopy)}</button><button class="k-btn k-btn--ghost" type="button" data-edit>${esc(b.doneEdit)}</button></div>
    <p class="k-small" data-secours>${esc(b.doneHelp)}</p>
   </div>
  </div>
  <aside class="k-summary" aria-label="${esc(b.summary)}">
   <h2>${esc(b.summary)}</h2>
   <div class="k-srow"><span>${esc(b.place)}</span><b data-s="place">${esc(b.toChoose)}</b></div>
   <div class="k-srow"><span>${esc(b.service)}</span><b data-s="service">${esc(b.toChoose)}</b></div>
   <div class="k-summary__total"><span>${esc(b.duration)}</span><b class="k-num" data-s="duration">—</b></div>
   <p>${esc(b.payNote)}</p>
   ${chezSoi(lang) ? `<p class="k-summary__chez"><strong>${esc(chezSoi(lang).reserver.titre)}</strong> ${esc(chezSoi(lang).reserver.texte)} <a class="k-link" href="${chezSoi(lang, 'site-book').href}">${esc(chezSoi(lang).reserver.lien)}</a></p>` : ''}
  </aside>
 </div>
</section>
<script type="application/json" id="k-i18n">${JSON.stringify(i18n).replace(/</g, '\\u003c')}</script>`;
  return page(lang, { page: 'book', title: t.meta.bookTitle, desc: t.meta.bookDesc, path: R.book, alt: altFor('book') }, body, ['refonte.js', 'booking.js']);
}

// ── Chez vous : le bilan gratuit à faire seul, en français seulement ──────────────────────────────
export function chezVous() {
  const lang = 'fr', R = ROUTES.fr, c = CHEZVOUS, e = c.essai, go = consultation('site-chez-vous');
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebApplication', name: 'Bilan KŌMØ, chez vous', alternateName: 'KOMO', url: `${ORIGIN}${CHEZ}`, applicationCategory: 'HealthApplication', operatingSystem: 'iOS, iPadOS, Android, Web', browserRequirements: 'Caméra, micro et capteur de mouvement', inLanguage: 'fr', isAccessibleForFree: true, description: c.desc, provider: { '@type': 'Organization', name: 'KŌMØ', url: `${ORIGIN}/`, email: EMAIL } },
    { '@type': 'FAQPage', mainEntity: c.faq.items.map(([q, x]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: x } })) }
  ] };
  const image = (f, alt, w, h) => `<img src="${A(`img/${f}.webp`)}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async">`;
  const body = `
${tete('aube', 0.74, 0.14, `<h1 class="k-h1" id="k-chez-h1">${esc(c.tete.h1)}</h1><p class="k-tete__sous">${esc(c.tete.lead)}</p><div class="k-hero__cta"><a class="k-btn k-btn--light" href="${go}">${esc(c.tete.cta)}</a><a class="k-link" href="#essai">${esc(c.tete.essai)}</a></div>`, 'k-chez-h1')}

<div class="k-feuille">
<section class="k-section k-essai" id="essai" aria-labelledby="k-essai-t">
 <div class="k-wrap k-essai__g">
  <div class="k-essai__t"><h2 class="k-h2" id="k-essai-t">${esc(e.titre)}</h2><p class="k-lead">${esc(e.lead)}</p></div>
  <button class="k-reflexe" type="button" data-reflexe data-etat="pret">
   <span class="k-sr">${esc(e.aria)}. </span>
   <span class="k-reflexe__ciel" aria-hidden="true"><i></i></span><span class="k-reflexe__eau" aria-hidden="true"></span>
   <span class="k-reflexe__val"><b class="k-num" data-val></b><small data-unite></small></span>
   <span class="k-reflexe__dit" data-dit aria-live="polite">${esc(e.pret)}</span>
   <span class="k-reflexe__points" data-points aria-hidden="true"><i></i><i></i><i></i></span>
  </button>
  <div class="k-essai__suite" data-reflexe-suite hidden><p class="k-body">${esc(e.suite)}</p><div class="k-hero__cta"><a class="k-btn" href="${consultation('site-reflexes')}">${esc(e.cta)}</a><button class="k-lien" type="button" data-reprendre>${esc(e.reprendre)}</button></div></div>
 </div>
 ${json('k-reflexe', { pret: e.pret, attendre: e.attendre, maintenant: e.maintenant, tot: e.tot, encore: e.encore, fini: e.fini })}
</section>

<section class="k-section k-sable" id="domaines" aria-labelledby="k-dom-t">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-dom-t">${esc(c.domaines.titre)}</h2><p class="k-lead">${esc(c.domaines.lead)}</p></div>
  <ul class="k-huit">${c.domaines.liste.map(([f, n, x, alt]) => `<li data-reveal>${image(`chez/${f}`, alt, 720, 860)}<h3 class="k-h3">${esc(n)}</h3><p>${esc(x)}</p></li>`).join('')}</ul>
 </div>
</section>

<section class="k-section" id="deroule" aria-labelledby="k-pas-t">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-pas-t">${esc(c.pas.titre)}</h2></div>
  <ol class="k-uses k-uses--tel">${c.pas.liste.map(([a, b, f, alt]) => `<li class="k-use"><div class="k-use__t"><h3 class="k-h3">${esc(a)}</h3><p class="k-body">${esc(b)}</p></div>${image(f, alt, 780, 1688)}</li>`).join('')}</ol>
  <p class="k-small">${esc(c.pas.note)}</p>
  <div class="k-duo"><div><h3 class="k-h3">${esc(c.avant.prevoir[0])}</h3><ul class="k-points">${c.avant.prevoir[1].map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h3 class="k-h3">${esc(c.avant.seul[0])}</h3><p class="k-body">${esc(c.avant.seul[1])}</p></div></div>
 </div>
</section>

<section class="k-section k-lagon" aria-labelledby="k-centre-t">
 <div class="k-wrap k-centre"><h2 class="k-h2" id="k-centre-t">${esc(c.centre.titre)}</h2><p class="k-lead">${esc(c.centre.texte)}</p><div class="k-hero__cta"><a class="k-btn k-btn--clair" href="${R.book}">${esc(c.centre.cta)}</a><a class="k-link" href="${R.home}#bilan">${esc(c.centre.lien)}</a></div></div>
</section>

<section class="k-section" id="questions" aria-labelledby="k-chez-faq">
 <div class="k-wrap k-qr"><h2 class="k-h2" id="k-chez-faq">${esc(c.faq.titre)}</h2><div class="k-faq">${c.faq.items.map(([q, x]) => `<details><summary>${esc(q)}<i aria-hidden="true"></i></summary><div class="k-faq__a"><p>${esc(x)}</p></div></details>`).join('')}</div></div>
</section>

<section class="k-section k-one-end" aria-labelledby="k-chez-fin">
 <div class="k-wrap"><h2 class="k-h2" id="k-chez-fin">${esc(c.fin.titre)}</h2><p class="k-lead">${esc(c.fin.lead)}</p><div class="k-hero__cta"><a class="k-btn k-btn--light" href="${go}">${esc(c.tete.cta)}</a></div></div>
</section>
</div>`;
  return page(lang, { page: 'chez', title: c.titre, desc: c.desc, path: CHEZ, alt: { fr: CHEZ, en: ROUTES.en.home, es: ROUTES.es.home }, seule: true, image: 'og-chez.jpg', ld, preload: PRE('aube') }, body, ['refonte.js', 'corps.js', 'accueil.js', 'chezvous.js']);
}

// ── Pages de texte : légales et professionnelles, contenu inchangé (voir texte.mjs) ───────────────
export function textPage(lang, { titre, desc, canonique, robots, corps }, path, alt) {
  return page(lang, { page: 'text', title: titre, desc, path, canonical: canonique || path, alt, robots }, `<div class="k-wrap k-text">${corps}</div>`);
}

export function allPages() {
  const out = {};
  for (const lang of LANGS) {
    const R = ROUTES[lang];
    out[`${lang}/index.html`] = home(lang, R.home);
    out[`${R.book.slice(1)}index.html`] = booking(lang);
    out[`${R.monaco.slice(1)}index.html`] = city(lang, 'monaco');
    out[`${R.cannes.slice(1)}index.html`] = city(lang, 'cannes');
    out[`${R.one.slice(1)}index.html`] = one(lang);
    out[`${R.performance.slice(1)}index.html`] = performance(lang);
  }
  out[`${CHEZ.slice(1)}index.html`] = chezVous();
  out['index.html'] = home('fr', '/');
  return out;
}
