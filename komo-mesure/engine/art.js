// Icônes et illustrations animées KŌMØ (SVG au trait, couleur héritée, accent « signal »).
// Les animations sont en CSS (styles.css, classes .a-*) et respectent prefers-reduced-motion.

const svg = (body, vb = '0 0 48 48') => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  motion: svg('<circle cx="27" cy="8" r="3.5"/><path d="M24 15l-5 10 6 4-3 12M24 15l7 6 6-2M19 25l-7 3M25 29l8 10"/>'),
  cardiovascular: svg('<path d="M24 40S8 30 8 18a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 12-16 22-16 22z"/><path d="M12 24h7l3-5 4 9 3-4h7" class="ic-accent"/>'),
  metabolic: svg('<path d="M14 6c-3 8-3 14 0 18s3 12 0 18M34 6c3 8 3 14 0 18s-3 12 0 18"/><path d="M12 24h24" class="ic-accent"/>'),
  cognitive: svg('<path d="M18 40v-6c-5-2-9-7-9-13A14 14 0 0 1 37 19l3 7h-4v6a4 4 0 0 1-4 4h-4v4"/><circle cx="22" cy="19" r="3" class="ic-accent"/>'),
  neuromotor: svg('<path d="M18 26V10a3 3 0 0 1 6 0v12M24 20v-3a3 3 0 0 1 6 0v5M30 21a3 3 0 0 1 6 0v8c0 7-5 13-12 13-5 0-8-3-10-7l-4-8a3 3 0 0 1 5-3l3 4"/><path d="M8 8l4 4M6 16h5" class="ic-accent"/>'),
  respiratory: svg('<path d="M24 6v14M24 20c-3 0-5 3-9 3-5 0-7 6-7 12s3 7 7 7 7-3 9-9M24 20c3 0 5 3 9 3 5 0 7 6 7 12s-3 7-7 7-7-3-9-9"/>'),
  sleep: svg('<path d="M30 8a16 16 0 1 0 10 26A13 13 0 0 1 30 8z"/><path d="M34 12h6l-6 7h6" class="ic-accent"/>'),
  skin: svg('<ellipse cx="24" cy="23" rx="12" ry="16"/><circle cx="19" cy="21" r="1"/><circle cx="29" cy="21" r="1"/><path d="M20 30c2 2 6 2 8 0"/><circle cx="16" cy="27" r="2.5" class="ic-accent"/>'),
  vision: svg('<path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z"/><circle cx="24" cy="24" r="6" class="ic-accent"/>'),
  hearing: svg('<path d="M14 18a10 10 0 0 1 20 0c0 8-8 8-8 16a5 5 0 0 1-9 2"/><path d="M19 19a5 5 0 0 1 10 0"/><path d="M38 14c2 3 2 9 0 12M42 10c4 6 4 14 0 20" class="ic-accent"/>'),
  oral: svg('<path d="M14 10c-5 0-8 4-7 10 1 5 3 7 4 12 1 4 2 8 5 8s3-8 8-8 5 8 8 8 4-4 5-8c1-5 3-7 4-12 1-6-2-10-7-10-4 0-6 2-10 2s-6-2-10-2z"/><path d="M18 16h12" class="ic-accent"/>'),
  balance: svg('<circle cx="24" cy="8" r="3.5"/><path d="M24 12v14l-4 14M24 26l3 6M10 18h28" /><path d="M6 42h36" class="ic-accent"/>'),
  nutrition: svg('<path d="M10 24h28a14 14 0 0 1-28 0z"/><path d="M18 18c0-4 4-4 4-8M26 18c0-4 4-4 4-8" class="ic-accent"/>'),
  wellbeing: svg('<circle cx="24" cy="24" r="16"/><path d="M17 28c2 3 4 4 7 4s5-1 7-4"/><circle cx="18" cy="20" r="1.3"/><circle cx="30" cy="20" r="1.3"/><path d="M24 4v4M24 40v4M4 24h4M40 24h4" class="ic-accent"/>'),
  sensory: svg('<circle cx="16" cy="24" r="8"/><circle cx="16" cy="24" r="3" class="ic-accent"/><path d="M30 18a6 6 0 0 1 12 0c0 5-5 5-5 10a3 3 0 0 1-6 1"/>'),
};

// Illustrations des étapes de guidage (viewBox 0 0 240 180).
const art = (body) => `<svg class="art" viewBox="0 0 240 180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const phone = (x, y, w = 34, h = 62, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"${extra}/><path d="M${x + w / 2 - 5} ${y + 5}h10"/>`;


// Empreinte de pied vue de dessus (pour les positions d'équilibre).
const foot = (cx, cy, extra = '') => `<g${extra}><ellipse cx="${cx}" cy="${cy}" rx="12" ry="27"/><circle cx="${cx - 7}" cy="${cy - 33}" r="3"/><circle cx="${cx}" cy="${cy - 36}" r="3"/><circle cx="${cx + 7}" cy="${cy - 33}" r="3"/></g>`;

export const ART = {
  welcome: art(`<circle cx="120" cy="90" r="56" class="a-pulse-ring"/><circle cx="120" cy="90" r="38" class="a-pulse-ring d2"/>${phone(103, 59)}<circle cx="120" cy="96" r="7" class="accent-fill a-breathe"/>`),
  quiet: art(`<path d="M40 140h160"/><rect x="70" y="118" width="100" height="22" rx="4"/>${phone(103, 96, 34, 22)}<path d="M150 50c8 0 14 6 14 14M150 36c16 0 28 12 28 28" class="accent a-fade"/><path d="M60 60l14 14M74 60L60 74" class="a-fade d2"/>`),
  chair: art(`<path d="M150 40v100M150 96H96v44M150 96v44M96 96l-6 44"/><path d="M190 30v120" stroke-dasharray="4 6"/><circle cx="112" cy="46" r="10" class="a-rise"/><path d="M112 58v34h-28v42" class="a-rise"/><path d="M98 70h28" class="accent a-rise"/>`),
  chest: art(`<circle cx="120" cy="34" r="14"/><path d="M92 170V84c0-20 56-20 56 0v86"/><path d="M84 96l72 28M156 96l-72 28"/>${phone(106, 90, 28, 46, ' class="accent a-breathe"')}`),
  tape: art(`<path d="M30 130h180"/><path d="M50 122v16M190 122v16" class="accent"/><text x="120" y="158" fill="currentColor" stroke="none" font-size="16" text-anchor="middle">4 m</text><path d="M50 110h140" stroke-dasharray="3 6" class="a-dash"/><circle cx="58" cy="60" r="8" class="a-walk"/><path d="M58 70v24l-8 14M58 94l8 14" class="a-walk"/>`),
  walk: art(`<path d="M20 140h200"/><path d="M60 132v16M180 132v16" class="accent"/><g class="a-walk-across"><circle cx="70" cy="62" r="9"/><path d="M70 72v30l-10 26M70 102l10 26M70 82l-12 12M70 82l14 10"/></g>`),
  table: art(`<path d="M30 120h180M50 120v40M190 120v40"/>${phone(88, 70, 64, 40)}<circle cx="108" cy="90" r="7" class="accent a-tap"/><circle cx="132" cy="90" r="7" class="accent a-tap d2"/>`),
  finger: art(`${phone(96, 40, 48, 96)}<circle cx="132" cy="56" r="6" class="accent-fill a-flash"/><circle cx="118" cy="56" r="5"/><path d="M60 150c10-30 30-60 58-88 6-6 14 0 10 8l-16 28" class="a-press"/>`),
  face: art(`<ellipse cx="120" cy="88" rx="44" ry="58" stroke-dasharray="5 7" class="accent a-dash"/><ellipse cx="120" cy="90" rx="32" ry="42"/><circle cx="108" cy="84" r="2.5" fill="currentColor"/><circle cx="132" cy="84" r="2.5" fill="currentColor"/><path d="M110 110c6 5 14 5 20 0"/>`),
  light: art(`<circle cx="120" cy="40" r="16" class="accent a-breathe"/><path d="M120 10v8M120 62v8M90 40h8M142 40h8M99 19l6 6M135 55l6 6M141 19l-6 6M105 55l-6 6"/><ellipse cx="120" cy="128" rx="26" ry="34"/>`),
  noglasses: art(`<circle cx="94" cy="90" r="22"/><circle cx="146" cy="90" r="22"/><path d="M116 90h8M72 86l-16-6M168 86l16-6"/><path d="M60 150L180 30" class="accent"/>`),
  card: art(`<rect x="40" y="40" width="160" height="100" rx="8"/><rect x="58" y="62" width="104" height="66" rx="6" class="accent a-slide"/><path d="M70 80h20M70 92h40" class="a-slide"/>`),
  distance: art(`<circle cx="44" cy="80" r="16"/><path d="M60 80h12"/>${phone(160, 50, 34, 62)}<path d="M76 140h84" class="accent"/><path d="M76 134v12M160 134v12" class="accent"/><text x="118" y="164" fill="currentColor" stroke="none" font-size="15" text-anchor="middle">40 cm</text>`),
  eyecover: art(`<ellipse cx="120" cy="90" rx="40" ry="52"/><circle cx="104" cy="82" r="5" fill="currentColor"/><path d="M150 60c-10 0-20 8-22 24 4 10 12 16 22 16 10 0 16-10 16-20s-6-20-16-20z" class="accent a-cover"/>`),
  feet: art(`${foot(104, 100)}${foot(136, 100, ' class="accent"')}<path d="M40 150h160" stroke-dasharray="3 7"/>`),
  semitandem: art(`${foot(110, 112)}${foot(134, 76, ' class="accent a-slide"')}<path d="M40 160h160" stroke-dasharray="3 7"/>`),
  tandem: art(`${foot(120, 128)}${foot(120, 62, ' class="accent a-slide"')}<path d="M40 166h160" stroke-dasharray="3 7"/>`),
  oneleg: art(`<circle cx="120" cy="26" r="11"/><path d="M120 38v56M120 94l-4 60M120 94l18 22-12 14"/><path d="M100 58l20 10 20-10" class="accent"/>${phone(111, 52, 18, 26, ' class="accent"')}<path d="M70 158h100" stroke-dasharray="3 7"/><path d="M126 130l10 0" class="accent a-rise"/>`),
  arm: art(`<circle cx="62" cy="40" r="12"/><path d="M62 53v62l-10 46M62 115l10 46M62 70h86"/>${phone(148, 58, 22, 30, ' class="accent"')}<path d="M182 62c6 6 6 16 0 22M192 56c10 10 10 26 0 36" class="accent a-fade"/>`),
  grid: art(`<rect x="52" y="34" width="30" height="30" rx="6"/><rect x="128" y="22" width="30" height="30" rx="6" class="accent-fill a-flash"/><rect x="176" y="62" width="30" height="30" rx="6"/><rect x="90" y="84" width="30" height="30" rx="6"/><rect x="40" y="118" width="30" height="30" rx="6"/><rect x="150" y="120" width="30" height="30" rx="6" class="accent a-flash d2"/>`),
  choice: art(`<rect x="22" y="66" width="42" height="42" rx="8"/><rect x="74" y="66" width="42" height="42" rx="8"/><rect x="126" y="66" width="42" height="42" rx="8" class="accent"/><rect x="178" y="66" width="42" height="42" rx="8"/><path d="M137 77l20 20M157 77l-20 20" class="accent a-flash"/>`),
  voice: art(`<path d="M70 150c0-20 10-26 10-44 0-30 18-56 50-56 26 0 40 18 40 40l12 20-12 4v14c0 8-6 12-14 12h-12v10"/><path d="M178 96h6" /><path d="M196 80c8 10 8 26 0 36M208 70c14 16 14 40 0 56" class="accent a-fade"/>`),
  waist: art(`<path d="M86 20c-6 30-14 50-14 76s8 44 14 64M154 20c6 30 14 50 14 76s-8 44-14 64"/><ellipse cx="120" cy="92" rx="50" ry="12" class="accent a-breathe"/><path d="M170 92h34" class="accent"/><path d="M60 60l-14-6M180 60l14-6"/>`),
  measure: art(`<rect x="34" y="58" width="76" height="76" rx="18"/><circle cx="72" cy="96" r="13"/><path d="M110 112h100v20h-100"/><path d="M122 112v9M134 112v5M146 112v9M158 112v5M170 112v9M182 112v5M194 112v9" class="accent"/><path d="M110 112l-8 -6" class="a-slide"/>`),
  height: art(`<path d="M172 16v150M172 36h10M172 60h10M172 84h10M172 108h10M172 132h10M172 156h10"/><circle cx="120" cy="46" r="12"/><path d="M120 59v50l-10 52M120 109l10 52M120 72l-16 28M120 72l16 28"/><path d="M96 32h76" class="accent a-slide"/>`),
  swipe: art(`${phone(96, 30, 48, 96)}<text x="120" y="88" fill="currentColor" stroke="none" font-size="30" font-weight="700" text-anchor="middle">E</text><path d="M60 150h120M168 140l12 10-12 10" class="accent a-swipe"/>`),
};
