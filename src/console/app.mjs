// La console de Renan. Elle lit une vue d'ensemble, note des ventes, et n'ouvre aucun dossier.
// Sans compte : seulement l'exemple (/console/?exemple). Le jeton vit dans l'onglet et disparaît avec lui.
import * as V from './vue.mjs';
import { exemple } from './exemple.mjs';

const BASE = 'https://uqlolefsiktbznnymriy.supabase.co', CLE = 'sb_publishable_3sUsinfJ_nMFI44OXozkKQ_jmGG8w7n', COFFRE = 'komo-console';
const ici = document.querySelector('[data-vue]'), annonce = document.querySelector('[data-dit]');
const demo = new URLSearchParams(location.search).has('exemple');
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
let vue = null, session = null, minuteur = 0, chargement = false;
try { session = JSON.parse(sessionStorage.getItem(COFFRE) || 'null'); } catch { /* onglet privé : on redemandera */ }

const dire = (t) => { annonce.textContent = t; annonce.classList.add('est-la'); clearTimeout(minuteur); minuteur = setTimeout(() => annonce.classList.remove('est-la'), 3600); };
class Refus extends Error { constructor(sorte) { super(sorte); this.sorte = sorte; } }

/* ——— Parler à la base ——— */
const garder = (s) => { session = s; try { s ? sessionStorage.setItem(COFFRE, JSON.stringify(s)) : sessionStorage.removeItem(COFFRE); } catch { /* sans mémoire, la session dure le temps de la page */ } };
async function appel(chemin, corps, jeton) {
  let r; try { r = await fetch(BASE + chemin, { method: 'POST', headers: { apikey: CLE, 'Content-Type': 'application/json', ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}) }, body: JSON.stringify(corps), cache: 'no-store' }); } catch { throw new Refus('reseau'); }
  const texte = await r.text(); let d = null; try { d = texte ? JSON.parse(texte) : null; } catch { /* réponse sans contenu */ }
  return { ok: r.ok, code: r.status, d };
}
async function jeton(mode, corps) {
  const r = await appel(`/auth/v1/token?grant_type=${mode}`, corps);
  if (!r.ok) throw new Refus(r.code === 429 ? 'trop' : r.code >= 500 ? 'reseau' : 'identifiants');
  garder({ a: r.d.access_token, r: r.d.refresh_token, fin: Date.now() + (r.d.expires_in - 60) * 1000 });
}
async function demander(fonction, corps = {}) {
  if (session && Date.now() > session.fin) { try { await jeton('refresh_token', { refresh_token: session.r }); } catch (e) { if (e.sorte === 'identifiants') { garder(null); throw new Refus('session'); } throw e; } }
  if (!session) throw new Refus('session');
  const r = await appel(`/rest/v1/rpc/${fonction}`, corps, session.a);
  if (r.ok) return r.d;
  if (r.code === 401) { garder(null); throw new Refus('session'); }
  throw new Refus(r.d?.code === '42501' ? 'acces' : r.code === 404 ? 'absente' : 'reseau');
}
const PHRASES = {
  identifiants: 'E-mail ou mot de passe incorrect.', trop: 'Trop d’essais. Attendez une minute, puis recommencez.', session: 'Votre session est terminée. Entrez à nouveau.',
  acces: 'Ce compte n’a pas accès à la console.', absente: 'La console n’est pas encore reliée à vos données.', reseau: 'La connexion a échoué. Vérifiez le réseau, puis recommencez.',
};

/* ——— Les écrans ——— */
const LOGO = '<span class="k-logo"><svg class="k-sign" viewBox="8 34 84 38" aria-hidden="true"><path d="M46 56A16 16 0 0 1 78 56Z" fill="#FF7A3D"/><path d="M12 56H88" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M51 66H73" stroke="#FF7A3D" stroke-width="4" stroke-linecap="round"/></svg><span>KŌMØ</span></span>';
const MER = '<img src="/assets/refonte/img/mer/jour.webp" alt="" width="2400" height="1500">';

function entrer(erreur = '') {
  document.title = 'Entrer | Console KŌMØ';
  ici.innerHTML = `<div class="c-mer c-seuil">${MER}<div class="c-large" style="padding-top:18px"><div class="c-barre">${LOGO}</div></div>
  <div class="c-large" style="display:grid"><form class="c-entree" data-entree novalidate><div><h1>Votre console</h1><p class="c-note" style="margin-top:10px">Le même compte que PULSE et KŌMØ&nbsp;ØNE.</p></div>
  <label>E-mail<input name="email" type="email" autocomplete="username" inputmode="email" autocapitalize="none" required></label>
  <label>Mot de passe<input name="passe" type="password" autocomplete="current-password" required></label>
  <p class="c-err" role="alert" data-err>${esc(erreur)}</p><button class="k-btn">Entrer</button><a class="k-link" style="justify-self:center;padding:10px 0" href="?exemple">Voir un exemple</a></form></div></div>`;
}
const attendre = () => { ici.innerHTML = `<div class="c-mer"><div class="c-large"><div class="c-barre">${LOGO}</div><div class="c-bonjour"><h1>Un instant<small>La console se charge.</small></h1></div><div class="c-horizon">${MER}</div><div class="c-cap"></div></div></div>`; };

const barres = (semaines, un, plusieurs, titre) => {
  if (!semaines.some((s) => s.n)) return `<p class="c-vide">${esc(titre)} : rien pour l’instant.</p>`;
  const haut = Math.max(1, ...semaines.map((s) => s.n)), fin = semaines[semaines.length - 1];
  const mot = (n) => `${n} ${n > 1 ? plusieurs : un}`;
  return `<div><div class="c-barres" role="group" aria-label="${esc(titre)}">${semaines.map((s, i) => { const t = `Semaine du ${V.jourCourt(s.debut)} : ${mot(s.n)}`; return `<button type="button" tabindex="${i === 11 ? 0 : -1}" data-barre="${esc(t)}" data-v="${s.n}" aria-label="${esc(t)}"><i style="--h:${Math.round(s.n / haut * 100)}%;--n:${i}"></i></button>`; }).join('')}</div>
  <p class="c-legende"><span data-dit-barre data-repos="${esc(titre)}">${esc(titre)}</span><b class="k-num">Cette semaine : ${fin.n}</b></p></div>`;
};
const chiffre = (n, t) => `<div><dt>${esc(t)}</dt><dd class="k-num">${n}</dd></div>`;

/* L'horizon est celui de l'image : le soleil y avance de zéro à l'objectif du mois. */
function cap(v) {
  const x = v.ventes, p = V.place(x.mois_cents, x.objectif), mois = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', month: 'long' }).format(new Date(v.le));
  return `<div class="c-horizon" aria-hidden="true">${MER}${p === null ? '' : `<div class="c-soleil" style="--p:${p.toFixed(3)}"><i></i></div><u style="--p:${p.toFixed(3)}"></u>`}</div>
  <div class="c-cap"><p><b class="k-num">${V.euros(x.mois_cents)}</b><span>${x.mois_cents ? 'notés' : 'noté'} en ${mois}</span></p>
  <p class="c-cap__o">${p === null ? '' : `<span>Objectif : <strong class="k-num">${V.euros(x.objectif * 100)}</strong></span>`}<button type="button" data-objectif>${p === null ? 'Fixer un objectif du mois' : 'Changer'}</button></p></div>`;
}
function tableau() {
  const v = vue, l = V.aFaire(v), p = v.pulse, o = v.one, reels = v.centres.filter((c) => c.reel);
  document.title = `${V.combien(l) ? `(${V.combien(l)}) ` : ''}Console KŌMØ`;
  ici.innerHTML = `<div class="c-mer"><div class="c-large">
   <div class="c-barre">${LOGO}${demo ? '<span class="c-exemple">Exemple<span>, chiffres inventés</span></span><a class="c-barre__b" href="/console/">Entrer</a>' : '<button type="button" class="c-barre__b" data-relire>Actualiser</button><button type="button" class="c-barre__b" data-sortir>Quitter</button>'}</div>
   <div class="c-bonjour"><h1>Bonjour${v.prenom ? ` ${esc(v.prenom)}` : ''}<small>${V.phrase(l)}</small></h1></div>${cap(v)}</div></div>
  <div class="c-large c-corps">
   <section aria-labelledby="t1"><h2 id="t1">À faire</h2>${l.length ? `<ul class="c-liste">${l.map((x) => `<li class="c-agit"><div><b>${esc(x.titre)}</b><span>${esc(x.detail)}</span></div><a class="k-btn ${x.sorte === 'demande' ? '' : 'k-btn--ghost '}c-vite" href="${x.lien}" target="_blank" rel="noopener" aria-label="${esc(`${x.action} : ${x.titre}`)}">${x.action}</a></li>`).join('')}</ul>` : '<div class="c-calme"><b>Tout est à jour.</b><span class="c-note">Une nouvelle demande du site apparaîtra ici.</span></div>'}</section>
   <section aria-labelledby="t2"><h2 id="t2">Vos deux adresses</h2><div class="c-deux">
    <article class="c-bloc c-adresse"><header><div><h3>PULSE</h3><p class="c-note">Le centre : bilans, dossiers, restitutions</p></div><a class="k-btn k-btn--ghost c-vite" href="${V.PULSE}" target="_blank" rel="noopener" aria-label="Ouvrir PULSE">Ouvrir</a></header>
     <dl class="c-chiffres">${chiffre(p.en_cours, 'en cours')}${chiffre(p.a_remettre, 'à remettre')}${chiffre(p.remis_30j, 'remis en 30 jours')}</dl>
     ${barres(p.semaines, 'bilan', 'bilans', 'Bilans terminés, douze semaines')}<p class="c-pied"><span>${V.accord(p.essais, 'essai')} non compté${p.essais > 1 ? 's' : ''}</span>${reels.length ? `<span>${reels.map((c) => esc(c.nom)).join(', ')}</span>` : ''}</p></article>
    <article class="c-bloc c-adresse"><header><div><h3>KŌMØ ØNE</h3><p class="c-note">La maison : tests, programmes, Club</p></div><a class="k-btn k-btn--ghost c-vite" href="${V.ONE}" target="_blank" rel="noopener" aria-label="Ouvrir KŌMØ ØNE">Ouvrir</a></header>
     <dl class="c-chiffres">${chiffre(o.comptes, o.comptes > 1 ? 'comptes' : 'compte')}${chiffre(o.comptes_7j, o.comptes_7j > 1 ? 'nouveaux en 7 jours' : 'nouveau en 7 jours')}${chiffre(o.actifs_7j, o.actifs_7j > 1 ? 'actifs en 7 jours' : 'actif en 7 jours')}</dl>
     ${barres(o.semaines, 'personne active', 'personnes actives', 'Personnes actives, douze semaines')}<p class="c-pied"><span>${V.accord(o.club, 'membre')} du Club</span><span>${V.accord(o.equipes, 'équipe')}</span></p></article></div></section>
   <section aria-labelledby="t3"><h2 id="t3">Vos trois programmes, 90 jours</h2><div class="c-bloc"><table class="c-table"><thead><tr><th scope="col">Programme</th><th scope="col">Demandes</th><th scope="col">Gagnées</th><th scope="col">Bilans faits</th><th scope="col">Ventes notées</th></tr></thead>
    <tbody>${v.programmes.map((g) => `<tr><th scope="row">${V.NOMS[g.id]}</th><td class="k-num" data-t="Demandes">${g.demandes}</td><td class="k-num" data-t="Gagnées">${g.gagnees}</td><td class="k-num" data-t="Bilans">${g.bilans}</td><td class="k-num" data-t="Ventes">${V.euros(g.ventes_cents)}</td></tr>`).join('')}</tbody></table></div></section>
   <section aria-labelledby="t4"><h2 id="t4">Prochains rendez-vous</h2>${v.rendez_vous.length ? `<ul class="c-liste">${v.rendez_vous.map((r) => `<li><div><b>${V.quand(r.quand, v.le)}, ${V.heure(r.quand)}</b><span>${esc(r.initiales)} · ${r.mode === 'in_person' ? esc(r.centre) : 'À distance'}${r.essai ? ' · essai' : ''}</span></div><span>${r.statut === 'confirmed' ? 'Confirmé' : 'Prévu'}</span></li>`).join('')}</ul>` : '<div class="c-calme"><b>Aucun rendez-vous à venir.</b><span class="c-note">Ils se créent dans PULSE.</span></div>'}</section>
   <section aria-labelledby="t5"><h2 id="t5">Vos ventes</h2><div class="c-ventes">
    <form class="c-bloc c-form" data-vente novalidate><label>Date<input name="jour" type="date" value="${V.cle(v.le)}" max="${V.cle(v.le)}" required></label><label>Programme<select name="programme">${Object.entries(V.NOMS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
     <label>Nombre<input name="nombre" inputmode="numeric" value="1" required></label><label>Montant total (€)<input name="montant" inputmode="decimal" autocomplete="off" required></label><p class="c-err" role="alert" data-err></p><button class="k-btn">Noter la vente</button></form>
    ${v.ventes.liste.length ? `<ul class="c-liste">${v.ventes.liste.map((x) => `<li><div><b>${V.NOMS[x.programme] ?? 'Autre'}${x.nombre > 1 ? `, ${x.nombre} ventes` : ''}</b><span>${V.jourEcrit(x.jour)}</span></div><div class="c-somme"><span class="k-num" style="color:var(--tx);font-size:18px">${V.euros(x.montant_cents)}</span><button type="button" class="c-retirer" data-retirer="${Number(x.id)}" aria-label="Retirer la vente du ${V.jourEcrit(x.jour)}, ${V.euros(x.montant_cents)}">Retirer</button></div></li>`).join('')}</ul>` : '<div class="c-calme"><b>Aucune vente notée.</b><span class="c-note">Notez la première ici, sans nom de client.</span></div>'}</div></section>
   <section aria-labelledby="t6"><h2 id="t6">Vos outils</h2><nav class="c-portes" aria-labelledby="t6">${[[`${V.ONE}#demandes`, 'Demandes', 'Répondre aux messages du site'], [V.PULSE, 'PULSE', 'Ouvrir un bilan'], ['https://komolongevity.com/', 'Le site', 'Voir ce que voient les clients'], ['https://dashboard.stripe.com/', 'Stripe', 'Paiements et factures']].map(([u, t, s]) => `<a href="${u}" target="_blank" rel="noopener">${t}<span>${s}</span></a>`).join('')}</nav></section></div>`;
}

/* ——— Faire ——— */
async function charger(calme) {
  if (chargement) return; chargement = true; if (!calme) attendre();
  try { vue = await demander('console_vue'); tableau(); } catch (e) {
    if (calme && e.sorte === 'reseau') dire(PHRASES.reseau); else { if (e.sorte !== 'reseau') garder(null); entrer(PHRASES[e.sorte] ?? PHRASES.reseau); }
  } finally { chargement = false; }
}
/** Redessiner sans perdre la place à l'écran. */
const garderPlace = (f) => { const y = scrollY; ici.classList.add('est-calme'); f(); scrollTo({ top: y, behavior: 'instant' }); };
const essai = {
  console_vente_ajouter: (p) => { const x = vue.ventes, id = Math.max(0, ...x.liste.map((y) => y.id)) + 1; x.liste = [{ id, jour: p.p_jour, programme: p.p_programme, nombre: p.p_nombre, montant_cents: p.p_montant_cents }, ...x.liste].sort((a, b) => (a.jour < b.jour ? 1 : -1)).slice(0, 6); if (p.p_jour.slice(0, 7) === V.cle(vue.le).slice(0, 7)) x.mois_cents += p.p_montant_cents; const g = vue.programmes.find((y) => y.id === p.p_programme); if (g) g.ventes_cents += p.p_montant_cents; },
  console_vente_retirer: ({ p_id }) => { const x = vue.ventes, v = x.liste.find((y) => y.id === p_id); if (!v) return; x.liste = x.liste.filter((y) => y !== v); x.mois_cents -= v.montant_cents; const g = vue.programmes.find((y) => y.id === v.programme); if (g) g.ventes_cents -= v.montant_cents; },
  console_objectif: ({ p_euros }) => { vue.ventes.objectif = p_euros; },
};
async function changer(fonction, corps, mot) {
  if (demo) { essai[fonction](corps); garderPlace(tableau); dire(`${mot} (exemple, rien n’est gardé)`); return; }
  await demander(fonction, corps); vue = await demander('console_vue'); garderPlace(tableau); dire(mot);
}
const rater = (e, ou) => { if (['session', 'acces', 'absente'].includes(e.sorte)) { garder(null); entrer(PHRASES[e.sorte]); } else if (ou?.isConnected) ou.textContent = PHRASES.reseau; else dire(PHRASES.reseau); };

document.addEventListener('submit', async (ev) => {
  const f = ev.target; ev.preventDefault(); const err = f.querySelector('[data-err]'), b = f.querySelector('.k-btn'); if (b.disabled) return; err.textContent = '';
  if (f.matches('[data-entree]')) {
    const email = f.email.value.trim(), password = f.passe.value; if (!email || !password) { err.textContent = 'Écrivez votre e-mail et votre mot de passe.'; (email ? f.passe : f.email).focus(); return; }
    b.disabled = true; b.textContent = 'Un instant'; try { await jeton('password', { email, password }); await charger(); } catch (e) { err.textContent = PHRASES[e.sorte] ?? PHRASES.reseau; b.disabled = false; b.textContent = 'Entrer'; f.passe.select(); }
  } else if (f.matches('[data-vente]')) {
    const p = V.lireVente({ jour: f.jour.value, programme: f.programme.value, nombre: f.nombre.value, montant: f.montant.value }, new Date(vue.le)); if (p.erreur) { err.textContent = p.erreur; return; }
    b.disabled = true; try { await changer('console_vente_ajouter', p, 'Vente notée'); } catch (e) { rater(e, err); b.disabled = false; }
  }
});
document.addEventListener('click', async (ev) => {
  const c = ev.target.closest('button'); if (!c) return;
  if (c.matches('[data-relire]')) { c.disabled = true; await charger(true); }
  else if (c.matches('[data-sortir]')) { const a = session?.a; garder(null); vue = null; entrer(); if (a) appel('/auth/v1/logout?scope=local', {}, a).catch(() => {}); }
  else if (c.matches('[data-retirer]')) {
    if (!c.classList.contains('est-sur')) { c.classList.add('est-sur'); c.textContent = 'Retirer pour de bon'; setTimeout(() => { if (c.isConnected) { c.classList.remove('est-sur'); c.textContent = 'Retirer'; } }, 5000); return; }
    c.disabled = true; try { await changer('console_vente_retirer', { p_id: Number(c.dataset.retirer) }, 'Vente retirée'); } catch (e) { rater(e); c.disabled = false; }
  } else if (c.matches('[data-objectif]')) {
    const ligne = c.closest('.c-cap__o'); ligne.innerHTML = `<form data-cible novalidate class="c-cible"><label class="k-sr" for="cible">Objectif du mois, en euros</label><input id="cible" inputmode="numeric" placeholder="Objectif du mois, en euros" value="${vue.ventes.objectif ?? ''}" ><button class="k-btn c-vite">Garder</button></form>`; ligne.querySelector('input').select();
  }
});
document.addEventListener('submit', async (ev) => {
  const f = ev.target; if (!f.matches('[data-cible]')) return; ev.stopImmediatePropagation(); ev.preventDefault();
  const n = Number(f.querySelector('input').value.replace(/[\s€]/g, '')); if (!Number.isInteger(n) || n < 1 || n > 1e7) { dire('Écrivez un nombre entier, par exemple 6200.'); return; }
  try { await changer('console_objectif', { p_euros: n }, 'Objectif gardé'); } catch (e) { rater(e); }
}, true);

/* Les barres : la valeur sous le doigt, et les flèches au clavier. */
const lire = (b) => { const t = b?.closest('.c-barres')?.parentElement.querySelector('[data-dit-barre]'); if (t) t.textContent = b.dataset.barre; };
const reposer = (g) => { const t = g?.parentElement.querySelector('[data-dit-barre]'); if (t) t.textContent = t.dataset.repos; };
document.addEventListener('pointerover', (e) => lire(e.target.closest('[data-barre]')));
document.addEventListener('focusin', (e) => lire(e.target.closest('[data-barre]')));
document.addEventListener('pointerout', (e) => { const g = e.target.closest('.c-barres'); if (g && !g.contains(e.relatedTarget)) reposer(g); });
document.addEventListener('focusout', (e) => { const g = e.target.closest('.c-barres'); if (g && !g.contains(e.relatedTarget)) reposer(g); });
document.addEventListener('keydown', (e) => { const b = e.target.closest?.('[data-barre]'); if (!b) return; const s = e.key === 'ArrowLeft' ? b.previousElementSibling : e.key === 'ArrowRight' ? b.nextElementSibling : null; if (s) { e.preventDefault(); b.tabIndex = -1; s.tabIndex = 0; s.focus(); } });
/* L'écran resté ouvert se remet à jour quand on y revient, sauf si l'on est en train d'écrire. */
document.addEventListener('visibilitychange', () => { if (!demo && vue && document.visibilityState === 'visible' && Date.now() - Date.parse(vue.le) > 6e4 && !document.activeElement?.matches('input,select')) charger(true); });

if (demo) { vue = exemple(); tableau(); } else if (session) charger(); else entrer();
