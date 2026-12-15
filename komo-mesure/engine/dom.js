// Petit utilitaire de construction du DOM, sans framework.

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'style' && typeof v === 'object') {
      // setProperty accepte aussi les variables CSS (--i), qu'Object.assign ignore.
      for (const [prop, val] of Object.entries(v)) el.style.setProperty(prop, String(val));
    }
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export function mount(root, ...nodes) {
  root.replaceChildren(...nodes.flat(Infinity).filter(Boolean));
  root.scrollTop = 0;
  globalThis.scrollTo?.(0, 0);
}

// Attend un clic sur l'un des boutons ; renvoie la valeur associée.
// onPick est appelé dans le geste de l'utilisateur (nécessaire pour les permissions iOS).
export function choose(container, options, onPick = null) {
  return new Promise((resolve) => {
    const row = h('div', { class: 'actions' },
      options.map((o) => h('button', {
        class: o.primary ? 'btn btn-primary' : 'btn',
        type: 'button',
        onclick: () => { if (onPick) onPick(o.value); resolve(o.value); },
      }, o.label)));
    container.append(row);
  });
}

// Les nombres suivent la langue choisie (virgule ou point décimal).
let numberLocale = 'fr-FR';
export function setNumberLocale(locale) { numberLocale = locale || 'fr-FR'; }

export function formatNumber(value, digits = 0, locale = numberLocale) {
  if (!Number.isFinite(value)) return '—';
  return value.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
