/* KŌMØ ØNE sur le site (22/12/2026) : la mer de l'application. L'image est posée pour que son horizon tombe sur la ligne
   voulue et son soleil sur la valeur ; sous l'horizon, l'eau ondule (WebGL). Sans WebGL ou si les animations sont réduites,
   l'image fixe reste. Même moteur que komo-one (src/composants/Vagues.tsx). Aucune dépendance. */
(function () {
  'use strict';
  var HORIZON = 0.34, RATIO = 3540 / 1230, ASTRE = 0.3074, d = document, calme = matchMedia('(prefers-reduced-motion: reduce)');
  var VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D mer;uniform float t,horizon,bas,ratio;' +
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'void main(){float prof=1.-v.y;float y=horizon+prof*(bas-horizon);float loin=(y-horizon)/(1.-horizon)+.012;' +
    'vec2 m=vec2((v.x-.5)*ratio/loin,1./loin);' +
    'float a=n(m*vec2(1.6,5.)+vec2(t*.10,t*.55))+.5*n(m*vec2(3.7,11.)-vec2(t*.16,-t*.8))+.25*n(m*vec2(8.,23.)+vec2(t*.3,t*1.2));' +
    'float b=n(m*vec2(1.9,6.)+vec2(7.3-t*.12,t*.5))+.5*n(m*vec2(4.3,13.)+vec2(t*.2,3.1+t*.9));' +
    'float force=smoothstep(0.,.05,prof)*loin;vec2 q=vec2((b-.75)*.020,(a-.87)*.034)*force;' +
    'vec3 c=texture2D(mer,vec2(v.x,max(horizon+.002,y)+q.y)+vec2(q.x,0.)).rgb;' +
    'float col=exp(-pow((v.x-.5)*ratio/(.05+loin*.22),2.));' +
    'float s=n(m*vec2(9.,30.)+vec2(t*.5,t*1.9))*n(m*vec2(13.,41.)-vec2(t*.7,-t*1.3));' +
    'c+=vec3(1.,.80,.60)*col*smoothstep(.42,.72,s)*(1.-prof)*.55;gl_FragColor=vec4(c,1.);}';

  Array.prototype.forEach.call(d.querySelectorAll('[data-sea]'), function (sea) {
    var section = sea.parentNode, inner = sea.firstElementChild, img = inner.querySelector('img'), cv = inner.querySelector('canvas');
    var axe = section.querySelector('[data-axis]'), pct = function (k) { return parseFloat(axe.style.getPropertyValue(k)) / 100; };
    var lay = null, vu = !axe || calme.matches;
    function placer() {
      var r = sea.getBoundingClientRect(), W = r.width, H = r.height, y, x;
      if (!W || !H) return;
      if (axe) { var a = axe.getBoundingClientRect(); y = a.top - r.top; x = a.left - r.left + a.width * (vu ? pct('--v') : pct('--p')); }
      else { var bloc = section.querySelector('.k-wrap').getBoundingClientRect(); y = Math.min(H - 90, bloc.bottom - r.top + 84); x = W * parseFloat((W < 901 && sea.getAttribute('data-sun-m')) || sea.getAttribute('data-sun')); }
      var w = Math.max(2 * W, y / HORIZON * RATIO, (H - y) / (1 - HORIZON) * RATIO), h = w / RATIO;
      lay = { w: w, h: h, bas: Math.min(1, (H - y + HORIZON * h) / h) };
      inner.style.cssText = 'width:' + w + 'px;height:' + h + 'px;top:' + (y - HORIZON * h) + 'px;left:0;transform:translateX(' + (x - w / 2) + 'px)';
      cv.style.cssText = 'top:' + HORIZON * h + 'px;height:' + (lay.bas - HORIZON) * h + 'px';
      section.style.setProperty('--hy', y + 'px'); section.style.setProperty('--sx', x + 'px'); section.style.setProperty('--sy', (y - (HORIZON - ASTRE) * h) + 'px');
    }
    placer(); section.classList.add('is-placed');
    if (window.ResizeObserver) { var o = new ResizeObserver(placer); o.observe(section); } else addEventListener('resize', placer);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(placer);
    if (axe && !vu && window.IntersectionObserver) {
      var io = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; io.disconnect(); requestAnimationFrame(function () { inner.classList.add('va'); vu = true; axe.classList.add('is-vu'); placer(); setTimeout(function () { inner.classList.remove('va'); }, 1100); }); }, { threshold: 1, rootMargin: '0px 0px -12% 0px' });
      io.observe(axe);
    } else if (axe) axe.classList.add('is-vu');

    if (calme.matches) return;
    var g = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
    if (!g) return;
    var nuance = function (genre, code) { var s = g.createShader(genre); g.shaderSource(s, code); g.compileShader(s); return s; };
    var p = g.createProgram(); g.attachShader(p, nuance(g.VERTEX_SHADER, VS)); g.attachShader(p, nuance(g.FRAGMENT_SHADER, FS)); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return;
    g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    var u = function (k) { return g.getUniformLocation(p, k); }, ut = u('t'), ub = u('bas'), ur = u('ratio'); g.uniform1f(u('horizon'), HORIZON);
    var boucle = 0, avant = 0, la = false, pret = false, mort = false, debut = performance.now();
    function dessiner(n) {
      boucle = requestAnimationFrame(dessiner); if (n - avant < 32 || !lay) return; avant = n;
      var hh = (lay.bas - HORIZON) * lay.h, w = Math.round(Math.min(1600, lay.w * .7)), hc = Math.max(1, Math.round(hh * w / lay.w));
      if (cv.width !== w || cv.height !== hc) { cv.width = w; cv.height = hc; g.viewport(0, 0, w, hc); }
      g.uniform1f(ut, (n - debut) / 1000); g.uniform1f(ub, lay.bas); g.uniform1f(ur, RATIO); g.drawArrays(g.TRIANGLES, 0, 3); cv.classList.add('vit');
    }
    function decider() { cancelAnimationFrame(boucle); if (pret && la && !mort && !calme.matches && d.visibilityState === 'visible') boucle = requestAnimationFrame(dessiner); else if (calme.matches) cv.classList.remove('vit'); }
    function texture() {
      var im = new Image(); im.onload = function () {
        if (mort) return; g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im);
        [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (k) { g.texParameteri(g.TEXTURE_2D, k[0], k[1]); });
        pret = true; decider();
      }; im.src = img.currentSrc || img.src;
    }
    var charge = false;
    new IntersectionObserver(function (e) { la = e[e.length - 1].isIntersecting; if (la && !charge) { charge = true; texture(); } decider(); }, { rootMargin: '120px' }).observe(sea);
    cv.addEventListener('webglcontextlost', function () { mort = true; cancelAnimationFrame(boucle); cv.classList.remove('vit'); });
    d.addEventListener('visibilitychange', decider); if (calme.addEventListener) calme.addEventListener('change', decider);
  });
})();
