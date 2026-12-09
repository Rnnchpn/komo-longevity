/* KŌMØ Motion — interactions du « laboratoire du mouvement » (07/12/2026). Aucune dépendance. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lang = root.lang || 'fr';
  var dec = lang === 'en' ? '.' : ',';
  var nb = ' ';
  function fmt(n, digits) { return n.toFixed(digits).replace('.', dec); }
  var io = 'IntersectionObserver' in window;

  /* En-tête : fond translucide au défilement, texte clair au-dessus des sections sombres, progression de lecture. */
  var header = d.querySelector('[data-header]');
  var progress = d.querySelector('[data-progress]');
  var darkEls = Array.prototype.slice.call(d.querySelectorAll('.k-hero, .k-evo, .k-dark, .k-footer'));
  function headerState() {
    if (!header) return;
    header.classList.toggle('is-solid', window.scrollY > 8);
    var probe = header.offsetHeight / 2, dark = false;
    for (var i = 0; i < darkEls.length; i++) {
      var r = darkEls[i].getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) { dark = true; break; }
    }
    header.classList.toggle('is-dark', dark);
    if (progress) {
      var max = d.documentElement.scrollHeight - window.innerHeight;
      progress.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
    }
  }

  /* Menu mobile */
  var btn = d.querySelector('[data-menu]'), sheet = d.querySelector('[data-sheet]');
  function setMenu(open) {
    if (!btn || !sheet) return;
    if (open) {
      sheet.hidden = false;
      requestAnimationFrame(function () { root.classList.add('k-menu-open'); });
      var first = sheet.querySelector('a'); if (first) setTimeout(function () { first.focus(); }, 60);
    } else {
      root.classList.remove('k-menu-open');
      setTimeout(function () { if (!root.classList.contains('k-menu-open')) sheet.hidden = true; }, 460);
    }
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (btn) btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
  if (sheet) sheet.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('k-menu-open')) { setMenu(false); btn.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 900 && root.classList.contains('k-menu-open')) setMenu(false); });

  /* Déclaration : les mots s'éclairent au fil de la lecture. */
  var statement = d.querySelector('[data-statement]');
  var words = statement ? statement.querySelectorAll('.w') : [];
  function statementState() {
    if (!statement || reduce) return;
    var r = statement.getBoundingClientRect(), vh = window.innerHeight;
    if (r.top > vh * 1.2) { if (statement.k !== 1) { statement.k = 1; for (var j = 0; j < words.length; j++) words[j].style.setProperty('--o', '1'); } return; }
    statement.k = 0;
    var p = (vh * 0.82 - r.top) / (r.height + vh * 0.3);
    p = Math.max(0, Math.min(1, p));
    var lit = p * words.length * 1.1;
    for (var i = 0; i < words.length; i++) {
      var o = 0.16 + 0.84 * Math.max(0, Math.min(1, lit - i));
      words[i].style.setProperty('--o', o.toFixed(3));
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; headerState(); statementState(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  headerState(); statementState();

  /* Navigation : section en cours soulignée. */
  var navLinks = d.querySelectorAll('[data-nav]');
  if (io && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('data-nav')] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('is-here'); });
        var a = byId[en.target.id]; if (a) a.classList.add('is-here');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(byId).forEach(function (id) { var s = d.getElementById(id); if (s) so.observe(s); });
    var heroEl = d.querySelector('[data-hero]'); if (heroEl) so.observe(heroEl);
  }

  /* Apparitions liées au contenu (frise, trajectoire, côte, photo, preuves, règles). */
  var reveals = d.querySelectorAll('[data-reveal]');
  if (io && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); } });
    }, { threshold: 0.25 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Scène des mesures : le visuel suit le texte lu. */
  // .k-stage : le prologue utilise aussi data-stage sur ses étapes, qu'il ne faut pas prendre pour la scène.
  var stage = d.querySelector('.k-stage[data-stage]');
  var panels = d.querySelectorAll('[data-panel]');
  if (stage && panels.length) {
    var vis = stage.querySelectorAll('[data-vis]'), dots = stage.querySelectorAll('[data-dot]'), current = 0;
    var show = function (i) {
      if (i === current) return; current = i;
      vis.forEach(function (v, k) { v.classList.toggle('is-on', k === i); });
      dots.forEach(function (v, k) { v.classList.toggle('is-on', k === i); });
    };
    if (io) {
      var po = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) show(+en.target.getAttribute('data-panel')); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      panels.forEach(function (p) { po.observe(p); });
    }
  }
  var inline = d.querySelectorAll('[data-vis-inline]');
  if (io && !reduce) {
    var vo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-on'); vo.unobserve(en.target); } });
    }, { threshold: 0.35 });
    inline.forEach(function (el) { vo.observe(el); });
  } else {
    inline.forEach(function (el) { el.classList.add('is-on'); });
  }

  /* Hero : entrée orchestrée. */
  var hero = d.querySelector('[data-hero]');
  if (hero) {
    var start = function () { hero.classList.add('is-in'); };
    if (d.fonts && d.fonts.ready) { Promise.race([d.fonts.ready, new Promise(function (r) { setTimeout(r, 450); })]).then(start); } else { setTimeout(start, 60); }
  }

  /* ── Effets d'interface (pointeur fin uniquement, jamais en mouvement réduit) ───────────── */
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Hero : la scène suit doucement le pointeur ; ses animations s'arrêtent hors écran. */
  if (hero) {
    if (io) new IntersectionObserver(function (en) { hero.classList.toggle('is-off', !en[0].isIntersecting); }).observe(hero);
    var cam = hero.querySelector('[data-cam]');
    if (cam && fine && !reduce) {
      var tx = 0, ty = 0, cx = 0, cy = 0, camRaf = 0;
      var camStep = function () {
        cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
        cam.style.setProperty('--px', cx.toFixed(3)); cam.style.setProperty('--py', cy.toFixed(3));
        camRaf = Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(camStep) : 0;
      };
      var camGo = function () { if (!camRaf) camRaf = requestAnimationFrame(camStep); };
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2; camGo();
      });
      hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; camGo(); });
    }
  }

  /* Titres : les mots montent de leur ligne de base à l'apparition. */
  if (io && !reduce) {
    var heads = d.querySelectorAll('main .k-h2');
    var ho = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); ho.unobserve(en.target); } });
    }, { threshold: 0.3 });
    Array.prototype.forEach.call(heads, function (h) {
      var walker = d.createTreeWalker(h, NodeFilter.SHOW_TEXT, null), nodes = [], node, i = 0;
      while ((node = walker.nextNode())) { if (!(node.parentNode.closest && node.parentNode.closest('.k-sr'))) nodes.push(node); }
      nodes.forEach(function (tn) {
        var frag = d.createDocumentFragment();
        tn.nodeValue.split(/([ \t\n]+)/).forEach(function (part) {
          if (!part) return;
          if (/^[ \t\n]+$/.test(part)) { frag.appendChild(d.createTextNode(part)); return; }
          var outer = d.createElement('span'), inner = d.createElement('span');
          outer.className = 'k-wd'; inner.textContent = part; inner.style.setProperty('--i', i++);
          outer.appendChild(inner); frag.appendChild(outer);
        });
        tn.parentNode.replaceChild(frag, tn);
      });
      h.classList.add('k-words');
      ho.observe(h);
    });
  }

  /* Compteurs : les chiffres entiers défilent jusqu'à leur valeur. */
  var counters = d.querySelectorAll('[data-count]');
  function countUp(el, delay) {
    var end = +el.getAttribute('data-count'), dur = 1500, t0 = 0;
    if (!(end > 0)) return;
    setTimeout(function () {
      var step = function (now) {
        if (!t0) t0 = now;
        var x = Math.min(1, (now - t0) / dur), e = x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
        el.textContent = String(Math.round(end * e));
        if (x < 1) requestAnimationFrame(step);
      };
      el.textContent = '0'; requestAnimationFrame(step);
    }, delay || 0);
  }
  if (io && !reduce && counters.length) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        co.unobserve(en.target);
        countUp(en.target, en.target.closest('[data-hero]') ? 550 : 0);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  if (fine && !reduce) {
    /* Réticule : un viseur d'instrument suit le pointeur ; il s'ouvre sur les liens, se croise sur les figures. */
    var cur = d.createElement('div');
    cur.className = 'k-cursor'; cur.setAttribute('aria-hidden', 'true'); cur.innerHTML = '<i></i>';
    d.body.appendChild(cur);
    var mx = -100, my = -100, kx = -100, ky = -100, craf = 0;
    var follow = function () {
      kx += (mx - kx) * 0.24; ky += (my - ky) * 0.24;
      cur.style.transform = 'translate3d(' + kx.toFixed(1) + 'px,' + ky.toFixed(1) + 'px,0)';
      craf = Math.abs(mx - kx) + Math.abs(my - ky) > 0.2 ? requestAnimationFrame(follow) : 0;
    };
    d.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (!cur.classList.contains('is-on')) {
        // Chrome émet des déplacements fictifs au défilement : on attend un vrai mouvement.
        if (!e.movementX && !e.movementY) return;
        kx = e.clientX; ky = e.clientY; cur.classList.add('is-on');
      }
      mx = e.clientX; my = e.clientY;
      var t = e.target && e.target.closest ? e.target : null;
      cur.classList.toggle('is-link', !!(t && t.closest('a, button, summary, label, select, [role="button"]')));
      cur.classList.toggle('is-scope', !!(t && !t.closest('a, button') && t.closest('.k-hero__media, .k-panel__vis, .k-stage, .k-traj, .k-coast, .k-evo__pin, .k-photo, .k-passport')));
      cur.classList.toggle('is-text', !!(t && t.closest('input, textarea')));
      if (!craf) craf = requestAnimationFrame(follow);
    }, { passive: true });
    d.documentElement.addEventListener('mouseleave', function () { cur.classList.remove('is-on'); });
    d.addEventListener('mousedown', function () { cur.classList.add('is-down'); });
    d.addEventListener('mouseup', function () { cur.classList.remove('is-down'); });

    /* Boutons magnétiques. */
    Array.prototype.forEach.call(d.querySelectorAll('.k-btn'), function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });

    /* Hero : la console s'incline vers le pointeur, une lueur le suit. */
    var heroBox = d.querySelector('[data-hero]'), consoleBox = d.querySelector('.k-console');
    if (heroBox && consoleBox) {
      heroBox.addEventListener('pointermove', function (e) {
        var r = heroBox.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
        heroBox.style.setProperty('--mx', (nx * 100).toFixed(1) + '%'); heroBox.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
        if (heroBox.classList.contains('is-in')) consoleBox.classList.add('is-tilt'), consoleBox.style.transform = 'perspective(1600px) rotateY(' + ((nx - 0.5) * 6).toFixed(2) + 'deg) rotateX(' + ((0.5 - ny) * 5).toFixed(2) + 'deg)';
      });
      heroBox.addEventListener('pointerleave', function () { consoleBox.style.transform = ''; });
    }
  }

  /* ── Décembre 2026 : apparitions en cascade, halo sous le pointeur, cartes inclinées, onde au clic, bandeaux. ── */
  if (io && !reduce) {
    var cascade = d.querySelectorAll('.k-step, .k-price, .k-venue, .k-faq details, .k-list li, .k-prio li, .k-founder__text > *, .k-blocks .k-block, .k-facts .k-fact, .k-prices__foot, .k-specs > div');
    var cso = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; el.classList.add('is-in'); cso.unobserve(el);
        setTimeout(function () { el.classList.add('is-done'); }, 1500);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    Array.prototype.forEach.call(cascade, function (el) {
      if (el.closest('[data-hero]')) { el.classList.add('k-rv'); el.style.setProperty('--rv', 4 + Array.prototype.indexOf.call(el.parentNode.children, el)); cso.observe(el); return; }
      var i = 0, q = el; while ((q = q.previousElementSibling)) i++;
      el.classList.add('k-rv'); el.style.setProperty('--rv', Math.min(i, 6)); cso.observe(el);
    });
  }
  if (!reduce) {
    d.addEventListener('pointerdown', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.k-btn') : null; if (!b) return;
      var r = b.getBoundingClientRect(), z = Math.max(r.width, r.height) * 2.4, k = d.createElement('span');
      k.className = 'k-ripple'; k.style.width = k.style.height = z + 'px';
      k.style.left = (e.clientX - r.left - z / 2).toFixed(1) + 'px'; k.style.top = (e.clientY - r.top - z / 2).toFixed(1) + 'px';
      b.appendChild(k); setTimeout(function () { if (k.parentNode) k.parentNode.removeChild(k); }, 800);
    });
    /* Bandeaux : ils accélèrent et se penchent avec la vitesse de défilement. */
    var rib = d.querySelector('[data-ribbons]');
    if (rib) {
      var tracks = rib.querySelectorAll('.k-ribbon__track'), rvis = !io, lastY = window.scrollY, sk = 0, rraf = 0;
      var anims = function () { var a = []; Array.prototype.forEach.call(tracks, function (t) { if (t.getAnimations) a = a.concat(t.getAnimations()); }); return a; };
      var settle = function () {
        sk *= 0.9;
        var done = Math.abs(sk) < 0.04; if (done) sk = 0;
        rib.style.setProperty('--sk', sk.toFixed(2));
        var rate = 1 + Math.min(5, Math.abs(sk) * 0.55);
        anims().forEach(function (a) { a.playbackRate = rate; });
        rraf = done ? 0 : requestAnimationFrame(settle);
      };
      window.addEventListener('scroll', function () {
        var y = window.scrollY, v = y - lastY; lastY = y;
        if (!rvis) return;
        sk = Math.max(-9, Math.min(9, sk - v * 0.05));
        if (!rraf) rraf = requestAnimationFrame(settle);
      }, { passive: true });
      if (io) new IntersectionObserver(function (en) { rvis = en[0].isIntersecting; }).observe(rib);
    }
  }
  if (fine && !reduce) {
    Array.prototype.forEach.call(d.querySelectorAll('.k-ev, .k-rules li, .k-venue, .k-price, .k-choice__box'), function (el) {
      el.classList.add('k-spot');
      var tilt = el.matches('.k-ev, .k-price, .k-venue');
      if (tilt) el.classList.add('k-tilt');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty('--x', x.toFixed(0) + 'px'); el.style.setProperty('--y', y.toFixed(0) + 'px');
        if (tilt && (!el.classList.contains('k-rv') || el.classList.contains('is-done'))) {
          el.classList.add('is-tilting');
          el.style.transform = 'perspective(1100px) rotateX(' + ((0.5 - y / r.height) * 5).toFixed(2) + 'deg) rotateY(' + ((x / r.width - 0.5) * 6).toFixed(2) + 'deg) translateY(-4px)';
        }
      });
      el.addEventListener('pointerleave', function () { if (tilt) { el.classList.remove('is-tilting'); el.style.transform = ''; } });
    });
  }

  /* Console de stabilométrie : centre de pression simulé (Ornstein-Uhlenbeck 2D), fenêtre glissante de 30 s.
     Statistiques recalculées en continu : ellipse de confiance à 95 % (χ² 2 ddl = 5,991), vitesse moyenne, appui G/D. */
  var cv = d.querySelector('[data-trace]'), sv = d.querySelector('[data-strip]');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), sctx = sv && sv.getContext ? sv.getContext('2d') : null;
    var W = 0, H = 0, SW = 0, SH = 0, dpr = 1;
    var out = {
      t: d.querySelector('[data-r="t"]'), area: d.querySelector('[data-r="area"]'),
      vel: d.querySelector('[data-r="vel"]'), load: d.querySelector('[data-r="load"]')
    };
    var size = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (sctx) {
        var q = sv.getBoundingClientRect(); SW = q.width; SH = q.height;
        sv.width = Math.round(SW * dpr); sv.height = Math.round(SH * dpr);
        sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    size();
    var gauss = function () { var u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    var RATE = 14, WIN = RATE * 30, MM = 1.05, JIT = 0.45, RANGE = 25, SRANGE = 20;
    var x = 0, y = 0, vx = 0, vy = 0, pts = [], stats = null;
    var stepSim = function () {
      vx = vx * 0.86 - x * 0.045 + gauss() * 0.55; vy = vy * 0.86 - y * 0.03 + gauss() * 0.75;
      x += vx * 0.35; y += vy * 0.35;
      pts.push([x * MM + gauss() * JIT, y * MM + gauss() * JIT]); if (pts.length > WIN) pts.shift();
    };
    var compute = function () {
      var n = pts.length; if (n < 8) return null;
      var mx = 0, my = 0, i;
      for (i = 0; i < n; i++) { mx += pts[i][0]; my += pts[i][1]; }
      mx /= n; my /= n;
      var sxx = 0, syy = 0, sxy = 0, path = 0;
      for (i = 0; i < n; i++) {
        var dx = pts[i][0] - mx, dy = pts[i][1] - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy;
        if (i) path += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      }
      sxx /= n - 1; syy /= n - 1; sxy /= n - 1;
      var tr = (sxx + syy) / 2, dt = Math.sqrt((sxx - syy) * (sxx - syy) / 4 + sxy * sxy), l1 = tr + dt, l2 = Math.max(tr - dt, 1e-6);
      return { mx: mx, my: my, a: Math.sqrt(5.991 * l1), b: Math.sqrt(5.991 * l2), ang: 0.5 * Math.atan2(2 * sxy, sxx - syy),
        area: Math.PI * 5.991 * Math.sqrt(l1 * l2), vel: path / (n / RATE), last: pts[n - 1] };
    };
    var scopeGrid = function (cx, cy, k) {
      ctx.lineWidth = 1;
      for (var m = -RANGE; m <= RANGE; m += 5) {
        var major = m % 10 === 0, zero = m === 0;
        ctx.strokeStyle = zero ? 'rgba(238,241,239,.22)' : major ? 'rgba(238,241,239,.085)' : 'rgba(238,241,239,.04)';
        var p = Math.round(cx + m * k) + 0.5, q = Math.round(cy + m * k) + 0.5;
        ctx.beginPath(); ctx.moveTo(p, cy - RANGE * k); ctx.lineTo(p, cy + RANGE * k); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - RANGE * k, q); ctx.lineTo(cx + RANGE * k, q); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(238,241,239,.12)';
      ctx.beginPath(); ctx.arc(cx, cy, 10 * k, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 20 * k, 0, Math.PI * 2); ctx.stroke();
    };
    var drawScope = function (frac) {
      ctx.clearRect(0, 0, W, H);
      var pad = 18, cx = W / 2, cy = H / 2, k = (Math.min(W, H) / 2 - pad) / RANGE;
      scopeGrid(cx, cy, k);
      var n = pts.length; if (n < 2) return;
      var P = function (p) { return [cx + p[0] * k, cy + p[1] * k]; };
      if (stats) {
        ctx.save(); ctx.translate(cx + stats.mx * k, cy + stats.my * k); ctx.rotate(stats.ang);
        ctx.beginPath(); ctx.ellipse(0, 0, stats.a * k, stats.b * k, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(143,208,197,.06)'; ctx.fill();
        ctx.setLineDash([5, 4]); ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(143,208,197,.85)'; ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
      }
      ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 1.15;
      var chunk = 10;
      for (var i = 1; i < n; i += chunk) {
        var age = i / n;
        ctx.strokeStyle = 'rgba(214,180,120,' + (0.05 + 0.9 * age * age).toFixed(3) + ')';
        ctx.beginPath();
        var a = P(pts[i - 1]); ctx.moveTo(a[0], a[1]);
        for (var j = i; j < Math.min(n, i + chunk + 1); j++) { var b = P(pts[j]); ctx.lineTo(b[0], b[1]); }
        ctx.stroke();
      }
      var p = P(pts[n - 1]), q = P(pts[n - 2]);
      var hx = q[0] + (p[0] - q[0]) * frac, hy = q[1] + (p[1] - q[1]) * frac;
      ctx.strokeStyle = 'rgba(238,241,239,.25)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(hx, cy - RANGE * k); ctx.lineTo(hx, cy + RANGE * k); ctx.moveTo(cx - RANGE * k, hy); ctx.lineTo(cx + RANGE * k, hy); ctx.stroke();
      var g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 16);
      g.addColorStop(0, 'rgba(242,227,198,.6)'); g.addColorStop(1, 'rgba(242,227,198,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F6EBD3'; ctx.beginPath(); ctx.arc(hx, hy, 3.2, 0, Math.PI * 2); ctx.fill();
    };
    var drawStrips = function () {
      if (!sctx) return;
      sctx.clearRect(0, 0, SW, SH);
      var lanes = [[0, 'rgba(143,208,197,.95)'], [1, 'rgba(214,180,120,.95)']];
      var top = 34, gap = 30, laneH = (SH - top - gap - 30) / 2, left = 16, right = SW - 16;
      for (var L = 0; L < 2; L++) {
        var y0 = top + L * (laneH + gap), mid = y0 + laneH / 2, ky = (laneH / 2) / SRANGE;
        sctx.lineWidth = 1;
        for (var s = 0; s <= 6; s++) {
          var gx = Math.round(left + (right - left) * s / 6) + 0.5;
          sctx.strokeStyle = 'rgba(238,241,239,.05)'; sctx.beginPath(); sctx.moveTo(gx, y0); sctx.lineTo(gx, y0 + laneH); sctx.stroke();
        }
        sctx.strokeStyle = 'rgba(238,241,239,.16)'; sctx.beginPath(); sctx.moveTo(left, Math.round(mid) + 0.5); sctx.lineTo(right, Math.round(mid) + 0.5); sctx.stroke();
        sctx.strokeStyle = 'rgba(238,241,239,.06)'; sctx.strokeRect(left + 0.5, y0 + 0.5, right - left - 1, laneH - 1);
        var n = pts.length; if (n < 2) continue;
        sctx.strokeStyle = lanes[L][1]; sctx.lineWidth = 1.2; sctx.lineJoin = 'round'; sctx.beginPath();
        for (var i = 0; i < n; i++) {
          var px = right - (n - 1 - i) * (right - left) / (WIN - 1), py = mid + Math.max(-SRANGE, Math.min(SRANGE, pts[i][L])) * ky;
          if (i) sctx.lineTo(px, py); else sctx.moveTo(px, py);
        }
        sctx.stroke();
        var ly = mid + Math.max(-SRANGE, Math.min(SRANGE, pts[n - 1][L])) * ky;
        sctx.fillStyle = lanes[L][1]; sctx.beginPath(); sctx.arc(right, ly, 2.6, 0, Math.PI * 2); sctx.fill();
      }
    };
    var readout = function (seconds) {
      if (!out.t) return;
      out.t.textContent = fmt(seconds, 1) + nb + 's';
      if (!stats) return;
      out.area.textContent = Math.round(stats.area) + nb + 'mm²';
      out.vel.textContent = fmt(stats.vel, 1) + nb + 'mm/s';
      // Appui : 50/50 déplacé par la position médio-latérale du centre de pression (1 mm ≈ 0,9 point).
      var right = Math.max(40, Math.min(60, 50 + stats.last[0] * 0.9));
      out.load.textContent = fmt(100 - right, 1) + '\u2009/\u2009' + fmt(right, 1) + (lang === 'en' ? '%' : '\u202F%');
    };
    window.addEventListener('resize', function () { size(); drawScope(1); drawStrips(); });
    if (reduce) {
      for (var k0 = 0; k0 < WIN + RATE * 4; k0++) stepSim();
      stats = compute(); drawScope(1); drawStrips(); readout(30);
    } else {
      for (var w = 0; w < RATE * 12; w++) stepSim();
      stats = compute();
      var running = true, visible = true, last = 0, acc = 0, t0 = 0, frame = 0;
      var loop = function (now) {
        if (!running) return;
        if (!last) { last = now; if (!t0) t0 = now - 12000; }
        var dt = Math.min(100, now - last); last = now; acc += dt;
        var stepMs = 1000 / RATE, stepped = false;
        while (acc >= stepMs) { stepSim(); acc -= stepMs; stepped = true; }
        if (stepped) stats = compute();
        drawScope(acc / stepMs);
        if (stepped) drawStrips();
        if (frame++ % 6 === 0) readout(((now - t0) / 1000) % 30);
        requestAnimationFrame(loop);
      };
      var resume = function () { if (!running && visible && !d.hidden) { running = true; last = 0; requestAnimationFrame(loop); } };
      var pause = function () { running = false; };
      requestAnimationFrame(loop);
      d.addEventListener('visibilitychange', function () { if (d.hidden) pause(); else resume(); });
      if (io) {
        new IntersectionObserver(function (entries) {
          visible = entries[0].isIntersecting; if (visible) resume(); else pause();
        }).observe(cv);
      }
    }
  }
})();
