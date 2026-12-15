// Analyse d'image sans dépendance : couleur CIELAB, détection simple de la peau, netteté, flous rapides.
// Les fonctions prennent un objet { width, height, data } (RGBA, comme ImageData) et des zones en fractions.

// sRGB (0–255) vers CIELAB (illuminant D65).
const lin = (c) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const LIN = Array.from({ length: 256 }, (_, i) => lin(i));
const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);

export function rgbToLab(r, g, b) {
  const R = LIN[r | 0];
  const G = LIN[g | 0];
  const B = LIN[b | 0];
  const x = (0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.95047;
  const y = 0.2126729 * R + 0.7151522 * G + 0.072175 * B;
  const z = (0.0193339 * R + 0.119192 * G + 0.9503041 * B) / 1.08883;
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

// Angle typologique individuel (Chardon et al., 1991), en degrés.
export function ita(L, b) {
  return (Math.atan2(L - 50, b) * 180) / Math.PI;
}

export function itaCategory(angle) {
  if (angle > 55) return 'très clair';
  if (angle > 41) return 'clair';
  if (angle > 28) return 'intermédiaire';
  if (angle > 10) return 'mat';
  if (angle > -30) return 'brun';
  return 'foncé';
}

// Règle de chrominance YCbCr classique pour repérer les pixels de peau (exclut cheveux, sourcils, fond).
export function isSkin(r, g, b) {
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  return y > 35 && cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173;
}

export const luma = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;

export function zoneRect(img, z) {
  const x0 = Math.max(0, Math.floor(z.x * img.width));
  const y0 = Math.max(0, Math.floor(z.y * img.height));
  const x1 = Math.min(img.width, Math.ceil((z.x + z.w) * img.width));
  const y1 = Math.min(img.height, Math.ceil((z.y + z.h) * img.height));
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}

// Extrait un plan (luma ou L*) d'une zone, avec masque de peau.
export function extractPlane(img, z, kind = 'L') {
  const rc = zoneRect(img, z);
  const plane = new Float32Array(rc.w * rc.h);
  const a = new Float32Array(rc.w * rc.h);
  const bb = new Float32Array(rc.w * rc.h);
  const mask = new Uint8Array(rc.w * rc.h);
  for (let y = 0; y < rc.h; y += 1) {
    for (let x = 0; x < rc.w; x += 1) {
      const i = ((rc.y0 + y) * img.width + (rc.x0 + x)) * 4;
      const r = img.data[i];
      const g = img.data[i + 1];
      const b = img.data[i + 2];
      const k = y * rc.w + x;
      mask[k] = isSkin(r, g, b) ? 1 : 0;
      if (kind === 'luma') plane[k] = luma(r, g, b);
      else {
        const lab = rgbToLab(r, g, b);
        plane[k] = lab[0];
        a[k] = lab[1];
        bb[k] = lab[2];
      }
    }
  }
  return { w: rc.w, h: rc.h, plane, a, b: bb, mask };
}

// Flou par boîte de rayon r via image intégrale.
export function boxBlur(plane, w, h, r) {
  const integral = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y += 1) {
    let row = 0;
    for (let x = 0; x < w; x += 1) {
      row += plane[y * w + x];
      integral[(y + 1) * (w + 1) + (x + 1)] = integral[y * (w + 1) + (x + 1)] + row;
    }
  }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y += 1) {
    const y0 = Math.max(0, y - r);
    const y1 = Math.min(h - 1, y + r);
    for (let x = 0; x < w; x += 1) {
      const x0 = Math.max(0, x - r);
      const x1 = Math.min(w - 1, x + r);
      const s = integral[(y1 + 1) * (w + 1) + (x1 + 1)] - integral[y0 * (w + 1) + (x1 + 1)]
        - integral[(y1 + 1) * (w + 1) + x0] + integral[y0 * (w + 1) + x0];
      out[y * w + x] = s / ((x1 - x0 + 1) * (y1 - y0 + 1));
    }
  }
  return out;
}

// Netteté : variance du laplacien sur la luminance (plus c'est élevé, plus l'image est nette).
export function sharpness(img, z) {
  const { w, h, plane } = extractPlane(img, z, 'luma');
  let sum = 0;
  let sum2 = 0;
  let n = 0;
  for (let y = 1; y < h - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const k = y * w + x;
      const lap = plane[k - 1] + plane[k + 1] + plane[k - w] + plane[k + w] - 4 * plane[k];
      sum += lap;
      sum2 += lap * lap;
      n += 1;
    }
  }
  if (!n) return 0;
  const m = sum / n;
  return sum2 / n - m * m;
}

// Statistiques rapides d'une zone : proportion de peau et luminance moyenne.
export function zoneStats(img, z) {
  const rc = zoneRect(img, z);
  let skin = 0;
  let lum = 0;
  let n = 0;
  for (let y = rc.y0; y < rc.y1; y += 1) {
    for (let x = rc.x0; x < rc.x1; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i];
      const g = img.data[i + 1];
      const b = img.data[i + 2];
      if (isSkin(r, g, b)) skin += 1;
      lum += luma(r, g, b);
      n += 1;
    }
  }
  return { skinRatio: n ? skin / n : 0, luma: n ? lum / n : 0 };
}
