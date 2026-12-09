// KŌMØ Dental — ouverture en 3D temps réel, jouée automatiquement comme un film (en boucle, avec pause).
// Gros plan macro sur les incisives (profondeur de champ) → arcade entière → la ligne des bords libres,
// projetée depuis le modèle, devient la courbe de vie puis un ECG → « Long live your teeth with KŌMØ. ».
// Le film avance seulement quand il est visible ; il s'arrête sur pause (bouton) et au mouvement réduit (image fixe).
// Servi depuis /assets/dental/js/<version>/ : teeth3d.js est résolu dans le même dossier versionné.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { dentition, studio } from './teeth3d.js';

const w = window, d = document;
const seq = d.querySelector('[data-seq]');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

if (seq && !seq.classList.contains('is-static')) {
  try { start(); } catch (e) { fallback(e); }
}

function fallback(e) {
  if (e && w.console) w.console.warn('[komo-dental] 3D désactivée :', e.message || e);
  if (!seq.classList.contains('is-3d') && w.scrollY < 80) seq.classList.add('is-static');
}

function start() {
  const pin = seq.querySelector('.dx-seq__pin'), stage = seq.querySelector('[data-stage]'), canvas = seq.querySelector('[data-canvas]');
  const svg = seq.querySelector('[data-svg]'), line = seq.querySelector('[data-line]'), axes = seq.querySelector('[data-axes]');
  const intro = seq.querySelector('[data-intro]'), tag = seq.querySelector('[data-tag]'), bar = seq.querySelector('[data-bar]');
  const cover = seq.querySelector('[data-cover]'), ctl = seq.querySelector('[data-play]');
  const chapters = Array.from(seq.querySelectorAll('[data-ch]'));
  const L = JSON.parse(seq.querySelector('[data-lines]').textContent), N = L.life.length;

  const coarse = w.matchMedia('(pointer: coarse)').matches;
  const small = coarse || Math.min(w.innerWidth, w.innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('WebGL indisponible');
  let dpr = Math.min(w.devicePixelRatio || 1, small ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.84;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  scene.environment = studio(renderer);
  scene.environmentIntensity = 0.75;
  const key = new THREE.DirectionalLight(0xfff2e4, 1.15); key.position.set(-55, 80, 14); scene.add(key);
  const rim = new THREE.DirectionalLight(0xdfe8ff, 0.6); rim.position.set(30, 20, -60); scene.add(rim);
  const D = dentition(small ? { nu: 64, nv: 48 } : {});
  scene.add(D.group);
  // Bords libres des dents visibles (les molaires du fond restent dans l'ombre).
  const edge = D.smileLine().filter((v) => v.z > -21.5);

  const camera = new THREE.PerspectiveCamera(20, 1, 2, 900);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bokeh = new BokehPass(scene, camera, { focus: 30, aperture: 0.0014, maxblur: 0.014 });
  composer.addPass(bokeh);
  composer.addPass(new OutputPass());

  // Cadrages. macro : contre-plongée sur l'incisive centrale ; arch : face, arcade entière.
  const K = {};
  let W = 1, H = 1, portrait = false;
  const vb = { x: 120, y: 110, w: 1400, h: 730 };
  function frames() {
    const aspect = W / H, half = Math.tan(THREE.MathUtils.degToRad(11));
    const needW = portrait ? 52 : 84;
    const dist = Math.max(portrait ? 150 : 178, needW / (2 * half * aspect));
    K.macro = { pos: new THREE.Vector3(-9, -7.5, 36), tgt: new THREE.Vector3(3, 2.6, 1.2), fov: 20, sx: portrait ? 0 : 0.27, sy: portrait ? 0.2 : 0.02 };
    if (portrait) { K.macro.pos.set(-4, -10, 34); K.macro.fov = 26; }
    K.arch = { pos: new THREE.Vector3(0, 2, -8 + dist), tgt: new THREE.Vector3(0, 0.3, -8), fov: 22, sx: 0, sy: portrait ? 0.06 : -0.04 };
    seq.classList.toggle('is-portrait', portrait);
    layout();
  }
  // Cadre de l'overlay (courbe de vie, ECG) : le graphique se place sous le plus haut des titres de chapitre,
  // et l'ECG sous la signature finale. Le viewBox couvre tout l'écran, à l'échelle k.
  function layout() {
    if (W < 64 || H < 64) return; // pas encore mis en page
    const C = portrait ? { x0: 150, x1: 1420, y0: 250, y1: 850, ecg: 362 } : { x0: 180, x1: 1500, y0: 272, y1: 795, ecg: 362 };
    const pad = portrait ? 12 : clamp(W * 0.04, 24, 72), bottom = H - (portrait ? 64 : 52);
    const chB = Math.max(0, ...chapters.map((c) => c.offsetTop + c.offsetHeight)) + (portrait ? 26 : 30);
    const tagB = tag.offsetTop + tag.offsetHeight + (portrait ? 24 : 34);
    const cw = C.x1 - C.x0, chh = C.y1 - C.y0;
    let top = chB, k = 1, y0 = top;
    for (let it = 0; it < 4; it++) {
      k = Math.min((W - 2 * pad) / cw, Math.max(0.12, (bottom - top) / chh), 1.4);
      y0 = top + Math.max(0, bottom - top - chh * k) * 0.42;
      const ecgTop = y0 + (C.ecg - C.y0) * k;
      if (ecgTop >= tagB - 0.5) break;
      top += tagB - ecgTop;
    }
    const r = { x: (C.x0 + C.x1) / 2 - W / 2 / k, y: C.y0 - y0 / k, w: W / k, h: H / k };
    Object.assign(vb, r);
    svg.setAttribute('viewBox', `${r.x.toFixed(2)} ${r.y.toFixed(2)} ${r.w.toFixed(2)} ${r.h.toFixed(2)}`);
  }
  function resize() {
    const b = pin.getBoundingClientRect();
    W = Math.max(1, Math.round(b.width)); H = Math.max(1, Math.round(b.height));
    portrait = W / H < 0.8;
    renderer.setSize(W, H, false);
    composer.setSize(W, H);
    camera.aspect = W / H;
    frames();
    lastCam = ''; lastLine = '';
    frame(true);
  }

  // Caméra interpolée : cible linéaire, distance en échelle logarithmique (zoom régulier).
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), dir = new THREE.Vector3();
  function placeCamera(t, orbit, dolly) {
    const a = K.macro, b = K.arch;
    const tgt = tmpA.copy(a.tgt).lerp(b.tgt, t);
    const da = a.pos.distanceTo(a.tgt), db = b.pos.distanceTo(b.tgt);
    const ua = tmpB.copy(a.pos).sub(a.tgt).normalize(), ub = dir.copy(b.pos).sub(b.tgt).normalize();
    const u = ua.lerp(ub, t).normalize();
    if (orbit) u.applyAxisAngle(new THREE.Vector3(0, 1, 0), orbit.y).applyAxisAngle(new THREE.Vector3(1, 0, 0), orbit.x).normalize();
    const dist = Math.exp(lerp(Math.log(da), Math.log(db), t)) * (1 + dolly);
    camera.position.copy(tgt).addScaledVector(u, dist);
    camera.fov = lerp(a.fov, b.fov, t);
    camera.up.set(0, 1, 0);
    camera.lookAt(tgt);
    camera.updateProjectionMatrix();
    // Décentrage du cadre (sujet à droite du titre au gros plan).
    const sx = lerp(a.sx, b.sx, t), sy = lerp(a.sy, b.sy, t);
    camera.projectionMatrix.elements[8] -= sx * 2;
    camera.projectionMatrix.elements[9] -= sy * 2;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    return dist;
  }

  // Ligne du sourire : bords libres projetés à l'écran, puis dans le repère de l'overlay, rééchantillonnés en x,
  // puis lissés (médiane puis moyenne) : on garde la ligne du sourire, pas les cuspides.
  const pv = new THREE.Vector3();
  const ys = new Float32Array(N), tmp = new Float32Array(N), win = [];
  function smileLine() {
    const k = Math.min(W / vb.w, H / vb.h), ox = (W - vb.w * k) / 2, oy = (H - vb.h * k) / 2;
    const pts = edge.map((v) => { pv.copy(v).project(camera); return [vb.x + (((pv.x + 1) / 2) * W - ox) / k, vb.y + (((1 - pv.y) / 2) * H - oy) / k]; });
    pts.sort((p, q) => p[0] - q[0]);
    const x0 = pts[0][0], x1 = pts[pts.length - 1][0];
    let j = 0;
    for (let i = 0; i < N; i++) {
      const x = x0 + (x1 - x0) * (i / (N - 1));
      while (j < pts.length - 2 && pts[j + 1][0] < x) j++;
      const a = pts[j], b = pts[j + 1], t = b[0] === a[0] ? 0 : clamp((x - a[0]) / (b[0] - a[0]), 0, 1);
      ys[i] = a[1] + (b[1] - a[1]) * t;
    }
    const M = 7;
    for (let i = 0; i < N; i++) {
      win.length = 0;
      for (let q = -M; q <= M; q++) win.push(ys[clamp(i + q, 0, N - 1)]);
      win.sort((a, b) => a - b); tmp[i] = win[M];
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < N; i++) { let s = 0; for (let q = -5; q <= 5; q++) s += tmp[clamp(i + q, 0, N - 1)]; ys[i] = s / 11; }
      tmp.set(ys);
    }
    const out = [];
    for (let i = 0; i < N; i++) out.push([x0 + (x1 - x0) * (i / (N - 1)), tmp[i]]);
    return out;
  }

  // Mouvement de repos et parallaxe au pointeur (ordinateur uniquement).
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!coarse) w.addEventListener('pointermove', (e) => { pointer.tx = (e.clientX / w.innerWidth - 0.5) * 2; pointer.ty = (e.clientY / w.innerHeight - 0.5) * 2; }, { passive: true });

  line.setAttribute('pathLength', '1');
  let lastCam = '', lastLine = '', lastCh = -2, active = true, ready = false, slow = 0, frames3d = 0;
  let p = 0;

  // Film : [temps (s), progression p]. Entre deux repères, p avance linéairement : chaque étape garde
  // sa propre courbe d'accélération (caméra, tracé, morphoses). Les segments lents sont des temps de lecture.
  const TL = [
    [0, 0], [5.2, 0.02],      // titre et gros plan
    [10.8, 0.39],             // recul jusqu'à l'arcade (chapitre 1)
    [12.6, 0.5], [13.4, 0.52], // la ligne suit les bords libres
    [15.6, 0.62],             // l'arcade s'efface, la ligne devient la courbe de vie
    [20.6, 0.765],            // lecture du graphique (chapitre 2)
    [22.2, 0.87],             // la courbe devient un ECG
    [25.6, 0.888],            // chapitre 3
    [26.4, 0.91], [34, 1]     // signature, tenue
  ];
  const T_END = TL[TL.length - 1][0], FADE = 0.9;
  const at = (c) => {
    for (let i = 1; i < TL.length; i++) if (c <= TL[i][0]) { const [t0, p0] = TL[i - 1], [t1, p1] = TL[i]; return lerp(p0, p1, (c - t0) / (t1 - t0)); }
    return 1;
  };
  let clock = 0, loops = 0, last = 0, playing = true, forced = null;

  function frame(force) {
    p = forced != null ? forced : at(Math.min(clock, T_END));
    const t = performance.now() / 1000;
    pointer.x += (pointer.tx - pointer.x) * 0.05; pointer.y += (pointer.ty - pointer.y) * 0.05;

    // Caméra : gros plan → arcade.
    const zp = ease(clamp((p - 0.03) / 0.36, 0, 1));
    const dim = ease(clamp((p - 0.47) / 0.13, 0, 1));
    const idle = p < 0.62 && !coarse && forced == null ? 1 - 0.6 * zp : 0;
    const orbit = { x: (Math.sin(t * 0.21) * 0.012 + pointer.y * 0.025) * idle, y: (Math.sin(t * 0.17) * 0.02 - pointer.x * 0.05) * idle };
    const camKey = [zp.toFixed(4), dim.toFixed(3), orbit.x.toFixed(4), orbit.y.toFixed(4), W, H].join('|');
    if (force || camKey !== lastCam) {
      const dist = placeCamera(zp, orbit, 0.12 * dim);
      bokeh.uniforms.focus.value = dist;
      const ap = 0.0016 * (1 - sstep(0, 0.45, zp));
      bokeh.enabled = ap > 0.00002 && slow < 3;
      bokeh.uniforms.aperture.value = ap;
      renderer.toneMappingExposure = lerp(0.82, 0.96, zp);
      if (force || dim < 0.999) {
        const t0 = performance.now();
        composer.render();
        const dt = performance.now() - t0;
        if (++frames3d > 6 && dt > 45) { slow++; if (slow === 3 && dpr > 1) { dpr = 1; renderer.setPixelRatio(1); composer.setPixelRatio(1); composer.setSize(W, H); } }
      }
      lastCam = camKey;
      if (!ready) { ready = true; seq.classList.add('is-3d'); }
    }
    stage.style.opacity = (1 - 0.93 * dim).toFixed(3);
    stage.style.setProperty('--veil', (1 - sstep(0.04, 0.2, p)).toFixed(3));

    // Ligne : tracée sur les bords libres, puis courbe de vie, puis ECG.
    const lp = clamp((p - 0.4) / 0.1, 0, 1), m1 = ease(clamp((p - 0.52) / 0.14, 0, 1)), m2 = ease(clamp((p - 0.77) / 0.1, 0, 1));
    line.style.opacity = lp > 0 ? '1' : '0';
    if (lp > 0) {
      const lk = [m1.toFixed(4), m2.toFixed(4), lastCam].join('|');
      if (lk !== lastLine) {
        const S = m1 < 1 ? smileLine() : null;
        let dstr = 'M';
        for (let i = 0; i < N; i++) {
          let x, y;
          if (S) { x = lerp(S[i][0], L.life[i][0], m1); y = lerp(S[i][1], L.life[i][1], m1); } else { x = L.life[i][0]; y = L.life[i][1]; }
          if (m2 > 0) { x = lerp(x, L.ecg[i][0], m2); y = lerp(y, L.ecg[i][1], m2); }
          dstr += (i ? 'L' : '') + x.toFixed(1) + ',' + y.toFixed(1);
        }
        line.setAttribute('d', dstr);
        lastLine = lk;
      }
      line.style.strokeDasharray = lp < 1 ? '1 1' : 'none';
      line.style.strokeDashoffset = (1 - ease(lp)).toFixed(4);
    }
    axes.style.opacity = (clamp((p - 0.62) / 0.06, 0, 1) * (1 - clamp((p - 0.77) / 0.05, 0, 1))).toFixed(3);

    // Textes.
    intro.classList.toggle('is-off', p > 0.1);
    const ch = p > 0.14 && p < 0.4 ? 0 : p > 0.6 && p < 0.77 ? 1 : p > 0.8 && p < 0.885 ? 2 : -1;
    if (ch !== lastCh) { chapters.forEach((c, i) => c.classList.toggle('is-on', i === ch)); lastCh = ch; }
    tag.classList.toggle('is-on', p > 0.9);
    seq.classList.toggle('is-tag', p > 0.9);
    if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
    // Fondu au noir entre deux boucles.
    if (cover) {
      const k = forced != null ? 0 : Math.max(sstep(T_END, T_END + FADE, clock), loops > 0 ? 1 - sstep(0, FADE, clock) : 0);
      cover.style.opacity = k.toFixed(3);
    }
  }

  let raf = 0;
  function loop() {
    raf = 0;
    const now = performance.now(), dt = last ? Math.min(0.25, (now - last) / 1000) : 0;
    last = now;
    if (!active || d.hidden) { last = 0; return; }
    if (playing && ready && forced == null) {
      clock += dt;
      if (clock >= T_END + FADE) { clock = 0; loops++; }
    }
    frame(false);
    if (playing && forced == null) raf = w.requestAnimationFrame(loop);
    else last = 0;
  }
  const kick = () => { if (!raf) raf = w.requestAnimationFrame(loop); };

  // Pause / lecture (le film bouge plus de cinq secondes : il doit pouvoir être arrêté).
  function setPlaying(on) {
    playing = on;
    seq.classList.toggle('is-paused', !on);
    if (ctl) {
      ctl.setAttribute('aria-pressed', on ? 'false' : 'true');
      const lab = ctl.getAttribute(on ? 'data-label-pause' : 'data-label-play');
      ctl.setAttribute('aria-label', lab);
      const txt = ctl.querySelector('[data-play-text]');
      if (txt) txt.textContent = ctl.getAttribute(on ? 'data-text-pause' : 'data-text-play');
    }
    last = 0;
    if (on) kick();
  }
  if (ctl) ctl.addEventListener('click', () => setPlaying(!playing));

  w.addEventListener('resize', () => { resize(); kick(); }, { passive: true });
  d.addEventListener('visibilitychange', () => { last = 0; kick(); });
  if ('IntersectionObserver' in w) new IntersectionObserver((es) => { active = es[0].isIntersecting; last = 0; if (active) kick(); }).observe(seq);
  resize();
  kick();
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { resize(); kick(); });
  w.__komoDental = {
    frame: () => frame(true),
    progress: () => p,
    // Pour les captures : fige le film à la progression p.
    seek: (q) => { forced = clamp(q, 0, 1); setPlaying(false); frame(true); },
    play: () => { forced = null; setPlaying(true); }
  };
}
