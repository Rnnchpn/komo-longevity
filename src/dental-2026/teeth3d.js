// KŌMØ Dental — dentition procédurale en 3D (three.js), sans fichier de modèle.
// Unités : millimètres. Dimensions moyennes de couronnes (ordres de grandeur d'anatomie dentaire),
// utilisées uniquement pour la forme : ce n'est ni une donnée clinique ni une mesure.
// Repère monde : x vers la droite de l'écran, y vers le haut, z vers l'observateur.
import * as THREE from 'three';

// [type, largeur mésio-distale, hauteur de couronne, épaisseur vestibulo-linguale, morphologie]
const UPPER = [
  ['c', 8.6, 10.6, 7.0, 'incisor'], ['l', 6.6, 9.0, 6.0, 'incisor'], ['k', 7.6, 10.4, 8.0, 'canine'],
  ['p1', 7.0, 8.4, 9.0, 'premolar'], ['p2', 6.6, 7.8, 9.0, 'premolar'], ['m1', 10.0, 7.2, 11.0, 'molar'], ['m2', 9.0, 6.8, 11.0, 'molar']
];
const LOWER = [
  ['c', 5.3, 9.0, 6.0, 'incisor'], ['l', 5.9, 9.4, 6.2, 'incisor'], ['k', 6.9, 10.8, 7.6, 'canine'],
  ['p1', 7.0, 8.4, 7.6, 'premolar'], ['p2', 7.1, 8.0, 8.0, 'premolar'], ['m1', 11.0, 7.4, 10.4, 'molar'], ['m2', 10.4, 7.0, 10.0, 'molar']
];
// Courbe du sourire : niveau du bord libre (mm) et inclinaison vestibulaire (radians) par dent.
const SMILE_UP = { c: -0.35, l: 0.55, k: -0.05, p1: 0.45, p2: 0.7, m1: 1.05, m2: 1.5 };
const TORQUE_UP = { c: 0.2, l: 0.17, k: 0.1, p1: 0.05, p2: 0.04, m1: 0.02, m2: 0 };
const SMILE_LO = { c: -1.25, l: -1.2, k: -0.75, p1: -0.95, p2: -1.0, m1: -1.0, m2: -0.95 };
const TORQUE_LO = { c: 0.08, l: 0.07, k: 0.05, p1: 0.0, p2: -0.04, m1: -0.08, m2: -0.1 };

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const spow = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };

// Couronne + amorce de racine. Repère local : y = 0 au bord libre, y croissant vers le collet ;
// +x distal, +z vestibulaire. Renvoie aussi le bord libre vu de face (pour tracer la ligne du sourire).
function crown(W, H, D, kind, NU, NV) {
  const R = 4.5, Ht = H + R, hc = H / Ht;
  const e1 = kind === 'molar' ? 0.34 : kind === 'incisor' ? 0.22 : 0.28, e2 = kind === 'incisor' ? 0.6 : 0.72;
  const tint = kind === 'canine' ? 0.35 : kind === 'incisor' ? 0 : 0.18;
  const C_HALO = lin('#e9edef'), C_EDGE = lin('#8a97a1'), C_INC = lin('#c9d0d3'), C_BODY = mixc(lin('#f0e8d9'), lin('#ead8b8'), tint), C_CERV = lin('#e0cba6');
  const pos = [], nrmUv = [], col = [], shade = [], idx = [];
  const ring = [];
  // sv ∈ [-1, 1] : -1 au bord libre, 1 à l'extrémité de racine (échantillonnage resserré aux deux bouts).
  const vert = (sv, om) => {
    const yy = Math.sin((sv * Math.PI) / 2), r = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(yy), 2 / e1)), e1 / 2);
    const h = (yy + 1) / 2, t = h / hc; // t : 0 au bord libre, 1 au collet, > 1 sur la racine
    const cx = spow(Math.cos(om), e2), cz = spow(Math.sin(om), e2);
    // Largeur : couronne évasée vers le bord, rétrécie au collet puis sur la racine.
    const taper = kind === 'incisor' ? 0.3 : kind === 'canine' ? 0.3 : kind === 'premolar' ? 0.26 : 0.18;
    let aw = 1 - taper * sstep(0.25, 1, t) - 0.12 * sstep(1, Ht / H, t);
    if (kind === 'premolar' || kind === 'molar') aw *= 1 - 0.08 * sstep(0.35, 0, t);
    // Épaisseur : biseau fin au bord libre (incisives), table occlusale épaisse (molaires).
    const thin = kind === 'incisor' ? 0.17 : kind === 'canine' ? 0.32 : kind === 'premolar' ? 0.62 : 0.78;
    let bw = thin + (1 - thin) * Math.pow(sstep(-0.05, 0.78, t), 0.75);
    bw *= 1 - 0.18 * sstep(1, Ht / H, t);
    let x = r * cx * (W / 2) * aw;
    let z = r * cz * (D / 2) * bw;
    // Face vestibulaire bombée dans le tiers cervical ; face linguale en pelle pour les incisives.
    if (cz > 0) z += (D / 2) * 0.1 * Math.sin(Math.PI * clamp(t * 0.9, 0, 1)) * cz;
    // Lobes de développement (incisives) et crête vestibulaire (canines) : de légers reliefs qui accrochent les reflets.
    if (cz > 0 && kind === 'incisor') z += W * 0.012 * Math.cos(3 * Math.PI * r * cx) * cz * (1 - sstep(0.1, 0.75, t)) * sstep(0, 0.08, t);
    if (cz > 0 && kind === 'canine') z += (D / 2) * 0.08 * (1 - cx * cx) * cz * (1 - sstep(0.2, 0.9, t));
    if (cz < 0 && kind === 'incisor') z *= 1 - 0.32 * (1 - cx * cx) * (1 - sstep(0.15, 0.85, t));
    let y = h * Ht;
    const xn = r * cx, edge = 1 - sstep(0, kind === 'molar' ? 0.28 : 0.32, t);
    if (kind === 'incisor') {
      y += H * (xn > 0 ? 0.07 * Math.pow(sstep(0.5, 1, xn), 2) : 0.025 * Math.pow(sstep(0.6, 1, -xn), 2)) * edge;
    } else if (kind === 'canine') {
      y += H * (xn > 0 ? 0.21 : 0.16) * Math.pow(Math.abs(xn), 1.15) * edge;
    } else if (kind === 'premolar') {
      y += H * 0.13 * Math.pow(Math.abs(xn), 1.4) * edge + (cz < 0 ? H * 0.06 * edge : 0);
    } else {
      y += H * 0.075 * (1 + Math.cos(2 * Math.PI * xn)) / 2 * edge + (cz < 0 ? H * 0.04 * edge : 0);
    }
    // Couleur : bord libre translucide, corps ivoire, collet plus chaud.
    const inc = kind === 'incisor' ? 1 : kind === 'canine' ? 0.6 : 0.35;
    let c = mixc(C_HALO, C_EDGE, sstep(0, 0.025, t));
    c = mixc(c, C_INC, sstep(0.03, 0.12 * inc + 0.04, t));
    c = mixc(c, C_BODY, sstep(0.08, 0.32 * inc + 0.1, t));
    c = mixc(c, C_CERV, sstep(0.5, 1.0, t) * 0.8);
    // Ombrage : fondu au noir sur la racine (pas de gencive modélisée), embrasures et faces linguales.
    let s = 1 - sstep(0.45, 1.28, t);
    s *= 1 - 0.42 * sstep(0.72, 1, Math.abs(cx)) * sstep(0.1, 0.6, t);
    if (cz < 0) s *= 0.55 + 0.45 * (1 - sstep(0, 0.6, -cz));
    return { p: [x, y, z], c, s, u: (om + Math.PI) / (2 * Math.PI), v: h };
  };
  for (let i = 1; i < NV; i++) {
    const sv = -1 + (2 * i) / NV, row = [];
    for (let j = 0; j < NU; j++) {
      const om = -Math.PI + (2 * Math.PI * j) / NU, q = vert(sv, om);
      row.push(pos.length / 3); pos.push(...q.p); col.push(...q.c); shade.push(q.s); nrmUv.push(q.u, q.v);
    }
    ring.push(row);
  }
  // Pôles : centre du bord libre et extrémité de racine.
  const pole = (sv) => { const q = vert(sv, 0); const k = pos.length / 3; pos.push(...q.p); col.push(...q.c); shade.push(q.s); nrmUv.push(0.5, q.v); return k; };
  const p0 = pole(-1), p1 = pole(1);
  for (let i = 0; i < ring.length - 1; i++) for (let j = 0; j < NU; j++) {
    const a = ring[i][j], b = ring[i][(j + 1) % NU], c = ring[i + 1][j], d = ring[i + 1][(j + 1) % NU];
    idx.push(a, c, b, b, c, d);
  }
  for (let j = 0; j < NU; j++) { idx.push(p0, ring[0][j], ring[0][(j + 1) % NU]); idx.push(p1, ring[ring.length - 1][(j + 1) % NU], ring[ring.length - 1][j]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('shade', new THREE.Float32BufferAttribute(shade, 1));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(nrmUv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // Bord libre vu de face : pour chaque tranche de x, le point le plus proche du bord, côté vestibulaire.
  const BINS = 14, edgePts = [];
  for (let b = 0; b < BINS; b++) {
    const x0 = -W / 2 + (W * (b + 0.5)) / BINS, tol = W / BINS / 2;
    let best = null;
    for (let k = 0; k < pos.length / 3; k++) {
      const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2];
      if (Math.abs(x - x0) > tol || z < -0.2) continue;
      if (!best || y < best[1]) best = [x, y, z];
    }
    if (best) edgePts.push(new THREE.Vector3(best[0], best[1], best[2]));
  }
  return { geometry: g, edge: edgePts };
}

// Arcade : demi-courbe (côté droit de l'écran), en millimètres, origine au point inter-incisif.
function archCurve(sx, dz) {
  const P = [[0, 0], [9, -1.5], [16.5, -5.4], [21.2, -11.2], [24.4, -17.8], [26.4, -25.6], [27.8, -34.5], [28.8, -43]];
  return new THREE.CatmullRomCurve3(P.map(([x, z]) => new THREE.Vector3(x * sx, 0, z + dz)), false, 'centripetal');
}

// Texture de normales : périkymaties (stries horizontales fines, irrégulières, interrompues, surtout vers le collet)
// et micro-relief de l'émail.
function perikymata() {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(S, S), hgt = new Float32Array(S * S);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // Bruit de valeur 2D lissé, périodique en u.
  const G = 32, grid = Float32Array.from({ length: G * G }, rnd);
  const noise = (u, v, f) => {
    const x = u * f, y = v * f, xi = Math.floor(x), yi = Math.floor(y), tx = x - xi, ty = y - yi;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), fi = Math.round(f);
    const g = (i, j) => grid[(((j % G) + G) % G) * G + ((((i % fi) + fi) % fi) % G)];
    const a = g(xi, yi) + (g(xi + 1, yi) - g(xi, yi)) * sx, b = g(xi, yi + 1) + (g(xi + 1, yi + 1) - g(xi, yi + 1)) * sx;
    return a + (b - a) * sy;
  };
  const phase = Array.from({ length: 6 }, () => rnd() * 6.28);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const v = y / S, u = x / S;
    // Espacement irrégulier : la phase dérive avec u et v, les stries ondulent et se rapprochent vers le collet.
    const drift = 0.018 * Math.sin(v * 6.28 * 1.7 + phase[0]) + 0.009 * Math.sin(v * 6.28 * 4.3 + phase[1]) + 0.012 * (noise(u, v, 6) - 0.5);
    const wob = 0.0035 * Math.sin(u * 6.28 * 2 + phase[2]) + 0.006 * (noise(u, v, 12) - 0.5);
    const ph = (v + drift + wob) * 6.28 * (38 + 16 * v);
    const ridge = Math.pow(0.5 + 0.5 * Math.sin(ph), 2.2) - 0.35;
    const patch = sstep(0.32, 0.72, noise(u, v, 8)) * (0.55 + 0.45 * noise(u, v, 20));
    const strength = sstep(0.22, 0.5, v) * (1 - sstep(0.56, 0.65, v)) * patch;
    hgt[y * S + x] = ridge * strength * 0.55 + (noise(u, v, 24) - 0.5) * 0.12 + (rnd() - 0.5) * 0.04;
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const xl = hgt[y * S + ((x + S - 1) % S)], xr = hgt[y * S + ((x + 1) % S)];
    const yu = hgt[((y + S - 1) % S) * S + x], yd = hgt[((y + 1) % S) * S + x];
    let nx = (xl - xr) * 1.2, ny = (yu - yd) * 1.2, nz = 1; const l = Math.hypot(nx, ny, nz);
    const o = (y * S + x) * 4;
    img.data[o] = (nx / l * 0.5 + 0.5) * 255; img.data[o + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[o + 2] = (nz / l * 0.5 + 0.5) * 255; img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping; tex.anisotropy = 4; tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// Texture de couleur : marbrures de l'émail et fines fêlures verticales (craquelures), surtout côté vestibulaire.
function enamelDetail() {
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  for (const [gw, gh, amp] of [[24, 10, 0.07], [64, 28, 0.035]]) {
    const sm = document.createElement('canvas'); sm.width = gw; sm.height = gh;
    const sc = sm.getContext('2d'), d = sc.createImageData(gw, gh);
    for (let i = 0; i < gw * gh; i++) { const v = 255 * (1 - amp * rnd()); d.data[i * 4] = v; d.data[i * 4 + 1] = v; d.data[i * 4 + 2] = v * (1 - amp * 0.3 * rnd()); d.data[i * 4 + 3] = 255; }
    sc.putImageData(d, 0, 0);
    ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(sm, 0, 0, W, H);
  }
  ctx.globalCompositeOperation = 'source-over';
  for (let k = 0; k < 7; k++) {
    const u0 = (0.56 + 0.38 * rnd()) * W, v0 = (0.08 + 0.2 * rnd()) * H, v1 = v0 + (0.25 + 0.3 * rnd()) * H, bend = (rnd() - 0.5) * 18;
    ctx.beginPath(); ctx.moveTo(u0, v0); ctx.quadraticCurveTo(u0 + bend, (v0 + v1) / 2, u0 + bend * 0.4, v1);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.translate(1.4, 0); ctx.strokeStyle = 'rgba(120,110,95,0.16)'; ctx.lineWidth = 1; ctx.stroke(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping; tex.anisotropy = 4; tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function enamelMaterial() {
  const m = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: 0.34, metalness: 0, ior: 1.62, specularIntensity: 0.7,
    clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.35, sheenRoughness: 0.45, sheenColor: new THREE.Color('#d9e6ff'),
    map: enamelDetail(), normalMap: perikymata(), normalScale: new THREE.Vector2(0.1, 0.1)
  });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float shade;\nvarying float vShade;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvShade = shade;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vShade;')
      .replace('#include <opaque_fragment>', 'outgoingLight *= vShade;\n#include <opaque_fragment>');
  };
  return m;
}

// Studio : deux boîtes à lumière en façade (reflets typiques de la photo dentaire), une bande haute, fond noir.
export function studio(renderer) {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x000000);
  const panel = (w, h, x, y, z, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 1.02), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  panel(2.2, 3.2, -3.2, 0.9, 3.4, 5.5);
  panel(2.2, 3.2, 3.2, 0.9, 3.4, 4.2);
  panel(6, 0.9, 0, 4.2, 0.8, 2.2);
  panel(8, 2, 0, -3.5, 2.5, 0.25);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.035).texture;
  pm.dispose();
  return tex;
}

// Lumière qui décroît vers le fond de la bouche (couloir buccal) et sur l'arcade inférieure, dans l'ombre de la lèvre.
function bakeDepth(g, m, upper) {
  const P = g.attributes.position, S = g.attributes.shade, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i).applyMatrix4(m);
    const k = 0.03 + 0.97 * Math.pow(sstep(-30, -2, v.z), 1.6);
    S.setX(i, S.getX(i) * k * (upper ? 1 : 0.82));
  }
  S.needsUpdate = true;
}

// Construit les deux arcades. Renvoie le groupe et une fonction qui donne, en coordonnées monde,
// la ligne des bords libres de l'arcade supérieure, de gauche à droite de l'écran.
export function dentition(opts = {}) {
  const NU = opts.nu || 84, NV = opts.nv || 64;
  const group = new THREE.Group(), mat = enamelMaterial();
  const edges = [];
  const build = (SET, SMILE, TORQUE, upper) => {
    const curve = archCurve(1, upper ? 0 : -2.7), lenTot = curve.getLength();
    const lowerScale = upper ? 1 : 0.94;
    let s = 0;
    const protos = SET.map(([key, W, H, D, kind]) => ({ key, W, H, D, kind, ...crown(W, H, D, kind, NU, NV) }));
    const placed = [];
    for (const t of protos) {
      const sm = s + t.W / 2 + 0.05; s += t.W + 0.1;
      const u = clamp(sm / lenTot, 0, 1), p = curve.getPointAt(u), tan = curve.getTangentAt(u);
      for (const side of [1, -1]) {
        const mesh = new THREE.Mesh(t.geometry, mat);
        const pos = new THREE.Vector3(p.x * side * lowerScale, SMILE[t.key], p.z);
        const dir = new THREE.Vector3(tan.x * side, 0, tan.z).normalize(); // +x local (distal)
        const out = new THREE.Vector3(-dir.z * side, 0, dir.x * side).normalize(); // +z local (vestibulaire)
        const up = new THREE.Vector3(0, upper ? 1 : -1, 0); // +y local (vers le collet)
        const m4 = new THREE.Matrix4().makeBasis(dir, up, out); // base indirecte = dent en miroir
        const tq = new THREE.Matrix4().makeRotationX(-TORQUE[t.key]); // bord libre porté vers l'avant
        mesh.matrixAutoUpdate = false;
        mesh.matrix.copy(new THREE.Matrix4().makeTranslation(pos.x, pos.y, pos.z).multiply(m4).multiply(tq));
        group.add(mesh);
        if (side === 1 && !t.baked) bakeDepth(t.geometry, mesh.matrix, upper);
        t.baked = true;
        if (upper) placed.push({ side, x: pos.x, mesh, edge: t.edge });
      }
    }
    if (upper) {
      placed.sort((a, b) => a.x - b.x);
      for (const q of placed) {
        const pts = q.edge.map((v) => v.clone().applyMatrix4(q.mesh.matrix));
        pts.sort((a, b) => a.x - b.x);
        edges.push(...pts);
      }
    }
  };
  build(UPPER, SMILE_UP, TORQUE_UP, true);
  build(LOWER, SMILE_LO, TORQUE_LO, false);
  group.updateMatrixWorld(true);
  return {
    group,
    smileLine: () => edges.map((v) => v.clone().applyMatrix4(group.matrixWorld))
  };
}
