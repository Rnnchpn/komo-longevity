// Pouls par la caméra : doigt sur l'objectif arrière, flash allumé si l'appareil le permet.
import { h, sleep } from '../ui/dom.js';
import { screen, bigTimer, progressBar, aborted, liveTrace, waitButton } from '../ui/kit.js';
import { openCamera, onFrames, keepAwake } from '../core/sensors.js';
import { fingerCoverage } from '../signal/ppg.js';

/**
 * def.ppg = { phases: [{ id, text, say, dur, record:true } | { id, text, say, dur, record:false, metronome:bpm }] }
 * def.analyze({ phases: { id: { t, r, g, b, coverage } }, torch, ctx }) → résultat
 */
export async function run(def, ctx) {
  const { voice, signal } = ctx;
  const stop = aborted(signal);
  const cam = await openCamera({ facing: 'environment', width: 640, height: 480, torch: true, fps: 30 });
  await keepAwake(true);
  const canvas = document.createElement('canvas');
  canvas.width = 40; canvas.height = 30;
  const c2d = canvas.getContext('2d', { willReadFrequently: true });
  const phases = {};
  try {
    if (!cam.torchOn) {
      screen(ctx, h('h2', 'Flash indisponible'), h('p', 'Cet appareil ne permet pas d’allumer le flash depuis le navigateur. Placez-vous près d’une lampe ou d’une fenêtre bien éclairée : la lumière doit traverser le doigt.'));
      const b = waitButton('Continuer'); ctx.el.querySelector('.run').append(h('div.actions', b.el));
      await Promise.race([b.clicked, stop]);
    }
    for (const ph of def.ppg.phases) {
      const timer = bigTimer(), bar = progressBar(), trace = liveTrace(), status = h('p.status', 'Posez le doigt…');
      screen(ctx, h('h2', ph.text), timer.el, ph.record ? status : null, ph.record ? trace.el : null, bar.el);
      if (ph.say) await Promise.race([voice.say(ph.say), stop]);
      if (!ph.record) {
        const stopMetro = ph.metronome ? voice.metronome(ph.metronome) : null;
        const t0 = performance.now();
        while ((performance.now() - t0) / 1000 < ph.dur) {
          const t = (performance.now() - t0) / 1000;
          timer.set(Math.ceil(ph.dur - t)); bar.set(t / ph.dur);
          await Promise.race([sleep(200), stop]);
        }
        stopMetro?.();
        voice.beep({ freq: 1040, ms: 300 });
        continue;
      }
      // Attend que le doigt couvre l'objectif (au plus 20 s), puis enregistre.
      const data = { t: [], r: [], g: [], b: [], covered: [] };
      let started = null, coveredSince = null;
      const end = new Promise(resolve => {
        const stopFrames = onFrames(cam.video, () => {
          c2d.drawImage(cam.video, 0, 0, 40, 30);
          const px = c2d.getImageData(0, 0, 40, 30).data;
          let r = 0, g = 0, b = 0, r2 = 0;
          for (let i = 0; i < px.length; i += 4) { r += px[i]; g += px[i + 1]; b += px[i + 2]; r2 += px[i] * px[i]; }
          const n = px.length / 4; r /= n; g /= n; b /= n;
          const spread = Math.sqrt(Math.max(0, r2 / n - r * r));
          const ok = fingerCoverage({ r, g, b, spread });
          const now = performance.now() / 1000;
          if (started === null) {
            status.textContent = ok ? 'Doigt bien placé, ne bougez plus' : 'Couvrez entièrement l’objectif et le flash, sans appuyer fort';
            if (ok) { coveredSince ??= now; if (now - coveredSince > 1.5) { started = now; voice.beep({ freq: 880, ms: 120 }); } } else coveredSince = null;
            return;
          }
          const t = now - started;
          data.t.push(t); data.r.push(r); data.g.push(g); data.b.push(b); data.covered.push(ok);
          trace.push(-r); trace.draw();
          status.textContent = ok ? 'Mesure en cours, restez immobile' : 'Le doigt a bougé : replacez-le';
          timer.set(Math.ceil(ph.dur - t)); bar.set(t / ph.dur);
          if (t >= ph.dur) { stopFrames(); resolve(); }
        });
        signal?.addEventListener('abort', () => { stopFrames(); resolve(); }, { once: true });
      });
      await Promise.race([end, stop]);
      voice.beep({ freq: 520, ms: 300 });
      phases[ph.id] = { ...data, coverage: data.covered.filter(Boolean).length / Math.max(1, data.covered.length) };
    }
  } finally {
    cam.stop();
    await keepAwake(false);
  }
  const out = def.analyze({ phases, torch: cam.torchOn, ctx });
  out.conditions = { ...(out.conditions ?? {}), torch: cam.torchOn, camera: cam.settings?.width ? `${cam.settings.width}×${cam.settings.height}` : '' };
  out.raw = Object.fromEntries(Object.entries(phases).map(([k, v]) => [k, { t: v.t.map(x => +x.toFixed(3)), r: v.r.map(x => +x.toFixed(2)), g: v.g.map(x => +x.toFixed(2)) }]));
  return out;
}
