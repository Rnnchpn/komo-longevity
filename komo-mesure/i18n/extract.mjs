// Extraction des textes français de l'app (outil de développement et test de couverture des traductions).
// Lit le code source, relève chaque chaîne et chaque gabarit (`… ${x} …` devient « … {0} … »),
// et ne garde que ce qui s'affiche ou se dit à l'utilisateur. Aucune dépendance.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { keyOf, normalize } from '../engine/i18n.js';

export const APP_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SOURCES = [
  'app.js',
  'engine/ui.js', 'engine/art.js', 'engine/scenes.js', 'engine/evidence.js', 'engine/account.js',
  'engine/camera.js', 'engine/optotype.js', 'engine/ppg.js', 'engine/motion.js', 'engine/image.js', 'engine/audio.js',
  'engine/signature.js',
  'modules/index.js', 'modules/skin.js', 'modules/vision-acuity.js', 'modules/vision-contrast.js', 'modules/vision-ui.js',
  'modules/heart-rate.js', 'modules/sit-to-stand.js', 'modules/gait-speed.js', 'modules/balance.js', 'modules/tapping.js',
  'modules/tremor.js', 'modules/reaction.js', 'modules/choice-reaction.js', 'modules/spatial-span.js', 'modules/voice-mpt.js',
  'modules/waist-height.js',
];

// Mots qui ressemblent à du texte mais n'en sont pas (codes, touches, marque, en-têtes).
const IGNORE = new Set([
  'KŌMØ', 'KŌMØ Mesure', 'PULSE', 'px', 'ms', 'Escape', 'Enter', 'Content-Type', 'Authorization', 'Bearer', 'POST', 'GET', 'Range', 'Prefer',
  'DeviceMotionEvent', 'AudioContext', 'IntersectionObserver', 'Infinity', 'NaN', 'JSON', 'Date', 'Promise', 'Map', 'Set',
]);

// Mots seuls affichés tels quels (unités, côtés, teintes) : trop courts pour être reconnus comme du texte.
const ALLOW = new Set([
  'disponibles', 'clair', 'mat', 'brun', 'lignes', 'ligne', 'debout',
  'pas', 'touches', 'distance', 'pas/min', 'img/s',
]);

const LETTERS = /[A-Za-zÀ-ÖØ-öø-ÿŒœ]/g;

function decodeEscape(src, i) {
  const c = src[i + 1];
  const simple = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0' };
  if (c in simple) return [simple[c], 2];
  if (c === '\n') return ['', 2];
  if (c === 'x') return [String.fromCharCode(parseInt(src.slice(i + 2, i + 4), 16)), 4];
  if (c === 'u' && src[i + 2] === '{') {
    const end = src.indexOf('}', i);
    return [String.fromCodePoint(parseInt(src.slice(i + 3, end), 16)), end - i + 1];
  }
  if (c === 'u') return [String.fromCharCode(parseInt(src.slice(i + 2, i + 6), 16)), 6];
  return [c, 2];
}

const KEYWORDS = new Set(['return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void', 'throw', 'else', 'do', 'instanceof', 'yield', 'await']);

// Toutes les chaînes du code : [{ text, template }]. Les gabarits gardent leurs trous en {0}, {1}…
export function scanStrings(src) {
  const found = [];
  const stack = [];
  const calls = []; // fonction appelée autour de chaque parenthèse ouverte : label('tour de taille')
  let i = 0;
  let prev = 'punct';
  let word = '';
  const callee = () => calls[calls.length - 1] || null;
  const n = src.length;
  const finishTpl = (b) => {
    const text = b.chunks.map((s, k) => (k ? `{${k - 1}}${s}` : s)).join('');
    found.push({ text, template: b.chunks.length > 1, callee: b.callee });
  };
  const readTpl = (b) => {
    let cur = '';
    while (i < n) {
      const c = src[i];
      if (c === '\\') { const [v, len] = decodeEscape(src, i); cur += v; i += len; continue; }
      if (c === '`') { i += 1; b.chunks.push(cur); finishTpl(b); prev = 'str'; return; }
      if (c === '$' && src[i + 1] === '{') { i += 2; b.chunks.push(cur); stack.push(b); prev = 'punct'; return; }
      cur += c; i += 1;
    }
  };
  while (i < n) {
    const c = src[i];
    if (/\s/.test(c)) { i += 1; continue; }
    if (c === '/' && src[i + 1] === '/') { const e = src.indexOf('\n', i); i = e < 0 ? n : e; continue; }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
    if (c === '"' || c === "'") {
      let cur = '';
      i += 1;
      while (i < n && src[i] !== c) {
        if (src[i] === '\\') { const [v, len] = decodeEscape(src, i); cur += v; i += len; } else { cur += src[i]; i += 1; }
      }
      i += 1;
      found.push({ text: cur, template: false, callee: callee() });
      prev = 'str';
      continue;
    }
    if (c === '`') { i += 1; readTpl({ chunks: [], callee: callee() }); continue; }
    if (c === '(') { calls.push(prev === 'id' ? word : null); i += 1; prev = 'punct'; continue; }
    if (c === ')') { calls.pop(); i += 1; prev = ')'; continue; }
    if (c === '{') { stack.push('{'); i += 1; prev = 'punct'; continue; }
    if (c === '}') {
      i += 1;
      const top = stack.pop();
      if (top && top !== '{') { readTpl(top); continue; }
      prev = 'punct';
      continue;
    }
    if (c === '/') {
      if (prev === 'id' || prev === ')' || prev === 'str') { i += 1; prev = 'punct'; continue; }
      // Expression régulière : jusqu'au / fermant, hors classes [...].
      i += 1;
      let inClass = false;
      while (i < n) {
        const d = src[i];
        if (d === '\\') { i += 2; continue; }
        if (d === '[') inClass = true;
        else if (d === ']') inClass = false;
        else if (d === '/' && !inClass) break;
        i += 1;
      }
      i += 1;
      while (i < n && /[a-z]/.test(src[i])) i += 1;
      prev = 'id';
      continue;
    }
    if (/[\w$]/.test(c)) {
      let j = i;
      while (j < n && /[\w$]/.test(src[j])) j += 1;
      word = src.slice(i, j);
      i = j;
      prev = KEYWORDS.has(word) ? 'punct' : 'id';
      continue;
    }
    if (c === ']') { i += 1; prev = ')'; continue; }
    i += 1;
    prev = 'punct';
  }
  return found;
}

// Référence scientifique : « Auteurs (année). Titre… ». Avant l'année, seulement des noms et des initiales,
// jamais une phrase (« …sont ceux de NICE (2025). » reste un texte à traduire).
const AUTHOR_WORDS = new Set(['et', 'al', 'de', 'den', 'der', 'van', 'von', 'da', 'di', 'le']);
export function isCitation(s) {
  const m = /\(\d{4}[a-z]?\)\./.exec(s);
  if (!m) return false;
  const words = s.slice(0, m.index).match(/\p{L}+/gu) || [];
  return words.every((w) => !/^\p{Ll}{2,}$/u.test(w) || AUTHOR_WORDS.has(w));
}

// Ce texte s'affiche-t-il à l'utilisateur ? (classes : les classes CSS de styles.css, pour écarter « muted small center »)
export function isUserText(raw, classes = new Set()) {
  const template = /\{\d+\}/.test(raw);
  const s = normalize(raw.replace(/\{\d+\}/g, ' '));
  if (ALLOW.has(s)) return true;
  if (!s || IGNORE.has(s) || /^\[/.test(s)) return false;
  // Gabarit dont le texte fixe est un seul mot : « {0} tests », « {0} faits ».
  if (template && /^[a-zà-ÿ’']{2,}$/i.test(s) && !classes.has(s)) return true;
  if (s.split(' ').every((w) => classes.has(w))) return false;
  if (/\d(px|%|deg|rem|em)\b/.test(s) || /\.(json|js|txt|png|css|html)$/.test(s) || /=["']/.test(s)) return false;
  const letters = (s.match(LETTERS) || []).length;
  if (letters < 2) return false;
  if (/^(https?:|\.\.?\/|#\/|\/|data:|blob:|sb-|komo\.)/.test(s)) return false;
  if (/\b[a-zA-Z-]+\(/.test(s) && !/\s\(/.test(s)) return false; // fonctions CSS : var(, rgba(, scaleX(
  if (isCitation(s)) return false; // références scientifiques (auteurs, année, revue) : citées telles quelles
  if (/^\(?[a-z-]+:\s/.test(s)) return false; // requête média
  if (letters / s.replace(/\s/g, '').length < 0.5) return false; // tracés SVG, nombres
  const accent = /[À-ÖØ-öø-ÿŒœ’«»]/.test(s);
  if (!/\s/.test(s)) {
    if (accent) return true;
    return /^[A-Z][a-z]+(-[a-z]+)?[.…!?:]?$/.test(s);
  }
  const words = s.split(' ');
  if (!accent && words.every((w) => /^[a-z0-9_-]+$/.test(w)) && words.some((w) => /[-_]/.test(w))) return false; // classes CSS
  return true;
}

// Textes extraits d'un balisage (SVG des illustrations) : le contenu des balises seulement.
function markupTexts(s) {
  const out = [];
  for (const m of s.matchAll(/>([^<>]+)</g)) out.push(m[1]);
  return out;
}

// Fonctions dont les arguments texte sont toujours affichés ou dits.
const SHOWN = new Set(['label', 'letters', 't', 'fmt', 'plural', 'say', 'speak']);

export function extractFrom(src, classes = new Set()) {
  const out = [];
  for (const { text, callee } of scanStrings(src)) {
    const pieces = /<[a-z][^>]*>/i.test(text) ? markupTexts(text) : [text];
    for (const p of pieces) {
      const norm = normalize(p);
      const shown = SHOWN.has(callee) && /\p{L}.*\p{L}/su.test(norm) && !norm.split(' ').every((w) => classes.has(w));
      if (!shown && !isUserText(norm, classes)) continue;
      const tpl = /\{\d+\}/.test(norm);
      out.push({ text: norm, template: tpl });
    }
  }
  return out;
}

// Tous les textes de l'app, sans doublon, dans l'ordre d'apparition : [{ id, text, template, file }].
export async function extractAll(dir = APP_DIR) {
  const seen = new Map();
  const css = await readFile(join(dir, 'styles.css'), 'utf8');
  const classes = new Set([...css.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]));
  for (const file of SOURCES) {
    const src = await readFile(join(dir, file), 'utf8');
    for (const { text, template } of extractFrom(src, classes)) {
      const id = keyOf(text);
      if (!seen.has(id)) seen.set(id, { id, text, template, file });
    }
  }
  return [...seen.values()];
}
