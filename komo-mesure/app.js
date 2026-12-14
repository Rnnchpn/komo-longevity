// KŌMØ Mesure — application autonome ouverte depuis Pulse.
// Routage par ancre : #/ · #/consent · #/m/<id> · #/history

import { h, mount, choose, formatNumber } from './engine/dom.js';
import { createStore, previousComparable } from './engine/store.js';
import { evidenceOf } from './engine/evidence.js';
import * as sensors from './engine/sensors.js';
import { DOMAINS, MODULES, STATUS_LABEL, moduleById } from './modules/index.js';

const root = document.getElementById('app');
const store = createStore();
const device = sensors.deviceInfo();

const ctxBase = {
  h,
  say: sensors.speak,
  beep: sensors.beep,
  vibrate: sensors.vibrate,
  wait: sensors.wait,
  requestMotionPermission: sensors.requestMotionPermission,
  recordMotion: sensors.recordMotion,
  keepAwake: sensors.keepAwake,
};

const header = (back) => h('header', { class: 'top' },
  back ? h('a', { class: 'back', href: back }, '←') : h('span'),
  h('a', { class: 'wordmark', href: '#/' }, 'KŌMØ'),
  h('a', { class: 'top-link', href: '#/history' }, 'Historique'));

function evidenceBadge(grade, withText = false) {
  const e = evidenceOf(grade);
  return h('span', { class: `evidence ev-${grade}`, title: e.text }, `Preuve ${e.label}`, withText ? ` · ${e.title}` : '');
}

function lastValue(moduleId) {
  const recs = store.forModule(moduleId).filter((r) => r.quality?.valid);
  return recs[recs.length - 1] || null;
}

// --- Accueil ---------------------------------------------------------------
function renderHome() {
  const available = MODULES.length;
  mount(root,
    header(null),
    h('main', { class: 'wrap' },
      h('section', { class: 'hero' },
        h('p', { class: 'eyebrow' }, 'Votre point de référence'),
        h('h1', {}, 'Mesurez ce que votre corps sait faire.'),
        h('p', { class: 'lead' }, 'Des tests guidés, faits seul avec votre téléphone, à refaire dans quelques semaines pour voir ce qui change. Ce n’est pas un diagnostic.'),
        h('p', { class: 'muted' }, `${available} tests disponibles sur 15 domaines. Chaque résultat affiche son niveau de preuve.`)),
      DOMAINS.map((d) => h('section', { class: 'domain' },
        h('div', { class: 'domain-head' },
          h('span', { class: 'domain-num mono' }, String(d.number).padStart(2, '0')),
          h('div', {}, h('h2', {}, d.name), h('p', { class: 'muted' }, d.tagline))),
        h('ul', { class: 'items' }, d.items.map((it) => {
          const m = it.module ? moduleById(it.module) : null;
          if (m) {
            const last = lastValue(m.id);
            return h('li', { class: 'item item-available' },
              h('a', { href: `#/m/${m.id}` },
                h('div', {}, h('strong', {}, m.title), h('span', { class: 'muted' }, ` · ${m.duration}`), h('p', { class: 'muted small' }, m.short)),
                h('div', { class: 'item-right' },
                  last ? h('span', { class: 'mono' }, `${formatNumber(last.result.primary.value, last.result.primary.digits)} ${last.result.primary.unit}`) : null,
                  evidenceBadge(m.evidence.grade))));
          }
          return h('li', { class: `item item-${it.status}` },
            h('div', {}, h('strong', {}, it.title), h('p', { class: 'muted small' }, it.note)),
            h('span', { class: `status st-${it.status}` }, STATUS_LABEL[it.status]));
        })))),
      h('footer', { class: 'foot muted small' },
        'KŌMØ Mesure · prototype. Vos données restent sur cet appareil. ',
        h('a', { href: '#/consent' }, 'Confidentialité'))));
}

// --- Consentement ----------------------------------------------------------
function renderConsent(next = '#/') {
  const box = h('input', { type: 'checkbox', id: 'agree' });
  const go = h('button', { class: 'btn btn-primary', type: 'button', disabled: true }, 'Continuer');
  box.addEventListener('change', () => { go.disabled = !box.checked; });
  go.addEventListener('click', () => {
    store.giveConsent();
    // Même ancre que la page courante : hashchange ne se déclenche pas, on relance le routage.
    if (location.hash === next) route(); else location.hash = next;
  });
  mount(root, header('#/'), h('main', { class: 'wrap narrow' },
    h('h1', {}, 'Avant de commencer'),
    h('ul', { class: 'plain' },
      h('li', {}, 'KŌMØ mesure des fonctions du corps. Ce n’est pas un dispositif médical et ne pose aucun diagnostic.'),
      h('li', {}, 'Vos résultats et les signaux bruts des capteurs restent sur cet appareil. Rien n’est envoyé à un serveur.'),
      h('li', {}, 'Vous pouvez exporter ou effacer toutes vos données à tout moment, depuis l’historique.'),
      h('li', {}, 'Certains tests demandent l’accès aux capteurs de mouvement. Il est demandé au moment du test.'),
      h('li', {}, 'En cas de douleur, de malaise ou de doute sur votre santé, arrêtez le test et consultez un professionnel.')),
    h('label', { class: 'check' }, box, ' J’ai compris et j’accepte que mes mesures soient enregistrées sur cet appareil.'),
    h('div', { class: 'actions' }, go),
    store.consent() ? h('p', { class: 'muted small' }, `Accord donné le ${new Date(store.consent().at).toLocaleString('fr-FR')}.`) : null));
}

// --- Module ----------------------------------------------------------------
async function renderModule(id) {
  const m = moduleById(id);
  if (!m) { location.hash = '#/'; return; }
  if (!store.hasConsent()) { renderConsent(`#/m/${id}`); return; }

  const stage = h('div', { class: 'stage' });
  const main = h('main', { class: 'wrap narrow' },
    h('p', { class: 'eyebrow' }, DOMAINS.find((d) => d.id === m.domain)?.name || ''),
    h('h1', {}, m.title),
    h('p', { class: 'lead' }, m.short),
    h('p', { class: 'muted' }, `${m.duration} · ${m.sensors.join(', ')} · protocole ${m.protocolVersion}`),
    h('div', { class: 'card' }, evidenceBadge(m.evidence.grade, true), h('p', { class: 'small' }, m.evidence.why)),
    m.safety ? h('div', { class: 'card card-safety' }, h('h3', {}, 'Sécurité'), h('ul', {}, m.safety.map((s) => h('li', {}, s)))) : null,
    h('h3', {}, 'Comment faire'),
    h('ol', {}, m.setup.map((s) => h('li', {}, s))),
    stage);
  mount(root, header('#/'), main);

  const options = m.methods
    ? m.methods.map((x) => ({ ...x }))
    : [{ value: 'default', label: 'Commencer', primary: true }];
  if (m.safety) stage.append(h('p', { class: 'small muted' }, 'En commençant, vous confirmez avoir lu les consignes de sécurité.'));
  // La permission des capteurs de mouvement est demandée dans le geste même (exigence d'iOS).
  let motionPermission = null;
  const needsMotion = m.sensors.includes('Accéléromètre');
  const method = await choose(stage, options, (value) => {
    if (needsMotion && value !== 'helper') motionPermission = sensors.requestMotionPermission();
  });

  // Le premier appel asynchrone du module (permission capteurs) doit rester dans le geste de l'utilisateur.
  stage.replaceChildren();
  stage.classList.add('stage-live');
  main.querySelectorAll(':scope > :not(.stage)').forEach((el) => el.classList.add('hidden'));
  const startedAt = new Date();
  let out;
  try {
    out = await m.run({
      ...ctxBase,
      stage,
      requestMotionPermission: () => motionPermission || sensors.requestMotionPermission(),
    }, { method });
  } catch (err) {
    out = { aborted: true, reason: `Le test s’est interrompu : ${err.message}` };
  }
  stage.classList.remove('stage-live');

  if (out.aborted) {
    stage.replaceChildren(h('div', { class: 'card card-safety' }, h('p', {}, out.reason)));
    await choose(stage, [{ value: 'retry', label: 'Revenir au test', primary: true }]);
    renderModule(id);
    return;
  }

  const record = store.add({
    moduleId: m.id,
    protocolVersion: m.protocolVersion,
    method: out.method,
    at: startedAt.toISOString(),
    device: { kind: device.kind, platform: device.platform, screen: device.screen },
    conditions: { localHour: startedAt.getHours() },
    raw: out.raw,
    result: out.result,
    quality: out.quality,
    evidence: m.evidence.grade,
  });
  renderResult(m, record);
}

function renderResult(m, record) {
  const p = record.result.primary;
  const prev = previousComparable(store.forModule(m.id), record);
  let compare = null;
  if (prev && record.quality.valid) {
    const delta = p.value - prev.result.primary.value;
    const better = record.result.direction === 'lower-better' ? delta < 0 : delta > 0;
    compare = h('div', { class: 'card' },
      h('p', {}, `Mesure précédente comparable (${new Date(prev.at).toLocaleDateString('fr-FR')}) : `,
        h('strong', { class: 'mono' }, `${formatNumber(prev.result.primary.value, p.digits)} ${p.unit}`)),
      h('p', { class: delta === 0 ? '' : better ? 'up' : 'down' },
        `Écart : ${delta > 0 ? '+' : ''}${formatNumber(delta, p.digits)} ${p.unit}`),
      h('p', { class: 'muted small' }, 'La variation normale d’une fois sur l’autre n’est pas encore établie pour ce test : un petit écart peut n’être que du bruit de mesure.'));
  } else if (record.quality.valid) {
    compare = h('p', { class: 'muted' }, 'C’est votre première mesure comparable : elle devient votre point de référence.');
  }

  mount(root, header('#/'), h('main', { class: 'wrap narrow' },
    h('p', { class: 'eyebrow' }, m.title),
    record.quality.valid
      ? h('div', { class: 'result' },
        h('div', { class: 'result-value mono' }, formatNumber(p.value, p.digits), h('span', { class: 'unit' }, ` ${p.unit}`)),
        h('p', { class: 'muted' }, p.label))
      : h('div', { class: 'card card-safety' },
        h('h3', {}, 'Mesure non retenue'),
        h('ul', {}, record.quality.flags.map((f) => h('li', {}, f)))),
    evidenceBadge(record.evidence, true),
    compare,
    record.result.secondary.length ? h('dl', { class: 'metrics' }, record.result.secondary.map((s) => [
      h('dt', {}, s.label),
      h('dd', { class: 'mono' }, `${formatNumber(s.value, s.digits)} ${s.unit}`),
    ])) : null,
    h('p', { class: 'muted small' }, `Méthode : ${record.method === 'helper' ? 'chronométrée par un proche' : record.method === 'sensor' ? 'chronométrée par le téléphone' : 'écran tactile'} · protocole ${record.protocolVersion}`),
    h('h3', {}, 'Limites'),
    h('ul', {}, m.limits.map((l) => h('li', { class: 'small' }, l))),
    h('h3', {}, 'Références'),
    h('ul', {}, m.references.map((r) => h('li', { class: 'small' }, h('a', { href: r.url, target: '_blank', rel: 'noopener' }, r.label)))),
    h('div', { class: 'actions' },
      h('a', { class: 'btn btn-primary', href: `#/m/${m.id}`, onclick: (e) => { e.preventDefault(); renderModule(m.id); } }, 'Refaire le test'),
      h('a', { class: 'btn', href: '#/' }, 'Tous les tests'))));
}

// --- Historique ------------------------------------------------------------
function renderHistory() {
  const records = store.all().sort((a, b) => b.at.localeCompare(a.at));
  const exportBtn = h('button', { class: 'btn', type: 'button' }, 'Exporter mes données (JSON)');
  exportBtn.addEventListener('click', () => {
    const blob = new Blob([store.exportJSON()], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `komo-mesures-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a);
    a.click();
    a.remove();
  });
  const clearBtn = h('button', { class: 'btn btn-danger', type: 'button' }, 'Tout effacer');
  clearBtn.addEventListener('click', () => {
    if (clearBtn.dataset.armed) { store.clear(); renderHistory(); return; }
    clearBtn.dataset.armed = '1';
    clearBtn.textContent = 'Confirmer : tout effacer';
  });
  mount(root, header('#/'), h('main', { class: 'wrap narrow' },
    h('h1', {}, 'Historique'),
    records.length ? h('table', { class: 'history' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Date'), h('th', {}, 'Test'), h('th', {}, 'Résultat'), h('th', {}, 'Preuve'))),
      h('tbody', {}, records.map((r) => {
        const m = moduleById(r.moduleId);
        const p = r.result.primary;
        return h('tr', { class: r.quality?.valid ? '' : 'invalid' },
          h('td', {}, new Date(r.at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })),
          h('td', {}, m?.title || r.moduleId),
          h('td', { class: 'mono' }, r.quality?.valid ? `${formatNumber(p.value, p.digits)} ${p.unit}` : 'non retenue'),
          h('td', {}, r.evidence));
      }))) : h('p', { class: 'muted' }, 'Aucune mesure pour l’instant.'),
    h('div', { class: 'actions' }, exportBtn, clearBtn)));
}

function route() {
  const hash = location.hash || '#/';
  if (hash.startsWith('#/m/')) renderModule(decodeURIComponent(hash.slice(4)));
  else if (hash === '#/consent') renderConsent();
  else if (hash === '#/history') renderHistory();
  else renderHome();
}

addEventListener('hashchange', route);
route();
