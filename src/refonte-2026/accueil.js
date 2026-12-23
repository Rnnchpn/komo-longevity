/* KŌMØ, accueil (23/12/2026). Une seule mer porte le récit : la hauteur du soleil au-dessus de l'horizon est la réserve de la personne,
   l'horizon ce que demande une journée. Le défilement fait passer les années et change la lumière.
   Sans WebGL, les images fixes restent ; si les animations sont réduites, rien ne bouge seul. Dépend de corps.js. */
(function () {
  'use strict';
  var d = document, K = window.KOMO, calme = K.calme, lisse = K.lisse, borne = K.borne, HORIZON = .42, RATIO = 1.6;
  var tous = function (s, e) { return Array.prototype.slice.call((e || d).querySelectorAll(s)); }, mel = function (a, b, k) { return a + (b - a) * k; };

  /* ── L'eau vivante : trois lumières mêlées, et le reflet du soleil là où il se trouve ─────── */
  var VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D A,B,C;uniform vec3 poids,teinte;uniform vec4 cadre;uniform float t,sx,feu,large;' +
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'void main(){float prof=1.-v.y;vec2 u=vec2(cadre.x+v.x*cadre.y,cadre.z+prof*cadre.w);float loin=(u.y-.42)/.58+.012;' +
    'vec2 m=vec2((u.x-.5)*1.6/loin,1./loin);' +
    'float a=n(m*vec2(1.6,5.)+vec2(t*.10,t*.55))+.5*n(m*vec2(3.7,11.)-vec2(t*.16,-t*.8))+.25*n(m*vec2(8.,23.)+vec2(t*.3,t*1.2));' +
    'float b=n(m*vec2(1.9,6.)+vec2(7.3-t*.12,t*.5))+.5*n(m*vec2(4.3,13.)+vec2(t*.2,3.1+t*.9));' +
    'float force=smoothstep(0.,.05,prof)*loin;vec2 q=vec2((b-.75)*.034,(a-.87)*.058)*force;' +
    'vec2 w=vec2(u.x,max(.4225,u.y+q.y))+vec2(q.x,0.);w.y=min(w.y,.995);' +
    'vec3 c=poids.x*texture2D(A,w).rgb+poids.y*texture2D(B,w).rgb+poids.z*texture2D(C,w).rgb;' +
    'float e=(u.x-sx)*1.6+(b-.75)*.05*loin;float col=exp(-pow(e/(large+loin*.13),2.));' +
    'float s=n(m*vec2(7.,24.)+vec2(t*.5,t*1.9))*n(m*vec2(11.,35.)-vec2(t*.7,-t*1.3));' +
    'c+=teinte*col*feu*(smoothstep(.26,.62,s)*(1.-prof*.75)*.85+exp(-loin*9.)*.30);' +
    'gl_FragColor=vec4(c,1.);}';
  function Eau(cv, images, lire) {
    var g = !calme.matches && cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }), moi = this; this.image = function () {};
    if (!g) return;
    var nuance = function (genre, code) { var s = g.createShader(genre); g.shaderSource(s, code); g.compileShader(s); return s; }, p = g.createProgram();
    g.attachShader(p, nuance(g.VERTEX_SHADER, VS)); g.attachShader(p, nuance(g.FRAGMENT_SHADER, FS)); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return;
    g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    var u = {}, pret = 0, demande = false; ['A', 'B', 'C', 'poids', 'teinte', 'cadre', 't', 'sx', 'feu', 'large'].forEach(function (k) { u[k] = g.getUniformLocation(p, k); });
    function charger() {
      demande = true;
      [0, 1, 2].forEach(function (i) {
        var src = images[Math.min(i, images.length - 1)], im = new Image(); g.uniform1i(u['ABC'[i]], i);
        im.onload = function () { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (k) { g.texParameteri(g.TEXTURE_2D, k[0], k[1]); }); pret++; };
        im.src = src.currentSrc || src.src;
      });
    }
    cv.addEventListener('webglcontextlost', function () { pret = -9; cv.classList.remove('vit'); });
    // Même cadrage que l'image (object-fit : cover, horizon à 42 %).
    this.image = function (n) {
      if (!demande) charger(); if (pret < 3) return;
      var e = lire(), W = e.W, H = e.H, w = Math.max(W, H * RATIO), h = w / RATIO, ox = (W - w) / 2, oy = (H - h) * HORIZON, cw = Math.round(Math.min(1500, W * (W < 700 ? 1.5 : .85))), ch = Math.max(2, Math.round(cw * H * (1 - HORIZON) / W));
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; g.viewport(0, 0, cw, ch); }
      g.uniform4f(u.cadre, -ox / w, W / w, (H * HORIZON - oy) / h, H * (1 - HORIZON) / h); g.uniform3fv(u.poids, e.poids); g.uniform3fv(u.teinte, e.teinte || [1, .56, .30]); g.uniform1f(u.t, n / 1000); g.uniform1f(u.sx, (e.x - ox) / w); g.uniform1f(u.feu, e.feu); g.uniform1f(u.large, .012 + e.r / h * 1.1);
      g.drawArrays(g.TRIANGLES, 0, 3); cv.classList.add('vit');
    };
    moi.vit = true;
  }
  // Un corps transparent d'un seul tenant : dessiné plein à part, puis posé en voile.
  var calque = d.createElement('canvas');
  function voiler(c, a, dessin) {
    var v = c.canvas, o = calque.getContext('2d'); if (a < .01) return; if (calque.width !== v.width || calque.height !== v.height) { calque.width = v.width; calque.height = v.height; }
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, v.width, v.height); o.setTransform(c.getTransform()); dessin(o);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(calque, 0, 0); c.restore();
  }
  // Une boucle qui ne tourne que si la section est à l'écran.
  function boucler(el, image) {
    var la = false, b = 0; function tour(n) { b = requestAnimationFrame(tour); image(n); }
    function decider() { cancelAnimationFrame(b); if (la && d.visibilityState === 'visible') { if (calme.matches) image(performance.now()); else b = requestAnimationFrame(tour); } }
    new IntersectionObserver(function (e) { la = e[e.length - 1].isIntersecting; decider(); }, { rootMargin: '60px' }).observe(el);
    d.addEventListener('visibilitychange', decider); if (calme.addEventListener) calme.addEventListener('change', decider);
    if (calme.matches) { addEventListener('scroll', function () { if (la) image(performance.now()); }, { passive: true }); addEventListener('resize', function () { image(performance.now()); }); }
  }

  /* ── Le récit : hero, 30 ans, 52 ans, 75 ans, puis 75 ans avec de l'exercice ──────────────── */
  var mer = d.querySelector('[data-mer]');
  if (mer) (function () {
    var fixe = mer.querySelector('.k-mer__fixe'), lum = tous('.k-mer__lum', fixe), soleil = fixe.querySelector('[data-soleil]'), fil = fixe.querySelector('[data-fil]'), res = fixe.querySelector('[data-reserve]'), besoin = fixe.querySelector('[data-besoin]'), sol = fixe.querySelector('[data-sol]'), ages = tous('[data-age]', fixe);
    var svg = fixe.querySelector('svg'), coupe = svg.querySelector('rect'), seulP = svg.querySelector('[data-seul]'), avecP = svg.querySelector('[data-avec]'), coupeA = svg.querySelectorAll('rect')[1], motSeul = svg.querySelector('[data-mot-seul]'), motAvec = svg.querySelector('[data-mot-avec]');
    var cv = fixe.querySelector('[data-corps]'), cx = cv.getContext('2d'), corps = new K.Corps('marche', 1300), textes = tous('.k-mer__txt', mer), pas = tous('.k-mer__pas', mer);
    // Réserve selon l'âge : la baisse s'accélère. Avec de l'exercice à partir de 50 ans : elle remonte, puis descend plus doucement.
    var seul = function (a) { return 1 - .95 * Math.pow(borne((a - 25) / 50, 0, 1), 1.9); }, avec = function (a) { var v = borne((a - 50) / 25, 0, 1); return seul(50) + .1 * (1 - Math.exp(-6 * v)) - .27 * Math.pow(v, 1.6); };
    var LUM = [[1, 0, 0], [0, 1, 0], [0, 1, 0], [0, 0, 1], [0, 1, 0]], TEINTE = [[1, .62, .34], [1, .55, .28], [1, .55, .28], [1, .60, .26], [1, .55, .28]], ALLURE = [1, 1.12, 1, .72, 1.05];
    var W = 0, H = 0, hy = 0, x0 = 0, x1 = 0, amp = 0, petit = false, court = false, vu = null, dernier = 0, phase = 0, cw = 0, ch = 0, haut = 0, dpr = 1;
    var X = function (a) { return x0 + (a - 25) / 53 * (x1 - x0); }, Y = function (r) { return r * amp; };
    function trace(f, a, b) { var s = ''; for (var k = a; k <= b + .01; k += .5) s += (s ? 'L' : 'M') + X(k).toFixed(1) + ',' + (hy - Y(f(k))).toFixed(1); return s; }
    function mesurer() {
      W = fixe.clientWidth; H = fixe.clientHeight; hy = Math.round(H * HORIZON); petit = W < 760;
      var large = Math.min(W * (petit ? .9 : .84), 1180); x0 = (W - large) / 2; x1 = x0 + large; amp = Math.max(58, hy - (petit ? 136 : 156)); court = H < 480;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + hy); seulP.setAttribute('d', trace(seul, 26, 75)); avecP.setAttribute('d', trace(avec, 50, 75));
      motSeul.setAttribute('x', X(66) - 16); motSeul.setAttribute('y', hy - Y(seul(66)) + 10); motAvec.setAttribute('x', X(petit ? 56 : 61)); motAvec.setAttribute('y', hy - Y(avec(petit ? 56 : 61)) - 16);
      ages.forEach(function (e) { e.style.left = X(+e.getAttribute('data-age')) + 'px'; }); fixe.style.setProperty('--x0', x0 + 'px'); sol.style.left = x0 + 'px'; sol.style.width = x1 - x0 + 'px';
      haut = Math.min(hy * .6, 300); dpr = Math.min(2, window.devicePixelRatio || 1); cw = haut * .95; ch = haut * 1.55; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; vu = null;
    }
    // Où en est le lecteur, en pas de récit : 0 est l'ouverture. Un pas tient un moment, puis passe au suivant.
    function cible() {
      var s = -mer.getBoundingClientRect().top / H, t = borne(s + .45, 0, 4.49), k = s < .02 ? 0 : Math.floor(t), e = s < .02 ? 0 : k === 0 ? lisse(borne((s - .02) / .46, 0, 1)) : lisse(borne((t - k - .5) / .45, 0, 1));
      if (k >= 4) { k = 3; e = 1; }
      var etat = function (i) { var a = [0, 32, 52, 75, 75][i]; if (!i) return { x: W * (petit ? .7 : .73), y: hy * .13, r: hy * (petit ? .3 : .27), h: haut * .94, a: 26, v: 0 }; return { x: X(a), y: Y(i === 4 ? avec(a) : seul(a)), r: petit ? 19 : 26, h: petit ? 66 : borne(hy * .25, 70, 112), a: a, v: i === 4 ? 1 : 0 }; };
      var A = etat(k), B = etat(k + 1), z = { e: e, k: k }; ['x', 'r', 'h', 'a', 'v'].forEach(function (c) { z[c] = mel(A[c], B[c], e); });
      z.y = k === 1 || k === 2 ? Y(seul(z.a)) : mel(A.y, B.y, e); if (k === 1 || k === 2) z.x = X(z.a);
      z.recit = k === 0 ? e : 1; z.fin = k === 3 ? e : 0; z.p = [0, 1, 2].map(function (i) { return mel(LUM[k][i], LUM[k + 1][i], e); }); z.t = [0, 1, 2].map(function (i) { return mel(TEINTE[k][i], TEINTE[k + 1][i], e); }); z.al = mel(ALLURE[k], ALLURE[k + 1], e);
      return z;
    }
    var eau = new Eau(fixe.querySelector('[data-eau]'), tous('img', fixe), function () { return { W: W, H: H, poids: vu.p, teinte: vu.t, x: vu.x, r: vu.r, feu: mel(1, .82, vu.recit) * borne(1.15 - vu.y / (hy * 1.6), .5, 1) }; });
    function image(n) {
      if (!H || Math.abs(fixe.clientHeight - H) > 1 || fixe.clientWidth !== W) mesurer();
      var z = cible(), dt = Math.min(.05, (n - dernier) / 1000 || 0), k = 1 - Math.exp(-dt * 9); dernier = n;
      if (!vu || calme.matches) vu = z; else { ['x', 'y', 'r', 'h', 'a', 'v', 'recit', 'fin', 'al'].forEach(function (c) { vu[c] = mel(vu[c], z[c], k); }); ['p', 't'].forEach(function (c) { vu[c] = vu[c].map(function (v, i) { return mel(v, z[c][i], k); }); }); }
      var y = hy - vu.y, montre = lisse(borne(vu.recit * 1.6 - .6, 0, 1));
      lum[1].style.opacity = (vu.p[1] / Math.max(.001, vu.p[0] + vu.p[1])).toFixed(3); lum[2].style.opacity = vu.p[2].toFixed(3);
      soleil.style.transform = 'translate(' + vu.x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + (vu.r / 100).toFixed(4) + ')';
      fil.style.transform = 'translate(' + vu.x.toFixed(1) + 'px,' + (y + vu.r).toFixed(1) + 'px) scaleY(' + Math.max(0, vu.y - vu.r).toFixed(1) + ')'; fil.style.opacity = montre * .9;
      var rl = res.offsetWidth; res.style.opacity = court ? 0 : petit ? montre * (1 - vu.v) : montre; res.style.transform = 'translate(' + borne(vu.x - rl / 2, 14, W - rl - 14).toFixed(1) + 'px,' + (Math.min(y - vu.r, hy - vu.h * 1.02) - (petit ? 42 : 38)).toFixed(1) + 'px)';
      sol.style.opacity = montre; besoin.style.opacity = court ? 0 : montre; ages.forEach(function (e) { e.style.opacity = montre; }); besoin.classList.toggle('a-gauche', vu.a > 57); svg.style.opacity = montre;
      coupe.setAttribute('width', Math.max(0, X(vu.a))); coupeA.setAttribute('width', vu.v < .02 ? 0 : X(50 + 25.4 * vu.v)); motSeul.style.opacity = motAvec.style.opacity = lisse(borne(vu.v * 2 - 1, 0, 1));
      // Le corps marche au pied du soleil ; il ralentit quand la réserve s'amincit.
      phase += dt * vu.al; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, cw, ch); var pied = haut * 1.02, tp = calme.matches ? .02 : phase;
      voiler(cx, .24, function (c) { corps.dessiner(c, tp, cw / 2, pied, vu.h, { force: 0, part: 99999, miroir: true, temps: n / 1000, ombre: 1 }); }); corps.dessiner(cx, tp, cw / 2, pied, vu.h, { force: .95, ombre: 1, marques: true, part: vu.h < 130 ? 3 : 1 });
      cv.style.transform = 'translate(' + (vu.x - cw / 2).toFixed(1) + 'px,' + (hy - pied).toFixed(1) + 'px)';
      // Les textes se tiennent sur l'eau, et s'effacent en montant vers l'horizon.
      textes.forEach(function (e, i) { var r = e.getBoundingClientRect(), repos = H * (petit ? .54 : .59), o = 1; if (i) { o = r.top > repos + 4 ? 1 - (r.top - repos) / (H * .2) : 1; var bas = pas[i].getBoundingClientRect().bottom - r.height - repos; if (bas < 0) o = i === textes.length - 1 ? 1 : 1 + bas / (H * .1); } else o = 1 - borne(-mer.getBoundingClientRect().top / (H * .2), 0, 1); o = borne(o, 0, 1); e.style.opacity = o.toFixed(3); e.style.visibility = o < .02 && !e.contains(d.activeElement) ? 'hidden' : ''; });
      eau.image(n);
      var m = [[56, 50, 78], [22, 66, 80], [82, 40, 44]]; fixe.style.setProperty('--m', [0, 1, 2].map(function (i) { return Math.round(m[0][i] * vu.p[0] + m[1][i] * vu.p[1] + m[2][i] * vu.p[2]); }).join(' '));
    }
    mer.classList.add('est-vive'); mesurer(); image(performance.now()); boucler(mer, image);
  })();

  /* ── Cinq mesures : le même corps change de geste, le même soleil change de place ─────────── */
  tous('[data-cinq]').forEach(function (bloc) {
    var vue = bloc.querySelector('[data-vue]'), cv = vue.querySelector('canvas'), cartes = tous('[data-bloc]', bloc), noms = cartes.map(function (c) { return c.getAttribute('data-bloc'); }), corps = new K.Corps('marche', 1700);
    // h : horizon ; s : place et taille du soleil ; z : taille du corps ; b : où tombent les pieds, en part de la hauteur.
    var PLAN = { chaise: { h: .8, sx: .62, sy: .62, sr: .2, z: .68, b: .86 }, unipodal: { h: .8, sx: .42, sy: .5, sr: .15, z: .68, b: .88 }, marche: { h: .8, sx: .66, sy: .74, sr: .24, z: .68, b: .86 }, coeur: { h: .66, sx: .5, sy: .43, sr: .19, z: 1.3, b: 1.44 }, peau: { h: .72, sx: .3, sy: .3, sr: .13, z: 2.15, b: 2.42 } };
    var i = 0, avant = 0, k = 1, x = null, dernier = 0, cam = null;
    var pose = function (nom, t) { var o = K.GESTES[nom]; return o.corps(calme.matches ? o.instant : (t % o.duree + o.duree) % o.duree); };
    function choisir(j) { if (j === i) return; avant = i; i = j; k = 0; bloc.setAttribute('data-actif', noms[i]); cartes.forEach(function (c, n) { c.classList.toggle('est-lu', n === i); }); placer(); if (calme.matches && x) x.une(); }
    function placer() { var p = PLAN[noms[i]]; vue.style.setProperty('--h', p.h * 100 + '%'); vue.style.setProperty('--sx', p.sx * 100 + '%'); vue.style.setProperty('--sy', p.sy * 100 + '%'); vue.style.setProperty('--sr', p.sr); }
    x = K.toile(cv, function (c, w, h, n) {
      var dt = Math.min(.05, n - dernier || 0); dernier = n; k = calme.matches ? 1 : Math.min(1, k + dt / 1.05);
      var A = noms[avant], B = noms[i], e = lisse(lisse(k)), a = PLAN[A], b = PLAN[B], ga = K.GESTES[A], gb = K.GESTES[B], base = Math.min(h, w * 1.18);
      cam = { z: mel(a.z, b.z, e) * base, b: h * .5 + (mel(a.b, b.b, e) - .5) * base, vue: mel(ga.vue, gb.vue, e), dx: mel(ga.dx || 0, gb.dx || 0, e) };
      var P = k < 1 ? K.fondre(pose(A, n), pose(B, n), e) : pose(B, n), cx = w / 2 + cam.dx * cam.z, objets = B === 'chaise' ? gb.objets : A === 'chaise' && k < 1 ? ga.objets : null, oa = B === 'chaise' ? e : 1 - e;
      if (B === 'marche' && !calme.matches) [4, 3, 2, 1].forEach(function (q) { voiler(c, .3 * e * (1 - q / 5), function (o) { corps.dessiner(o, 0, cx - q * .115 * cam.z * e, cam.b, cam.z, { pose: pose('marche', n - q * .13), vue: cam.vue, force: 0, part: 99999, ombre: 1 }); }); });
      corps.dessiner(c, 0, cx, cam.b, cam.z, { pose: P, vue: cam.vue, force: .92, ombre: 1, marques: B !== 'peau', objets: objets, objetsA: oa, part: 1 });
      var feu = 'rgb(255,122,61)';
      if (B === 'coeur') { // Le cœur bat ; l'onde descend dans le bras, là où le brassard la mesure.
        var M = P.marques, o = P.os[6], poi = K.mix(o[0], o[1], .8), T = calme.matches ? .5 : n * 1.1 % 1, bat = Math.exp(-Math.pow(((T + .5) % 1 - .5) / .09, 2)), ep = .062 * cam.z;
        var brE = corps.ecran(K.mix(M[2], M[8], .34)), brC = corps.ecran(K.mix(M[2], M[8], .8)); c.globalAlpha = e; c.strokeStyle = feu; c.lineCap = 'butt'; c.lineWidth = ep * (1 + .06 * bat); c.beginPath(); c.moveTo(brE[0], brE[1]); c.lineTo(brC[0], brC[1]); c.stroke();
        [[2, 8, 10], [3, 9, 11]].forEach(function (v) { var ch = [poi, M[v[0]], M[v[1]], M[v[2]]]; for (var q = 0; q < 14; q++) { var u = T * 3.2 - q * .05; if (u < 0 || u > 3) continue; var j = Math.min(2, Math.floor(u)), pt = corps.ecran(K.mix(ch[j], ch[j + 1], u - j)); c.globalAlpha = e * (1 - q / 14) * .95; c.fillStyle = 'rgb(255,196,150)'; c.beginPath(); c.arc(pt[0], pt[1], (4.2 - q * .22) * base / 560 + .6, 0, 7); c.fill(); } });
        var m = corps.ecran(poi); c.globalAlpha = e; c.fillStyle = feu; c.beginPath(); c.arc(m[0], m[1], base * (.017 + .008 * bat), 0, 7); c.fill(); c.globalAlpha = e * .28 * bat; c.beginPath(); c.arc(m[0], m[1], base * .05, 0, 7); c.fill(); }
      if (B === 'peau') { // Une ligne de lumière parcourt le visage ; les taches qu'elle éclaire restent un instant.
        var t = P.tete, f = .5 - .5 * Math.cos((calme.matches ? 1.1 : n) * 1.15), ly = t[1] + .075 - .16 * f, g = corps.ecran([t[0], ly, t[2]]), large = cam.z * .085; c.globalAlpha = e * .95; c.strokeStyle = feu; c.lineCap = 'round'; c.lineWidth = 3; c.beginPath(); c.moveTo(g[0] - large, g[1]); c.lineTo(g[0] + large, g[1]); c.stroke();
        c.fillStyle = 'rgb(255,190,140)'; for (var s = 0; s < 26; s++) { var an = s * 2.4, ra = .034 * Math.sqrt((s + .5) / 26), py = t[1] + 1.25 * ra * Math.sin(an), pt = corps.ecran([t[0], py, t[2]]), pres = Math.exp(-Math.pow((py - ly) / .034, 2)); c.globalAlpha = e * (.12 + .88 * pres); c.beginPath(); c.arc(pt[0] + ra * Math.cos(an) * cam.z, pt[1], 1.6 + (s % 4) * .9, 0, 7); c.fill(); } }
      c.globalAlpha = 1;
    });
    placer(); cartes[0].classList.add('est-lu'); bloc.setAttribute('data-actif', noms[0]);
    var suivre = function () { var y = innerHeight * (innerWidth < 900 ? .72 : .5), m = 1e9, j = 0; cartes.forEach(function (c, n) { var r = c.getBoundingClientRect(), v = Math.abs((r.top + r.bottom) / 2 - y); if (v < m) { m = v; j = n; } }); choisir(j); };
    addEventListener('scroll', suivre, { passive: true }); suivre();
  });

  /* ── Lire un résultat : le soleil glisse de la mesure précédente à celle du jour ───────────── */
  tous('[data-lire]').forEach(function (b) {
    var axe = b.querySelector('[data-axe]'), soleil = b.querySelector('[data-soleil]'), val = b.querySelector('[data-val]'), de = parseFloat(axe.getAttribute('data-de')), a = parseFloat(axe.getAttribute('data-a')), min = parseFloat(axe.getAttribute('data-min')), max = parseFloat(axe.getAttribute('data-max')), dec = val.getAttribute('data-dec');
    var k = calme.matches ? 1 : 0, part = false, dernier = 0, x = 0, W = 0, H = 0;
    var eau = new Eau(b.querySelector('[data-eau]'), tous('img', b), function () { return { W: W, H: H, poids: [1, 0, 0], teinte: [1, .55, .28], x: x, r: 26, feu: .9 }; });
    function image(n) {
      var dt = Math.min(.05, (n - dernier) / 1000 || 0); dernier = n; W = b.clientWidth; H = b.clientHeight; if (part) k = Math.min(1, k + dt / 1.7);
      var r = axe.getBoundingClientRect(), q = b.getBoundingClientRect(), e = lisse(lisse(k)), v = mel(de, a, e); x = r.left - q.left + (v - min) / (max - min) * r.width;
      soleil.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (H * HORIZON - 9).toFixed(1) + 'px) scale(' + (W < 760 ? .24 : .32) + ')'; val.textContent = v.toFixed(2).replace('.', dec); eau.image(n);
    }
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) part = true; }, { threshold: .55 }).observe(b); image(performance.now()); boucler(b, image);
  });

  /* ── Têtes des autres pages : le soleil se lève, puis se pose à sa hauteur ─────────────────── */
  tous('[data-horizon]').forEach(function (b) {
    var soleil = b.querySelector('[data-soleil]'), sx = parseFloat(b.getAttribute('data-sx')), sy = parseFloat(b.getAttribute('data-sy')), k = calme.matches ? 1 : 0, dernier = 0, W = 0, H = 0, x = 0, r = 0;
    var teinte = b.hasAttribute('data-mer-jour') ? [1, .55, .28] : [1, .62, .34], eau = new Eau(b.querySelector('[data-eau]'), tous('img', b), function () { return { W: W, H: H, poids: [1, 0, 0], teinte: teinte, x: x, r: r, feu: lisse(k) }; });
    function image(n) {
      var dt = Math.min(.05, (n - dernier) / 1000 || 0); dernier = n; W = b.clientWidth; H = b.clientHeight; k = Math.min(1, k + dt / 2.6); r = Math.min(H * .115, W * .2); x = W * sx;
      var e = 1 - Math.pow(1 - k, 3); soleil.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (H * HORIZON + r * 1.1 - (r * 1.1 + H * sy) * e).toFixed(1) + 'px) scale(' + (r / 100).toFixed(4) + ')'; eau.image(n);
    }
    b.classList.add('est-vive'); image(performance.now()); boucler(b, image);
  });

  /* ── Golf, sur la carte Performance ───────────────────────────────────────────────────────── */
  tous('[data-geste]').forEach(function (cv) {
    var nom = cv.getAttribute('data-geste'), o = K.GESTES[nom], corps = new K.Corps(nom, 1300);
    K.toile(cv, function (x, w, h, n) { var t = calme.matches ? o.instant : n % o.duree, sol = h * .84, ech = Math.min(sol * .94 / 1.2, w / o.large); corps.dessiner(x, t, w / 2, sol, ech, { force: .92, ombre: 1, marques: true, trace: true }); });
  });
})();
