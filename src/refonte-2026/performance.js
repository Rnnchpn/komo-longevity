/* KŌMØ Performance (23/12/2026). Un saut d'exemple, calculé avec les lois du mouvement : la force au sol se déduit de
   l'accélération du corps, et la hauteur du saut de la vitesse au décollage. Rien n'est dessiné à la main.
   Les personnages viennent de corps.js, partagé avec l'application KŌMØ ØNE. */
(function () {
  'use strict';
  var d = document, calme = matchMedia('(prefers-reduced-motion: reduce)'), G = 9.81, TAILLE = 1.78;
  var ECUME = '246,243,238', FEU = '255,140,84';

  /* ── Mécanique ─────────────────────────────────────────────────────────────────────────── */
  // Trajectoire du centre du corps entre deux instants : position, vitesse et accélération imposées à chaque bout.
  function lien(T, z0, v0, a0, z1, v1, a1) {
    var c2 = a0 / 2, D = z1 - (z0 + v0 * T + c2 * T * T), E = v1 - (v0 + 2 * c2 * T), F = a1 - 2 * c2, T2 = T * T, T3 = T2 * T;
    var c3 = (10 * D - 4 * E * T + .5 * F * T2) / T3, c4 = (-15 * D + 7 * E * T - F * T2) / (T3 * T), c5 = (6 * D - 3 * E * T + .5 * F * T2) / (T3 * T2);
    return function (t) { return [z0 + t * (v0 + t * (c2 + t * (c3 + t * (c4 + t * c5)))), v0 + t * (2 * c2 + t * (3 * c3 + t * (4 * c4 + t * 5 * c5))), 2 * c2 + t * (6 * c3 + t * (12 * c4 + t * 20 * c5))]; };
  }
  var ENVOL = 2.55, HAUT = .1, VOL = 2 * ENVOL / G, repos = function () { return [0, 0, 0]; };
  var MORCEAUX = [[.7, repos], [.58, lien(.58, 0, 0, 0, -.33, 0, 1.3 * G)], [.27, lien(.27, -.33, 0, 1.3 * G, HAUT, ENVOL, -G)],
    [VOL, function (t) { return [HAUT + ENVOL * t - G * t * t / 2, ENVOL - G * t, -G]; }], [.2, lien(.2, HAUT, -ENVOL, -G, -.14, 0, .6 * G)], [.8, lien(.8, -.14, 0, .6 * G, 0, 0, 0)], [.75, repos]];
  var DUREE = MORCEAUX.reduce(function (s, m) { return s + m[0]; }, 0), DECOLLE = .7 + .58 + .27, TOUCHE = DECOLLE + VOL, FIN = TOUCHE + 1;
  function etat(t) {
    t = ((t % DUREE) + DUREE) % DUREE; var i = 0;
    while (i < 6 && t > MORCEAUX[i][0]) t -= MORCEAUX[i++][0];
    var r = MORCEAUX[i][1](t), F = i === 3 ? 0 : Math.max(0, 1 + r[2] / G);
    // Allègement tant que la force est sous le poids, freinage jusqu'au point le plus bas, puis poussée jusqu'au décollage.
    var phase = i === 0 ? 0 : i === 1 ? (F < 1 ? 1 : 2) : i === 2 ? 3 : i === 3 ? 4 : i < 6 ? 5 : 0;
    return { z: r[0], v: r[1], F: F, phase: phase };
  }

  /* ── Le corps suit la mécanique ci-dessus ──────────────────────────────────────────────── */
  var K = window.KOMO, lisse = K.lisse, borne = K.borne, toile = K.toile, CONTRE = K.lumiereDe('contre'), NUIT = Object.assign(K.lumiereDe('nuit'), { ciel: [.62, .72, .86], mer: [.22, .28, .38], expo: 1.25 });
  // Le saut : mains sur les hanches, comme dans le protocole. La hauteur du bassin vient de la trajectoire calculée.
  function saut(t) {
    var e = etat(t), y = .526 + e.z / TAILLE, l = lisse(borne(-e.z / .33, 0, 1)), air = e.phase === 4;
    var cheville = air ? y - .486 : Math.max(.04, y - .4865), talon = air ? .62 + .3 * Math.sin(Math.PI * borne((e.z - HAUT) / .33, 0, 1)) : Math.asin(borne((cheville - .04) / .1, 0, 1));
    var bassin = [-.12 * l + .006, y, 0], penche = .03 + .74 * l, pied = function (z) { return [.1 * (1 - Math.cos(talon)) * (air ? 0 : 1) - .01, cheville, z]; };
    return K.monter(Object.assign({ bassin: bassin, tourBassin: 0, tourEpaules: 0, penche: penche, piedG: pied(-.07), piedD: pied(.07), talonG: talon, talonD: talon, tete: [0, -.12 * l] }, K.HANCHES(bassin)));
  }
  var VUE = -.62;
  function sauter(x, t, cx, sol, ech, o) { return K.peindre(x, saut(t), { cx: cx, sol: sol, ech: ech, vue: VUE }, Object.assign({ qui: 'rayan', regard: 1, lumiere: CONTRE }, o || {})); }

  // Courbe de force : au-dessus de l'horizon, plus que le poids ; au-dessous, moins.
  function courbe(x, pts, sol, bw, reflet) {
    var n = pts.length, y = function (F) { return reflet ? sol + (F - 1) * bw * .34 : sol - (F - 1) * bw; }; if (n < 2) return;
    x.lineCap = x.lineJoin = 'round';
    for (var i = 1; i < n; i++) {
      var a = pts[i - 1], b = pts[i], al = (a[2] + b[2]) / 2 * (reflet ? .26 : 1); if (al < .01) continue;
      if (!reflet) { x.globalAlpha = al * .2; x.fillStyle = 'rgb(' + (a[1] >= 1 ? FEU : ECUME) + ')'; x.beginPath(); x.moveTo(a[0], sol); x.lineTo(a[0], y(a[1])); x.lineTo(b[0], y(b[1])); x.lineTo(b[0], sol); x.fill(); }
      x.strokeStyle = 'rgb(' + FEU + ')'; x.beginPath(); x.moveTo(a[0], y(a[1])); x.lineTo(b[0], y(b[1]));
      if (!reflet) { x.globalAlpha = al * .14; x.lineWidth = 9; x.stroke(); }
      x.globalAlpha = al; x.lineWidth = reflet ? 1.5 : 2.4; x.stroke();
    }
    x.globalAlpha = 1;
  }

  /* ── Ouverture : le saut sur la mer, sa force en sillage ────────────────────────────────── */
  Array.prototype.forEach.call(d.querySelectorAll('[data-saut]'), function (cv) {
    var section = cv.closest('section'), debut = performance.now() / 1000 + .2;
    toile(cv, ['rayan'], function (x, w, h, n) {
      var s = getComputedStyle(section), hy = parseFloat(s.getPropertyValue('--hy')) || h * .7, cx = parseFloat(s.getPropertyValue('--sx')) || w * .76, mobile = w < 901;
      var t = calme.matches ? DECOLLE + VOL * .5 : n - debut, place = parseFloat(cv.getAttribute(mobile ? 'data-place-m' : 'data-place')), ech = Math.min(hy - 96, place) / 1.3, e = etat(t), bw = mobile ? 30 : 46, vit = mobile ? 92 : 232;
      // Ondes de l'eau, au décollage et à la réception.
      x.strokeStyle = 'rgb(' + ECUME + ')'; x.lineWidth = 1.2;
      if (!calme.matches) [[DECOLLE, .55], [TOUCHE, 1]].forEach(function (c) { for (var k = 0; k < 3; k++) { var age = ((t - c[0] - k * .17) % DUREE + DUREE) % DUREE; if (age > 1.9 || t < c[0]) continue; var rx = 16 + age * ech * .52; x.globalAlpha = .42 * c[1] * Math.pow(1 - age / 1.9, 2) / (1 + k * .6); x.beginPath(); x.ellipse(cx, hy + 7, rx, rx * .1, 0, 0, 7); x.stroke(); } });
      // Le sillage : la force des dernières secondes, qui s'éloigne sur l'eau.
      var pts = [], pas = 1 / 90, long = calme.matches ? DECOLLE + VOL * .5 : Math.min(t, (cx + 20) / vit);
      for (var q = 0; q <= long; q += pas) { var px = cx - q * vit; pts.push([px, etat(t - q).F, Math.pow(borne(1 - q / ((cx + 20) / vit), 0, 1), .8) * (calme.matches ? .9 : 1)]); }
      courbe(x, pts, hy, bw, true); courbe(x, pts, hy, bw, false);
      sauter(x, t, cx, hy + 6, ech, { reflet: .42, temps: calme.matches ? 0 : n });
    });
  });

  /* ── Lire un saut : chronophotographie, courbe et curseur ───────────────────────────────── */
  Array.prototype.forEach.call(d.querySelectorAll('[data-lecture]'), function (bloc) {
    var cv = bloc.querySelector('canvas'), I = JSON.parse(d.getElementById('k-saut').textContent), rg = bloc.querySelector('input[type=range]'), bt = bloc.querySelector('button');
    var li = bloc.querySelectorAll('[data-phase]'), vF = bloc.querySelector('[data-v=force]'), vH = bloc.querySelector('[data-v=height]'), vV = bloc.querySelector('[data-v=speed]');
    var D0 = .45, D1 = FIN - .15, LONG = D1 - D0, POSES = [.62, 1.08, 1.3, 1.46, 1.62, DECOLLE + VOL / 2, TOUCHE - .06, TOUCHE + .2, TOUCHE + .62];
    var t = calme.matches ? 1.46 : D0, joue = !calme.matches, vu = false, dernier = 0, phase = -1, pause = 0;
    var nb = function (v, k) { return (v < -.004 ? '−' : '') + Math.abs(v).toFixed(k).replace('.', I.dec); };
    function ecrire() {
      var e = etat(t); vF.textContent = nb(e.F, 1); vH.textContent = nb(e.z * 100, 0); vV.textContent = nb(e.v, 1);
      if (e.phase !== phase) { phase = e.phase; Array.prototype.forEach.call(li, function (l, i) { l.classList.toggle('is-on', i === phase); }); }
      rg.value = Math.round((t - D0) / LONG * 1000); rg.style.setProperty('--x', (t - D0) / LONG * 100 + '%');
      rg.setAttribute('aria-valuetext', I.phases[e.phase] + ', ' + I.force + ' ' + nb(e.F, 1) + ' ' + I.weight);
    }
    function bouton() { bloc.classList.toggle('joue', joue); bt.setAttribute('aria-label', joue ? I.pause : I.play); bt.title = joue ? I.pause : I.play; }
    // Les neuf poses ne changent pas : chacune est photographiée une fois, puis posée en transparence.
    var photos = [], prises = '';
    function photographier(ech, r) {
      var cle = Math.round(ech * r); if (prises === cle) return true;
      photos = POSES.map(function (s) { var p = d.createElement('canvas'), q = p.getContext('2d'); p.width = Math.ceil(ech * r); p.height = Math.ceil(ech * 1.36 * r); q.setTransform(r, 0, 0, r, 0, 0); return sauter(q, s, ech / 2, ech * 1.3, ech, { lumiere: NUIT }) ? p : null; });
      if (photos.indexOf(null) > -1) return false; prises = cle; return true;
    }
    var c = toile(cv, ['rayan'], function (x, w, h, n) {
      var dt = Math.min(.05, n - dernier); dernier = n;
      if (joue && vu) { if (pause > 0) { pause -= dt; if (pause <= 0) t = D0; } else { t += dt * .5; if (t >= D1) { t = D1; pause = 1.4; } } ecrire(); }
      var marge = w < 640 ? 26 : 70, X = function (s) { return marge + (s - D0) / LONG * (w - 2 * marge); }, sol = h * .6, bas = h * .87, ech = Math.min(sol / 1.34, w < 640 ? (w - 2 * marge) / 2.1 : (w - 2 * marge) / 4.3), bw = Math.min(56, h * .1);
      // Le sol des corps, puis l'horizon de la courbe : le poids.
      [sol, bas].forEach(function (y, i) { var l = x.createLinearGradient(0, 0, w, 0); l.addColorStop(0, 'rgba(' + ECUME + ',0)'); l.addColorStop(.12, 'rgba(' + ECUME + ',' + (i ? .5 : .28) + ')'); l.addColorStop(.88, 'rgba(' + ECUME + ',' + (i ? .5 : .28) + ')'); l.addColorStop(1, 'rgba(' + ECUME + ',0)'); x.fillStyle = l; x.fillRect(0, y, w, 1); });
      if (photographier(ech, x.getTransform().a)) POSES.forEach(function (s, i) { if (w < 640 && i % 2) return; x.globalAlpha = .55 * (1 - Math.exp(-Math.pow((s - t) / .09, 2))); x.drawImage(photos[i], X(s) - ech / 2, sol - ech * 1.3, ech, ech * 1.36); }); x.globalAlpha = 1;
      var tout = [], fait = []; for (var s = D0; s <= D1; s += .008) { tout.push([X(s), etat(s).F, .3]); if (s <= t) fait.push([X(s), etat(s).F, 1]); }
      x.strokeStyle = 'rgb(' + ECUME + ')'; x.lineWidth = 1.2; x.globalAlpha = .34; x.setLineDash([3, 5]); x.beginPath(); tout.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], bas - (p[1] - 1) * bw); }); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
      courbe(x, fait, bas, bw, false);
      var e = etat(t), px = X(t), py = bas - (e.F - 1) * bw;
      var f = x.createLinearGradient(0, sol, 0, bas + bw); f.addColorStop(0, 'rgba(' + FEU + ',0)'); f.addColorStop(.2, 'rgba(' + FEU + ',.6)'); f.addColorStop(1, 'rgba(' + FEU + ',.6)'); x.fillStyle = f; x.fillRect(px - .5, sol + 4, 1, bas + bw - sol - 4);
      x.fillStyle = 'rgb(' + FEU + ')'; x.globalAlpha = .22; x.beginPath(); x.arc(px, py, 15, 0, 7); x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(px, py, 6, 0, 7); x.fill();
      sauter(x, t, px, sol, ech, { lumiere: NUIT });
    });
    if (!c) return;
    var arret = function () { joue = false; bouton(); };
    rg.addEventListener('input', function () { arret(); t = D0 + rg.value / 1000 * LONG; ecrire(); c.une(); });
    bt.addEventListener('click', function () { joue = !joue; pause = 0; if (joue && t >= D1 - .02) t = D0; if (joue && calme.matches) { joue = false; t = t >= D1 - .05 ? D0 : Math.min(D1, t + .15); } bouton(); ecrire(); c.une(); });
    // La courbe se fait aussi glisser au doigt.
    var tire = false, aller = function (ev) { var b = cv.getBoundingClientRect(), m = b.width < 640 ? 26 : 70; t = D0 + borne((ev.clientX - b.left - m) / (b.width - 2 * m), 0, 1) * LONG; ecrire(); c.une(); };
    cv.addEventListener('pointerdown', function (ev) { tire = true; arret(); aller(ev); }); addEventListener('pointermove', function (ev) { if (tire) aller(ev); }); addEventListener('pointerup', function () { tire = false; }); addEventListener('pointercancel', function () { tire = false; });
    Array.prototype.forEach.call(li, function (l, i) { l.querySelector('button').addEventListener('click', function () { arret(); t = [.55, .98, 1.22, 1.46, DECOLLE + VOL / 2, TOUCHE + .08][i]; ecrire(); c.une(); }); });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { vu = e[e.length - 1].isIntersecting; }, { threshold: .4 }).observe(bloc); else vu = true;
    bouton(); ecrire(); bloc.classList.add('is-pret');
  });

  /* ── Golf et combat : le geste devant le soleil ─────────────────────────────────────────── */
  Array.prototype.forEach.call(d.querySelectorAll('[data-geste]'), function (cv) {
    var nom = cv.getAttribute('data-geste'), o = K.camera(nom), pied = parseFloat(cv.getAttribute('data-sol')) || .82, reflet = cv.hasAttribute('data-nu') ? .3 : .36, ample = parseFloat(cv.getAttribute('data-ample')) || 1, debut = performance.now() / 1000 - o.duree * .3;
    toile(cv, [K.quiFait(nom)], function (x, w, h, n) { var t = calme.matches ? o.instant : n - debut, sol = h * pied, ech = Math.min(sol * .95 / Math.max(o.haut, 1.04), w * ample / o.large); K.jouer(x, nom, t, { cx: w / 2 + o.dx * ech, sol: sol + 5, ech: ech }, { reflet: reflet, temps: calme.matches ? 0 : n, soleil: [.1, .3, -.8] }); });
  });

  /* ── Combat : choisir sa discipline ─────────────────────────────────────────────────────── */
  Array.prototype.forEach.call(d.querySelectorAll('[data-disciplines]'), function (b) {
    var choix = b.querySelectorAll('input'), tests = b.querySelectorAll('[data-pour]');
    function montrer() { var v = b.querySelector('input:checked').value, k = 0; Array.prototype.forEach.call(tests, function (l) { var oui = l.getAttribute('data-pour').split(' ').indexOf(v) > -1; l.hidden = !oui; if (oui) { l.style.setProperty('--n', k++); l.style.animation = 'none'; void l.offsetWidth; l.style.animation = ''; } }); }
    Array.prototype.forEach.call(choix, function (i) { i.addEventListener('change', montrer); }); montrer();
  });

  /* ── Demande : envoi direct, et e-mail prêt si le service ne répond pas ─────────────────── */
  var form = d.querySelector('[data-demande]');
  if (form) {
    var J = JSON.parse(d.getElementById('k-demande').textContent), suite = d.querySelector('[data-suite]'), btn = form.querySelector('button[type=submit]'), club = form.querySelector('[data-club]');
    var type = function () { return form.querySelector('input[name=type]:checked').value; }, val = function (k) { return form.elements[k].value.trim(); };
    var accorder = function () { var oui = type() === 'day'; form.elements.org.required = oui; club.hidden = oui; };
    Array.prototype.forEach.call(form.querySelectorAll('input[name=type]'), function (i) { i.addEventListener('change', accorder); }); accorder();
    Array.prototype.forEach.call(d.querySelectorAll('[data-type]'), function (a) { a.addEventListener('click', function () { var i = form.querySelector('input[name=type][value=' + a.getAttribute('data-type') + ']'); i.checked = true; accorder(); }); });
    var erreur = function (k, m) { var p = d.getElementById('err-' + k), c = form.elements[k]; p.textContent = m || ''; if (m) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid'); return !m; };
    var valider = function () {
      var bons = { first: !!val('first'), last: !!val('last'), email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email')), org: type() !== 'day' || !!val('org'), consent: form.elements.consent.checked }, premier = null;
      ['first', 'last', 'email', 'org', 'consent'].forEach(function (k) { if (!erreur(k, bons[k] ? '' : J.errors[k]) && !premier) premier = form.elements[k]; });
      if (premier) premier.focus(); return !premier;
    };
    var montrer = function (ok) { form.hidden = true; suite.hidden = false; suite.className = 'k-suite ' + (ok ? 'is-ok' : 'is-non'); suite.querySelector('h3').textContent = ok ? J.okTitle : J.failTitle; suite.querySelector('p').textContent = ok ? J.okBody : J.failBody; suite.querySelector('div').hidden = ok; suite.focus({ preventScroll: true }); var z = suite.getBoundingClientRect(); if (z.top < 90 || z.bottom > innerHeight - 20) scrollTo({ top: Math.max(0, scrollY + z.top - Math.max(90, (innerHeight - z.height) / 2)), behavior: 'auto' }); };
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); if (!valider()) return;
      var nature = J.types[type()], org = val('org') || J.alone, libelle = btn.textContent;
      suite.querySelector('a').href = 'mailto:' + J.mail + '?subject=' + encodeURIComponent(J.subject + ' : ' + nature) + '&body=' + encodeURIComponent([nature, val('first') + ' ' + val('last'), val('email'), org, '', val('message')].join('\n'));
      btn.disabled = true; btn.textContent = J.sending; form.setAttribute('aria-busy', 'true');
      var fini = function (ok) { btn.disabled = false; btn.textContent = libelle; form.removeAttribute('aria-busy'); montrer(ok); };
      var arret = window.AbortController ? new AbortController() : null, delai = setTimeout(function () { if (arret) arret.abort(); }, 12000), q = new URLSearchParams(location.search);
      fetch('/api/professional-contact', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: arret ? arret.signal : undefined, body: JSON.stringify({
        firstName: val('first'), lastName: val('last'), email: val('email'), kind: type(), organisation: val('org'), organisationType: 'sport', interests: ['sport'], message: val('message'), details: Object.assign({ prestation: form.getAttribute('data-programme') || '' }, form.komoDetails || {}), locale: J.lang, consent: true, companyUrl: form.elements.companyUrl.value,
        source: location.origin + location.pathname, utmSource: q.get('utm_source'), utmMedium: q.get('utm_medium'), utmCampaign: q.get('utm_campaign') }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { return r.ok && b.ok === true; }); }).catch(function () { return false; }).then(function (ok) { clearTimeout(delai); fini(ok); });
    });
    suite.querySelector('button').addEventListener('click', function () { suite.hidden = true; form.hidden = false; btn.focus(); });
  }
  window.KOMO_SAUT = { etat: etat, duree: DUREE, decolle: DECOLLE, touche: TOUCHE, corps: saut, vue: VUE };
})();
