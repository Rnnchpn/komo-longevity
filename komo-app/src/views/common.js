// Éléments communs des pages.
import { h } from '../ui/dom.js';
import { levelBadge, fmt } from '../ui/kit.js';
import { KINDS } from '../core/catalog.js';
import { lastOf } from '../app/state.js';
import { metricValue, showValue, dateFr } from '../ui/format.js';

export const go = hash => { location.hash = hash; };
export const back = () => (history.length > 1 ? history.back() : go('#/'));

export function top(title, { backTo } = {}) {
  return h('header.top',
    backTo !== undefined ? h('button.back', { type: 'button', onclick: () => (backTo ? go(backTo) : back()) }, '‹ Retour') : h('a.brand', { href: '#/' }, 'KŌMØ'),
    title ? h('span.hint', title) : null
  );
}

export const minutes = m => (m < 1 ? '< 1 min' : `${Math.round(m)} min`);

/** Tuile d'un test, avec la dernière valeur de son indicateur principal. */
export function testTile(def) {
  const last = lastOf(def.id);
  const pm = def.metrics.find(m => m.primary);
  const v = last ? metricValue(pm, last.values) : null;
  return h('a.tile', { href: `#/test/${def.id}` },
    h('h3', def.title),
    h('p', def.short),
    h('div.meta', levelBadge(def.level, true), h('span', KINDS[def.kind]), h('span', `· ${minutes(def.minutes)}`)),
    last ? h('div.last', `${pm.label} : ${showValue(pm, v)} ${pm.unit ?? ''}`, h('span.hint', ` · ${dateFr(last.startedAt)}`)) : null
  );
}

export const disclaimer = () => h('p.hint', 'KŌMØ n’est pas un dispositif médical : les résultats ne constituent ni un diagnostic ni un avis médical. En cas de symptôme ou d’inquiétude, consultez un professionnel de santé.');

export { fmt };
