// Cœur · Fréquence cardiaque au repos par la caméra (protocole 1.0.0)
// Photopléthysmographie : à chaque battement, le sang qui afflue absorbe un peu plus de lumière.
// - Doigt : index sur l'objectif arrière, éclairé par le flash quand le navigateur le permet.
// - Visage : caméra avant, front et joues, méthode POS (Wang et al., 2017).
// 30 secondes d'enregistrement, analyse spectrale sur l'appareil, contrôle de la qualité du signal.

import { analyzeHeartRate, dominantRate, resample, detrend, fingerSignal } from '../engine/ppg.js';
import { onEachFrame } from '../engine/camera.js';
import { isSkin } from '../engine/image.js';
import { FACE, checkFrame } from './skin.js';
import { liveStep } from './vision-ui.js';

export const RECORD = { durationMs: 30000, settleMs: 1000, lostMs: 1500, liveWindowS: 10, waveS: 6, forceAfterMs: 20000 };

// Doigt bien posé : image rouge, assez lumineuse (lumière transmise à travers le doigt).
export const fingerCovered = (f) => f.r > 60 && f.r > 1.4 * f.g && f.r > 1.4 * f.b;

function drawCover(g, video, w, h) {
  const vw = video.videoWidth || w;
  const vh = video.videoHeight || h;
  const scale = Math.max(w / vw, h / vh);
  const sw = w / scale;
  const sh = h / scale;
  g.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, w, h);
}

// Moyennes RVB des pixels de peau du front et des joues (image portrait 3:4 non inversée).
function faceMeans(img) {
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (const z of Object.values(FACE.zones)) {
    const x0 = Math.floor(z.x * img.width);
    const y0 = Math.floor(z.y * img.height);
    const x1 = Math.ceil((z.x + z.w) * img.width);
    const y1 = Math.ceil((z.y + z.h) * img.height);
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const i = (y * img.width + x) * 4;
        const R = img.data[i];
        const G = img.data[i + 1];
        const B = img.data[i + 2];
        if (!isSkin(R, G, B)) continue;
        r += R; g += G; b += B; n += 1;
      }
    }
  }
  return n ? { r: r / n, g: g / n, b: b / n } : { r: 0, g: 0, b: 0 };
}

function meansOf(img) {
  let r = 0;
  let g = 0;
  let b = 0;
  const n = img.data.length / 4;
  for (let i = 0; i < img.data.length; i += 4) { r += img.data[i]; g += img.data[i + 1]; b += img.data[i + 2]; }
  return { r: r / n, g: g / n, b: b / n };
}

// Signal affiché en direct (le calcul final, lui, reprend tout l'enregistrement).
function liveTrace(frames, method) {
  const rs = resample(frames, 30);
  if (rs.g.length < 40) return [];
  const raw = method === 'finger' ? fingerSignal(rs.r, rs.g).signal : rs.g.map((v) => v);
  return detrend(raw, 30, 1);
}

function drawWave(canvas, values) {
  const g = canvas.getContext('2d');
  const w = canvas.width;
  const hh = canvas.height;
  g.clearRect(0, 0, w, hh);
  if (values.length < 2) return;
  const sorted = values.map(Math.abs).sort((a, b) => a - b);
  const amp = sorted[Math.floor(sorted.length * 0.95)] || 1;
  g.lineWidth = 2.5 * (globalThis.devicePixelRatio || 1);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const grad = g.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, 'rgba(255,90,31,0)');
  grad.addColorStop(0.25, 'rgba(255,90,31,0.6)');
  grad.addColorStop(1, '#ff5a1f');
  g.strokeStyle = grad;
  g.beginPath();
  values.forEach((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = hh / 2 - (Math.max(-1.2, Math.min(1.2, v / amp)) * hh) / 2.6;
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  });
  g.stroke();
}

async function run(ctx, { method = 'finger' } = {}) {
  const { h, stage } = ctx;
  const finger = method === 'finger';
  let cam;
  try {
    cam = await ctx.openCamera(finger ? { facing: 'environment', torch: true, width: 640, height: 480 } : { facing: 'user', width: 640, height: 480 });
  } catch (err) {
    return { aborted: true, reason: `Caméra inaccessible : ${err.message}. Autorisez la caméra dans les réglages du navigateur.` };
  }
  ctx.keepAwake?.();
  if (finger && !cam.torchOn) {
    await liveStep(ctx, {
      art: 'light',
      title: 'Le flash ne s’allume pas sur ce téléphone',
      text: 'Le navigateur ne donne pas accès au flash. Placez-vous près d’une lampe ou d’une fenêtre : la lumière doit traverser le bout de votre doigt. Sinon, choisissez la mesure par le visage.',
      ok: 'Essayer quand même',
    });
  }

  // Interface : orbe (aperçu caméra rond), anneau de progression, BPM en direct, tracé du pouls.
  const orbSize = 220;
  const view = h('canvas', { class: `orb-canvas ${finger ? '' : 'mirror'}`, width: 300, height: 400 });
  const vg = view.getContext('2d', { willReadFrequently: true });
  const orb = h('div', { class: 'orb' }, view);
  orb.insertAdjacentHTML('beforeend', `<svg class="orb-ring" viewBox="0 0 ${orbSize} ${orbSize}" aria-hidden="true"><circle cx="${orbSize / 2}" cy="${orbSize / 2}" r="${orbSize / 2 - 4}" class="orb-track"/><circle cx="${orbSize / 2}" cy="${orbSize / 2}" r="${orbSize / 2 - 4}" class="orb-progress" pathLength="100"/></svg>`);
  const ringEl = orb.querySelector('.orb-progress');
  const bpm = h('span', { class: 'bpm-value' }, '—');
  const bpmLabel = h('span', { class: 'bpm-label' }, 'bpm');
  const wave = h('canvas', { class: 'wave', width: 600 * (globalThis.devicePixelRatio > 1 ? 2 : 1), height: 120 * (globalThis.devicePixelRatio > 1 ? 2 : 1) });
  const hint = h('p', { class: 'cam-hint' }, finger ? 'Posez l’index sur l’objectif et le flash' : 'Placez votre visage dans le cercle, face à la lumière');
  const timer = h('span', { class: 'pulse-timer mono' }, '30 s');
  const force = h('button', { class: 'btn btn-ghost hidden', type: 'button' }, 'Mesurer quand même');
  stage.replaceChildren(h('div', { class: 'pulse' }, orb, h('div', { class: 'bpm' }, bpm, bpmLabel), wave, h('div', { class: 'pulse-foot' }, hint, timer), force));
  ctx.say(finger ? 'Posez l’index sur l’objectif arrière, sans appuyer fort.' : 'Placez votre visage dans le cercle et ne bougez plus.');

  const small = document.createElement('canvas');
  small.width = finger ? 48 : 120;
  small.height = finger ? 36 : 160;
  const sg = small.getContext('2d', { willReadFrequently: true });

  return new Promise((resolve) => {
    let phase = 'place';
    let okSince = null;
    let lostSince = null;
    let recStart = null;
    let lastLive = 0;
    let prevLuma = null;
    let forced = false;
    const startedAt = performance.now();
    const frames = [];
    const recent = [];

    const finish = () => {
      stop();
      cam.stop();
      ctx.beep(1100, 90);
      ctx.vibrate([30, 60, 30]);
      const analysis = analyzeHeartRate(frames, method);
      if (forced) analysis.quality.flags.push('Mesure lancée sans que le doigt ou le visage soit bien détecté.');
      analysis.quality.valid = analysis.quality.flags.length === 0;
      resolve({
        method,
        raw: {
          torch: cam.torchOn,
          settings: { width: cam.settings.width, height: cam.settings.height, frameRate: cam.settings.frameRate },
          frames: frames.map((f) => [Math.round(f.t), Math.round(f.r * 10) / 10, Math.round(f.g * 10) / 10, Math.round(f.b * 10) / 10]),
          detail: analysis.detail,
        },
        result: analysis.result,
        quality: analysis.quality,
      });
    };

    force.onclick = () => { forced = true; phase = 'record'; recStart = performance.now(); frames.length = 0; force.classList.add('hidden'); };

    const stop = onEachFrame(cam.video, (t) => {
      // Aperçu rond
      drawCover(vg, cam.video, 300, 400);
      // Mesure
      let m;
      let ok;
      if (finger) {
        drawCover(sg, cam.video, small.width, small.height);
        m = meansOf(sg.getImageData(0, 0, small.width, small.height));
        ok = fingerCovered(m);
      } else {
        drawCover(sg, cam.video, small.width, small.height);
        const img = sg.getImageData(0, 0, small.width, small.height);
        const c = checkFrame(img, prevLuma);
        prevLuma = c.luma;
        m = faceMeans(img);
        ok = c.checks.framed && c.checks.light;
      }
      const f = { t, ...m };
      recent.push(f);
      while (recent.length && t - recent[0].t > RECORD.waveS * 1000) recent.shift();
      drawWave(wave, liveTrace(recent, method));
      orb.classList.toggle('ok', ok);

      if (phase === 'place') {
        if (ok) {
          okSince = okSince ?? t;
          hint.textContent = 'Parfait, ne bougez plus';
          if (t - okSince > RECORD.settleMs) {
            phase = 'record';
            recStart = t;
            frames.length = 0;
            ctx.say('Ne bougez plus. Respirez normalement.');
            ctx.vibrate(20);
          }
        } else {
          okSince = null;
          if (t - startedAt > RECORD.forceAfterMs) force.classList.remove('hidden');
        }
        return;
      }

      // Enregistrement
      if (!ok && !forced) {
        lostSince = lostSince ?? t;
        hint.textContent = finger ? 'Gardez le doigt sur l’objectif' : 'Restez dans le cercle';
        if (t - lostSince > RECORD.lostMs) {
          phase = 'place';
          okSince = null;
          lostSince = null;
          frames.length = 0;
          ringEl.style.strokeDashoffset = '100';
          bpm.textContent = '—';
          ctx.say(finger ? 'Replacez le doigt.' : 'Replacez votre visage.');
          return;
        }
      } else {
        lostSince = null;
        hint.textContent = 'Mesure en cours, respirez normalement';
      }
      frames.push(f);
      const elapsed = t - recStart;
      ringEl.style.strokeDashoffset = String(100 - Math.min(100, (elapsed / RECORD.durationMs) * 100));
      timer.textContent = `${Math.max(0, Math.ceil((RECORD.durationMs - elapsed) / 1000))} s`;
      if (elapsed > RECORD.liveWindowS * 1000 && t - lastLive > 1000) {
        lastLive = t;
        const win = frames.filter((x) => t - x.t <= RECORD.liveWindowS * 1000);
        const rs = resample(win, 30);
        const sig = finger ? fingerSignal(rs.r, rs.g).signal : rs.g;
        const est = dominantRate(detrend(sig, 30), 30);
        if (Number.isFinite(est.bpm)) {
          bpm.textContent = String(Math.round(est.bpm));
          orb.style.setProperty('--beat', `${(60 / est.bpm).toFixed(2)}s`);
          orb.classList.add('beating');
        }
      }
      if (elapsed >= RECORD.durationMs) finish();
    });
  });
}

export default {
  id: 'cardio.hr-rest',
  domain: 'cardiovascular',
  title: 'Fréquence cardiaque au repos',
  short: 'L’index sur la caméra pendant 30 secondes, ou votre visage à la lumière.',
  protocolVersion: '1.0.0',
  duration: '1 min',
  sensors: ['Caméra', 'Flash'],
  measures: ['Pouls au repos', 'Netteté du signal', 'Stabilité'],
  why: 'Le pouls au repos, mesuré dans les mêmes conditions, est un repère simple de votre forme et de votre récupération. Une hausse durable de quelques battements peut refléter fatigue, stress ou maladie qui commence.',
  evidence: {
    grade: 'B',
    why: 'La mesure du pouls par la caméra du téléphone a été comparée à l’électrocardiogramme chez des adultes en bonne santé, avec de faibles écarts au repos, un peu moins bons par le visage. La version KŌMØ n’a pas encore été validée elle-même.',
  },
  safety: null,
  guide: [
    { art: 'quiet', title: 'Assis, au calme, depuis 5 minutes', text: 'Pas d’effort ni de café juste avant. Mesurez de préférence le matin, au même moment de la journée.' },
    { art: 'finger', title: 'Le bout de l’index sur l’objectif', text: 'Couvrez l’objectif arrière et le flash, sans appuyer fort. Le flash peut chauffer un peu : c’est normal.' },
    { art: 'face', title: 'Ou sans contact, par le visage', text: 'Face à une fenêtre, visage immobile dans le cercle. Un peu moins précis que le doigt.' },
  ],
  methods: [
    { value: 'finger', label: 'Doigt sur la caméra arrière', text: 'Le plus précis. Le flash s’allume si votre téléphone le permet.', primary: true },
    { value: 'face', label: 'Visage, caméra avant', text: 'Sans contact. Demande une bonne lumière et de rester immobile.' },
  ],
  limits: [
    'Ce n’est pas un électrocardiogramme : la mesure ne détecte pas les troubles du rythme comme la fibrillation atriale.',
    'Les mouvements, le froid (doigts pâles) et une pression trop forte du doigt dégradent le signal ; la mesure est alors refusée.',
    'Les mesures par le doigt et par le visage ne sont comparées qu’entre elles, jamais l’une avec l’autre.',
    'Pouls très bas ou très haut avec malaise, essoufflement ou douleur dans la poitrine : appelez le 15.',
  ],
  references: [
    { label: 'Yan B.P. et al. (2017). Resting and Postexercise Heart Rate Detection From Fingertip and Facial Photoplethysmography Using a Smartphone Camera: A Validation Study. JMIR mHealth and uHealth, 5(3), e33.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5368348' },
    { label: 'Wang W., den Brinker A.C., Stuijk S. & de Haan G. (2017). Algorithmic Principles of Remote PPG. IEEE Transactions on Biomedical Engineering, 64(7), 1479–1491.', url: 'https://doi.org/10.1109/TBME.2016.2609282' },
    { label: 'American Heart Association. All About Heart Rate (Pulse).', url: 'https://www.heart.org/en/health-topics/high-blood-pressure/the-facts-about-high-blood-pressure/all-about-heart-rate-pulse' },
  ],
  run,
};
