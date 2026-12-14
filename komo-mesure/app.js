// KŌMØ Mesure — application autonome ouverte depuis PULSE.
// Routage par ancre : #/ · #/consent · #/d/<domaine> · #/m/<module> · #/r/<mesure> · #/history · #/account

import { h, formatNumber } from './engine/dom.js';
import { createStore, previousComparable, comparable } from './engine/store.js';
import { evidenceOf } from './engine/evidence.js';
import * as sensors from './engine/sensors.js';
import { openCamera } from './engine/camera.js';
import { savePhoto, loadPhoto, deletePhoto } from './engine/photos.js';
import { createAccount } from './engine/account.js';
import { ICONS, ART } from './engine/art.js';
import { checkOutput } from './engine/contract.js';
import { DOMAINS, MODULES, STATUS_LABEL, moduleById } from './modules/index.js';

const root = document.getElementById('app');
const account = createAccount();
// Chaque mesure appartient au compte connecté (ou à personne, sans compte) : sur un téléphone partagé, chacun voit les siennes.
const store = createStore(undefined, { owner: () => account.user()?.id || null });
const device = sensors.deviceInfo();
const reduceMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const html = (markup, cls = '') => {
  const el = h('div', { class: cls });
  el.innerHTML = markup;
  return el;
};

// --- Transitions ---------------------------------------------------------------
function show(...nodes) {
  const apply = () => {
    root.replaceChildren(...nodes.flat(Infinity).filter(Boolean));
    globalThis.scrollTo?.(0, 0);
  };
  if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
  else {
    apply();
    root.classList.remove('enter');
    void root.offsetWidth;
    root.classList.add('enter');
  }
}

function countUp(el, value, digits = 0, ms = 900) {
  if (!Number.isFinite(value) || reduceMotion) { el.textContent = formatNumber(value, digits); return; }
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms);
    const eased = 1 - (1 - k) ** 3;
    el.textContent = formatNumber(value * eased, digits);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// --- Éléments communs -----------------------------------------------------------
const topBar = (back, title = '') => h('header', { class: 'top' },
  back ? h('a', { class: 'icon-btn', href: back, 'aria-label': 'Retour' }, '‹') : h('span', { class: 'icon-btn ghost' }),
  title ? h('span', { class: 'top-title' }, title) : h('a', { class: 'wordmark', href: '#/' }, 'KŌMØ'),
  h('div', { class: 'top-actions' },
    h('a', { class: 'icon-btn', href: '#/history', 'aria-label': 'Historique' }, html('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 19V10M10 19V5M16 19v-7M22 19H2"/></svg>', 'ic')),
    h('a', { class: `icon-btn ${account.user() ? 'signed' : ''}`, href: '#/account', 'aria-label': account.user() ? 'Mon compte' : 'Se connecter' }, html('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/></svg>', 'ic'))));

function evidenceBadge(grade, long = false) {
  const e = evidenceOf(grade);
  return h('span', { class: `evidence ev-${grade}`, title: e.text }, h('b', {}, e.label), long ? ` ${e.title}` : ' Preuve');
}

function icon(domainId, cls = 'dicon') {
  return html(ICONS[domainId] || '', cls);
}

function validRecords(moduleId) {
  return store.forModule(moduleId).filter((r) => r.quality?.valid);
}

function sparkline(values, { w = 120, h: hh = 36, cls = 'spark' } = {}) {
  const v = values.filter(Number.isFinite);
  if (v.length < 2) return null;
  const lo = Math.min(...v);
  const hi = Math.max(...v);
  const span = hi - lo || 1;
  const pts = v.map((y, i) => [(i / (v.length - 1)) * (w - 8) + 4, hh - 6 - ((y - lo) / span) * (hh - 12)]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const [lx, ly] = pts[pts.length - 1];
  return html(`<svg viewBox="0 0 ${w} ${hh}" class="${cls}" aria-hidden="true"><path d="${d}" class="spark-line" pathLength="1"/><circle cx="${lx}" cy="${ly}" r="3.5" class="spark-dot"/></svg>`, 'spark-wrap');
}

const dateFr = (iso, opts = { day: 'numeric', month: 'short' }) => new Date(iso).toLocaleDateString('fr-FR', opts);

// --- Accueil ---------------------------------------------------------------------
function renderHome() {
  const records = store.all().filter((r) => r.quality?.valid);
  const recent = new Set(records.filter((r) => Date.now() - Date.parse(r.at) < 30 * 864e5).map((r) => r.moduleId));
  const todo = MODULES.filter((m) => !recent.has(m.id));
  const next = todo[0] || MODULES[0];
  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  const domainTiles = DOMAINS.map((d, i) => {
    const avail = d.items.filter((it) => it.status === 'available').length;
    const done = d.items.filter((it) => it.module && validRecords(it.module).length).length;
    return h('a', { class: `tile ${avail ? '' : 'tile-soon'}`, href: `#/d/${d.id}`, style: { '--i': i } },
      icon(d.id),
      h('span', { class: 'tile-num mono' }, String(d.number).padStart(2, '0')),
      h('strong', { class: 'tile-name' }, d.name),
      h('span', { class: 'tile-meta' }, avail ? `${avail} test${avail > 1 ? 's' : ''}${done ? ` · ${done} fait${done > 1 ? 's' : ''}` : ''}` : 'Bientôt'));
  });

  show(
    topBar(null),
    h('main', { class: 'wrap' },
      h('section', { class: 'hero' },
        h('p', { class: 'eyebrow' }, today),
        h('h1', {}, records.length ? 'Votre trajectoire continue.' : 'Mesurez ce que votre corps sait faire.'),
        h('p', { class: 'lead muted' }, 'Des tests guidés, faits seul avec votre téléphone. Refaites-les dans quelques semaines pour voir ce qui change.'),
        account.user()
          ? h('a', { class: 'account-chip on', href: '#/account' }, h('span', { class: 'dot' }), `Connecté · ${account.user().email}`)
          : h('a', { class: 'account-chip', href: '#/account' }, 'Se connecter à mon compte KŌMØ →')),
      h('a', { class: 'next-card', href: `#/m/${next.id}` },
        h('div', { class: 'next-text' },
          h('span', { class: 'eyebrow light' }, todo.length ? 'Prochain test conseillé' : 'Tous vos tests sont à jour'),
          h('strong', {}, next.title),
          h('span', { class: 'light-muted' }, `${next.duration} · ${DOMAINS.find((d) => d.id === next.domain)?.name}`)),
        h('span', { class: 'next-go', 'aria-hidden': 'true' }, '→'),
        html(ART.welcome, 'next-art')),
      h('div', { class: 'stats-row' },
        h('div', {}, h('b', { class: 'mono' }, String(records.length)), h('span', {}, 'mesures')),
        h('div', {}, h('b', { class: 'mono' }, String(MODULES.length)), h('span', {}, 'tests disponibles')),
        h('div', {}, h('b', { class: 'mono' }, '15'), h('span', {}, 'domaines'))),
      h('h2', { class: 'section-title' }, 'Les 15 domaines'),
      h('div', { class: 'tiles' }, domainTiles),
      h('p', { class: 'foot muted small' }, 'KŌMØ Mesure · prototype. Ce n’est pas un dispositif médical. Vos données restent sur cet appareil. ',
        h('a', { href: '#/consent' }, 'Confidentialité'))));
}

// --- Domaine ---------------------------------------------------------------------
function renderDomain(id) {
  const d = DOMAINS.find((x) => x.id === id);
  if (!d) { location.hash = '#/'; return; }
  show(
    topBar('#/'),
    h('main', { class: 'wrap narrow' },
      h('div', { class: 'domain-hero' }, icon(d.id, 'dicon big'),
        h('p', { class: 'eyebrow' }, `Domaine ${String(d.number).padStart(2, '0')}`),
        h('h1', {}, d.name),
        h('p', { class: 'lead muted' }, d.tagline)),
      h('div', { class: 'list' }, d.items.map((it, i) => {
        const m = it.module ? moduleById(it.module) : null;
        if (m) {
          const recs = validRecords(m.id);
          const last = recs[recs.length - 1];
          return h('a', { class: 'test-card', href: `#/m/${m.id}`, style: { '--i': i } },
            h('div', { class: 'test-main' },
              h('strong', {}, m.title),
              h('span', { class: 'muted small' }, m.short),
              it.note ? h('span', { class: 'small test-note' }, it.note) : null,
              h('div', { class: 'test-tags' }, evidenceBadge(m.evidence.grade), h('span', { class: 'tag' }, m.duration))),
            h('div', { class: 'test-side' },
              last ? h('span', { class: 'mono test-last' }, `${formatNumber(last.result.primary.value, last.result.primary.digits)}`, h('small', {}, ` ${last.result.primary.unit}`)) : h('span', { class: 'go-pill' }, 'Commencer'),
              sparkline(recs.map((r) => r.result.primary.value), { w: 90, h: 28 })));
        }
        return h('div', { class: `test-card soon st-${it.status}`, style: { '--i': i } },
          h('div', { class: 'test-main' }, h('strong', {}, it.title), h('span', { class: 'muted small' }, it.note)),
          h('span', { class: `status st-${it.status}` }, STATUS_LABEL[it.status]));
      }))));
}

// --- Consentement ----------------------------------------------------------------
function renderConsent(next = '#/') {
  const go = h('button', { class: 'btn btn-primary btn-block', type: 'button', disabled: true }, 'J’accepte et je continue');
  const box = h('input', { type: 'checkbox', id: 'agree', onchange: (e) => { go.disabled = !e.target.checked; } });
  go.addEventListener('click', () => {
    store.giveConsent();
    if (location.hash === next) route(); else location.hash = next;
  });
  const point = (t, s) => h('li', {}, h('strong', {}, t), h('span', { class: 'muted' }, s));
  show(topBar('#/'), h('main', { class: 'wrap narrow' },
    html(ART.welcome, 'hero-art'),
    h('h1', {}, 'Vos mesures vous appartiennent.'),
    h('ul', { class: 'points' },
      point('Pas un diagnostic', 'KŌMØ mesure des fonctions du corps. Ce n’est pas un dispositif médical.'),
      point('Tout reste ici', 'Résultats, photos et signaux des capteurs restent sur ce téléphone. Rien n’est envoyé.'),
      point('Vous gardez la main', 'Exportez ou effacez tout, à tout moment, depuis l’historique.'),
      point('En cas de doute', 'Douleur, malaise, inquiétude : arrêtez le test et parlez-en à un professionnel.')),
    h('label', { class: 'check' }, box, h('span', {}, 'J’ai compris et j’accepte que mes mesures soient enregistrées sur cet appareil.')),
    go,
    store.consent() ? h('p', { class: 'muted small center' }, `Accord donné le ${new Date(store.consent().at).toLocaleString('fr-FR')}.`) : null));
}

// --- Parcours d'un test ----------------------------------------------------------
function progress(i, n) {
  return h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': n, 'aria-valuenow': i },
    Array.from({ length: n }, (_, k) => h('span', { class: k < i ? 'on' : k === i ? 'now' : '' })));
}

function guideOf(m) {
  if (m.guide) return m.guide;
  return (m.setup || []).map((text) => ({ title: text, text: '' }));
}

function flow(m) {
  const steps = guideOf(m);
  const total = 1 + steps.length + (m.safety ? 1 : 0) + (m.methods ? 1 : 0);
  const state = { method: m.methods ? null : 'default', permission: null };

  const intro = () => {
    show(topBar(`#/d/${m.domain}`), h('main', { class: 'wrap narrow flow' },
      progress(0, total),
      html(ART[steps[0]?.art] || ART.welcome, 'hero-art'),
      h('p', { class: 'eyebrow' }, DOMAINS.find((d) => d.id === m.domain)?.name || ''),
      h('h1', {}, m.title),
      h('p', { class: 'lead' }, m.short),
      h('div', { class: 'test-tags' }, h('span', { class: 'tag' }, m.duration), ...m.sensors.map((s) => h('span', { class: 'tag' }, s)), evidenceBadge(m.evidence.grade, true)),
      m.measures ? h('div', { class: 'measures' }, h('span', { class: 'eyebrow' }, 'Ce que KŌMØ mesure'), h('div', { class: 'pills' }, m.measures.map((x) => h('span', { class: 'pill' }, x)))) : null,
      m.why ? h('p', { class: 'muted' }, m.why) : null,
      h('details', { class: 'evidence-box' }, h('summary', {}, `Niveau de preuve ${m.evidence.grade} : pourquoi ?`), h('p', { class: 'small' }, m.evidence.why)),
      h('div', { class: 'cta' }, h('button', { class: 'btn btn-primary btn-block', type: 'button', onclick: () => step(0) }, 'Commencer'))));
  };

  const step = (i) => {
    if (i >= steps.length) { safety(); return; }
    const s = steps[i];
    show(topBar(null, `${i + 1} / ${steps.length}`), h('main', { class: 'wrap narrow flow' },
      progress(1 + i, total),
      html(ART[s.art] || '', 'step-art'),
      h('h1', { class: 'step-title' }, s.title),
      s.text ? h('p', { class: 'lead muted' }, s.text) : null,
      h('div', { class: 'cta two' },
        h('button', { class: 'btn', type: 'button', onclick: () => (i ? step(i - 1) : intro()) }, 'Retour'),
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => step(i + 1) }, i === steps.length - 1 ? 'C’est prêt' : 'Suivant'))));
  };

  const safety = () => {
    if (!m.safety) { methods(); return; }
    const go = h('button', { class: 'btn btn-primary', type: 'button', disabled: true, onclick: () => methods() }, 'Continuer');
    const boxes = m.safety.map(() => h('input', { type: 'checkbox' }));
    boxes.forEach((cb) => cb.addEventListener('change', () => { go.disabled = !boxes.every((b) => b.checked); }));
    show(topBar(null, 'Sécurité'), h('main', { class: 'wrap narrow flow' },
      progress(1 + steps.length, total),
      h('h1', { class: 'step-title' }, 'Avant de commencer'),
      h('p', { class: 'muted' }, 'Cochez chaque point.'),
      h('div', { class: 'safety-list' }, m.safety.map((txt, k) => h('label', { class: 'safety-item' }, boxes[k], h('span', {}, txt)))),
      h('div', { class: 'cta two' }, h('button', { class: 'btn', type: 'button', onclick: () => step(steps.length - 1) }, 'Retour'), go)));
  };

  const methods = () => {
    if (!m.methods) {
      // Permission des capteurs demandée dans le geste même (exigence d'iOS).
      if (m.sensors.includes('Accéléromètre')) state.permission = sensors.requestMotionPermission();
      live();
      return;
    }
    const pick = (value) => {
      state.method = value;
      // Permission des capteurs demandée dans le geste même (exigence d'iOS).
      if (m.sensors.includes('Accéléromètre') && value !== 'helper') state.permission = sensors.requestMotionPermission();
      live();
    };
    show(topBar(null, 'Méthode'), h('main', { class: 'wrap narrow flow' },
      progress(total - 1, total),
      h('h1', { class: 'step-title' }, 'Comment voulez-vous faire ?'),
      h('div', { class: 'method-list' }, m.methods.map((x) => h('button', { class: `method ${x.primary ? 'recommended' : ''}`, type: 'button', onclick: () => pick(x.value) },
        h('strong', {}, x.label), x.text ? h('span', { class: 'muted small' }, x.text) : null, x.primary ? h('span', { class: 'rec' }, 'Recommandé') : null)))));
  };

  const live = async () => {
    const stage = h('div', { class: 'stage' });
    document.body.classList.add('immersive');
    const quit = h('button', { class: 'icon-btn light', type: 'button', 'aria-label': 'Quitter', onclick: () => { location.hash = `#/d/${m.domain}`; location.reload(); } }, '×');
    root.replaceChildren(h('div', { class: 'live' }, h('div', { class: 'live-top' }, h('span', { class: 'live-title' }, m.title), quit), stage));
    const startedAt = new Date();
    const releaseWake = await sensors.keepAwake();
    let out;
    try {
      out = await m.run({
        h,
        stage,
        say: sensors.speak,
        beep: sensors.beep,
        vibrate: sensors.vibrate,
        wait: sensors.wait,
        recordMotion: sensors.recordMotion,
        keepAwake: sensors.keepAwake,
        openCamera,
        requestMotionPermission: () => state.permission || sensors.requestMotionPermission(),
      }, { method: state.method });
    } catch (err) {
      out = { aborted: true, reason: `Le test s’est interrompu : ${err.message}` };
    }
    releaseWake();
    globalThis.speechSynthesis?.cancel();
    document.body.classList.remove('immersive');
    if (!out.aborted) {
      // Norme KŌMØ : un résultat incomplet n'est jamais enregistré.
      const problems = checkOutput(out, m, { fromRun: true });
      if (problems.length) {
        console.error('[KŌMØ Mesure] résultat hors norme', problems);
        out = { aborted: true, reason: 'Le résultat de ce test est incomplet et n’a pas été enregistré. Réessayez ; si cela se reproduit, signalez-le à l’équipe KŌMØ.' };
      }
    }
    if (out.aborted) {
      show(topBar(`#/d/${m.domain}`), h('main', { class: 'wrap narrow flow' },
        h('h1', { class: 'step-title' }, 'Le test n’a pas pu démarrer'),
        h('p', { class: 'lead muted' }, out.reason),
        h('div', { class: 'cta' }, h('button', { class: 'btn btn-primary btn-block', type: 'button', onclick: () => intro() }, 'Réessayer'))));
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
      hasPhoto: Boolean(out.photo),
    });
    if (out.photo) await savePhoto(record.id, out.photo);
    history.replaceState(null, '', `#/r/${encodeURIComponent(record.id)}`);
    renderResult(m, record, () => { history.replaceState(null, '', `#/m/${m.id}`); intro(); });
  };

  intro();
}

// --- Résultat --------------------------------------------------------------------
function deltaText(cur, prev, digits, unit) {
  const d = cur - prev;
  return `${d > 0 ? '+' : d < 0 ? '−' : '±'}${formatNumber(Math.abs(d), digits)} ${unit}`;
}

function trendClass(delta, direction) {
  if (!delta || direction === 'neutral') return 'flat';
  const better = direction === 'lower-better' ? delta < 0 : delta > 0;
  return better ? 'better' : 'worse';
}

async function renderResult(m, record, retry, { replay = false } = {}) {
  const p = record.result.primary;
  const series = store.forModule(m.id).filter((r) => r.quality?.valid && comparable(r, record) && r.at <= record.at);
  const prev = previousComparable(store.forModule(m.id), record);
  const big = h('span', { class: 'mono' }, '0');
  const ok = record.quality.valid;

  const metricTile = (s) => {
    const before = prev?.result.secondary.find((x) => x.key === s.key);
    const delta = before && Number.isFinite(s.value) && Number.isFinite(before.value) ? s.value - before.value : null;
    return h('div', { class: 'metric' },
      h('span', { class: 'metric-label' }, s.label),
      h('span', { class: 'metric-value mono' }, formatNumber(s.value, s.digits), h('small', {}, ` ${s.unit}`)),
      delta !== null ? h('span', { class: `trend ${trendClass(delta, s.direction || record.result.direction)}` }, deltaText(s.value, before.value, s.digits, s.unit)) : null,
      s.explain ? h('span', { class: 'metric-explain' }, s.explain) : null);
  };

  let photoBlock = null;
  if (record.hasPhoto) {
    const now = await loadPhoto(record.id);
    const before = prev?.hasPhoto ? await loadPhoto(prev.id) : null;
    if (now && before) {
      const range = h('input', { type: 'range', min: 0, max: 100, value: 50, class: 'compare-range', 'aria-label': 'Comparer avec la photo précédente' });
      const top = h('div', { class: 'compare-top' }, h('img', { src: now, alt: 'Photo du jour' }));
      range.addEventListener('input', () => { top.style.clipPath = `inset(0 ${100 - range.value}% 0 0)`; });
      top.style.clipPath = 'inset(0 50% 0 0)';
      photoBlock = h('figure', { class: 'compare' },
        h('div', { class: 'compare-box' }, h('img', { src: before, alt: 'Photo précédente' }), top),
        range,
        h('figcaption', { class: 'muted small' }, `Glissez : à gauche aujourd’hui, à droite le ${dateFr(prev.at)}.`));
    } else if (now) {
      photoBlock = h('figure', { class: 'photo' }, h('img', { src: now, alt: 'Photo du jour' }), h('figcaption', { class: 'muted small' }, 'Votre photo de référence. Elle reste sur ce téléphone.'));
    }
  }

  let compare;
  if (ok && prev) {
    const delta = p.value - prev.result.primary.value;
    compare = h('div', { class: `compare-chip ${trendClass(delta, record.result.direction)}` },
      deltaText(p.value, prev.result.primary.value, p.digits, p.unit), h('span', {}, ` depuis le ${dateFr(prev.at)}`));
  } else if (ok) {
    compare = h('div', { class: 'compare-chip flat' }, 'Première mesure : votre point de référence');
  }

  const methodLabel = {
    helper: 'Chronométré par un proche',
    sensor: 'Chronométré par le téléphone',
    'camera-front': 'Caméra avant',
    finger: 'Doigt sur la caméra',
    face: 'Caméra sur le visage',
    corrected: 'Avec correction de près',
    uncorrected: 'Sans correction',
    microphone: 'Microphone',
    manual: 'Mesure au mètre ruban, saisie manuelle',
  }[record.method] || 'Écran tactile';
  const node = h('main', { class: 'wrap narrow result-page' },
    h('p', { class: 'eyebrow center' }, m.title),
    ok ? h('section', { class: 'result-hero' },
      h('div', { class: 'result-value' }, big, h('span', { class: 'unit' }, ` ${p.unit}`)),
      h('p', { class: 'result-label' }, p.label),
      compare,
      p.explain ? h('p', { class: 'result-explain' }, p.explain) : null,
      sparkline(series.map((r) => r.result.primary.value), { w: 260, h: 64, cls: 'spark big' }))
      : h('section', { class: 'retry-card' },
        h('h1', { class: 'step-title' }, 'On recommence ?'),
        h('p', { class: 'muted' }, 'La mesure n’a pas été retenue :'),
        h('ul', {}, record.quality.flags.map((f) => h('li', {}, f)))),
    photoBlock,
    h('div', { class: 'center' }, evidenceBadge(record.evidence, true)),
    ok && record.result.secondary.length ? h('div', { class: 'metrics' }, record.result.secondary.map(metricTile)) : null,
    h('p', { class: 'muted small center' }, `${methodLabel} · protocole ${record.protocolVersion} · ${new Date(record.at).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}`),
    ok && prev ? h('p', { class: 'muted small center' }, 'La variation normale d’une fois sur l’autre n’est pas encore établie pour ce test : un petit écart peut n’être que du bruit de mesure.') : null,
    h('details', { class: 'evidence-box' }, h('summary', {}, 'Limites de la mesure'), h('ul', {}, m.limits.map((l) => h('li', { class: 'small' }, l)))),
    h('details', { class: 'evidence-box' }, h('summary', {}, 'Références scientifiques'), h('ul', {}, m.references.map((r) => h('li', { class: 'small' }, h('a', { href: r.url, target: '_blank', rel: 'noopener' }, r.label))))),
    h('div', { class: 'cta two' },
      h('button', { class: 'btn', type: 'button', onclick: retry }, 'Refaire'),
      h('a', { class: 'btn btn-primary', href: `#/d/${m.domain}` }, 'Terminer')));
  show(topBar(replay ? '#/history' : `#/d/${m.domain}`), node);
  if (ok) {
    if (!replay) sensors.vibrate([20, 40, 20]);
    setTimeout(() => countUp(big, p.value, p.digits), reduceMotion ? 0 : 250);
  }
}

// --- Historique ------------------------------------------------------------------
function renderHistory() {
  const groups = MODULES.map((m) => ({ m, recs: store.forModule(m.id) })).filter((g) => g.recs.length);
  const exportBtn = h('button', { class: 'btn', type: 'button' }, 'Exporter (JSON)');
  exportBtn.addEventListener('click', () => {
    const blob = new Blob([store.exportJSON()], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `komo-mesures-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a);
    a.click();
    a.remove();
  });
  const clearBtn = h('button', { class: 'btn btn-danger', type: 'button' }, 'Tout effacer');
  clearBtn.addEventListener('click', async () => {
    if (clearBtn.dataset.armed) { await Promise.all(store.clear().map(deletePhoto)); renderHistory(); return; }
    clearBtn.dataset.armed = '1';
    clearBtn.textContent = 'Confirmer : tout effacer';
  });
  show(topBar('#/', 'Historique'), h('main', { class: 'wrap narrow' },
    h('h1', {}, 'Votre trajectoire'),
    groups.length ? groups.map(({ m, recs }, i) => {
      const valid = recs.filter((r) => r.quality?.valid);
      return h('section', { class: 'hist-card', style: { '--i': i } },
        h('div', { class: 'hist-head' }, icon(m.domain, 'dicon small'), h('div', {}, h('strong', {}, m.title), h('span', { class: 'muted small' }, `${valid.length} mesure${valid.length > 1 ? 's' : ''} retenue${valid.length > 1 ? 's' : ''}`)), evidenceBadge(m.evidence.grade)),
        sparkline(valid.map((r) => r.result.primary.value), { w: 300, h: 56, cls: 'spark big' }),
        h('ul', { class: 'hist-list' }, recs.slice().reverse().map((r) => h('li', { class: r.quality?.valid ? '' : 'invalid' },
          h('a', { href: `#/r/${encodeURIComponent(r.id)}` },
            h('span', {}, new Date(r.at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })),
            h('span', { class: 'mono' }, r.quality?.valid ? `${formatNumber(r.result.primary.value, r.result.primary.digits)} ${r.result.primary.unit}` : 'non retenue'),
            h('span', { class: 'chev', 'aria-hidden': 'true' }, '›'))))));
    }) : h('div', { class: 'empty' }, html(ART.welcome, 'hero-art'), h('p', { class: 'muted center' }, 'Aucune mesure pour l’instant.'), h('a', { class: 'btn btn-primary btn-block', href: '#/' }, 'Faire un premier test')),
    h('div', { class: 'cta two' }, exportBtn, clearBtn)));
}

// --- Compte KŌMØ -----------------------------------------------------------------
// Le même compte que PULSE. Les mesures restent sur le téléphone ; le compte sert à les séparer
// entre personnes sur un même appareil et, plus tard, à l'abonnement et à la sauvegarde.
function renderAccount(mode = 'signin', notice = '') {
  const user = account.user();
  if (user) {
    const guests = store.guestCount();
    const adopt = h('button', { class: 'btn btn-primary btn-block', type: 'button' }, `Rattacher ${guests} mesure${guests > 1 ? 's' : ''} à mon compte`);
    adopt.addEventListener('click', () => { const n = store.adopt(); renderAccount('signin', `${n} mesure${n > 1 ? 's' : ''} rattachée${n > 1 ? 's' : ''} à votre compte.`); });
    const out = h('button', { class: 'btn', type: 'button' }, 'Se déconnecter');
    out.addEventListener('click', async () => { out.disabled = true; await account.signOut(); location.hash = '#/'; });
    show(topBar('#/', 'Compte'), h('main', { class: 'wrap narrow flow' },
      h('p', { class: 'eyebrow' }, 'Compte KŌMØ'),
      h('h1', { class: 'step-title' }, 'Vous êtes connecté'),
      h('p', { class: 'lead muted' }, user.email),
      notice ? h('p', { class: 'notice ok', role: 'status' }, notice) : null,
      h('ul', { class: 'points' },
        h('li', {}, h('strong', {}, 'Le même compte que PULSE'), h('span', { class: 'muted small' }, 'Vos rendez-vous et bilans en centre restent dans PULSE. Les deux se retrouvent avec le même e-mail.')),
        h('li', {}, h('strong', {}, 'Vos mesures restent sur ce téléphone'), h('span', { class: 'muted small' }, 'Pour l’instant, aucun résultat n’est envoyé à KŌMØ. Elles sont rangées sous votre compte : une autre personne qui se connecte sur ce téléphone ne les voit pas.'))),
      guests ? h('section', { class: 'card-note' }, h('p', {}, `${guests} mesure${guests > 1 ? 's ont été faites' : ' a été faite'} sans compte sur ce téléphone.`), adopt) : null,
      h('p', { class: 'muted small center' }, 'La déconnexion ne concerne que ce téléphone. Vos mesures y restent, rangées sous votre compte.'),
      h('div', { class: 'cta two' }, out, h('a', { class: 'btn btn-primary', href: '../' }, 'Ouvrir PULSE'))));
    return;
  }

  const signup = mode === 'signup';
  const email = h('input', { type: 'email', name: 'email', autocomplete: 'email', inputmode: 'email', required: true, placeholder: 'vous@exemple.fr' });
  const password = h('input', { type: 'password', name: 'password', autocomplete: signup ? 'new-password' : 'current-password', required: true, minlength: signup ? 8 : null, placeholder: signup ? 'Au moins 8 caractères' : '' });
  const first = signup ? h('input', { type: 'text', name: 'first', autocomplete: 'given-name', placeholder: 'Prénom' }) : null;
  const err = h('p', { class: 'form-error', role: 'alert' });
  const submit = h('button', { class: 'btn btn-primary btn-block', type: 'submit' }, signup ? 'Créer mon compte' : 'Se connecter');
  const form = h('form', { class: 'form', novalidate: true },
    first ? h('label', { class: 'field' }, h('span', {}, 'Prénom'), first) : null,
    h('label', { class: 'field' }, h('span', {}, 'E-mail'), email),
    h('label', { class: 'field' }, h('span', {}, 'Mot de passe'), password),
    err, submit);
  const forgot = h('button', { class: 'text-btn', type: 'button' }, 'Mot de passe oublié ?');
  forgot.addEventListener('click', async () => {
    if (!email.value.includes('@')) { err.textContent = 'Entrez d’abord votre e-mail ci-dessus.'; email.focus(); return; }
    forgot.disabled = true;
    const r = await account.resetPassword(email.value.trim());
    forgot.disabled = false;
    if (r.ok) renderAccount('signin', 'Si un compte existe avec cet e-mail, un lien pour choisir un nouveau mot de passe vient d’être envoyé. Il ouvre PULSE.');
    else err.textContent = r.error;
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.textContent = '';
    const em = email.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(em)) { err.textContent = 'Entrez une adresse e-mail valide.'; email.focus(); return; }
    if (password.value.length < (signup ? 8 : 1)) { err.textContent = signup ? 'Choisissez un mot de passe d’au moins 8 caractères.' : 'Entrez votre mot de passe.'; password.focus(); return; }
    submit.disabled = true;
    submit.textContent = signup ? 'Création…' : 'Connexion…';
    const r = signup ? await account.signUp(em, password.value, { firstName: first.value.trim() }) : await account.signIn(em, password.value);
    submit.disabled = false;
    submit.textContent = signup ? 'Créer mon compte' : 'Se connecter';
    if (!r.ok) { err.textContent = r.error; return; }
    if (r.confirm) { renderAccount('signin', `Dernière étape : ouvrez le lien envoyé à ${em} pour confirmer votre adresse, puis connectez-vous ici.`); return; }
    renderAccount('signin', 'Bienvenue. Vous êtes connecté à votre compte KŌMØ.');
  });
  const switchLink = h('button', { class: 'text-btn', type: 'button', onclick: () => renderAccount(signup ? 'signin' : 'signup') }, signup ? 'J’ai déjà un compte : me connecter' : 'Pas encore de compte ? En créer un');
  show(topBar('#/', 'Compte'), h('main', { class: 'wrap narrow flow' },
    h('p', { class: 'eyebrow' }, 'Compte KŌMØ'),
    h('h1', { class: 'step-title' }, signup ? 'Créer votre compte' : 'Se connecter'),
    h('p', { class: 'lead muted' }, signup ? 'Un seul compte pour KŌMØ Mesure et PULSE.' : 'Avec le même e-mail et le même mot de passe que PULSE.'),
    notice ? h('p', { class: 'notice', role: 'status' }, notice) : null,
    form,
    h('div', { class: 'form-links' }, signup ? null : forgot, switchLink),
    h('p', { class: 'muted small center' }, 'Sans compte, l’app fonctionne aussi : vos mesures restent sur ce téléphone.')));
}

// --- Routage ---------------------------------------------------------------------
function route() {
  document.body.classList.remove('immersive');
  const hash = location.hash || '#/';
  if (hash.startsWith('#/m/')) {
    const m = moduleById(decodeURIComponent(hash.slice(4)));
    if (!m) { location.hash = '#/'; return; }
    if (!store.hasConsent()) { renderConsent(hash); return; }
    flow(m);
  } else if (hash.startsWith('#/r/')) {
    const record = store.all().find((r) => r.id === decodeURIComponent(hash.slice(4)));
    const m = record && moduleById(record.moduleId);
    if (!m) { location.hash = '#/history'; return; }
    renderResult(m, record, () => { location.hash = `#/m/${m.id}`; }, { replay: true });
  } else if (hash.startsWith('#/d/')) renderDomain(decodeURIComponent(hash.slice(4)));
  else if (hash === '#/consent') renderConsent();
  else if (hash === '#/history') renderHistory();
  else if (hash === '#/account') renderAccount();
  else renderHome();
}

addEventListener('hashchange', route);
route();
