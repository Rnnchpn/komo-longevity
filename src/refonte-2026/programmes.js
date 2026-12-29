/* KŌMØ — pages Longévité, Golf, Combat et Mesures (29/12/2026). Dépend de corps.js, performance.js et banc.js.
   Tout reste utilisable sans animation : une image fixe et parlante, des boutons, des textes. */
(function () {
  'use strict';
  var d = document, K = window.KOMO, BANC = window.KOMO_BANC; if (!K || !BANC) return;
  var tous = function (s, e) { return Array.prototype.slice.call((e || d).querySelectorAll(s)); }, lireJson = function (id) { var e = d.getElementById(id); return e ? JSON.parse(e.textContent) : null; };
  var G = lireJson('k-prog') || { dec: ',', lang: 'fr' }, calme = K.calme, borne = K.borne;
  var nb = function (v, k) { return (v < 0 && Math.abs(v) >= .5 * Math.pow(10, -k) ? '−' : '') + Math.abs(v).toFixed(k).replace('.', G.dec); };
  var vu = function (e, f, seuil) { if (window.IntersectionObserver) new IntersectionObserver(function (l) { f(l[l.length - 1].isIntersecting); }, { threshold: seuil || .35 }).observe(e); else f(true); };
  var etiqueter = function (b, joue) { b.closest('[data-seance],[data-banc]').classList.toggle('joue', joue); b.setAttribute('aria-label', joue ? G.pause : G.play); b.title = joue ? G.pause : G.play; };

  /* ── Ouverture : le personnage sur l'horizon de la mer ──────────────────────────────────── */
  tous('[data-heros]').forEach(function (cv) {
    var section = cv.closest('section'), nom = cv.getAttribute('data-heros'), o = K.camera(nom), debut = performance.now() / 1000 - o.duree * .2;
    K.toile(cv, [K.quiFait(nom)], function (x, w, h, n) {
      var s = getComputedStyle(section), hy = parseFloat(s.getPropertyValue('--hy')) || h * .7, cx = parseFloat(s.getPropertyValue('--sx')) || w * .76, mobile = w < 901, t = calme.matches ? o.instant : n - debut, haut = Math.max(1.04, o.haut), ech = Math.min(hy - (mobile ? 330 : 96), mobile ? 270 : 620) / haut;
      if (mobile) ech = Math.min(ech < 180 ? 200 : ech, w * .9 / o.large);
      // Un trait d'ondes sous les pieds : le corps est posé sur l'eau.
      x.strokeStyle = 'rgba(246,243,238,.5)'; x.lineWidth = 1.2; for (var k = 0; k < 3; k++) { var a = calme.matches ? .25 + k * .25 : (n * .22 + k / 3) % 1; x.globalAlpha = .5 * (1 - a); x.beginPath(); x.ellipse(cx, hy + 7, 14 + a * ech * .42, (14 + a * ech * .42) * .1, 0, 0, 7); x.stroke(); } x.globalAlpha = 1;
      K.jouer(x, nom, t, { cx: cx + o.dx * ech, sol: hy + 6, ech: ech }, { reflet: .42, temps: calme.matches ? 0 : n, soleil: [.1, .3, -.8] });
    });
  });

  /* ── La séance, étape par étape ─────────────────────────────────────────────────────────── */
  tous('[data-seance]').forEach(function (b) {
    var li = tous('[data-etape]', b), bt = b.querySelector('[data-joue]'), rg = b.querySelector('[data-temps]'), T = +b.getAttribute('data-duree'), i = 0, joue = !calme.matches, la = false, t = 0, avant = 0;
    var scene = BANC.installer(b.querySelector('canvas'), li[0].getAttribute('data-scene'), { vitesse: 0 });
    var montrer = function (k, m) {
      if (k !== i) { li[i].classList.remove('is-on'); i = k; li[i].classList.add('is-on'); scene.choisir(li[i].getAttribute('data-scene')); if (innerWidth > 900) { var l = li[i], p = l.parentNode; if (p.scrollHeight > p.clientHeight) p.scrollTo({ top: l.offsetTop - p.offsetTop - 60, behavior: calme.matches ? 'auto' : 'smooth' }); } }
      li.forEach(function (l, j) { l.querySelector('button').setAttribute('aria-current', j === i ? 'step' : 'false'); });
      t = m === undefined ? +li[i].getAttribute('data-de') : m; ecrire();
    };
    var ecrire = function () { rg.value = Math.round(t * 10); rg.style.setProperty('--x', t / T * 100 + '%'); rg.setAttribute('aria-valuetext', Math.round(t) + ' ' + G.min + ', ' + li[i].querySelector('strong').textContent); };
    var etapeDe = function (m) { for (var k = li.length - 1; k > 0; k--) if (m >= +li[k].getAttribute('data-de')) return k; return 0; };
    var etat = function (o) { joue = o && !calme.matches; etiqueter(bt, joue); };
    // Chaque étape reste à l'écran environ sept secondes, quelle que soit sa durée réelle.
    (function tour(n) { requestAnimationFrame(tour); var dt = Math.min(.05, (n - avant) / 1000 || 0); avant = n; if (!joue || !la) return; var a = +li[i].getAttribute('data-de'), z = +li[i].getAttribute('data-a'); t += dt * (z - a) / 7; if (t >= z) { if (i === li.length - 1) { montrer(0, 0); return; } montrer(i + 1); } else ecrire(); })(0);
    li.forEach(function (l, k) { l.querySelector('button').addEventListener('click', function () { etat(false); montrer(k); }); });
    rg.addEventListener('input', function () { etat(false); var m = rg.value / 10; montrer(etapeDe(m), m); });
    bt.addEventListener('click', function () { if (calme.matches) { montrer((i + 1) % li.length); return; } etat(!joue); });
    vu(b, function (o) { la = o; }); etat(joue); montrer(0);
  });

  /* ── Le banc de mesure ──────────────────────────────────────────────────────────────────── */
  var bancs = tous('[data-banc]').map(function (b) {
    var N = lireJson(b.getAttribute('data-textes')), id = b.getAttribute('data-banc'), bt = b.querySelector('[data-joue]'), rg = b.querySelector('[data-temps]'), val = b.querySelector('[data-val]'), un = b.querySelector('[data-unite]'), liste = b.querySelector('[data-metriques]'), nom = b.querySelector('[data-nom]'), desc = b.querySelector('[data-desc]');
    var unite = function (u) { return u === 'poids' ? G.poids : u; }, dernier = '';
    var c = BANC.installer(b.querySelector('canvas'), id, { suivi: function (t, k, v) {
      var x = v[0]; if (k.ecart) x = Math.abs(v[0] - v[1]); if (k.signe && !k.ecart) x = Math.abs(x);
      var s = nb(x, k.dec); if (s !== dernier) { val.textContent = dernier = s; } var r = t / k.T; rg.value = Math.round(r * 1000); rg.style.setProperty('--x', r * 100 + '%');
    } });
    var etat = function (o) { etiqueter(bt, c.lire(o)); }, garnir = function () {
      var k = c.banc(), x = N[id]; un.textContent = unite(k.u); dernier = ''; if (nom) { nom.textContent = x[0]; desc.textContent = x[1]; }
      liste.textContent = ''; k.m.forEach(function (m) {
        var T = x[2][m.cle]; if (!T) return; var li = d.createElement('li'), bo = d.createElement('button'), h = d.createElement('span'), v = d.createElement('b'), u = d.createElement('small'), p = d.createElement('span');
        bo.type = 'button'; bo.setAttribute('aria-pressed', 'false'); h.textContent = T[0]; v.className = 'k-num'; v.textContent = nb(m.v, m.dec); u.textContent = ' ' + unite(m.u); v.appendChild(u); p.className = 'k-banc__q'; p.textContent = T[1]; bo.appendChild(h); bo.appendChild(v); bo.appendChild(p); li.appendChild(bo); liste.appendChild(li);
        bo.addEventListener('click', function () { var deja = bo.getAttribute('aria-pressed') === 'true'; tous('button', liste).forEach(function (q) { q.setAttribute('aria-pressed', 'false'); }); if (deja) { c.montrer(null); etat(true); } else { bo.setAttribute('aria-pressed', 'true'); c.montrer(m); etiqueter(bt, false); } });
      });
    };
    var relacher = function () { tous('button', liste).forEach(function (q) { q.setAttribute('aria-pressed', 'false'); }); };
    rg.addEventListener('input', function () { relacher(); c.montrer(null); c.aller(rg.value / 1000); etiqueter(bt, false); });
    bt.addEventListener('click', function () { relacher(); c.montrer(null); etat(!c.joue()); });
    garnir(); etat(!calme.matches);
    return { choisir: function (k) { id = k; c.choisir(k); garnir(); relacher(); etat(!calme.matches); } };
  });
  tous('[data-choix]').forEach(function (f) { f.addEventListener('change', function (e) { bancs[0].choisir(e.target.value); }); });
  tous('[data-montrer]').forEach(function (a) { a.addEventListener('click', function () { var r = d.querySelector('[data-choix] input[value=' + a.getAttribute('data-montrer') + ']'); r.checked = true; bancs[0].choisir(r.value); }); });

  /* ── Combat : voir le test touché ───────────────────────────────────────────────────────── */
  tous('[data-voir]').forEach(function (b) {
    var bts = tous('[data-scene]', b), c = BANC.installer(b.querySelector('canvas'), bts[0].getAttribute('data-scene'), {}), groupe = b.closest('[data-disciplines]');
    var montrer = function (q) { bts.forEach(function (x) { x.setAttribute('aria-pressed', x === q ? 'true' : 'false'); }); c.choisir(q.getAttribute('data-scene')); c.lire(!calme.matches); };
    bts.forEach(function (q) { q.addEventListener('click', function () { montrer(q); }); });
    var premier = function () { var l = bts.filter(function (q) { return !q.closest('li').hidden; }); if (l[0]) montrer(l[0]); };
    groupe.addEventListener('change', function () { setTimeout(premier, 0); }); premier();
  });

  /* ── Longévité : dix secondes sur un pied ───────────────────────────────────────────────── */
  tous('[data-essai]').forEach(function (b) {
    var J = lireJson('k-essai'), bt = b.querySelector('button'), ch = b.querySelector('[data-chrono]'), so = b.querySelector('.k-dix__soleil'), dit = d.querySelector('[data-verdict]'), depart = 0, boucle = 0, MAX = 30;
    var poser = function (s) { ch.textContent = s.toFixed(1).replace('.', J.dec); so.style.setProperty('--v', borne(s / MAX, 0, 1)); b.classList.toggle('est-dix', s >= 10); };
    var fin = function () { cancelAnimationFrame(boucle); var s = Math.min(MAX, (performance.now() - depart) / 1000); poser(s); b.setAttribute('data-etat', 'fini'); bt.textContent = J.again; dit.hidden = false; dit.textContent = s < 10 ? J.sous : J.dans; };
    var tour = function () { var s = (performance.now() - depart) / 1000; if (s >= MAX) { fin(); return; } poser(s); boucle = requestAnimationFrame(tour); };
    bt.addEventListener('click', function () { if (b.getAttribute('data-etat') === 'cours') { fin(); return; } depart = performance.now(); b.setAttribute('data-etat', 'cours'); bt.textContent = J.stop; dit.hidden = true; tour(); });
  });

  /* ── Remplir la demande avec ce qui vient d'être choisi ─────────────────────────────────── */
  var pose = '';
  function demander(type, texte, details) {
    var f = d.querySelector('[data-demande]'), m = f.elements.message, r = f.querySelector('input[name=type][value=' + type + ']');
    if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    if (!m.value.trim() || m.value === pose) m.value = pose = texte; f.komoDetails = details || {};
    d.getElementById('demande').scrollIntoView({ behavior: calme.matches ? 'auto' : 'smooth' }); setTimeout(function () { f.elements.first.focus({ preventScroll: true }); }, calme.matches ? 0 : 700);
  }

  /* ── Golf : composer la journée ─────────────────────────────────────────────────────────── */
  tous('[data-jour]').forEach(function (b) {
    var J = lireJson('k-jour-d'), n = b.querySelector('#k-joueurs'), h = b.querySelector('#k-debut'), plan = b.querySelector('[data-plan]'), res = b.querySelector('[data-resume]'), deux = b.querySelector('[data-deux]'), so = b.querySelector('.k-jour__soleil'), details = {};
    var heure = function (m) { var x = Math.floor(m / 60), y = ('0' + Math.round(m % 60)).slice(-2); if (J.lang === 'fr') return x + ' h ' + y; if (J.lang === 'es') return x + ':' + y; return ((x + 11) % 12 + 1) + ':' + y + (x < 12 ? ' am' : ' pm'); };
    function faire() {
      var f = b.querySelector('input[name=format]:checked'), pas = +f.getAttribute('data-min'), k = borne(Math.round(+n.value) || 2, 2, 24), p = h.value.split(':'), t0 = +p[0] * 60 + +p[1], t = t0, pause = false, l = [];
      for (var i = 0; i < k; i++) { if (!pause && t0 < 720 && t >= 750 && i < k) { l.push([t, t + 60, 0]); t += 60; pause = true; } l.push([t, t + pas, i + 1]); t += pas; }
      var fin = t, large = fin - t0; plan.textContent = '';
      l.forEach(function (x, i) { var li = d.createElement('li'), s = d.createElement('span'), e = d.createElement('small'); li.style.setProperty('--w', (x[1] - x[0]) / large * 100 + '%'); li.style.setProperty('--n', i); li.className = x[2] ? '' : 'est-pause'; s.textContent = x[2] || J.midi; e.textContent = heure(x[0]); if (k > 9 && x[2] && x[2] % 2 === 0) e.className = 'k-sr'; if (k > 14 && x[2] && x[2] % 4 !== 1) e.className = 'k-sr'; li.appendChild(s); li.appendChild(e); plan.appendChild(li); });
      var trop = large > 600 || fin > 1170; deux.hidden = !trop; b.classList.toggle('est-trop', trop); b.querySelector('[data-fin]').textContent = heure(fin); so.style.setProperty('--h', borne((fin - 600) / 540, 0, 1));
      var nom = f.nextElementSibling.textContent.split(',')[0]; res.textContent = J.resume.replace('{n}', k).replace('{f}', nom.toLowerCase()).replace('{h}', heure(t0)).replace('{e}', heure(fin)); details = { prestation: 'Golf, ' + nom.toLowerCase() + ', ' + k };
    }
    b.addEventListener('input', faire); n.addEventListener('blur', function () { n.value = borne(Math.round(+n.value) || 2, 2, 24); faire(); });
    tous('[data-pas]', b).forEach(function (q) { q.addEventListener('click', function () { n.value = borne((Math.round(+n.value) || 2) + +q.getAttribute('data-pas'), 2, 24); faire(); }); });
    b.querySelector('[data-vers]').addEventListener('click', function () { demander('day', res.textContent, details); }); faire();
  });

  /* ── Combat : trois passages avant la date ──────────────────────────────────────────────── */
  tous('[data-camp]').forEach(function (b) {
    var J = lireJson('k-camp-d'), e = b.querySelector('input'), li = tous('[data-pas]', b), court = b.querySelector('[data-court]'), bt = b.querySelector('[data-vers]'), JOUR = 864e5, resume = '', details = {};
    var midi = function (x) { x.setHours(12, 0, 0, 0); return x; }, iso = function (x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }, dire = function (x, long) { return x.toLocaleDateString(J.lang === 'en' ? 'en-GB' : J.lang, long ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' }); };
    var auj = midi(new Date()), plus = function (x, j) { return new Date(x.getTime() + j * JOUR); }; e.min = iso(plus(auj, 4)); e.value = iso(plus(auj, 63));
    function faire() {
      var c = e.value ? midi(new Date(e.value + 'T12:00:00')) : null, bon = c && !isNaN(c) && c > plus(auj, 3); bt.disabled = !bon; if (!bon) return;
      var reste = Math.round((c - auj) / JOUR), fin = plus(c, -Math.min(6, Math.max(2, reste - 3))), debut = plus(c, -Math.min(56, reste - 3)), milieu = new Date((debut.getTime() + fin.getTime()) / 2), peu = reste < 26, l = [debut, milieu, fin, c], T0 = debut.getTime(), T = c.getTime() - T0;
      if (reste < 12) l[0] = null; if (peu) l[1] = null; court.hidden = !peu;
      li.forEach(function (x, i) { x.hidden = !l[i]; if (!l[i]) return; x.style.setProperty('--x', borne((l[i].getTime() - T0) / T, 0, 1)); var q = x.querySelector('time'); q.textContent = dire(l[i]); q.dateTime = iso(l[i]); });
      var pas = l.slice(0, 3).filter(Boolean); resume = J.resume.replace('{d}', dire(c, true)).replace('{p}', pas.map(function (x) { return dire(x); }).join(', ').replace(/\.$/, '')); details = { prestation: 'Combat', date1: iso(pas[0]) }; if (pas[1]) details.date2 = iso(pas[1]);
    }
    e.addEventListener('input', faire); bt.addEventListener('click', function () { demander('fight', resume, details); }); faire();
  });

  /* ── Mesures : la marge ─────────────────────────────────────────────────────────────────── */
  tous('[data-marge]').forEach(function (b) {
    var J = lireJson('k-marge-d'), r = b.querySelector('input'), v = b.querySelector('[data-jour-v]'), mot = b.querySelector('[data-mot]'), ph = b.querySelector('[data-phrase]'), vue = b.querySelector('.k-marge__v'), touche = false;
    var faire = function () { var x = +r.value, i = x < 27 ? 0 : x > 33 ? 2 : 1; vue.style.setProperty('--v', (x - 22) / 16); v.textContent = x.toFixed(1).replace('.', J.dec).replace(/[.,]0$/, '') + ' cm'; if (mot.textContent !== J.mots[i]) { mot.textContent = J.mots[i]; ph.textContent = J.phrases[i]; } vue.setAttribute('data-mot', i); };
    r.addEventListener('input', function () { touche = true; faire(); }); faire();
    // Un aller-retour, une seule fois, pour montrer que le soleil se déplace.
    var ouvert = false; vu(b, function (o) { if (!o || ouvert || touche || calme.matches) return; ouvert = true; var t0 = performance.now(); (function tour(n) { if (touche) return; var p = borne((n - t0) / 3600, 0, 1); r.value = 31.5 + 4.5 * Math.sin(p * Math.PI) * Math.sin(p * Math.PI); faire(); if (p < 1) requestAnimationFrame(tour); })(t0); }, .7);
  });
})();
