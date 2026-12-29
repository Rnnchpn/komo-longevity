// KŌMØ — outil de séance (29/12/2026). Trois programmes, une même suite : avant, tests, résultats, métriques, compte rendu.
// Démonstration : rien n'est enregistré, rien n'est envoyé. Fermer l'onglet efface tout. Personnes inventées seulement,
// tant qu'un hébergement certifié pour les données de santé n'est pas en place.
import { TESTS, PROGRAMMES, DISCIPLINES, SECURITE, LIEUX, APPAREILS, SOURCES, VERSION, testsDe, tousLesTests, minutesDe } from './programmes/protocole.mjs';
import { securite, lireSeance, priorites, appuis, rendezVous, retenue, horsPlage, coherenceSaut, nb } from './programmes/lecture.mjs';
import { proposer } from './programmes/import-vald.mjs';
import { EXEMPLES } from './exemples.mjs';

const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)], K = window.KOMO, BANC = window.KOMO_BANC, calme = matchMedia('(prefers-reduced-motion: reduce)');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/ ([?!:;»%])/g, '\u00A0$1').replace(/« /g, '«\u00A0');
const auj = () => { const x = new Date(); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const jour = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const lireNb = (s) => { const x = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return Number.isFinite(x) ? x : null; };
const un = (u) => (u === '°' ? '°' : u ? `\u00A0${esc(u)}` : '');
const dire = (t) => { const e = $('[data-dit]'); e.textContent = t; e.classList.add('est-la'); clearTimeout(dire.m); dire.m = setTimeout(() => e.classList.remove('est-la'), 3600); };
const CLES = Object.fromEntries(Object.entries(TESTS).flatMap(([id, t]) => t.champs.map((c) => [c.cle, { id, champ: c }])));
const ETAPES = [['avant', 'Avant'], ['tests', 'Tests'], ['resultats', 'Résultats'], ['metriques', 'Métriques'], ['rendu', 'Compte rendu']];

let S = null, courant = null, scene = null, ecran = 'accueil', minuteur = null;
const ids = () => tousLesTests(S.programme, { discipline: S.profil.discipline, options: S.options });
const garde = () => securite({ ...S.securite, decision: S.decision, age: S.profil.age });
/** Pourquoi un test ne peut pas être fait maintenant, ou rien. */
function empeche(id) {
  const t = TESTS[id], g = garde();
  if (!g.complet && t.effort) return 'Terminez d’abord la page « Avant ».';
  if (t.effort && !g.effort) return g.raisons[0]; if (t.cou && !g.cou) return 'Le cou ne se teste pas aujourd’hui.';
  if (t.saut) {
    if (!g.saut) return 'Pas de saut aujourd’hui : une douleur est signalée.';
    const a = TESTS.appui.champs.map((c) => retenue(c, S.essais[c.cle]));
    if (a.some((x) => x === null)) return 'L’appui sur un pied passe d’abord.'; if (a.some((x) => x < 10)) return 'Appui sous dix secondes : pas de saut aujourd’hui.';
  }
  return '';
}
const fait = (id) => TESTS[id].champs.filter((c) => !c.facultatif).every((c) => (c.choix ? S.essais[c.cle]?.[0] : retenue(c, S.essais[c.cle]) !== null));

function creerSeance(programme, exemple = true) {
  const e = EXEMPLES[programme];
  return { programme, date: auj(), lieu: 'cannes', exemple, profil: exemple ? { ...e.profil } : { nom: '', sexe: 'F', age: null, poids: null, objectif: '', discipline: programme === 'combat' ? 'boxe' : undefined }, securite: { ...(exemple ? e.securite : {}), reponses: {} }, decision: '', options: [], essais: {}, sautes: {}, appareils: {}, avant: exemple ? e.avant : null, notes: null, valide: false };
}

// ── Accueil ──────────────────────────────────────────────────────────────────────────────────────
function accueil() {
  const MER = { longevite: 'aube', golf: 'jour', combat: 'couchant' };
  $('[data-ecran=accueil]').innerHTML = `<div class="s-large"><div class="s-accueil"><h1>Quelle séance aujourd’hui&nbsp;?</h1><p>Rien n’est enregistré ni envoyé. Fermer cet onglet efface tout.</p></div>
  <ul class="k-portes s-portes">${Object.values(PROGRAMMES).map((p) => { const l = tousLesTests(p.id, { discipline: 'mma' }), x = EXEMPLES[p.id].profil; return `<li><div class="k-porte k-porte--${p.id}"><img src="/assets/refonte/img/mer/${MER[p.id]}-m.webp" alt=""><i class="k-porte__soleil" aria-hidden="true"></i><canvas data-corps="${p.geste}" aria-hidden="true"></canvas><div class="k-porte__t"><strong>${esc(p.nom)}</strong><span>${esc(p.accroche)}</span><span class="s-porte__n">${l.length} tests, ${minutesDe(l)} minutes de mesure</span></div><div class="s-porte__b"><button class="k-btn" type="button" data-commencer="${p.id}">Commencer avec ${esc(x.nom.split(' ')[0])}, ${x.age} ans</button><button class="s-verre" type="button" data-finie="${p.id}">Séance finie</button><button class="s-verre" type="button" data-vide="${p.id}">Séance vide</button></div></div></li>`; }).join('')}</ul></div>`;
  $$('[data-corps]').forEach((cv) => { const nom = cv.getAttribute('data-corps'), o = K.camera(nom), t0 = performance.now() / 1000; K.toile(cv, [K.quiFait(nom)], (x, w, h, n) => { const t = calme.matches ? o.instant : n - t0, sol = h * .93, ech = Math.min(sol * .95 / Math.max(o.haut, 1.04), w * (nom === 'golf' ? 1.42 : 1.08) / o.large); K.jouer(x, nom, t, { cx: w / 2 + o.dx * ech, sol: sol + 4, ech }, { reflet: .3, temps: calme.matches ? 0 : n, soleil: [.1, .3, -.8] }); }); });
}

// ── Avant : la personne et la sécurité ───────────────────────────────────────────────────────────
function avant() {
  const p = PROGRAMMES[S.programme], x = S.profil, seg = (nom, val, l) => `<span class="s-seg" role="radiogroup" aria-label="${esc(nom)}">${l.map(([v, t]) => `<label><input type="radio" name="${nom}" value="${v}"${v === val ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</span>`;
  const champ = (cle, nom, val, u = '', type = 'text') => `<label class="s-champ"><span>${esc(nom)}</span><span class="s-champ__v"><input name="${cle}" type="${type}"${u ? ' inputmode="decimal"' : ''} value="${esc(val ?? '')}" autocomplete="off">${u ? `<em>${u}</em>` : ''}</span></label>`;
  $('[data-ecran=avant]').innerHTML = `<div class="s-large"><h1>${esc(p.nom)}${x.nom ? `, ${esc(x.nom)}` : ''}</h1>
  <form class="s-avant" data-form-avant onsubmit="return false">
   <div class="s-bloc"><h2>La personne</h2>
    <div class="s-champs">${champ('nom', 'Prénom et initiale', x.nom)}${champ('age', 'Âge', x.age, 'ans')}${champ('poids', 'Poids', x.poids, 'kg')}<div class="s-champ"><span>Sexe, pour les repères</span>${seg('sexe', x.sexe, [['F', 'Femme'], ['M', 'Homme']])}</div></div>
    ${champ('objectif', 'Ce qu’elle veut retrouver ou garder', x.objectif)}
    ${S.programme === 'combat' ? `<div class="s-champs"><label class="s-champ"><span>Discipline</span><select name="discipline">${Object.entries(DISCIPLINES).map(([k, v]) => `<option value="${k}"${k === x.discipline ? ' selected' : ''}>${esc(v.nom)}</option>`).join('')}</select></label>${champ('combat', 'Date du combat', x.combat, '', 'date')}</div>` : ''}
    <label class="s-champ"><span>Lieu</span><select name="lieu">${LIEUX.map((l) => `<option value="${l.id}"${l.id === S.lieu ? ' selected' : ''}>${esc(l.nom)}${l.confirme ? '' : ' (à confirmer)'}</option>`).join('')}</select></label>
    <fieldset class="s-options"><legend>Tests en plus</legend>${p.options.map((o) => `<label><input type="checkbox" name="option" value="${o}"${S.options.includes(o) ? ' checked' : ''}><span>${esc(TESTS[o].nom)}</span></label>`).join('')}</fieldset>
   </div>
   <div class="s-bloc"><h2>Avant l’effort</h2>
    <div class="s-champs s-champs--2">${champ('systole', 'Tension, premier chiffre', S.securite.systole, 'mmHg')}${champ('diastole', 'Second chiffre', S.securite.diastole, 'mmHg')}</div>
    <ul class="s-questions">${SECURITE.map((q) => `<li><p id="q-${q.cle}">${esc(q.texte)}</p><span class="s-seg" role="radiogroup" aria-labelledby="q-${q.cle}">${[['non', 'Non'], ['oui', 'Oui']].map(([v, t]) => `<label><input type="radio" name="q-${q.cle}" value="${v}"${S.securite.reponses[q.cle] === (v === 'oui') ? ' checked' : ''}><span>${t}</span></label>`).join('')}</span></li>`).join('')}</ul>
    ${S.exemple ? '<button class="k-link s-lien" type="button" data-tout-non>Répondre « non » partout</button>' : ''}
    <label class="s-champ" data-decision hidden><span>Votre décision écrite</span><textarea name="decision" rows="2">${esc(S.decision)}</textarea></label>
   </div>
   <div class="s-verdict" data-verdict aria-live="polite"></div>
  </form></div>`;
  verdict();
}
function verdict() {
  const g = garde(), v = $('[data-verdict]'), l = ids(), non = l.filter((i) => { const t = TESTS[i]; return (t.effort && !g.effort) || (t.saut && !g.saut) || (t.cou && !g.cou); });
  $('[data-decision]').hidden = !SECURITE.some((q) => q.bloque === 'decision' && S.securite.reponses[q.cle]);
  const etat = !g.complet ? 'attente' : g.raisons.length ? 'garde' : 'libre';
  v.className = `s-verdict est-${etat}`;
  v.innerHTML = `<div><strong>${!g.complet ? 'Tension et cinq réponses, puis on commence.' : g.report ? 'Séance reportée.' : !g.effort ? (non.length < l.length ? 'Seulement les tests de mobilité aujourd’hui.' : 'Pas de test aujourd’hui.') : non.length ? 'On commence, avec prudence.' : 'Tous les tests sont possibles.'}</strong><p>${g.raisons.length ? g.raisons.map(esc).join(' ') : `${l.length} tests, environ ${minutesDe(l)} minutes. Le rendez-vous dure ${PROGRAMMES[S.programme].rdv} minutes.`}${g.sppb ? ' Après 70 ans, restez à portée de main pour l’équilibre.' : ''}</p></div><button class="k-btn" type="button" data-aller="tests"${g.complet && !g.report && non.length < l.length ? '' : ' disabled'}>Commencer les tests</button>`;
}

// ── Tests ────────────────────────────────────────────────────────────────────────────────────────
function listeTests() {
  $('[data-liste]').innerHTML = testsDe(S.programme, { discipline: S.profil.discipline, options: S.options }).map((p) => `<h2>${esc(p.nom)}</h2><ul>${p.tests.map((id) => { const e = fait(id) ? 'fait' : S.sautes[id] ? 'saute' : empeche(id) ? 'garde' : ''; return `<li><button type="button" data-test="${id}" class="${e ? `est-${e}` : ''}"${id === courant ? ' aria-current="step"' : ''}><i aria-hidden="true"></i>${esc(TESTS[id].nom)}<span class="k-sr">${e === 'fait' ? ', fait' : e === 'saute' ? ', non fait' : e === 'garde' ? ', bloqué' : ''}</span></button></li>`; }).join('')}</ul>`).join('');
}
const banc = (t) => (t.banc && BANC.existe(t.banc) ? t.banc : `~${t.geste}`);
function poserScene() {
  const t = TESTS[courant], cle = banc(t), vif = $('[data-vif]'), u = $('[data-vif-u]');
  if (!scene) scene = BANC.installer($('[data-ecran=tests] canvas'), cle, { suivi: (s, b, v) => { if (b.genre === 'geste') { vif.textContent = ''; return; } let x = b.ecart ? Math.abs(v[0] - v[1]) : b.signe ? Math.abs(v[0]) : v[0]; vif.textContent = nb(x, b.dec); } });
  else scene.choisir(cle);
  const b = scene.banc(); u.textContent = b.genre === 'geste' ? '' : b.u === 'poids' ? '× le poids' : b.u; vif.textContent = ''; scene.lire(!calme.matches);
}
/** L'horizon d'une mesure : l'échelle, le repère publié, le bilan d'avant, et le soleil posé sur la valeur du jour. */
function axe(test, champ, v, a) {
  const e = Array.isArray(champ.echelle) ? champ.echelle : champ.echelle?.[S.profil.sexe] ?? [champ.min, champ.max], inv = champ.sens === 'bas';
  const x = (n) => { let r = Math.max(0, Math.min(1, (n - e[0]) / (e[1] - e[0]))); return `${((inv ? 1 - r : r) * 100).toFixed(1)}%`; }, s = test.repere ? test.repere.sexe?.[S.profil.sexe] ?? test.repere.seuil : null;
  const dit = Number.isFinite(v) ? `${champ.nom} : ${nb(v, champ.dec)} ${champ.unite}${Number.isFinite(a) ? `, avant ${nb(a, champ.dec)}` : ''}${s ? `, repère ${nb(s, champ.dec)}` : ''}` : `${champ.nom} : pas encore mesuré`;
  return `<span class="s-axe${Number.isFinite(v) ? ' est-pose' : ''}" role="img" aria-label="${esc(dit)}">${s !== null ? `<b style="left:${x(s)}" title="Repère publié"></b>` : ''}${Number.isFinite(a) ? `<u style="left:${x(a)}" title="Bilan précédent"></u>` : ''}<i style="left:${Number.isFinite(v) ? x(v) : x(inv ? e[1] : e[0])}"></i></span>`;
}
const kilos = (champ, v) => (champ.paire === 'prehension' && Number.isFinite(v) ? ` <small>${nb(v / 9.81, 0)} kg</small>` : '');
function saisie() {
  const id = courant, t = TESTS[id], stop = empeche(id), l = ids(), i = l.indexOf(id), tps = t.champs.some((c) => c.outil);
  const champs = t.champs.map((c) => {
    if (c.choix) return `<div class="s-mesure"><p class="s-mesure__n">${esc(c.nom)}</p><span class="s-seg s-seg--large" role="radiogroup" aria-label="${esc(c.nom)}">${c.choix.map((o) => `<label><input type="radio" name="${c.cle}" value="${esc(o)}"${S.essais[c.cle]?.[0] === o ? ' checked' : ''} data-choix="${c.cle}"><span>${esc(o)}</span></label>`).join('')}</span></div>`;
    const v = retenue(c, S.essais[c.cle]), a = S.avant?.valeurs?.[c.cle];
    return `<div class="s-mesure"><div class="s-mesure__t"><p class="s-mesure__n">${esc(c.nom)}</p><p class="s-mesure__v" data-retenue="${c.cle}">${v === null ? '' : `<b class="k-num">${nb(v, c.dec)}</b>${un(c.unite)}${kilos(c, v)}`}</p></div>
     <div data-axe="${c.cle}">${axe(t, c, v, a)}</div>
     <div class="s-essais">${Array.from({ length: c.essais }, (_, k) => `<label><span class="k-sr">${esc(c.nom)}, essai ${k + 1}, en ${esc(c.unite || 'nombre')}</span><input inputmode="decimal" autocomplete="off" placeholder="${c.essais > 1 ? `Essai ${k + 1}` : c.unite || 'Nombre'}" value="${S.essais[c.cle]?.[k] !== undefined && S.essais[c.cle][k] !== null ? nb(S.essais[c.cle][k], c.dec) : ''}" data-essai="${c.cle}" data-k="${k}"${stop ? ' disabled' : ''}></label>`).join('')}${c.outil ? `<button type="button" class="s-chrono" data-chrono="${c.cle}"${stop ? ' disabled' : ''} aria-label="Chronomètre, ${esc(c.nom)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></button>` : ''}</div></div>`;
  }).join('');
  $('[data-saisie]').innerHTML = `<div class="s-saisie__h"><p>${i + 1} sur ${l.length}</p><h1>${esc(t.nom)}</h1><p class="s-consigne">«\u00A0${esc(t.consigne)}\u00A0»</p></div>
   ${stop ? `<p class="s-stop">${esc(stop)}</p>` : ''}
   <div class="s-mesures">${champs}</div><p class="s-alerte" data-alerte role="alert"></p>
   <details class="s-proto"><summary>Protocole et appareil</summary><p>${esc(t.protocole)}</p>${t.appareils.length > 1 ? `<label class="s-champ"><span>Appareil utilisé</span><select data-appareil>${t.appareils.map((a) => `<option value="${a}"${(S.appareils[id] || t.appareils[0]) === a ? ' selected' : ''}>${esc(APPAREILS[a].nom)}</option>`).join('')}</select></label>` : `<p>Appareil : ${esc(APPAREILS[t.appareils[0]].nom)}</p>`}${t.repere ? `<p>Repère : ${esc(t.repere.texte)}. <a href="${SOURCES[t.repere.source].url}" target="_blank" rel="noopener">${esc(SOURCES[t.repere.source].texte)}</a></p>` : '<p>Pas de repère publié : la personne se compare à elle-même.</p>'}</details>
   <div class="s-saisie__b">${stop ? '' : `<button class="k-btn k-btn--ghost" type="button" data-simuler>Simuler la mesure</button>`}<select data-saute aria-label="Ne pas faire ce test"><option value="">Ne pas faire</option>${['Refus', 'Douleur', 'Fatigue', 'Pas le temps', 'Appareil absent', 'Décision médicale'].map((r) => `<option${S.sautes[id] === r ? ' selected' : ''}>${r}</option>`).join('')}</select><button class="k-btn" type="button" data-suivant>${i === l.length - 1 ? 'Voir les résultats' : 'Suivant'}</button></div>`;
  alerte();
}
function alerte() {
  const t = TESTS[courant], a = []; for (const c of t.champs) if (!c.choix) for (const x of S.essais[c.cle] || []) if (Number.isFinite(x) && horsPlage(c, x)) a.push(`${c.nom} : ${nb(x, c.dec)} ${c.unite} sort de la plage possible (${nb(c.min, 0)} à ${nb(c.max, 0)}). Vérifiez l’unité.`);
  if (courant === 'cmj') { const [h, , j] = t.champs.map((c) => retenue(c, S.essais[c.cle])), k = coherenceSaut(h, j, S.profil.poids); if (k && !k.ok) a.push(`La hauteur (${nb(h, 1)} cm) et l’impulsion (qui donnerait ${nb(k.attendue, 1)} cm) ne vont pas ensemble. Vérifiez le poids ou la saisie.`); }
  $('[data-alerte]').textContent = a[0] || '';
}
function rafraichir(cle) {
  const { id, champ } = CLES[cle], v = retenue(champ, S.essais[cle]); $(`[data-retenue="${cle}"]`).innerHTML = v === null ? '' : `<b class="k-num">${nb(v, champ.dec)}</b>${un(champ.unite)}${kilos(champ, v)}`;
  const boite = $(`[data-axe="${cle}"]`), neuf = d.createElement('div'); neuf.innerHTML = axe(TESTS[id], champ, v, S.avant?.valeurs?.[cle]); const a = $('.s-axe', boite), n = neuf.firstChild; a.className = n.className; a.setAttribute('aria-label', n.getAttribute('aria-label')); $('i', a).style.left = $('i', n).style.left;
  delete S.sautes[id]; S.notes = null; S.valide = false; listeTests(); alerte();
}
function ouvrirTest(id) { arreter(); courant = id; listeTests(); saisie(); poserScene(); const li = $('[data-liste] [aria-current]'); if (li) li.scrollIntoView({ block: 'nearest', inline: 'center' }); }
function suivant() { const l = ids(), i = l.indexOf(courant); if (i === l.length - 1) aller('resultats'); else { ouvrirTest(l[i + 1]); $('[data-saisie]').scrollTop = 0; } }
/** Valeurs de démonstration : celles de l'exemple, sinon le milieu de l'échelle. */
function valeursDe(id) { const e = EXEMPLES[S.programme].essais; return Object.fromEntries(TESTS[id].champs.map((c) => [c.cle, e[c.cle] ? [...e[c.cle]] : c.choix ? [c.choix[0]] : Array.from({ length: c.essais }, (_, k) => { const x = Array.isArray(c.echelle) ? c.echelle : c.echelle[S.profil.sexe]; return +(x[0] + (x[1] - x[0]) * (.44 + .03 * k)).toFixed(c.dec); })])); }
let sim = 0;
function simuler() {
  const v = valeursDe(courant), n = ++sim, id = courant, max = Math.max(...Object.values(v).map((x) => x.length)); for (const c of TESTS[id].champs) S.essais[c.cle] = []; $('[data-simuler]').disabled = true; scene.choisir(banc(TESTS[id])); scene.lire(!calme.matches);
  for (let k = 0; k < max; k++) setTimeout(() => { if (n !== sim || courant !== id) return; for (const [cle, l] of Object.entries(v)) if (l[k] !== undefined) { S.essais[cle][k] = l[k]; const ch = CLES[cle].champ; if (ch.choix) { const r = $(`[data-choix="${cle}"][value="${l[k]}"]`); if (r) r.checked = true; listeTests(); } else { const e = $(`[data-essai="${cle}"][data-k="${k}"]`); if (e) e.value = nb(l[k], ch.dec); rafraichir(cle); } } if (k === max - 1) { $('[data-simuler]').disabled = false; dire('Mesure d’exemple posée.'); } }, calme.matches ? 0 : 700 + k * 650);
}
function arreter() { if (minuteur) { cancelAnimationFrame(minuteur.r); minuteur = null; } }
function chrono(b) {
  const cle = b.getAttribute('data-chrono'), c = CLES[cle].champ;
  if (minuteur && minuteur.cle === cle) { finir(); return; } arreter(); let k = $$(`[data-essai="${cle}"]`).findIndex((e) => !e.value); if (k < 0) k = 0; const e = $(`[data-essai="${cle}"][data-k="${k}"]`), t0 = performance.now(); b.classList.add('est-actif'); b.setAttribute('aria-label', 'Arrêter le chronomètre'); minuteur = { cle, r: 0 };
  function finir() { const s = Math.min(c.max, (performance.now() - t0) / 1000); arreter(); b.classList.remove('est-actif'); b.setAttribute('aria-label', `Chronomètre, ${c.nom}`); e.value = nb(s, c.dec); (S.essais[cle] ||= [])[k] = +s.toFixed(c.dec); rafraichir(cle); }
  chrono.finir = finir; (function tour() { const s = (performance.now() - t0) / 1000; if (c.outil === 'tenue' && s >= c.max) { finir(); return; } e.value = nb(s, 1); if (minuteur) minuteur.r = requestAnimationFrame(tour); })();
}

// ── Résultats ────────────────────────────────────────────────────────────────────────────────────
const ECART = 'Un écart entre les deux côtés se surveille. Il ne prédit pas une blessure.';
const lecture = () => lireSeance(S);
const notes = (l) => (S.notes ||= priorites(l).map((p) => ({ ...p })));
const motDe = (x) => { const m = x.mesures.map((y) => y.lecture); if (!x.fait) return S.sautes[x.id] ? `Non fait : ${S.sautes[x.id].toLowerCase()}` : 'Non mesuré'; if (m.some((y) => y.bon === false)) return 'Sous le repère'; if (m.some((y) => y.suite === 'En recul')) return 'En recul'; if (m.some((y) => y.suite === 'En progrès')) return m.some((y) => y.bon) ? 'Dans le repère, en progrès' : 'En progrès'; if (m.every((y) => y.bon)) return 'Dans le repère'; return m[0].mot; };
function resultats() {
  const l = lecture(), p = notes(l), f = appuis(l), e = $('[data-ecran=resultats]');
  if (!l.faits) { e.innerHTML = '<div class="s-large s-rien"><h1>Pas encore de résultat.</h1><p>Faites au moins un test.</p><button class="k-btn" type="button" data-aller="tests">Aller aux tests</button></div>'; return; }
  e.innerHTML = `<div class="s-large"><div class="s-res__h"><h1>${esc(S.profil.nom || 'La séance')}</h1><p>${l.faits} tests sur ${l.total}.${S.avant ? ` Trait : bilan du ${jour(S.avant.date)}.` : ' Premier bilan : point de départ.'} Pointillé : repère publié.</p></div>
  <section class="s-prio" aria-labelledby="s-p"><h2 id="s-p">${p.length > 1 ? `${p.length} priorités` : p.length ? 'Une priorité' : 'Aucune priorité'}</h2><p class="s-prio__q">Brouillon proposé à partir des mesures. Corrigez, puis validez.</p><ol>${p.map((x, i) => `<li><div><h3>${esc(x.titre)}</h3><p>${esc(x.fait)}</p></div><label><span class="k-sr">Ce que la personne va travailler, priorité ${i + 1}</span><textarea rows="2" data-note="${i}">${esc(x.travail)}</textarea></label><button type="button" data-retirer="${i}" aria-label="Retirer cette priorité">Retirer</button></li>`).join('')}</ol>
  ${p.some((x) => x.ecart) ? `<p class="s-plus">${ECART}</p>` : ''}${f.length ? `<p class="s-plus"><strong>Ce qui va bien</strong> ${f.map((x) => `${esc(x.titre)} : ${esc(x.fait.replace(/\.\s*Dans le repère\.$/, ''))}`).join('. ')}.</p>` : ''}
  <div class="s-valide"><label class="k-consent"><input type="checkbox" data-valide${S.valide ? ' checked' : ''}><span>J’ai relu les mesures et les priorités.</span></label><button class="k-btn" type="button" data-aller="rendu"${S.valide ? '' : ' disabled'}>Compte rendu</button></div></section>
  <div class="s-domaines">${l.domaines.map((x) => `<section><h2>${esc(x.nom)}</h2>${x.lignes.map((y) => `<article class="${y.fait ? '' : 'est-vide'}"><header><h3>${esc(y.test.nom)}</h3><p>${esc(motDe(y))}</p></header>${y.fait ? y.mesures.map((m) => (m.champ.choix ? `<p class="s-obs">${esc(m.valeur || '')}</p>` : m.valeur === null ? '' : `<div class="s-ligne"><span>${esc(y.mesures.length > 1 ? m.champ.nom : '')}</span>${axe(y.test, m.champ, m.valeur, m.avant)}<b class="k-num">${nb(m.valeur, m.champ.dec)}<small>${un(m.champ.unite)}</small></b></div>`)).join('') : ''}${y.ecart?.net ? `<p class="s-ecart">${y.ecart.points} ${y.ecart.unite === '%' ? '%' : 'degrés'} d’écart, côté ${y.ecart.faible}. À surveiller.</p>` : ''}</article>`).join('')}</section>`).join('')}</div></div>`;
}

// ── Métriques : tout ce qui a été mesuré, brut et retenu ─────────────────────────────────────────
const margeTexte = (t) => (!t.marge ? '' : t.marge.seuil ? `seuil ${nb(t.marge.seuil)} s` : t.marge.pct ? `${t.marge.pct} %` : `${nb(t.marge.abs, t.marge.abs % 1 ? 1 : 0)}${un(t.champs[0].unite)}`) + (t.marge?.provisoire ? ', provisoire' : '');
function lignesMetriques() {
  return lecture().lignes.flatMap((x) => x.mesures.map((m) => ({ domaine: x.domaine, test: x.test.nom, mesure: m.champ.nom, unite: m.champ.unite || '', essais: (S.essais[m.champ.cle] || []).filter((y) => y !== null && y !== undefined), retenue: m.valeur, regle: m.champ.choix ? 'observation' : { max: 'le meilleur', min: 'le plus court', moyenne: 'moyenne' }[m.champ.garder], avant: m.avant, marge: margeTexte(x.test), mot: m.valeur === null ? (S.sautes[x.id] || 'Non mesuré') : m.lecture.suite || m.lecture.mot, appareil: APPAREILS[S.appareils[x.id] || x.test.appareils[0]].nom, ecart: m.champ.cote === 'd' && x.ecart ? `${x.ecart.points}${un(x.ecart.unite)}` : '', dec: m.champ.dec ?? 0 })));
}
function metriques() {
  const l = lignesMetriques(), faits = l.filter((x) => x.retenue !== null), n = l.reduce((s, x) => s + x.essais.length, 0);
  $('[data-ecran=metriques]').innerHTML = `<div class="s-large"><div class="s-res__h"><h1>Métriques</h1><p>${n} essais, ${faits.length} valeurs retenues. Les essais bruts ne sont jamais modifiés.</p></div>
  <div class="s-outils"><button class="k-btn k-btn--ghost" type="button" data-csv>Exporter en CSV</button><label class="k-btn k-btn--ghost s-fichier">Importer un fichier VALD Hub<input type="file" accept=".csv,text/csv" data-import></label><button class="k-link s-lien" type="button" data-essai-import>Essayer avec un fichier d’exemple</button></div>
  <div data-propositions></div>
  <div class="s-defile" tabindex="0" role="region" aria-label="Tableau des métriques"><table class="s-table"><thead><tr><th scope="col">Test</th><th scope="col">Mesure</th><th scope="col">Essais</th><th scope="col">Retenu</th><th scope="col">Avant</th><th scope="col">Écart G/D</th><th scope="col">Marge</th><th scope="col">Lecture</th><th scope="col">Appareil</th></tr></thead><tbody>${l.map((x, i) => `<tr class="${x.retenue === null ? 'est-vide' : ''}${i && l[i - 1].test === x.test ? ' est-suite' : ''}"><th scope="row">${i && l[i - 1].test === x.test ? `<span class="k-sr">${esc(x.test)}</span>` : esc(x.test)}</th><td>${esc(x.mesure)}</td><td class="k-num">${x.essais.map((y) => (typeof y === 'number' ? nb(y, x.dec) : esc(y))).join(' · ')}</td><td class="k-num"><b>${typeof x.retenue === 'number' ? nb(x.retenue, x.dec) : ''}</b>${typeof x.retenue === 'number' ? un(x.unite) : ''}</td><td class="k-num">${typeof x.avant === 'number' ? nb(x.avant, x.dec) : ''}</td><td class="k-num">${esc(x.ecart)}</td><td>${esc(x.marge)}</td><td>${esc(x.mot)}</td><td>${esc(x.appareil)}</td></tr>`).join('')}</tbody></table></div>
  <p class="s-note">Protocole ${VERSION}. Les marges « provisoires » viennent de l’usage : KŌMØ les remplacera par ses propres mesures répétées. Aucune note globale, aucun âge du corps.</p></div>`;
}
const CSV_EXEMPLE = 'Name,Test Type,Date,BW [KG],Jump Height (Imp-Mom) [cm],Peak Power / BM [W/kg],Concentric Impulse [N s],Movement,Laterality,Max Force (N)\nEXEMPLE,CMJ,04/01/2027,82,24.6,36.2,180,,,\nEXEMPLE,,04/01/2027,,,,,Grip Squeeze,Left,396\nEXEMPLE,,04/01/2027,,,,,Grip Squeeze,Right,421\nEXEMPLE,,04/01/2027,,,,,Hip Adduction,Left,236\nEXEMPLE,,04/01/2027,,,,,Hip Adduction,Right,309\nEXEMPLE,Unknown test,04/01/2027,,,,,,,';
let lot = [];
function propositions(texte) {
  const r = proposer(texte), l = ids(); lot = r.propositions.filter((x) => CLES[x.cle]); const b = $('[data-propositions]');
  b.innerHTML = `<section class="s-import"><h2>${lot.length ? `${lot.length} valeurs reconnues` : 'Aucune valeur reconnue'}</h2><p>Vérifiez chaque ligne. Rien n’est écrit avant votre accord.</p>${lot.length ? `<ul>${lot.map((x, i) => { const { id, champ } = CLES[x.cle], dedans = l.includes(id), arr = empeche(id), hors = horsPlage(champ, x.valeur), non = !dedans || arr || hors; return `<li><label><input type="checkbox" data-lot="${i}"${non ? ' disabled' : ' checked'}><span><strong>${esc(TESTS[id].nom)}, ${esc(champ.nom.toLowerCase())}</strong> ${nb(x.valeur, champ.dec)} ${esc(champ.unite)}<small>${!dedans ? 'Test absent de cette séance' : arr ? esc(arr) : hors ? 'Hors de la plage possible' : `Ligne ${x.ligne}, colonne «\u00A0${esc(x.colonne)}\u00A0»`}</small></span></label></li>`; }).join('')}</ul><button class="k-btn" type="button" data-poser>Ajouter les valeurs cochées</button>` : ''}${r.inconnues.length ? `<p class="s-note">Non reconnu : ${r.inconnues.map((x) => `ligne ${x.ligne}, ${esc(x.raison.toLowerCase())}`).join(' ; ')}.</p>` : ''}</section>`;
  b.scrollIntoView({ block: 'nearest', behavior: calme.matches ? 'auto' : 'smooth' });
}
function exporter() {
  const q = (x) => `"${String(x ?? '').replace(/"/g, '""')}"`, l = lignesMetriques();
  const t = `\uFEFF${[['Séance', 'Date', 'Protocole', 'Test', 'Mesure', 'Unité', 'Essais', 'Retenu', 'Règle', 'Avant', 'Écart G/D', 'Marge', 'Lecture', 'Appareil'], ...l.map((x) => [`${PROGRAMMES[S.programme].nom} (démonstration)`, S.date, VERSION, x.test, x.mesure, x.unite, x.essais.map((y) => (typeof y === 'number' ? nb(y, x.dec) : y)).join(' | '), typeof x.retenue === 'number' ? nb(x.retenue, x.dec) : x.retenue ?? '', x.regle, typeof x.avant === 'number' ? nb(x.avant, x.dec) : '', x.ecart, x.marge, x.mot, x.appareil])].map((r) => r.map(q).join(';')).join('\r\n')}`;
  const a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' })); a.download = `komo-${S.programme}-${S.date}-demonstration.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); dire('Fichier CSV créé sur cet appareil.');
}

// ── Compte rendu ─────────────────────────────────────────────────────────────────────────────────
function rendu() {
  const e = $('[data-ecran=rendu]'); if (!S.valide) { e.innerHTML = '<div class="s-large s-rien"><h1>Relisez d’abord.</h1><p>Le compte rendu s’ouvre après votre relecture des mesures et des priorités.</p><button class="k-btn" type="button" data-aller="resultats">Voir les résultats</button></div>'; return; }
  const l = lecture(), p = notes(l), f = appuis(l), lieu = LIEUX.find((x) => x.id === S.lieu), rdv = rendezVous(S.programme, S.date, S.profil.combat), P = PROGRAMMES[S.programme];
  e.innerHTML = `<div class="s-large s-rendu__h"><h1 class="k-sr">Compte rendu</h1><button class="k-btn" type="button" data-imprimer>Imprimer ou enregistrer en PDF</button></div>
  <article class="s-feuille"><p class="s-feuille__demo">Exemple avec une personne inventée</p>
   <header><div><p class="s-feuille__p">Bilan ${esc(P.nom)}</p><h2>${esc(S.profil.nom || 'Sans nom')}</h2><p>${S.profil.age ? `${S.profil.age} ans, ` : ''}${jour(S.date)}, ${esc(lieu.nom)}${lieu.confirme ? '' : ' (à confirmer)'}</p></div>${S.profil.objectif ? `<p class="s-feuille__but">«\u00A0${esc(S.profil.objectif)}\u00A0»</p>` : ''}</header>
   <section><h3>${p.length > 1 ? `Vos ${p.length === 2 ? 'deux' : 'trois'} priorités` : p.length ? 'Votre priorité' : 'Pas de priorité aujourd’hui'}</h3><ol class="s-feuille__o">${p.map((x) => `<li><strong>${esc(x.titre)}</strong><p>${esc(x.travail)}</p><small>${esc(x.fait)}</small></li>`).join('')}</ol>${p.some((x) => x.ecart) ? `<p class="s-feuille__l">${ECART}</p>` : ''}</section>
   ${f.length ? `<section><h3>Ce qui va bien</h3><ul class="s-feuille__u">${f.map((x) => `<li><strong>${esc(x.titre)}</strong> ${esc(x.fait)}</li>`).join('')}</ul></section>` : ''}
   <section><h3>Vos mesures</h3><div class="s-feuille__m">${l.lignes.filter((x) => x.fait).map((x) => `<div><p>${esc(x.test.nom)}<span>${esc(motDe(x))}</span></p>${x.mesures.filter((m) => m.valeur !== null).map((m) => (m.champ.choix ? '' : `<div class="s-ligne"><span>${esc(x.mesures.length > 1 ? m.champ.nom : '')}</span>${axe(x.test, m.champ, m.valeur, m.avant)}<b class="k-num">${nb(m.valeur, m.champ.dec)}<small>${un(m.champ.unite)}</small></b></div>`)).join('')}</div>`).join('')}</div><p class="s-feuille__l">Le soleil est votre mesure du jour. Le trait est le bilan précédent. Le pointillé est un repère publié, quand il existe.</p></section>
   <section class="s-feuille__f"><div><h3>Prochains rendez-vous</h3>${rdv.map((x) => `<p><strong>${esc(x.nom)}</strong> ${jour(x.date)}</p>`).join('')}</div><div><h3>Relu et signé par</h3><p class="s-feuille__s"></p></div></section>
   <footer>Ce bilan décrit des mesures. Il ne pose pas de diagnostic et ne remplace pas une consultation. En cas de douleur ou de doute, parlez-en à votre médecin. Protocole ${VERSION}.</footer></article>`;
}

// ── Aller d'un écran à l'autre ───────────────────────────────────────────────────────────────────
const RENDRE = { accueil, avant, resultats, metriques, rendu, tests: () => { if (!ids().includes(courant)) courant = ids()[0]; ouvrirTest(courant); } };
function aller(e) {
  arreter(); sim++; if (e !== 'accueil' && !S) e = 'accueil'; ecran = e; if (e === 'accueil') { S = null; courant = null; }
  $$('[data-ecran]').forEach((s) => { s.hidden = s.getAttribute('data-ecran') !== e; }); const n = $('[data-nav-seance]'); n.hidden = e === 'accueil'; d.body.setAttribute('data-ecran-actif', e);
  n.innerHTML = ETAPES.map(([k, t]) => `<button type="button" data-aller="${k}"${k === e ? ' aria-current="page"' : ''}>${t}</button>`).join(''); RENDRE[e](); scrollTo({ top: 0, behavior: 'instant' }); d.title = `${e === 'accueil' ? 'Séance KŌMØ' : ETAPES.find((x) => x[0] === e)[1]} | démonstration`; if (aller.deja) $('#contenu').focus({ preventScroll: true }); aller.deja = true; const c = $('[aria-current]', n); if (c) c.scrollIntoView({ inline: 'center', block: 'nearest' });
}
function finie(programme) {
  S = creerSeance(programme); SECURITE.forEach((q) => { S.securite.reponses[q.cle] = false; });
  for (const id of ids()) if (!empeche(id)) for (const [c, v] of Object.entries(valeursDe(id))) S.essais[c] = v; else S.sautes[id] = 'Décision médicale'; aller('resultats');
}

d.addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return; const a = (k) => b.getAttribute(k);
  if (a('data-aller')) aller(a('data-aller')); else if (a('data-commencer')) { S = creerSeance(a('data-commencer')); aller('avant'); } else if (a('data-vide')) { S = creerSeance(a('data-vide'), false); aller('avant'); } else if (a('data-finie')) finie(a('data-finie'));
  else if (a('data-test')) ouvrirTest(a('data-test')); else if (b.hasAttribute('data-suivant')) suivant(); else if (b.hasAttribute('data-simuler')) simuler();
  else if (a('data-chrono')) { if (minuteur && minuteur.cle === a('data-chrono')) chrono.finir(); else chrono(b); }
  else if (b.hasAttribute('data-tout-non')) { SECURITE.forEach((q) => { S.securite.reponses[q.cle] = false; }); avant(); $('[data-verdict] button').focus({ preventScroll: true }); }
  else if (a('data-retirer')) { S.notes.splice(+a('data-retirer'), 1); S.valide = false; resultats(); } else if (b.hasAttribute('data-csv')) exporter(); else if (b.hasAttribute('data-essai-import')) propositions(CSV_EXEMPLE); else if (b.hasAttribute('data-imprimer')) print();
  else if (b.hasAttribute('data-poser')) { let n = 0; $$('[data-lot]:checked').forEach((c) => { const x = lot[+c.getAttribute('data-lot')], { champ } = CLES[x.cle]; (S.essais[x.cle] ||= []); S.essais[x.cle] = [...S.essais[x.cle].filter((y) => y !== null && y !== undefined), +x.valeur.toFixed(champ.dec)]; n++; }); S.notes = null; S.valide = false; metriques(); dire(`${n} ${n > 1 ? 'valeurs ajoutées' : 'valeur ajoutée'}.`); }
});
d.addEventListener('input', (ev) => {
  const e = ev.target, f = e.closest('[data-form-avant]');
  if (f) {
    const n = e.name, v = e.value; if (n === 'option') S.options = $$('[name=option]:checked', f).map((x) => x.value); else if (n.startsWith('q-')) S.securite.reponses[n.slice(2)] = v === 'oui'; else if (n === 'systole' || n === 'diastole') S.securite[n] = lireNb(v); else if (n === 'decision') S.decision = v; else if (n === 'lieu') S.lieu = v; else if (n === 'age' || n === 'poids') S.profil[n] = lireNb(v); else S.profil[n] = v;
    if (n !== 'decision' || ev.type === 'input') verdict(); return;
  }
  if (e.hasAttribute('data-essai')) { const cle = e.getAttribute('data-essai'), l = (S.essais[cle] ||= []); l[+e.getAttribute('data-k')] = lireNb(e.value); rafraichir(cle); }
  else if (e.hasAttribute('data-choix')) { S.essais[e.getAttribute('data-choix')] = [e.value]; delete S.sautes[courant]; S.notes = null; S.valide = false; listeTests(); }
  else if (e.hasAttribute('data-saute')) { if (e.value) { S.sautes[courant] = e.value; for (const c of TESTS[courant].champs) delete S.essais[c.cle]; S.notes = null; S.valide = false; suivant(); } else delete S.sautes[courant]; }
  else if (e.hasAttribute('data-appareil')) S.appareils[courant] = e.value;
  else if (e.hasAttribute('data-note')) { S.notes[+e.getAttribute('data-note')].travail = e.value; S.valide = false; const v = $('[data-valide]'); v.checked = false; $('.s-valide .k-btn').disabled = true; }
  else if (e.hasAttribute('data-valide')) { S.valide = e.checked; $('.s-valide .k-btn').disabled = !e.checked; }
  else if (e.hasAttribute('data-import')) { const x = e.files[0]; if (x) x.text().then(propositions); e.value = ''; }
});
d.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.hasAttribute?.('data-essai')) { const l = $$('[data-essai]'), i = l.indexOf(ev.target); (l[i + 1] || $('[data-suivant]')).focus(); ev.preventDefault(); } });
addEventListener('beforeunload', (ev) => { if (S && Object.keys(S.essais).length && !S.exemple) { ev.preventDefault(); ev.returnValue = ''; } });
const direct = new URLSearchParams(location.search).get('exemple'); if (PROGRAMMES[direct]) finie(direct); else aller('accueil');
