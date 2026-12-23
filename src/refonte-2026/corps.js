/* KŌMØ (23/12/2026) : un corps en points de lumière, calculé et jamais filmé, partagé par l'accueil et par Performance.
   Même modèle que l'application (komo-one, src/composants/silhouettes.ts et gestes.ts). Aucune dépendance. */
(function () {
  'use strict';
  var d = document, calme = matchMedia('(prefers-reduced-motion: reduce)');
  var ECUME = '246,243,238', FEU = '255,140,84', NUIT = '7,17,30';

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
    var bas = p.versCoude || plus([0, -1, 0], devant, p.coudes === undefined ? -.6 : p.coudes), ouvre = p.ouvre || .35;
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
  /* ── Gestes du quotidien, ceux du bilan ──────────────────────────────────────────────────── */
  var PI = Math.PI, sin = Math.sin, cos = Math.cos, pic = function (f, c, l) { var v = Math.abs((((f - c) % 1) + 1.5) % 1 - .5); return Math.exp(-Math.pow(v / l, 2)); };
  // Monte de 0 à 1, tient, redescend.
  function va(t, T, m, tient, desc) { var u = (t % T) / T, a = (1 - m - tient - desc) / 2; return u < a ? 0 : u < a + m ? lisse((u - a) / m) : u < a + m + tient ? 1 : u < a + m + tient + desc ? 1 - lisse((u - a - m - tient) / desc) : 0; }
  function marche(t) {
    var phi = t / 1.24, pied = function (f, z) { var h = .38 * cos(2 * PI * f) + .07, g = .08 + .26 * pic(f, .13, .075) + 1.02 * pic(f, .72, .115); return [CUISSE * sin(h) + JAMBE * sin(h - g), -CUISSE * cos(h) - JAMBE * cos(h - g), z]; };
    var a = pied(phi, -.055), b = pied(phi + .5, .055), haut = -Math.min(a[1], b[1]) + .04, bassin = [0, haut, 0], s = cos(2 * PI * phi);
    var main = function (k, z) { return [.035 + .15 * k, haut - .03 + .035 * Math.abs(k) + .045 * Math.max(0, k), z]; };
    return monter({ bassin: bassin, tourBassin: .1 * s, tourEpaules: -.13 * s, penche: .05, mainG: main(-s, -.15), mainD: main(s, .15), piedG: plus(bassin, a), piedD: plus(bassin, b), talonG: .75 * pic(phi, .58, .09), talonD: .75 * pic(phi + .5, .58, .09) });
  }
  // Se lever d'une chaise, bras croisés.
  function chaise(t) {
    var f = va(t, 3.2, .34, .12, .36), b = [.235 * lisse(Math.min(1, f * 1.05)), .285 + .242 * f, 0], p = .03 + .62 * Math.pow(Math.max(0, sin(PI * Math.min(1, f))), 1.2) * (1 - .35 * f);
    var c = [b[0] + .215 * sin(p), b[1] + .215 * cos(p), 0];
    return monter({ bassin: b, tourBassin: 0, tourEpaules: 0, penche: p, mainG: plus(c, [.085, .01, .05]), mainD: plus(c, [.1, -.02, -.05]), piedG: [.25, .04, -.075], piedD: [.25, .04, .075] });
  }
  // Tenir sur un pied, mains sur les hanches.
  function unipodal(t) {
    var f = va(t, 9, .1, .7, .1), b = [.005 * sin(t * 1.9), .526, -.018 * f + .006 * sin(t * 1.3)];
    return monter({ bassin: b, tourBassin: 0, tourEpaules: 0, penche: .02, mainG: plus(b, [.035, .035, -.095]), mainD: plus(b, [.035, .035, .095]), versCoude: [-.75, 0, 0], piedG: [0, .04, -.075 + .02 * f], piedD: [-.09 * f, .04 + .13 * f, .075], talonD: .5 * f });
  }
  // Debout, immobile : pour la tension et pour la peau.
  function debout(t) { var s = .006 * sin(t * 1.5); return monter({ bassin: [0, .529 + s * .3, 0], tourBassin: 0, tourEpaules: 0, penche: .02, mainG: [.045, .5 + s, -.2], mainD: [.045, .5 + s, .2], piedG: [0, .04, -.085], piedD: [0, .04, .085], coudes: -.4 }); }
  var CHAISE = (function () { var z = .13, r = [[[-.13, .215, -z], [.11, .215, -z], .013], [[-.13, .215, z], [.11, .215, z], .013], [[-.01, .215, -z], [-.01, .215, z], .013], [[-.143, .48, -z], [-.143, .48, z], .016]]; [-z, z].forEach(function (s) { r.push([[-.13, 0, s], [-.145, .56, s], .011], [[.11, 0, s], [.11, .215, s], .011]); }); return r; })();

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
  // corps : le geste à l'instant t. vue : angle du regard. instant : l'image montrée quand les animations sont coupées. large, haut, dx : cadrage.
  var GESTES = {
    marche: { corps: marche, vue: .42, duree: 1.24, instant: .02, large: .62 }, chaise: { corps: chaise, vue: .4, duree: 3.2, instant: 1.02, large: .72, dx: -.08, objets: CHAISE }, unipodal: { corps: unipodal, vue: .6, duree: 9, instant: 4, large: .6 },
    coeur: { corps: debout, vue: 1.28, duree: 8.378, instant: 1, large: .62 }, peau: { corps: debout, vue: 1.75, duree: 8.378, instant: 1, large: .62 },
    combat: { corps: combat, vue: .3, duree: 3.4, instant: 1.62, large: .98 }, golf: { corps: golf, vue: 0, duree: 5.2, instant: 3.75, large: 1.5 }
  };
  // Passe d'un corps à un autre : mêmes os, mêmes volumes, donc les points glissent d'un geste au suivant.
  function fondre(a, b, k) {
    var seg = function (x, y) { return x.map(function (m, i) { var n = y[i] || m; return [mix(m[0], n[0], k), mix(m[1], n[1], k)].concat(m.slice(2)); }); };
    return { tete: mix(a.tete, b.tete, k), chair: seg(a.chair, b.chair), os: seg(a.os, b.os), marques: a.marques.map(function (m, i) { return mix(m, b.marques[i], k); }), trace: [] };
  }

  /* Nuage de points fixe autour des os : le même à chaque image, seul le corps bouge. */
  function semer(c, n) {
    var g = 7, h = function () { g = (g * 16807) % 2147483647; return g / 2147483647; }, poids = c.os.map(function (o) { return norme(moins(o[1], o[0])) * (.35 + o[2] * 16); }), total = poids.reduce(function (s, x) { return s + x; }, 0), r = [];
    c.os.forEach(function (o, i) { for (var q = Math.round(poids[i] / total * n); q > 0; q--) { var a = h() * 6.283, b = h() * 6.283, k = o[2] * Math.sqrt(h()); r.push({ os: i, t: h(), dx: Math.cos(a) * k, dy: Math.sin(a) * k * .6, dz: Math.sin(b) * k, r: .5 + h() * h() * 1.1, a: .28 + h() * .72 }); } });
    return r;
  }
  function Corps(nom, points) {
    var o = GESTES[nom], grains = semer(o.corps(o.instant), points), tetes = semer({ os: [[[0, -.03, 0], [0, .045, 0], .048]] }, Math.round(points / 10));
    // Dessine le corps à l'instant t (ou un corps déjà calculé, opt.pose). miroir : le reflet dans l'eau, aplati et ondulé.
    this.dessiner = function (x, t, cx, sol, ech, opt) {
      var y = opt.pose || o.corps(t), vue = opt.vue === undefined ? o.vue : opt.vue, c = Math.cos(vue), s = Math.sin(vue), force = opt.force, part = opt.part || 1, miroir = opt.miroir, r = Math.max(.5, ech / 400), onde = opt.temps || 0;
      var ecran = function (p) { var px = p[0] * c + p[2] * s, pz = -p[0] * s + p[2] * c, k = 1 + pz * .16, u = cx + px * ech * k, h = p[1] * ech * (1 + pz * .05); return miroir ? [u + Math.sin(h * .16 - onde * 2.6) * (1 + h * .018), sol + h * .55, pz] : [u, sol - h, pz]; };
      var trait = function (m, al) { x.globalAlpha = al; var a = ecran(m[0]), b = ecran(m[1]), w = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; x.beginPath(); x.arc(a[0], a[1], Math.max(.6, m[2] * ech), w, w + Math.PI); x.arc(b[0], b[1], Math.max(.5, m[3] * ech), w + Math.PI, w + 2 * Math.PI); x.closePath(); x.fill(); };
      if (opt.ombre) {
        x.globalCompositeOperation = 'source-over'; x.globalAlpha = opt.ombre; x.fillStyle = 'rgb(' + (opt.teinte || NUIT) + ')';
        (opt.objets || []).forEach(function (m) { trait([m[0], m[1], m[2], m[2]], opt.ombre * (opt.objetsA === undefined ? 1 : opt.objetsA)); });
        y.chair.forEach(function (m) { trait(m, opt.ombre); });
        x.globalAlpha = opt.ombre;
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
      this.ecran = ecran;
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
  window.KOMO = { monter: monter, mix: mix, lisse: lisse, borne: borne, toile: toile, Corps: Corps, GESTES: GESTES, fondre: fondre, calme: calme, ECUME: ECUME, FEU: FEU, NUIT: NUIT };
})();
