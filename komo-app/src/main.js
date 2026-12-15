// Point d'entrée : routeur par fragment (#/…), onglets, premier lancement.
import './styles.css';
import { h, mount } from './ui/dom.js';
import { registerAll } from './tests/index.js';
import { state, loadState } from './app/state.js';
import { persist } from './core/store.js';
import * as pages from './views/pages.js';
import * as planViews from './views/plan.js';
import * as settingsViews from './views/settings.js';

registerAll();

const ROUTES = [
  [/^#?\/?$/, () => pages.home(), 'home'],
  [/^#\/plans$/, () => planViews.plans(), 'plans'],
  [/^#\/plan\/([\w.-]+)$/, m => planViews.plan(m[1]), 'plans'],
  [/^#\/session\/([\w-]+)$/, m => planViews.sessionPage(m[1]), 'plans'],
  [/^#\/domain\/([\w-]+)$/, m => pages.domain(m[1]), 'home'],
  [/^#\/test\/([\w.-]+)$/, m => pages.test(m[1]), 'home'],
  [/^#\/result\/([\w-]+)$/, m => pages.result(m[1]), 'track'],
  [/^#\/track$/, () => pages.track(), 'track'],
  [/^#\/settings$/, () => settingsViews.settings(), 'settings'],
  [/^#\/status$/, () => settingsViews.status(), 'settings'],
  [/^#\/report$/, () => settingsViews.report(), 'settings'],
  [/^#\/welcome$/, () => settingsViews.onboarding(), null]
];

const TABS = [['home', '#/', 'Découvrir'], ['plans', '#/plans', 'Évaluer'], ['track', '#/track', 'Suivre'], ['settings', '#/settings', 'Réglages']];
const app = document.getElementById('app');
const tabs = h('nav.tabs', TABS.map(([id, href, label]) => h('a', { href, 'data-tab': id }, label)));
document.body.append(tabs);

async function route() {
  const hash = location.hash || '#/';
  if (!state.consent && hash !== '#/welcome') { location.replace('#/welcome'); return; }
  let found = null;
  for (const [re, view, tab] of ROUTES) { const m = hash.match(re); if (m) { found = [view, m, tab]; break; } }
  const [view, m, tab] = found ?? [() => pages.notFound(), null, null];
  let content;
  try { content = await view(m); } catch (e) { console.error(e); content = [h('h1', 'Erreur'), h('p.notice.bad', e.message)]; }
  mount(app, ...[content].flat());
  tabs.hidden = tab === null;
  for (const a of tabs.children) a.classList.toggle('on', a.dataset.tab === tab);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
loadState().then(() => { if (state.consent) persist(); route(); });

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
