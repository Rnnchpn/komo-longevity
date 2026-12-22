/* KŌMØ Performance (23/12/2026). Un saut d'exemple, calculé avec les lois du mouvement : la force au sol se déduit de
   l'accélération du corps, et la hauteur du saut de la vitesse au décollage. Rien n'est dessiné à la main.
   Corps en points de lumière : même modèle que komo-one (src/composants/silhouettes.ts). Aucune dépendance. */
(function () {
  'use strict';
  var d = document, calme = matchMedia('(prefers-reduced-motion: reduce)'), G = 9.81, TAILLE = 1.78;
  var ECUME = '246,243,238', FEU = '255,140,84', NUIT = '7,17,30';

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

  /* ── Corps ─────────────────────────────────────────────────────────────────────────────── */
  var plus = function (a, b, k) { k = k === undefined ? 1 : k; return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; };
  var moins = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, mul = function (a, k) { return [a[0] * k, a[1] * k, a[2] * k]; };
  var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, norme = function (a) { return Math.sqrt(dot(a, a)) || 1e-6; };
  var mix = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  var lisse = function (t) { return t * t * (3 - 2 * t); }, borne = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var CUISSE = .245, JAMBE = .246, BRAS = .172, AVANT = .157;
  function plier(a, b, l1, l2, vers) {
    var d0 = moins(b, a), D = Math.min(norme(d0), (l1 + l2) * .999), u = mul(d0, 1 / norme(d0)), le = (D * D + l1 * l1 - l2 * l2) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - le * le));
    var n = plus(vers, u, -dot(vers, u)); n = mul(n, 1 / norme(n)); return { milieu: plus(plus(a, u, le), n, h), bout: plus(a, u, D) };
  }
  var autour = function (p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
  function monter(p, devant) {
    devant = devant || [1, 0, 0]; var lateral = [-devant[2], 0, devant[0]], cote = function (l, a) { return autour(mul(lateral, l), a); };
    var cou = plus(plus(p.bassin, [0, .3 * Math.cos(p.penche), 0]), devant, .3 * Math.sin(p.penche));
    var hG = plus(p.bassin, cote(-.055, p.tourBassin)), hD = plus(p.bassin, cote(.055, p.tourBassin)), eG = plus(plus(cou, [0, -.02, 0]), cote(-.105, p.tourEpaules)), eD = plus(plus(cou, [0, -.02, 0]), cote(.105, p.tourEpaules));
    var av = autour(devant, p.tourBassin), jG = plier(hG, p.piedG, CUISSE, JAMBE, av), jD = plier(hD, p.piedD, CUISSE, JAMBE, av);
    var bas = plus([0, -1, 0], devant, p.coudes === undefined ? -.6 : p.coudes), ouvre = p.ouvre || .35;
    var bG = plier(eG, p.mainG, BRAS, AVANT, plus(bas, lateral, -ouvre)), bD = plier(eD, p.mainD, BRAS, AVANT, plus(bas, lateral, ouvre));
    var orteil = function (c, t) { t = t || 0; return plus(plus(c, av, .1 * Math.cos(t)), [0, -.035 - .07 * Math.sin(t), 0]); };
    var tete = plus(plus(cou, [0, .115, 0]), devant, .03 + .07 * Math.sin(p.penche)), mE = mix(eG, eD, .5), oG = orteil(jG.bout, p.talonG), oD = orteil(jD.bout, p.talonD), taille = mix(p.bassin, mE, .42);
    var jambe = function (h, k, c, o) { return [[h, k, .052, .033], [mix(h, k, .12), mix(h, k, .55), .056, .043], [k, c, .032, .018], [mix(k, c, .12), mix(k, c, .5), .035, .03], [c, o, .021, .012]]; };
    var bras = function (e, k, m) { return [[e, k, .031, .021], [k, m, .022, .014], [mix(k, m, .1), mix(k, m, .45), .024, .02], [m, mix(m, k, -.24), .017, .013]]; };
    return {
      tete: tete,
      chair: jambe(hG, jG.milieu, jG.bout, oG).concat(jambe(hD, jD.milieu, jD.bout, oD), [[hG, hD, .05, .05], [hG, mix(eG, mE, .42), .046, .044], [hD, mix(eD, mE, .42), .046, .044], [mix(taille, eG, .55), eG, .05, .03], [mix(taille, eD, .55), eD, .05, .03], [p.bassin, taille, .066, .06], [taille, plus(mE, [0, -.035, 0]), .06, .066],
        [eG, eD, .03, .03], [plus(mE, [0, .005, 0]), plus(mE, [0, .03, 0]), .05, .026], [mE, tete, .028, .026]], bras(eG, bG.milieu, bG.bout), bras(eD, bD.milieu, bD.bout)),
      os: [[hG, jG.milieu, .042], [jG.milieu, jG.bout, .028], [jG.bout, oG, .014], [hD, jD.milieu, .042], [jD.milieu, jD.bout, .028], [jD.bout, oD, .014], [p.bassin, mE, .062], [hG, eG, .03], [hD, eD, .03], [hG, hD, .034], [eG, eD, .034], [mE, tete, .02],
        [eG, bG.milieu, .024], [bG.milieu, bG.bout, .018], [eD, bD.milieu, .024], [bD.milieu, bD.bout, .018]],
      marques: [hG, hD, eG, eD, jG.milieu, jD.milieu, jG.bout, jD.bout, bG.milieu, bD.milieu, bG.bout, bD.bout], trace: [bD.bout, jD.bout]
    };
  }
  // Le saut : mains sur les hanches, comme dans le protocole. La hauteur du bassin suit la mécanique ci-dessus.
  function saut(t) {
    var e = etat(t), y = .528 + e.z / TAILLE, creux = borne(-e.z / .33, 0, 1), l = lisse(creux), air = e.phase === 4;
    var cheville = air ? y - .486 : Math.max(.04, y - .489), talon = air ? .75 + .25 * Math.sin(Math.PI * borne((e.z - HAUT) / .33, 0, 1)) : Math.asin(borne((cheville - .04) / .07, 0, 1));
    var bassin = [-.135 * l + .012, y, 0], pied = function (z) { return [.35 * (cheville - (air ? y - .528 : 0) - .04) * (air ? 0 : 1), cheville, z]; }, penche = .03 + .82 * l;
    var main = function (z) { return [bassin[0] + .015 + .05 * Math.sin(penche), y + .045, z]; };
    return monter({ bassin: bassin, tourBassin: 0, tourEpaules: 0, penche: penche, mainG: main(-.082), mainD: main(.082), piedG: pied(-.062), piedD: pied(.062), talonG: talon, talonD: talon, coudes: -.5, ouvre: 1.7 });
  }
  function combat(t) {
    var u = (t % 3.4) / 3.4, coup = function (a, l) { var x = (u - a) / l; return x < 0 || x > 1 ? 0 : x < .38 ? lisse(x / .38) : 1 - lisse((x - .38) / .62); }, jab = coup(.24, .16), cross = coup(.38, .22);
    var s = .012 * Math.sin(t * 6.2), pas = .03 * jab + .05 * cross, bassin = [pas - .02, .475 + s - .018 * cross, 0], tete = bassin[1] + .33;
    return monter({ bassin: bassin, tourBassin: .45 - .75 * cross, tourEpaules: .55 - .2 * jab - 1.15 * cross, penche: .13 + .08 * cross, mainG: mix([.2 + pas, tete + .02 + s, -.05], [.45 + pas, tete - .02, -.02], jab), mainD: mix([.13 + pas, tete + s, .07], [.47 + pas, tete - .02, 0], cross),
      piedG: [.17, .04, -.1], piedD: [-.17, .045 + .035 * cross, .1], talonD: .15 + .7 * cross, coudes: -.15 });
  }
  var SWING = [[0, .02, .02, 0, 0], [.12, .02, .02, 0, 0], [.42, -2.35, -4.3, -1.5, -.75], [.47, -2.4, -4.4, -1.45, -.45], [.545, -.1, -.35, .05, .45], [.565, .12, .2, .2, .6], [.66, 2.35, 4.3, 1.5, 1.2], [.82, 2.45, 4.4, 1.55, 1.25], [1, .02, .02, 0, 0]];
  function golf(t) {
    var u = (t % 5.2) / 5.2, i = 1; while (SWING[i][0] < u) i++; var a = SWING[i - 1], b = SWING[i], k = lisse((u - a[0]) / (b[0] - a[0])), v = function (n) { return a[n] + (b[n] - a[n]) * k; }, mains = v(1), club = v(2);
    var fin = Math.max(0, mains) / 2.45, bassin = [.045 * fin - .03 * Math.max(0, -mains / 2.4), .47, 0], centre = [bassin[0] - .02, .73, .1], main = [centre[0] + .29 * Math.sin(mains), centre[1] - .29 * Math.cos(mains), centre[2] + .1 * Math.cos(mains)];
    var c = monter({ bassin: bassin, tourBassin: v(4) * .55, tourEpaules: v(3) * .6, penche: .3 - .16 * fin, mainG: plus(main, [.012, .01, 0]), mainD: plus(main, [-.012, -.012, 0]), piedG: [.14, .04, 0], piedD: [-.14, .04 + .03 * fin, 0], talonD: .9 * fin, coudes: .4 }, [0, 0, 1]);
    var bout = [main[0] + .5 * Math.sin(club), main[1] - .5 * Math.cos(club), main[2] + .12 * Math.cos(club)];
    c.os.push([main, bout, .002]); c.chair.push([main, bout, .0045, .003], [bout, plus(bout, [.022, -.004, 0]), .007, .009]); c.trace = [bout, main]; c.marques.push(bout); return c;
  }
  var GESTES = { saut: { corps: saut, vue: .5, duree: DUREE, instant: DECOLLE + VOL / 2, large: .7 }, combat: { corps: combat, vue: .3, duree: 3.4, instant: 1.62, large: .98 }, golf: { corps: golf, vue: 0, duree: 5.2, instant: 3.75, large: 1.5 } };

  /* Nuage de points fixe autour des os : le même à chaque image, seul le corps bouge. */
  function semer(c, n) {
    var g = 7, h = function () { g = (g * 16807) % 2147483647; return g / 2147483647; }, poids = c.os.map(function (o) { return norme(moins(o[1], o[0])) * (.35 + o[2] * 16); }), total = poids.reduce(function (s, x) { return s + x; }, 0), r = [];
    c.os.forEach(function (o, i) { for (var q = Math.round(poids[i] / total * n); q > 0; q--) { var a = h() * 6.283, b = h() * 6.283, k = o[2] * Math.sqrt(h()); r.push({ os: i, t: h(), dx: Math.cos(a) * k, dy: Math.sin(a) * k * .6, dz: Math.sin(b) * k, r: .5 + h() * h() * 1.1, a: .28 + h() * .72 }); } });
    return r;
  }
  function Corps(nom, points) {
    var o = GESTES[nom], c = Math.cos(o.vue), s = Math.sin(o.vue), grains = semer(o.corps(o.instant), points), tetes = semer({ os: [[[0, -.03, 0], [0, .045, 0], .048]] }, Math.round(points / 10));
    // Dessine le corps à l'instant t. miroir : le reflet dans l'eau, aplati et ondulé.
    this.dessiner = function (x, t, cx, sol, ech, opt) {
      var y = o.corps(t), force = opt.force, part = opt.part || 1, miroir = opt.miroir, r = Math.max(.5, ech / 400), onde = opt.temps || 0;
      var ecran = function (p) { var px = p[0] * c + p[2] * s, pz = -p[0] * s + p[2] * c, k = 1 + pz * .16, u = cx + px * ech * k, h = p[1] * ech * (1 + pz * .05); return miroir ? [u + Math.sin(h * .16 - onde * 2.6) * (1 + h * .018), sol + h * .55, pz] : [u, sol - h, pz]; };
      if (opt.ombre) {
        x.globalCompositeOperation = 'source-over'; x.globalAlpha = opt.ombre; x.fillStyle = 'rgb(' + (opt.teinte || NUIT) + ')';
        y.chair.forEach(function (m) { var a = ecran(m[0]), b = ecran(m[1]), w = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; x.beginPath(); x.arc(a[0], a[1], Math.max(.6, m[2] * ech), w, w + Math.PI); x.arc(b[0], b[1], Math.max(.5, m[3] * ech), w + Math.PI, w + 2 * Math.PI); x.closePath(); x.fill(); });
        var q = ecran(y.tete); x.beginPath(); x.ellipse(q[0], q[1], .048 * ech, .066 * ech, 0, 0, 7); x.fill();
      }
      x.globalCompositeOperation = 'lighter';
      var point = function (p, rr, a) { var e = ecran(p); x.globalAlpha = Math.min(1, a * force * (.75 + e[2] * .9) * (miroir ? Math.max(0, 1 - (e[1] - sol) / (ech * .5)) : 1)); if (x.globalAlpha < .01) return; x.beginPath(); x.arc(e[0], e[1], rr, 0, 7); x.fill(); };
      x.fillStyle = 'rgb(' + ECUME + ')';
      grains.forEach(function (g, i) { if (i % part) return; var b = y.os[g.os], p = mix(b[0], b[1], g.t); point([p[0] + g.dx, p[1] + g.dy, p[2] + g.dz], g.r * r, g.a); });
      tetes.forEach(function (g, i) { if (i % part) return; point([y.tete[0] + g.dx, y.tete[1] - .03 + .075 * g.t + g.dy, y.tete[2] + g.dz], g.r * r, g.a); });
      if (opt.trace && y.trace.length) {
        x.strokeStyle = 'rgb(' + FEU + ')'; x.lineCap = 'round'; x.lineWidth = Math.max(1, r * 1.1); var a = ecran(y.trace[0]);
        for (var k = 1; k <= 60; k++) { var b = ecran(o.corps(((t - k * .009) % o.duree + o.duree) % o.duree).trace[0]); x.globalAlpha = .8 * Math.pow(1 - k / 61, 1.5); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); a = b; }
      }
      if (opt.marques) { x.fillStyle = 'rgb(' + FEU + ')'; y.marques.forEach(function (p) { point(p, r * 2.1, .95); point(p, r * 6, .12); }); }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    };
  }

  /* ── Toile : taille, visibilité, 30 images par seconde ─────────────────────────────────── */
  function toile(cv, image, apresTaille) {
    var x = cv.getContext('2d'), w = 0, h = 0, la = false, boucle = 0, avant = 0; if (!x) return null;
    function taille() { var b = cv.getBoundingClientRect(), r = Math.min(2, window.devicePixelRatio || 1); w = b.width; h = b.height; cv.width = Math.round(w * r); cv.height = Math.round(h * r); x.setTransform(r, 0, 0, r, 0, 0); if (apresTaille) apresTaille(w, h); une(performance.now()); }
    function une(n) { if (!w || !h) return; x.clearRect(0, 0, w, h); image(x, w, h, n / 1000); }
    function tourner(n) { boucle = requestAnimationFrame(tourner); if (n - avant < 31) return; avant = n; une(n); }
    function decider() { cancelAnimationFrame(boucle); boucle = 0; if (la && !calme.matches && d.visibilityState === 'visible') boucle = requestAnimationFrame(tourner); else une(performance.now()); }
    if (window.ResizeObserver) new ResizeObserver(taille).observe(cv); else { addEventListener('resize', taille); taille(); }
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { la = e[e.length - 1].isIntersecting; decider(); }, { rootMargin: '80px' }).observe(cv); else la = true;
    d.addEventListener('visibilitychange', decider); if (calme.addEventListener) calme.addEventListener('change', decider);
    return { une: function () { une(performance.now()); } };
  }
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
    var section = cv.closest('section'), corps = new Corps('saut', 1500), debut = performance.now() / 1000 + .2;
    toile(cv, function (x, w, h, n) {
      var s = getComputedStyle(section), hy = parseFloat(s.getPropertyValue('--hy')) || h * .7, cx = parseFloat(s.getPropertyValue('--sx')) || w * .76, mobile = w < 901;
      var t = calme.matches ? DECOLLE + VOL * .5 : n - debut, place = parseFloat(cv.getAttribute(mobile ? 'data-place-m' : 'data-place')), ech = Math.min(hy - 96, place) / 1.3, e = etat(t), bw = mobile ? 30 : 46, vit = mobile ? 92 : 232;
      // Ondes de l'eau, au décollage et à la réception.
      x.strokeStyle = 'rgb(' + ECUME + ')'; x.lineWidth = 1.2;
      if (!calme.matches) [[DECOLLE, .55], [TOUCHE, 1]].forEach(function (c) { for (var k = 0; k < 3; k++) { var age = ((t - c[0] - k * .17) % DUREE + DUREE) % DUREE; if (age > 1.9 || t < c[0]) continue; var rx = 16 + age * ech * .52; x.globalAlpha = .42 * c[1] * Math.pow(1 - age / 1.9, 2) / (1 + k * .6); x.beginPath(); x.ellipse(cx, hy + 7, rx, rx * .1, 0, 0, 7); x.stroke(); } });
      // Le sillage : la force des dernières secondes, qui s'éloigne sur l'eau.
      var pts = [], pas = 1 / 90, long = calme.matches ? DECOLLE + VOL * .5 : Math.min(t, (cx + 20) / vit);
      for (var q = 0; q <= long; q += pas) { var px = cx - q * vit; pts.push([px, etat(t - q).F, Math.pow(borne(1 - q / ((cx + 20) / vit), 0, 1), .8) * (calme.matches ? .9 : 1)]); }
      courbe(x, pts, hy, bw, true); courbe(x, pts, hy, bw, false);
      corps.dessiner(x, t, cx, hy, ech, { force: .34, part: 3, miroir: true, temps: n });
      if (!calme.matches && e.phase > 1 && e.phase < 6) for (var g = 3; g >= 1; g--) corps.dessiner(x, t - g * .06, cx, hy, ech, { force: .2 * (1 - g / 4.4), part: 4 });
      corps.dessiner(x, t, cx, hy, ech, { force: .95, ombre: 1, marques: true });
    });
  });

  /* ── Lire un saut : chronophotographie, courbe et curseur ───────────────────────────────── */
  Array.prototype.forEach.call(d.querySelectorAll('[data-lecture]'), function (bloc) {
    var cv = bloc.querySelector('canvas'), I = JSON.parse(d.getElementById('k-saut').textContent), rg = bloc.querySelector('input[type=range]'), bt = bloc.querySelector('button'), corps = new Corps('saut', 1100);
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
    var c = toile(cv, function (x, w, h, n) {
      var dt = Math.min(.05, n - dernier); dernier = n;
      if (joue && vu) { if (pause > 0) { pause -= dt; if (pause <= 0) t = D0; } else { t += dt * .5; if (t >= D1) { t = D1; pause = 1.4; } } ecrire(); }
      var marge = w < 640 ? 26 : 70, X = function (s) { return marge + (s - D0) / LONG * (w - 2 * marge); }, sol = h * .6, bas = h * .87, ech = Math.min(sol / 1.34, w < 640 ? (w - 2 * marge) / 2.6 : (w - 2 * marge) / 4.3), bw = Math.min(56, h * .1);
      // Le sol des corps, puis l'horizon de la courbe : le poids.
      [sol, bas].forEach(function (y, i) { var l = x.createLinearGradient(0, 0, w, 0); l.addColorStop(0, 'rgba(' + ECUME + ',0)'); l.addColorStop(.12, 'rgba(' + ECUME + ',' + (i ? .5 : .28) + ')'); l.addColorStop(.88, 'rgba(' + ECUME + ',' + (i ? .5 : .28) + ')'); l.addColorStop(1, 'rgba(' + ECUME + ',0)'); x.fillStyle = l; x.fillRect(0, y, w, 1); });
      POSES.forEach(function (s, i) { if (w < 640 && i % 2) return; var pres = Math.exp(-Math.pow((s - t) / .09, 2)); corps.dessiner(x, s, X(s), sol, ech, { force: .62 * (1 - pres), part: 2, ombre: .5 * (1 - pres), teinte: '26,42,64' }); });
      var tout = [], fait = []; for (var s = D0; s <= D1; s += .008) { tout.push([X(s), etat(s).F, .3]); if (s <= t) fait.push([X(s), etat(s).F, 1]); }
      x.strokeStyle = 'rgb(' + ECUME + ')'; x.lineWidth = 1.2; x.globalAlpha = .34; x.setLineDash([3, 5]); x.beginPath(); tout.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], bas - (p[1] - 1) * bw); }); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
      courbe(x, fait, bas, bw, false);
      var e = etat(t), px = X(t), py = bas - (e.F - 1) * bw;
      var f = x.createLinearGradient(0, sol, 0, bas + bw); f.addColorStop(0, 'rgba(' + FEU + ',0)'); f.addColorStop(.2, 'rgba(' + FEU + ',.6)'); f.addColorStop(1, 'rgba(' + FEU + ',.6)'); x.fillStyle = f; x.fillRect(px - .5, sol + 4, 1, bas + bw - sol - 4);
      x.fillStyle = 'rgb(' + FEU + ')'; x.globalAlpha = .22; x.beginPath(); x.arc(px, py, 15, 0, 7); x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(px, py, 6, 0, 7); x.fill();
      corps.dessiner(x, t, px, sol, ech, { force: 1.15, ombre: 1, teinte: '38,58,86', marques: true });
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
    var nom = cv.getAttribute('data-geste'), o = GESTES[nom], corps = new Corps(nom, 1500), debut = performance.now() / 1000 - o.duree * .3;
    toile(cv, function (x, w, h, n) {
      var t = calme.matches ? o.instant : (n - debut) % o.duree, sol = h * .82, ech = Math.min(sol * .94 / (nom === 'golf' ? 1.2 : 1.02), w / o.large), cx = w / 2 - (nom === 'combat' ? .09 * ech : 0);
      if (!calme.matches) for (var k = 4; k >= 1; k--) corps.dessiner(x, (t - k * .075 + o.duree) % o.duree, cx, sol, ech, { force: .2 * (1 - k / 5.5), part: 4 });
      corps.dessiner(x, t, cx, sol, ech, { force: .3, part: 3, miroir: true, temps: n });
      corps.dessiner(x, t, cx, sol, ech, { force: .92, ombre: 1, marques: true, trace: true });
    });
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
    var montrer = function (ok) { form.hidden = true; suite.hidden = false; suite.className = 'k-suite ' + (ok ? 'is-ok' : 'is-non'); suite.querySelector('h3').textContent = ok ? J.okTitle : J.failTitle; suite.querySelector('p').textContent = ok ? J.okBody : J.failBody; suite.querySelector('div').hidden = ok; suite.focus({ preventScroll: true }); };
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); if (!valider()) return;
      var nature = J.types[type()], org = val('org') || J.alone, texte = nature + (val('message') ? '\n\n' + val('message') : ''), libelle = btn.textContent;
      suite.querySelector('a').href = 'mailto:' + J.mail + '?subject=' + encodeURIComponent(J.subject + ' : ' + nature) + '&body=' + encodeURIComponent([nature, val('first') + ' ' + val('last'), val('email'), org, '', val('message')].join('\n'));
      btn.disabled = true; btn.textContent = J.sending; form.setAttribute('aria-busy', 'true');
      var fini = function (ok) { btn.disabled = false; btn.textContent = libelle; form.removeAttribute('aria-busy'); montrer(ok); };
      var arret = window.AbortController ? new AbortController() : null, delai = setTimeout(function () { if (arret) arret.abort(); }, 12000), q = new URLSearchParams(location.search);
      fetch('/api/professional-contact', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: arret ? arret.signal : undefined, body: JSON.stringify({
        firstName: val('first'), lastName: val('last'), email: val('email'), organisation: org, organisationType: 'sport', interests: ['sport'], message: texte, locale: J.lang, consent: true, companyUrl: form.elements.companyUrl.value,
        source: location.origin + location.pathname, utmSource: q.get('utm_source'), utmMedium: q.get('utm_medium'), utmCampaign: q.get('utm_campaign') }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { return r.ok && b.ok === true; }); }).catch(function () { return false; }).then(function (ok) { clearTimeout(delai); fini(ok); });
    });
    suite.querySelector('button').addEventListener('click', function () { suite.hidden = true; form.hidden = false; btn.focus(); });
  }
  window.KOMO_SAUT = { etat: etat, duree: DUREE, decolle: DECOLLE, touche: TOUCHE };
})();
