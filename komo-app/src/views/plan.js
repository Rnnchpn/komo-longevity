// Parcours guidés : Quick Check, Bilan KŌMØ, Bilan étendu. Les tests s'enchaînent dans un même écran plein.
import { h, mount } from '../ui/dom.js';
import { levelBadge } from '../ui/kit.js';
import { PLANS, DOMAINS, planMinutes, testById, domainById } from '../core/catalog.js';
import { put, get, uid } from '../core/store.js';
import { resultById } from '../app/state.js';
import { runTest, unlockForTests, blocker, overlay, errorScreen } from '../app/run.js';
import { metricValue, showValue, dateTimeFr } from '../ui/format.js';
import { top, go, minutes, disclaimer } from './common.js';

export function plan(id) {
  const p = PLANS[id];
  if (!p) return [top(null, { backTo: '#/' }), h('h1', 'Parcours introuvable')];
  const defs = p.tests.map(testById);
  const start = h('button.btn.accent.big', { type: 'button', onclick: () => { unlockForTests(defs); runPlan(p, defs); } }, 'Commencer le parcours');
  const needs = new Set(defs.flatMap(d => d.needs ?? []));
  return [
    top('Évaluer', { backTo: '#/' }),
    h('h1', p.name),
    h('p', p.text),
    window.isSecureContext ? null : h('p.notice.bad', 'Cette page n’est pas servie en HTTPS : caméra, micro et capteurs de mouvement sont bloqués par le navigateur. Les tests concernés seront passés.'),
    h('p.hint', `${defs.length} tests · environ ${planMinutes(p)} minutes (objectif ${p.target}, à vérifier sur de vrais utilisateurs). Vous pouvez passer un test à tout moment.`),
    h('div.tile', h('h3', 'À prévoir'), h('ul.steps', [
      needs.has('chair') ? h('li', 'Une chaise stable sans accoudoirs.') : null,
      needs.has('space') ? h('li', 'Un couloir de 5 mètres, avec un repère à 4 mètres.') : null,
      needs.has('stand') ? h('li', 'Un support pour poser le téléphone debout (ou des livres), à hauteur de hanche.') : null,
      needs.has('torch') ? h('li', 'Le flash de l’appareil (pouls) ; sinon une lampe.') : null,
      needs.has('headphones') ? h('li', 'Un casque ou des écouteurs.') : null,
      needs.has('calibration') ? h('li', 'Une carte au format bancaire pour calibrer l’écran.') : null,
      h('li', 'Un endroit calme, sans être dérangé.')
    ])),
    h('div.actions', start),
    h('div.section-title', 'Étapes'),
    h('div.card-list', defs.map((d, i) => h('a.tile', { href: `#/test/${d.id}` }, h('h3', `${i + 1}. ${d.title}`), h('div.meta', levelBadge(d.level, true), h('span', domainById(d.domain).short), h('span', `· ${minutes(d.minutes)}`))))),
    disclaimer()
  ];
}

function choose(ov, content, buttons) {
  if (ov.ac.signal.aborted) ov.ac = new AbortController();
  return new Promise(resolve => {
    ov.ac.signal.addEventListener('abort', () => resolve('quit'), { once: true });
    mount(ov.stage, h('div.run', content, h('div.actions', buttons.map(([label, value, cls, now]) => h(`button.btn.${cls ?? 'ghost'}`, { type: 'button', onclick: () => { now?.(); resolve(value); } }, label)))));
  });
}

async function runPlan(p, defs) {
  const ov = overlay(p.name);
  const session = { id: uid(), planId: p.id, startedAt: new Date().toISOString(), results: [], skipped: [] };
  let quit = false;
  for (let i = 0; i < defs.length && !quit; i++) {
    const def = defs[i];
    // Prérequis
    let b = blocker(def);
    if (b === 'requires' || b === 'https') { session.skipped.push(def.id); continue; }
    if (b === 'calibration') {
      const c = await choose(ov, [h('h2', 'Calibrer l’écran'), h('p', `Le test « ${def.title} » a besoin de la taille réelle de l’écran. Munissez-vous d’une carte au format bancaire.`)], [['Calibrer maintenant', 'cal', 'primary'], ['Passer ce test', 'skip']]);
      if (c === 'quit') break;
      if (c === 'skip') { session.skipped.push(def.id); continue; }
      ov.ac = new AbortController();
      const cal = await runTest(testById('v.calib'), { overlay: ov, sessionId: session.id, planId: p.id });
      if (!cal.result) { session.skipped.push(def.id); continue; }
    }
    // Présentation
    const c = await choose(ov, [
      h('p.qcount', `Étape ${i + 1} sur ${defs.length} · ${domainById(def.domain).short}`),
      h('h2', def.title), h('p', def.short), h('div.meta', levelBadge(def.level, true)),
      def.setup?.length ? h('ul.steps', def.setup.map(s => h('li', s))) : null,
      def.safety ? h('div.safety', h('b', 'Sécurité. '), def.safety) : null
    ], [['Commencer', 'go', 'primary', () => unlockForTests([def])], ['Passer', 'skip'], ['Arrêter le parcours', 'quit']]);
    if (c === 'skip') { session.skipped.push(def.id); continue; }
    if (c === 'quit') break;
    for (;;) {
      ov.ac = new AbortController();  // le « Arrêter » de l'overlay agit sur le test en cours
      const res = await runTest(def, { overlay: ov, sessionId: session.id, planId: p.id });
      if (res.result) { session.results.push(res.result.id); break; }
      const action = res.aborted
        ? await choose(ov, [h('h2', 'Test interrompu')], [['Reprendre ce test', 'retry', 'primary', () => unlockForTests([def])], ['Passer', 'skip'], ['Arrêter le parcours', 'quit']])
        : await errorScreen(ov, res.error, { canSkip: true, onRetry: () => unlockForTests([def]) });
      if (action === 'retry') continue;
      if (action === 'skip') session.skipped.push(def.id);
      if (action === 'quit') quit = true;
      break;
    }
  }
  session.endedAt = new Date().toISOString();
  await put('sessions', session);
  ov.close();
  go(`#/session/${session.id}`);
}

export async function sessionPage(id) {
  const s = await get('sessions', id);
  if (!s) return [top(null, { backTo: '#/' }), h('h1', 'Séance introuvable')];
  const p = PLANS[s.planId];
  const rows = s.results.map(resultById).filter(Boolean);
  return [
    top(dateTimeFr(s.startedAt), { backTo: '#/' }),
    h('h1', `${p?.name ?? 'Séance'} terminé`),
    h('p.hint', `${rows.length} test${rows.length > 1 ? 's' : ''} réalisé${rows.length > 1 ? 's' : ''}${s.skipped.length ? `, ${s.skipped.length} passé${s.skipped.length > 1 ? 's' : ''}` : ''}. Pas de score global : chaque mesure se lit séparément, avec son niveau de preuve.`),
    h('div.card-list', rows.map(r => {
      const def = testById(r.testId), pm = def.metrics.find(m => m.primary);
      return h('a.tile', { href: `#/result/${r.id}` }, h('h3', def.title), h('div.last', `${pm.label} : ${showValue(pm, metricValue(pm, r.values))} ${pm.unit ?? ''}`), h('div.meta', levelBadge(pm.level ?? def.level, true), r.flags?.length ? h('span', `${r.flags.length} signalement${r.flags.length > 1 ? 's' : ''}`) : null));
    })),
    s.skipped.length ? h('div', h('div.section-title', 'Tests passés'), h('div.card-list', s.skipped.map(id => h('a.tile', { href: `#/test/${id}` }, h('h3', testById(id)?.title ?? id))))) : null,
    h('div.actions', h('a.btn.primary', { href: '#/track' }, 'Suivre mes résultats'), h('a.btn.ghost', { href: '#/report' }, 'Rapport')),
    disclaimer()
  ];
}

/** Onglet « Évaluer » : les trois parcours, puis l'accès par domaine. */
export function plans() {
  return [
    top('Évaluer'),
    h('h1', 'Évaluer'),
    h('p.hint', 'Un parcours guidé enchaîne les tests ; vous pouvez aussi faire un test seul depuis son domaine.'),
    h('div.card-list', Object.values(PLANS).map(p => h('a.tile.plan', { href: `#/plan/${p.id}` }, h('h3', p.name), h('p', p.text), h('div.meta', h('span', `${p.tests.length} tests · environ ${planMinutes(p)} min`))))),
    h('div.section-title', 'Par domaine'),
    h('div.domains', DOMAINS.map(d => h('a.domain', { href: `#/domain/${d.id}` }, h('span.n', String(d.n).padStart(2, '0')), h('b', d.short), h('i', { style: { background: d.color } })))),
    disclaimer()
  ];
}
