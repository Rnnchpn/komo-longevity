/* KŌMØ Dental — séquence d'ouverture pilotée par le défilement, en-tête, apparitions.
   Gros plan sur l'émail → arcade → la ligne du sourire devient la courbe de vie des dents → ECG → signature.
   Toute la géométrie est calculée au build (page.mjs) ; ce script ne fait qu'interpoler. Aucune dépendance. */
(function () {
  'use strict';
  var d = document, w = window;
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  // En-tête : clair sur les sections sombres, sinon verre dépoli.
  var header = d.querySelector('[data-header]');
  var darks = Array.prototype.slice.call(d.querySelectorAll('.dx-seq, .dx-dark, .dx-footer'));
  function updateHeader() {
    if (!header) return;
    var mid = 32, dark = false;
    for (var i = 0; i < darks.length; i++) {
      var r = darks[i].getBoundingClientRect();
      // Au gros plan, l'écran est couvert d'émail clair : l'en-tête reste en verre dépoli.
      if (r.top <= mid && r.bottom >= mid) { dark = !darks[i].classList.contains('is-enamel'); break; }
    }
    header.classList.toggle('is-dark', dark);
  }

  // Apparitions.
  var reveals = d.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in w && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    Array.prototype.forEach.call(reveals, function (el) { ro.observe(el); });
  } else Array.prototype.forEach.call(reveals, function (el) { el.classList.add('is-in'); });

  // Séquence.
  var seq = d.querySelector('[data-seq]');
  if (!seq) { w.addEventListener('scroll', updateHeader, { passive: true }); updateHeader(); return; }
  var svg = seq.querySelector('[data-svg]'), teeth = seq.querySelector('[data-teeth]'), line = seq.querySelector('[data-line]');
  var axes = seq.querySelector('[data-axes]'), intro = seq.querySelector('[data-intro]'), tag = seq.querySelector('[data-tag]');
  var figs = seq.querySelectorAll('[data-fig]'), hint = seq.querySelector('[data-hint]'), bar = seq.querySelector('[data-bar]');
  var L = JSON.parse(seq.querySelector('[data-lines]').textContent);
  var N = L.smile.length;
  line.setAttribute('pathLength', '1');
  line.style.strokeDasharray = '1 1';

  // Cadrages (repère 1600 × 900) : gros plan sur l'incisive centrale, arcade, graphique.
  // En portrait, l'arcade est cadrée sur le bloc incisivo-canin et le graphique au plus près des axes.
  var R = {
    macro: { x: 814, y: 509, w: 112, h: 71 }, macroP: { x: 809, y: 509, w: 72, h: 71 },
    arch: { x: 250, y: 250, w: 1100, h: 600 }, archP: { x: 530, y: 330, w: 540, h: 400 },
    graph: { x: 120, y: 240, w: 1400, h: 580 }, graphP: { x: 140, y: 250, w: 1290, h: 560 }
  };
  var cams = {};
  function fit(r, slice) {
    var b = svg.getBoundingClientRect(), a = (b.width || 1) / (b.height || 1), ra = r.w / r.h, vw, vh;
    if (slice ? a > ra : a < ra) { vw = r.w; vh = r.w / a; } else { vh = r.h; vw = r.h * a; }
    return { x: r.x + r.w / 2 - vw / 2, y: r.y + r.h / 2 - vh / 2, w: vw, h: vh };
  }
  function computeCams() {
    var b = svg.getBoundingClientRect(), port = (b.width || 1) / (b.height || 1) < 0.8;
    cams.macro = fit(port ? R.macroP : R.macro, true); cams.arch = fit(port ? R.archP : R.arch, false); cams.graph = fit(port ? R.graphP : R.graph, false);
  }
  function mix(a, b, t) {
    // Taille interpolée en échelle logarithmique (zoom régulier), centre interpolé linéairement.
    var cw = Math.exp(lerp(Math.log(a.w), Math.log(b.w), t)), k = cw / lerp(a.w, b.w, t);
    var cx = lerp(a.x + a.w / 2, b.x + b.w / 2, t), cy = lerp(a.y + a.h / 2, b.y + b.h / 2, t), ch = lerp(a.h, b.h, t) * k;
    return { x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch };
  }
  function pathOf(t1, t2) {
    var s = 'M', i, x, y;
    for (i = 0; i < N; i++) {
      x = lerp(L.smile[i][0], L.life[i][0], t1); y = lerp(L.smile[i][1], L.life[i][1], t1);
      if (t2 > 0) { x = lerp(x, L.ecg[i][0], t2); y = lerp(y, L.ecg[i][1], t2); }
      s += (i ? 'L' : '') + x.toFixed(1) + ',' + y.toFixed(1);
    }
    return s;
  }

  if (reduce) {
    // Mouvement réduit : une image fixe, le gros plan sur l'émail, sans zoom ni morphose.
    seq.classList.add('is-static');
    computeCams();
    var g = cams.macro; svg.setAttribute('viewBox', [g.x, g.y, g.w, g.h].map(function (v) { return v.toFixed(2); }).join(' '));
    teeth.style.setProperty('--peri', '1');
    w.addEventListener('scroll', updateHeader, { passive: true }); updateHeader();
    return;
  }

  var lastFig = -1, lastM = '', ticking = false;
  function frame() {
    ticking = false;
    var r = seq.getBoundingClientRect(), vh = w.innerHeight || 1;
    var p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);

    // Caméra : gros plan → arcade → graphique.
    var zp = ease(clamp((p - 0.04) / 0.38, 0, 1)), gp = ease(clamp((p - 0.5) / 0.18, 0, 1));
    var cam = gp > 0 ? mix(cams.arch, cams.graph, gp) : mix(cams.macro, cams.arch, zp);
    svg.setAttribute('viewBox', cam.x.toFixed(2) + ' ' + cam.y.toFixed(2) + ' ' + cam.w.toFixed(2) + ' ' + cam.h.toFixed(2));
    var zoom = cams.arch.w / cam.w;
    teeth.style.setProperty('--peri', clamp((zoom - 2.2) / 3, 0, 1).toFixed(3));
    teeth.style.opacity = (1 - 0.93 * ease(clamp((p - 0.5) / 0.1, 0, 1)) - 0.04 * clamp((p - 0.8) / 0.1, 0, 1)).toFixed(3);
    seq.classList.toggle('is-enamel', zp < 0.42);

    // La ligne : apparition sur le bord des dents, puis courbe de vie, puis ECG.
    var lp = clamp((p - 0.4) / 0.1, 0, 1), m1 = ease(clamp((p - 0.54) / 0.14, 0, 1)), m2 = ease(clamp((p - 0.78) / 0.1, 0, 1));
    line.style.opacity = lp > 0 ? '1' : '0';
    line.style.strokeDashoffset = (1 - ease(lp)).toFixed(4);
    var key = m1.toFixed(3) + '|' + m2.toFixed(3);
    if (key !== lastM) { line.setAttribute('d', pathOf(m1, m2)); lastM = key; }
    axes.style.opacity = (clamp((p - 0.62) / 0.06, 0, 1) * (1 - clamp((p - 0.77) / 0.05, 0, 1))).toFixed(3);

    // Textes.
    intro.classList.toggle('is-off', p > 0.12);
    var fi = p < 0.22 ? 0 : p < 0.52 ? 1 : p < 0.84 ? 2 : 3;
    if (fi !== lastFig) { Array.prototype.forEach.call(figs, function (f, i) { f.classList.toggle('is-on', i === fi); }); lastFig = fi; }
    tag.classList.toggle('is-on', p > 0.87);
    seq.classList.toggle('is-live', p > 0.9);
    if (hint) hint.style.opacity = p > 0.03 ? '0' : '1';
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    updateHeader();
  }
  function onScroll() { if (!ticking) { ticking = true; w.requestAnimationFrame(frame); } }
  computeCams();
  frame();
  w.addEventListener('scroll', onScroll, { passive: true });
  w.addEventListener('resize', function () { computeCams(); lastM = ''; onScroll(); });
})();
