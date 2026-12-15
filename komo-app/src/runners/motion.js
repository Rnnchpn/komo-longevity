// Tests par capteur de mouvement : déroulé en phases guidées à la voix, enregistrement continu, analyse à la fin.
import { h, sleep } from '../ui/dom.js';
import { screen, bigTimer, progressBar, aborted, waitButton } from '../ui/kit.js';
import { recordMotion, requestMotion, motionAlive, keepAwake } from '../core/sensors.js';
import { uniform, G } from '../signal/motion.js';

/**
 * def.motion = {
 *   placement: 'Consigne de placement du téléphone',
 *   phases: [{ id, label, text, say, dur, maxDur, until(rec, t0, t) → bool, tap:'Libellé', countdown:3, still:true, go:'Partez', end:'Stop', metronome:bpm }],
 * }
 * def.analyze({ u, rec, marks, ctx }) → { values, flags, quality }
 */
export async function run(def, ctx) {
  const cfg = typeof def.motion === 'function' ? def.motion(ctx) : def.motion;
  if (!(await requestMotion())) throw new Error('Accès aux capteurs de mouvement refusé. Sur iPhone : Réglages › Safari › Mouvement et orientation.');
  if (!(await motionAlive())) throw new Error('Le capteur de mouvement n’envoie pas de données sur cet appareil.');
  await keepAwake(true);
  const recorder = recordMotion();
  const { voice, signal } = ctx;
  const stop = aborted(signal);
  try {
    for (const ph of cfg.phases) {
      const timer = bigTimer(), bar = progressBar();
      const tapBtn = ph.tap ? waitButton(ph.tap, 'primary big') : null;
      screen(ctx, h('p.phase', ph.label ?? ''), h('h2', ph.text), timer.el, bar.el, tapBtn ? h('div.actions', tapBtn.el) : null);
      if (ph.say) await Promise.race([voice.say(ph.say), stop]);
      if (ph.still) await Promise.race([waitStill(recorder.rec, timer), stop]);
      if (ph.countdown) await Promise.race([voice.countdown(ph.countdown, i => timer.set(i || (ph.go ?? 'Partez')), signal), stop]);
      else if (ph.go) { voice.beep({ freq: 1040, ms: 300 }); voice.say(ph.go, { wait: false }); }
      recorder.mark(`${ph.id}:start`);
      const t0 = recorder.elapsed();
      const stopMetro = ph.metronome ? voice.metronome(ph.metronome) : null;
      try { await Promise.race([phaseLoop(ph, recorder, t0, timer, bar, tapBtn), stop]); } finally { stopMetro?.(); }
      recorder.mark(`${ph.id}:end`);
      if (ph.end) { voice.beep({ freq: 520, ms: 400 }); await voice.say(ph.end); }
    }
  } finally {
    recorder.stop();
    await keepAwake(false);
  }
  const rec = recorder.rec;
  if (rec.t.length < 30) throw new Error('Trop peu de données de mouvement enregistrées.');
  const fsReal = (rec.t.length - 1) / (rec.t[rec.t.length - 1] - rec.t[0]);
  const u = uniform(rec, Math.min(100, Math.max(25, Math.round(fsReal))));
  const marks = Object.fromEntries(rec.marks.map(m => [m.type, m.t - rec.t[0]]));
  const out = def.analyze({ u, rec, marks, ctx });
  out.conditions = { ...(out.conditions ?? {}), sampleRate: Math.round(fsReal) };
  out.raw = compactRaw(u);
  return out;
}

async function phaseLoop(ph, recorder, t0, timer, bar, tapBtn) {
  const max = ph.dur ?? ph.maxDur ?? 60;
  let tapped = false;
  tapBtn?.clicked.then(() => { tapped = true; });
  let lastCheck = 0;
  for (;;) {
    const t = recorder.elapsed() - t0;
    timer.set(ph.dur ? Math.max(0, Math.ceil(ph.dur - t)) : t.toFixed(0));
    bar.set(t / max);
    if (t >= max || tapped) return;
    if (ph.until && t - lastCheck > 0.5) {
      lastCheck = t;
      if (ph.until(recorder.rec, t0, t)) return;
    }
    await sleep(100);
  }
}

/** Attend que le téléphone soit immobile (accélération proche de g) pendant 1 s. */
async function waitStill(rec, timer) {
  timer.set('Immobile…');
  const start = performance.now();
  for (;;) {
    const n = rec.t.length;
    if (n > 60) {
      let dev = 0;
      for (let i = n - 50; i < n; i++) dev = Math.max(dev, Math.abs(Math.hypot(rec.ax[i], rec.ay[i], rec.az[i]) - G));
      if (dev < 0.5) return;
    }
    if (performance.now() - start > 8000) return; // on n'insiste pas au-delà de 8 s
    await sleep(100);
  }
}

/** Signal brut sous-échantillonné (25 Hz, 3 décimales) conservé pour la traçabilité. */
function compactRaw(u) {
  const k = Math.max(1, Math.round(u.fs / 25)), r = a => Array.from(a.filter((_, i) => i % k === 0), v => Math.round(v * 1000) / 1000);
  return { fs: u.fs / k, ax: r(u.ax), ay: r(u.ay), az: r(u.az), gx: r(u.gx), gy: r(u.gy), gz: r(u.gz) };
}

/** Utilitaire pour les phases : rééchantillonne la portion enregistrée depuis t0. */
export function liveUniform(rec) {
  return rec.t.length > 60 ? uniform(rec, 50) : null;
}
