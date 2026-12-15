// Scènes animées KŌMØ : une par domaine, pour montrer en quelques secondes ce que le téléphone mesure et comment.
// SVG au trait (couleur héritée), accent « signal », animations en CSS (styles.css, classes .sc-*).
// Aucune valeur affichée dans une scène n'est un résultat ou une norme : ce sont des illustrations.

const scene = (id, body) => `<svg class="scene sc-${id}" viewBox="0 0 320 200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const label = (x, y, text, cls = '') => `<text x="${x}" y="${y}" class="lbl ${cls}" text-anchor="middle">${text}</text>`;
// Plusieurs lettres posées chacune à son x, dans un seul texte : « LMMJVSD » se traduit d'un bloc (« MTWTFSS »).
const letters = (xs, y, text, cls = '') => `<text x="${xs.join(' ')}" y="${y}" class="lbl ${cls}" text-anchor="middle">${text}</text>`;
const f = (n) => Number(n.toFixed(1));

// Onde de pouls (photopléthysmographie) : montée rapide, pic, encoche dicrote, décroissance.
export function pulseWave(x0, x1, y, amp, beats) {
  const w = (x1 - x0) / beats;
  let d = `M${x0} ${y}`;
  for (let k = 0; k < beats; k += 1) {
    const s = x0 + k * w;
    const u = w / 60;
    d += `C${f(s + 4 * u)} ${y} ${f(s + 6 * u)} ${f(y - amp)} ${f(s + 10 * u)} ${f(y - amp)}`
      + `C${f(s + 14 * u)} ${f(y - amp)} ${f(s + 18 * u)} ${f(y - amp * 0.45)} ${f(s + 22 * u)} ${f(y - amp * 0.45)}`
      + `C${f(s + 25 * u)} ${f(y - amp * 0.45)} ${f(s + 26 * u)} ${f(y - amp * 0.56)} ${f(s + 29 * u)} ${f(y - amp * 0.5)}`
      + `C${f(s + 36 * u)} ${f(y - amp * 0.4)} ${f(s + 48 * u)} ${y} ${f(s + w)} ${y}`;
  }
  return d;
}

// Sinusoïde (tremblement, sons).
export function sine(x0, x1, y, amp, period) {
  let d = `M${x0} ${y}`;
  for (let x = x0; x < x1; x += period / 2) {
    const half = Math.min(period / 2, x1 - x);
    const up = Math.round((x - x0) / (period / 2)) % 2 === 0;
    d += `q${f(half / 2)} ${up ? -amp * 2 : amp * 2} ${f(half)} 0`;
  }
  return d;
}

// Trajet du centre de pression : petite marche aléatoire, déterministe pour que la scène soit stable.
function swayPath(cx, cy, r, n = 64) {
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let seed = 11;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  const pts = [[cx, cy]];
  for (let i = 0; i < n; i += 1) {
    // Oscillation amortie autour du centre, comme le corps qui se rattrape.
    vx = vx * 0.8 - x * 0.12 + rand() * r * 0.32;
    vy = vy * 0.8 - y * 0.12 + rand() * r * 0.2;
    x = Math.max(-r, Math.min(r, x + vx));
    y = Math.max(-r, Math.min(r, y + vy));
    pts.push([cx + x, cy + y]);
  }
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const [mx, my] = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(mx)} ${f(my)}`;
  }
  return d;
}

// Empreinte de pied vue de dessus, à l'échelle s.
const foot = (cx, cy, s = 0.5) => `<ellipse cx="${cx}" cy="${cy}" rx="${f(12 * s)}" ry="${f(27 * s)}"/><circle cx="${f(cx - 7 * s)}" cy="${f(cy - 33 * s)}" r="${f(3 * s)}"/><circle cx="${cx}" cy="${f(cy - 36 * s)}" r="${f(3 * s)}"/><circle cx="${f(cx + 7 * s)}" cy="${f(cy - 33 * s)}" r="${f(3 * s)}"/>`;

// Silhouette debout qui marche (jambes et bras en balancier).
const walker = (x, top) => `<circle cx="${x}" cy="${top + 9}" r="9"/><path d="M${x} ${top + 19}v50"/>`
  + `<path class="sw sw-a" d="M${x} ${top + 69}v52"/><path class="sw sw-b" d="M${x} ${top + 69}v52"/>`
  + `<path class="sw sw-b" d="M${x} ${top + 27}v34"/><path class="sw sw-a" d="M${x} ${top + 27}v34"/>`;

const arcCircle = (cx, cy, r, cls) => `<path class="${cls}" pathLength="1" d="M${cx} ${cy - r}a${r} ${r} 0 1 1 -0.01 0"/>`;

export const SCENES = {
  motion: scene('motion', `
    <path d="M18 168h284" class="dim"/>
    <path d="M40 92v76M40 128h34v40" class="dim"/>
    <path d="M96 150h180" class="dim" stroke-dasharray="2 8"/>
    <path d="M96 160v16M276 160v16" class="acc"/>
    ${label(96, 192, '0')}${label(276, 192, '4 m', 'acc')}
    <g class="mo-sit"><circle cx="58" cy="80" r="9"/><path d="M58 90l-2 34h32v42M58 98l16 16"/></g>
    <g class="mo-walk">${walker(80, 44)}</g>
    <circle cx="282" cy="44" r="16" class="dim"/>${arcCircle(282, 44, 16, 'acc mo-timer')}<path d="M282 22v-6M276 16h12" class="dim"/>`),

  cardiovascular: scene('cardiovascular', `
    <rect x="36" y="36" width="70" height="130" rx="14" class="dim"/>
    <circle cx="84" cy="58" r="3" class="accf"/>
    <path d="M2 10L58 62" stroke-width="32" class="finger-o"/><path d="M2 10L58 62" stroke-width="28" class="finger-i"/><path d="M36 41l11 10" stroke-width="11" class="nail"/>
    <circle cx="60" cy="62" r="16" class="accf cv-glow"/>
    <path d="${pulseWave(126, 306, 132, 52, 3)}" class="dim"/>
    <path d="${pulseWave(126, 306, 132, 52, 3)}" pathLength="1" class="acc cv-trace"/>
    <path d="M272 52c0-7 10-9 12-2 2-7 12-5 12 2 0 9-12 15-12 15s-12-6-12-15z" class="acc cv-heart"/>
    ${label(216, 186, 'un pic = un battement')}`),

  metabolic: scene('metabolic', `
    <circle cx="100" cy="24" r="12"/>
    <path d="M94 36v8M106 36v8"/>
    <path d="M82 44C70 46 64 52 64 60c2 20 10 36 10 50 0 20-8 40-6 82M118 44c12 2 18 8 18 16-2 20-10 36-10 50 0 20 8 40 6 82"/>
    <path d="M64 62c-8 28-12 56-12 82M136 62c8 28 12 56 12 82"/>
    <path d="M70 110a30 7 0 0 1 60 0" class="dim mb-back"/>
    <path d="M70 110a30 7 0 0 0 60 0l14 6" pathLength="1" class="acc mb-tape"/>
    <path d="M184 8v184" class="dim"/>
    <path d="M184 23h6M184 38h10M184 53h6M184 68h10M184 83h6M184 98h10M184 113h6M184 128h10M184 143h6M184 158h10M184 173h6M184 188h10" class="dim"/>
    <path d="M100 12h84" class="acc mb-height" stroke-dasharray="3 5"/>
    <g class="mb-frac">${label(256, 92, 'tour de taille', 'acc')}<path d="M216 102h80"/>${label(256, 122, 'taille')}</g>`),

  cognitive: scene('cognitive', `
    <rect x="22" y="36" width="76" height="86" rx="14" class="dim"/>
    <rect x="122" y="36" width="76" height="86" rx="14" class="dim"/>
    <rect x="222" y="36" width="76" height="86" rx="14" class="dim"/>
    <circle cx="60" cy="79" r="20" class="dim"/><circle cx="60" cy="79" r="20" class="accf cg-go"/><circle cx="60" cy="79" r="20" class="acc cg-ring"/>
    <rect x="133" y="50" width="24" height="24" rx="6" class="dim"/><rect x="163" y="50" width="24" height="24" rx="6" class="cg-pick"/>
    <rect x="133" y="84" width="24" height="24" rx="6" class="dim"/><rect x="163" y="84" width="24" height="24" rx="6" class="dim"/>
    <path d="M169 56l12 12M181 56l-12 12" class="acc cg-x"/>
    <rect x="234" y="50" width="14" height="14" rx="4" class="dim"/><rect x="253" y="50" width="14" height="14" rx="4" class="dim"/><rect x="272" y="50" width="14" height="14" rx="4" class="cg-s cg-s1"/>
    <rect x="234" y="72" width="14" height="14" rx="4" class="dim"/><rect x="253" y="72" width="14" height="14" rx="4" class="cg-s cg-s3"/><rect x="272" y="72" width="14" height="14" rx="4" class="dim"/>
    <rect x="234" y="94" width="14" height="14" rx="4" class="cg-s cg-s2"/><rect x="253" y="94" width="14" height="14" rx="4" class="dim"/><rect x="272" y="94" width="14" height="14" rx="4" class="dim"/>
    ${label(60, 150, 'réagir')}${label(160, 150, 'choisir')}${label(260, 150, 'retenir')}`),

  neuromotor: scene('neuromotor', `
    <rect x="18" y="52" width="52" height="76" rx="14" class="dim"/><rect x="86" y="52" width="52" height="76" rx="14" class="dim"/>
    <rect x="18" y="52" width="52" height="76" rx="14" class="acc nm-a"/><rect x="86" y="52" width="52" height="76" rx="14" class="acc nm-b"/>
    <circle cx="44" cy="90" r="9" class="accf nm-a"/><circle cx="112" cy="90" r="9" class="accf nm-b"/>
    <circle cx="190" cy="74" r="9"/><path d="M190 84v58l-6 36M190 142l6 36M190 96h54"/>
    <g class="nm-hand"><rect x="244" y="84" width="14" height="24" rx="4" class="acc"/></g>
    <svg x="204" y="30" width="100" height="30" viewBox="0 0 100 30" overflow="hidden"><path d="${sine(0, 200, 15, 6, 20)}" class="acc nm-wave"/></svg>
    ${label(78, 160, 'tapoter vite')}${label(258, 176, 'tenir immobile')}`),

  respiratory: scene('respiratory', `
    <path d="M34 186c0-16 8-21 8-35 0-24 14-45 40-45 21 0 32 14 32 32l10 16-10 3v11c0 6-5 10-11 10h-10v8" transform="translate(0 -32)"/>
    <path d="M140 82c6 7 6 19 0 26" class="acc rs-w rs-w1"/><path d="M152 74c10 11 10 31 0 42" class="acc rs-w rs-w2"/><path d="M164 66c14 15 14 43 0 58" class="acc rs-w rs-w3"/>
    <path d="M150 160h150" stroke-width="6" class="dim"/>
    <path d="M150 160h150" stroke-width="6" class="acc rs-bar"/>
    <path d="M180 170v6M210 170v6M240 170v6M270 170v6" class="dim"/>
    <circle cx="262" cy="40" r="5" class="rs-d rs-d1"/><circle cx="280" cy="40" r="5" class="rs-d rs-d2"/><circle cx="298" cy="40" r="5" class="rs-d rs-d3"/>
    ${label(280, 64, '3 essais')}${label(225, 194, 'durée du son')}`),

  sleep: scene('sleep', `
    <path d="M96 34a36 36 0 1 0 30 58 30 30 0 0 1-30-58z" class="sl-moon"/>
    <path d="M40 40v8M36 44h8" class="sl-star"/><path d="M150 30v6M147 33h6" class="sl-star d2"/><path d="M30 120v6M27 123h6" class="sl-star d3"/>
    ${label(138, 70, 'z', 'sl-z')}${label(150, 54, 'z', 'sl-z d2')}${label(162, 38, 'z', 'sl-z d3')}
    ${[60, 66, 58, 62, 64, 56, 61].map((hgt, i) => `<rect x="${180 + i * 18}" y="${150 - hgt}" width="10" height="${hgt}" rx="5" class="acc sl-bar" style="--i:${i}"/>`).join('')}
    ${letters([185, 203, 221, 239, 257, 275, 293], 170, 'LMMJVSD')}
    ${label(240, 194, 'régularité des nuits')}`),

  skin: scene('skin', `
    <path d="M96 40V20h20M204 20h20v20M224 160v20h-20M116 180H96v-20" class="dim"/>
    <ellipse cx="160" cy="100" rx="48" ry="62" class="acc sk-guide" stroke-dasharray="5 7"/>
    <ellipse cx="160" cy="100" rx="34" ry="46"/>
    <circle cx="148" cy="92" r="2" class="fillc"/><circle cx="172" cy="92" r="2" class="fillc"/><path d="M150 118c6 5 14 5 20 0"/>
    <defs><linearGradient id="sc-sk-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a1f" stop-opacity="0"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0.35"/></linearGradient></defs>
    <g class="sk-scan"><rect x="104" y="14" width="112" height="22" fill="url(#sc-sk-g)" stroke="none"/><path d="M104 36h112" class="acc"/></g>
    <circle cx="248" cy="62" r="5" class="sk-c sk-c1"/>${label(282, 66, 'lumière')}
    <circle cx="248" cy="94" r="5" class="sk-c sk-c2"/>${label(282, 98, 'distance')}
    <circle cx="248" cy="126" r="5" class="sk-c sk-c3"/>${label(282, 130, 'cadrage')}`),

  vision: scene('vision', `
    <path d="M18 100s16-26 40-26 40 26 40 26-16 26-40 26-40-26-40-26z"/>
    <g class="vi-look"><circle cx="58" cy="100" r="11" class="acc"/><circle cx="58" cy="100" r="4" class="fillc"/></g>
    <path d="M108 100h56" class="dim" stroke-dasharray="3 5"/><path d="M108 94v12M164 94v12" class="dim"/>
    ${label(136, 88, '40 cm', 'acc')}
    <rect x="172" y="42" width="64" height="116" rx="12" class="vi-screen"/>
    <g transform="translate(204 100)"><g class="vi-e"><path d="M-14-14h28v6h-22v5h18v6h-18v5h22v6h-28z" class="vi-glyph" stroke="none"/></g></g>
    ${label(278, 86, 'plus petit', 'vi-l1')}${label(278, 122, 'plus pâle', 'vi-l2')}`),

  hearing: scene('hearing', `
    <circle cx="160" cy="104" r="34"/>
    <path d="M122 96c0-50 76-50 76 0" />
    <rect x="114" y="88" width="14" height="36" rx="6" class="he-cup he-l"/><rect x="192" y="88" width="14" height="36" rx="6" class="he-cup he-r"/>
    <path d="M100 96c-6 6-6 18 0 24M88 88c-11 11-11 29 0 40M76 80c-16 16-16 40 0 56" class="acc he-wl"/>
    <path d="M220 96c6 6 6 18 0 24M232 88c11 11 11 29 0 40M244 80c16 16 16 40 0 56" class="acc he-wr"/>
    ${letters([40, 280], 112, 'GD')}
    ${[30, 24, 18, 13, 9, 6].map((hgt, i) => `<rect x="${126 + i * 12}" y="${186 - hgt}" width="8" height="${hgt}" rx="3" class="he-vol" style="--i:${i}"/>`).join('')}`),

  oral: scene('oral', `
    <path d="M80 60V44h16M224 44h16v16M240 140v16h-16M96 156H80v-16" class="dim"/>
    <path d="M96 100c24-18 104-18 128 0-24 34-104 34-128 0z"/>
    <path d="M106 100h108" class="dim"/>
    <path d="M124 90v20M142 87v26M160 86v28M178 87v26M196 90v20" class="dim"/>
    <defs><linearGradient id="sc-or-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff5a1f" stop-opacity="0"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0.35"/></linearGradient></defs>
    <g class="or-scan"><rect x="70" y="60" width="22" height="80" fill="url(#sc-or-g)" stroke="none"/><path d="M92 60v80" class="acc"/></g>
    ${label(160, 186, 'photo guidée, jamais de diagnostic')}`),

  balance: scene('balance', `
    <circle cx="160" cy="58" r="34" class="dim"/><circle cx="160" cy="58" r="18" class="dim" stroke-dasharray="2 4"/><path d="M160 20v8M160 88v8M122 58h8M190 58h8" class="dim"/>
    <path d="${swayPath(160, 58, 20)}" pathLength="1" class="acc ba-sway"/>
    <g class="ba-p ba-p1">${foot(42, 136)}${foot(58, 136)}</g>
    <g class="ba-p ba-p2">${foot(116, 142)}${foot(130, 128)}</g>
    <g class="ba-p ba-p3">${foot(200, 152)}${foot(200, 118)}</g>
    <g class="ba-p ba-p4">${foot(276, 136)}</g>
    ${label(50, 188, '1')}${label(123, 188, '2')}${label(200, 188, '3')}${label(276, 188, '4')}`),

  nutrition: scene('nutrition', `
    <path d="M40 60v34c0 6 4 10 8 10v62M48 60v30M56 60v34c0 6-4 10-8 10" class="dim"/>
    <circle cx="124" cy="110" r="56"/><circle cx="124" cy="110" r="42" class="dim"/>
    <path d="M124 110V68a42 42 0 0 1 36 21z" class="nu-w nu-w1"/><path d="M124 110l36-21a42 42 0 0 1-12 56z" class="nu-w nu-w2"/><path d="M124 110l24 35a42 42 0 0 1-60-14z" class="nu-w nu-w3"/>
    ${[56, 92, 128].map((y, i) => `<g class="nu-q" style="--i:${i}"><rect x="204" y="${y}" width="96" height="26" rx="13"/><circle cx="220" cy="${y + 13}" r="5" class="accf"/><path d="M232 ${y + 13}h52" class="dim"/></g>`).join('')}
    ${label(252, 178, 'aucune calorie')}`),

  wellbeing: scene('wellbeing', `
    <circle cx="96" cy="100" r="54" class="dim wb-b wb-b3"/><circle cx="96" cy="100" r="38" class="dim wb-b wb-b2"/><circle cx="96" cy="100" r="22" class="acc wb-b wb-b1"/>
    ${label(96, 186, 'respirer')}
    ${label(240, 70, 'comment allez-vous ?', 'acc')}
    <path d="M192 104h96" class="dim"/>
    ${[192, 216, 240, 264, 288].map((x) => `<circle cx="${x}" cy="104" r="6" class="dim"/>`).join('')}
    <circle cx="192" cy="104" r="11" class="acc wb-pick"/>
    ${label(240, 140, 'vous seul répondez')}`),

  sensory: scene('sensory', `
    <path d="M44 70s12-20 32-20 32 20 32 20-12 20-32 20-32-20-32-20z"/><circle cx="76" cy="70" r="8" class="acc"/>
    <path d="M232 62a14 14 0 0 1 28 0c0 11-11 11-11 22a7 7 0 0 1-12 3"/><path d="M270 54c4 6 4 16 0 22" class="acc"/>
    <path d="M76 96c0 30 40 30 84 40" pathLength="1" class="acc se-link"/><path d="M246 96c0 30-40 30-86 40" pathLength="1" class="acc se-link"/>
    <path d="M100 170l24-14 22 6 24-16 22 4 26-12" pathLength="1" class="acc se-spark"/>
    <circle cx="218" cy="138" r="4" class="accf se-dot"/>
    ${label(160, 194, 'un seul historique')}`),
};

// Mini-scènes « Comment ça marche » (viewBox 0 0 120 80).
const mini = (body) => `<svg class="scene mini" viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
export const HOW = [
  mini(`${Array.from({ length: 15 }, (_, i) => `<rect x="${22 + (i % 5) * 16}" y="${12 + Math.floor(i / 5) * 18}" width="11" height="11" rx="3" class="${i === 7 ? 'acc hw-pick' : 'dim'}"/>`).join('')}<circle cx="59.5" cy="35.5" r="9" class="acc hw-ripple"/>`),
  mini(`<rect x="46" y="10" width="28" height="56" rx="6"/><circle cx="60" cy="38" r="5" class="accf hw-core"/><path d="M28 30c-4 5-4 11 0 16M20 24c-8 9-8 19 0 28M92 30c4 5 4 11 0 16M100 24c8 9 8 19 0 28" class="acc hw-wave"/>`),
  mini(`<path d="M14 62h92" class="dim"/><path d="M18 50l18-6 16 4 18-14 16 2 18-12" pathLength="1" class="acc hw-line"/><circle cx="86" cy="36" r="3.5" class="dim"/><circle cx="104" cy="24" r="4" class="accf hw-now"/><path d="M110 24v12" class="acc hw-delta"/>`),
];

// Carte des 15 domaines (accueil) : un anneau segmenté autour d'une silhouette.
// États : 'done' (mesuré ces 30 derniers jours), 'ready' (tests disponibles), 'soon' (en préparation).
// C'est une carte de couverture, pas une note : aucun segment n'a de valeur.
export function bodyMap(domains, stateOf) {
  const cx = 170;
  const cy = 170;
  const R = 150;
  const pt = (deg, r) => [f(cx + r * Math.cos((deg * Math.PI) / 180)), f(cy + r * Math.sin((deg * Math.PI) / 180))];
  const segs = domains.map((d, i) => {
    const a0 = -90 + i * 24 + 4.5;
    const a1 = a0 + 15;
    const [x0, y0] = pt(a0, R);
    const [x1, y1] = pt(a1, R);
    const [nx, ny] = pt(a0 + 7.5, R - 20);
    const st = stateOf(d);
    const arc = `M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}`;
    return `<a href="#/d/${d.id}" class="seg seg-${st}" aria-label="${d.name}" style="--i:${i}"><path d="${arc}" class="seg-hit"/><path d="${arc}" pathLength="1" class="seg-arc"/><text x="${nx}" y="${f(ny + 3)}" class="seg-num" text-anchor="middle">${String(d.number).padStart(2, '0')}</text></a>`;
  }).join('');
  const nodes = [[150, 130], [190, 130], [140, 170], [200, 170], [136, 206], [204, 206], [160, 190], [180, 190], [158, 228], [182, 228], [157, 254], [183, 254]]
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.6" class="bm-node" style="--i:${i}"/>`).join('');
  return `<svg class="body-map" viewBox="0 0 340 340" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Carte des 15 domaines KŌMØ">
    <defs>
      <clipPath id="bm-clip"><circle cx="${cx}" cy="${cy}" r="128"/></clipPath>
      <linearGradient id="bm-scan-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a1f" stop-opacity="0"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0.32"/></linearGradient>
      <radialGradient id="bm-core-g"><stop offset="0" stop-color="#ff5a1f" stop-opacity="0.28"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="120" fill="url(#bm-core-g)" stroke="none" class="bm-core"/>
    <circle cx="${cx}" cy="${cy}" r="128" class="bm-orbit" stroke-dasharray="1 7"/>
    ${segs}
    <g class="bm-spin"><circle cx="${cx}" cy="${cy - R}" r="3" class="bm-spark"/></g>
    <g class="bm-body" stroke-width="1.6">
      <circle cx="170" cy="104" r="13"/><path d="M164 117v7M176 117v7"/>
      <path d="M150 128q20-6 40 0l-4 58q-16 6-32 0z"/>
      <path d="M150 130l-10 40-4 36M190 130l10 40 4 36M160 190l-2 38-1 26M180 190l2 38 1 26"/>
      ${nodes}
      <circle cx="176" cy="146" r="3.2" class="bm-heart"/>
    </g>
    <g clip-path="url(#bm-clip)"><g class="bm-scan"><rect x="40" y="62" width="260" height="26" fill="url(#bm-scan-g)" stroke="none"/><path d="M40 88h260" class="bm-scan-line"/></g></g>
  </svg>`;
}
