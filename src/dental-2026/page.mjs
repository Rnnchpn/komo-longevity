// KŌMØ Dental — gabarit de la page commerciale /dental (EN /dental/, FR /fr/dental/, ES /es/dental/).
// Ouverture en 3D temps réel, jouée automatiquement en boucle (dental-scene.js) : gros plan macro sur l'émail → arcade entière
// → la ligne des bords libres devient la courbe des dents naturelles au fil de la vie (repère 8020) → un ECG
// → « Long live your teeth with KŌMØ. ». Les courbes « vie » et « ECG » sont calculées ici, de façon
// déterministe ; la ligne du sourire est projetée depuis le modèle 3D dans le navigateur.
// Le reste de la page vend une inscription sur liste d'attente : aucun tarif, aucune promesse de diagnostic.
import { readFileSync } from 'node:fs';
import { T, LANGS, ROUTES, HOME, LOCALE, ORIGIN, EMAIL, TAGLINE, REFS } from './content.mjs';
import { CASE, LEVELS, nameOf } from './box-layout.mjs';

// Typographie française : espace insécable fine avant ; : ! ? » et après « (pas de « : » orphelin en début de ligne).
const frTypo = (o) => {
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (typeof v === 'string') o[k] = v.replace(/ ([;:!?»])/g, '\u202F$1').replace(/« /g, '«\u202F');
    else if (v && typeof v === 'object') frTypo(v);
  }
  return o;
};
frTypo(T.fr);

export const ASSET_VERSION = '20261209a';
export const THREE_VERSION = '0.180.0'; // = package.json ; vérifié au build
const CSS = readFileSync(new URL('./dental.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};])\s*/g, '$1').replace(/;}/g, '}').trim();
const A = (p) => `/assets/dental/${p}?v=${ASSET_VERSION}`;
// Fichiers servis en cache immuable : la 3D et ses modules vivent dans des dossiers versionnés.
export const VENDOR = `/assets/dental/vendor/three-${THREE_VERSION}`;
export const JS_DIR = `/assets/dental/js/${ASSET_VERSION}`;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = (v) => Math.round(v * 10) / 10;

// ── Courbes (repère 1600 × 900) ──────────────────────────────────────────────────────────────────
const NPTS = 420;
const LIFE = { x0: 240, x1: 1360, y0: 720, y1: 330 }; // y0 : 0 dent ; y1 : 32 dents
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const teethAt = (age, lossK, pow) => 20 * ss(0.5, 3, age) + 4 * ss(6, 7.5, age) + 4 * ss(11, 13, age) + 4 * ss(17, 21, age) - (age > 35 ? lossK * ((age - 35) / 65) ** pow : 0);
const lx = (age) => LIFE.x0 + (LIFE.x1 - LIFE.x0) * age / 100;
const ly = (n) => LIFE.y0 - (LIFE.y0 - LIFE.y1) * n / 32;
const lifeCurve = (lossK, pow) => Array.from({ length: NPTS }, (_, i) => { const age = 100 * i / (NPTS - 1); return [lx(age), ly(teethAt(age, lossK, pow))]; });
const ECG = { x0: 200, x1: 1400, base: 575, period: 300 };
const beat = (t, k = 1) => { const g = (c, wd, a) => a * Math.exp(-(((t - c) / wd) ** 2)); return k * (g(0.16, 0.035, 16) + g(0.295, 0.009, -14) + g(0.32, 0.011, 205) + g(0.345, 0.012, -44) + g(0.56, 0.055, 38)); };
function ecgCurve() {
  return Array.from({ length: NPTS }, (_, i) => {
    const x = ECG.x0 + (ECG.x1 - ECG.x0) * i / (NPTS - 1);
    return [x, ECG.base - beat((((x - ECG.x0) / ECG.period) + 0.62) % 1)];
  });
}
const toD = (pts) => 'M' + pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join('L');

function lifeAxes(s) {
  let g = '';
  for (const a of [0, 20, 40, 60, 80, 100]) g += `<line class="dx-grid" x1="${lx(a)}" y1="${LIFE.y1 - 20}" x2="${lx(a)}" y2="${LIFE.y0}"/><text class="dx-tick is-x" x="${lx(a)}" y="${LIFE.y0 + 30}" text-anchor="middle">${a}</text>`;
  for (const n of [0, 8, 16, 20, 24, 32]) g += `<text class="dx-tick${[8, 16, 24].includes(n) ? ' is-minor' : n === 0 ? ' is-zero' : ''}" x="${LIFE.x0 - 18}" y="${f1(ly(n) + 6)}" text-anchor="end">${n}</text>`;
  g += `<line class="dx-axis" x1="${LIFE.x0}" y1="${LIFE.y0}" x2="${LIFE.x1}" y2="${LIFE.y0}"/>`;
  g += `<line class="dx-ref" x1="${LIFE.x0}" y1="${f1(ly(20))}" x2="${LIFE.x1}" y2="${f1(ly(20))}"/>`;
  g += `<text class="dx-lab is-age" x="${LIFE.x1}" y="${LIFE.y0 + 62}" text-anchor="end">${esc(s.axisAge)}</text><text class="dx-lab is-teeth" x="${LIFE.x0 - 18}" y="${LIFE.y1 - 40}">${esc(s.axisTeeth)}</text>`;
  g += `<text class="dx-note" x="${f1(lx(4.5))}" y="${f1(ly(20) + 34)}">${esc(s.milk)}</text><text class="dx-note" x="${f1(lx(22))}" y="${f1(ly(32) - 18)}">${esc(s.permanent)}</text>`;
  const mx = lx(80), my = ly(20);
  g += `<g class="dx-8020"><circle cx="${f1(mx)}" cy="${f1(my)}" r="9"/><circle class="ring" cx="${f1(mx)}" cy="${f1(my)}" r="20"/><text x="${f1(mx + 30)}" y="${f1(my - 16)}"><tspan>${esc(s.mark8020.split(' · ')[0])}</tspan><tspan class="is-long"> · ${esc(s.mark8020.split(' · ')[1] || '')}</tspan></text></g>`;
  const b = lifeCurve(28, 1.3), endA = ly(teethAt(100, 8, 1.6)), endB = b[b.length - 1][1];
  g += `<path class="dx-curve-b" d="${toD(b.slice(Math.floor(NPTS * 0.33)))}"/>`;
  g += `<text class="dx-end is-a" x="${LIFE.x1 + 14}" y="${f1(endA - 8)}">${esc(s.curveA)}</text><text class="dx-end" x="${LIFE.x1 + 14}" y="${f1(endB + 5)}">${esc(s.curveB)}</text>`;
  g += `<text class="dx-illus" x="${LIFE.x1}" y="${LIFE.y1 - 40}" text-anchor="end">${esc(s.illus)}</text>`;
  return g;
}

// ── Valise (vue de dessus, implantation provisoire, depuis box-layout.mjs) ─────────────────────
// Coupe un nom sur deux lignes quand il dépasse la case (largeur moyenne d'un caractère estimée).
const wrapName = (nm, room, cw) => {
  if (nm.length * cw <= room || !nm.includes(' ')) return [nm];
  const words = nm.split(' '); let a = words.shift();
  while (words.length && (a.length + 1 + words[0].length) * cw <= room) a += ' ' + words.shift();
  return [a, words.join(' ')];
};
function boxSvg(lang, b) {
  const { w, d } = CASE.interior, gap = 70, pad = 30, W = w * 2 + gap + pad * 2, H = d + pad * 2 + 46;
  const level = (items, ox, title) => `<g transform="translate(${ox},${pad + 40})"><text class="bx-title" x="0" y="-16">${esc(title)}</text><rect class="bx-shell" x="0" y="0" width="${w}" height="${d}" rx="14"/>${items.map((c) => {
    const nm = nameOf(c.key, lang);
    const small = c.w < 120 || c.h < 66;
    return `<g class="bx-c is-${c.kind}"><rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="8"/><text class="bx-code" x="${c.x + 10}" y="${c.y + 20}">${esc(c.code)}</text><text class="bx-name${small ? ' is-s' : ''}" x="${c.x + 10}" y="${c.y + (small ? 36 : 40)}">${wrapName(nm, c.w - 16, small ? 6.4 : 7.8).map((l, i) => `<tspan x="${c.x + 10}" dy="${i ? (small ? 14 : 17) : 0}">${esc(l)}</tspan>`).join('')}</text></g>`;
  }).join('')}</g>`;
  return `<svg class="dx-box__svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.fig)}">${level(LEVELS.upper, pad, b.upper)}${level(LEVELS.lower, pad + w + gap, b.lower)}<text class="bx-dim" x="${pad}" y="${H - 6}">${w} × ${d} mm · ${esc(CASE.ref.split(' (')[0])}</text></svg>`;
}

// ── Pictogrammes des mesures (trait 1,5, 48 × 48) ───────────────────────────────────────────────
const ICONS = {
  drop: '<path d="M24 7c6 8.5 11 15 11 21.5A11 11 0 0 1 13 28.5C13 22 18 15.5 24 7Z"/><path d="M19 30a5 5 0 0 0 5 5"/>',
  press: '<path d="M8 30c5-9 11-13 16-13s11 4 16 13"/><ellipse cx="24" cy="33" rx="9" ry="4"/><path d="M24 7v7M20 11l4 4 4-4"/>',
  mix: '<circle cx="24" cy="24" r="14"/><path d="M24 10c-6 5-6 9 0 14s6 9 0 14"/>',
  wave: '<path d="M5 24h5l3-8 4 16 4-22 4 28 4-20 4 12 3-6h7"/>',
  mist: '<path d="M10 30c4 0 4-4 8-4s4 4 8 4 4-4 8-4 4 4 6 4"/><path d="M10 37c4 0 4-4 8-4s4 4 8 4 4-4 8-4 4 4 6 4"/><circle cx="18" cy="15" r="2"/><circle cx="28" cy="11" r="1.6"/><circle cx="32" cy="19" r="1.4"/>',
  lens: '<rect x="7" y="14" width="34" height="24" rx="5"/><circle cx="24" cy="26" r="7"/><path d="M17 14l3-4h8l3 4"/>',
  bite: '<path d="M9 18c4-5 8-5 10 0 2-5 8-5 10 0 2-5 6-5 10 0"/><path d="M9 30c4 5 8 5 10 0 2 5 8 5 10 0 2 5 6 5 10 0"/><path d="M24 21v6M21 24h6"/>'
};
const icon = (k) => `<svg class="dx-ico" viewBox="0 0 48 48" aria-hidden="true">${ICONS[k] || ''}</svg>`;

// ── Illustrations animées des tests (schémas, sans valeurs) ─────────────────────────────────────
// Animations CSS (dental.css, « .il-* ») ; figées en mode mouvement réduit.
const ddkBars = Array.from({ length: 25 }, (_, i) => { const x = 47 + i * 12.6, h = 22 + 74 * Math.abs(Math.sin(i * 1.7)) * (0.55 + 0.45 * Math.sin(i * 0.6 + 1)); return `<rect class="il-bar" x="${f1(x)}" y="${f1(176 - h / 2)}" width="5.5" height="${f1(h)}" rx="2.75" style="--d:${(i * 0.07).toFixed(2)}s"/>`; }).join('');
const ILLUS = {
  saliva: `<defs><clipPath id="il-tube"><path d="M125 46v132a35 35 0 0 0 70 0V46z"/></clipPath></defs>
    <circle class="il-drop" cx="160" cy="12" r="6"/>
    <g clip-path="url(#il-tube)"><rect class="il-liquid" x="118" y="92" width="84" height="130"/></g>
    <path class="il-l" d="M124 46v132a36 36 0 0 0 72 0V46"/><path class="il-l" d="M110 46h100"/>
    <rect class="il-l il-dim" x="76" y="222" width="168" height="12" rx="5"/><path class="il-l il-dim" d="M100 234v12M220 234v12"/>
    <circle class="il-l il-dim" cx="306" cy="118" r="46"/><circle class="il-timer" cx="306" cy="118" r="46" pathLength="1"/><path class="il-l" d="M306 118V88M306 118l18 10"/>`,
  tongue: `<path class="il-l" d="M34 150C64 80 114 64 168 64s104 16 134 86"/><path class="il-l il-dim" d="M34 150h-12M302 150h12"/>
    <g class="il-push"><ellipse class="il-bulb" cx="168" cy="120" rx="36" ry="15"/><path class="il-tongue" d="M52 246c8-70 56-110 116-110s108 40 116 110z"/></g>
    <path class="il-l il-dim" d="M302 214a44 44 0 0 1 88 0"/><path class="il-gauge" d="M302 214a44 44 0 0 1 88 0" pathLength="1"/><path class="il-needle" d="M346 214h-30"/><circle class="il-hub" cx="346" cy="214" r="3.5"/>`,
  ddk: `<text class="il-syl" x="110" y="74" style="--d:0s">pa</text><text class="il-syl" x="200" y="74" style="--d:.8s">ta</text><text class="il-syl" x="290" y="74" style="--d:1.6s">ka</text>
    <path class="il-l il-dim" d="M36 176h328"/>${ddkBars}`,
  chew: `<defs><clipPath id="il-gum-a"><circle cx="106" cy="130" r="72"/></clipPath><clipPath id="il-gum-b"><circle cx="294" cy="130" r="72"/></clipPath><filter id="il-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4.5"/></filter></defs>
    <g class="il-gum-a" clip-path="url(#il-gum-a)"><rect class="il-c1" x="30" y="54" width="76" height="152"/><rect class="il-c2" x="106" y="54" width="78" height="152"/></g>
    <circle class="il-l" cx="106" cy="130" r="72"/>
    <path class="il-l il-arrow" d="M188 130h24m-8-8 8 8-8 8"/>
    <g clip-path="url(#il-gum-b)"><g class="il-swirl" filter="url(#il-blur)"><rect class="il-c2" x="214" y="50" width="160" height="160"/><path class="il-c1" d="M222 64c46 22 22 58 68 70s46 46 80 34v46H222z"/><path class="il-c1" d="M252 50c12 34 58 22 70 50s-12 34 22 50l32-10V50z"/><circle class="il-c2" cx="272" cy="156" r="18"/><circle class="il-c1" cx="314" cy="104" r="11"/></g></g>
    <circle class="il-l" cx="294" cy="130" r="72"/>`,
  dry: `<path class="il-l il-dropl" d="M200 18c32 44 58 78 58 110a58 58 0 0 1-116 0c0-32 26-66 58-110z"/><path class="il-l il-dim" d="M172 132a28 28 0 0 0 28 28"/>
    <path class="il-l il-dim" d="M112 228h176"/>${[112, 156, 200, 244, 288].map((x) => `<circle class="il-l il-dim il-dot" cx="${x}" cy="228" r="9"/>`).join('')}<circle class="il-pick" cx="112" cy="228" r="9"/>`
};
const illus = (k, label) => `<svg class="il il--${k}" viewBox="0 0 400 260" role="img" aria-label="${esc(label)}">${ILLUS[k] || ''}</svg>`;

// ── Maquette du Dental Passport (illustrative : barres sans valeurs, aucun score) ───────────────
function passportMock(m) {
  const marks = [0.62, 0.48, 0.71, 0.55];
  const rows = m.rows.map(([name, unit], i) => `<li><div class="pp-row__h"><span>${esc(name)}</span><span class="pp-unit">${esc(unit)}</span></div><div class="pp-scale"><i class="pp-ref" style="left:${30 + i * 4}%;width:${34 - i * 3}%"></i><b style="left:${marks[i] * 100}%"></b></div></li>`).join('');
  const pts = [[30, 62], [160, 50], [290, 42]];
  const spark = `<svg class="pp-spark" viewBox="0 0 320 90" aria-hidden="true"><path class="pp-spark__base" d="M0 78H320"/><path class="pp-spark__line" d="M${pts.map((p) => p.join(' ')).join('L')}"/>${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4.5"/><text x="${x}" y="90" text-anchor="middle">${esc(m.years[i])}</text>`).join('')}</svg>`;
  return `<div class="pp" aria-hidden="true">
 <div class="pp-head"><div><p class="pp-title">${esc(m.title)}</p><p class="pp-sub">${esc(m.sub)}</p></div><span class="pp-logo">KŌMØ</span></div>
 <ol class="pp-tabs">${m.sections.map((s, i) => `<li${i === 2 ? ' class="is-on"' : ''}>${String(i + 1).padStart(2, '0')} ${esc(s)}</li>`).join('')}</ol>
 <ul class="pp-rows">${rows}</ul>
 <div class="pp-trend"><p>${esc(m.trend)}</p>${spark}</div>
</div>`;
}

const ALT = Object.fromEntries(LANGS.map((l) => [l, ROUTES[l]]));
function head(lang) {
  const t = T[lang], path = ROUTES[lang];
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', name: t.meta.title, description: t.meta.desc, url: `${ORIGIN}${path}`, inLanguage: lang, isPartOf: { '@type': 'WebSite', name: 'KŌMØ Longevity', url: `${ORIGIN}/` } },
      { '@type': 'FAQPage', mainEntity: t.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ]
  };
  const importmap = { imports: { three: `${VENDOR}/three.module.min.js`, 'three/addons/': `${VENDOR}/addons/` } };
  return `<!doctype html>
<html lang="${lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(t.meta.title)}</title>
<meta name="description" content="${esc(t.meta.desc)}">
<link rel="canonical" href="${ORIGIN}${path}">
${LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${ORIGIN}${ROUTES[l]}">`).join('')}<link rel="alternate" hreflang="x-default" href="${ORIGIN}${ROUTES.en}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:site_name" content="KŌMØ Longevity">
<meta property="og:locale" content="${LOCALE[lang]}">
<meta property="og:title" content="${esc(t.meta.title)}">
<meta property="og:description" content="${esc(t.meta.desc)}">
<meta property="og:url" content="${ORIGIN}${path}">
<meta property="og:image" content="${ORIGIN}/assets/dental/og-komo-dental.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${ORIGIN}/assets/dental/og-komo-dental.png">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/dental/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/dental/fonts/cormorant-garamond-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${A('img/hero-macro.jpg')}" as="image" media="(min-aspect-ratio: 4/5)">
<link rel="preload" href="${A('img/hero-macro-p.jpg')}" as="image" media="(max-aspect-ratio: 4/5)">
<style>${CSS}</style>
<script>document.documentElement.classList.replace('no-js','js')</script>
<script type="importmap">${JSON.stringify(importmap)}</script>
<link rel="modulepreload" href="${VENDOR}/three.module.min.js">
<link rel="modulepreload" href="${VENDOR}/three.core.min.js">
<link rel="modulepreload" href="${JS_DIR}/teeth3d.js">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<meta name="komo-dental" content="${ASSET_VERSION}">
</head>`;
}
const NAV = ['offer', 'measures', 'process', 'passport', 'faq'];
function header(lang) {
  const t = T[lang];
  const langs = LANGS.map((l) => `<a href="${ALT[l]}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('');
  return `<a class="dx-skip" href="#contenu">${esc(t.skip)}</a>
<header class="dx-header" data-header>
 <a class="dx-logo" href="${ROUTES[lang]}">KŌMØ <span>Dental</span></a>
 <nav class="dx-nav" aria-label="${esc(t.menu)}">${NAV.map((id) => `<a href="#${id}">${esc(t.nav[id])}</a>`).join('')}</nav>
 <div class="dx-tools"><div class="dx-lang" aria-label="Language / Langue / Idioma">${langs}</div><a class="dx-btn dx-btn--sm" href="#waitlist">${esc(t.ctaShort)}<i class="dx-dot" aria-hidden="true"></i></a></div>
</header>`;
}
function footer(lang) {
  const t = T[lang], f = t.footer, L = lang;
  return `<footer class="dx-footer">
 <div class="dx-wrap dx-footer__in">
  <div><a class="dx-logo" href="${ROUTES[lang]}">KŌMØ <span>Dental</span></a><p>${esc(f.tagline)}</p></div>
  <ul><li><a href="${HOME[lang]}">${esc(f.motion)}</a></li><li><a href="${f.partnersMail}">${esc(f.partners)}</a></li><li><a href="mailto:${EMAIL}">${EMAIL}</a></li></ul>
  <ul><li><a href="/${L}/legal/">${esc(f.legal)}</a></li><li><a href="/${L}/privacy/">${esc(f.privacy)}</a></li><li><a href="/${L}/cookies/">${esc(f.cookies)}</a></li><li><a href="/${L}/terms/">${esc(f.terms)}</a></li><li><a href="/${L}/medical-information/">${esc(f.medical)}</a></li></ul>
 </div>
 <div class="dx-wrap dx-footer__bottom"><p>${esc(f.disclaimer)}</p><p class="dx-mono">© 2026 KŌMØ</p></div>
</footer>`;
}
const eyebrow = (n, label) => `<p class="dx-eyebrow"><span>${String(n).padStart(2, '0')}</span>${esc(label)}</p>`;
const refIndex = (id) => REFS.findIndex((r) => r.id === id) + 1;

// Repli quand l'envoi direct n'est pas disponible : un e-mail prérempli que la personne envoie elle-même
// (comme les formulaires de contact et de réservation du site). {firstName}, {email}… sont remplacés côté client.
const mailLines = (lang, f) => {
  const sep = lang === 'fr' ? '\u00a0: ' : ': ';
  return [f.mailIntro, '', f.first + sep + '{firstName}', f.email + sep + '{email}', f.zip.replace(/\s*\(.*\)$/, '') + sep + '{postcode}', f.where + ' {where}', '', f.consent];
};
function waitlistForm(lang, w) {
  const f = w.form;
  return `<form class="dx-form" data-waitlist data-lang="${lang}" novalidate>
 <div class="dx-hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
 <div class="dx-field"><label for="wl-first">${esc(f.first)}</label><input id="wl-first" name="firstName" autocomplete="given-name" required maxlength="100"><small data-err-for="firstName"></small></div>
 <div class="dx-field"><label for="wl-email">${esc(f.email)}</label><input id="wl-email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="180"><small data-err-for="email"></small></div>
 <div class="dx-field"><label for="wl-zip">${esc(f.zip)}</label><input id="wl-zip" name="postcode" autocomplete="postal-code" maxlength="12"></div>
 <fieldset class="dx-field dx-choice"><legend>${esc(f.where)}</legend>${f.whereOpts.map(([v, l], i) => `<label><input type="radio" name="where" value="${v}"${i === 2 ? ' checked' : ''}><span>${esc(l)}</span></label>`).join('')}</fieldset>
 <label class="dx-consent"><input type="checkbox" name="consent" required><span>${esc(f.consent)} <a href="/${lang}/privacy/">${esc(f.privacy)}</a></span></label><small class="dx-consent-err" data-err-for="consent"></small>
 <button class="dx-btn dx-btn--light dx-btn--lg" type="submit" data-label="${esc(f.submit)}" data-sending="${esc(f.sending)}">${esc(f.submit)}</button>
 <p class="dx-form__status" data-status aria-live="polite"></p>
 <script type="application/json" data-msg>${JSON.stringify({ required: f.required, invalidEmail: f.invalidEmail, consentReq: f.consentReq, err: f.err, ok: f.ok, okLead: f.okLead, mail: w.mail, email: EMAIL, mailTitle: f.mailTitle, mailLead: f.mailLead, mailCta: f.mailCta, mailLines: mailLines(lang, f), where: Object.fromEntries(f.whereOpts) }).replace(/</g, '\\u003c')}</script>
</form>`;
}

export function dentalPage(lang) {
  const t = T[lang], s = t.seq;
  const life = lifeCurve(8, 1.6), ecg = ecgCurve();
  const lines = { life: life.map(([x, y]) => [f1(x), f1(y)]), ecg: ecg.map(([x, y]) => [f1(x), f1(y)]) };
  const body = `
<section class="dx-seq" data-seq aria-labelledby="dx-title">
 <div class="dx-seq__pin">
  <div class="dx-stage" data-stage>
   <picture class="dx-poster" data-poster><source media="(max-aspect-ratio: 4/5)" srcset="${A('img/hero-macro-p.jpg')}"><img src="${A('img/hero-macro.jpg')}" alt="" width="1920" height="1080" fetchpriority="high"></picture>
   <canvas class="dx-canvas" data-canvas aria-hidden="true"></canvas>
   <div class="dx-vignette" aria-hidden="true"></div>
  </div>
  <svg class="dx-overlay" data-svg viewBox="120 240 1400 580" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(s.alt)}">
   <g class="dx-life" data-axes>${lifeAxes(s)}</g>
   <path class="dx-line" data-line d="${toD(lines.ecg)}"/>
   <path class="dx-run" pathLength="1" d="${toD(lines.ecg)}"/>
  </svg>
  <div class="dx-seq__ui">
   <div class="dx-hero" data-intro>
    <p class="dx-eyebrow is-hero"><i class="dx-dot" aria-hidden="true"></i>${esc(s.eyebrow)}</p>
    <h1 class="dx-h1" id="dx-title">${esc(s.title)}</h1>
    <p class="dx-hero__lead">${esc(s.lead)}</p>
    <div class="dx-hero__cta"><a class="dx-btn dx-btn--light dx-btn--lg" href="#waitlist">${esc(s.ctaPrimary)}</a><a class="dx-btn dx-btn--ghost dx-btn--lg" href="#offer">${esc(s.ctaSecondary)}</a></div>
   </div>
   ${s.chapters.map(([h, p], i) => `<div class="dx-chapter" data-ch="${i}" aria-hidden="true"><p class="dx-chapter__n">${String(i + 1).padStart(2, '0')} / ${String(s.chapters.length).padStart(2, '0')}</p><p class="dx-chapter__h">${esc(h)}</p><p class="dx-chapter__p">${esc(p)}</p></div>`).join('')}
   <div class="dx-seq__tag" data-tag><p class="dx-tagline">${esc(TAGLINE)}</p><p class="dx-tagsub">${esc(s.tagSub)}</p><a class="dx-btn dx-btn--light" href="#waitlist">${esc(s.ctaPrimary)}</a></div>
   <button class="dx-seq__ctl" type="button" data-play aria-pressed="false" aria-label="${esc(s.play.pauseLabel)}" data-label-pause="${esc(s.play.pauseLabel)}" data-label-play="${esc(s.play.playLabel)}" data-text-pause="${esc(s.play.pause)}" data-text-play="${esc(s.play.play)}"><i aria-hidden="true"></i><span data-play-text>${esc(s.play.pause)}</span></button>
   <div class="dx-seq__bar" aria-hidden="true"><i data-bar></i></div>
  </div>
  <div class="dx-cover" data-cover aria-hidden="true"></div>
 </div>
 <script type="application/json" data-lines>${JSON.stringify(lines)}</script>
</section>

<main id="contenu">
<section class="dx-section dx-offer" id="offer" aria-labelledby="dx-offer-title">
 <div class="dx-wrap">
  ${eyebrow(1, t.offer.eyebrow)}
  <h2 class="dx-h2 dx-h2--xl" id="dx-offer-title" data-reveal>${esc(t.offer.title)}</h2>
  <p class="dx-lead" data-reveal>${esc(t.offer.lead)}</p>
  <ol class="dx-pillars">${t.offer.pillars.map(([h, p], i) => `<li data-reveal><span>${String(i + 1).padStart(2, '0')}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
  <dl class="dx-facts">${t.offer.facts.map(([n, l]) => `<div data-reveal><dt>${esc(n)}</dt><dd>${esc(l)}</dd></div>`).join('')}</dl>
  <p class="dx-small">${esc(t.offer.note)}</p>
 </div>
</section>

<section class="dx-section dx-why" id="why" aria-labelledby="dx-why-title">
 <div class="dx-wrap">
  ${eyebrow(2, t.why.eyebrow)}
  <div class="dx-head"><h2 class="dx-h2" id="dx-why-title" data-reveal>${esc(t.why.title)}</h2><p class="dx-lead" data-reveal>${esc(t.why.lead)}</p></div>
  <table class="dx-compare" data-reveal>
   <thead><tr><td></td><th scope="col">${esc(t.why.cols[0])}</th><th scope="col" class="is-us"><span class="dx-compare__brand">KŌMØ</span>${esc(t.why.cols[1])}</th></tr></thead>
   <tbody>${t.why.rows.map(([h, a, b]) => `<tr><th scope="row">${esc(h)}</th><td data-label="${esc(t.why.cols[0])}">${esc(a)}</td><td class="is-us" data-label="${esc(t.why.cols[1])}">${esc(b)}</td></tr>`).join('')}</tbody>
  </table>
  <p class="dx-small">${esc(t.why.foot)}</p>
 </div>
</section>

<section class="dx-section dx-measures" id="measures" aria-labelledby="dx-measures-title">
 <div class="dx-wrap">
  ${eyebrow(3, t.measures.eyebrow)}
  <div class="dx-head"><h2 class="dx-h2" id="dx-measures-title" data-reveal>${esc(t.measures.title)}</h2><p class="dx-lead" data-reveal>${esc(t.measures.lead)}</p></div>
  <div class="dx-mx" data-mx data-reveal>
   <div class="dx-mx__tabs" role="tablist" aria-orientation="vertical" aria-label="${esc(t.measures.eyebrow)}">${t.measures.items.map((m, i) => `<button type="button" role="tab" id="mx-tab-${m.key}" aria-controls="mx-${m.key}" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? '-1' : '0'}"${i ? '' : ' class="is-active"'}><span class="dx-mx__n">${String(i + 1).padStart(2, '0')}</span><span class="dx-mx__name">${esc(m.name)}</span><span class="dx-mx__u">${esc(m.unit)}</span></button>`).join('')}</div>
   <div class="dx-mx__panels">${t.measures.items.map((m, i) => `<article class="dx-mx__panel${i ? '' : ' is-active'}" role="tabpanel" id="mx-${m.key}" aria-labelledby="mx-tab-${m.key}">
    <div class="dx-mx__ill">${illus(m.key, m.name)}</div>
    <div class="dx-mx__body">
     <div class="dx-mx__title"><h3><span class="dx-mx__n">${String(i + 1).padStart(2, '0')}</span>${esc(m.name)}</h3><p class="dx-mx__chips"><span>${esc(m.unit)}</span><span>${esc(m.time)}</span>${m.status ? `<span class="is-status">${esc(m.status)}</span>` : ''}</p></div>
     <dl class="dx-mx__facts"><div><dt>${esc(t.measures.labels.do)}</dt><dd>${esc(m.do)}</dd></div><div><dt>${esc(t.measures.labels.measure)}</dt><dd>${esc(m.measure)}</dd></div><div class="is-wide"><dt>${esc(t.measures.labels.method)}</dt><dd>${esc(m.method)}</dd></div></dl>
    </div>
   </article>`).join('')}</div>
  </div>
  <ul class="dx-extras">${t.measures.extras.map(([h, p], i) => `<li data-reveal>${icon(i ? 'bite' : 'lens')}<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></li>`).join('')}</ul>
  <p class="dx-small">${esc(t.measures.foot)}</p>
 </div>
</section>

<section class="dx-section" id="process" aria-labelledby="dx-process-title">
 <div class="dx-wrap">
  ${eyebrow(4, t.process.eyebrow)}
  <h2 class="dx-h2 dx-h2--xl" id="dx-process-title" data-reveal>${esc(t.process.title)}</h2>
  <ol class="dx-steps">${t.process.steps.map(([h, p], i) => `<li data-reveal><span class="dx-steps__n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
  <div class="dx-tl" data-reveal>
   <div class="dx-tl__head"><h3>${esc(t.process.timeline.title)}</h3><span>${esc(t.process.timeline.total)}</span></div>
   <p class="dx-tl__before"><strong>${esc(t.process.timeline.before[0])}</strong>${esc(t.process.timeline.before[1])}</p>
   <ol class="dx-tl__bar">${t.process.timeline.segs.map(([l, m], i, a) => `<li class="${i === 0 || i === a.length - 1 ? 'is-admin' : 'is-test'}" style="--m:${m};--i:${i}"><span class="dx-tl__min">${m} min</span><span class="dx-tl__lab">${esc(l)}</span></li>`).join('')}</ol>
   <p class="dx-small">${esc(t.process.timeline.note)}</p>
  </div>
  <figure class="dx-box" data-reveal>
   <figcaption class="dx-box__head"><h3>${esc(t.process.box.title)}</h3><p>${esc(t.process.box.lead)}</p></figcaption>
   <div class="dx-box__scroll" tabindex="0" role="group" aria-label="${esc(t.process.box.fig)}">${boxSvg(lang, t.process.box)}</div>
   <p class="dx-small">${esc(t.process.box.note)}</p>
  </figure>
 </div>
</section>

<section class="dx-section dx-passport" id="passport" aria-labelledby="dx-passport-title">
 <div class="dx-wrap dx-split">
  <div>
   ${eyebrow(5, t.passport.eyebrow)}
   <h2 class="dx-h2" id="dx-passport-title" data-reveal>${esc(t.passport.title)}</h2>
   <p class="dx-lead" data-reveal>${esc(t.passport.lead)}</p>
   <ul class="dx-checks">${t.passport.points.map((p) => `<li data-reveal>${esc(p)}</li>`).join('')}</ul>
  </div>
  <figure class="dx-pp-fig" data-reveal>${passportMock(t.passport.mock)}<figcaption>${esc(t.passport.mock.caption)}</figcaption></figure>
 </div>
</section>

<section class="dx-section dx-who" id="who" aria-labelledby="dx-who-title">
 <div class="dx-wrap">
  ${eyebrow(6, t.who.eyebrow)}
  <h2 class="dx-h2" id="dx-who-title" data-reveal>${esc(t.who.title)}</h2>
  <ul class="dx-who__list">${t.who.items.map(([h, p]) => `<li data-reveal><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ul>
  <p class="dx-who__limit" data-reveal>${esc(t.who.limit)}</p>
 </div>
</section>

<section class="dx-section dx-promise" aria-labelledby="dx-promise-title">
 <div class="dx-wrap">
  ${eyebrow(7, t.promise.eyebrow)}
  <h2 class="dx-h2" id="dx-promise-title" data-reveal>${esc(t.promise.title)}</h2>
  <ol class="dx-promise__list">${t.promise.items.map(([h, p], i) => `<li data-reveal><span>${['I', 'II', 'III'][i]}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
 </div>
</section>

<section class="dx-section dx-science" id="science" aria-labelledby="dx-science-title">
 <div class="dx-wrap">
  ${eyebrow(8, t.science.eyebrow)}
  <div class="dx-head"><h2 class="dx-h2" id="dx-science-title" data-reveal>${esc(t.science.title)}</h2><p class="dx-lead" data-reveal>${esc(t.science.lead)}</p></div>
  <div class="dx-ev">${t.science.items.map((it) => `<article class="dx-ev__card" data-reveal><p class="dx-ev__fig">${esc(it.fig)}${it.unit ? `<small>${esc(it.unit)}</small>` : ''}</p><p class="dx-ev__text">${esc(it.text)}</p><a class="dx-ev__ref" href="#ref-${refIndex(it.ref)}">[${refIndex(it.ref)}]</a></article>`).join('')}</div>
  <p class="dx-note">${esc(t.science.note)}</p>
  <div class="dx-refs"><h3>${esc(t.science.refsTitle)}</h3><ol>${REFS.map((r, i) => `<li id="ref-${i + 1}"><span>${i + 1}</span><span><strong>${esc(r.who)}</strong> ${esc(r.what)} ${esc(r.src)} <a href="${r.url}" rel="noopener" target="_blank">${esc(r.url.replace(/^https?:\/\//, ''))}</a></span></li>`).join('')}</ol></div>
 </div>
</section>

<section class="dx-section dx-waitlist" id="waitlist" aria-labelledby="dx-waitlist-title">
 <div class="dx-wrap dx-split">
  <div>
   ${eyebrow(9, t.waitlist.eyebrow)}
   <h2 class="dx-h2 dx-h2--xl" id="dx-waitlist-title" data-reveal>${esc(t.waitlist.title)}</h2>
   <p class="dx-lead" data-reveal>${esc(t.waitlist.lead)}</p>
   <ul class="dx-checks">${t.waitlist.perks.map((p) => `<li data-reveal>${esc(p)}</li>`).join('')}</ul>
  </div>
  <div class="dx-form-card" data-reveal>${waitlistForm(lang, t.waitlist)}</div>
 </div>
</section>

<section class="dx-section" id="faq" aria-labelledby="dx-faq-title">
 <div class="dx-wrap dx-split dx-split--faq">
  <div>${eyebrow(10, t.faq.eyebrow)}<h2 class="dx-h2" id="dx-faq-title">${esc(t.faq.title)}</h2></div>
  <div class="dx-faq">${t.faq.items.map(([q, a]) => `<details><summary>${esc(q)}<i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('')}</div>
 </div>
</section>

<section class="dx-final" aria-labelledby="dx-final-title">
 <div class="dx-wrap"><h2 class="dx-final__title" id="dx-final-title">${esc(TAGLINE)}</h2></div>
 <svg class="dx-final__ecg" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><path d="${finalEcg()}"/><path class="run" pathLength="1" d="${finalEcg()}"/></svg>
 <div class="dx-wrap">
  <p class="dx-lead">${esc(t.final.lead)}</p>
  <a class="dx-btn dx-btn--light dx-btn--lg" href="#waitlist">${esc(t.final.cta)}</a>
 </div>
</section>
</main>`;
  return `${head(lang)}
<body>
${header(lang)}
${body}
${footer(lang)}
<script src="${A('dental.js')}" defer></script>
<script type="module" src="${JS_DIR}/dental-scene.js"></script>
</body>
</html>
`;
}
function finalEcg() {
  const pts = [];
  for (let x = 0; x <= 1200; x += 2) pts.push([x, 110 - beat(((x / 400) + 0.55) % 1, 0.45)]);
  return toD(pts);
}

export function allDentalPages() {
  const out = {};
  for (const lang of LANGS) out[`${ROUTES[lang].slice(1)}index.html`] = dentalPage(lang);
  return out;
}
