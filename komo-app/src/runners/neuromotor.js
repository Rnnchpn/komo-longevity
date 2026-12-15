// Tâches neuromotrices tactiles : tapotement (un doigt, alterné, deux mains) et spirale.
import { h, sleep } from '../ui/dom.js';
import { screen, aborted, instruction, bigTimer, visualCountdown } from '../ui/kit.js';
import { mean, median, cv, std, bandPower, resample, detrend } from '../signal/dsp.js';

const HAND = { R: 'main droite', L: 'main gauche' };

/**
 * def.task = { mode: 'single' | 'alternate' | 'bimanual', dur: s, hands: ['R','L'] }
 * Renvoie des valeurs par main (suffixes R et L) ou pour les deux mains.
 */
export async function tapping(def, ctx) {
  const o = def.task;
  const values = {};
  const sides = o.mode === 'bimanual' ? ['B'] : o.hands ?? ['R', 'L'];
  for (const side of sides) {
    await instruction(ctx, side === 'B' ? 'Les deux mains' : `Avec la ${HAND[side]}`, o.mode === 'single'
      ? ['Posez le téléphone à plat sur une table.', `Tapez sur le rond avec l’index de la ${HAND[side]}, le plus vite possible, pendant ${o.dur} secondes.`]
      : o.mode === 'alternate'
        ? ['Posez le téléphone à plat sur une table.', `Tapez alternativement sur les deux ronds avec l’index et le majeur de la ${HAND[side]}, le plus vite possible.`]
        : ['Posez le téléphone à plat, tenez-le en paysage si besoin.', 'Tapez en même temps sur les deux ronds, un index sur chaque, à un rythme régulier et rapide.']);
    await visualCountdown(ctx, 3, ctx.voice);
    const targets = o.mode === 'single' ? [h('button.tapt', { type: 'button', 'data-i': 0 })] : [h('button.tapt', { type: 'button', 'data-i': 0 }), h('button.tapt', { type: 'button', 'data-i': 1 })];
    const area = h(`div.taparea.n${targets.length}`, targets);
    area.style.touchAction = 'none';
    const timer = bigTimer();
    screen(ctx, timer.el, area);
    const taps = [];
    const onDown = e => { e.preventDefault(); const i = e.target.closest?.('[data-i]')?.dataset.i; taps.push({ t: e.timeStamp, i: i === undefined ? -1 : Number(i) }); };
    area.addEventListener('pointerdown', onDown);
    const t0 = performance.now();
    try {
      while (performance.now() - t0 < o.dur * 1000) {
        timer.set(Math.ceil(o.dur - (performance.now() - t0) / 1000));
        await sleep(100, ctx.signal);
      }
    } finally { area.removeEventListener('pointerdown', onDown); }
    ctx.voice.beep({ freq: 520, ms: 300 });
    const inT = taps.filter(t => t.i >= 0);
    const suf = side === 'B' ? '' : side;
    if (o.mode === 'single') {
      const iti = inT.slice(1).map((t, i) => t.t - inT[i].t);
      const third = Math.max(1, Math.floor(iti.length / 3));
      Object.assign(values, {
        [`taps${suf}`]: inT.length, [`rate${suf}`]: inT.length / o.dur, [`itiCV${suf}`]: 100 * cv(iti),
        [`slowing${suf}`]: iti.length > 6 ? (100 * (mean(iti.slice(-third)) - mean(iti.slice(0, third)))) / mean(iti.slice(0, third)) : NaN,
        [`accuracy${suf}`]: taps.length ? (100 * inT.length) / taps.length : NaN
      });
    } else if (o.mode === 'alternate') {
      let alternations = 0, wrong = 0;
      for (let k = 1; k < inT.length; k++) (inT[k].i !== inT[k - 1].i ? alternations++ : wrong++);
      const iti = inT.slice(1).map((t, i) => t.t - inT[i].t);
      Object.assign(values, {
        [`taps${suf}`]: inT.length, [`rate${suf}`]: alternations / o.dur, [`alternationErrors${suf}`]: wrong,
        [`itiCV${suf}`]: 100 * cv(iti), [`accuracy${suf}`]: taps.length ? (100 * inT.length) / taps.length : NaN
      });
    } else {
      // Appariement gauche-droite : deux appuis de cibles différentes à moins de 150 ms.
      const pairs = [];
      const used = new Set();
      for (let a = 0; a < inT.length; a++) {
        if (used.has(a)) continue;
        for (let b = a + 1; b < inT.length && inT[b].t - inT[a].t < 150; b++) {
          if (!used.has(b) && inT[b].i !== inT[a].i) { pairs.push(Math.abs(inT[b].t - inT[a].t)); used.add(a); used.add(b); break; }
        }
      }
      Object.assign(values, {
        pairs: pairs.length, pairRate: pairs.length / o.dur, asynchrony: median(pairs),
        synchrony: inT.length ? (100 * 2 * pairs.length) / inT.length : NaN
      });
    }
  }
  return { values, flags: [], quality: 1 };
}

/** Spirale d'Archimède : tracer en suivant le guide, du centre vers l'extérieur. */
export async function spiral(def, ctx) {
  const values = {};
  for (const side of def.task.hands ?? ['R', 'L']) {
    await instruction(ctx, `Spirale, ${HAND[side]}`, ['Posez le téléphone à plat.', `Avec l’index de la ${HAND[side]}, suivez la spirale grise du centre vers l’extérieur, sans lever le doigt.`, 'Allez à votre vitesse naturelle.']);
    const box = h('div.spiralbox');
    const canvas = h('canvas.spiral');
    box.append(canvas);
    screen(ctx, box);
    const rect = canvas.getBoundingClientRect();
    const dpr = devicePixelRatio || 1;
    canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
    const c = canvas.getContext('2d');
    c.scale(dpr, dpr);
    const W = rect.width, cx = W / 2, cy = rect.height / 2, turns = 3, a = (Math.min(W, rect.height) * 0.45) / (2 * Math.PI * turns);
    // Guide : r = a·θ
    c.strokeStyle = '#c9ccd0'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath();
    for (let th = 0; th <= 2 * Math.PI * turns; th += 0.05) { const r = a * th; const x = cx + r * Math.cos(th), y = cy + r * Math.sin(th); th ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
    const pts = [];
    let drawing = false;
    canvas.style.touchAction = 'none';
    const finished = new Promise((resolve, reject) => {
      aborted(ctx.signal).catch(reject);
      canvas.addEventListener('pointerdown', e => { drawing = true; pts.push({ x: e.offsetX, y: e.offsetY, t: e.timeStamp }); canvas.setPointerCapture?.(e.pointerId); });
      canvas.addEventListener('pointermove', e => {
        if (!drawing) return;
        const p = { x: e.offsetX, y: e.offsetY, t: e.timeStamp }, q = pts[pts.length - 1];
        pts.push(p);
        c.strokeStyle = '#2A3BD6'; c.lineWidth = 3; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(p.x, p.y); c.stroke();
      });
      canvas.addEventListener('pointerup', () => { drawing = false; if (pts.length > 20) resolve(); });
    });
    await finished;
    values[`duration${side}`] = (pts[pts.length - 1].t - pts[0].t) / 1000;
    // Écart au guide : pour chaque point, distance radiale au tour de spirale le plus proche.
    const dev = [], radial = [], times = [];
    let thetaPrev = null, unwrap = 0, maxTheta = 0;
    for (const p of pts) {
      const dx = p.x - cx, dy = p.y - cy, r = Math.hypot(dx, dy);
      let th = Math.atan2(dy, dx);
      if (th < 0) th += 2 * Math.PI;
      if (thetaPrev !== null) { const d = th - thetaPrev; if (d < -Math.PI) unwrap += 2 * Math.PI; else if (d > Math.PI) unwrap -= 2 * Math.PI; }
      thetaPrev = th;
      const k = Math.max(0, Math.round((r / a - th) / (2 * Math.PI)));
      const ideal = a * (th + 2 * Math.PI * k);
      dev.push(Math.abs(r - ideal)); radial.push(r - ideal); times.push(p.t / 1000);
      maxTheta = Math.max(maxTheta, th + unwrap);
    }
    const pxPerMm = ctx.calibration?.pxPerMm;
    values[`deviation${side}`] = (100 * mean(dev)) / W;
    if (pxPerMm) values[`deviationMm${side}`] = mean(dev) / pxPerMm;
    values[`completion${side}`] = Math.min(100, (100 * maxTheta) / (2 * Math.PI * turns));
    // Indice de tremblement du tracé (exploratoire) : part de 4–12 Hz dans l'écart radial.
    if (times[times.length - 1] - times[0] > 2) {
      const sig = detrend(resample(times, radial, 60));
      values[`drawTremor${side}`] = 100 * bandPower(sig, 60, 4, 12).ratio;
    }
  }
  return { values, flags: [], quality: 1 };
}

export const _ = { std };
