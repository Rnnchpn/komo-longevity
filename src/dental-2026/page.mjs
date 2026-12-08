// KŌMØ Dental — gabarit de la page « The future of oral longevity » (EN /dental/, FR /fr/dental/, ES /es/dental/).
// Ouverture au défilement : gros plan sur l'émail → arcade entière → la ligne du sourire devient la courbe
// des dents naturelles au fil de la vie (repère 8020) → un ECG → « Long live your teeth with KŌMØ. ».
// Toute la géométrie (dents, courbes) est calculée ici, de façon déterministe ; dental.js ne fait qu'interpoler.
import { readFileSync } from 'node:fs';
import { T, LANGS, ROUTES, HOME, LOCALE, ORIGIN, EMAIL, TAGLINE, REFS } from './content.mjs';
import { CASE, LEVELS, nameOf } from './box-layout.mjs';

export const ASSET_VERSION = '20261208i';
const CSS = readFileSync(new URL('./dental.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};])\s*/g, '$1').replace(/;}/g, '}').trim();
const A = (p) => `/assets/dental/${p}?v=${ASSET_VERSION}`;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = (v) => Math.round(v * 10) / 10;

// ── Splines ──────────────────────────────────────────────────────────────────────────────────────
function catmull(pts, closed = false) {
  const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${f1(P[1][0])},${f1(P[1][1])}`;
  for (let i = 1; i < P.length - 2; i++) {
    const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2];
    d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)},${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)},${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}
// Échantillonnage dense d'une spline de Catmull-Rom ouverte, puis rééchantillonnage régulier en x.
function catmullSample(pts, steps = 24) {
  const P = [pts[0], ...pts, pts[pts.length - 1]], out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      const c = (a, b, cc, dd) => 0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - dd) * t2 + (-a + 3 * b - 3 * cc + dd) * t3);
      out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function resampleX(dense, n, x0, x1) {
  const out = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * (i / (n - 1));
    while (j < dense.length - 2 && dense[j + 1][0] < x) j++;
    const a = dense[j], b = dense[j + 1], t = b[0] === a[0] ? 0 : Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])));
    out.push([x, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

// ── Dents (vue de face, repère 1600 × 900) ───────────────────────────────────────────────────────
// Largeurs apparentes de face (proportion du sourire), hauteurs de couronne et niveau du bord libre.
const UPPER = [
  ['inc', 132, 178, 560], ['lat', 98, 150, 552], ['can', 84, 168, 558], ['pm', 64, 138, 546], ['pm', 52, 124, 534], ['mol', 44, 108, 522], ['mol', 30, 92, 510]
];
const LOWER = [
  ['inc', 76, 128, 536], ['inc', 82, 132, 534], ['can', 80, 148, 530], ['pm', 66, 128, 524], ['pm', 56, 118, 516], ['mol', 46, 100, 508], ['mol', 32, 86, 500]
];
const CX = 800;
function layoutArch(spec) {
  const right = [], left = [];
  let x = CX;
  spec.forEach(([type, w, h, yE], i) => { right.push({ type, w, h, yE, cx: x + w / 2, rank: i, side: 1 }); x += w; });
  x = CX;
  spec.forEach(([type, w, h, yE], i) => { left.push({ type, w, h, yE, cx: x - w / 2, rank: i, side: -1 }); x -= w; });
  return [...left.reverse(), ...right];
}
// Contour d'une couronne : points (x, k), k = 0 au bord libre, 1 au collet ; s = +1 arcade supérieure, −1 inférieure.
function toothOutline(t, s) {
  const { type, w, h, yE, cx } = t, mes = -t.side; // côté mésial : vers le milieu
  const wc = { inc: 0.7, lat: 0.68, can: 0.64, pm: 0.74, mol: 0.86 }[type] * w;
  const xl = cx - w / 2, xr = cx + w / 2, xlc = cx - wc / 2, xrc = cx + wc / 2;
  const kc = { inc: 0.22, lat: 0.24, can: 0.38, pm: 0.42, mol: 0.42 }[type];
  const Y = (k) => yE - s * k * h;
  const radL = mes > 0 ? 0.17 : 0.07, radR = mes > 0 ? 0.07 : 0.17; // angle distal plus arrondi
  let edge;
  if (type === 'inc' || type === 'lat') {
    const rl = type === 'lat' ? radL + 0.05 : radL, rr = type === 'lat' ? radR + 0.05 : radR;
    edge = [[xl + 0.012 * w, rl * 0.95], [xl + rl * w * 0.6, 0.022], [cx, -0.008], [xr - rr * w * 0.6, 0.022], [xr - 0.012 * w, rr * 0.95]];
  } else if (type === 'can') {
    const tip = cx + mes * 0.07 * w;
    edge = [[xl + 0.02 * w, 0.27], [xl + 0.17 * w, 0.13], [tip, 0], [xr - 0.17 * w, 0.13], [xr - 0.02 * w, 0.27]];
  } else if (type === 'pm') {
    edge = [[xl + 0.03 * w, 0.28], [xl + 0.22 * w, 0.1], [cx, 0], [xr - 0.22 * w, 0.1], [xr - 0.03 * w, 0.28]];
  } else {
    edge = [[xl + 0.03 * w, 0.25], [cx - 0.26 * w, 0.01], [cx, 0.09], [cx + 0.26 * w, 0.01], [xr - 0.03 * w, 0.25]];
  }
  const pts = [[xlc, 1.3], [xlc, 1.02], [xl + 0.045 * w, 0.64], [xl, kc], ...edge, [xr, kc], [xr - 0.045 * w, 0.64], [xrc, 1.02], [xrc, 1.3]];
  return { d: catmull(pts.map(([x, k]) => [x, Y(k)]), true), Y, xl, xr };
}
// Gencive : bord festonné (collet de chaque dent, papilles entre les dents), recouvre le haut des couronnes.
function gumPath(teeth, s) {
  const top = s > 0 ? -2400 : 3300;
  const cerv = (t) => t.yE - s * t.h;
  const pts = [];
  pts.push([teeth[0].cx - teeth[0].w / 2 - 70, cerv(teeth[0]) + s * 6]);
  teeth.forEach((t, i) => {
    const xl = t.cx - t.w / 2, xr = t.cx + t.w / 2, zen = cerv(t);
    const zx = t.cx + t.side * t.w * 0.06; // zénith légèrement distal
    if (i === 0) pts.push([xl, zen + s * 0.16 * t.h]);
    pts.push([xl + t.w * 0.18, zen + s * 0.05 * t.h], [zx, zen], [xr - t.w * 0.18, zen + s * 0.05 * t.h]);
    const n = teeth[i + 1];
    // Papille : pointe vers le bord libre, au-delà du plus bas des deux collets voisins.
    if (n) pts.push([xr, (s > 0 ? Math.max(zen, cerv(n)) : Math.min(zen, cerv(n))) + s * 0.3 * Math.min(t.h, n.h)]);
    else pts.push([xr, zen + s * 0.16 * t.h]);
  });
  const last = teeth[teeth.length - 1];
  pts.push([last.cx + last.w / 2 + 70, cerv(last) + s * 6]);
  const first = pts[0], end = pts[pts.length - 1];
  const spline = catmull(pts).replace(/^M[^C]*/, ''); // segments C… depuis le premier point
  // Au-delà de la dernière molaire, le bord remonte (ou descend) vers la lèvre : le couloir buccal reste sombre.
  const sideA = `M${f1(first[0] - 700)},${top}L${f1(first[0] - 700)},${f1(first[1] - s * 300)}Q${f1(first[0] - 140)},${f1(first[1] - s * 10)} ${f1(first[0])},${f1(first[1])}`;
  const sideB = `Q${f1(end[0] + 140)},${f1(end[1] - s * 10)} ${f1(end[0] + 700)},${f1(end[1] - s * 300)}L${f1(end[0] + 700)},${top}Z`;
  return { fill: `${sideA}${spline}${sideB}`, edge: `M${f1(first[0])},${f1(first[1])}${spline}` };
}
// Périkymaties : stries horizontales de l'émail, visibles au gros plan sur les incisives.
function perikymata(t, Y) {
  let d = '';
  const step = 2.3;
  for (let k = 0.1; k < 0.9; k += step / t.h) {
    const y = Y(k), amp = 0.35 + 0.25 * Math.sin(k * 31), ph = k * 17;
    const x0 = t.cx - t.w * 0.5, x1 = t.cx + t.w * 0.5, n = 6;
    d += `M${f1(x0)},${f1(y)}`;
    for (let i = 1; i <= n; i++) {
      const xa = x0 + (x1 - x0) * ((i - 0.5) / n), xb = x0 + (x1 - x0) * (i / n);
      d += `Q${f1(xa)},${f1(y + amp * Math.sin(ph + i * 1.7))} ${f1(xb)},${f1(y)}`;
    }
  }
  return d;
}
function teethSvg() {
  const up = layoutArch(UPPER), lo = layoutArch(LOWER);
  let defs = '', lower = '', upper = '', clips = '';
  const drawTooth = (t, s, i) => {
    const o = toothOutline(t, s), id = `${s > 0 ? 'u' : 'l'}${i}`;
    const body = `<path d="${o.d}" fill="url(#dx-enamel-${s > 0 ? 'u' : 'l'})"/><path d="${o.d}" fill="url(#dx-round)"/>`;
    let extra = '';
    if (s > 0 && (t.type === 'inc' || t.type === 'can')) {
      extra += `<ellipse cx="${f1(t.cx - t.side * 0.02 * t.w - 0.1 * t.w)}" cy="${f1(o.Y(0.52))}" rx="${f1(t.w * 0.16)}" ry="${f1(t.h * 0.26)}" fill="url(#dx-spec)"/>`;
    }
    if (s > 0 && (t.type === 'inc' || t.type === 'lat') ) {
      clips += `<clipPath id="dx-c${id}"><path d="${o.d}"/></clipPath>`;
      extra += `<path class="dx-peri" clip-path="url(#dx-c${id})" d="${perikymata(t, o.Y)}"/>`;
    }
    return `<g>${body}${extra}<path class="dx-tooth-edge" d="${o.d}"/></g>`;
  };
  lo.forEach((t, i) => { lower += drawTooth(t, -1, i); });
  up.forEach((t, i) => { upper += drawTooth(t, 1, i); });
  defs = `<defs>
<radialGradient id="dx-bg" cx="50%" cy="52%" r="62%"><stop offset="0" stop-color="#1b1a19"/><stop offset=".6" stop-color="#0e0e0f"/><stop offset="1" stop-color="#080809"/></radialGradient>
<linearGradient id="dx-enamel-u" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b9ab95"/><stop offset=".3" stop-color="#e4dccd"/><stop offset=".62" stop-color="#f3efe7"/><stop offset=".88" stop-color="#e6e6e2"/><stop offset="1" stop-color="#aeb8c0"/></linearGradient>
<linearGradient id="dx-enamel-l" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stop-color="#a99c87"/><stop offset=".35" stop-color="#d9d0c0"/><stop offset=".7" stop-color="#e9e4da"/><stop offset="1" stop-color="#a9b2b9"/></linearGradient>
<linearGradient id="dx-round" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#14110d" stop-opacity=".62"/><stop offset=".2" stop-color="#14110d" stop-opacity="0"/><stop offset=".8" stop-color="#14110d" stop-opacity="0"/><stop offset="1" stop-color="#14110d" stop-opacity=".62"/></linearGradient>
<radialGradient id="dx-spec"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="dx-gum-u" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="150" y2="425"><stop offset="0" stop-color="#151314" stop-opacity="0"/><stop offset=".55" stop-color="#1d1a1b"/><stop offset="1" stop-color="#2b2527"/></linearGradient>
<linearGradient id="dx-gum-l" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="900" y2="655"><stop offset="0" stop-color="#141213" stop-opacity="0"/><stop offset=".55" stop-color="#1b1819"/><stop offset="1" stop-color="#282224"/></linearGradient>
${clips}</defs>`;
  const gums = { u: gumPath(up, 1), l: gumPath(lo, -1) };
  // Ligne du sourire : bords libres des dents supérieures, de la dernière molaire à l'autre.
  const edgePts = [];
  up.forEach((t) => {
    const o = toothOutline(t, 1);
    edgePts.push([t.cx - t.w * 0.32, o.Y(0.05)], [t.cx, o.Y(0)], [t.cx + t.w * 0.32, o.Y(0.05)]);
  });
  const smile = resampleX(catmullSample(edgePts), NPTS, edgePts[0][0], edgePts[edgePts.length - 1][0]);
  const svg = `${defs}<rect x="-2000" y="-2000" width="5600" height="4900" fill="url(#dx-bg)"/>
<g class="dx-teeth" data-teeth>
<g class="dx-lower">${lower}<path d="${gums.l.fill}" fill="url(#dx-gum-l)"/><path class="dx-gum-edge" d="${gums.l.edge}"/></g>
<g class="dx-upper">${upper}<path d="${gums.u.fill}" fill="url(#dx-gum-u)"/><path class="dx-gum-edge" d="${gums.u.edge}"/></g>
</g>`;
  return { svg, smile };
}

// ── Courbe de vie (dents naturelles 0–32, âge 0–100) et ECG ─────────────────────────────────────
const NPTS = 420;
const LIFE = { x0: 240, x1: 1360, y0: 720, y1: 330 }; // y0 : 0 dent ; y1 : 32 dents
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const teethAt = (age, lossK, pow) => 20 * ss(0.5, 3, age) + 4 * ss(6, 7.5, age) + 4 * ss(11, 13, age) + 4 * ss(17, 21, age) - (age > 35 ? lossK * ((age - 35) / 65) ** pow : 0);
const lx = (age) => LIFE.x0 + (LIFE.x1 - LIFE.x0) * age / 100;
const ly = (n) => LIFE.y0 - (LIFE.y0 - LIFE.y1) * n / 32;
const lifeCurve = (lossK, pow) => Array.from({ length: NPTS }, (_, i) => { const age = 100 * i / (NPTS - 1); return [lx(age), ly(teethAt(age, lossK, pow))]; });
const ECG = { x0: 200, x1: 1400, base: 575, period: 300 };
function ecgCurve() {
  const g = (t, c, wd, a) => a * Math.exp(-(((t - c) / wd) ** 2));
  return Array.from({ length: NPTS }, (_, i) => {
    const x = ECG.x0 + (ECG.x1 - ECG.x0) * i / (NPTS - 1);
    const t = (((x - ECG.x0) / ECG.period) + 0.62) % 1;
    const e = g(t, 0.16, 0.035, 16) + g(t, 0.295, 0.009, -14) + g(t, 0.32, 0.011, 205) + g(t, 0.345, 0.012, -44) + g(t, 0.56, 0.055, 38);
    return [x, ECG.base - e];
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
  g += `<g class="dx-8020"><circle cx="${f1(mx)}" cy="${f1(my)}" r="9"/><circle class="ring" cx="${f1(mx)}" cy="${f1(my)}" r="20"/><text x="${f1(mx + 30)}" y="${f1(my - 16)}"><tspan>${esc(s.mark8020.split(' · ')[0])}</tspan><tspan class="is-long"> · ${esc(s.mark8020.split(' · ').slice(1).join(' · '))}</tspan></text></g>`;
  const b = lifeCurve(28, 1.3), endA = ly(teethAt(100, 8, 1.6)), endB = b[b.length - 1][1];
  g += `<path class="dx-curve-b" d="${toD(b.slice(Math.floor(NPTS * 0.33)))}"/>`;
  g += `<text class="dx-end is-a" x="${LIFE.x1 + 14}" y="${f1(endA - 8)}">${esc(s.curveA)}</text><text class="dx-end" x="${LIFE.x1 + 14}" y="${f1(endB + 5)}">${esc(s.curveB)}</text>`;
  g += `<text class="dx-illus" x="${LIFE.x1}" y="${LIFE.y1 - 40}" text-anchor="end">${esc(s.illus)}</text>`;
  return g;
}

// ── Valise : vue de dessus des deux niveaux, depuis box-layout.mjs ───────────────────────────────
function boxSvg(lang, b) {
  const { w, d } = CASE.interior, gap = 70, pad = 30, W = w * 2 + gap + pad * 2, H = d + pad * 2 + 46;
  const level = (items, ox, title) => `<g transform="translate(${ox},${pad + 40})"><text class="bx-title" x="0" y="-16">${esc(title)}</text><rect class="bx-shell" x="0" y="0" width="${w}" height="${d}" rx="14"/>${items.map((c) => {
    const nm = nameOf(c.key, lang);
    const small = c.w < 120 || c.h < 66;
    return `<g class="bx-c is-${c.kind}"><rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="8"/><text class="bx-code" x="${c.x + 10}" y="${c.y + 20}">${esc(c.code)}</text><text class="bx-name${small ? ' is-s' : ''}" x="${c.x + 10}" y="${c.y + (small ? 38 : 40)}">${esc(nm)}</text></g>`;
  }).join('')}</g>`;
  return `<svg class="dx-box__svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.fig)}">${level(LEVELS.upper, pad, b.upper)}${level(LEVELS.lower, pad + w + gap, b.lower)}<text class="bx-dim" x="${pad}" y="${H - 6}">${w} × ${d} mm · ${esc(CASE.ref.split(' (')[0])}</text></svg>`;
}

// ── Gabarits ─────────────────────────────────────────────────────────────────────────────────────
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
<meta name="theme-color" content="#0B0B0C">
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
<link rel="preload" href="/assets/dental/fonts/ibm-plex-mono-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style>
<script>document.documentElement.classList.replace('no-js','js')</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<meta name="komo-dental" content="${ASSET_VERSION}">
</head>`;
}
const NAV = ['measures', 'science', 'box', 'method', 'roadmap', 'faq'];
function header(lang) {
  const t = T[lang];
  const langs = LANGS.map((l) => `<a href="${ALT[l]}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('');
  return `<a class="dx-skip" href="#contenu">${esc(t.skip)}</a>
<header class="dx-header" data-header>
 <a class="dx-logo" href="${ROUTES[lang]}">KŌMØ <span>Dental</span></a>
 <nav class="dx-nav" aria-label="${esc(t.menu)}">${NAV.map((id) => `<a href="#${id}">${esc(t.nav[id])}</a>`).join('')}</nav>
 <div class="dx-tools"><div class="dx-lang" aria-label="Language / Langue / Idioma">${langs}</div><a class="dx-btn dx-btn--sm" href="${t.ctaMail}">${esc(t.cta)}</a></div>
</header>`;
}
function footer(lang) {
  const t = T[lang], f = t.footer, L = lang === 'en' ? 'en' : lang;
  return `<footer class="dx-footer">
 <div class="dx-wrap dx-footer__in">
  <div><a class="dx-logo" href="${ROUTES[lang]}">KŌMØ <span>Dental</span></a><p>${esc(f.tagline)}</p></div>
  <ul><li><a href="${HOME[lang]}">${esc(f.motion)}</a></li><li><a href="mailto:${EMAIL}">${EMAIL}</a></li></ul>
  <ul><li><a href="/${L}/legal/">${esc(f.legal)}</a></li><li><a href="/${L}/privacy/">${esc(f.privacy)}</a></li><li><a href="/${L}/cookies/">${esc(f.cookies)}</a></li><li><a href="/${L}/terms/">${esc(f.terms)}</a></li><li><a href="/${L}/medical-information/">${esc(f.medical)}</a></li></ul>
 </div>
 <div class="dx-wrap dx-footer__bottom"><p>${esc(f.disclaimer)}</p><p class="dx-mono">© 2026 KŌMØ</p></div>
</footer>`;
}
const eyebrow = (n, label, light = false) => `<p class="dx-eyebrow${light ? ' is-light' : ''}"><span>${String(n).padStart(2, '0')}</span>${esc(label)}</p>`;
const refIndex = (id) => REFS.findIndex((r) => r.id === id) + 1;

export function dentalPage(lang) {
  const t = T[lang], s = t.seq;
  const { svg: teeth, smile } = teethSvg();
  const life = lifeCurve(8, 1.6), ecg = ecgCurve();
  const lines = { smile: smile.map(([x, y]) => [f1(x), f1(y)]), life: life.map(([x, y]) => [f1(x), f1(y)]), ecg: ecg.map(([x, y]) => [f1(x), f1(y)]) };
  const body = `
<section class="dx-seq is-enamel" data-seq aria-labelledby="dx-title">
 <div class="dx-seq__pin">
  <svg class="dx-seq__svg" data-svg viewBox="814 509 112 71" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(s.alt)}">
   ${teeth}
   <g class="dx-life" data-axes>${lifeAxes(s)}</g>
   <path class="dx-line" data-line d="${toD(lines.ecg)}"/>
   <path class="dx-sweep" data-sweep pathLength="1" d="${toD(lines.ecg)}"/>
  </svg>
  <div class="dx-seq__ui">
   <div class="dx-seq__intro" data-intro>
    <p class="dx-eyebrow is-light"><i class="dx-dot" aria-hidden="true"></i>${esc(s.eyebrow)}</p>
    <h1 class="dx-h1" id="dx-title">${esc(s.title)}</h1>
    <p class="dx-seq__lead">${esc(s.lead)}</p>
   </div>
   <div class="dx-seq__tag" data-tag><p class="dx-tagline">${esc(TAGLINE)}</p><p class="dx-tagsub">${esc(s.tagSub)}</p></div>
   <div class="dx-seq__foot">
    <ol class="dx-seq__figs" aria-hidden="true">${s.figs.map(([n, c], i) => `<li data-fig="${i}"${i === 0 ? ' class="is-on"' : ''}><span>${esc(n)}</span>${esc(c)}</li>`).join('')}</ol>
    <p class="dx-seq__hint" data-hint>${esc(s.scroll)}<i></i></p>
   </div>
   <div class="dx-seq__bar" aria-hidden="true"><i data-bar></i></div>
  </div>
 </div>
 <script type="application/json" data-lines>${JSON.stringify(lines)}</script>
</section>

<main id="contenu">
<section class="dx-section dx-statement-wrap" aria-label="KŌMØ Dental">
 <div class="dx-wrap"><p class="dx-statement" data-reveal>${esc(t.statement)}</p></div>
</section>

<section class="dx-section" id="measures" aria-labelledby="dx-measures-title">
 <div class="dx-wrap">
  ${eyebrow(1, t.measures.eyebrow)}
  <div class="dx-head"><h2 class="dx-h2" id="dx-measures-title">${esc(t.measures.title)}</h2><p class="dx-lead">${esc(t.measures.lead)}</p></div>
  <div class="dx-table" role="table" aria-label="${esc(t.measures.title)}">
   <div class="dx-tr dx-tr--head" role="row">${t.measures.head.map((h) => `<span role="columnheader">${esc(h)}</span>`).join('')}</div>
   ${t.measures.items.map(([code, fn, what, unit, status]) => `<div class="dx-tr${status === 'V2' ? ' is-v2' : ''}" role="row" data-reveal><span class="dx-code" role="cell">${esc(code)}</span><span class="dx-fn" role="cell">${esc(fn)}</span><span class="dx-what" role="cell">${esc(what)}</span><span class="dx-unit" role="cell">${esc(unit)}</span><span class="dx-status" role="cell">${esc(status)}</span></div>`).join('\n   ')}
  </div>
  <p class="dx-small">${esc(t.measures.foot)}</p>
 </div>
</section>

<section class="dx-section dx-white" id="science" aria-labelledby="dx-science-title">
 <div class="dx-wrap">
  ${eyebrow(2, t.science.eyebrow)}
  <div class="dx-head"><h2 class="dx-h2" id="dx-science-title">${esc(t.science.title)}</h2><p class="dx-lead">${esc(t.science.lead)}</p></div>
  <div class="dx-ev">${t.science.items.map((it) => `<article class="dx-ev__card" data-reveal><p class="dx-ev__fig">${esc(it.fig)}${it.unit ? `<small>${esc(it.unit)}</small>` : ''}</p><p class="dx-ev__text">${esc(it.text)}</p><a class="dx-ev__ref" href="#ref-${refIndex(it.ref)}">[${refIndex(it.ref)}]</a></article>`).join('')}</div>
  <p class="dx-note">${esc(t.science.note)}</p>
  <div class="dx-refs"><h3>${esc(t.science.refsTitle)}</h3><ol>${REFS.map((r, i) => `<li id="ref-${i + 1}"><span>${i + 1}</span><span><strong>${esc(r.who)}</strong> ${esc(r.what)} ${esc(r.src)} <a href="${r.url}" rel="noopener" target="_blank">${esc(r.url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a></span></li>`).join('')}</ol></div>
 </div>
</section>

<section class="dx-section" id="box" aria-labelledby="dx-box-title">
 <div class="dx-wrap">
  ${eyebrow(3, t.box.eyebrow)}
  <div class="dx-head"><h2 class="dx-h2" id="dx-box-title">${esc(t.box.title)}</h2><p class="dx-lead">${esc(t.box.lead)}</p></div>
  <figure class="dx-box" data-reveal><div class="dx-box__scroll" tabindex="0" role="group" aria-label="${esc(t.box.fig)}">${boxSvg(lang, t.box)}</div><figcaption><span>${esc(t.box.fig)}</span><span>${esc(t.box.note)}</span></figcaption></figure>
  <ul class="dx-where">${t.box.where.map(([k, v], i) => `<li data-reveal><span class="dx-mono">0${i + 1}</span><strong>${esc(k)}</strong><span>${esc(v)}</span></li>`).join('')}</ul>
 </div>
</section>

<section class="dx-section dx-dark" id="method" aria-labelledby="dx-method-title">
 <div class="dx-wrap">
  ${eyebrow(4, t.method.eyebrow, true)}
  <div class="dx-head"><h2 class="dx-h2" id="dx-method-title">${esc(t.method.title)}</h2></div>
  <ol class="dx-rules">${t.method.items.map(([h, p], i) => `<li data-reveal><span class="dx-rules__n">R·${String(i + 1).padStart(2, '0')}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
 </div>
</section>

<section class="dx-section" id="roadmap" aria-labelledby="dx-roadmap-title">
 <div class="dx-wrap">
  ${eyebrow(5, t.roadmap.eyebrow)}
  <div class="dx-head"><h2 class="dx-h2" id="dx-roadmap-title">${esc(t.roadmap.title)}</h2></div>
  <ol class="dx-road">${t.roadmap.items.map(([when, what, text], i) => `<li class="${i === 0 ? 'is-now' : ''}" data-reveal><div class="dx-road__when"><span class="dx-mono">${esc(when)}</span>${i === 0 ? `<em>${esc(t.roadmap.now)}</em>` : ''}</div><h3>${esc(what)}</h3><p>${esc(text)}</p></li>`).join('')}</ol>
 </div>
</section>

<section class="dx-section dx-white" aria-labelledby="dx-partners-title">
 <div class="dx-wrap dx-partners">
  <div>${eyebrow(6, t.partners.eyebrow)}<h2 class="dx-h2" id="dx-partners-title">${esc(t.partners.title)}</h2></div>
  <div><p class="dx-lead">${esc(t.partners.lead)}</p><a class="dx-btn" href="${t.partners.mail}">${esc(t.partners.cta)}</a></div>
 </div>
</section>

<section class="dx-section" id="faq" aria-labelledby="dx-faq-title">
 <div class="dx-wrap">
  ${eyebrow(7, t.faq.eyebrow)}
  <div class="dx-head"><h2 class="dx-h2" id="dx-faq-title">${esc(t.faq.title)}</h2></div>
  <div class="dx-faq">${t.faq.items.map(([q, a]) => `<details><summary>${esc(q)}<i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('')}</div>
 </div>
</section>

<section class="dx-section dx-dark dx-final" aria-labelledby="dx-final-title">
 <svg class="dx-final__ecg" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><path d="${finalEcg()}"/><path class="run" pathLength="1" d="${finalEcg()}"/></svg>
 <div class="dx-wrap">
  <h2 class="dx-h2 dx-final__title" id="dx-final-title">${esc(t.final.title)}</h2>
  <p class="dx-lead">${esc(t.final.lead)}</p>
  <a class="dx-btn dx-btn--light" href="${t.ctaMail}">${esc(t.final.cta)}</a>
 </div>
</section>
</main>`;
  return `${head(lang)}
<body>
${header(lang)}
${body}
${footer(lang)}
<script src="${A('dental.js')}" defer></script>
</body>
</html>
`;
}
function finalEcg() {
  const g = (t, c, wd, a) => a * Math.exp(-(((t - c) / wd) ** 2));
  const pts = [];
  for (let x = 0; x <= 1200; x += 2) {
    const t = ((x / 400) + 0.55) % 1;
    pts.push([x, 110 - (g(t, 0.16, 0.035, 8) + g(t, 0.295, 0.009, -7) + g(t, 0.32, 0.011, 92) + g(t, 0.345, 0.012, -20) + g(t, 0.56, 0.055, 18))]);
  }
  return toD(pts);
}

export function allDentalPages() {
  const out = {};
  for (const lang of LANGS) out[`${ROUTES[lang].slice(1)}index.html`] = dentalPage(lang);
  return out;
}
