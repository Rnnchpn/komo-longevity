// Premier lancement (consentement, profil), réglages, état des mesures, rapport imprimable.
import { h } from '../ui/dom.js';
import { levelBadge } from '../ui/kit.js';
import { DOMAINS, TESTS, testsForDomain, KINDS } from '../core/catalog.js';
import { exportAll, wipe, persist } from '../core/store.js';
import { capabilities } from '../core/sensors.js';
import { state, saveProfile, saveSettings, saveConsent, lastOf, CONSENT_VERSION, loadState } from '../app/state.js';
import { metricValue, showValue, dateFr, dateTimeFr, levelLegend, metricLevel } from '../ui/format.js';
import { top, go, disclaimer } from './common.js';

const YEAR = new Date().getFullYear();

function seg(options, value, onChange) {
  const box = h('div.seg');
  const paint = v => [...box.children].forEach((b, i) => b.classList.toggle('on', options[i][0] === v));
  options.forEach(([v, label]) => box.append(h('button', { type: 'button', onclick: () => { paint(v); onChange(v); } }, label)));
  paint(value);
  return box;
}

function profileFields(p) {
  const year = h('input.num', { type: 'number', inputmode: 'numeric', min: YEAR - 110, max: YEAR - 12, value: p.birthYear ?? '', placeholder: 'ex. 1980' });
  year.addEventListener('change', () => { p.birthYear = Number(year.value) || null; });
  return [
    h('label.field', h('span', 'Année de naissance'), year, h('small', 'Sert aux questionnaires qui en dépendent (FINDRISC) et aux repères publiés par tranche d’âge.')),
    h('div.field', h('span', 'Sexe'), seg([['F', 'Femme'], ['M', 'Homme'], ['X', 'Ne pas préciser']], p.sex, v => { p.sex = v; }), h('small', 'Certains seuils publiés diffèrent selon le sexe (tour de taille, AUDIT-C).')),
    h('div.field', h('span', 'Main dominante'), seg([['R', 'Droite'], ['L', 'Gauche']], p.hand, v => { p.hand = v; }))
  ];
}

/* ---------- Premier lancement ---------- */
export function onboarding() {
  const p = { ...state.profile };
  const health = h('input', { type: 'checkbox' });
  const photos = h('input', { type: 'checkbox' });
  const err = h('p.err');
  const ok = h('button.btn.accent.big', { type: 'button', onclick: async () => {
    if (!health.checked) { err.textContent = 'Ce consentement est nécessaire pour enregistrer des mesures.'; return; }
    await saveConsent({ version: CONSENT_VERSION, at: new Date().toISOString(), health: true, photos: photos.checked });
    await saveProfile({ birthYear: p.birthYear ?? null, sex: p.sex ?? null, hand: p.hand ?? 'R' });
    persist();
    go('#/');
  } }, 'Commencer');
  return [
    top(),
    h('h1', 'Bienvenue'),
    h('p', 'KŌMØ mesure 15 domaines du corps avec les capteurs de votre téléphone ou de votre iPad : caméra, micro, capteurs de mouvement, écran tactile.'),
    h('div.notice', h('b', 'Ce que KŌMØ n’est pas. '), 'Ni un dispositif médical, ni un diagnostic. Chaque mesure porte un niveau de preuve ; les mesures exploratoires (D) sont affichées sans interprétation, et ce qui est impossible sans appareil (E) se saisit à la main.'),
    h('div.section-title', 'Vos données'),
    h('ul.steps',
      h('li', 'Tout est calculé et conservé sur cet appareil. Aucun compte, aucun serveur, aucune publicité.'),
      h('li', 'Les flux de la caméra et du micro sont analysés en direct puis oubliés ; seules les valeurs calculées sont enregistrées, sauf les photos que vous choisissez de garder.'),
      h('li', 'Vous pouvez exporter ou effacer toutes vos données à tout moment, dans Réglages.')),
    h('label.toggle', health, h('span', h('b', 'J’accepte que KŌMØ enregistre sur cet appareil des données relatives à ma santé '), '(mesures, réponses aux questionnaires) pour me les afficher et suivre leur évolution. Obligatoire.')),
    h('label.toggle', photos, h('span', h('b', 'J’accepte de conserver des photos '), '(peau, dents, repas, postures) sur cet appareil pour les comparer dans le temps. Facultatif : sans cet accord, les photos sont analysées puis effacées.')),
    h('div.section-title', 'Profil (facultatif)'),
    ...profileFields(p),
    err,
    h('div.actions', ok),
    disclaimer()
  ];
}

/* ---------- Réglages ---------- */
export function settings() {
  const p = { ...state.profile };
  const voice = h('input', { type: 'checkbox', checked: state.settings.voice !== false, onchange: e => saveSettings({ voice: e.target.checked }) });
  const photos = h('input', { type: 'checkbox', checked: !!state.consent?.photos, onchange: e => saveConsent({ ...state.consent, photos: e.target.checked, at: new Date().toISOString() }) });
  const saved = h('small.hint');
  const cal = state.calibration;
  const caps = capabilities();
  const capRow = (ok, label) => h('li', { class: ok ? 'ok' : 'no' }, label);
  return [
    top('Réglages'),
    h('h1', 'Réglages'),
    h('div.section-title', 'Profil'),
    ...profileFields(p),
    h('div.actions', h('button.btn.primary', { type: 'button', onclick: async () => { await saveProfile(p); saved.textContent = 'Enregistré.'; } }, 'Enregistrer le profil'), saved),
    h('div.section-title', 'Pendant les tests'),
    h('label.toggle', voice, h('span', h('b', 'Guidage vocal '), '— consignes et décomptes lus à voix haute. Utile quand le téléphone est posé ou à la ceinture.')),
    h('div.tile', h('h3', 'Calibrage de l’écran'),
      h('p', cal ? `Fait le ${dateFr(cal.at)} : ${cal.pxPerMm.toFixed(2)} pixels par millimètre.` : 'Pas encore fait. Nécessaire pour la vision (acuité, contraste) et les tests de dessin.'),
      h('div.actions', h('a.btn.ghost', { href: '#/test/v.calib' }, cal ? 'Recalibrer' : 'Calibrer'))),
    h('div.tile', h('h3', 'Cet appareil'), h('ul.checks',
      capRow(caps.secure, 'Connexion sécurisée (https)'),
      capRow(caps.camera, 'Caméra'), capRow(caps.microphone, 'Micro'), capRow(caps.motion, 'Capteurs de mouvement'),
      capRow(caps.recognition, 'Reconnaissance vocale (dictée des lettres)'), capRow(caps.speech, 'Synthèse vocale (guidage)'), capRow(caps.wakeLock, 'Écran maintenu allumé'))),
    h('div.section-title', 'Consentement et données'),
    h('p.hint', state.consent ? `Consentement donné le ${dateTimeFr(state.consent.at)} (version ${state.consent.version}).` : 'Pas de consentement enregistré.'),
    h('label.toggle', photos, h('span', h('b', 'Conserver les photos '), 'sur cet appareil.')),
    h('div.actions',
      h('a.btn.ghost', { href: '#/report' }, 'Rapport imprimable'),
      h('button.btn.ghost', { type: 'button', onclick: exportJson }, 'Exporter (JSON)'),
      h('a.btn.ghost', { href: '#/status' }, 'État des mesures')),
    h('div.actions', h('button.btn.danger', { type: 'button', onclick: eraseAll }, 'Effacer toutes mes données')),
    h('p.hint', 'Version 0.1 · protocoles versionnés test par test · aucune donnée envoyée.'),
    disclaimer()
  ];
}

async function exportJson() {
  const data = await exportAll();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: `komo-export-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

async function eraseAll() {
  if (!confirm('Effacer définitivement tous vos résultats, photos, réponses, réglages et le consentement de cet appareil ?')) return;
  await wipe();
  await loadState();
  go('#/welcome');
}

/* ---------- État des mesures : tous les tests, par domaine, avec leur niveau ---------- */
export function status() {
  const all = [...TESTS.values()];
  const count = l => all.filter(t => t.level === l).length;
  return [
    top('Réglages', { backTo: '#/settings' }),
    h('h1', 'État des mesures'),
    h('p', `${all.length} tests dans 15 domaines. Aucun n’est classé A : la validation du protocole KŌMØ sur iPhone et iPad reste à faire. B : ${count('B')} · C : ${count('C')} · D : ${count('D')} · E : ${count('E')}.`),
    levelLegend(),
    ...DOMAINS.map(d => h('div',
      h('div.section-title', `${String(d.n).padStart(2, '0')} · ${d.name}`),
      h('table.hist', h('tbody', testsForDomain(d.id).map(t => h('tr',
        h('td', h('a', { href: `#/test/${t.id}` }, t.title)),
        h('td', levelBadge(t.level, true)),
        h('td.hint', KINDS[t.kind]))))))),
    disclaimer()
  ];
}

/* ---------- Rapport : dernière valeur de chaque test, à imprimer ou à montrer ---------- */
export function report() {
  const age = state.profile.birthYear ? YEAR - state.profile.birthYear : null;
  const sections = DOMAINS.map(d => {
    const rows = testsForDomain(d.id).map(t => [t, lastOf(t.id)]).filter(([, r]) => r);
    if (!rows.length) return null;
    return h('section',
      h('h2', d.name),
      rows.map(([t, r]) => h('div',
        h('h3', { style: { margin: '14px 0 4px' } }, t.title, ' ', h('small.hint', `· ${dateFr(r.startedAt)} · protocole ${r.protocolVersion}`)),
        t.metrics.filter(m => metricValue(m, r.values) !== null).map(m => h('div.row',
          h('span', m.label, ' ', levelBadge(metricLevel(m, t), true)),
          h('b', metricLevel(m, t) === 'D' ? h('span.hint', `${showValue(m, metricValue(m, r.values))} ${m.unit ?? ''} (exploratoire)`) : `${showValue(m, metricValue(m, r.values))} ${m.unit ?? ''}`))),
        r.flags?.length ? h('p.hint', `${r.flags.length} signalement(s) de qualité.`) : null)));
  }).filter(Boolean);
  return [
    top('Rapport', { backTo: '#/settings' }),
    h('div.report',
      h('h1', 'KŌMØ — rapport de mesures'),
      h('p.hint', `Édité le ${dateTimeFr(new Date().toISOString())}${age ? ` · ${age} ans` : ''}${state.profile.sex ? ` · ${{ F: 'femme', M: 'homme', X: 'non précisé' }[state.profile.sex]}` : ''}. Dernière valeur de chaque test. Les niveaux de preuve sont indiqués pour chaque valeur ; les valeurs D sont exploratoires et ne doivent pas être interprétées. Pas de score global.`),
      sections.length ? sections : h('p', 'Aucun résultat pour l’instant.'),
      disclaimer()),
    h('div.actions', h('button.btn.primary', { type: 'button', onclick: () => print() }, 'Imprimer ou enregistrer en PDF'))
  ];
}

