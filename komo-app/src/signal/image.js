// Analyse colorimétrique et texturale d'images (peau, dents, gencives). Exploratoire : l'appareil photo et la lumière
// ne sont pas calibrés ; seules les comparaisons d'une personne avec elle-même, dans les mêmes conditions, ont un sens.
import { mean, std, percentile } from './dsp.js';

export const ALGO_VERSION = 'image-0.1.0';

const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const LIN = Float64Array.from({ length: 256 }, (_, i) => lin(i));
const fLab = t => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);

/** sRGB (0–255) vers CIELAB (illuminant D65). */
export function rgbToLab(r, g, b) {
  const R = LIN[r | 0], G = LIN[g | 0], B = LIN[b | 0];
  const X = (0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.95047;
  const Y = 0.2126729 * R + 0.7151522 * G + 0.072175 * B;
  const Z = (0.0193339 * R + 0.119192 * G + 0.9503041 * B) / 1.08883;
  const fx = fLab(X), fy = fLab(Y), fz = fLab(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

/** Luminance relative (0–1) d'une couleur sRGB : pour calculer des contrastes d'affichage. */
export const luminance = (r, g, b) => 0.2126 * LIN[r] + 0.7152 * LIN[g] + 0.0722 * LIN[b];

/** Inverse : luminance relative vers niveau sRGB gris (0–255). */
export function grayForLuminance(Y) {
  const c = Y <= 0.0031308 ? 12.92 * Y : 1.055 * Y ** (1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, Math.round(c * 255)));
}

/** xyY vers sRGB 0–255 (rogné), pour les planches de vision des couleurs. */
export function xyYToRgb(x, y, Y) {
  const X = (x * Y) / y, Z = ((1 - x - y) * Y) / y;
  const R = 3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z;
  const G = -0.969266 * X + 1.8760108 * Y + 0.041556 * Z;
  const B = 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z;
  const g = c => { c = Math.max(0, Math.min(1, c)); return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)); };
  return [g(R), g(G), g(B)];
}

export function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Extrait une région (cercle {cx,cy,r} ou polygone [[x,y]...], en pixels) : L*, a*, b* et luminance en grille. */
export function extractRegion(img, region) {
  const { width: w, height: h, data } = img;
  let x0, x1, y0, y1, test;
  if (region.r) {
    x0 = region.cx - region.r; x1 = region.cx + region.r; y0 = region.cy - region.r; y1 = region.cy + region.r;
    test = (x, y) => (x - region.cx) ** 2 + (y - region.cy) ** 2 <= region.r ** 2;
  } else {
    const xs = region.map(p => p[0]), ys = region.map(p => p[1]);
    x0 = Math.min(...xs); x1 = Math.max(...xs); y0 = Math.min(...ys); y1 = Math.max(...ys);
    test = (x, y) => pointInPolygon(x, y, region);
  }
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(w - 1, Math.ceil(x1)); y1 = Math.min(h - 1, Math.ceil(y1));
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  const L = new Float64Array(bw * bh).fill(NaN), A = new Float64Array(bw * bh).fill(NaN), B = new Float64Array(bw * bh).fill(NaN);
  let n = 0, clipped = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!test(x, y)) continue;
    const i = (y * w + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
    if (r > 250 || g > 250 || b > 250) clipped++;
    const [l, a, bb] = rgbToLab(r, g, b), k = (y - y0) * bw + (x - x0);
    L[k] = l; A[k] = a; B[k] = bb; n++;
  }
  return { L, A, B, w: bw, h: bh, n, clipped: n ? clipped / n : 0 };
}

const valid = arr => Array.from(arr).filter(Number.isFinite);

/** Flou par boîte (rayon r) sur une grille avec NaN (ignorés). */
export function blurNaN(src, w, h, r) {
  const out = new Float64Array(src.length).fill(NaN);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!Number.isFinite(src[y * w + x])) continue;
    let s = 0, c = 0;
    for (let dy = -r; dy <= r; dy += 2) for (let dx = -r; dx <= r; dx += 2) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      const v = src[yy * w + xx];
      if (Number.isFinite(v)) { s += v; c++; }
    }
    out[y * w + x] = s / c;
  }
  return out;
}

/** Composantes connexes (4-voisinage) d'un masque ; renvoie la taille de chaque composante. */
export function components(mask, w, h) {
  const seen = new Uint8Array(mask.length), sizes = [];
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || seen[i]) continue;
    let size = 0;
    const stack = [i];
    seen[i] = 1;
    while (stack.length) {
      const k = stack.pop(); size++;
      const x = k % w, y = (k - x) / w;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (mask[j] && !seen[j]) { seen[j] = 1; stack.push(j); }
      }
    }
    sizes.push(size);
  }
  return sizes;
}

/**
 * Indicateurs d'une région de peau. scale : nombre de pixels pour 1 % de la distance interoculaire,
 * pour exprimer tailles et filtres à une échelle comparable d'une photo à l'autre.
 */
export function skinRegionMetrics(reg, scale = 1) {
  const { L, A, B, w, h } = reg;
  const Ls = valid(L), As = valid(A), Bs = valid(B);
  const r = Math.max(2, Math.round(4 * scale));
  const base = blurNaN(L, w, h, r);
  const hp = Float64Array.from(L, (v, i) => v - base[i]);
  const hpv = valid(hp);
  // Taches : pixels plus sombres que leur voisinage de 4 L* ou plus, regroupés en zones d'une taille minimale.
  const spotMask = Uint8Array.from(hp, v => (Number.isFinite(v) && v < -4 ? 1 : 0));
  const minSpot = Math.max(4, Math.round(0.5 * scale * scale));
  const spots = components(spotMask, w, h).filter(s => s >= minSpot);
  // Bords (rides, pores) : gradient de luminance au-dessus de 3 L* par pixel.
  let edges = 0, cnt = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const k = y * w + x;
    if (!Number.isFinite(L[k]) || !Number.isFinite(L[k + 1]) || !Number.isFinite(L[k - 1]) || !Number.isFinite(L[k + w]) || !Number.isFinite(L[k - w])) continue;
    const gx = L[k + 1] - L[k - 1], gy = L[k + w] - L[k - w];
    cnt++;
    if (Math.hypot(gx, gy) > 6) edges++;
  }
  const a75 = percentile(As, 0.75);
  return {
    L: mean(Ls), a: mean(As), b: mean(Bs),
    unevenness: std(hpv),           // irrégularité de teinte (écart-type de L* à petite échelle)
    texture: percentile(hpv.map(Math.abs), 0.9),
    spots: spots.length, spotArea: spots.reduce((s, v) => s + v, 0) / Math.max(1, Ls.length),
    edgeDensity: cnt ? edges / cnt : NaN,
    redness: mean(As), rednessArea: As.filter(v => v > a75 + 4).length / Math.max(1, As.length),
    n: Ls.length, clipped: reg.clipped
  };
}

/** Qualité d'éclairage d'un visage : niveau moyen, écart gauche-droite, surexposition. */
export function lightingQuality(left, right) {
  const dl = Math.abs(left.L - right.L);
  const flags = [];
  if ((left.L + right.L) / 2 < 35) flags.push('trop_sombre');
  if ((left.L + right.L) / 2 > 85) flags.push('trop_clair');
  if (dl > 8) flags.push('eclairage_lateral');
  if (left.clipped > 0.05 || right.clipped > 0.05) flags.push('reflets_brillance');
  return { asymmetry: dl, flags, ok: flags.length === 0 };
}

/** Couleur moyenne d'une petite zone touchée par l'utilisateur (dents, gencives). */
export function sampleColor(img, cx, cy, r) {
  const reg = extractRegion(img, { cx, cy, r });
  const Ls = valid(reg.L), As = valid(reg.A), Bs = valid(reg.B);
  return { L: mean(Ls), a: mean(As), b: mean(Bs), n: Ls.length, clipped: reg.clipped };
}

/** Netteté (variance du laplacien de la luminance) : refuse les photos floues. */
export function sharpness(img) {
  const { width: w, height: h, data } = img;
  const step = Math.max(1, Math.floor(Math.min(w, h) / 240));
  const vals = [];
  const Y = (x, y) => { const i = (y * w + x) * 4; return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]; };
  for (let y = step; y < h - step; y += step) for (let x = step; x < w - step; x += step) {
    vals.push(4 * Y(x, y) - Y(x + step, y) - Y(x - step, y) - Y(x, y + step) - Y(x, y - step));
  }
  return std(vals) ** 2;
}
