/* KŌMØ — le banc de mesure (29/12/2026). Un personnage fait le test, sa mesure se trace en dessous.
   Trois origines, toujours vraies pour l'image montrée : la force d'un saut est calculée avec les lois du mouvement, un angle est
   lu sur le squelette du personnage, une force tenue suit son geste. Ce sont des exemples calculés, jamais les mesures d'une personne.
   Dépend de corps.js et de performance.js (window.KOMO_SAUT). */
(function () {
  'use strict';
  var d = document, K = window.KOMO, S = window.KOMO_SAUT; if (!K || !S) return;
  var calme = K.calme, borne = K.borne, G = 9.81, POIDS = 78, FEU = '255,140,84', ECUME = '246,243,238', DEG = 180 / Math.PI;
  var adouci = function (x) { x = borne(x, 0, 1); return x * x * x * (10 - 15 * x + 6 * x * x); };
  // L'enveloppe d'un effort tenu, la même que celle du personnage : monte, tient, relâche.
  function effort(t, T, a, b, c) { var u = ((t % T) + T) % T / T, o = (1 - a - b - c) / 2; return u < o + a + b ? adouci((u - o) / a) : 1 - adouci((u - o - a - b) / c); }
  function tenu(T, a, b, c, pic) { return function (t) { var e = effort(t, T, a, b, c), u = ((t % T) + T) % T / T, o = (1 - a - b - c) / 2, f = borne((u - o - a) / b, 0, 1); return pic * e * (1 - .07 * f + .008 * Math.sin(t * 31) * e); }; }
  var sq = function (g, t) { return K.corps(g, t).sq; }, lacet = function (a, b) { return Math.atan2(a[0] - b[0], b[2] - a[2]) * DEG; };
  var deplie = function (x, r) { while (x - r > 180) x -= 360; while (x - r < -180) x += 360; return x - r; };
  var angle3 = function (a, b, c) { var u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - b[0], c[1] - b[1], c[2] - b[2]], n = Math.hypot.apply(0, u) * Math.hypot.apply(0, v); return Math.acos(borne((u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / n, -1, 1)) * DEG; };

  /* ── Les bancs ───────────────────────────────────────────────────────────────────────────
     genre : force, angle ou appui. ref : la ligne d'horizon de la courbe. m : mesures { cle, v, dec, u, t (instant) ou z (zone) }. */
  var chaiseY = function (t) { return (sq('chaise', t).bassin[1] - .285) / .242; };
  var B = {
    saut: { geste: 'saut', genre: 'force', plaques: 2, duree: S.duree, min: 0, max: 3.4, ref: 1, u: 'poids', dec: 1, f: function (t) { return [S.etat(t).F]; } },
    chaise: { geste: 'chaise', genre: 'force', plaques: 1, min: 0, max: 1.6, ref: 1, u: 'poids', dec: 2, f: function (t) {
      // Assise, les pieds portent un quart du poids ; debout, tout le poids, plus ou moins l'accélération du corps.
      var e = .06, a = (chaiseY(t + e) - 2 * chaiseY(t) + chaiseY(t - e)) / (e * e) * .242 * 1.75 * .7 / G, y = chaiseY(t); return [Math.max(0, .24 + .76 * adouci(y / .34) + a * adouci(y / .2 + .15))]; } },
    rebonds: { geste: 'rebonds', genre: 'force', plaques: 2, tours: 4, min: 0, max: 5.4, ref: 1, u: 'poids', dec: 1, f: function (t) { var u = ((t % .66) + .66) % .66 / .66; return [u < .68 ? 0 : 1 / .32 * Math.PI / 2 * Math.sin((u - .68) / .32 * Math.PI)]; } },
    traction: { geste: 'traction', genre: 'force', plaques: 2, point: function () { return [.075, .415, 0]; }, min: 0, max: 3.4, ref: 1, u: 'poids', dec: 1, f: function (t) { return [1 + tenu(5.4, .1, .45, .15, 1.72)(t)]; } },
    pompe: { geste: 'pompe', genre: 'force', plaques: 2, mains: true, min: 0, max: 1.8, ref: .66, u: 'poids', dec: 2, f: function (t) {
      var n = ((t % 3.2) + 3.2) % 3.2 / 3.2, b = function (c, l, h) { return h * Math.exp(-Math.pow((n - c) / l, 2)); }; return [n > .62 && n < .745 ? 0 : Math.max(0, .66 - b(.09, .05, .2) + b(.36, .07, .22) + b(.565, .04, .86) + (n >= .745 ? b(.77, .022, .75) : 0))]; } },
    main: { geste: 'main', genre: 'force', point: function () { return [.215, .4, .115]; }, min: 0, max: 47, ref: 0, u: 'kg', dec: 0, f: function (t) { return [tenu(5, .12, .4, .15, 38)(t), tenu(5, .12, .4, .15, 34.6)(t)]; } },
    jambe: { geste: 'jambe', genre: 'force', point: function (q) { return q.d.cheville; }, min: 0, max: 620, ref: 0, u: 'N', dec: 0, f: function (t) { return [tenu(5, .12, .42, .15, 512)(t), tenu(5, .12, .42, .15, 447)(t)]; } },
    serrer: { geste: 'serrer', genre: 'force', point: function () { return [.19, .262, 0]; }, min: 0, max: 400, ref: 0, u: 'N', dec: 0, f: function (t) { return [tenu(5, .12, .42, .15, 318)(t), tenu(5, .12, .42, .15, 262)(t)]; } },
    hanche_force: { geste: 'hanche_rotation', genre: 'force', point: function (q) { return q.d.genou; }, min: 0, max: 360, ref: 0, u: 'N', dec: 0, f: function (t) { return [tenu(4.4, .3, .2, .3, 286)(t), tenu(4.4, .3, .2, .3, 254)(t)]; } },
    epaule_force: { geste: 'coude', genre: 'force', point: function (q) { return q.d.main; }, min: 0, max: 200, ref: 0, u: 'N', dec: 0, f: function (t) { return [tenu(4.8, .2, .3, .2, 148)(t), tenu(4.8, .2, .3, .2, 136)(t)]; } },
    cou: { geste: 'cou', genre: 'force', point: function (q) { return [q.tete[0] + .07, q.tete[1], 0]; }, min: 0, max: 240, ref: 0, u: 'N', dec: 0, f: function (t) { return [tenu(5.4, .22, .32, .22, 176)(t)]; } },
    hanche_rot: { geste: 'hanche_rotation', genre: 'angle', os: [['bassin', 'd.hanche'], ['d.hanche', 'd.genou'], ['d.genou', 'd.cheville']], min: 0, max: 60, ref: 0, u: '°', dec: 0, f: function (t) { var a = function (s) { var q = sq('hanche_rotation', s).d; return Math.atan2(Math.abs(q.cheville[0] - q.genou[0]), q.genou[1] - q.cheville[1]) * DEG; }; return [Math.abs(a(t) - a(0))]; } },
    buste: { geste: 'buste', genre: 'angle', os: [['g.epaule', 'd.epaule'], ['g.hanche', 'd.hanche'], ['bassin', 'epaules']], min: -62, max: 62, ref: 0, u: '°', dec: 0, signe: true, f: function (t) { var q = sq('buste', t); return [lacet(q.g.epaule, q.d.epaule)]; } },
    epaule_mob: { geste: 'bras_leve', genre: 'angle', os: [['epaules', 'd.epaule'], ['d.epaule', 'd.coude'], ['d.coude', 'd.main'], ['epaules', 'bassin']], min: 0, max: 200, ref: 0, u: '°', dec: 0, f: function (t) { var q = sq('bras_leve', t), e = q.d.epaule; return [angle3([e[0] + q.bassin[0] - q.epaules[0], e[1] + q.bassin[1] - q.epaules[1], e[2] + q.bassin[2] - q.epaules[2]], e, q.d.main)]; } },
    swing: { geste: 'golf', genre: 'angle', os: [['g.epaule', 'd.epaule'], ['g.hanche', 'd.hanche'], ['bassin', 'epaules']], min: -78, max: 78, ref: 0, u: '°', dec: 0, signe: true, ecart: true, f: function (t) { var a = sq('golf', 0), q = sq('golf', t); return [deplie(lacet(q.g.epaule, q.d.epaule), lacet(a.g.epaule, a.d.epaule)), deplie(lacet(q.g.hanche, q.d.hanche), lacet(a.g.hanche, a.d.hanche))]; } },
    marche: { geste: 'marche', genre: 'angle', tours: 3, os: [['g.hanche', 'g.genou'], ['g.genou', 'g.cheville'], ['d.hanche', 'd.genou'], ['d.genou', 'd.cheville'], ['bassin', 'epaules']], min: 0, max: 80, ref: 0, u: '°', dec: 0, f: function (t) { var q = sq('marche', t); return ['d', 'g'].map(function (k) { return 180 - angle3(q[k].hanche, q[k].genou, q[k].cheville); }); } },
    appui: { geste: 'unipodal', genre: 'appui', plaques: 1, duree: 9, min: 0, max: 1, ref: 0, u: 's', dec: 1 }
  };
  // L'appui oscille : somme de balancements lents et rapides, en millimètres, autour du milieu du pied.
  var balance = function (t) { return [5.2 * Math.sin(t * 1.9 + .4) + 3.1 * Math.sin(t * 3.7 + 1.9) + 1.5 * Math.sin(t * 8.3) + .7 * Math.sin(t * 17), 7.4 * Math.sin(t * 1.3) + 3.4 * Math.sin(t * 2.9 + .8) + 1.8 * Math.sin(t * 7.1 + 2) + .8 * Math.sin(t * 15)]; };
  var TENUE = [1.3, 7.9];

  /* ── Courbe entière et mesures : calculées une fois ──────────────────────────────────────── */
  function preparer(id) {
    var b = B[id]; if (!b) b = B[id] = { geste: id.slice(1), genre: 'geste', min: 0, max: 1, ref: 0, u: '', dec: 0, m: [], f: function () { return [0]; } }; // « ~marche » : le geste seul, sans courbe.
    if (b.pts) return b; var cam = K.camera(b.geste), N = 480; b.cam = cam; b.un = b.duree || cam.duree; b.T = b.un * (b.tours || 1); b.pts = []; if (b.genre === 'geste') return b;
    if (b.genre === 'appui') { for (var k = 0; k <= N; k++) b.pts.push(balance(k / N * b.T)); }
    else for (var i = 0; i <= N; i++) b.pts.push(b.f(i / N * b.T));
    var at = function (i) { return i / N * b.T; }, pic = function (s, sens) { var m = 0; b.pts.forEach(function (p, i) { if ((sens < 0 ? -1 : 1) * p[s] > (sens < 0 ? -1 : 1) * b.pts[m][s]) m = i; }); return { t: at(m), v: b.pts[m][s] }; };
    var debut = function (s, v) { for (var i = 0; i <= N; i++) if (b.pts[i][s] > v) return at(i); return 0; }, m = b.m = [];
    if (id === 'saut') {
      var J = 0, P = 0, tp = 0, bas = 0, dt = .002; for (var t = 0; t < S.decolle; t += dt) { var e = S.etat(t); if (e.v < S.etat(bas).v) bas = t; } var zero = S.decolle - .27;
      for (t = zero; t < S.decolle; t += dt) { e = S.etat(t); J += (e.F - 1) * G * dt; if (e.F * G * e.v > P) { P = e.F * G * e.v; tp = t; } }
      m.push({ cle: 'hauteur', v: J * J / (2 * G) * 100, dec: 0, u: 'cm', t: S.decolle + (S.touche - S.decolle) / 2 }, { cle: 'impulsion', v: J * POIDS, dec: 0, u: 'N·s', z: [zero, S.decolle] }, { cle: 'puissance', v: P, dec: 0, u: 'W/kg', t: tp }, { cle: 'reception', v: (function () { var x = 0; for (var t = S.touche; t < S.touche + .4; t += dt) x = Math.max(x, S.etat(t).F); return x; })(), dec: 1, u: 'poids', z: [S.touche, S.touche + .3] });
    } else if (id === 'chaise') { var p = pic(0); m.push({ cle: 'cinq', v: b.un * 5, dec: 1, u: 's', z: [0, b.T] }, { cle: 'pic', v: p.v, dec: 2, u: 'poids', t: p.t }, { cle: 'lever', v: b.un * .36, dec: 2, u: 's', z: [b.un * .09, b.un * .45] }); }
    else if (id === 'rebonds') { var vol = .66 * .68, co = .66 * .32, h = G * vol * vol / 8; m.push({ cle: 'rsi', v: h / co, dec: 2, u: 'm/s', z: [0, .66] }, { cle: 'contact', v: co * 1000, dec: 0, u: 'ms', z: [vol, .66] }, { cle: 'hauteur', v: h * 100, dec: 0, u: 'cm', t: vol / 2 }); }
    else if (id === 'traction') { var q = pic(0), d0 = debut(0, 1.03); m.push({ cle: 'pic', v: q.v * POIDS * G, dec: 0, u: 'N', t: q.t }, { cle: 'relative', v: q.v * G, dec: 1, u: 'N/kg', t: q.t }, { cle: 'vite', v: (b.f(d0 + .2)[0] - 1) * POIDS * G / .2, dec: 0, u: 'N/s', z: [d0, d0 + .2] }); }
    else if (id === 'pompe') { var a = pic(0); m.push({ cle: 'pic', v: a.v * POIDS * G, dec: 0, u: 'N', t: a.t }, { cle: 'vol', v: .125 * 3.2 * 1000, dec: 0, u: 'ms', z: [.62 * 3.2, .745 * 3.2] }); }
    else if (id === 'swing') { var ep = pic(0), ba = pic(1), ha = b.f(ep.t); m.push({ cle: 'epaules', v: ep.v, dec: 0, u: '°', t: ep.t }, { cle: 'bassin', v: ba.v, dec: 0, u: '°', t: ba.t }, { cle: 'ecart', v: Math.abs(ha[0] - ha[1]), dec: 0, u: '°', t: ep.t }); }
    else if (id === 'buste') { var g = pic(0), r = pic(0, -1); m.push({ cle: 'gauche', v: g.v, dec: 0, u: '°', t: g.t }, { cle: 'droite', v: -r.v, dec: 0, u: '°', t: r.t }); }
    else if (id === 'marche') { var gn = pic(0); m.push({ cle: 'genou', v: gn.v, dec: 0, u: '°', t: gn.t }, { cle: 'cadence', v: 120 / b.un, dec: 0, u: 'pas/min', z: [0, b.un] }); }
    else if (id === 'appui') {
      var mx = 0, my = 0, n = 0, L = 0, pr = null; b.pts.forEach(function (x, i) { var t = at(i); if (t < TENUE[0] || t > TENUE[1]) return; mx += x[0]; my += x[1]; n++; if (pr) L += Math.hypot(x[0] - pr[0], x[1] - pr[1]); pr = x; }); mx /= n; my /= n; var xx = 0, yy = 0, xy = 0; b.pts.forEach(function (x, i) { var t = at(i); if (t < TENUE[0] || t > TENUE[1]) return; xx += Math.pow(x[0] - mx, 2) / n; yy += Math.pow(x[1] - my, 2) / n; xy += (x[0] - mx) * (x[1] - my) / n; });
      var tr = (xx + yy) / 2, de = Math.sqrt(Math.pow((xx - yy) / 2, 2) + xy * xy), l1 = tr + de, l2 = Math.max(.01, tr - de); b.ell = { x: mx, y: my, a: Math.sqrt(l1 * 5.991), b: Math.sqrt(l2 * 5.991), r: .5 * Math.atan2(2 * xy, xx - yy) };
      m.push({ cle: 'surface', v: Math.PI * b.ell.a * b.ell.b / 100, dec: 1, u: 'cm²', z: TENUE }, { cle: 'vitesse', v: L / (TENUE[1] - TENUE[0]), dec: 0, u: 'mm/s', z: TENUE }, { cle: 'tenue', v: TENUE[1] - TENUE[0], dec: 1, u: 's', z: TENUE });
    } else { var c1 = pic(0); m.push({ cle: b.genre === 'angle' ? 'amplitude' : 'pic', v: c1.v, dec: 0, u: b.u, t: c1.t }); if (b.genre === 'force') { var s0 = debut(0, b.max * .02); m.push({ cle: 'vite', v: b.f(s0 + .2)[0], dec: 0, u: b.u, t: s0 + .2 }); if (b.pts[0].length > 1) { var c2 = pic(1); m.push({ cle: 'ecart', v: (1 - c2.v / c1.v) * 100, dec: 0, u: '%', t: c1.t }); } } }
    return b;
  }

  /* ── Dessin ──────────────────────────────────────────────────────────────────────────────── */
  var lireOs = function (q, cle) { var c = cle.split('.'); return c.length > 1 ? q[c[0]][c[1]] : q[cle]; };
  function plaque(x, P, X0, X1, Z0, Z1, charge) {
    var c = [[X0, 0, Z0], [X1, 0, Z0], [X1, 0, Z1], [X0, 0, Z1]].map(P), e = P([X0, -.022, Z1])[1] - P([X0, 0, Z1])[1];
    x.beginPath(); c.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.closePath(); x.fillStyle = 'rgba(16,32,46,.92)'; x.fill(); x.strokeStyle = 'rgba(' + FEU + ',' + (.35 + .6 * borne(charge, 0, 1)) + ')'; x.lineWidth = 1.6; x.stroke();
    var bas = c.slice().sort(function (a, b) { return b[1] - a[1]; }).slice(0, 2).sort(function (a, b) { return a[0] - b[0]; }); x.fillStyle = 'rgba(8,18,28,.95)'; x.beginPath(); x.moveTo(bas[0][0], bas[0][1]); x.lineTo(bas[1][0], bas[1][1]); x.lineTo(bas[1][0], bas[1][1] + e); x.lineTo(bas[0][0], bas[0][1] + e); x.closePath(); x.fill();
  }
  function corps(x, b, t, vue) {
    var q = b.geste === 'saut' ? S.corps(t) : K.corps(b.geste, t), persp = K.perspective(b.geste), v = b.geste === 'saut' ? S.vue : b.cam.vue, P = K.projeter(vue.cx, vue.sol, vue.ech, v, persp), f = b.genre === 'force' ? borne(b.f(t)[0] / b.max, 0, 1) : .3;
    if (b.plaques) { if (b.mains) plaque(x, P, .16, .44, -.26, .26, f); else if (b.geste === 'chaise') plaque(x, P, .16, .4, -.17, .17, f); else { plaque(x, P, -.12, .2, -.15, -.006, f); plaque(x, P, -.12, .2, .006, .15, f); } }
    if (b.geste === 'saut') K.peindre(x, q, { cx: vue.cx, sol: vue.sol, ech: vue.ech, vue: v }, { qui: 'rayan', regard: 1, lumiere: K.lumiereDe('contre'), reflet: 0 });
    else K.jouer(x, b.geste, t, { cx: vue.cx, sol: vue.sol, ech: vue.ech }, { reflet: 0, temps: calme.matches ? 0 : vue.n, soleil: [.1, .3, -.8], vif: b.geste === 'golf' });
    if (b.os) { // Ce que voit la caméra 3D : les articulations et les segments suivis.
      x.lineCap = 'round'; b.os.forEach(function (o, i) { var a = P(lireOs(q.sq, o[0])), c = P(lireOs(q.sq, o[1])); x.strokeStyle = 'rgba(8,18,28,.5)'; x.lineWidth = 6; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(c[0], c[1]); x.stroke(); x.strokeStyle = 'rgb(' + (b.ecart && i === 1 ? ECUME : FEU) + ')'; x.lineWidth = 2.6; x.stroke(); });
      b.os.forEach(function (o) { o.forEach(function (k) { var a = P(lireOs(q.sq, k)); x.fillStyle = 'rgb(' + ECUME + ')'; x.beginPath(); x.arc(a[0], a[1], 4.2, 0, 7); x.fill(); x.strokeStyle = 'rgba(8,18,28,.7)'; x.lineWidth = 1.2; x.stroke(); }); });
    }
    if (b.point && f > .02) { var o = P(b.point(q.sq)); for (var i = 0; i < 3; i++) { var a = calme.matches ? .3 + i * .22 : (vue.n * .9 + i / 3) % 1; x.strokeStyle = 'rgba(' + FEU + ',' + (1 - a) * .75 * f + ')'; x.lineWidth = 2; x.beginPath(); x.arc(o[0], o[1], 7 + a * vue.ech * .1 * (.6 + f), 0, 7); x.stroke(); } x.fillStyle = 'rgba(' + FEU + ',' + (.35 + .65 * f) + ')'; x.beginPath(); x.arc(o[0], o[1], 5, 0, 7); x.fill(); }
  }
  function trace(x, b, t, z, actif, mince) {
    var N = b.pts.length - 1, X = function (s) { return z.g + s / b.T * z.l; }, Y = function (v) { return z.b - (v - b.min) / (b.max - b.min) * z.h; }, fin = borne(t / b.T, 0, 1) * N, y0 = Y(b.ref);
    if (actif && actif.z) { x.fillStyle = 'rgba(' + FEU + ',.13)'; x.fillRect(X(actif.z[0]), z.b - z.h - 8, Math.max(2, X(actif.z[1]) - X(actif.z[0])), z.h + 16); }
    var l = x.createLinearGradient(z.g, 0, z.g + z.l, 0); l.addColorStop(0, 'rgba(' + ECUME + ',0)'); l.addColorStop(.06, 'rgba(' + ECUME + ',.55)'); l.addColorStop(.94, 'rgba(' + ECUME + ',.55)'); l.addColorStop(1, 'rgba(' + ECUME + ',0)'); x.fillStyle = l; x.fillRect(z.g, y0 - .5, z.l, 1.2);
    var ligne = function (s, jusque) { x.beginPath(); for (var i = 0; i <= jusque; i++) x[i ? 'lineTo' : 'moveTo'](X(i / N * b.T), Y(b.pts[i][s])); };
    x.lineJoin = x.lineCap = 'round'; var S2 = b.pts[0].length > 1;
    for (var s = 0; s < b.pts[0].length; s++) { x.strokeStyle = 'rgba(' + ECUME + ',.3)'; x.lineWidth = 1.2; x.setLineDash([3, 5]); ligne(s, N); x.stroke(); x.setLineDash([]); }
    var j = Math.floor(fin); if (j > 0) {
      if (b.ecart) { x.fillStyle = 'rgba(' + FEU + ',.2)'; x.beginPath(); for (var i = 0; i <= j; i++) x[i ? 'lineTo' : 'moveTo'](X(i / N * b.T), Y(b.pts[i][0])); for (i = j; i >= 0; i--) x.lineTo(X(i / N * b.T), Y(b.pts[i][1])); x.fill(); }
      else { x.fillStyle = 'rgba(' + FEU + ',.17)'; ligne(0, j); x.lineTo(X(j / N * b.T), y0); x.lineTo(X(0), y0); x.fill(); }
      if (S2) { x.strokeStyle = 'rgba(' + ECUME + ',.9)'; x.lineWidth = 2; ligne(1, j); x.stroke(); }
      x.strokeStyle = 'rgba(' + FEU + ',.2)'; x.lineWidth = mince ? 6 : 9; ligne(0, j); x.stroke(); x.strokeStyle = 'rgb(' + FEU + ')'; x.lineWidth = 2.6; x.stroke();
    }
    if (actif && actif.z && actif.cle === 'impulsion') { x.fillStyle = 'rgba(' + FEU + ',.6)'; x.beginPath(); x.moveTo(X(actif.z[0]), y0); for (var q = actif.z[0]; q <= actif.z[1]; q += .01) x.lineTo(X(q), Y(Math.max(b.ref, b.f(q)[0]))); x.lineTo(X(actif.z[1]), y0); x.fill(); }
    var v = b.f(t); if (S2) { x.fillStyle = 'rgb(' + ECUME + ')'; x.beginPath(); x.arc(X(t), Y(v[1]), 4.5, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(' + FEU + ',.25)'; x.beginPath(); x.arc(X(t), Y(v[0]), mince ? 11 : 16, 0, 7); x.fill(); x.fillStyle = 'rgb(' + FEU + ')'; x.beginPath(); x.arc(X(t), Y(v[0]), mince ? 5 : 7, 0, 7); x.fill();
  }
  function appui(x, b, t, z, actif) { // Vue de dessus : le chemin du centre d'appui et son ellipse à 95 %.
    var cx = z.g + z.l / 2, cy = z.b - z.h / 2, k = z.h / 46, N = b.pts.length - 1, j = Math.floor(borne(t / b.T, 0, 1) * N), a = Math.floor(TENUE[0] / b.T * N), f = Math.min(j, Math.floor(TENUE[1] / b.T * N));
    x.strokeStyle = 'rgba(' + ECUME + ',.4)'; x.lineWidth = 1; [[-z.l * .46, 0, z.l * .46, 0], [0, -z.h * .52, 0, z.h * .52]].forEach(function (l) { x.beginPath(); x.moveTo(cx + l[0], cy + l[1]); x.lineTo(cx + l[2], cy + l[3]); x.stroke(); });
    if (f > a + 30) { x.beginPath(); x.ellipse(cx + b.ell.y * k, cy + b.ell.x * k, b.ell.a * k, b.ell.b * k, Math.PI / 2 - b.ell.r, 0, 7); x.fillStyle = 'rgba(' + FEU + ',' + (actif && actif.cle === 'surface' ? .34 : .13) + ')'; x.fill(); x.strokeStyle = 'rgba(' + FEU + ',.7)'; x.lineWidth = 1.4; x.stroke(); }
    x.lineCap = x.lineJoin = 'round'; for (var i = a + 1; i <= f; i++) { x.strokeStyle = 'rgba(' + FEU + ',' + (.35 + .65 * Math.exp(-(f - i) / 60)) + ')'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx + b.pts[i - 1][1] * k, cy + b.pts[i - 1][0] * k); x.lineTo(cx + b.pts[i][1] * k, cy + b.pts[i][0] * k); x.stroke(); }
    if (f > a) { var p = b.pts[f]; x.fillStyle = 'rgba(' + FEU + ',.25)'; x.beginPath(); x.arc(cx + p[1] * k, cy + p[0] * k, 14, 0, 7); x.fill(); x.fillStyle = 'rgb(' + FEU + ')'; x.beginPath(); x.arc(cx + p[1] * k, cy + p[0] * k, 6.5, 0, 7); x.fill(); }
  }

  /** Installe un banc dans un canvas. `suivi(t, b, valeurs)` est appelé à chaque image. Rend les commandes. */
  function installer(cv, id, o) {
    o = o || {}; var repos = function () { return !b.m.length ? b.cam.instant : b.m[0].t !== undefined ? b.m[0].t : (b.m[0].z[0] + b.m[0].z[1]) / 2; };
    var b = preparer(id), t = o.t || 0, joue = !calme.matches, avant = 0, actif = null, pause = 0, libre = true, boucleur = null, monde = Array.prototype.slice.call(new Set(['rayan', 'helene', 'philippe']));
    if (calme.matches) t = repos();
    var c = K.toile(cv, o.qui || monde, function (x, w, h, n) {
      var dt = Math.min(.05, n - avant); avant = n;
      if (joue && !calme.matches) { if (pause > 0) { pause -= dt; if (pause <= 0) t = 0; } else { t += dt * (o.vitesse || (b.geste === 'rebonds' ? .45 : b.geste === 'saut' ? .6 : b.geste === 'golf' ? .8 : 1)); if (t >= b.T) { if (b.genre === 'geste' || b.geste === 'marche' || b.geste === 'rebonds') t = 0; else { t = b.T; pause = .7; } } } }
      var seul = b.genre === 'geste', sol = h * (seul ? .84 : w < 560 ? .56 : .6), cam = b.cam, ech = Math.min(sol * .93 / Math.max(cam.haut, b.geste === 'golf' ? 1.2 : 1.04), w * (o.large || .86) / cam.large, h * 1.02), z = { g: w * .06, l: w * .88, b: h * .93, h: h * (w < 560 ? .25 : .23) };
      // L'heure bleue : le ciel, une lueur derrière le corps, puis l'eau où la courbe se trace.
      var ci = x.createLinearGradient(0, 0, 0, sol); ci.addColorStop(0, '#12303F'); ci.addColorStop(.55, '#315767'); ci.addColorStop(1, '#8F7D80'); x.fillStyle = ci; x.fillRect(0, 0, w, sol);
      var lu = x.createRadialGradient(w * (o.cx || .5), sol, 0, w * (o.cx || .5), sol, Math.max(w * .42, 260)); lu.addColorStop(0, 'rgba(255,176,124,.72)'); lu.addColorStop(.45, 'rgba(255,160,112,.26)'); lu.addColorStop(1, 'rgba(255,160,112,0)'); x.fillStyle = lu; x.fillRect(0, 0, w, sol);
      var ea = x.createLinearGradient(0, sol, 0, h); ea.addColorStop(0, '#3E5F6B'); ea.addColorStop(.22, '#1B4150'); ea.addColorStop(1, '#0E2937'); x.fillStyle = ea; x.fillRect(0, sol, w, h - sol);
      var ho = x.createLinearGradient(0, 0, w, 0); ho.addColorStop(0, 'rgba(' + ECUME + ',0)'); ho.addColorStop(.12, 'rgba(' + ECUME + ',.5)'); ho.addColorStop(.88, 'rgba(' + ECUME + ',.5)'); ho.addColorStop(1, 'rgba(' + ECUME + ',0)'); x.fillStyle = ho; x.fillRect(0, sol, w, 1.2);
      corps(x, b, t % b.un === 0 && t ? b.un - .001 : t, { cx: w * (o.cx || .5) + cam.dx * ech, sol: sol + 3, ech: ech, n: n });
      if (!seul) { if (b.genre === 'appui') appui(x, b, t, z, actif); else trace(x, b, t, z, actif, w < 560); }
      if (o.suivi) o.suivi(t, b, b.genre === 'appui' ? [borne(t - TENUE[0], 0, TENUE[1] - TENUE[0])] : b.f(t));
    });
    var une = function () { if (c) c.une(); }, encore = function () { if (calme.matches) [250, 900, 2200, 4500, 9000].forEach(function (ms) { setTimeout(une, ms); }); }; // Mouvement réduit : l'image fixe se repeint quand le personnage a fini de charger.
    encore();
    return {
      choisir: function (k) { b = preparer(k); actif = null; pause = 0; t = calme.matches ? repos() : 0; une(); encore(); return b; },
      montrer: function (m) { actif = m; if (m) { joue = false; pause = 0; t = m.t !== undefined ? m.t : m.z[1]; } une(); },
      aller: function (r) { joue = false; pause = 0; t = borne(r, 0, 1) * b.T; une(); }, lire: function (oui) { joue = oui && !calme.matches; if (oui) { actif = null; if (t >= b.T - .01) t = 0; pause = 0; } une(); return joue; },
      joue: function () { return joue; }, banc: function () { return b; }, part: function () { return t / b.T; }
    };
  }
  window.KOMO_BANC = { installer: installer, preparer: preparer, existe: function (id) { return id in B && B[id].genre !== 'geste'; }, liste: Object.keys(B) };
})();
