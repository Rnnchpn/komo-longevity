// Éléments d'interface partagés par les tests.
import { h, mount, sleep } from './dom.js';
import { LEVELS } from '../core/catalog.js';

export function screen(ctx, ...children) {
  return mount(ctx.el, h('div.run', children));
}

export const levelBadge = (level, small = false) =>
  h(`span.lvl.lvl-${level}${small ? '.sm' : ''}`, { title: LEVELS[level]?.text ?? '' }, small ? level : `Niveau ${level} · ${LEVELS[level]?.name ?? ''}`);

export function bigTimer() {
  const el = h('div.timer', '0');
  return { el, set(v) { el.textContent = v; } };
}

/** Barre de progression d'une phase chronométrée. */
export function progressBar() {
  const fill = h('i');
  const el = h('div.pbar', fill);
  return { el, set(p) { fill.style.width = `${Math.max(0, Math.min(100, p * 100))}%`; } };
}

/** Indicateur de niveau sonore (dBFS). */
export function levelMeter() {
  const fill = h('i');
  const el = h('div.meter', fill);
  return { el, set(db) { fill.style.width = `${Math.max(0, Math.min(100, ((db + 70) / 70) * 100))}%`; } };
}

/** Bouton qui renvoie une promesse résolue au clic. */
export function waitButton(label, cls = 'primary') {
  let resolve;
  const p = new Promise(r => { resolve = r; });
  const el = h('button.btn', { type: 'button', class: cls.replace(/\./g, ' '), onclick: () => resolve(true) }, label);
  return { el, clicked: p };
}

export async function waitClick(ctx, label, cls) {
  const b = waitButton(label, cls);
  ctx.el.querySelector('.run')?.append(h('div.actions', b.el));
  await Promise.race([b.clicked, aborted(ctx.signal)]);
}

export function aborted(signal) {
  return new Promise((_, reject) => {
    if (signal?.aborted) reject(new DOMException('Arrêté', 'AbortError'));
    signal?.addEventListener('abort', () => reject(new DOMException('Arrêté', 'AbortError')), { once: true });
  });
}

/** Affiche une consigne puis attend « Je suis prêt ». */
export async function instruction(ctx, title, lines, button = 'Je suis prêt') {
  screen(ctx, h('h2', title), h('ul.steps', lines.map(l => h('li', l))));
  await waitClick(ctx, button);
}

/** Compte à rebours visuel (et sonore si voice). */
export async function visualCountdown(ctx, n = 3, voice) {
  const t = bigTimer();
  screen(ctx, h('p.hint', 'Départ dans'), t.el);
  if (voice) await voice.countdown(n, i => t.set(i || 'Partez'), ctx.signal);
  else for (let i = n; i > 0; i--) { t.set(i); await sleep(1000, ctx.signal); }
}

/** Petit tracé en direct dans un canvas (signal défilant). */
export function liveTrace(height = 90) {
  const c = h('canvas.trace', { height, width: 600 });
  const data = [];
  return {
    el: c,
    push(v) { data.push(v); if (data.length > 300) data.shift(); },
    draw(color = getComputedStyle(c).color) {
      const ctx = c.getContext('2d'), w = c.width, hh = c.height;
      ctx.clearRect(0, 0, w, hh);
      if (data.length < 2) return;
      let lo = Infinity, hi = -Infinity;
      for (const v of data) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      const span = hi - lo || 1;
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath();
      data.forEach((v, i) => { const x = (i / 299) * w, y = hh - ((v - lo) / span) * (hh - 10) - 5; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
    }
  };
}

export const fmt = (v, d = 0) => (Number.isFinite(v) ? v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—');
