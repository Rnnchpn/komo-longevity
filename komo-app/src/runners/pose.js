// Tests filmés du corps entier (posture, squats, amplitudes) : points du corps estimés sur l'appareil par MediaPipe Pose.
import { h, sleep } from '../ui/dom.js';
import { screen, bigTimer, aborted, waitButton } from '../ui/kit.js';
import { openCamera, onFrames, keepAwake, grab, recordMotion, requestMotion } from '../core/sensors.js';
import { poseModel, videoTs } from '../core/models.js';
import { saveMedia } from '../core/store.js';
import { toPx, P } from '../signal/pose.js';
import { angleBetween } from '../signal/motion.js';

const LINKS = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 29], [28, 30], [7, 11], [8, 12]];
const KEY = [P.lShoulder, P.rShoulder, P.lHip, P.rHip, P.lKnee, P.rKnee, P.lAnkle, P.rAnkle];

export async function run(def, ctx) {
  const cfg = def.pose;
  const { voice, signal } = ctx;
  const stop = aborted(signal);
  screen(ctx, h('h2', 'Préparation de la caméra'), h('p.hint', 'Chargement du modèle de détection du corps (calcul sur votre appareil, aucune image envoyée).'));
  const [model, cam] = await Promise.all([poseModel(), openCamera({ facing: cfg.facing ?? 'user', width: 1280, height: 720 })]);
  const tiltRec = cfg.vertical && (await requestMotion()) ? recordMotion() : null;
  await keepAwake(true);
  const stage = h('div.camstage', cam.video, h('canvas.overlay'));
  if (cfg.facing !== 'environment') stage.classList.add('mirror');
  const overlay = stage.querySelector('canvas');
  const views = {};
  let latest = null, frameLog = null;
  const stopFrames = onFrames(cam.video, () => {
    if (!cam.video.videoWidth) return;
    const res = model.detectForVideo(cam.video, videoTs());
    const lm = res.landmarks?.[0];
    const w = cam.video.videoWidth, hh = cam.video.videoHeight;
    latest = lm ? { t: performance.now() / 1000, p: toPx(lm, w, hh), world: res.worldLandmarks?.[0] ?? null } : null;
    if (frameLog && latest) frameLog.push(latest);
    draw(overlay, latest, w, hh);
  });
  try {
    for (const v of cfg.views) {
      const timer = bigTimer(), status = h('p.status', ''), tilt = h('p.hint', '');
      const ready = waitButton('Je suis en place', 'primary');
      screen(ctx, h('h2', v.text), stage, status, tilt, timer.el, h('div.actions', ready.el));
      if (v.say) voice.say(v.say, { wait: false });
      // Prêt : bouton, puis compte à rebours (temps de se placer).
      let visible = false;
      const watch = setInterval(() => {
        visible = !!latest && KEY.every(k => (v.need ?? KEY).includes(k) ? latest.p[k].v > 0.5 : true);
        status.textContent = visible ? 'Corps détecté' : v.needText ?? 'Placez-vous pour que tout le corps soit dans l’image';
        status.classList.toggle('ok', visible);
        if (tiltRec?.rec.t.length > 10) {
          const r = tiltRec.rec, n = r.t.length - 1;
          const ang = angleBetween([r.ax[n], r.ay[n], r.az[n]], [0, 1, 0]);
          const a = Math.min(ang, 180 - ang);
          tilt.textContent = `Téléphone : ${a.toFixed(0)}° de la verticale${a > 5 ? ' — redressez-le' : ''}`;
        }
      }, 200);
      await Promise.race([ready.clicked, stop]);
      ready.el.remove();
      await Promise.race([voice.countdown(v.countdown ?? 5, i => timer.set(i || 'Ne bougez plus'), signal), stop]);
      frameLog = [];
      const dur = v.track ?? v.dur ?? 1.5;
      const t0 = performance.now();
      let photoId = null;
      while ((performance.now() - t0) / 1000 < dur) {
        timer.set(v.track ? Math.ceil(dur - (performance.now() - t0) / 1000) : 'Ne bougez plus');
        if (v.photo && !photoId && (performance.now() - t0) / 1000 > dur / 2 && ctx.consent?.photos) {
          const g = grab(cam.video);
          photoId = await saveMedia(await g.blob(), { testId: def.id, view: v.id });
        }
        await Promise.race([sleep(100), stop]);
      }
      clearInterval(watch);
      voice.beep({ freq: 520, ms: 250 });
      views[v.id] = { frames: frameLog, w: cam.video.videoWidth, h: cam.video.videoHeight, photoId, visibleAtStart: visible };
      frameLog = null;
    }
  } finally {
    stopFrames(); cam.stop(); tiltRec?.stop();
    await keepAwake(false);
  }
  const out = def.analyze({ views, ctx });
  out.media = Object.values(views).map(v => v.photoId).filter(Boolean);
  return out;
}

function draw(canvas, frame, w, h) {
  if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, w, h);
  if (!frame) return;
  c.lineWidth = Math.max(3, w / 250); c.strokeStyle = 'rgba(141,153,255,.9)'; c.fillStyle = '#fff';
  for (const [a, b] of LINKS) {
    const p = frame.p[a], q = frame.p[b];
    if (p.v < 0.4 || q.v < 0.4) continue;
    c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke();
  }
  for (const k of [...KEY, 13, 14, 15, 16, 7, 8]) { const p = frame.p[k]; if (p.v > 0.4) { c.beginPath(); c.arc(p.x, p.y, w / 160, 0, 7); c.fill(); } }
}

/** Moyenne des positions des points sur plusieurs images (capture stable). */
export function averageFrames(frames) {
  if (!frames.length) return null;
  return frames[0].p.map((_, k) => {
    const pts = frames.map(f => f.p[k]);
    return { x: pts.reduce((s, p) => s + p.x, 0) / pts.length, y: pts.reduce((s, p) => s + p.y, 0) / pts.length, v: Math.min(...pts.map(p => p.v)) };
  });
}
