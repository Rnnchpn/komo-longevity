// KŌMØ — gabarits des pages Longévité, Golf, Combat et Mesures (29/12/2026). Textes : programmes.mjs. Animations : banc.js et programmes.js.
import { T, ROUTES, ORIGIN, EMAIL, LANGS } from './content.mjs';
import { LIENS, SOURCES, DISCIPLINES } from './performance.mjs';
import { PROG, SEANCES, APPAREILS_BANC, POUR, GESTES } from './programmes.mjs';
import { SOURCES as ETUDES } from '../programmes/protocole.mjs';

const LECTURE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="est-lecture" d="M8 5.5v13l11-6.5z"/><path class="est-pause" d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z"/></svg>';
const DUREES = { longevite: 90, golf: 60, combat: 75 };
export const DUREE_SEANCE = DUREES;

export function creer({ esc, num, json, sea, A, IMG, MER, page, altFor, ACCUEIL }) {
  const src = (url, texte) => `<a class="k-link" href="${url}" rel="noopener">${esc(texte)}</a>`;
  const PRELOAD = (img) => `<link rel="preload" as="image" type="image/webp" href="${IMG(img)}" fetchpriority="high">\n`;
  const SCRIPTS = ['refonte.js', 'one.js', 'corps.js', 'performance.js', 'banc.js', 'programmes.js'];
  const ld = (lang, cle, nom, x) => ({ '@context': 'https://schema.org', '@type': 'Service', name: `KŌMØ ${nom}`, serviceType: x.metaTitle.split(' | ')[0], description: x.metaDesc, url: `${ORIGIN}${ROUTES[lang][cle]}`, areaServed: ['Cannes', 'Monaco', "Côte d'Azur"], provider: { '@type': 'Organization', name: 'KŌMØ', url: `${ORIGIN}/`, email: EMAIL } });
  const mots = (lang) => json('k-prog', { dec: lang === 'en' ? '.' : ',', lang, min: PROG[lang].min, play: PROG[lang].play, pause: PROG[lang].pause, poids: PROG[lang].poids });
  /** Ouverture : la mer, le personnage dans son geste, une phrase, deux gestes possibles. */
  const heros = (id, x, geste, img, sun, boutons, plus = '') => `<section class="k-one-hero k-jump-hero k-heros k-heros--${id}" data-hero aria-labelledby="k-${id}-h1">
 ${sea(img, sun, true, geste === 'golf' ? 0.6 : 0)}
 <canvas class="k-jump-hero__cv" data-heros="${geste}" aria-hidden="true"></canvas>
 <div class="k-wrap k-one-hero__in">
  <h1 class="k-h1" id="k-${id}-h1" data-in="1">${esc(x.title)}</h1>
  <p class="k-hero__lead" data-in="2">${esc(x.lead)}</p>
  <div class="k-hero__cta" data-in="3">${boutons}</div>
 </div>${plus}
</section>`;
  const cmd = (g, max = 1000) => `<div class="k-lecture__c"><button type="button" data-joue aria-label="${esc(g.play)}">${LECTURE}</button><input type="range" min="0" max="${max}" step="1" value="0" data-temps aria-label="${esc(g.range)}"></div>`;
  /** La séance entière : une étape, un geste, une phrase. */
  const seance = (lang, prog) => { const g = PROG[lang], [titre, lead, etapes] = g[prog].seance; return `<section class="k-section k-seance" id="seance" aria-labelledby="k-seance-t">
 <div class="k-wrap">
  <div class="k-head k-head--split"><h2 class="k-h2" id="k-seance-t">${esc(titre)}</h2><p class="k-lead">${esc(lead)}</p></div>
  <div class="k-sce" data-seance data-duree="${DUREES[prog]}">
   <div class="k-scene k-sce__v"><canvas aria-hidden="true"></canvas></div>
   <ol class="k-sce__l">${etapes.map(([nom, texte], i) => { const [a, b, s] = SEANCES[prog][i]; return `<li data-etape data-de="${a}" data-a="${b}" data-scene="${s}"${i ? '' : ' class="is-on"'}><button type="button"><span class="k-num">${a}<i aria-hidden="true">–</i>${b} ${esc(g.min)}</span><strong>${esc(nom)}</strong></button><p>${esc(texte)}</p></li>`; }).join('')}</ol>
   ${cmd({ play: g.seance.play, range: g.range }, DUREES[prog] * 10)}
  </div>
  <p class="k-small k-exemple">${esc(g.exemple)}</p>
 </div>
</section>`; };
  /** Un banc : le personnage, sa courbe, et ce que nous lisons. */
  const nomBanc = (g, id) => g.mesures.noms[id];
  const banc = (lang, ids, id = 'k-banc-d') => { const g = PROG[lang]; return `<div class="k-banc${ids.length > 1 ? '' : ' k-banc--seul'}" data-banc="${ids[0]}" data-textes="${id}">
   <div class="k-scene k-banc__v"><canvas aria-hidden="true"></canvas><p class="k-scene__val" aria-hidden="true"><b class="k-num" data-val></b> <span data-unite></span></p></div>
   <div class="k-banc__t"><div aria-live="polite">${ids.length > 1 ? `<h2 class="k-h3" data-nom>${esc(nomBanc(g, ids[0])[0])}</h2><p class="k-body" data-desc>${esc(nomBanc(g, ids[0])[1])}</p>` : ''}</div><h3 class="k-banc__lit">${esc(g.mesures.lit)}</h3><ul class="k-banc__m" data-metriques></ul></div>
   ${cmd(g)}
   ${json(id, Object.fromEntries(ids.map((k) => [k, nomBanc(g, k)])))}
  </div>`; };
  /** Formulaire de demande : mêmes champs, mêmes textes et même service que la page Performance. */
  const demande = (lang, prog) => {
    const p = T[lang].perf, f = p.form, g = PROG[lang].formes, types = prog === 'performance' ? p.ways.items.map(([a, , k]) => [k, a]) : g[prog].map((k) => [k, g.noms[prog][k]]);
    const champ = (k, type, plus = '') => `<div class="k-field"><label for="d-${k}">${esc(f[k])}${k === 'org' ? ` <small data-club>${esc(f.optional)}</small>` : ''}</label><input id="d-${k}" name="${k}" type="${type}" aria-describedby="err-${k}" ${plus}><p class="k-error" id="err-${k}" role="alert"></p></div>`;
    return `<section class="k-section k-demande" id="demande" aria-labelledby="k-dem">
 <div class="k-wrap k-demande__g">
  <div><h2 class="k-h2" id="k-dem">${esc(f.title)}</h2><p class="k-lead">${esc(f.lead)}</p><p class="k-demande__m"><a class="k-link" href="mailto:${EMAIL}">${EMAIL}</a></p></div>
  <div>
   <form class="k-form" data-demande data-programme="${prog === 'performance' ? 'Performance' : esc(PROG[lang].nav[prog])}" novalidate>
    <fieldset class="k-fieldset"><legend>${esc(f.type)}</legend><div class="k-choices${types.length > 2 ? ' k-choices--3' : ''}">${types.map(([k, a], i) => `<label class="k-choice"><input type="radio" name="type" value="${k}"${i ? '' : ' checked'}><span class="k-choice__box"><strong>${esc(a)}</strong></span></label>`).join('')}</div></fieldset>
    <div class="k-fields">${champ('first', 'text', 'autocomplete="given-name" maxlength="60" required')}${champ('last', 'text', 'autocomplete="family-name" maxlength="60" required')}${champ('email', 'email', 'autocomplete="email" inputmode="email" maxlength="150" required')}${champ('org', 'text', 'autocomplete="organization" maxlength="120"')}
     <div class="k-field k-field--full"><label for="d-message">${esc(f.message)} <small>${esc(f.optional)}</small></label><textarea id="d-message" name="message" rows="4" maxlength="1500" placeholder="${esc(f.hint)}"></textarea></div>
     <div class="k-miel" aria-hidden="true"><label for="d-url">URL</label><input id="d-url" name="companyUrl" type="text" tabindex="-1" autocomplete="off"></div>
    </div>
    <div><label class="k-consent"><input type="checkbox" name="consent" required aria-describedby="err-consent"><span>${esc(f.consent)}</span></label><p class="k-error" id="err-consent" role="alert"></p><p class="k-small k-demande__p"><a class="k-link" href="/${lang}/privacy/">${esc(f.privacy)}</a></p></div>
    <div class="k-submit"><button class="k-btn k-btn--ink" type="submit">${esc(f.submit)}</button></div>
   </form>
   <div class="k-suite" data-suite tabindex="-1" role="status" hidden><h3 class="k-h3"></h3><p class="k-body"></p><div class="k-hero__cta"><a class="k-btn k-btn--light" href="mailto:${EMAIL}">${esc(f.open)}</a><button class="k-btn k-btn--ghost" type="button">${esc(f.retry)}</button></div></div>
  </div>
 </div>
 ${json('k-demande', { lang, mail: EMAIL, subject: f.subject, alone: f.alone, types: Object.fromEntries(types), errors: f.errors, sending: f.sending, okTitle: f.okTitle, okBody: f.okBody, failTitle: f.failTitle, failBody: f.failBody })}
</section>`;
  };
  /** Les portes : une carte par programme, le personnage devant sa mer. */
  const PORTES = { longevite: ['marche', 'aube'], golf: ['golf', 'jour'], combat: ['combat', 'couchant'] };
  const portes = (lang, cles, titre) => { const g = PROG[lang].portes, R = ROUTES[lang]; return `<div class="k-wrap">
  ${titre === false ? '' : `<div class="k-head k-head--split"><h2 class="k-h2" id="k-portes">${esc(titre?.[0] || g.title)}</h2><p class="k-lead">${esc(titre?.[1] || g.lead)}</p></div>`}
  <ul class="k-portes k-portes--${cles.length}">${cles.map((k, i) => { const [nom, texte, duree] = g.items[k], [geste, mer] = PORTES[k]; return `<li data-reveal style="--n:${i}"><a class="k-porte k-porte--${k}" href="${R[k]}"><img src="${A(`img/mer/${mer}-m.webp`)}" alt="" width="1500" height="938" loading="lazy" decoding="async"><i class="k-porte__soleil" aria-hidden="true"></i><canvas data-geste="${geste}" data-sol=".9" data-ample="${k === 'golf' ? 1.42 : 1.08}" data-nu aria-hidden="true"></canvas><span class="k-porte__t"><strong>${esc(nom)}</strong><span>${esc(texte)}</span><em>${esc(duree)}</em></span></a></li>`; }).join('')}</ul>
 </div>`; };

  function longevite(lang) {
    const g = PROG[lang], x = g.longevite, e = x.essai, R = ROUTES[lang], v = T[lang].venues;
    const body = `
${heros('longevite', x, 'marche', 'aube', 0.74, `<a class="k-btn" href="${R.book}">${esc(x.cta)}</a><a class="k-link" href="#essai">${esc(x.second)}</a>`)}

${seance(lang, 'longevite')}

<section class="k-section k-dix" id="essai" aria-labelledby="k-dix">
 <div class="k-wrap">
  <div class="k-head k-head--split"><h2 class="k-h2" id="k-dix">${esc(e.title)}</h2><div><p class="k-lead">${esc(e.lead)}</p><p class="k-body k-dix__garde">${esc(e.garde)}</p></div></div>
  <div class="k-dix__v" data-essai data-etat="pret">
   ${MER('jour')}<i class="k-dix__voile" aria-hidden="true"></i>
   <div class="k-dix__axe" aria-hidden="true"><i class="k-dix__fil"></i><i class="k-dix__soleil"></i><span class="k-dix__dix">${esc(e.repere)}</span><span class="k-dix__bout">30 ${esc(e.s)}</span></div>
   <p class="k-dix__val" aria-hidden="true"><b class="k-num" data-chrono>${num(lang, 0, 1)}</b> ${esc(e.s)}</p>
   <button class="k-btn" type="button">${esc(e.go)}</button>
  </div>
  <div class="k-dix__suite" aria-live="polite"><p class="k-lead" data-verdict hidden></p></div>
  <p class="k-small">${esc(e.src)} ${src(ETUDES.araujo.url, e.srcNom)}. ${esc(e.suite)}</p>
 </div>
 ${json('k-essai', { go: e.go, stop: e.stop, again: e.again, sous: e.sous, dans: e.dans, s: e.s, dec: lang === 'en' ? '.' : ',' })}
</section>

<section class="k-section k-white" aria-labelledby="k-apres">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-apres">${esc(x.apres[0])}</h2></div>
  <ol class="k-temps" data-reveal>${x.apres[1].map(([a, b], i) => `<li style="--n:${i}"><i aria-hidden="true"></i><h3 class="k-h3">${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ol>
 </div>
</section>

<section class="k-section k-lagon" aria-labelledby="k-ici">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-ici">${esc(x.lieux[0])}</h2><p class="k-lead">${esc(x.lieux[1])}</p></div>
  <div class="k-lieux">${['cannes', 'monaco'].map((k) => { const y = v[k]; return `<article><h3>${esc(y.city)}</h3><p><strong>${esc(y.name)}</strong><br>${esc(y.place)}</p><p class="k-lieux__l"><a class="k-link" href="${R.book}?lieu=${k}">${esc(y.cta)}</a><a class="k-link" href="${R[k]}">${esc(y.more)}</a></p></article>`; }).join('')}</div>
  <div class="k-prog-fin"><h2 class="k-h2">${esc(x.fin[0])}</h2><p class="k-lead">${esc(x.fin[1])}</p><a class="k-btn k-btn--light" href="${R.book}">${esc(x.cta)}</a></div>
 </div>
</section>
${mots(lang)}`;
    return page(lang, { page: 'longevite', title: x.metaTitle, desc: x.metaDesc, path: R.longevite, alt: altFor('longevite'), ld: ld(lang, 'longevite', g.nav.longevite, x), preload: PRELOAD('mer-aube') }, body, SCRIPTS);
  }

  function golf(lang) {
    const g = PROG[lang], x = g.golf, p = T[lang].perf.golf, j = x.jour, R = ROUTES[lang];
    const at = (v) => (((v + 0.5) / 1.55) * 100).toFixed(2);
    const body = `
${heros('golf', x, 'golf', 'aube', 0.74, `<a class="k-btn k-btn--light" href="#demande" data-type="solo">${esc(x.cta)}</a><a class="k-link" href="#journee">${esc(x.second)}</a>`)}

<section class="k-section" aria-labelledby="k-swing">
 <div class="k-wrap">
  <div class="k-head k-head--split"><h2 class="k-h2" id="k-swing">${esc(x.banc[0])}</h2><p class="k-lead">${esc(x.banc[1])}</p></div>
  ${banc(lang, ['swing'])}
  <p class="k-small k-exemple">${esc(g.exemple)}</p>
 </div>
</section>

<section class="k-section k-white k-golf" aria-labelledby="k-golf-t">
 <div class="k-wrap k-golf__deux">
  <div><h2 class="k-h2" id="k-golf-t">${esc(p.title)}</h2><p class="k-lead">${esc(p.lead)}</p>
   <h3 class="k-h3">${esc(p.train)}</h3><p class="k-body">${esc(p.trainBody)}</p><p class="k-small">${src(SOURCES.entrainement, p.trainSource)}</p></div>
  <figure class="k-liens" data-reveal>
   <div class="k-liens__axe" aria-hidden="true"><span style="left:${at(0)}%">${esc(p.none)}</span><span>${esc(p.strong)}</span></div>
   <ul aria-label="${esc(p.aria)}">${LIENS.map(([k, v, a, b], i) => `<li class="${a > 0 ? '' : 'est-nul'}" style="--n:${i}"><span>${esc(p.rows[k])}</span><i aria-hidden="true" style="--z:${at(0)}%"><s style="left:${at(a)}%;width:${(at(b) - at(a)).toFixed(2)}%"></s><u style="left:${at(v)}%"></u></i><b class="k-num">${num(lang, v, 2).replace('-', '\u2212')}<span class="k-sr"> (${num(lang, a, 2)} / ${num(lang, b, 2)})</span></b></li>`).join('')}</ul>
   <figcaption class="k-small">${esc(p.legend)} ${src(SOURCES.brennan, p.source)}</figcaption>
  </figure>
 </div>
</section>

${seance(lang, 'golf')}

<section class="k-section k-white k-jour" id="journee" aria-labelledby="k-jour">
 <div class="k-wrap">
  <div class="k-head k-head--split"><h2 class="k-h2" id="k-jour">${esc(j.title)}</h2><p class="k-lead">${esc(j.lead)}</p></div>
  <div data-jour>
   <div class="k-jour__f">
    <fieldset class="k-pick"><legend>${esc(j.format)}</legend>${j.formats.map(([k, n, m], i) => `<label><input type="radio" name="format" value="${k}" data-min="${m}"${i ? ' checked' : ''}><span>${esc(n)}, ${m} ${esc(g.min)}</span></label>`).join('')}</fieldset>
    <div class="k-pas"><label for="k-joueurs">${esc(j.joueurs)}</label><div><button type="button" data-pas="-1" aria-label="${esc(j.joueurs)} −1">−</button><input id="k-joueurs" type="number" inputmode="numeric" min="2" max="24" value="8"><button type="button" data-pas="1" aria-label="${esc(j.joueurs)} +1">+</button></div></div>
    <div class="k-pas"><label for="k-debut">${esc(j.debut)}</label><select id="k-debut">${['8:00', '8:30', '9:00', '9:30', '10:00', '13:30', '14:00'].map((h) => `<option${h === '8:30' ? ' selected' : ''}>${h}</option>`).join('')}</select></div>
   </div>
   <div class="k-jour__v"><i class="k-jour__fil" aria-hidden="true"></i><ol data-plan></ol><i class="k-jour__soleil" aria-hidden="true"></i><p class="k-jour__fin"><span>${esc(j.fin)}</span> <b class="k-num" data-fin></b></p></div>
   <p class="k-lead k-jour__r" data-resume aria-live="polite"></p>
   <p class="k-body">${esc(j.piece)} ${esc(j.apporte)} <span data-deux hidden>${esc(j.deux)}</span></p>
   <div class="k-hero__cta"><button class="k-btn k-btn--light" type="button" data-vers="day">${esc(j.envoyer)}</button></div>
  </div>
 </div>
 ${json('k-jour-d', { resume: j.resume, midi: j.midi, fin: j.fin, lang })}
</section>

${demande(lang, 'golf')}
${mots(lang)}`;
    return page(lang, { page: 'golf', theme: 'performance', title: x.metaTitle, desc: x.metaDesc, path: R.golf, alt: altFor('golf'), ld: ld(lang, 'golf', g.nav.golf, x), preload: PRELOAD('mer-aube') }, body, SCRIPTS);
  }

  function combat(lang) {
    const g = PROG[lang], x = g.combat, c = T[lang].perf.combat, k = x.camp, R = ROUTES[lang];
    const pour = {}; for (const [d, l] of Object.entries(DISCIPLINES)) for (const t of l) (pour[t] ||= []).push(d);
    const scene = (t) => (g.mesures.noms[GESTES[t]] ? GESTES[t] : `~${GESTES[t]}`);
    const body = `
${heros('combat', x, 'combat', 'couchant', 0.74, `<a class="k-btn k-btn--light" href="#date">${esc(x.cta)}</a><a class="k-link" href="#discipline">${esc(x.second)}</a>`)}

<section class="k-section k-disc" id="discipline" aria-labelledby="k-disc">
 <div class="k-wrap">
  <div class="k-head k-head--split"><h2 class="k-h2" id="k-disc">${esc(x.choisir[0])}</h2><p class="k-lead">${esc(x.choisir[1])}</p></div>
  <div data-disciplines>
   <fieldset class="k-pick"><legend class="k-sr">${esc(c.pick)}</legend>${Object.keys(DISCIPLINES).map((d, i) => `<label><input type="radio" name="discipline" value="${d}"${i ? '' : ' checked'}><span>${esc(c.names[d])}</span></label>`).join('')}</fieldset>
   <div class="k-disc__g" data-voir>
    <div class="k-scene"><canvas aria-hidden="true"></canvas></div>
    <div><h3>${esc(c.own)}</h3>
     <ul class="k-voir" aria-live="polite">${Object.entries(pour).map(([t, l]) => `<li data-pour="${l.join(' ')}"><button type="button" data-scene="${scene(t)}"><strong>${esc(c.tests[t][0])}</strong><span>${esc(c.tests[t][1])}</span></button></li>`).join('')}</ul>
     <h3>${esc(c.core)}</h3><p class="k-body">${esc(c.coreList)}</p></div>
   </div>
  </div>
  <p class="k-small k-exemple">${esc(g.exemple)}</p>
 </div>
</section>

${seance(lang, 'combat')}

<section class="k-section k-white k-camp" id="date" aria-labelledby="k-camp">
 <div class="k-wrap">
  <div class="k-head k-head--split"><h2 class="k-h2" id="k-camp">${esc(k.title)}</h2><p class="k-lead">${esc(k.lead)}</p></div>
  <div data-camp>
   <div class="k-pas"><label for="k-date">${esc(k.date)}</label><input id="k-date" type="date"></div>
   <div class="k-camp__v"><i class="k-camp__fil" aria-hidden="true"></i><ol>${k.jours.map((n, i) => `<li data-pas="${i}"><i aria-hidden="true"></i><time class="k-num"></time><strong>${esc(n)}</strong><span>${esc(k.quoi[i])}</span></li>`).join('')}</ol></div>
   <p class="k-body" data-court hidden>${esc(k.court)}</p>
   <div class="k-hero__cta"><button class="k-btn k-btn--light" type="button" data-vers="fight">${esc(k.envoyer)}</button></div>
  </div>
 </div>
 ${json('k-camp-d', { resume: k.resume, lang })}
</section>

<section class="k-section k-section--tight"><div class="k-wrap k-duo k-duo--haut"><div><p class="k-body">${esc(c.proof)} ${src(SOURCES.boxe, c.proofSource)}</p></div><div><p class="k-body k-garde">${esc(c.safety)}</p></div></div></section>

${demande(lang, 'combat')}
${mots(lang)}`;
    return page(lang, { page: 'combat', theme: 'performance', title: x.metaTitle, desc: x.metaDesc, path: R.combat, alt: altFor('combat'), ld: ld(lang, 'combat', g.nav.combat, x), preload: PRELOAD('mer-couchant') }, body, SCRIPTS);
  }

  function mesures(lang) {
    const g = PROG[lang], x = g.mesures, m = x.marge, R = ROUTES[lang], ids = APPAREILS_BANC.flatMap(([, l]) => l), P = [['L', 'longevite'], ['G', 'golf'], ['C', 'combat']];
    const body = `
<section class="k-section k-labo" aria-labelledby="k-labo">
 <div class="k-wrap">
  <div class="k-head k-head--split"><h1 class="k-h1" id="k-labo">${esc(x.title)}</h1><p class="k-lead">${esc(x.lead)}</p></div>
  <fieldset class="k-choix" data-choix><legend class="k-sr">${esc(x.pick)}</legend>${APPAREILS_BANC.map(([a, l]) => `<div><p>${a}</p>${l.map((id) => `<label><input type="radio" name="banc" value="${id}"${id === ids[0] ? ' checked' : ''}><span>${esc(x.noms[id][0])}</span></label>`).join('')}</div>`).join('')}</fieldset>
  ${banc(lang, ids)}
  <p class="k-small k-exemple">${esc(g.exemple)}</p>
 </div>
</section>

<section class="k-section k-white k-marge" aria-labelledby="k-marge">
 <div class="k-wrap">
  <div class="k-head k-head--split"><h2 class="k-h2" id="k-marge">${esc(m.title)}</h2><p class="k-lead">${esc(m.lead)}</p></div>
  <div data-marge>
   <div class="k-marge__v"><span class="k-marge__bande" aria-hidden="true"><b>${esc(m.bande)}</b></span><i class="k-marge__fil" aria-hidden="true"></i><i class="k-marge__avant" aria-hidden="true"></i><span class="k-marge__avant-t" aria-hidden="true">${esc(m.avant)} <b class="k-num">30 cm</b></span><i class="k-marge__soleil" aria-hidden="true"></i><span class="k-marge__jour" aria-hidden="true">${esc(m.jour)} <b class="k-num" data-jour-v>31 cm</b></span>
    <input type="range" min="22" max="38" step="0.5" value="31.5" aria-label="${esc(m.range)}"></div>
   <p class="k-marge__mot" aria-live="polite"><strong data-mot>${esc(m.mots[1])}</strong><span data-phrase>${esc(m.phrases[1])}</span></p>
  </div>
  <p class="k-small">${esc(m.note)}</p>
 </div>
 ${json('k-marge-d', { mots: m.mots, phrases: m.phrases, dec: lang === 'en' ? '.' : ',' })}
</section>

<section class="k-section" aria-labelledby="k-table">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-table">${esc(x.table.title)}</h2></div>
  <table class="k-table"><thead><tr><th scope="col">${esc(x.table.test)}</th><th scope="col">${esc(x.table.outil)}</th>${P.map(([, k]) => `<th scope="col">${esc(g.nav[k])}</th>`).join('')}</tr></thead>
  <tbody>${APPAREILS_BANC.map(([a, l]) => l.map((id) => `<tr><th scope="row"><a href="#k-labo" data-montrer="${id}">${esc(x.noms[id][0])}</a></th><td>${a}</td>${P.map(([k]) => `<td>${POUR[id].includes(k) ? '<i class="k-oui" aria-hidden="true"></i><span class="k-sr">✓</span>' : '<span class="k-sr">—</span>'}</td>`).join('')}</tr>`).join('')).join('')}</tbody></table>
 </div>
</section>

<section class="k-section k-white" aria-labelledby="k-regles">
 <div class="k-wrap">
  <div class="k-head"><h2 class="k-h2" id="k-regles">${esc(x.regles[0])}</h2></div>
  <ul class="k-never k-never--3">${x.regles[1].map(([a, b]) => `<li><h3 class="k-h3">${esc(a)}</h3><p class="k-body">${esc(b)}</p></li>`).join('')}</ul>
 </div>
</section>

<section class="k-section" aria-labelledby="k-portes">${portes(lang, ['longevite', 'golf', 'combat'], x.fin)}</section>
${mots(lang)}`;
    return page(lang, { page: 'mesures', theme: 'performance', title: x.metaTitle, desc: x.metaDesc, path: R.mesures, alt: altFor('mesures'), ld: ld(lang, 'mesures', g.nav.mesures, x) }, body, SCRIPTS);
  }
  return { longevite, golf, combat, mesures, portes, demande, mots, LANGS };
}
