/* KŌMØ Motion — Prologue « Sept millions d'années pour apprendre à marcher » (08/12/2026).
   Une seule figure marche ; le défilement fait avancer le temps et la morphologie évolue :
   quadrupède, australopithèque, Homo erectus, Homo sapiens, chronophotographie (É.-J. Marey, 1882), mesure.
   Cinématique sagittale procédurale (hanche, genou, cheville, épaule, coude), cinématique inverse pour l'appui
   des mains, poses successives superposées et trajectoires des marqueurs, comme sur une plaque de Marey.
   Décembre 2026 : prologue deux fois plus court, une couleur par époque, une onde au sol à chaque attaque du talon.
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
  var SEP = lang === 'en' ? ',' : ' ', DEC = lang === 'en' ? '.' : ',';
  var R = Math.PI / 180, TAU = Math.PI * 2, MINUS = '−';
  var YEAR = Math.max(2026, new Date().getFullYear());

  var items = Array.prototype.slice.call(sec.querySelectorAll('[data-stage]'));
  var ticks = Array.prototype.slice.call(sec.querySelectorAll('[data-tick]'));
  var yearEl = sec.querySelector('[data-evo-year]'), unitEl = sec.querySelector('[data-evo-unit]');
  var barEl = sec.querySelector('[data-evo-bar]'), stagesEl = sec.querySelector('.k-evo__stages');
  var labels = items.slice(0, 6).map(function (li) { return li.getAttribute('data-label') || ''; });
  labels[5] = String(YEAR);
  if (ticks[5]) { var tl = ticks[5].querySelector('span'); if (tl) tl.textContent = String(YEAR); }
  var K_SPEED = sec.getAttribute('data-k-speed') || '', K_CAD = sec.getAttribute('data-k-cadence') || '', U_CAD = sec.getAttribute('data-u-cadence') || '';

  /* Morphologies. Unités : stature moderne ≈ 1,77 ; angles en degrés (0 = segment vertical).
     thigh/shank/foot : cuisse, jambe, pied · trunk/neck/head : tronc, cou, rayon du crâne · uarm/farm : bras, avant-bras + main
     lean : inclinaison du tronc · hipBase, hipAmp, kneeBase, kneeAmp : flexions de hanche et de genou · armAmp/elbow : balancier des bras
     support : appui des mains au sol (1 = quadrupède) · headFwd : port de tête · jaw : prognathisme
     freq : cycles de marche par seconde · strobe/trace/marker : rendu chronophotographique, trajectoires, capteurs. */
  var KEYS = ['thigh', 'shank', 'foot', 'trunk', 'neck', 'head', 'uarm', 'farm', 'lean', 'hipBase', 'hipAmp', 'kneeBase', 'kneeAmp',
    'armAmp', 'elbow', 'support', 'headFwd', 'jaw', 'freq', 'strobe', 'trace', 'marker'];
  function M(a) { var o = {}; for (var i = 0; i < KEYS.length; i++) o[KEYS[i]] = a[i]; return o; }
  var STAGES = [
    M([.32, .30, .19, .50, .07, .085, .41, .56, 52, 8, 20, 22, 32, 0, 10, 1, -28, 1, 1.15, .55, 0, 0]),
    M([.27, .25, .16, .40, .06, .085, .26, .33, 8, 8, 18, 12, 52, 14, 18, 0, 6, .55, 1.2, .5, 0, 0]),
    M([.44, .43, .20, .50, .09, .100, .30, .41, 3, 8, 20, 4, 60, 20, 16, 0, 6, .25, .95, .5, .2, 0]),
    M([.43, .43, .20, .52, .10, .110, .31, .42, 2, 8, 20, 3, 60, 20, 18, 0, 2, 0, .93, .5, .3, 0]),
    M([.43, .43, .20, .52, .10, .110, .31, .42, 2, 8, 20, 3, 60, 20, 18, 0, 2, 0, .93, 1, .65, 0]),
    M([.43, .43, .20, .52, .10, .110, .31, .42, 1, 8, 20, 3, 60, 20, 18, 0, 0, 0, .93, .38, 1, 1])
  ];
  var LINE = [0, 1, 2, 3, 5];
  var YA = [7e6, 3.2e6, 1.9e6, 3e5, YEAR - 1882, 0];

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function wrap(x) { return x - Math.floor(x); }
  function bump(x, c, w) { var u = x - c; u -= Math.round(u); return Math.exp(-u * u / (2 * w * w)); }
  // Palier puis morphose : chaque époque reste lisible avant de se transformer.
  function ease(x) { var t = clamp((x - .12) / .76, 0, 1); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { var o = {}; for (var i = 0; i < KEYS.length; i++) o[KEYS[i]] = lerp(a[KEYS[i]], b[KEYS[i]], t); return o; }
  function paramsAt(s) {
    if (s >= 5) return STAGES[5];
    var i = Math.floor(s); return mix(STAGES[i], STAGES[i + 1], ease(s - i));
  }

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
  function pose(P, ph) {
    var n = leg(P, ph), f = leg(P, wrap(ph + .5));
    var hy = -Math.min(n.h[1], n.t[1], f.h[1], f.t[1]);
    var up = function (p) { return [p[0], p[1] + hy]; };
    var J = { hip: [0, hy], nk: up(n.k), na: up(n.a), nh: up(n.h), nt: up(n.t), fk: up(f.k), fa: up(f.a), fh: up(f.h), ft: up(f.t) };
    var L = P.lean * R, S = [P.trunk * Math.sin(L), hy + P.trunk * Math.cos(L)], nA = (P.lean + P.headFwd) * R;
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
      cx: mob || stat ? W * .5 : W * .66,
      gy: stat ? H * .8 : mob ? H * .82 : H * .78,
      sc: (mob ? Math.min(H * .42, W * .9) : Math.min(H * .5, W * .36)) / 1.77,
      lsc: (stat ? Math.min(H * .62, W * .17) : mob ? Math.min(H * .24, W * .5) : Math.min(H * .34, W * .2)) / 1.77,
      slots: mob || stat ? [.12, .31, .5, .69, .88] : [.44, .56, .68, .8, .92]
    };
    if (mob && !stat && stagesEl) {
      // Sur mobile, la figure se loge sous le texte le plus long.
      var top = stagesEl.getBoundingClientRect().bottom - r.top + 18;
      lay.sc = Math.max(70, Math.min(lay.sc, (lay.gy - top) / 1.77));
    }
  }

  /* Couleurs : une par époque (corail, soleil, rose, ciel, blanc de Marey, turquoise d'aujourd'hui). */
  var HUE = [[255, 122, 97], [255, 190, 72], [255, 155, 181], [127, 176, 255], [246, 242, 236], [61, 219, 200]];
  var JOY = [HUE[0], HUE[1], HUE[2], HUE[3], HUE[5]], WHITE = [246, 242, 236];
  function rgb(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a.toFixed(3) + ')'; }
  function mixc(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
  function hueAt(s) { if (s >= 5) return HUE[5]; var i = Math.floor(s); return mixc(HUE[i], HUE[i + 1], ease(s - i)); }

  /* Dessin */
  function ink(a) { return rgb(WHITE, a); }
  function drawFigure(J, headR, jaw, ox, gy, sc, a, lw, dots, col) {
    var C = col || WHITE, ink = function (al) { return rgb(C, al); };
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
  function ground(ox, gy, sc, g, a) {
    ctx.strokeStyle = ink(.22); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, Math.round(gy) + .5); ctx.lineTo(W, Math.round(gy) + .5); ctx.stroke();
    var step = .25, k0 = Math.floor((g - ox / sc) / step) - 1, k1 = Math.ceil((g + (W - ox) / sc) / step) + 1;
    ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (var k = k0; k <= k1; k++) {
      var x = Math.round(ox + (k * step - g) * sc) + .5, major = k % 4 === 0;
      ctx.strokeStyle = ink((major ? .28 : .12) * (.35 + .65 * a));
      ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, gy + (major ? 9 : 4)); ctx.stroke();
      if (major && k >= 0 && !lay.mob && a > .02) { ctx.fillStyle = ink(.24 * a); ctx.fillText(k / 4 + ' m', x, gy + 14); }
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
  function sensors(J, ph, ox, gy, sc, a, noPlate) {
    var X = function (p) { return ox + p[0] * sc; }, Y = function (p) { return gy - p[1] * sc; };
    // Plateforme de force sous la figure.
    var pw = noPlate ? 0 : .62 * sc;
    if (pw) {
      ctx.fillStyle = 'rgba(61,219,200,' + (.12 * a).toFixed(3) + ')';
      ctx.fillRect(ox - pw, gy + 1, pw * 2, 7);
      ctx.strokeStyle = 'rgba(61,219,200,' + (.6 * a).toFixed(3) + ')'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(ox - pw, Math.round(gy) + .5); ctx.lineTo(ox + pw, Math.round(gy) + .5); ctx.stroke();
    }
    // Force de réaction du sol : double bosse verticale, freinage puis propulsion.
    [[ph, 'n'], [wrap(ph + .5), 'f']].forEach(function (e) {
      var q = e[0] / .62; if (q >= 1) return;
      var F = Math.max(0, .95 * Math.sin(Math.PI * q) + .22 * Math.sin(3 * Math.PI * q));
      var h = J[e[1] + 'h'], t = J[e[1] + 't'], px = lerp(h[0], t[0], Math.min(1, q * 1.1));
      var fx = -.2 * Math.cos(Math.PI * q) * F, L = .5;
      var x0 = ox + px * sc, y0 = gy, x1 = x0 + fx * L * sc, y1 = gy - F * L * sc;
      ctx.strokeStyle = 'rgba(255,190,72,' + (.95 * a).toFixed(3) + ')'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      var ang = Math.atan2(y1 - y0, x1 - x0), hl = 7;
      ctx.beginPath(); ctx.moveTo(x1, y1);
      ctx.lineTo(x1 - hl * Math.cos(ang - .45), y1 - hl * Math.sin(ang - .45));
      ctx.moveTo(x1, y1); ctx.lineTo(x1 - hl * Math.cos(ang + .45), y1 - hl * Math.sin(ang + .45)); ctx.stroke();
    });
    // Marqueurs de capture du mouvement.
    ctx.save();
    ctx.shadowColor = 'rgba(61,219,200,.9)'; ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(61,219,200,' + a.toFixed(3) + ')';
    [J.head, J.sh, J.ne, J.nw, J.hip, J.nk, J.na, J.nt].forEach(function (p) { ctx.beginPath(); ctx.arc(X(p), Y(p), 3.2, 0, TAU); ctx.fill(); });
    ctx.restore();
  }
  function tags(J, ox, gy, sc, a) {
    if (a < .02) return;
    var x = ox + .42 * sc, hx = ox + J.hip[0] * sc, hy = gy - J.hip[1] * sc, y = gy - 1.5 * sc;
    ctx.strokeStyle = ink(.3 * a); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(hx + 6, hy); ctx.lineTo(x - 10, hy); ctx.lineTo(x - 10, y - 12); ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    var rows = [[K_SPEED, '1' + DEC + '24', 'm/s'], [K_CAD, '112', U_CAD]];
    for (var i = 0; i < 2; i++) {
      var yy = y + i * 46;
      ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace'; ctx.fillStyle = rgb(HUE[1], .85 * a);
      ctx.fillText(rows[i][0].toUpperCase(), x, yy);
      ctx.font = '300 22px Manrope, sans-serif'; ctx.fillStyle = ink(a);
      ctx.fillText(rows[i][1], x, yy + 24);
      var w = ctx.measureText(rows[i][1]).width;
      ctx.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace'; ctx.fillStyle = ink(.6 * a);
      ctx.fillText(rows[i][2], x + w + 6, yy + 24);
    }
  }

  /* Horloge et texte */
  function group(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, SEP); }
  function yearsAgo(s) {
    if (s >= 5) return 0;
    var i = Math.floor(s), f = ease(s - i);
    return Math.exp(lerp(Math.log(YA[i] + 1), Math.log(YA[i + 1] + 1), f)) - 1;
  }
  var active = -1, lastClock = '';
  function hud(s, L) {
    var i = Math.floor(Math.min(s, 4.999)), idx = s >= 5 ? (L > .5 ? 6 : 5) : i + (ease(s - i) > .5 ? 1 : 0);
    if (idx !== active) {
      active = idx;
      items.forEach(function (li, k) { li.classList.toggle('is-on', k === idx); });
      ticks.forEach(function (t, k) { t.classList.toggle('is-on', k <= Math.min(idx, 5)); });
      sec.setAttribute('data-active', String(idx));
    }
    var ya = yearsAgo(s), txt, unit;
    if (ya >= 9999.5) { var q = ya >= 1e6 ? 1e4 : ya >= 1e5 ? 1e3 : 10; txt = MINUS + group(Math.round(ya / q) * q); unit = true; }
    else { var y = YEAR - Math.round(ya); txt = y < 0 ? MINUS + (-y) : String(y); unit = false; }
    if (txt !== lastClock && yearEl) { lastClock = txt; yearEl.textContent = txt; if (unitEl) unitEl.style.opacity = unit ? '' : '0'; }
    if (barEl) barEl.style.setProperty('--p', (Math.min(s, 5) / 5).toFixed(4));
  }

  /* Boucle */
  var ph = 0, g = 0, prevJ = null, s = 0, lastT = 0, snapT = 0, ghosts = [], trail = [], running = false, inView = false;
  var nowT = 0, ripples = [], COL = HUE[0];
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
  function target() {
    var r = sec.getBoundingClientRect(), span = r.height - window.innerHeight;
    return Math.min(6, clamp(span > 0 ? -r.top / span : 0, 0, 1) * 6.4);
  }
  function render(P, J, L) {
    ctx.clearRect(0, 0, W, H);
    var ox = lerp(lay.cx, W * lay.slots[4], L), sc = lerp(lay.sc, lay.lsc, L), gy = lay.gy, lw = Math.max(1.4, sc * .0078);
    // Halo de l'époque, qui suit la figure.
    var hx = lerp(ox, W * .5, L), hy = gy - .9 * sc, hr = Math.max(W, H) * .55, hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr);
    hg.addColorStop(0, rgb(COL, .2)); hg.addColorStop(.45, rgb(COL, .06)); hg.addColorStop(1, rgb(COL, 0));
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
    ground(ox, gy, sc, g, 1 - L);
    if (L < 1) drawRipples(ox, gy, sc, 1 - L);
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
        var Q = STAGES[LINE[m]], Jm = pose(Q, ph), xm = lerp(ox, W * lay.slots[m], L);
        drawFigure(Jm, Q.head, Q.jaw, xm, gy, sc, L * (.72 + .07 * m), lw, true, HUE[LINE[m]]);
        ctx.fillStyle = rgb(HUE[LINE[m]], .9 * la); ctx.fillText(labels[LINE[m]] || '', xm, gy + 18);
      }
      ctx.fillStyle = rgb(HUE[5], la); ctx.fillText(labels[5], ox, gy + 18);
    }
    drawFigure(J, P.head, P.jaw, ox, gy, sc, 1, lw, true, COL);
    if (P.marker > .01) { sensors(J, ph, ox, gy, sc, P.marker); tags(J, ox, gy, sc, P.marker * (1 - L)); }
  }
  function frame(now) {
    if (!running) return;
    var dt = lastT ? Math.min(.05, (now - lastT) / 1000) : 1 / 60; lastT = now;
    var tg = target();
    s += (tg - s) * Math.min(1, dt * 9);
    if (Math.abs(tg - s) < 1e-4) s = tg;
    var P = paramsAt(s), L = s > 5 ? ease(s - 5) : 0, ph0 = ph;
    nowT = now; COL = hueAt(s);
    ph = wrap(ph + dt * P.freq);
    var J = pose(P, ph);
    // Attaque du talon : jambe proche au passage de la phase 0, jambe éloignée à 0,5.
    var strike = ph < ph0 ? 'nh' : (ph0 < .5 && ph >= .5 ? 'fh' : '');
    if (strike && L < .98) { ripples.push({ x: g + J[strike][0], t: now, c: COL }); if (ripples.length > 8) ripples.shift(); }
    if (prevJ) { var c = contact(J), dx = prevJ[c][0] - J[c][0]; if (dx > 0 && dx < .06) g += dx; }
    prevJ = J;
    if (now - snapT > 70) { snapT = now; ghosts.unshift({ J: J, head: P.head, jaw: P.jaw, g: g, c: COL }); if (ghosts.length > 12) ghosts.pop(); }
    trail.push({ g: g, p: [J.head, J.hip, J.nw, J.nt] }); if (trail.length > 84) trail.shift();
    render(P, J, L);
    hud(s, L);
    requestAnimationFrame(frame);
  }
  function start() { if (running || d.hidden || !inView) return; running = true; lastT = 0; requestAnimationFrame(frame); }
  function stop() { running = false; }

  /* Appel final : la figure mesurée d'aujourd'hui traverse le bas de la section, en chronophotographie. */
  var wcv = d.querySelector('[data-walker]');
  if (wcv && wcv.getContext) {
    var wctx = wcv.getContext('2d'), WW = 0, WH = 0, wdpr = 1, wph = .1, wg = 0, wprev = null, wlast = 0, wsnap = 0, wrun = false, wvis = false, wgh = [];
    var P5 = STAGES[5];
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
      var J = pose(P5, wph), lw = Math.max(1.1, sc * .0068);
      for (var k = 7; k >= 1; k--) { var G = wgh[k]; if (G) drawFigure(G.J, P5.head, 0, ox - (wg - G.g) * sc, gy, sc, .42 * (1 - k / 8), lw * .8, false, JOY[k % 5]); }
      drawFigure(J, P5.head, 0, ox, gy, sc, .95, lw, true, HUE[5]);
      sensors(J, wph, ox, gy, sc, .9, true);
      ctx = kc;
    };
    var wframe = function (now) {
      if (!wrun) return;
      var dt = wlast ? Math.min(.05, (now - wlast) / 1000) : 1 / 60; wlast = now;
      wph = wrap(wph + dt * P5.freq);
      var J = pose(P5, wph);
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
    // Frise fixe : les cinq silhouettes côte à côte, toutes les étapes lisibles.
    sec.classList.add('k-evo--static');
    var foot = sec.querySelector('.k-evo__foot'); if (foot) foot.parentNode.insertBefore(cv, foot);
    items.forEach(function (li) { li.classList.add('is-on'); });
    var still = function () {
      size(); ctx.clearRect(0, 0, W, H);
      var lw = Math.max(1.15, lay.lsc * .0068);
      ground(W * .5, lay.gy, lay.lsc, 0, 0);
      ctx.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (var m = 0; m < 5; m++) {
        var Q = STAGES[LINE[m]], x = W * lay.slots[m], J = pose(Q, .12);
        drawFigure(J, Q.head, Q.jaw, x, lay.gy, lay.lsc, 1, lw, true, HUE[LINE[m]]);
        ctx.fillStyle = rgb(HUE[LINE[m]], .95); ctx.fillText(labels[LINE[m]] || '', x, lay.gy + 18);
      }
    };
    still();
    window.addEventListener('resize', still);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(still);
    return;
  }

  size();
  s = target();
  window.addEventListener('resize', function () { size(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(size);
  d.addEventListener('visibilitychange', function () { if (d.hidden) stop(); else start(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; if (inView) start(); else stop(); }, { rootMargin: '120px 0px' }).observe(sec);
  } else { inView = true; start(); }
})();
