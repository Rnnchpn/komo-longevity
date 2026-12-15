// Accès aux capteurs du navigateur, sur l'appareil uniquement.
// Une application web n'ouvre pas Apple Santé ; le flash dépend du navigateur (voir camera.js).

export function deviceInfo(nav = globalThis.navigator, scr = globalThis.screen) {
  const ua = nav?.userAgent || '';
  const touch = (nav?.maxTouchPoints || 0) > 0;
  const isIPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch);
  const isPhone = /iPhone|Android.+Mobile/.test(ua);
  const kind = isIPad ? 'tablet' : isPhone ? 'phone' : touch ? 'tablet' : 'desktop';
  return {
    kind,
    platform: /iPhone|iPad/.test(ua) || isIPad ? 'ios' : /Android/.test(ua) ? 'android' : 'other',
    screen: scr ? { w: scr.width, h: scr.height, dpr: globalThis.devicePixelRatio || 1 } : null,
    userAgent: ua,
  };
}

export function capabilities() {
  const w = globalThis;
  return {
    motion: typeof w.DeviceMotionEvent !== 'undefined',
    motionNeedsPermission: typeof w.DeviceMotionEvent?.requestPermission === 'function',
    camera: Boolean(w.navigator?.mediaDevices?.getUserMedia),
    microphone: Boolean(w.navigator?.mediaDevices?.getUserMedia),
    touch: (w.navigator?.maxTouchPoints || 0) > 0,
    speech: typeof w.speechSynthesis !== 'undefined',
    wakeLock: Boolean(w.navigator?.wakeLock),
    vibrate: typeof w.navigator?.vibrate === 'function',
  };
}

// Sur iOS, la permission doit être demandée pendant un geste de l'utilisateur.
export async function requestMotionPermission() {
  const DME = globalThis.DeviceMotionEvent;
  if (!DME) return 'unsupported';
  if (typeof DME.requestPermission !== 'function') return 'granted';
  try {
    // iOS répond « granted » ou « denied ». Certains Chrome récents exposent aussi requestPermission
    // et peuvent répondre « prompt » alors que les mesures arrivent : seul un refus explicite bloque le test
    // (si aucune mesure n'arrive, la qualité du résultat le signale).
    const state = await DME.requestPermission();
    return state === 'denied' ? 'denied' : 'granted';
  } catch {
    return 'denied';
  }
}

// Enregistre l'accéléromètre. Renvoie { stop() -> échantillons }.
export function recordMotion() {
  const samples = [];
  const onMotion = (e) => {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x === null) return;
    samples.push({ t: performance.now(), ax: a.x, ay: a.y, az: a.z });
  };
  globalThis.addEventListener('devicemotion', onMotion);
  return {
    samples,
    stop() {
      globalThis.removeEventListener('devicemotion', onMotion);
      return samples;
    },
  };
}

export async function keepAwake() {
  try {
    const lock = await globalThis.navigator?.wakeLock?.request('screen');
    return () => lock?.release?.();
  } catch {
    return () => {};
  }
}

export function speak(text, lang = 'fr-FR') {
  const synth = globalThis.speechSynthesis;
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 1;
  synth.speak(u);
}

let audioCtx = null;
export function beep(freq = 880, ms = 160) {
  try {
    audioCtx = audioCtx || new (globalThis.AudioContext || globalThis.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.15;
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + ms / 1000);
  } catch { /* son indisponible */ }
}

export function vibrate(pattern = 60) {
  globalThis.navigator?.vibrate?.(pattern);
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
