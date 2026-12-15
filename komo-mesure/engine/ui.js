// Composants communs de l'écran de mesure : tous les tests parlent le même langage visuel.
// - liveStep : une consigne illustrée et un ou deux boutons ;
// - prepare : un temps pour se mettre en position, avec un anneau qui se vide ;
// - countdown : 3, 2, 1, départ (voix, son, vibration) ; renvoie l'instant du départ ;
// - liveStatus : un titre, un grand chiffre, une barre de progression, une consigne et des boutons pendant la mesure.

import { ART } from './art.js';

function artBox(h, name, cls = 'live-art') {
  const pic = h('div', { class: cls });
  pic.innerHTML = ART[name] || '';
  return pic;
}

export function liveStep(ctx, { art, title, text, ok = 'Continuer', alt = null, say = null }) {
  const { h, stage } = ctx;
  return new Promise((resolve) => {
    stage.replaceChildren(h('div', { class: 'live-step' },
      art ? artBox(h, art) : null,
      h('h2', { class: 'live-h' }, title),
      text ? h('p', { class: 'lead muted' }, text) : null,
      h('div', { class: 'live-actions' },
        alt ? h('button', { class: 'btn', type: 'button', onclick: () => resolve('alt') }, alt) : null,
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => resolve('ok') }, ok))));
    if (say) ctx.say(say);
  });
}

const RING = (r = 54) => `<svg viewBox="0 0 120 120" class="count-ring" aria-hidden="true"><circle cx="60" cy="60" r="${r}" class="count-track"/><circle cx="60" cy="60" r="${r}" class="count-arc" pathLength="100"/></svg>`;

export async function prepare(ctx, { seconds = 4, title, text, art = null, say = null }) {
  const { h, stage } = ctx;
  const num = h('span', { class: 'count-num' }, String(seconds));
  const dial = h('div', { class: 'count prepare' }, num);
  dial.insertAdjacentHTML('afterbegin', RING());
  const arc = dial.querySelector('.count-arc');
  arc.style.transition = 'none';
  arc.style.strokeDashoffset = '0';
  stage.replaceChildren(h('div', { class: 'live-step' }, art ? artBox(h, art, 'live-art small') : null, h('h2', { class: 'live-h' }, title), text ? h('p', { class: 'lead muted' }, text) : null, dial));
  if (say) ctx.say(say);
  void arc.getBoundingClientRect?.();
  arc.style.transition = `stroke-dashoffset ${seconds}s linear`;
  arc.style.strokeDashoffset = '100';
  for (let s = seconds; s > 0; s -= 1) {
    num.textContent = String(s);
    await ctx.wait(1000);
  }
}

export async function countdown(ctx, { from = 3, go = 'Partez' } = {}) {
  const { h, stage } = ctx;
  const num = h('span', { class: 'count-num' });
  const dial = h('div', { class: 'count' }, num);
  dial.insertAdjacentHTML('afterbegin', RING());
  stage.replaceChildren(h('div', { class: 'live-step' }, dial));
  for (let n = from; n > 0; n -= 1) {
    num.textContent = String(n);
    num.classList.remove('tick');
    void num.offsetWidth;
    num.classList.add('tick');
    ctx.say(String(n));
    ctx.beep(660, 90);
    await ctx.wait(1000);
  }
  num.textContent = go;
  num.classList.add('go');
  dial.classList.add('go');
  ctx.beep(1040, 250);
  ctx.vibrate(120);
  return performance.now();
}

export function liveStatus(ctx, { title = '', big = '', unit = '', hint = '', actions = [], bar = false } = {}) {
  const { h, stage } = ctx;
  const bigEl = h('span', { class: 'status-big' }, big);
  const unitEl = h('span', { class: 'status-unit' }, unit);
  const hintEl = h('p', { class: 'status-hint' }, hint);
  const fill = h('span', {});
  stage.replaceChildren(h('div', { class: 'live-status' },
    title ? h('p', { class: 'status-title' }, title) : null,
    h('div', { class: 'status-value' }, bigEl, unitEl),
    bar ? h('div', { class: 'status-bar', 'aria-hidden': 'true' }, fill) : null,
    hintEl,
    actions.length ? h('div', { class: 'live-actions' }, actions) : null));
  return {
    set(value, u = null) {
      bigEl.textContent = value;
      if (u !== null) unitEl.textContent = u;
      bigEl.classList.remove('bump');
      void bigEl.offsetWidth;
      bigEl.classList.add('bump');
    },
    hint(text) { hintEl.textContent = text; },
    progress(frac) { fill.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`; },
  };
}

// Progression essai par essai, comme les meilleurs tests de réaction : un point par essai, rempli selon l'issue
// (ok, err : mauvaise case, early : trop tôt, miss : manqué). Le temps de l'essai s'affiche aussitôt après.
export function trialDots(h, n) {
  // Au-delà de 12 essais, deux rangées égales plutôt qu'un point orphelin à la ligne.
  const cols = n > 12 ? Math.ceil(n / 2) : n;
  const el = h('div', { class: 'trial-dots', 'aria-hidden': 'true', style: { '--cols': cols } }, Array.from({ length: n }, () => h('i')));
  return { el, mark(i, kind) { const d = el.children[i]; if (d) d.className = kind; } };
}
