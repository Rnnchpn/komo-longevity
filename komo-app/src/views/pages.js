// Pages : accueil, domaine, présentation d'un test, résultat, suivi.
import { h } from '../ui/dom.js';
import { levelBadge } from '../ui/kit.js';
import { DOMAINS, domainById, testsForDomain, linkedTests, testById, PLANS, planMinutes, FICHE_FIELDS, KINDS, LEVELS } from '../core/catalog.js';
import { state, resultById, resultsOf, previousComparable, removeResult, mediaBlob } from '../app/state.js';
import { runTest, unlockForTests, blocker, overlay, errorScreen } from '../app/run.js';
import { metricCard, flagText, dateTimeFr, dateFr, lineChart, metricValue, showValue } from '../ui/format.js';
import { top, go, testTile, minutes, disclaimer } from './common.js';

/* ---------- Accueil (Découvrir) ---------- */
export function home() {
  const recent = [...state.results].reverse().slice(0, 3);
  return [
    top(),
    h('h1', 'Le voir avant de le sentir.'),
    h('p.hint', 'Mesurez, comprenez et suivez vos fonctions avec votre téléphone ou votre iPad. Les données restent sur cet appareil.'),
    h('div.section-title', 'Évaluer'),
    h('div.card-list', Object.values(PLANS).map(p => h('a.tile.plan', { href: `#/plan/${p.id}` }, h('h3', p.name), h('p', p.text), h('div.meta', h('span', `${p.tests.length} tests`), h('span', `· environ ${planMinutes(p)} min (objectif ${p.target})`))))),
    h('div.section-title', 'Les 15 domaines'),
    h('div.domains', DOMAINS.map(d => h('a.domain', { href: `#/domain/${d.id}` }, h('span.n', String(d.n).padStart(2, '0')), h('b', d.short), h('i', { style: { background: d.color } })))),
    recent.length ? h('div.section-title', 'Derniers résultats') : null,
    recent.length ? h('div.card-list', recent.map(r => resultTile(r))) : null,
    disclaimer()
  ];
}

function resultTile(r) {
  const def = testById(r.testId);
  if (!def) return null;
  const pm = def.metrics.find(m => m.primary);
  return h('a.tile', { href: `#/result/${r.id}` }, h('h3', def.title), h('div.last', `${pm.label} : ${showValue(pm, metricValue(pm, r.values))} ${pm.unit ?? ''}`), h('div.meta', levelBadge(pm.level ?? def.level, true), h('span', dateTimeFr(r.startedAt))));
}

/* ---------- Domaine ---------- */
export function domain(id) {
  const d = domainById(id);
  if (!d) return notFound();
  const own = testsForDomain(id), linked = linkedTests(id);
  const order = t => ['A', 'B', 'C', 'D', 'E'].indexOf(t.level);
  return [
    top(`Domaine ${d.n}`, { backTo: '#/' }),
    h('h1', d.name),
    h('p.hint', d.blurb),
    h('div.card-list', own.sort((a, b) => order(a) - order(b)).map(testTile)),
    linked.length ? h('div.section-title', 'Tests rattachés à d’autres domaines') : null,
    linked.length ? h('div.card-list', linked.map(testTile)) : null
  ];
}

/* ---------- Présentation d'un test (Comprendre) ---------- */
async function launch(def) {
  const ov = overlay(domainById(def.domain).short);
  for (;;) {
    ov.ac = new AbortController();
    const res = await runTest(def, { overlay: ov });
    if (res.result) { ov.close(); go(`#/result/${res.result.id}`); return; }
    if (res.aborted) { ov.close(); return; }
    const action = await errorScreen(ov, res.error, { onRetry: () => unlockForTests([def]) });
    if (action !== 'retry') { ov.close(); return; }
  }
}

export function test(id) {
  const def = testById(id);
  if (!def) return notFound();
  const d = domainById(def.domain);
  const hist = resultsOf(id);
  const block = blocker(def);
  const start = h('button.btn.accent.big', { type: 'button', onclick: () => {
    unlockForTests([def]);
    start.disabled = true;
    launch(def).finally(() => { start.disabled = false; });
    } }, def.kind === 'external' || def.type === 'entry' ? 'Saisir' : def.type === 'questionnaire' ? 'Répondre' : 'Commencer');
  return [
    top(d.short, { backTo: `#/domain/${d.id}` }),
    h('h1', def.title),
    h('p', def.short),
    h('div.tile', h('div.meta', levelBadge(def.level), h('span', KINDS[def.kind]), h('span', `· ${minutes(def.minutes)}`)), h('p', { style: { marginTop: '8px' } }, LEVELS[def.level].text)),
    def.setup?.length ? h('div', h('div.section-title', 'Préparer'), h('ul.steps', def.setup.map(s => h('li', s)))) : null,
    def.safety ? h('div.safety', h('b', 'Sécurité. '), def.safety) : null,
    def.licence ? h('p.notice.warn', def.licence) : null,
    block === 'calibration' ? h('div.notice.warn', 'Ce test a besoin de la taille réelle de l’écran. ', h('a', { href: '#/test/v.calib' }, 'Calibrer l’écran d’abord')) : null,
    block === 'requires' ? h('div.notice.warn', 'Faites d’abord : ', h('a', { href: `#/test/${def.requires}` }, testById(def.requires).title)) : null,
    block === 'https' ? h('div.notice.bad', 'Ce test utilise un capteur qui n’est accessible que sur une connexion sécurisée (https).') : null,
    !block ? h('div.actions', start) : null,
    hist.length ? h('div', h('div.section-title', 'Vos résultats'), trackBlock(def, hist)) : null,
    ficheBlock(def)
  ];
}

export function ficheBlock(def) {
  return h('details.fiche', h('summary', 'Fiche scientifique'),
    h('dl', FICHE_FIELDS.map(([k, label]) => [h('dt', label), h('dd', def.fiche[k])]),
      h('dt', 'Version du protocole'), h('dd', `${def.protocolVersion}${def.algo ? ` · algorithme ${def.algo}` : ''}`)));
}

function trackBlock(def, hist) {
  const pm = def.metrics.find(m => m.primary);
  const versions = [...new Set(hist.map(r => r.protocolVersion))];
  return [
    ...versions.map(v => lineChart(hist.filter(r => r.protocolVersion === v).map(r => ({ t: r.startedAt, v: metricValue(pm, r.values) })), { unit: pm.unit, digits: pm.digits })),
    versions.length > 1 ? h('p.hint', 'Un graphique par version du protocole : les versions ne sont pas comparées entre elles.') : null,
    h('table.hist', h('thead', h('tr', h('th', 'Date'), h('th', pm.label))), h('tbody', [...hist].reverse().slice(0, 12).map(r => h('tr', h('td', h('a', { href: `#/result/${r.id}` }, dateTimeFr(r.startedAt))), h('td', `${showValue(pm, metricValue(pm, r.values))} ${pm.unit ?? ''}`, r.flags?.length ? ' ⚠︎' : ''))))),
    h('p.hint', 'Le seuil à partir duquel un écart traduit un vrai changement n’est pas encore établi pour ce protocole.')
  ];
}

/* ---------- Résultat ---------- */
export function result(id) {
  const r = resultById(id);
  if (!r) return notFound();
  const def = testById(r.testId);
  const prev = previousComparable(r);
  const ctx = { profile: state.profile };
  const photos = h('div');
  if (r.media?.length) Promise.all(r.media.map(mediaBlob)).then(bs => bs.filter(Boolean).forEach(b => photos.append(h('img', { src: URL.createObjectURL(b), alt: 'Photo du test', style: { width: '100%', borderRadius: '14px', marginBottom: '10px' } }))));
  const conditions = Object.entries(r.conditions ?? {}).filter(([, v]) => v !== '' && v !== null && v !== undefined);
  return [
    top(dateTimeFr(r.startedAt), { backTo: `#/test/${def.id}` }),
    h('h1', def.title),
    def.level === 'D' ? h('p.notice.warn', 'Mesure exploratoire : fiabilité insuffisante, résultat à ne pas interpréter.') : null,
    def.level === 'E' ? h('p.notice', 'Valeur saisie depuis un appareil externe ou un professionnel : KŌMØ ne la vérifie pas.') : null,
    h('div.metrics', def.metrics.map(m => metricCard(m, def, r, prev, ctx))),
    r.flags?.length ? h('div', h('div.section-title', 'Qualité de la mesure'), h('ul.flags', r.flags.map(f => h('li', flagText(f))))) : null,
    prev ? h('p.hint', 'Écarts affichés à titre d’information : la variation normale d’une séance à l’autre n’est pas encore connue pour ce protocole, ils ne sont donc pas interprétés.') : null,
    photos,
    conditions.length ? h('details.fiche', h('summary', 'Conditions de la mesure'), h('dl', conditions.map(([k, v]) => [h('dt', k), h('dd', String(v))]), h('dt', 'Appareil'), h('dd', r.device?.device ?? ''), h('dt', 'Version du protocole'), h('dd', r.protocolVersion))) : null,
    ficheBlock(def),
    h('div.actions.no-print',
      h('a.btn.primary', { href: `#/test/${def.id}` }, 'Refaire'),
      h('a.btn.ghost', { href: `#/domain/${def.domain}` }, 'Domaine'),
      h('button.btn.danger', { type: 'button', onclick: async () => { if (confirm('Supprimer ce résultat ?')) { await removeResult(r.id); go(`#/test/${def.id}`); } } }, 'Supprimer')),
    disclaimer()
  ];
}

/* ---------- Suivre ---------- */
export function track() {
  const byTest = new Map();
  for (const r of state.results) { if (!byTest.has(r.testId)) byTest.set(r.testId, []); byTest.get(r.testId).push(r); }
  const sessions = [...new Set(state.results.map(r => r.startedAt.slice(0, 10)))].reverse();
  return [
    top('Suivre'),
    h('h1', 'Suivre'),
    !state.results.length ? h('p.hint', 'Aucun résultat pour l’instant. Commencez par le Quick Check.') : null,
    !state.results.length ? h('div.actions', h('a.btn.accent', { href: '#/plan/quick' }, 'Quick Check')) : null,
    ...DOMAINS.map(d => {
      const tests = [...byTest.keys()].map(testById).filter(t => t?.domain === d.id);
      if (!tests.length) return null;
      return h('div', h('div.section-title', d.name), h('div.card-list', tests.map(t => {
        const pm = t.metrics.find(m => m.primary), list = byTest.get(t.id), last = list[list.length - 1];
        return h('a.tile', { href: `#/test/${t.id}` }, h('h3', t.title), h('div.last', `${pm.label} : ${showValue(pm, metricValue(pm, last.values))} ${pm.unit ?? ''}`), h('div.meta', levelBadge(pm.level ?? t.level, true), h('span', `${list.length} mesure${list.length > 1 ? 's' : ''} · dernière le ${dateFr(last.startedAt)}`)));
      })));
    }),
    sessions.length ? h('p.hint', `${state.results.length} résultats enregistrés sur ${sessions.length} jour${sessions.length > 1 ? 's' : ''}.`) : null
  ];
}

export function notFound() {
  return [top(null, { backTo: '#/' }), h('h1', 'Page introuvable'), h('a.btn.primary', { href: '#/' }, 'Accueil')];
}
