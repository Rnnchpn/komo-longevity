// Interface commune aux tests de vision : calibrage par une carte, consignes, planche et réponses.

import { CARD_MM, eSvg, loadCalibration, saveCalibration } from '../engine/optotype.js';
import { ART } from '../engine/art.js';

const TOWARD = { right: 'vers la droite', left: 'vers la gauche', up: 'vers le haut', down: 'vers le bas' };
const fmtDate = (iso) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

// Écran de consigne dans l'écran de mesure : illustration, titre, texte, un ou deux boutons.
export function liveStep(ctx, { art, title, text, ok = 'Continuer', alt = null, say = null }) {
  const { h, stage } = ctx;
  return new Promise((resolve) => {
    const pic = h('div', { class: 'live-art' });
    pic.innerHTML = ART[art] || '';
    stage.replaceChildren(h('div', { class: 'live-step' },
      pic,
      h('h2', { class: 'live-h' }, title),
      text ? h('p', { class: 'lead muted' }, text) : null,
      h('div', { class: 'live-actions' },
        alt ? h('button', { class: 'btn', type: 'button', onclick: () => resolve('alt') }, alt) : null,
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => resolve('ok') }, ok))));
    if (say) ctx.say(say);
  });
}

// Calibrage : la carte posée debout contre l'écran, on fait coïncider sa largeur (petit côté, 53,98 mm).
export async function calibrate(ctx, { force = false } = {}) {
  const { h, stage } = ctx;
  const saved = loadCalibration();
  if (saved && !force) {
    const keep = await liveStep(ctx, {
      art: 'card',
      title: 'Écran déjà calibré',
      text: `Calibrage enregistré le ${fmtDate(saved.at)} pour cet écran.`,
      ok: 'Garder ce calibrage',
      alt: 'Recalibrer',
    });
    if (keep === 'ok') return saved;
  }
  const narrow = (globalThis.innerWidth || 400) < 600;
  let pxPerMm = saved?.pxPerMm || (narrow ? 6.0 : 4.5);
  const maxPx = Math.min((globalThis.innerWidth || 400) - 36, 640);
  const box = h('div', { class: 'calib-card' }, h('span', { class: 'calib-label' }, 'Carte ici'));
  const out = h('span', { class: 'mono calib-value' });
  const range = h('input', { type: 'range', class: 'calib-range', min: 3, max: (maxPx / CARD_MM.short).toFixed(2), step: 0.005, value: pxPerMm, 'aria-label': 'Largeur du cadre' });
  const paint = () => {
    const w = pxPerMm * CARD_MM.short;
    box.style.width = `${w}px`;
    box.style.height = `${Math.min(pxPerMm * 42, 260)}px`;
    box.style.borderTopLeftRadius = box.style.borderTopRightRadius = `${pxPerMm * CARD_MM.radius}px`;
    out.textContent = `${(w / pxPerMm).toFixed(1)} mm · ${pxPerMm.toFixed(2)} px/mm`;
    range.value = pxPerMm;
  };
  const nudge = (d) => { pxPerMm = Math.max(3, Math.min(Number(range.max), pxPerMm + d)); paint(); };
  range.addEventListener('input', () => { pxPerMm = Number(range.value); paint(); });
  paint();
  ctx.say('Posez la carte debout contre l’écran, et ajustez le cadre à sa largeur.');
  return new Promise((resolve) => {
    stage.replaceChildren(h('div', { class: 'calib' },
      h('p', { class: 'calib-text' }, 'Posez la carte ', h('b', {}, 'debout'), ' contre l’écran, calée dans le coin en haut à gauche du cadre. Ajustez jusqu’à ce que le cadre ait exactement la largeur de la carte.'),
      box,
      h('div', { class: 'calib-controls' },
        h('button', { class: 'round-btn', type: 'button', 'aria-label': 'Réduire', onclick: () => nudge(-0.02) }, '−'),
        range,
        h('button', { class: 'round-btn', type: 'button', 'aria-label': 'Agrandir', onclick: () => nudge(0.02) }, '+')),
      out,
      h('button', { class: 'btn btn-primary btn-block', type: 'button', onclick: () => resolve(saveCalibration(pxPerMm)) }, 'La largeur correspond')));
  });
}

// Planche blanche + croix de réponse. Réponse par flèche, glissé du doigt sur la planche ou clavier.
export function chartUI(ctx, { title }) {
  const { h, stage } = ctx;
  const glyph = h('div', { class: 'chart-glyph' });
  const chart = h('div', { class: 'chart', role: 'img' }, glyph);
  const label = h('span', { class: 'chart-title' }, title);
  const bar = h('span', { class: 'chart-bar' }, h('i', {}));
  const btn = (dir, txt) => h('button', { class: `pad-btn pad-${dir}`, type: 'button', 'data-dir': dir, 'aria-label': dir === 'none' ? 'Je ne sais pas' : TOWARD[dir] }, txt);
  const pad = h('div', { class: 'pad' }, btn('up', '↑'), btn('left', '←'), btn('none', '?'), btn('right', '→'), btn('down', '↓'));
  stage.replaceChildren(h('div', { class: 'chart-wrap' }, h('div', { class: 'chart-head' }, label, bar), chart, pad));

  let pending = null;
  const fire = (ans, el) => {
    if (!pending) return;
    const p = pending;
    pending = null;
    if (el) { el.classList.add('pressed'); setTimeout(() => el.classList.remove('pressed'), 160); }
    ctx.vibrate(8);
    p(ans);
  };
  pad.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => fire(b.dataset.dir, b)));
  let start = null;
  chart.addEventListener('pointerdown', (e) => { start = { x: e.clientX, y: e.clientY }; });
  chart.addEventListener('pointerup', (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    start = null;
    if (Math.hypot(dx, dy) < 36) return;
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    fire(dir, pad.querySelector(`[data-dir="${dir}"]`));
  });
  const keys = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', ' ': 'none' };
  const onKey = (e) => { if (keys[e.key]) { e.preventDefault(); fire(keys[e.key], pad.querySelector(`[data-dir="${keys[e.key]}"]`)); } };
  document.addEventListener('keydown', onKey);

  return {
    chart,
    show(dir, sizePx, fill = '#000') {
      glyph.innerHTML = eSvg(dir, sizePx, fill);
      glyph.classList.remove('off');
    },
    blank() { glyph.classList.add('off'); },
    setTitle(t) { label.textContent = t; },
    progress(k) { bar.firstChild.style.transform = `scaleX(${Math.max(0, Math.min(1, k))})`; },
    flash(kind) {
      chart.classList.remove('good', 'miss');
      void chart.offsetWidth;
      chart.classList.add(kind);
    },
    wait() { return new Promise((r) => { pending = r; }); },
    close() { document.removeEventListener('keydown', onKey); },
  };
}

// Trois essais d'entraînement en grand, avec retour, pour apprendre le geste.
export async function practice(ctx, ui, sizePx, n = 3) {
  const dirs = ['right', 'up', 'left', 'down'].sort(() => Math.random() - 0.5).slice(0, n);
  ui.setTitle('Entraînement');
  for (let i = 0; i < dirs.length; i += 1) {
    ui.progress(i / dirs.length);
    ui.show(dirs[i], sizePx);
    const ans = await ui.wait();
    ui.flash(ans === dirs[i] ? 'good' : 'miss');
    ui.setTitle(ans === dirs[i] ? 'Bien vu' : `Il pointait ${TOWARD[dirs[i]]}`);
    ui.blank();
    await ctx.wait(650);
  }
  ui.progress(1);
}
