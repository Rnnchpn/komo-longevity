// Accès aux capteurs du téléphone ou de l'iPad, avec les demandes d'autorisation propres à iOS.

export const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isIPad = /iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function capabilities() {
  const md = navigator.mediaDevices;
  return {
    secure: window.isSecureContext,
    camera: !!md?.getUserMedia,
    microphone: !!md?.getUserMedia,
    motion: 'DeviceMotionEvent' in window,
    orientation: 'DeviceOrientationEvent' in window,
    touch: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
    audio: !!(window.AudioContext || window.webkitAudioContext),
    speech: 'speechSynthesis' in window,
    recognition: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
    wakeLock: 'wakeLock' in navigator,
    vibrate: 'vibrate' in navigator,
    device: isIPad ? 'iPad' : isIOS ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android' : 'Ordinateur',
    screen: { w: screen.width, h: screen.height, dpr: devicePixelRatio }
  };
}

export function deviceInfo() {
  const c = capabilities();
  return { device: c.device, ua: navigator.userAgent, screen: c.screen, lang: navigator.language };
}

/* ---------- Mouvement ---------- */


/** iOS 13+ : l'autorisation doit être demandée pendant un geste de l'utilisateur. */
/**
 * Autorisation des capteurs de mouvement. Sur iOS, requestPermission() doit être appelé de façon synchrone
 * dans un geste de l'utilisateur : la promesse est mémorisée pour que les appels suivants ne la redemandent pas
 * hors du geste. Un échec technique (appel hors geste) est oublié pour pouvoir réessayer au prochain geste.
 */
let motionPromise = null;
export function requestMotion() {
  if (motionPromise) return motionPromise;
  if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
    motionPromise = DeviceMotionEvent.requestPermission().then(r => r === 'granted', () => { motionPromise = null; return false; });
  } else motionPromise = Promise.resolve(typeof window !== 'undefined' && 'DeviceMotionEvent' in window);
  return motionPromise;
}

/**
 * Enregistre accélération (gravité comprise, m/s²) et rotation (°/s, axes x,y,z du téléphone).
 * Renvoie { rec, stop(), mark(type), samples(), elapsed() }.
 */
export function recordMotion(onSample) {
  const rec = { t: [], ax: [], ay: [], az: [], gx: [], gy: [], gz: [], marks: [] };
  let t0 = null;
  const handler = e => {
    const a = e.accelerationIncludingGravity, r = e.rotationRate;
    if (!a || a.x === null) return;
    const now = performance.now() / 1000;
    if (t0 === null) t0 = now;
    const t = now - t0;
    rec.t.push(t); rec.ax.push(a.x); rec.ay.push(a.y); rec.az.push(a.z);
    // rotationRate : alpha autour de z, beta autour de x, gamma autour de y.
    rec.gx.push(r?.beta ?? 0); rec.gy.push(r?.gamma ?? 0); rec.gz.push(r?.alpha ?? 0);
    onSample?.(t, a, r);
  };
  const start = performance.now() / 1000;
  window.addEventListener('devicemotion', handler);
  return {
    rec,
    stop() { window.removeEventListener('devicemotion', handler); return rec; },
    mark(type, extra = {}) { rec.marks.push({ type, t: t0 === null ? 0 : performance.now() / 1000 - t0, ...extra }); },
    samples: () => rec.t.length,
    elapsed: () => performance.now() / 1000 - (t0 ?? start)
  };
}

/** Vérifie que le capteur de mouvement envoie bien des données (Safari peut les bloquer). */
export async function motionAlive(ms = 600) {
  const r = recordMotion();
  await new Promise(res => setTimeout(res, ms));
  r.stop();
  return r.samples() > 5;
}

/* ---------- Caméra ---------- */

export async function openCamera({ facing = 'user', width = 1280, height = 720, torch = false, fps } = {}) {
  const constraints = { audio: false, video: { facingMode: facing, width: { ideal: width }, height: { ideal: height } } };
  if (fps) constraints.video.frameRate = { ideal: fps };
  const stream = await navigator.mediaDevices.getUserMedia(constraints);
  const track = stream.getVideoTracks()[0];
  let torchOn = false;
  if (torch) {
    try {
      const caps = track.getCapabilities?.() ?? {};
      if (caps.torch) { await track.applyConstraints({ advanced: [{ torch: true }] }); torchOn = true; }
    } catch { torchOn = false; }
  }
  const video = document.createElement('video');
  video.playsInline = true; video.muted = true; video.autoplay = true;
  video.setAttribute('playsinline', '');
  video.srcObject = stream;
  await video.play().catch(() => {});
  await new Promise(r => (video.readyState >= 2 ? r() : video.addEventListener('loadeddata', r, { once: true })));
  return {
    stream, track, video, torchOn,
    settings: track.getSettings?.() ?? {},
    stop() { stream.getTracks().forEach(t => t.stop()); video.srcObject = null; }
  };
}

/** Appelle cb à chaque nouvelle image de la vidéo (requestVideoFrameCallback si disponible). */
export function onFrames(video, cb) {
  let live = true;
  if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
    const loop = (now, meta) => { if (!live) return; cb(meta.mediaTime ?? now / 1000, now); video.requestVideoFrameCallback(loop); };
    video.requestVideoFrameCallback(loop);
  } else {
    let last = -1;
    const loop = now => { if (!live) return; if (video.currentTime !== last) { last = video.currentTime; cb(video.currentTime, now); } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  return () => { live = false; };
}

/** Capture l'image courante de la vidéo dans un canvas (taille réelle) et renvoie { canvas, image, blob() }. */
export function grab(video, maxSide = 1600) {
  const s = Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(video.videoWidth * s); c.height = Math.round(video.videoHeight * s);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(video, 0, 0, c.width, c.height);
  return {
    canvas: c,
    image: ctx.getImageData(0, 0, c.width, c.height),
    blob: () => new Promise(r => c.toBlob(r, 'image/jpeg', 0.9))
  };
}

/* ---------- Son ---------- */

let ctx = null;
export function audioContext() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** Micro sans traitement (pas d'annulation d'écho, de réduction de bruit ni de gain automatique quand c'est possible). */
export async function openMic() {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 }, video: false
  });
  const ac = audioContext();
  const src = ac.createMediaStreamSource(stream);
  return { stream, src, ac, stop() { stream.getTracks().forEach(t => t.stop()); src.disconnect(); } };
}

/**
 * Enregistre le micro en continu (échantillons bruts). Utilise un ScriptProcessor, disponible sur tous les Safari.
 * onLevel(dBFS) est appelé environ 20 fois par seconde pour l'affichage.
 */
export async function recordAudio(onLevel) {
  const mic = await openMic();
  const { ac, src } = mic;
  const chunks = [];
  const proc = ac.createScriptProcessor(2048, 1, 1);
  const mute = ac.createGain();
  mute.gain.value = 0;
  let recording = true;
  proc.onaudioprocess = e => {
    if (!recording) return;
    const d = e.inputBuffer.getChannelData(0);
    chunks.push(new Float32Array(d));
    if (onLevel) { let s = 0; for (const v of d) s += v * v; onLevel(20 * Math.log10(Math.sqrt(s / d.length) + 1e-9)); }
  };
  src.connect(proc); proc.connect(mute); mute.connect(ac.destination);
  return {
    sampleRate: ac.sampleRate,
    pause() { recording = false; },
    resume() { recording = true; },
    stop() {
      recording = false; proc.disconnect(); mute.disconnect(); mic.stop();
      const n = chunks.reduce((s, c) => s + c.length, 0), out = new Float32Array(n);
      let o = 0; for (const c of chunks) { out.set(c, o); o += c.length; }
      return out;
    }
  };
}

/* ---------- Écran ---------- */

let lock = null;
export async function keepAwake(on = true) {
  try {
    if (on && navigator.wakeLock && !lock) lock = await navigator.wakeLock.request('screen');
    if (!on && lock) { await lock.release(); lock = null; }
  } catch { lock = null; }
}

export function vibrate(ms = 60) { try { navigator.vibrate?.(ms); } catch { /* iOS : non pris en charge */ } }
