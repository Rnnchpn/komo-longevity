// Capture caméra et résumé des images (moyennes RVB dans une zone), entièrement sur l'appareil.
// Rien n'est envoyé : les images sont analysées dans le navigateur puis oubliées
// (seul le module peau garde une vignette, dans le stockage local du téléphone).

export async function openCamera({ facing = 'user', torch = false, width = 640, height = 480 } = {}) {
  const md = globalThis.navigator?.mediaDevices;
  if (!md?.getUserMedia) throw new Error('Caméra non disponible dans ce navigateur.');
  const stream = await md.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: facing }, width: { ideal: width }, height: { ideal: height }, frameRate: { ideal: 30 } },
  });
  const track = stream.getVideoTracks()[0];
  let torchOn = false;
  if (torch) {
    try {
      const caps = track.getCapabilities?.() || {};
      if (caps.torch) {
        await track.applyConstraints({ advanced: [{ torch: true }] });
        torchOn = true;
      }
    } catch { torchOn = false; }
  }
  const video = document.createElement('video');
  video.setAttribute('playsinline', '');
  video.muted = true;
  video.srcObject = stream;
  await video.play();
  return {
    stream,
    track,
    video,
    torchOn,
    settings: track.getSettings?.() || {},
    stop() {
      if (torchOn) track.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {});
      stream.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    },
  };
}

// Moyennes RVB d'une ou plusieurs zones (fractions de l'image : {x, y, w, h} entre 0 et 1).
export function makeSampler(video, zones = [{ x: 0, y: 0, w: 1, h: 1 }], size = 96) {
  const canvas = document.createElement('canvas');
  const ratio = (video.videoHeight || 3) / (video.videoWidth || 4);
  canvas.width = size;
  canvas.height = Math.max(1, Math.round(size * ratio));
  const g = canvas.getContext('2d', { willReadFrequently: true });
  return () => {
    g.drawImage(video, 0, 0, canvas.width, canvas.height);
    let r = 0;
    let gr = 0;
    let b = 0;
    let n = 0;
    for (const z of zones) {
      const x = Math.floor(z.x * canvas.width);
      const y = Math.floor(z.y * canvas.height);
      const w = Math.max(1, Math.floor(z.w * canvas.width));
      const h = Math.max(1, Math.floor(z.h * canvas.height));
      const data = g.getImageData(x, y, w, h).data;
      for (let i = 0; i < data.length; i += 4) {
        r += data[i];
        gr += data[i + 1];
        b += data[i + 2];
        n += 1;
      }
    }
    return { r: r / n, g: gr / n, b: b / n };
  };
}

// Appelle onFrame(t) à chaque nouvelle image vidéo (requestVideoFrameCallback si disponible).
export function onEachFrame(video, onFrame) {
  let stopped = false;
  if (typeof video.requestVideoFrameCallback === 'function') {
    const loop = (now, meta) => {
      if (stopped) return;
      onFrame(meta?.mediaTime !== undefined ? performance.now() : now);
      video.requestVideoFrameCallback(loop);
    };
    video.requestVideoFrameCallback(loop);
  } else {
    let last = -1;
    const loop = () => {
      if (stopped) return;
      if (video.currentTime !== last) {
        last = video.currentTime;
        onFrame(performance.now());
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  return () => { stopped = true; };
}
