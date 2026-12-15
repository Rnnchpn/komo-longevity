// Microphone : niveau sonore et périodicité de la voix, calculés sur le téléphone.
// Rien n'est enregistré ni envoyé : seuls des niveaux (dB) et un indice de périodicité par trame sont gardés.

// Niveau efficace d'une trame, en dB relatifs à la pleine échelle (dBFS).
export function levelDb(buf) {
  let sum = 0;
  for (let i = 0; i < buf.length; i += 1) sum += buf[i] * buf[i];
  const rms = Math.sqrt(sum / Math.max(1, buf.length));
  return rms > 0 ? 20 * Math.log10(rms) : -120;
}

// Périodicité (0 à 1) : maximum de l'autocorrélation normalisée pour une fréquence fondamentale
// entre minHz et maxHz. Une voix tenue (« aaa ») est très périodique ; un souffle ou un bruit ne l'est pas.
// Le signal est d'abord ramené vers 12 kHz (moyenne de blocs) pour alléger le calcul sur le téléphone.
export function periodicity(buf, sampleRate, { minHz = 70, maxHz = 400 } = {}) {
  const d = Math.max(1, Math.round(sampleRate / 12000));
  const fs = sampleRate / d;
  const n = Math.floor(buf.length / d);
  const x = new Float32Array(n);
  let m = 0;
  for (let i = 0; i < n; i += 1) {
    let s = 0;
    for (let k = 0; k < d; k += 1) s += buf[i * d + k];
    x[i] = s / d;
    m += x[i];
  }
  m /= n || 1;
  for (let i = 0; i < n; i += 1) x[i] -= m;
  const minLag = Math.max(1, Math.floor(fs / maxHz));
  const maxLag = Math.min(n - 2, Math.ceil(fs / minHz));
  let best = 0;
  for (let lag = minLag; lag <= maxLag; lag += 1) {
    let xy = 0;
    let xx = 0;
    let yy = 0;
    for (let i = 0; i + lag < n; i += 1) {
      xy += x[i] * x[i + lag];
      xx += x[i] * x[i];
      yy += x[i + lag] * x[i + lag];
    }
    const r = xx > 0 && yy > 0 ? xy / Math.sqrt(xx * yy) : 0;
    if (r > best) best = r;
  }
  return best;
}

// Ouvre le microphone sans traitement automatique (pas de réduction de bruit ni de gain automatique,
// qui fausseraient la détection de la fin du son). Renvoie un lecteur de trames et une fonction d'arrêt.
export async function openMic({ fftSize = 2048 } = {}) {
  const md = globalThis.navigator?.mediaDevices;
  if (!md?.getUserMedia) throw new Error('microphone indisponible sur ce navigateur');
  const stream = await md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  const ac = new Ctx();
  // Sans geste de l'utilisateur, certains navigateurs laissent resume() en attente : on n'attend pas plus de 500 ms,
  // le module propose alors un bouton pour activer le micro.
  if (ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
  const src = ac.createMediaStreamSource(stream);
  const analyser = ac.createAnalyser();
  analyser.fftSize = fftSize;
  analyser.smoothingTimeConstant = 0;
  src.connect(analyser);
  const buf = new Float32Array(analyser.fftSize);
  return {
    sampleRate: ac.sampleRate,
    get running() { return ac.state === 'running'; },
    resume: () => ac.resume(),
    frame() {
      analyser.getFloatTimeDomainData(buf);
      return { t: performance.now(), db: levelDb(buf), ac: periodicity(buf, ac.sampleRate) };
    },
    stop() {
      stream.getTracks().forEach((tr) => tr.stop());
      ac.close().catch(() => {});
    },
  };
}
