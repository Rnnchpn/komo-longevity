// Peau · Photo guidée et indices visuels (protocole 1.0.0)
// Une photo de face, prise automatiquement quand le cadrage, la lumière et la netteté sont bons.
// Indices calculés sur le front et les deux joues, en couleur CIELAB, uniquement sur les pixels de peau.
// Ce sont des indices photographiques : ils se comparent d'une fois sur l'autre, dans les mêmes conditions.

import { extractPlane, boxBlur, ita, itaCategory, sharpness, zoneStats } from '../engine/image.js';
import { mean, sd, round } from '../engine/stats.js';

// Géométrie de cadrage dans une image portrait 3:4 (fractions de largeur et de hauteur).
export const FACE = {
  oval: { cx: 0.5, cy: 0.45, rx: 0.31, ry: 0.32 },
  eyesY: 0.40,
  zones: {
    forehead: { x: 0.39, y: 0.225, w: 0.22, h: 0.075, label: 'Front' },
    cheekA: { x: 0.28, y: 0.50, w: 0.13, h: 0.11, label: 'Joue droite' }, // gauche de l'image non inversée
    cheekB: { x: 0.59, y: 0.50, w: 0.13, h: 0.11, label: 'Joue gauche' },
  },
};

export const PROTOCOL = {
  minSkinRatio: 0.7,
  lumaMin: 85,
  lumaMax: 215,
  maxSideImbalance: 0.12,
  maxMotion: 3.5,
  minSharpness: 12,
  steadyMs: 1200,
};

// Contrôle d'une image d'aperçu. prevLuma : moyenne de luminance de l'image précédente (mouvement).
export function checkFrame(img, prevLuma = null, p = PROTOCOL) {
  const z = FACE.zones;
  const f = zoneStats(img, z.forehead);
  const a = zoneStats(img, z.cheekA);
  const b = zoneStats(img, z.cheekB);
  const skin = Math.min(f.skinRatio, a.skinRatio, b.skinRatio);
  const lum = (f.luma + a.luma + b.luma) / 3;
  const imbalance = Math.abs(a.luma - b.luma) / Math.max(1, (a.luma + b.luma) / 2);
  const motion = prevLuma === null ? 0 : Math.abs(lum - prevLuma);
  return {
    luma: lum,
    checks: {
      framed: skin >= p.minSkinRatio,
      light: lum >= p.lumaMin && lum <= p.lumaMax,
      even: imbalance <= p.maxSideImbalance,
      still: motion <= p.maxMotion,
    },
    values: { skin, lum, imbalance, motion },
  };
}

function zoneMetrics(img, z) {
  const { w, h, plane: L, a, b, mask } = extractPlane(img, z, 'L');
  const fine = boxBlur(L, w, h, 1);
  const broad = boxBlur(L, w, h, Math.max(4, Math.round(Math.min(w, h) / 4)));
  const Ls = [];
  const As = [];
  const Bs = [];
  const detail = [];
  const mid = [];
  for (let k = 0; k < L.length; k += 1) {
    if (!mask[k]) continue;
    Ls.push(L[k]);
    As.push(a[k]);
    Bs.push(b[k]);
    detail.push(Math.abs(L[k] - fine[k]));
    mid.push(fine[k] - broad[k]);
  }
  const spots = mid.filter((v) => v < -5).length;
  return {
    skinRatio: L.length ? Ls.length / L.length : 0,
    L: mean(Ls),
    a: mean(As),
    b: mean(Bs),
    texture: mean(detail),
    unevenness: sd(mid),
    spotsPct: mid.length ? (spots / mid.length) * 100 : NaN,
  };
}

export function analyzeSkin(img, { sharp = null } = {}, p = PROTOCOL) {
  const z = FACE.zones;
  const zones = { forehead: zoneMetrics(img, z.forehead), cheekA: zoneMetrics(img, z.cheekA), cheekB: zoneMetrics(img, z.cheekB) };
  const all = Object.values(zones);
  const flags = [];
  if (all.some((m) => !(m.skinRatio >= 0.5))) flags.push('Une zone du visage n’était pas bien visible (cheveux, ombre ou cadrage).');
  const sharpValue = sharp ?? sharpness(img, z.forehead);
  if (sharpValue < p.minSharpness) flags.push('Photo pas assez nette.');
  const L = mean(all.map((m) => m.L));
  const b = mean(all.map((m) => m.b));
  const angle = ita(L, b);
  const cheeks = [zones.cheekA, zones.cheekB];
  return {
    result: {
      primary: {
        key: 'redness', label: 'Rougeurs des joues', value: round(mean(cheeks.map((m) => m.a)), 1), unit: 'a*', digits: 1,
        explain: 'La part de rouge dans la couleur de vos joues, sur l’échelle a* des colorimètres. Plus le chiffre monte, plus la peau paraît rouge. Ce chiffre n’a de sens que comparé à vos propres photos.',
      },
      secondary: [
        { key: 'unevenness', label: 'Irrégularités du teint', value: round(mean(all.map((m) => m.unevenness)), 2), unit: 'ΔL*', digits: 2, direction: 'lower-better', explain: 'Variations de clarté à l’échelle des taches, hors ombres du visage.' },
        { key: 'spots', label: 'Surface de zones plus sombres', value: round(mean(all.map((m) => m.spotsPct)), 1), unit: '%', digits: 1, direction: 'lower-better', explain: 'Part de la peau nettement plus sombre que son voisinage.' },
        { key: 'texture', label: 'Texture apparente', value: round(mean(all.map((m) => m.texture)), 2), unit: 'ΔL*', digits: 2, direction: 'lower-better', explain: 'Relief fin visible : pores, ridules, grain.' },
        { key: 'redness_forehead', label: 'Rougeurs du front (a*)', value: round(zones.forehead.a, 1), unit: 'a*', digits: 1, direction: 'lower-better', explain: 'Composante rouge de la couleur, sur le front.' },
        { key: 'ita', label: `Teint (ITA°) · ${itaCategory(angle)}`, value: round(angle, 0), unit: '°', digits: 0, direction: 'neutral', explain: 'Repère de couleur de peau, utile pour suivre le bronzage. Ce n’est pas une note.' },
      ],
      direction: 'lower-better',
    },
    detail: { zones, sharpness: round(sharpValue, 1) },
    quality: { valid: flags.length === 0, flags },
  };
}

// --- Interface de capture ----------------------------------------------------

function drawCover(g, video, w, h) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const scale = Math.max(w / vw, h / vh);
  const sw = w / scale;
  const sh = h / scale;
  g.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, w, h);
}

// Anneau de progression qui suit l'ovale, en partant du haut.
const ringPath = (cx, cy, rx, ry) => `<path d="M${cx} ${cy - ry}A${rx} ${ry} 0 1 1 ${cx} ${cy + ry}A${rx} ${ry} 0 1 1 ${cx} ${cy - ry}" class="ring" pathLength="100"/>`;

function overlaySvg() {
  const o = FACE.oval;
  const z = FACE.zones;
  const rect = (r, id) => `<rect id="${id}" x="${r.x * 300}" y="${r.y * 400}" width="${r.w * 300}" height="${r.h * 400}" rx="6" class="zone"/>`;
  // Les zones sont dessinées en miroir comme l'aperçu.
  const mirror = (r) => ({ ...r, x: 1 - r.x - r.w });
  return `<svg viewBox="0 0 300 400" class="cam-overlay" aria-hidden="true">
    <defs><mask id="om"><rect width="300" height="400" fill="white"/><ellipse cx="${o.cx * 300}" cy="${o.cy * 400}" rx="${o.rx * 300}" ry="${o.ry * 400}" fill="black"/></mask></defs>
    <rect width="300" height="400" class="veil" mask="url(#om)"/>
    <ellipse cx="${o.cx * 300}" cy="${o.cy * 400}" rx="${o.rx * 300}" ry="${o.ry * 400}" class="oval"/>
    <path d="M${0.36 * 300} ${FACE.eyesY * 400}h${0.28 * 300}" class="eyes"/>
    ${rect(mirror(z.forehead), 'zf')}${rect(mirror(z.cheekA), 'za')}${rect(mirror(z.cheekB), 'zb')}
    ${ringPath(o.cx * 300, o.cy * 400, o.rx * 300 + 7, o.ry * 400 + 7)}
  </svg>`;
}

// Boîte de la vignette enregistrée : l'ovale du visage, un peu élargi (pixels du cadre W × H).
export function thumbBox(W, H, o = FACE.oval) {
  const w = Math.round(o.rx * 2 * W * 1.1);
  const h = Math.round(o.ry * 2 * H * 1.08);
  return { x: o.cx * W - w / 2, y: o.cy * H - h / 2, w, h };
}

const CHECK_LABELS = {
  framed: ['Visage dans l’ovale', 'Placez votre visage dans l’ovale, yeux sur la ligne'],
  light: ['Lumière suffisante', 'Rapprochez-vous d’une fenêtre, face à la lumière'],
  even: ['Lumière uniforme', 'La lumière doit venir de face, pas d’un côté'],
  still: ['Immobile', 'Ne bougez plus'],
};

async function run(ctx) {
  const { h, stage } = ctx;
  let cam;
  try {
    cam = await ctx.openCamera({ facing: 'user', width: 1280, height: 960 });
  } catch (err) {
    return { aborted: true, reason: `Caméra inaccessible : ${err.message}. Autorisez la caméra dans les réglages du navigateur.` };
  }
  const W = 600;
  const H = 800;
  const view = h('canvas', { class: 'cam-canvas', width: W, height: H });
  const vg = view.getContext('2d', { willReadFrequently: true });
  const small = h('canvas', { width: 150, height: 200 });
  const sg = small.getContext('2d', { willReadFrequently: true });
  const chips = h('div', { class: 'chips' }, Object.entries(CHECK_LABELS).map(([k, [label]]) => h('span', { class: 'chip', 'data-k': k }, label)));
  const frame = h('div', { class: 'cam-frame' }, view);
  // Photo précédente en transparence, exactement à sa place, comme dans les applis de photos de progression :
  // on s'y superpose pour reprendre la même distance et le même angle. Elle n'entre pas dans la nouvelle photo.
  const ghostUrl = await ctx.previousPhoto?.();
  if (ghostUrl) {
    const box = thumbBox(W, H);
    const pct = (v, total) => `${((v / total) * 100).toFixed(2)}%`;
    frame.append(h('div', { class: 'cam-ghost', 'aria-hidden': 'true' },
      h('img', { src: ghostUrl, alt: '', style: { left: pct(box.x, W), top: pct(box.y, H), width: pct(box.w, W), height: pct(box.h, H) } })));
  }
  frame.insertAdjacentHTML('beforeend', overlaySvg());
  frame.append(chips);
  const ring = frame.querySelector('.ring');
  const hint = h('p', { class: 'cam-hint' }, 'Placez votre visage dans l’ovale');
  const manual = h('button', { class: 'btn btn-ghost hidden', type: 'button' }, 'Prendre la photo quand même');
  const ghostNote = ghostUrl ? h('p', { class: 'cam-ghost-note' }, 'En transparence, votre photo précédente : superposez-vous à elle pour reprendre la même distance.') : null;
  stage.replaceChildren(h('div', { class: 'cam' }, frame, hint, ghostNote, manual));
  ctx.say('Placez votre visage dans l’ovale, face à une fenêtre.');

  return new Promise((resolve) => {
    let prevLuma = null;
    let okSince = null;
    let counting = null;
    let done = false;
    const started = performance.now();
    let n = 0;

    const capture = async (forced) => {
      if (done) return;
      done = true;
      const shots = [];
      for (let i = 0; i < 5; i += 1) {
        drawCover(vg, cam.video, W, H);
        const img = vg.getImageData(0, 0, W, H);
        shots.push({ img, sharp: sharpness(img, FACE.zones.forehead) });
        await ctx.wait(90);
      }
      shots.sort((x, y) => y.sharp - x.sharp);
      const best = shots[0];
      vg.putImageData(best.img, 0, 0);
      // Vignette du visage (boîte de l'ovale), sans inversion.
      const box = thumbBox(W, H);
      const thumb = document.createElement('canvas');
      thumb.width = 360;
      thumb.height = Math.round((360 * box.h) / box.w);
      thumb.getContext('2d').drawImage(view, box.x, box.y, box.w, box.h, 0, 0, thumb.width, thumb.height);
      const photo = thumb.toDataURL('image/jpeg', 0.82);
      cam.stop();
      ctx.beep(1200, 90);
      const analysis = analyzeSkin(best.img, { sharp: best.sharp });
      if (forced) analysis.quality.flags.push('Photo prise sans que tous les contrôles soient validés.');
      analysis.quality.valid = analysis.quality.flags.length === 0;
      resolve({
        method: 'camera-front',
        raw: { zones: analysis.detail.zones, sharpness: analysis.detail.sharpness, forced: Boolean(forced) },
        photo,
        result: analysis.result,
        quality: analysis.quality,
      });
    };

    manual.onclick = () => capture(true);

    const loop = () => {
      if (done) return;
      drawCover(vg, cam.video, W, H);
      sg.drawImage(view, 0, 0, 150, 200);
      const img = sg.getImageData(0, 0, 150, 200);
      const c = checkFrame(img, prevLuma);
      prevLuma = c.luma;
      n += 1;
      let firstFail = null;
      for (const [k, ok] of Object.entries(c.checks)) {
        chips.querySelector(`[data-k="${k}"]`).classList.toggle('ok', ok);
        if (!ok && !firstFail) firstFail = k;
      }
      const allOk = !firstFail;
      frame.classList.toggle('ready', allOk);
      const now = performance.now();
      if (allOk) {
        okSince = okSince ?? now;
        const held = now - okSince;
        if (held >= PROTOCOL.steadyMs && !counting) {
          counting = now;
          ctx.say('Ne bougez plus.');
        }
        if (counting) {
          const pct = Math.min(100, ((now - counting) / 2000) * 100);
          ring.style.strokeDashoffset = String(100 - pct);
          hint.textContent = 'Ne bougez plus…';
          if (pct >= 100) { capture(false); return; }
        } else hint.textContent = 'Parfait, restez ainsi';
      } else {
        okSince = null;
        counting = null;
        ring.style.strokeDashoffset = '100';
        hint.textContent = CHECK_LABELS[firstFail][1];
      }
      if (now - started > 20000) manual.classList.remove('hidden');
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
}

export default {
  id: 'skin.photo',
  domain: 'skin',
  title: 'Analyse de la peau',
  short: 'Une photo de face, prise toute seule quand la lumière est bonne.',
  protocolVersion: '1.0.0',
  duration: '1 min',
  sensors: ['Caméra avant'],
  measures: ['Rougeurs', 'Irrégularités du teint', 'Zones plus sombres', 'Texture apparente', 'Teint (ITA°)'],
  why: 'Suivre sa peau en photo n’a de sens que si chaque photo est prise dans les mêmes conditions. KŌMØ vérifie le cadrage, la lumière et la netteté avant de déclencher, puis compare chaque zone à votre photo précédente.',
  evidence: {
    grade: 'C',
    why: 'Ce sont des indices photographiques, calculés sur la couleur et le relief visibles. Ils dépendent de la lumière et du téléphone, et ne mesurent pas la biologie de la peau. Ils servent à suivre votre propre évolution, jamais à poser un diagnostic.',
  },
  safety: null,
  guide: [
    { art: 'light', title: 'Face à la lumière du jour', text: 'Placez-vous face à une fenêtre, sans soleil direct ni lampe sur le côté. Gardez le même endroit à chaque fois.' },
    { art: 'noglasses', title: 'Visage dégagé', text: 'Sans maquillage ni lunettes, cheveux attachés. Peau propre et sèche.' },
    { art: 'face', title: 'Visage dans l’ovale', text: 'Tenez le téléphone à hauteur des yeux, bras tendu. La photo se prend toute seule quand tout est vert.' },
  ],
  limits: [
    'La couleur mesurée dépend de la lumière, de l’appareil photo et de son traitement d’image : comparez uniquement des photos prises au même endroit, avec le même téléphone.',
    'Ces indices décrivent l’apparence. Ils ne détectent ni maladie, ni grain de beauté suspect : en cas de doute, consultez un dermatologue.',
  ],
  references: [
    { label: 'Chardon A., Cretois I. & Hourseau C. (1991). Skin colour typology and suntanning pathways. International Journal of Cosmetic Science, 13(4), 191–208.', url: 'https://www.scilit.net/publications/610367238d23cd96cad6a45015f902d5' },
    { label: 'Ly B.C.K. et al. (2020). Research Techniques Made Simple: Cutaneous Colorimetry: A Reliable Technique for Objective Skin Color Measurement. Journal of Investigative Dermatology, 140(1), 3–12.', url: 'https://pubmed.ncbi.nlm.nih.gov/31864431/' },
  ],
  run,
};
