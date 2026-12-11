/* KŌMØ Motion — Prologue (11/12/2026) : seule la frise finale est montrée. Les cinq états (−7 Ma, Lucy,
   Homo sapiens, 75 ans sans suivi, 75 ans mesuré et entraîné) apparaissent en cascade et marchent sur place.
   Le moteur garde les étapes intermédiaires, qui servent à composer la frise.
   Chapitre 1 · L'espèce : sept millions d'années pour apprendre à marcher (quadrupède, Lucy, Homo sapiens).
   Chapitre 2 · Une vie : à 30, 50 puis 75 ans, la même silhouette vieillit et sort peu à peu de son cône d'économie
   (J. Dubousset) ; puis, mesurée et entraînée, elle se redresse et y revient.
   Final : la frise, avec deux trajectoires possibles au même âge.
   Cinématique sagittale procédurale (hanche, genou, cheville, épaule, coude), cinématique inverse pour l'appui
   des mains, chronophotographie à la Marey, cône d'économie et trace de la tête (stabilogramme), ondes au sol,
   poussières, reflet, éclats à chaque changement d'étape, alerte quand la tête sort du cône.
   Aucune dépendance. Mouvement réduit : la frise finale, fixe. */
(function () {
  'use strict';
  var d = document, sec = d.querySelector('[data-evo]');
  if (!sec) return;
  var cv = sec.querySelector('.k-evo__cv');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lang = d.documentElement.lang || 'fr';
  var SEP = lang === 'en' ? ',' : ' ', DEC = lang === 'en' ? '.' : ',';
  var R = Math.PI / 180, TAU = Math.PI * 2, MINUS = '−';
  var YEAR = Math.max(2026, new Date().getFullYear());
  var N = 6; // dernière étape animée ; N + 1 = la frise finale.
  var CH2 = 2.5; // bascule du chapitre 1 au chapitre 2.

  var items = Array.prototype.slice.call(sec.querySelectorAll('[data-stage]'));
  var ticks = Array.prototype.slice.call(sec.querySelectorAll('[data-tick]'));
  var yearEl = sec.querySelector('[data-evo-year]'), unitEl = sec.querySelector('[data-evo-unit]');
  var barEl = sec.querySelector('[data-evo-bar]'), stagesEl = sec.querySelector('.k-evo__stages');
  function attr(k) { return sec.getAttribute(k) || ''; }
  var U_AGO = attr('data-unit'), U_AGE = attr('data-u-age'), NOW = attr('data-now');
  var LBL = { speed: attr('data-k-speed'), cone: attr('data-k-cone'), effort: attr('data-k-effort'), states: attr('data-k-states').split('|') };
  var LINEUP = attr('data-lineup').split('|');

  /* Morphologies. Unités : stature moderne ≈ 1,77 ; angles en degrés (0 = segment vertical).
     thigh/shank/foot : cuisse, jambe, pied · trunk/neck/head : tronc, cou, rayon du crâne · uarm/farm : bras, avant-bras + main
     lean : inclinaison du tronc · hipBase, hipAmp, kneeBase, kneeAmp : flexions de hanche et de genou · armAmp/elbow : balancier des bras
     support : appui des mains au sol (1 = quadrupède) · headFwd : port de tête · jaw : prognathisme · freq : cycles de marche par seconde
     strobe/trace/marker : chronophotographie, trajectoires, capteurs · sway : oscillation du tronc · cone : affichage du cône d'économie. */
  var KEYS = ['thigh', 'shank', 'foot', 'trunk', 'neck', 'head', 'uarm', 'farm', 'lean', 'hipBase', 'hipAmp', 'kneeBase', 'kneeAmp',
    'armAmp', 'elbow', 'support', 'headFwd', 'jaw', 'freq', 'strobe', 'trace', 'marker', 'sway', 'cone'];
  function M(a) { var o = {}; for (var i = 0; i < KEYS.length; i++) o[KEYS[i]] = a[i]; return o; }
  var STAGES = [
    M([.32, .30, .19, .50, .07, .085, .41, .56, 52, 8, 20, 22, 32, 0, 10, 1, -28, 1, 1.15, .55, 0, 0, 0, 0]), // −7 Ma, quadrupède
    M([.27, .25, .16, .40, .06, .085, .26, .33, 8, 8, 18, 12, 52, 14, 18, 0, 6, .55, 1.2, .5, 0, 0, 0, 0]),   // −3,2 Ma, Lucy
    M([.43, .43, .20, .52, .10, .110, .31, .42, 2, 8, 20, 3, 60, 20, 18, 0, 2, 0, .93, .55, .25, 0, 0, 0]),   // −300 000, Homo sapiens
    M([.43, .43, .20, .52, .10, .110, .31, .42, 1, 8, 21, 3, 62, 22, 16, 0, 0, 0, .95, .22, 0, 0, .5, 1]),    // 30 ans
    M([.43, .43, .20, .52, .10, .110, .31, .42, 9, 8, 17, 7, 54, 13, 26, 0, 14, 0, .87, .22, 0, 0, 1.4, 1]),  // 50 ans
    M([.42, .42, .20, .50, .10, .110, .31, .42, 23, 11, 12, 15, 40, 5, 42, 0, 32, 0, .76, .18, 0, 0, 2.6, 1]), // 75 ans, sans suivi
    M([.43, .43, .20, .52, .10, .110, .31, .42, 2, 8, 20, 4, 60, 19, 19, 0, 2, 0, .92, .75, .55, 1, .45, 1])  // aujourd'hui, mesuré
  ];
  var LINE = [0, 1, 2, 5, 6];
  var YA = [7e6, 3.2e6, 3e5];
  var AGE = [30, 30, 30, 30, 50, 75, 75];
  var SPD = [.9, 1, 1.35, 1.38, 1.22, .78, 1.3];
  var POS = [0, 17, 34, 55, 70, 85, 100]; // position des repères sur l'axe, en %.

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function wrap(x) { return x - Math.floor(x); }
  function bump(x, c, w) { var u = x - c; u -= Math.round(u); return Math.exp(-u * u / (2 * w * w)); }
  // Palier puis morphose : chaque étape reste lisible avant de se transformer.
  function ease(x) { var t = clamp((x - .12) / .76, 0, 1); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { var o = {}; for (var i = 0; i < KEYS.length; i++) o[KEYS[i]] = lerp(a[KEYS[i]], b[KEYS[i]], t); return o; }
  function paramsAt(s) {
    if (s >= N) return STAGES[N];
    var i = Math.floor(s); return mix(STAGES[i], STAGES[i + 1], ease(s - i));
  }
  function valAt(arr, s) { if (s >= N) return arr[N]; var i = Math.floor(s); return lerp(arr[i], arr[i + 1], ease(s - i)); }

  /* Oscillation posturale : deux sinus lents, amplifiés par P.sway. */
  var swayT = 0;
  function swayOsc() { return .7 * Math.sin(swayT * 1.35) + .3 * Math.sin(swayT * 3.1 + 1); }

  /* Jambe : talon au sol à la phase 0, décollement des orteils vers 0,62. Hanche à l'origine, x vers l'avant, y vers le haut. */
  function leg(P, ph) {
    var a = (P.hipBase + P.hipAmp * Math.cos(TAU * ph)) * R;
    var kf = (P.kneeBase + 14 * bump(ph, .14, .06) + P.kneeAmp * bump(ph, .72, .11)) * R;
    var an = (-6 * bump(ph, .07, .04) + 9 * bump(ph, .42, .1) - 22 * bump(ph, .62, .06)) * R;
    var kx = P.thigh * Math.sin(a), ky = -P.thigh * Math.cos(a), as = a - kf;
    var ax = kx + P.shank * Math.sin(as), ay = ky - P.shank * Math.cos(as);
    var af = as + an, c = Math.cos(af), s = Math.sin(af), sole = -.055, hx = -.04;
    return { k: [kx, ky], a: [ax, ay], h: [ax + hx * c - sole * s, ay + hx * s + sole * c],
      t: [ax + (P.foot + hx) * c - sole * s, ay + (P.foot + hx) * s + sole * c] };
  }
  /* Bras : balancier bipède, ou appui de la main au sol (cinématique inverse, coude vers l'arrière), mélangés selon P.support. */
  function arm(P, ph, S, J, side) {
    var sw = -P.armAmp * Math.cos(TAU * ph) * R;
    var el = (P.elbow + 10 * Math.max(0, -Math.cos(TAU * ph))) * R;
    var ex = S[0] + P.uarm * Math.sin(sw), ey = S[1] - P.uarm * Math.cos(sw);
    var wx = ex + P.farm * Math.sin(sw + el), wy = ey - P.farm * Math.cos(sw + el);
    if (P.support > .001) {
      var q = wrap(ph + .25), A = .19, tx, ty;
      if (q < .62) { tx = A - 2 * A * q / .62; ty = 0; }
      else { var u = (q - .62) / .38, v = u * u * (3 - 2 * u); tx = -A + 2 * A * v; ty = .08 * Math.sin(Math.PI * u); }
      tx += S[0] + .03;
      var dx = tx - S[0], dy = ty - S[1], D = Math.max(1e-4, Math.hypot(dx, dy)), l1 = P.uarm, l2 = P.farm;
      var Dc = Math.min(D, (l1 + l2) * .999), th = Math.atan2(dy, dx);
      var al = Math.acos(clamp((l1 * l1 + Dc * Dc - l2 * l2) / (2 * l1 * Dc), -1, 1));
      var e2x = S[0] + l1 * Math.cos(th - al), e2y = S[1] + l1 * Math.sin(th - al);
      var w2x = S[0] + dx / D * Dc, w2y = S[1] + dy / D * Dc, k = P.support;
      ex = lerp(ex, e2x, k); ey = lerp(ey, e2y, k); wx = lerp(wx, w2x, k); wy = lerp(wy, w2y, k);
    }
    J[side + 'e'] = [ex, ey]; J[side + 'w'] = [wx, wy];
  }
  function pose(P, ph, still) {
    var n = leg(P, ph), f = leg(P, wrap(ph + .5));
    var hy = -Math.min(n.h[1], n.t[1], f.h[1], f.t[1]);
    var up = function (p) { return [p[0], p[1] + hy]; };
    var J = { hip: [0, hy], nk: up(n.k), na: up(n.a), nh: up(n.h), nt: up(n.t), fk: up(f.k), fa: up(f.a), fh: up(f.h), ft: up(f.t) };
    var lean = P.lean + (still ? 0 : P.sway * swayOsc());
    var L = lean * R, S = [P.trunk * Math.sin(L), hy + P.trunk * Math.cos(L)], nA = (lean + P.headFwd) * R;
    J.sh = S; J.nAng = nA;
    J.neck = [S[0] + P.neck * Math.sin(nA), S[1] + P.neck * Math.cos(nA)];
    J.head = [S[0] + (P.neck + P.head) * Math.sin(nA), S[1] + (P.neck + P.head) * Math.cos(nA)];
    arm(P, ph, S, J, 'n'); arm(P, wrap(ph + .5), S, J, 'f');
    return J;
  }
  function contact(J) {
    var best = 'nh', y = J.nh[1];
    ['nt', 'fh', 'ft'].forEach(function (k) { if (J[k][1] < y) { y = J[k][1]; best = k; } });
    return best;
  }

  /* Cône d'économie : sommet entre les pieds, sous le centre de masse ; la tête doit rester dans le cône intérieur. */
  var C_IN = 6, C_OUT = 11, C_H = 2.0;
  function headAngle(J) { return Math.atan2(J.head[0], J.head[1]) / R; }
  function coneState(th) { return th < C_IN ? 0 : th < C_OUT ? 1 : 2; }

  /* Mise en page du canevas */
  var W = 0, H = 0, dpr = 1, lay = null;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var mob = W < 760, stat = sec.classList.contains('k-evo--static');
    lay = {
      mob: mob,
      cx: mob || stat ? W * .5 : W * .64,
      gy: stat ? H * .72 : mob ? H * .8 : H * .76,
      sc: (mob ? Math.min(H * .36, W * .8) : Math.min(H * .44, W * .32)) / 1.77,
      lsc: (stat ? Math.min(H * .5, W * .15) : mob ? Math.min(H * .2, W * .42) : Math.min(H * .3, W * .17)) / 1.77,
      slots: mob ? [.08, .26, .45, .67, .9] : stat ? [.1, .3, .5, .7, .9] : [.42, .54, .66, .78, .9]
    };
    if (mob && !stat && stagesEl) {
      // Sur mobile, la figure (et son cône) se loge sous le texte le plus long.
      var top = stagesEl.getBoundingClientRect().bottom - r.top + 18;
      lay.sc = Math.max(60, Math.min(lay.sc, (lay.gy - top) / (C_H + .05)));
    }
  }

  /* Couleurs : une par étape. Chapitre 1 solaire ; chapitre 2 du bleu au gris cendre, puis le turquoise KŌMØ. */
  var HUE = [[255, 122, 97], [255, 190, 72], [255, 155, 181], [127, 176, 255], [214, 186, 150], [158, 152, 147], [61, 219, 200]];
  var JOY = [HUE[0], HUE[1], HUE[2], HUE[3], HUE[6]], WHITE = [246, 242, 236];
  var OK = [61, 219, 200], WARN = [255, 190, 72], BAD = [255, 84, 84];
  function rgb(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mixc(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
  function hueAt(s) { if (s >= N) return HUE[N]; var i = Math.floor(s); return mixc(HUE[i], HUE[i + 1], ease(s - i)); }
  function stateCol(th) { return th < C_IN ? mixc(OK, WARN, clamp((th - C_IN + 2) / 2, 0, 1)) : th < C_OUT ? mixc(WARN, BAD, clamp((th - C_OUT + 2) / 2, 0, 1)) : BAD; }

  /* Dessin */
  function ink(a) { return rgb(WHITE, a); }
  function drawFigure(J, headR, jaw, ox, gy, sc, a, lw, dots, col, glow) {
    var C = col || WHITE, ink = function (al) { return rgb(C, al); };
    if (glow && a > .2) {
      // Halo lumineux et volume : un trait large et doux sous le squelette.
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      drawFigure(J, headR, jaw, ox, gy, sc, a * .09, lw * 7, false, C);
      drawFigure(J, headR, jaw, ox, gy, sc, a * .16, lw * 3.2, false, C);
      ctx.restore();
    }
    var X = function (p) { return ox + p[0] * sc; }, Y = function (p) { return gy - p[1] * sc; };
    var line = function (pts) { ctx.beginPath(); ctx.moveTo(X(pts[0]), Y(pts[0])); for (var i = 1; i < pts.length; i++) ctx.lineTo(X(pts[i]), Y(pts[i])); ctx.stroke(); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = lw; ctx.strokeStyle = ink(a * .34);
    line([J.hip, J.fk, J.fa, J.fh, J.ft, J.fa]); line([J.sh, J.fe, J.fw]);
    ctx.strokeStyle = ink(a);
    ctx.lineWidth = lw * 1.25; line([J.hip, J.sh, J.neck]);
    ctx.lineWidth = lw;
    var cx = X(J.head), cy = Y(J.head), Rr = headR * sc;
    // Crâne : rond chez Homo sapiens, allongé vers l'avant avec le prognathisme.
    var t = J.nAng * .5;
    ctx.save(); ctx.translate(cx + Rr * .3 * jaw * Math.cos(t), cy + Rr * .3 * jaw * Math.sin(t)); ctx.rotate(t);
    ctx.beginPath(); ctx.ellipse(0, 0, Rr * (1 + .4 * jaw), Rr * (1 - .12 * jaw), 0, 0, TAU); ctx.stroke(); ctx.restore();
    line([J.hip, J.nk, J.na, J.nh, J.nt, J.na]); line([J.sh, J.ne, J.nw]);
    if (dots) {
      ctx.fillStyle = ink(a);
      [J.hip, J.sh, J.nk, J.na, J.ne, J.nw].forEach(function (p) { ctx.beginPath(); ctx.arc(X(p), Y(p), lw * 1.15, 0, TAU); ctx.fill(); });
      ctx.fillStyle = ink(a * .4);
      [J.fk, J.fa, J.fe, J.fw].forEach(function (p) { ctx.beginPath(); ctx.arc(X(p), Y(p), lw, 0, TAU); ctx.fill(); });
    }
  }
  // Reflet sur le sol, très atténué.
  function reflect(J, P, ox, gy, sc, lw, col, a) {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, gy + 1, W, H - gy); ctx.clip();
    ctx.translate(0, 2 * gy); ctx.scale(1, -1);
    drawFigure(J, P.head, P.jaw, ox, gy, sc, .1 * a, lw, false, col);
    ctx.restore();
  }
  function ground(ox, gy, sc, g, a) {
    var lg = ctx.createLinearGradient(0, 0, W, 0);
    lg.addColorStop(0, ink(0)); lg.addColorStop(.25, ink(.24)); lg.addColorStop(.75, ink(.24)); lg.addColorStop(1, ink(0));
    ctx.strokeStyle = lg; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, Math.round(gy) + .5); ctx.lineTo(W, Math.round(gy) + .5); ctx.stroke();
    var step = .25, k0 = Math.floor((g - ox / sc) / step) - 1, k1 = Math.ceil((g + (W - ox) / sc) / step) + 1;
    ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (var k = k0; k <= k1; k++) {
      var x = Math.round(ox + (k * step - g) * sc) + .5, major = k % 4 === 0, edge = Math.min(1, Math.min(x, W - x) / (W * .2));
      ctx.strokeStyle = ink((major ? .28 : .12) * (.35 + .65 * a) * edge);
      ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, gy + (major ? 9 : 4)); ctx.stroke();
      if (major && k >= 0 && !lay.mob && a > .02) { ctx.fillStyle = ink(.24 * a * edge); ctx.fillText(k / 4 + ' m', x, gy + 14); }
    }
  }
  function trails(ox, gy, sc, a, g) {
    var n = trail.length; if (n < 3) return;
    var cols = ['255,190,72', '255,122,97', '127,176,255', '61,219,200'];
    ctx.lineWidth = 1.1;
    for (var m = 0; m < 4; m++) {
      for (var c = 0; c < 6; c++) {
        var i0 = Math.floor(c * (n - 1) / 6), i1 = Math.floor((c + 1) * (n - 1) / 6);
        ctx.strokeStyle = 'rgba(' + cols[m] + ',' + (a * (.08 + .62 * (c + 1) / 6)).toFixed(3) + ')';
        ctx.beginPath();
        for (var i = i0; i <= i1; i++) {
          var T = trail[i], p = T.p[m], x = ox + (p[0] - (g - T.g)) * sc, y = gy - p[1] * sc;
          if (i === i0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
  }
  // Marqueurs de capture du mouvement (caméra 3D).
  function sensors(J, ox, gy, sc, a) {
    var X = function (p) { return ox + p[0] * sc; }, Y = function (p) { return gy - p[1] * sc; };
    ctx.save();
    ctx.shadowColor = 'rgba(217,180,122,.9)'; ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(217,180,122,' + clamp(a, 0, 1).toFixed(3) + ')';
    [J.head, J.sh, J.ne, J.nw, J.hip, J.nk, J.na, J.nt].forEach(function (p) { ctx.beginPath(); ctx.arc(X(p), Y(p), 3.2, 0, TAU); ctx.fill(); });
    ctx.restore();
  }

  /* Cône d'économie : cône intérieur (économie) plein, cône extérieur (limite) en pointillés, rebord en perspective,
     axe sommet → tête, et trace de la tête vue de dessus sur le rebord, comme un stabilogramme. */
  function cone(J, ox, gy, sc, a, th, small) {
    if (a < .01) return;
    var hgt = C_H * sc, top = gy - hgt, rIn = Math.tan(C_IN * R) * hgt, rOut = Math.tan(C_OUT * R) * hgt, k = .2;
    var col = stateCol(th), st = coneState(th), pulse = st === 2 ? .5 + .5 * Math.sin(nowT / 140) : 0;
    // Remplissage du cône intérieur.
    var fg = ctx.createLinearGradient(0, gy, 0, top);
    fg.addColorStop(0, rgb(col, 0)); fg.addColorStop(1, rgb(col, (.13 + .1 * pulse) * a));
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(ox, gy); ctx.lineTo(ox - rIn, top); ctx.ellipse(ox, top, rIn, rIn * k, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    // Cône extérieur : la limite.
    ctx.setLineDash([3, 5]); ctx.lineWidth = 1;
    ctx.strokeStyle = rgb(st === 2 ? BAD : WHITE, (st === 2 ? .55 + .35 * pulse : .22) * a);
    ctx.beginPath(); ctx.moveTo(ox, gy); ctx.lineTo(ox - rOut, top); ctx.moveTo(ox, gy); ctx.lineTo(ox + rOut, top); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(ox, top, rOut, rOut * k, 0, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    // Cône intérieur : arêtes et rebord.
    ctx.save(); ctx.shadowColor = rgb(col, .9); ctx.shadowBlur = small ? 6 : 14;
    ctx.lineWidth = 1.4; ctx.strokeStyle = rgb(col, .8 * a);
    ctx.beginPath(); ctx.moveTo(ox - rIn, top); ctx.lineTo(ox, gy); ctx.lineTo(ox + rIn, top); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(ox, top, rIn, rIn * k, 0, 0, TAU); ctx.stroke();
    ctx.restore();
    // Anneaux qui montent le long du cône, comme un balayage.
    for (var q = 0; q < 3; q++) {
      var u = wrap(nowT / 2200 + q / 3), yy = gy - u * hgt, rr = rIn * u;
      ctx.strokeStyle = rgb(col, .35 * a * Math.sin(Math.PI * u)); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(ox, yy, rr, rr * k, 0, 0, TAU); ctx.stroke();
    }
    // Sommet : point d'appui.
    ctx.fillStyle = rgb(col, a); ctx.beginPath(); ctx.arc(ox, gy, 2.6, 0, TAU); ctx.fill();
    if (small) return;
    // Axe sommet → tête, prolongé jusqu'au rebord.
    var hx = ox + J.head[0] * sc, hyy = gy - J.head[1] * sc, ex = ox + Math.tan(th * R) * hgt;
    ctx.strokeStyle = rgb(col, .5 * a); ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
    ctx.beginPath(); ctx.moveTo(ox, gy); ctx.lineTo(ex, top); ctx.stroke(); ctx.setLineDash([]);
    // Trace de la tête sur le rebord (vue de dessus).
    var n = headTrace.length;
    if (n > 2) {
      ctx.lineWidth = 1.2;
      for (var i = 1; i < n; i++) {
        var p0 = headTrace[i - 1], p1 = headTrace[i];
        ctx.strokeStyle = rgb(stateCol(p1.th), a * (i / n) * .9);
        ctx.beginPath();
        ctx.moveTo(ox + Math.tan(p0.th * R) * hgt, top + p0.z * rIn * k * 2.2);
        ctx.lineTo(ox + Math.tan(p1.th * R) * hgt, top + p1.z * rIn * k * 2.2);
        ctx.stroke();
      }
    }
    var last = headTrace[n - 1], px = ex, py = top + (last ? last.z * rIn * k * 2.2 : 0);
    ctx.save(); ctx.shadowColor = rgb(col, 1); ctx.shadowBlur = 14;
    ctx.fillStyle = rgb(col, a); ctx.beginPath(); ctx.arc(px, py, 3.6, 0, TAU); ctx.fill(); ctx.restore();
    // Lien discret entre la tête et sa projection.
    ctx.strokeStyle = rgb(col, .25 * a); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(hx, hyy); ctx.lineTo(px, py); ctx.stroke();
  }

  /* Tableau de bord du chapitre 2 : vitesse de marche, position dans le cône, effort pour tenir debout. */
  function panel(ox, gy, sc, a, th, spd) {
    if (a < .02) return;
    var st = coneState(th), col = stateCol(th), eff = clamp((th - 1) / (C_OUT + 3), .05, 1);
    var v = spd.toFixed(2).replace('.', DEC);
    if (lay.mob) {
      // Mobile : une ligne sous le sol.
      ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillStyle = ink(.85 * a); ctx.fillText(v + ' m/s', ox - 60, gy + 12);
      ctx.fillStyle = rgb(col, a); ctx.fillText('● ' + (LBL.states[st] || ''), ox + 50, gy + 12);
      return;
    }
    var x = ox + Math.tan(C_OUT * R) * C_H * sc + 34, y = gy - 1.62 * sc;
    if (x > W - 190) x = W - 190;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    var label = function (t, yy) { ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace'; ctx.fillStyle = rgb(HUE[1], .85 * a); ctx.fillText(t.toUpperCase(), x, yy); };
    // Vitesse
    label(LBL.speed, y);
    ctx.font = '300 24px Manrope, sans-serif'; ctx.fillStyle = ink(a); ctx.fillText(v, x, y + 26);
    var w = ctx.measureText(v).width;
    ctx.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace'; ctx.fillStyle = ink(.6 * a); ctx.fillText('m/s', x + w + 6, y + 26);
    // Cône
    label(LBL.cone, y + 58);
    ctx.font = '500 15px Manrope, sans-serif'; ctx.fillStyle = rgb(col, a);
    ctx.beginPath(); ctx.arc(x + 5, y + 79, 4.5, 0, TAU); ctx.fill();
    ctx.fillText(LBL.states[st] || '', x + 17, y + 84);
    // Effort
    label(LBL.effort, y + 116);
    var bw = 150, bh = 6, by = y + 128;
    ctx.fillStyle = ink(.1 * a); ctx.fillRect(x, by, bw, bh);
    var gr = ctx.createLinearGradient(x, 0, x + bw, 0);
    gr.addColorStop(0, rgb(OK, a)); gr.addColorStop(.5, rgb(WARN, a)); gr.addColorStop(1, rgb(BAD, a));
    ctx.fillStyle = gr; ctx.fillRect(x, by, bw * eff, bh);
    ctx.fillStyle = ink(.9 * a); ctx.fillRect(x + bw * eff - 1, by - 3, 2, bh + 6);
  }

  /* Légende de la frise : sur mobile, « 75 ans · sans suivi » passe sur deux lignes et reste dans l'écran. */
  function caption(t, x, y) {
    var parts = lay.mob ? t.split(/ · |, /) : [t];
    ctx.font = lay.mob ? '500 9px "IBM Plex Mono", ui-monospace, monospace' : '500 10.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (var i = 0; i < parts.length; i++) {
      var w = ctx.measureText(parts[i]).width;
      ctx.fillText(parts[i], clamp(x, w / 2 + 4, W - w / 2 - 4), y + i * 12);
    }
  }

  /* Horloge et texte */
  function group(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, SEP); }
  function yearsAgo(s) {
    if (s >= 2) return YA[2];
    var i = Math.floor(s), f = ease(s - i);
    return Math.exp(lerp(Math.log(YA[i] + 1), Math.log(YA[i + 1] + 1), f)) - 1;
  }
  function axisPos(s) { if (s >= N) return POS[N]; var i = Math.floor(s); return lerp(POS[i], POS[i + 1], ease(s - i)); }
  var active = -1, lastClock = '', chapter = 0;
  function hud(s, L) {
    var i = Math.floor(Math.min(s, N - .001)), idx = s >= N ? (L > .5 ? N + 1 : N) : i + (ease(s - i) > .5 ? 1 : 0);
    if (idx !== active) {
      if (active >= 0) bursts.push({ t: nowT, c: HUE[Math.min(idx, N)], big: (active < 3) !== (idx < 3) || idx === N });
      active = idx;
      items.forEach(function (li, k) { li.classList.toggle('is-on', k === idx); });
      ticks.forEach(function (t, k) { t.classList.toggle('is-on', k <= Math.min(idx, N)); });
      sec.setAttribute('data-active', String(idx));
    }
    var ch = s < CH2 ? 1 : 2;
    if (ch !== chapter) { chapter = ch; sec.setAttribute('data-chapter', String(ch)); }
    var txt, unit;
    if (ch === 1) {
      var ya = yearsAgo(s), q = ya >= 1e6 ? 1e4 : ya >= 1e5 ? 1e3 : 10;
      txt = MINUS + group(Math.round(ya / q) * q); unit = U_AGO;
    } else if (idx >= N) { txt = String(YEAR); unit = NOW; }
    else { txt = String(Math.round(valAt(AGE, Math.max(3, s)))); unit = U_AGE; }
    var key = txt + unit;
    if (key !== lastClock && yearEl) { lastClock = key; yearEl.textContent = txt; if (unitEl) unitEl.textContent = unit; }
    if (barEl) barEl.style.setProperty('--p', (axisPos(s) / 100).toFixed(4));
  }

  /* Boucle */
  var ph = 0, g = 0, prevJ = null, s = 0, lastT = 0, snapT = 0, ghosts = [], trail = [], headTrace = [], running = false, inView = false;
  var nowT = 0, ripples = [], bursts = [], COL = HUE[0], thS = 0, alarm = 0;
  /* Poussières : quelques grains en suspension dans la lumière de l'étape. */
  var motes = [];
  for (var mi = 0; mi < 46; mi++) motes.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.6, v: .006 + Math.random() * .018, p: Math.random() * TAU });
  function drawMotes(a) {
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i], y = wrap(m.y - nowT / 1000 * m.v), x = m.x + .012 * Math.sin(nowT / 2400 + m.p);
      var tw = .5 + .5 * Math.sin(nowT / 900 + m.p * 3);
      ctx.fillStyle = rgb(COL, (.05 + .2 * tw) * a);
      ctx.beginPath(); ctx.arc(x * W, y * H, m.r, 0, TAU); ctx.fill();
    }
  }
  /* Attaque du talon : une onde s'ouvre sur le sol et quelques grains se soulèvent. */
  function drawRipples(ox, gy, sc, a) {
    var k = sc / 200;
    for (var i = ripples.length - 1; i >= 0; i--) {
      var r = ripples[i], age = (nowT - r.t) / 950;
      if (age >= 1) { ripples.splice(i, 1); continue; }
      var x = ox + (r.x - g) * sc, rx = (8 + 64 * age) * k + 4, al = a * Math.pow(1 - age, 1.6);
      ctx.strokeStyle = rgb(r.c, .85 * al); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(x, gy, rx, rx * .2, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = rgb(r.c, al);
      for (var j = 0; j < 5; j++) {
        var dir = (j - 2) * .5, h = Math.sin(Math.PI * Math.min(1, age * 1.4)) * (10 + 6 * (j % 3)) * k * 1.6;
        ctx.beginPath(); ctx.arc(x - (6 + 30 * age) * k * (1 + dir) - 4 * k, gy - h, 1.6 + .6 * (j % 2), 0, TAU); ctx.fill();
      }
    }
  }
  /* Éclat à chaque changement d'étape : anneaux qui s'ouvrent autour de la figure. */
  function drawBursts(cx, cy, sc) {
    for (var i = bursts.length - 1; i >= 0; i--) {
      var b = bursts[i], age = (nowT - b.t) / (b.big ? 1300 : 900);
      if (age >= 1) { bursts.splice(i, 1); continue; }
      var e = 1 - Math.pow(1 - age, 3), al = Math.pow(1 - age, 1.4);
      for (var k = 0; k < (b.big ? 3 : 1); k++) {
        var rr = (.25 + (b.big ? 1.6 : 1) * e - k * .14) * sc; if (rr <= 0) continue;
        ctx.strokeStyle = rgb(b.c, (b.big ? .55 : .35) * al); ctx.lineWidth = b.big ? 2 - k * .5 : 1.2;
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke();
      }
      if (b.big) {
        var fl = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .7);
        fl.addColorStop(0, rgb(b.c, .22 * al)); fl.addColorStop(1, rgb(b.c, 0));
        ctx.fillStyle = fl; ctx.fillRect(0, 0, W, H);
      }
    }
  }
  /* Lecture automatique : durée de chaque étape (s), puis la frise finale. Total ≈ 9,6 s. */
  var DUR = [1.1, 1.05, 1.15, 1.15, 1.15, 1.45, 1.25, 1.3], elapsed = 99, intro = 0;
  // Apparition en cascade des cinq silhouettes, de gauche à droite.
  function appear(m) { var t = clamp((intro - .15 - m * .28) / .6, 0, 1); return t * t * (3 - 2 * t); }
  function target() {
    var t = elapsed;
    for (var i = 0; i < DUR.length; i++) { if (t < DUR[i]) return Math.min(N + 1, i + t / DUR[i]); t -= DUR[i]; }
    return N + 1;
  }
  function render(P, J, L, th, spd) {
    ctx.clearRect(0, 0, W, H);
    var ox = lerp(lay.cx, W * lay.slots[4], L), sc = lerp(lay.sc, lay.lsc, L), gy = lay.gy, lw = Math.max(1.4, sc * .0078);
    // Halo de l'étape, qui suit la figure.
    var hx = lerp(ox, W * .5, L), hy = gy - .9 * sc, hr = Math.max(W, H) * .55, hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr);
    hg.addColorStop(0, rgb(COL, .2)); hg.addColorStop(.45, rgb(COL, .06)); hg.addColorStop(1, rgb(COL, 0));
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
    drawMotes(1 - .5 * L);
    // Alerte : la tête sort du cône, les bords de l'image rougissent.
    if (alarm > .01) {
      var pulse = .55 + .45 * Math.sin(nowT / 160);
      var vg = ctx.createRadialGradient(W * .5, H * .5, Math.min(W, H) * .35, W * .5, H * .5, Math.max(W, H) * .75);
      vg.addColorStop(0, rgb(BAD, 0)); vg.addColorStop(1, rgb(BAD, .26 * alarm * pulse * (1 - L)));
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    }
    // Flaque de lumière au sol sous la figure.
    var pg = ctx.createRadialGradient(ox, gy, 0, ox, gy, .9 * sc);
    pg.addColorStop(0, rgb(COL, .28 * (1 - L))); pg.addColorStop(1, rgb(COL, 0));
    ctx.save(); ctx.translate(ox, gy); ctx.scale(1, .16); ctx.translate(-ox, -gy);
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(ox, gy, .9 * sc, 0, TAU); ctx.fill(); ctx.restore();
    ground(ox, gy, sc, g, 1 - L);
    if (L < 1) drawRipples(ox, gy, sc, 1 - L);
    if (P.cone > .01) cone(J, ox, gy, sc, P.cone * (1 - L), th, false);
    var n = Math.round(2 + P.strobe * 8), ga = P.strobe * (1 - L);
    if (ga > .01) {
      for (var k = n; k >= 1; k--) {
        var G = ghosts[k]; if (!G) continue;
        drawFigure(G.J, G.head, G.jaw, ox - (g - G.g) * sc, gy, sc, ga * .62 * (1 - k / (n + 1)), lw * .8, false, mixc(G.c, JOY[k % 5], clamp((P.strobe - .5) / .5, 0, 1)));
      }
    }
    if (P.trace > .01 && L < 1) trails(ox, gy, sc, P.trace * (1 - L), g);
    if (L > 0) {
      var la = clamp((L - .6) / .4, 0, 1);
      ctx.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (var m = 0; m < 4; m++) {
        var Q = STAGES[LINE[m]], Jm = pose(Q, ph, true), xm = lerp(ox, W * lay.slots[m], L), aged = LINE[m] === 5;
        ctx.globalAlpha = appear(m);
        if (aged) cone(Jm, xm, gy, sc, L * .8, headAngle(Jm), true);
        drawFigure(Jm, Q.head, Q.jaw, xm, gy, sc, L * (aged ? .6 : .72 + .07 * m), lw, true, HUE[LINE[m]], !aged);
        ctx.fillStyle = rgb(aged ? BAD : HUE[LINE[m]], .9 * la); caption(LINEUP[m] || '', xm, gy + 18);
      }
      ctx.globalAlpha = appear(4);
      cone(J, ox, gy, sc, L * .8, th, true);
      ctx.fillStyle = rgb(HUE[N], la); caption(LINEUP[4] || '', ox, gy + 18);
      // Fourche : à partir d'Homo sapiens, deux trajectoires.
      if (la > .01) {
        var x2 = W * lay.slots[2], x3 = W * lay.slots[3], x4 = W * lay.slots[4], yb = gy + (lay.mob ? 48 : 40);
        ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
        ctx.strokeStyle = rgb(BAD, .45 * la); ctx.beginPath(); ctx.moveTo(x2, yb); ctx.quadraticCurveTo((x2 + x3) / 2, yb, x3, yb + 10); ctx.stroke();
        ctx.setLineDash([]); ctx.strokeStyle = rgb(OK, .8 * la);
        ctx.beginPath(); ctx.moveTo(x2, yb); ctx.bezierCurveTo((x2 + x4) / 2, yb - 4, (x3 + x4) / 2, yb - 4, x4, yb); ctx.stroke();
      }
    }
    reflect(J, P, ox, gy, sc, lw, COL, 1 - L);
    ctx.globalAlpha = appear(4);
    drawFigure(J, P.head, P.jaw, ox, gy, sc, 1, lw, true, COL, true);
    if (P.marker > .01) sensors(J, ox, gy, sc, P.marker);
    ctx.globalAlpha = 1;
    drawBursts(ox + J.hip[0] * sc, gy - J.hip[1] * sc, sc);
    if (P.cone > .01) panel(ox, gy, sc, P.cone * (1 - L), th, spd);
  }
  function frame(now) {
    if (!running) return;
    var dt = lastT ? Math.min(.05, (now - lastT) / 1000) : 1 / 60; lastT = now;
    intro += dt;
    s = target();
    var P = paramsAt(s), L = s > N ? ease(s - N) : 0, ph0 = ph;
    nowT = now; COL = hueAt(s); swayT += dt;
    ph = wrap(ph + dt * P.freq);
    var J = pose(P, ph), th = headAngle(J);
    thS += (th - thS) * Math.min(1, dt * 6);
    alarm += ((P.cone > .5 && thS > C_OUT ? 1 : 0) - alarm) * Math.min(1, dt * 3);
    // Attaque du talon : jambe proche au passage de la phase 0, jambe éloignée à 0,5.
    var strike = ph < ph0 ? 'nh' : (ph0 < .5 && ph >= .5 ? 'fh' : '');
    if (strike && L < .98) { ripples.push({ x: g + J[strike][0], t: now, c: P.cone > .5 && thS > C_OUT ? BAD : COL }); if (ripples.length > 8) ripples.shift(); }
    if (prevJ) { var c = contact(J), dx = prevJ[c][0] - J[c][0]; if (dx > 0 && dx < .06) g += dx; }
    prevJ = J;
    if (now - snapT > 70) { snapT = now; ghosts.unshift({ J: J, head: P.head, jaw: P.jaw, g: g, c: COL }); if (ghosts.length > 12) ghosts.pop(); }
    trail.push({ g: g, p: [J.head, J.hip, J.nw, J.nt] }); if (trail.length > 84) trail.shift();
    // Trace de la tête vue de dessus : avant-arrière (angle) et balancement latéral à chaque pas.
    headTrace.push({ th: th, z: (.35 + .3 * P.sway) * Math.sin(TAU * ph) + .12 * P.sway * Math.sin(swayT * 2.3) });
    if (headTrace.length > 90) headTrace.shift();
    render(P, J, L, th, valAt(SPD, s));
    hud(s, L);
    requestAnimationFrame(frame);
  }
  function start() { if (running || d.hidden || !inView) return; running = true; lastT = 0; requestAnimationFrame(frame); }
  function stop() { running = false; }

  /* Appel final : la figure mesurée d'aujourd'hui traverse le bas de la section, en chronophotographie. */
  var wcv = d.querySelector('[data-walker]');
  if (wcv && wcv.getContext) {
    var wctx = wcv.getContext('2d'), WW = 0, WH = 0, wdpr = 1, wph = .1, wg = 0, wprev = null, wlast = 0, wsnap = 0, wrun = false, wvis = false, wgh = [];
    var PW = STAGES[N];
    var wsize = function () {
      wdpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = wcv.getBoundingClientRect(); WW = r.width; WH = r.height;
      wcv.width = Math.round(WW * wdpr); wcv.height = Math.round(WH * wdpr); wctx.setTransform(wdpr, 0, 0, wdpr, 0, 0);
    };
    var wdraw = function () {
      var kc = ctx; ctx = wctx;
      ctx.clearRect(0, 0, WW, WH);
      var sc = WH * .74 / 1.77, gy = WH - 14, span = WW + 3 * sc, ox = (wg * sc) % span - sc;
      ctx.strokeStyle = ink(.14); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, Math.round(gy) + .5); ctx.lineTo(WW, Math.round(gy) + .5); ctx.stroke();
      for (var x = 0; x < WW; x += 24) { ctx.strokeStyle = ink(x % 96 === 0 ? .2 : .08); ctx.beginPath(); ctx.moveTo(x + .5, gy); ctx.lineTo(x + .5, gy + (x % 96 === 0 ? 7 : 3)); ctx.stroke(); }
      var J = pose(PW, wph, true), lw = Math.max(1.1, sc * .0068);
      for (var k = 7; k >= 1; k--) { var G = wgh[k]; if (G) drawFigure(G.J, PW.head, 0, ox - (wg - G.g) * sc, gy, sc, .42 * (1 - k / 8), lw * .8, false, JOY[k % 5]); }
      drawFigure(J, PW.head, 0, ox, gy, sc, .95, lw, true, HUE[N]);
      sensors(J, ox, gy, sc, .9);
      ctx = kc;
    };
    var wframe = function (now) {
      if (!wrun) return;
      var dt = wlast ? Math.min(.05, (now - wlast) / 1000) : 1 / 60; wlast = now;
      wph = wrap(wph + dt * PW.freq);
      var J = pose(PW, wph, true);
      if (wprev) { var c = contact(J), dx = wprev[c][0] - J[c][0]; if (dx > 0 && dx < .06) wg += dx; }
      wprev = J;
      if (now - wsnap > 90) { wsnap = now; wgh.unshift({ J: J, g: wg }); if (wgh.length > 9) wgh.pop(); }
      wdraw();
      requestAnimationFrame(wframe);
    };
    wsize();
    var wsc0 = WH * .74 / 1.77; if (wsc0 > 0) wg = (WW * .18 + wsc0) / wsc0;
    window.addEventListener('resize', function () { wsize(); if (!wrun) wdraw(); });
    if (reduce) { wdraw(); }
    else {
      var wgo = function () { if (wrun || !wvis || d.hidden) return; wrun = true; wlast = 0; requestAnimationFrame(wframe); };
      d.addEventListener('visibilitychange', function () { if (d.hidden) wrun = false; else wgo(); });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { wvis = en[0].isIntersecting; if (wvis) wgo(); else wrun = false; }).observe(wcv);
      else { wvis = true; wgo(); }
    }
  }

  if (reduce) {
    // Frise fixe : les cinq silhouettes côte à côte, avec les deux trajectoires et leurs cônes.
    sec.classList.add('k-evo--static');
    sec.setAttribute('data-chapter', '0');
    var foot = sec.querySelector('.k-evo__foot'); if (foot) foot.parentNode.insertBefore(cv, foot);
    items.forEach(function (li, k) { li.classList.toggle('is-on', k === N + 1); });
    var still = function () {
      size(); ctx.clearRect(0, 0, W, H);
      var lw = Math.max(1.15, lay.lsc * .0068);
      ground(W * .5, lay.gy, lay.lsc, 0, 0);
      ctx.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (var m = 0; m < 5; m++) {
        var Q = STAGES[LINE[m]], x = W * lay.slots[m], J = pose(Q, .12, true), aged = LINE[m] === 5;
        if (Q.cone) cone(J, x, lay.gy, lay.lsc, .85, headAngle(J), true);
        drawFigure(J, Q.head, Q.jaw, x, lay.gy, lay.lsc, aged ? .7 : 1, lw, true, HUE[LINE[m]]);
        ctx.fillStyle = rgb(aged ? BAD : HUE[LINE[m]], .95); caption(LINEUP[m] || '', x, lay.gy + 18);
      }
    };
    still();
    window.addEventListener('resize', still);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(still);
    return;
  }

  size();
  s = 0;
  window.addEventListener('resize', function () { size(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(size);
  d.addEventListener('visibilitychange', function () { if (d.hidden) stop(); else start(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; if (inView) start(); else stop(); }, { threshold: .4 }).observe(sec);
  } else { inView = true; start(); }
})();
