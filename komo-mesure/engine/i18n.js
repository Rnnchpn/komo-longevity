// Langues de KŌMØ Mesure.
// Le français est la langue source : le code, les protocoles et les résultats enregistrés restent en français
// (un historique ne change pas de langue). La traduction se fait à l'affichage : chaque texte français
// a une clé courte (empreinte FNV-1a), et chaque langue fournit un fichier « clé traduction » (i18n/<langue>.txt).
// Les textes qui contiennent des nombres ou des noms (« 3 mesures retenues », « Accord donné le … »)
// passent par des gabarits (i18n/templates.txt) : « {0} mesures retenues » → « {0} valid measurements ».
// Rien n'est envoyé : les fichiers de langue sont servis avec l'app.

export const LANGS = [
  { code: 'fr', name: 'Français', locale: 'fr-FR' },
  { code: 'en', name: 'English', locale: 'en-GB' },
  { code: 'es', name: 'Español', locale: 'es-ES' },
  { code: 'it', name: 'Italiano', locale: 'it-IT' },
  { code: 'de', name: 'Deutsch', locale: 'de-DE' },
];
export const LANG_KEY = 'komo.mesure.lang';
const SOURCE = 'fr';
const ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];

export function normalize(s) {
  return String(s).replace(/\s+/g, ' ').trim();
}

// Empreinte FNV-1a 32 bits du texte normalisé, en 8 caractères hexadécimaux.
export function keyOf(s) {
  const text = normalize(s);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export const langOf = (code) => LANGS.find((l) => l.code === code) || LANGS[0];

// Langue choisie : ?lang= dans l'adresse (PULSE peut l'imposer), sinon le dernier choix, sinon celle du téléphone.
// Une langue de téléphone non prise en charge donne l'anglais.
export function pickLang({ search = '', stored = null, languages = [] } = {}) {
  const known = (c) => LANGS.some((l) => l.code === c);
  const fromUrl = new URLSearchParams(search).get('lang');
  if (fromUrl && known(fromUrl.slice(0, 2).toLowerCase())) return { code: fromUrl.slice(0, 2).toLowerCase(), remember: true };
  if (stored && known(stored)) return { code: stored, remember: false };
  for (const l of languages) {
    const c = String(l || '').slice(0, 2).toLowerCase();
    if (known(c)) return { code: c, remember: false };
  }
  return { code: languages.length ? 'en' : SOURCE, remember: false };
}

// Fichier de langue : une ligne par texte, « clé traduction ». Les retours à la ligne s'écrivent \n.
export function parseCatalog(text) {
  const map = new Map();
  for (const line of String(text).split('\n')) {
    if (line.length < 10 || line[0] === '#' || line[8] !== ' ') continue;
    map.set(line.slice(0, 8), line.slice(9).replace(/\\n/g, '\n'));
  }
  return map;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Gabarits français : « clé gabarit », par exemple « 1a2b3c4d {0} mesures retenues ».
export function parseTemplates(text) {
  const list = [];
  for (const [id, pattern] of parseCatalog(text)) {
    const parts = pattern.split(/\{\d+\}/);
    const order = [...pattern.matchAll(/\{(\d+)\}/g)].map((m) => Number(m[1]));
    const literal = parts.reduce((a, b) => (b.length > a.length ? b : a), '');
    const re = new RegExp(`^${parts.map(escapeRe).join('(.+?)')}$`, 's');
    list.push({ id, re, order, literal, weight: parts.join('').length });
  }
  // Le plus précis d'abord.
  return list.sort((a, b) => b.weight - a.weight);
}

// Traducteur : texte français → texte traduit (ou le texte d'origine s'il n'a pas de traduction).
export function createTranslator(catalog, templates = []) {
  const cache = new Map();
  const translate = (raw, depth = 0) => {
    const text = normalize(raw);
    if (!text || !/\p{L}.*\p{L}/su.test(text)) return raw;
    if (cache.has(text)) return pad(raw, cache.get(text));
    let out = catalog.get(keyOf(text));
    if (out === undefined && depth < 3) {
      for (const tpl of templates) {
        if (tpl.literal && !text.includes(tpl.literal)) continue;
        const m = tpl.re.exec(text);
        if (!m) continue;
        const target = catalog.get(tpl.id);
        if (target === undefined) continue;
        const values = {};
        tpl.order.forEach((k, i) => { values[k] = m[i + 1]; });
        out = target.replace(/\{(\d+)\}/g, (_, k) => (values[k] === undefined ? '' : normalize(translate(values[k], depth + 1))));
        break;
      }
    }
    // Libellés composés au point médian (« Sur un pied · 4 / 4 ») : chaque morceau est traduit à part.
    if (out === undefined && depth < 3 && text.includes(' · ')) {
      const parts = text.split(' · ').map((p) => normalize(translate(p, depth + 1)));
      if (parts.join(' · ') !== text) out = parts.join(' · ');
    }
    // Valeur suivie de son unité (« 4 lignes », « +0,5 pas/min ») : l'unité est traduite seule.
    if (out === undefined && depth < 3) {
      const m = /^([−+±-]?\d[\d.,\u202f\u00a0]*) (\p{L}.*)$/u.exec(text);
      if (m) {
        const unit = normalize(translate(m[2], depth + 1));
        if (unit !== m[2]) out = `${m[1]} ${unit}`;
      }
    }
    if (out === undefined) out = text;
    if (cache.size > 4000) cache.clear();
    cache.set(text, out);
    return pad(raw, out);
  };
  return translate;
}

// Garde les espaces autour du texte (« 72 », « bpm » se suivent dans le même paragraphe).
function pad(raw, out) {
  const s = String(raw);
  const lead = s.match(/^\s*/)[0];
  const trail = s.length > lead.length ? s.match(/\s*$/)[0] : '';
  return lead + out + trail;
}

// --- État de l'app ----------------------------------------------------------------
let current = langOf(SOURCE);
let translate = (s) => s;

export const lang = () => current.code;
export const locale = () => current.locale;
export const isSource = () => current.code === SOURCE;

// Traduit un texte français (ou un texte déjà assemblé à partir d'un gabarit).
export function t(text) {
  return isSource() ? text : translate(text);
}

// Assemble un gabarit français : fmt('{0} mesures retenues', 3) → « 3 mesures retenues » (traduit à l'affichage).
export function fmt(pattern, ...values) {
  return pattern.replace(/\{(\d+)\}/g, (_, k) => String(values[Number(k)] ?? ''));
}

// Pluriel à la française (0 et 1 au singulier), traduit ensuite par gabarit.
export function plural(n, one, many) {
  return fmt(n > 1 ? many : one, n);
}

export function setLang(code, storage = globalThis.localStorage) {
  try { storage?.setItem(LANG_KEY, langOf(code).code); } catch { /* stockage indisponible */ }
}

export async function init({
  search = globalThis.location?.search || '',
  storage = globalThis.localStorage,
  languages = globalThis.navigator?.languages || [globalThis.navigator?.language].filter(Boolean),
  fetchImpl = (...a) => globalThis.fetch(...a),
  base = new URL('../i18n/', import.meta.url),
} = {}) {
  let stored = null;
  try { stored = storage?.getItem(LANG_KEY); } catch { /* stockage indisponible */ }
  const picked = pickLang({ search, stored, languages });
  if (picked.remember) setLang(picked.code, storage);
  current = langOf(picked.code);
  if (!isSource()) {
    try {
      const [cat, tpl] = await Promise.all([`${current.code}.txt`, 'templates.txt'].map(async (f) => {
        const res = await fetchImpl(new URL(f, base));
        if (!res.ok) throw new Error(`${f} ${res.status}`);
        return res.text();
      }));
      translate = createTranslator(parseCatalog(cat), parseTemplates(tpl));
    } catch (err) {
      console.warn('[KŌMØ Mesure] langue indisponible, retour au français', err);
      current = langOf(SOURCE);
    }
  }
  if (globalThis.document) document.documentElement.lang = current.code;
  return current;
}

// --- Traduction de l'écran --------------------------------------------------------
// Tout texte ajouté à l'écran passe par le traducteur avant d'être affiché (les observateurs de mutation
// s'exécutent avant le rendu). Un élément marqué translate="no" (e-mail, valeurs saisies) n'est jamais traduit.
const written = new WeakMap();

function skip(node) {
  const el = node.nodeType === 1 ? node : node.parentElement;
  return !el || Boolean(el.closest('[translate="no"], script, style'));
}

function translateText(node) {
  const data = node.data;
  if (written.get(node) === data || skip(node)) return;
  const out = translate(data);
  written.set(node, out);
  if (out !== data) node.data = out;
}

function translateAttr(el, name) {
  const v = el.getAttribute(name);
  if (!v || written.get(el)?.[name] === v || skip(el)) return;
  const out = translate(v);
  written.set(el, { ...(written.get(el) || {}), [name]: out });
  if (out !== v) el.setAttribute(name, out);
}

function translateTree(node) {
  if (node.nodeType === 3) { translateText(node); return; }
  if (node.nodeType !== 1 || skip(node)) return;
  const walker = document.createTreeWalker(node, 1 | 4, {
    acceptNode: (n) => (n.nodeType === 1 && (n.getAttribute('translate') === 'no' || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') ? 2 : 1),
  });
  for (let n = walker.currentNode; n; n = walker.nextNode()) {
    if (n.nodeType === 3) translateText(n);
    else for (const a of ATTRS) if (n.hasAttribute(a)) translateAttr(n, a);
  }
}

export function observe(root = globalThis.document?.body) {
  if (isSource() || !root) return null;
  document.title = t(document.title);
  translateTree(root);
  const mo = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(translateTree);
      else if (m.type === 'characterData') translateText(m.target);
      else translateAttr(m.target, m.attributeName);
    }
  });
  mo.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  return mo;
}
