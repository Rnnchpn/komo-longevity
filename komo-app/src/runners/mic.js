// Tests par le micro : contrôle du bruit ambiant, voyelle tenue, lecture à voix haute.
import { h, sleep } from '../ui/dom.js';
import { screen, bigTimer, aborted, waitButton, levelMeter, progressBar } from '../ui/kit.js';
import { recordAudio, keepAwake } from '../core/sensors.js';
import { frameDb, noiseFloor } from '../signal/audio.js';

/** Mesure le bruit ambiant pendant ms millisecondes (dBFS, non calibré). */
export async function ambient(ctx, ms = 3000) {
  const meter = levelMeter();
  screen(ctx, h('h2', 'Silence, s’il vous plaît'), h('p.hint', 'Mesure du bruit de la pièce pendant 3 secondes.'), meter.el);
  const rec = await recordAudio(db => meter.set(db));
  let x;
  try { await sleep(ms, ctx.signal); } finally { x = rec.stop(); }
  const { db } = frameDb(x, rec.sampleRate, 20, 50);
  return { noiseDb: noiseFloor(db), p90: [...db].sort((a, b) => a - b)[Math.floor(db.length * 0.9)] };
}

/**
 * def.mic = { trials: n, text, say, dur (s, max) , passage: { title, text, words }, tap: 'J’ai fini' }
 * def.analyze({ takes: [{ x, sr }], ambient, ctx })
 */
export async function run(def, ctx) {
  const cfg = typeof def.mic === 'function' ? def.mic(ctx) : def.mic;
  const { voice, signal } = ctx;
  const stop = aborted(signal);
  await keepAwake(true);
  try {
    const amb = await ambient(ctx);
    const takes = [];
    for (let i = 0; i < (cfg.trials ?? 1); i++) {
      const ready = waitButton(cfg.trials > 1 ? `Essai ${i + 1} sur ${cfg.trials} : commencer` : 'Commencer');
      screen(ctx, h('h2', cfg.text), cfg.passage ? h('p.hint', 'Lisez le texte à voix haute, à votre rythme habituel, dès le bip.') : null, h('div.actions', ready.el));
      if (i === 0 && cfg.say) voice.say(cfg.say, { wait: false });
      await Promise.race([ready.clicked, stop]);
      voice.beep({ freq: 880, ms: 200 });
      await sleep(250);
      const meter = levelMeter(), timer = bigTimer(), bar = progressBar();
      const end = waitButton(cfg.tap ?? 'Terminé', 'primary big');
      screen(ctx,
        cfg.passage ? h('article.passage', h('h3', cfg.passage.title), h('p', cfg.passage.text)) : h('h2', cfg.during ?? cfg.text),
        meter.el, timer.el, bar.el, h('div.actions', end.el));
      const rec = await recordAudio(db => meter.set(db));
      const t0 = performance.now();
      let ended = false, x = null;
      end.clicked.then(() => { ended = true; });
      try {
        while (!ended && (performance.now() - t0) / 1000 < (cfg.dur ?? 60)) {
          const t = (performance.now() - t0) / 1000;
          timer.set(t.toFixed(0)); bar.set(t / (cfg.dur ?? 60));
          await Promise.race([sleep(100), stop]);
        }
      } finally { x = rec.stop(); }
      takes.push({ x, sr: rec.sampleRate });
      voice.beep({ freq: 520, ms: 200 });
    }
    screen(ctx, h('h2', 'Analyse…'));
    await sleep(50);
    const out = def.analyze({ takes, ambient: amb, ctx });
    out.conditions = { ...(out.conditions ?? {}), noiseDb: Math.round(amb.noiseDb), sampleRate: takes[0]?.sr };
    return out;
  } finally {
    await keepAwake(false);
  }
}
