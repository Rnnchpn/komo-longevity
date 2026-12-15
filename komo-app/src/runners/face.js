// Tests du visage par la caméra avant : photo standardisée (peau, symétrie) et mouvements des yeux.
import { h, sleep } from '../ui/dom.js';
import { screen, bigTimer, aborted, waitButton } from '../ui/kit.js';
import { openCamera, onFrames, keepAwake, grab } from '../core/sensors.js';
import { faceModel, videoTs } from '../core/models.js';
import { saveMedia } from '../core/store.js';
import { headPose, F, gazeRatio } from '../signal/pose.js';

export async function run(def, ctx) {
  screen(ctx, h('h2', 'Préparation de la caméra'), h('p.hint', 'Chargement du modèle du visage (calcul sur votre appareil, aucune image envoyée).'));
  const [model, cam] = await Promise.all([faceModel(), openCamera({ facing: 'user', width: 1280, height: 960 })]);
  await keepAwake(true);
  try {
    return def.face.mode === 'eyes' ? await eyes(def, ctx, model, cam) : await still(def, ctx, model, cam);
  } finally {
    cam.stop();
    await keepAwake(false);
  }
}

const px = (lm, w, h) => lm.map(p => ({ x: p.x * w, y: p.y * h }));

/** Photo du visage avec contrôles : présence, distance, orientation, éclairage. Capture automatique quand tout est bon. */
async function still(def, ctx, model, cam) {
  const { voice, signal } = ctx;
  const stop = aborted(signal);
  const stage = h('div.camstage.mirror.face', cam.video, h('div.oval'));
  const checks = h('ul.checks');
  const shoot = waitButton('Prendre la photo maintenant', 'ghost');
  screen(ctx, h('h2', 'Regardez l’objectif, visage neutre'), stage, checks, h('div.actions', shoot.el));
  voice.say('Placez votre visage dans l’ovale, face à une fenêtre, sans lunettes ni maquillage. La photo se prend toute seule.', { wait: false });
  let okSince = null, last = null;
  const done = new Promise(resolve => {
    shoot.clicked.then(() => resolve('manuel'));
    const stopFrames = onFrames(cam.video, () => {
      const w = cam.video.videoWidth, hh = cam.video.videoHeight;
      const res = model.detectForVideo(cam.video, videoTs());
      const lm = res.faceLandmarks?.[0];
      if (!lm) { checks.replaceChildren(h('li.no', 'Aucun visage détecté')); okSince = null; return; }
      const pts = px(lm, w, hh);
      const pose = headPose(pts);
      const iod = Math.hypot(pts[F.rEyeOut].x - pts[F.lEyeOut].x, pts[F.rEyeOut].y - pts[F.lEyeOut].y) / w;
      const c = [
        ['Distance', iod > 0.17 && iod < 0.34, iod <= 0.17 ? 'approchez-vous' : 'reculez un peu'],
        ['Face à l’objectif', Math.abs(pose.yaw) < 8, 'tournez légèrement la tête'],
        ['Tête droite', Math.abs(pose.roll) < 6, 'redressez la tête']
      ];
      checks.replaceChildren(...c.map(([l, ok, fix]) => h(`li.${ok ? 'ok' : 'no'}`, ok ? l : `${l} : ${fix}`)));
      last = { pts, pose, iod };
      if (c.every(x => x[1])) { okSince ??= performance.now(); if (performance.now() - okSince > 1500) { stopFrames(); resolve('auto'); } }
      else okSince = null;
    });
    signal?.addEventListener('abort', stopFrames, { once: true });
  });
  const how = await Promise.race([done, stop]);
  voice.beep({ freq: 1200, ms: 80 });
  const g = grab(cam.video, 1600);
  const s = g.canvas.width / cam.video.videoWidth;
  // Points recalculés sur l'image figée (plus fiables que ceux de la dernière image vidéo).
  const res = model.detectForVideo(g.canvas, videoTs());
  const lm = res.faceLandmarks?.[0];
  const pts = lm ? px(lm, g.canvas.width, g.canvas.height) : last?.pts.map(p => ({ x: p.x * s, y: p.y * s }));
  if (!pts) throw new Error('Visage non détecté sur la photo.');
  const photoId = ctx.consent?.photos ? await saveMedia(await g.blob(), { testId: def.id }) : null;
  const out = def.analyze({ image: g.image, pts, pose: headPose(pts), capture: how, ctx });
  out.media = photoId ? [photoId] : [];
  out.conditions = { ...(out.conditions ?? {}), capture: how, resolution: `${g.canvas.width}×${g.canvas.height}` };
  return out;
}

/** Poursuite et saccades : la cible bouge à l'écran, la caméra suit la position des iris. */
async function eyes(def, ctx, model, cam) {
  const { voice, signal } = ctx;
  const stop = aborted(signal);
  const field = h('div.eyefield', h('i.target'));
  const target = field.querySelector('.target');
  const ready = waitButton('Commencer');
  screen(ctx, h('h2', 'Suivez le point des yeux, sans bouger la tête'), h('p.hint', 'Tenez l’appareil à 40 cm, posé ou calé, bien en face de vous.'), field, h('div.actions', ready.el));
  await Promise.race([ready.clicked, stop]);
  ready.el.remove();
  const log = [];
  let pos = 0.5;
  const stopFrames = onFrames(cam.video, () => {
    const res = model.detectForVideo(cam.video, videoTs());
    const lm = res.faceLandmarks?.[0];
    if (!lm) return;
    const pts = px(lm, cam.video.videoWidth, cam.video.videoHeight);
    log.push({ t: performance.now() / 1000, target: pos, gaze: gazeRatio(pts), yaw: headPose(pts).yaw });
  });
  const place = p => { pos = p; target.style.left = `${8 + p * 84}%`; };
  try {
    voice.say('Poursuite', { wait: false });
    const t0 = performance.now() / 1000;
    const marks = { pursuitStart: t0 };
    while (performance.now() / 1000 - t0 < 16) {
      place(0.5 + 0.5 * Math.sin(2 * Math.PI * 0.25 * (performance.now() / 1000 - t0)));
      await Promise.race([new Promise(r => requestAnimationFrame(r)), stop]);
    }
    marks.pursuitEnd = performance.now() / 1000;
    voice.say('Sauts du regard', { wait: false });
    await Promise.race([sleep(1200), stop]);
    marks.jumps = [];
    let side = 0;
    for (let i = 0; i < 12; i++) {
      side = 1 - side; place(side);
      marks.jumps.push({ t: performance.now() / 1000, to: side });
      await Promise.race([sleep(1200 + Math.random() * 900), stop]);
    }
    marks.end = performance.now() / 1000;
    return def.analyze({ log, marks, ctx });
  } finally { stopFrames(); }
}
