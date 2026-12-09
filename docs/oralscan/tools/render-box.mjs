#!/usr/bin/env node
// KŌMØ OralScan Box V1 — plans de la valise, générés depuis src/dental-2026/box-layout.mjs.
//
//   node docs/oralscan/tools/render-box.mjs          → SVG + viewer.html dans docs/oralscan/box/
//   node docs/oralscan/tools/render-box.mjs --png    → idem + rendus PNG (Playwright requis)
//
// Les cotes de la valise viennent de la fiche Peli. Les logements sont des enveloppes PROVISOIRES
// tant que les appareils n'ont pas été mesurés (voir le champ `dim` de chaque logement).
// La coque est dessinée de façon schématique : ce n'est pas un dessin du fabricant.

import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CASE, LEVELS, nameOf, checkLayout } from '../../../src/dental-2026/box-layout.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
const out = join(here, '..', 'box');
const DATE = '08/12/2026';

const errs = checkLayout();
if (errs.length) {
  console.error('[render-box] implantation invalide :\n - ' + errs.join('\n - '));
  process.exit(1);
}

// ── Palette (identique à la page /dental) ─────────────────────────────────────────────────────────
const C = {
  ink: '#0B0B0C', shell: '#1D1C1D', shell2: '#2A2829', shell3: '#141314',
  bone: '#F1EDE5', paper: '#FAF8F4', graphite: '#3B3936', mute: '#6B675F', line: '#B9B3A8',
  foam: '#9C978F', foam2: '#85807A', foam3: '#75716B', alu: '#C9CBCC', signal: '#E8442E'
};
const KIND = {
  device: { floor: '#3B3936', wall: '#4A4743', wall2: '#55514C', label: C.bone, legend: 'Appareil' },
  kit: { floor: '#EDE7DC', wall: '#D9D2C5', wall2: '#E3DDD1', label: C.ink, legend: 'Consommables' },
  hygiene: { floor: '#E4E7E3', wall: '#CDD1CC', wall2: '#D8DCD7', label: C.ink, legend: 'Hygiène' },
  used: { floor: '#F4D3CC', wall: '#E8442E', wall2: '#EE6A57', label: C.ink, legend: 'Matériel utilisé (bac fermé)' },
  reserved: { floor: '#8F8A83', wall: '#7E7973', wall2: '#87827C', label: C.bone, legend: 'Réservé V2' }
};
const SANS = "Manrope, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'IBM Plex Mono', Menlo, Consolas, monospace";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = (n) => Math.round(n * 10) / 10;

const STYLE = `<style>
text{font-family:${SANS};fill:${C.ink}}
.mono{font-family:${MONO}}
.t1{font-size:15px;font-weight:700;letter-spacing:.02em}
.t2{font-size:9px;fill:${C.mute}}
.lvl{font-size:11px;font-weight:700;letter-spacing:.12em}
.code{font-family:${MONO};font-size:9px;font-weight:500}
.nm{font-size:8px;font-weight:600}
.dm{font-family:${MONO};font-size:6.5px}
.dim{font-family:${MONO};font-size:8px;fill:${C.graphite}}
.dl{stroke:${C.graphite};stroke-width:.5;fill:none}
.lg{font-size:8px}
.warn{font-size:8.5px;font-weight:700;fill:${C.signal}}
</style>`;

// ── Outils de cotation ───────────────────────────────────────────────────────────────────────────
function hDim(x1, x2, y, label, ext = 0) {
  const a = 3;
  return `<g><path class="dl" d="M${x1},${y}H${x2}M${x1},${y - 4}V${y + 4 + ext}M${x2},${y - 4}V${y + 4 + ext}M${x1},${y}l${a},-1.6v3.2zM${x2},${y}l${-a},-1.6v3.2z"/>` +
    `<text class="dim" x="${f1((x1 + x2) / 2)}" y="${y - 3}" text-anchor="middle">${esc(label)}</text></g>`;
}
function vDim(x, y1, y2, label, side = -1) {
  const a = 3, tx = x + side * 4;
  return `<g><path class="dl" d="M${x},${y1}V${y2}M${x - 4},${y1}H${x + 4}M${x - 4},${y2}H${x + 4}M${x},${y1}l-1.6,${a}h3.2zM${x},${y2}l-1.6,${-a}h3.2z"/>` +
    `<text class="dim" x="${tx}" y="${f1((y1 + y2) / 2)}" text-anchor="middle" transform="rotate(-90 ${tx} ${f1((y1 + y2) / 2)})">${esc(label)}</text></g>`;
}
function titleBlock(W, H, view) {
  return `<g><line x1="20" y1="${H - 34}" x2="${W - 20}" y2="${H - 34}" stroke="${C.line}" stroke-width=".6"/>` +
    `<text class="t2" x="20" y="${H - 20}">KŌMØ OralScan Box V1 · ${esc(view)} · cotes en mm · valise de référence : ${esc(CASE.ref)}</text>` +
    `<text class="t2" x="20" y="${H - 9}">Généré depuis src/dental-2026/box-layout.mjs le ${DATE}. Coque schématique, pas un dessin du fabricant.</text>` +
    `<text class="warn" x="${W - 20}" y="${H - 14}" text-anchor="end">PROVISOIRE — cotes des appareils non mesurées</text></g>`;
}
const svgOpen = (W, H, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}" role="img" aria-label="${esc(label)}">${STYLE}<rect width="${W}" height="${H}" fill="${C.paper}"/>`;

// ── 1. Plan d'implantation ───────────────────────────────────────────────────────────────────────
function planSvg() {
  const { w, d } = CASE.interior;
  const pad = 46, gap = 84, top = 92;
  const W = pad * 2 + w * 2 + gap, H = top + d + 150;
  let s = svgOpen(W, H, "Plan d'implantation coté des deux niveaux");
  s += `<text class="t1" x="20" y="30">Plan d'implantation — deux niveaux</text>`;
  s += `<text class="t2" x="20" y="44">Vue de dessus de chaque niveau, valise ouverte, charnière en haut. Origine (0,0) : coin intérieur arrière gauche ; x vers la droite, y vers l'avant.</text>`;
  const level = (items, ox, label, depth) => {
    let g = `<g transform="translate(${ox},${top})">`;
    g += `<text class="lvl" x="0" y="-30">${esc(label)}</text>`;
    g += `<text class="t2" x="0" y="-18">Profondeur utile ${depth} mm · ${items.length} logements</text>`;
    g += `<rect x="0" y="0" width="${w}" height="${d}" rx="10" fill="${C.foam}" stroke="${C.graphite}" stroke-width=".8"/>`;
    g += `<circle cx="3" cy="3" r="1.6" fill="${C.signal}"/><text class="dm" x="6" y="10" style="fill:${C.ink}">0,0</text>`;
    for (const c of items) {
      const k = KIND[c.kind];
      const dash = c.kind === 'reserved' ? ` stroke-dasharray="4 3"` : '';
      g += `<g><rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="5" fill="${k.floor}" stroke="${c.kind === 'used' ? C.signal : C.graphite}" stroke-width="${c.kind === 'used' ? 1.4 : .6}"${dash}/>`;
      g += `<text class="code" x="${c.x + 7}" y="${c.y + 13}" style="fill:${k.label}">${esc(c.code)}</text>`;
      g += `<text class="nm" x="${c.x + 7}" y="${c.y + 24}" style="fill:${k.label}">${esc(nameOf(c.key, 'fr'))}</text>`;
      g += `<text class="dm" x="${c.x + 7}" y="${c.y + c.h - 7}" style="fill:${k.label}">${c.w} × ${c.h} · p. ${c.depth}</text>`;
      g += `<text class="dm" x="${c.x + c.w - 5}" y="${c.y + 13}" text-anchor="end" style="fill:${k.label};opacity:.7">${c.x},${c.y}</text></g>`;
    }
    g += hDim(0, w, -6 - 0, `${w}`).replace('<g>', '<g transform="translate(0,-2)">');
    g += vDim(-12, 0, d, `${d}`);
    g += `</g>`;
    return g;
  };
  s += level(LEVELS.upper, pad, 'NIVEAU SUPÉRIEUR — PLATEAU AMOVIBLE', CASE.upperTrayDepth);
  s += level(LEVELS.lower, pad + w + gap, 'NIVEAU INFÉRIEUR', CASE.lowerDepth);
  // Légende
  const ly = top + d + 30;
  let lx = pad;
  s += `<text class="lvl" x="${pad}" y="${ly - 8}" style="font-size:9px">LÉGENDE</text>`;
  for (const [kind, k] of Object.entries(KIND)) {
    const dash = kind === 'reserved' ? ` stroke-dasharray="3 2"` : '';
    s += `<rect x="${lx}" y="${ly}" width="16" height="11" rx="2" fill="${k.floor}" stroke="${kind === 'used' ? C.signal : C.graphite}" stroke-width=".6"${dash}/><text class="lg" x="${lx + 21}" y="${ly + 8.5}">${esc(k.legend)}</text>`;
    lx += 36 + k.legend.length * 4.4;
  }
  s += `<text class="lg" x="${pad}" y="${ly + 32}">Chaque logement : code module, nom, largeur × profondeur en plan, « p. » = creux dans la mousse, coordonnées x,y du coin arrière gauche.</text>`;
  s += `<text class="lg" x="${pad}" y="${ly + 45}">Marge aux parois et entre logements : ${CASE.margin} mm. Un guide d'atelier conseille 20 à 30 mm par face : à arbitrer avec l'atelier (dossier, partie 8).</text>`;
  s += `<text class="lg" x="${pad}" y="${ly + 58}">Contrôle automatique (checkLayout) : logements dans la valise, sans chevauchement, fond de mousse d'au moins 10 mm.</text>`;
  s += titleBlock(W, H, "plan d'implantation");
  return s + '</svg>';
}

// ── 2. Vue de dessus, valise fermée ──────────────────────────────────────────────────────────────
function topSvg() {
  const { w, d } = CASE.exterior;
  const ox = 90, oy = 118, W = w + 330, H = d + 210;
  let s = svgOpen(W, H, 'Vue de dessus, valise fermée');
  s += `<text class="t1" x="20" y="30">Vue de dessus — valise fermée</text>`;
  s += `<text class="t2" x="20" y="44">Extérieur ${w} × ${d} mm (fiche Peli). Positions de la poignée, des fermoirs et des charnières : schématiques, à relever sur la valise reçue.</text>`;
  s += `<g transform="translate(${ox},${oy})">`;
  s += `<rect x="0" y="0" width="${w}" height="${d}" rx="26" fill="${C.shell}"/>`;
  s += `<rect x="18" y="18" width="${w - 36}" height="${d - 36}" rx="16" fill="${C.shell2}"/>`;
  // nervures du couvercle (schéma)
  for (const t of [0.3, 0.7]) s += `<rect x="${f1(w * t - 60)}" y="30" width="120" height="${d - 60}" rx="10" fill="none" stroke="${C.shell3}" stroke-width="1.2"/>`;
  // plaque aluminium
  const pw = 170, ph = 44, px = (w - pw) / 2, py = (d - ph) / 2;
  s += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="4" fill="${C.alu}" stroke="#9EA2A4" stroke-width=".6"/>`;
  s += `<text x="${w / 2}" y="${py + 20}" text-anchor="middle" style="font-size:13px;font-weight:700;letter-spacing:.18em;fill:${C.graphite}">KŌMØ</text>`;
  s += `<text x="${w / 2}" y="${py + 33}" text-anchor="middle" class="mono" style="font-size:7px;letter-spacing:.2em;fill:${C.mute}">ORALSCAN · V1</text>`;
  // poignée et fermoirs à l'avant (bas du dessin), charnières à l'arrière
  s += `<rect x="${w / 2 - 70}" y="${d - 6}" width="140" height="16" rx="8" fill="${C.shell3}"/>`;
  for (const fx of [0.18, 0.82]) s += `<rect x="${f1(w * fx - 22)}" y="${d - 8}" width="44" height="12" rx="3" fill="${C.shell3}"/>`;
  for (const fx of [0.22, 0.5, 0.78]) s += `<rect x="${f1(w * fx - 30)}" y="-5" width="60" height="7" rx="2" fill="${C.shell3}"/>`;
  s += hDim(0, w, -22, `${w}`);
  s += vDim(-22, 0, d, `${d}`);
  s += `<text class="t2" x="${w / 2}" y="${d + 34}" text-anchor="middle">AVANT — poignée et fermoirs (schéma)</text>`;
  s += `<text class="t2" x="${w / 2}" y="-34" text-anchor="middle">ARRIÈRE — charnières (schéma)</text>`;
  s += `<path class="dl" d="M${px + pw},${py + ph / 2}H${w + 24}"/><text class="t2" x="${w + 30}" y="${py + ph / 2 - 4}">Plaque aluminium gravée,</text><text class="t2" x="${w + 30}" y="${py + ph / 2 + 8}">collée sans perçage (étanchéité)</text>`;
  s += `</g>`;
  s += titleBlock(W, H, 'vue de dessus');
  return s + '</svg>';
}

// ── 3. Vue de face et coupe des niveaux ──────────────────────────────────────────────────────────
function frontSvg() {
  const E = CASE.exterior, I = CASE.interior;
  const shellT = (E.h - I.h) / 2; // épaisseur moyenne haut + bas (schéma)
  const lidH = CASE.lidDepth + shellT, baseH = E.h - lidH;
  const ox = 70, oy = 90, gap = 120;
  const W = ox + E.w + gap + I.w + 150, H = oy + E.h + 120;
  let s = svgOpen(W, H, 'Vue de face et coupe des niveaux');
  s += `<text class="t1" x="20" y="30">Vue de face et coupe des niveaux</text>`;
  s += `<text class="t2" x="20" y="44">À gauche : face avant, valise fermée (extérieur ${E.w} × ${E.h} mm). À droite : coupe A-A, hauteur intérieure ${I.h} mm répartie en trois zones (hypothèse de travail).</text>`;
  // Face avant
  s += `<g transform="translate(${ox},${oy})">`;
  s += `<rect x="0" y="0" width="${E.w}" height="${E.h}" rx="18" fill="${C.shell}"/>`;
  s += `<line x1="6" y1="${lidH}" x2="${E.w - 6}" y2="${lidH}" stroke="${C.shell3}" stroke-width="2"/>`;
  for (const fx of [0.18, 0.82]) s += `<rect x="${f1(E.w * fx - 22)}" y="${lidH - 18}" width="44" height="34" rx="4" fill="${C.shell3}"/>`;
  s += `<rect x="${E.w / 2 - 70}" y="${lidH + 22}" width="140" height="14" rx="7" fill="${C.shell3}"/>`;
  s += `<rect x="${E.w / 2 - 70}" y="${lidH + 10}" width="10" height="20" rx="3" fill="${C.shell3}"/><rect x="${E.w / 2 + 60}" y="${lidH + 10}" width="10" height="20" rx="3" fill="${C.shell3}"/>`;
  for (const wx of [22, E.w - 52]) s += `<circle cx="${wx + 15}" cy="${E.h - 2}" r="13" fill="${C.shell3}"/>`;
  s += hDim(0, E.w, -14, `${E.w}`);
  s += vDim(-16, 0, E.h, `${E.h}`);
  s += vDim(E.w + 16, 0, lidH, `≈ ${Math.round(lidH)}`, 1);
  s += vDim(E.w + 16, lidH, E.h, `≈ ${Math.round(baseH)}`, 1);
  s += `<text class="t2" x="0" y="${E.h + 30}">Couvercle et fond : partage à mesurer sur la valise reçue. Roulettes et poignée : schéma.</text>`;
  s += `</g>`;
  // Coupe A-A
  const cx = ox + E.w + gap;
  const zones = [
    { lab: 'Couvercle — fiches protocole, carte d’inventaire', h: CASE.lidDepth, fill: C.bone },
    { lab: 'Plateau supérieur amovible — appareils légers, tablette', h: CASE.upperTrayDepth, fill: C.foam },
    { lab: 'Niveau inférieur — balance, kits, photo, hygiène, bac retour', h: CASE.lowerDepth, fill: C.foam2 }
  ];
  s += `<g transform="translate(${cx},${oy + (E.h - I.h) / 2})">`;
  s += `<text class="lvl" x="0" y="${-(E.h - I.h) / 2 - 18}">COUPE A-A</text>`;
  s += `<rect x="-14" y="-18" width="${I.w + 28}" height="${I.h + 36}" rx="16" fill="${C.shell}"/>`;
  let y = 0;
  zones.forEach((z, i) => {
    s += `<rect x="0" y="${y}" width="${I.w}" height="${z.h}" fill="${z.fill}" stroke="${C.graphite}" stroke-width=".6"/>`;
    // logements en coupe (profondeur max du niveau)
    if (i > 0) {
      const items = i === 1 ? LEVELS.upper : LEVELS.lower;
      const dmax = Math.max(...items.map((c) => c.depth));
      s += `<rect x="${CASE.margin}" y="${y}" width="${I.w - CASE.margin * 2}" height="${dmax}" fill="${C.graphite}" opacity=".35"/>`;
      s += `<text class="dm" x="${CASE.margin + 4}" y="${y + dmax - 4}" style="fill:${C.ink}">creux max ${dmax} · fond de mousse ${z.h - dmax}</text>`;
    }
    s += `<text class="nm" x="${I.w / 2}" y="${y + z.h / 2 + 3}" text-anchor="middle" style="fill:${i === 0 ? C.ink : C.paper}">${esc(z.lab)}</text>`;
    s += vDim(I.w + 30, y, y + z.h, `${z.h}`, 1);
    y += z.h;
  });
  s += vDim(-34, 0, I.h, `${I.h}`);
  s += hDim(0, I.w, I.h + 34, `${I.w} (intérieur)`);
  s += `</g>`;
  s += titleBlock(W, H, 'vue de face et coupe');
  return s + '</svg>';
}

// ── 4. Vue isométrique, valise ouverte ───────────────────────────────────────────────────────────
const COS = Math.cos(Math.PI / 6), SIN = Math.sin(Math.PI / 6);
const iso = ([x, y, z]) => [(x - y) * COS, (x + y) * SIN - z];
const pts = (arr) => arr.map((p) => iso(p).map(f1).join(',')).join(' ');
function isoSvg() {
  const E = CASE.exterior, I = CASE.interior;
  const tx = (E.w - I.w) / 2, ty = (E.d - I.d) / 2, floor = 18;
  const baseH = floor + CASE.upperTrayDepth + CASE.lowerDepth; // coque inférieure (schéma)
  const lidT = CASE.lidDepth + 18;
  const lowerTop = floor + CASE.lowerDepth;
  const tray = { x: E.w + 110, y: ty - 40, z: CASE.upperTrayDepth }; // plateau sorti, posé à droite de la valise
  const all = [];
  const poly = (p, fill, extra = '') => { all.push(...p); return `<polygon points="${pts(p)}" fill="${fill}"${extra}/>`; };
  const quadX = (x, y1, y2, z1, z2) => [[x, y1, z1], [x, y2, z1], [x, y2, z2], [x, y1, z2]];
  const quadY = (y, x1, x2, z1, z2) => [[x1, y, z1], [x2, y, z1], [x2, y, z2], [x1, y, z2]];
  const quadZ = (z, x1, y1, x2, y2) => [[x1, y1, z], [x2, y1, z], [x2, y2, z], [x1, y2, z]];
  let defs = '', clipN = 0;
  const pockets = (items, ox, oy, z) => {
    let g = '';
    for (const c of items) {
      const k = KIND[c.kind];
      const x1 = ox + c.x, y1 = oy + c.y, x2 = x1 + c.w, y2 = y1 + c.h, zb = z - c.depth;
      const id = `pk${clipN++}`;
      defs += `<clipPath id="${id}"><polygon points="${pts(quadZ(z, x1, y1, x2, y2))}"/></clipPath>`;
      g += `<g clip-path="url(#${id})">`;
      g += poly(quadZ(zb, x1, y1, x2, y2), k.floor);
      g += poly(quadY(y1, x1, x2, zb, z), k.wall);
      g += poly(quadX(x1, y1, y2, zb, z), k.wall2);
      g += `</g>`;
      g += `<polygon points="${pts(quadZ(z, x1, y1, x2, y2))}" fill="none" stroke="${c.kind === 'used' ? C.signal : 'rgba(11,11,12,.35)'}" stroke-width="${c.kind === 'used' ? 1.2 : .5}"${c.kind === 'reserved' ? ' stroke-dasharray="4 3"' : ''}/>`;
      const [lx, ly] = iso([(x1 + x2) / 2, (y1 + y2) / 2, z]);
      g += `<text class="code" x="${f1(lx)}" y="${f1(ly + 3)}" text-anchor="middle" style="fill:${C.ink};paint-order:stroke;stroke:${C.paper};stroke-width:2.2px">${esc(c.code)}</text>`;
    }
    return g;
  };
  let g = '';
  // Couvercle ouvert, debout à l'arrière (y < 0)
  g += poly(quadX(E.w, -lidT, 0, baseH, baseH + E.d), C.shell2);
  g += poly(quadZ(baseH + E.d, 0, -lidT, E.w, 0), C.shell3);
  g += poly(quadY(0, 0, E.w, baseH, baseH + E.d), C.shell);
  g += poly(quadY(0, tx, E.w - tx, baseH + ty, baseH + E.d - ty), C.bone);
  for (let i = 0; i < 3; i++) {
    const x1 = tx + 40 + i * 150;
    g += poly(quadY(0, x1, x1 + 105, baseH + E.d - ty - 40 - 148, baseH + E.d - ty - 40), C.paper, ` stroke="${C.line}" stroke-width=".6"`);
  }
  const [cx0, cy0] = iso([E.w / 2, 0, baseH + ty + 110]);
  g += `<text class="nm" x="${f1(cx0)}" y="${f1(cy0)}" text-anchor="middle">Couvercle : fiches protocole A6, carte d'inventaire</text>`;
  // Coque inférieure : intérieur (parois arrière et gauche), mousse du niveau inférieur
  defs += `<clipPath id="open"><polygon points="${pts(quadZ(baseH, tx, ty, E.w - tx, E.d - ty))}"/></clipPath>`;
  g += `<g clip-path="url(#open)">`;
  g += poly(quadY(ty, tx, E.w - tx, lowerTop, baseH), '#2E2C2D');
  g += poly(quadX(tx, ty, E.d - ty, lowerTop, baseH), '#383637');
  g += poly(quadZ(lowerTop, tx, ty, E.w - tx, E.d - ty), C.foam);
  g += `</g>`;
  g += pockets(LEVELS.lower, tx, ty, lowerTop);
  // Rebord et faces avant de la coque
  g += `<path d="M${pts(quadZ(baseH, 0, 0, E.w, E.d)).split(' ').join(' L')} Z M${pts(quadZ(baseH, tx, ty, E.w - tx, E.d - ty)).split(' ').join(' L')} Z" fill="${C.shell2}" fill-rule="evenodd"/>`;
  all.push(...quadZ(baseH, 0, 0, E.w, E.d));
  g += poly(quadY(E.d, 0, E.w, 0, baseH), C.shell);
  g += poly(quadX(E.w, 0, E.d, 0, baseH), C.shell3);
  // fermoirs et poignée (schéma) sur la face avant
  for (const fx of [0.18, 0.82]) g += poly(quadY(E.d + 1, E.w * fx - 22, E.w * fx + 22, baseH - 40, baseH - 4), '#0E0D0E');
  g += poly(quadY(E.d + 1, E.w / 2 - 70, E.w / 2 + 70, baseH - 70, baseH - 56), '#0E0D0E');
  // Plateau supérieur sorti
  const T = tray, tw = I.w, td = I.d, th = CASE.upperTrayDepth;
  g += poly(quadY(T.y + td, T.x, T.x + tw, T.z - th, T.z), C.foam3);
  g += poly(quadX(T.x + tw, T.y, T.y + td, T.z - th, T.z), C.foam2);
  g += poly(quadZ(T.z, T.x, T.y, T.x + tw, T.y + td), C.foam);
  g += pockets(LEVELS.upper, T.x, T.y, T.z);
  // sangles de levage
  for (const sx of [0.3, 0.7]) g += poly(quadZ(T.z + .5, T.x + tw * sx - 14, T.y + 2, T.x + tw * sx + 14, T.y + 10), C.graphite);
  const [ax, ay] = iso([T.x + tw / 2, T.y + td, T.z - th]);
  const [bx, by] = iso([0, E.d, baseH]);
  // Bornes
  const xs = all.map((p) => iso(p)[0]), ys = all.map((p) => iso(p)[1]);
  const minX = Math.min(...xs) - 220, maxX = Math.max(...xs) + 60, minY = Math.min(...ys) - 70, maxY = Math.max(...ys) + 90;
  const W = Math.ceil(maxX - minX), H = Math.ceil(maxY - minY);
  let s = svgOpen(W, H, 'Vue isométrique, valise ouverte, plateau supérieur sorti');
  s += `<defs>${defs}</defs>`;
  s += `<text class="t1" x="20" y="30">Vue ouverte — isométrie, plateau supérieur sorti</text>`;
  s += `<text class="t2" x="20" y="44">Couvercle ouvert à l'arrière ; plateau amovible sorti et posé à droite ; niveau inférieur visible dans la coque. Coque schématique.</text>`;
  s += `<g transform="translate(${f1(-minX)},${f1(-minY + 20)})">${g}`;
  s += `<text class="lvl" x="${f1(ax)}" y="${f1(ay + 96)}" text-anchor="middle" style="font-size:9px">PLATEAU SUPÉRIEUR SORTI · ${th} mm</text>`;
  s += `<text class="lvl" x="${f1(bx)}" y="${f1(by - 14)}" text-anchor="end" style="font-size:9px">NIVEAU INFÉRIEUR · ${CASE.lowerDepth} mm</text>`;
  s += `</g>`;
  s += titleBlock(W, H, 'vue ouverte isométrique');
  return s + '</svg>';
}

// ── 5. Visionneuse 3D (three.js) ─────────────────────────────────────────────────────────────────
function viewerHtml() {
  const data = JSON.stringify({ CASE, LEVELS, names: Object.fromEntries([...LEVELS.upper, ...LEVELS.lower].map((c) => [c.key, nameOf(c.key, 'fr')])) });
  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>KŌMØ OralScan Box V1 — vue 3D</title>
<style>
html,body{margin:0;height:100%;background:${C.paper};font-family:${SANS};color:${C.ink}}
#c{display:block;width:100%;height:100%}
.ui{position:fixed;left:20px;top:18px;max-width:420px}
h1{font-size:16px;margin:0 0 4px;letter-spacing:.02em}
p{font-size:12px;margin:0 0 10px;color:${C.mute};line-height:1.45}
.bt{display:flex;gap:6px;flex-wrap:wrap}
button{font:600 12px ${SANS};border:1px solid ${C.ink};background:${C.paper};color:${C.ink};padding:7px 11px;border-radius:999px;cursor:pointer}
button.on{background:${C.ink};color:${C.paper}}
.warn{position:fixed;right:20px;bottom:16px;font:700 11px ${SANS};color:${C.signal}}
.lab{position:fixed;font:500 10px ${MONO};background:rgba(250,248,244,.86);padding:1px 4px;border-radius:3px;pointer-events:none;transform:translate(-50%,-50%);white-space:nowrap}
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/"}}</script>
</head><body>
<canvas id="c"></canvas>
<div class="ui"><h1>KŌMØ OralScan Box V1 — vue 3D</h1>
<p>Peli 1560 (intérieur ${CASE.interior.w} × ${CASE.interior.d} × ${CASE.interior.h} mm). Logements générés depuis box-layout.mjs. Glisser pour tourner, molette pour zoomer.</p>
<div class="bt"><button data-m="closed">Fermée</button><button data-m="open" class="on">Ouverte</button><button data-m="exploded">Plateau sorti</button><button data-m="labels" class="on">Codes</button></div></div>
<div class="warn">PROVISOIRE — cotes des appareils non mesurées</div>
<div id="labs"></div>
<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const D = ${data};
const K = ${JSON.stringify(Object.fromEntries(Object.entries(KIND).map(([k, v]) => [k, v.floor])))};
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene();
scene.background = new THREE.Color('${C.paper}');
const camera = new THREE.PerspectiveCamera(32, 1, 10, 12000);
const controls = new OrbitControls(camera, canvas);
const VIEWS = { closed: [[980, 900, 1300], [0, 110, 0]], open: [[1050, 1250, 1450], [0, 210, -60]], exploded: [[1350, 1450, 1900], [330, 120, 0]] };
controls.enableDamping = true;
scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b3a8, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(500, 1200, 700); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -900, right: 900, top: 900, bottom: -900 });
scene.add(sun);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.ShadowMaterial({ opacity: .12 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const mat = (c, r = .85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const M = { shell: mat('${C.shell}', .7), foam: mat('${C.foam}', 1), foam2: mat('${C.foam2}', 1), bone: mat('${C.bone}', 1), alu: new THREE.MeshStandardMaterial({ color: '${C.alu}', roughness: .35, metalness: .8 }) };
const E = D.CASE.exterior, I = D.CASE.interior, tx = (E.w - I.w) / 2, ty = (E.d - I.d) / 2, floor = 18;
const baseH = floor + D.CASE.upperTrayDepth + D.CASE.lowerDepth, lidT = D.CASE.lidDepth + 18;
const box = (w, h, d, m, x, y, z, parent) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x + w / 2, y + h / 2, z + d / 2); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
// Repère : x = largeur, y = hauteur, z = profondeur (z = 0 à l'arrière, charnière)
const root = new THREE.Group(); root.position.set(-E.w / 2, 0, -E.d / 2); scene.add(root);
const base = new THREE.Group(); root.add(base);
box(E.w, floor, E.d, M.shell, 0, 0, 0, base);
box(tx, baseH, E.d, M.shell, 0, 0, 0, base); box(tx, baseH, E.d, M.shell, E.w - tx, 0, 0, base);
box(E.w - 2 * tx, baseH, ty, M.shell, tx, 0, 0, base); box(E.w - 2 * tx, baseH, ty, M.shell, tx, 0, E.d - ty, base);
const labels = [];
// Mousse avec logements : un bloc par cellule d'une grille, en retirant les logements (profondeur variable)
function foamLevel(items, h, parent, yb) {
  const xs = [0, I.w, ...items.flatMap((c) => [c.x, c.x + c.w])].sort((a, b) => a - b).filter((v, i, a) => i === 0 || v !== a[i - 1]);
  const zs = [0, I.d, ...items.flatMap((c) => [c.y, c.y + c.h])].sort((a, b) => a - b).filter((v, i, a) => i === 0 || v !== a[i - 1]);
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2;
    const it = items.find((c) => cx > c.x && cx < c.x + c.w && cz > c.y && cz < c.y + c.h);
    const hh = it ? h - it.depth : h;
    box(xs[i + 1] - xs[i], hh, zs[j + 1] - zs[j], it ? mat(K[it.kind], 1) : M.foam, tx + xs[i], yb, ty + zs[j], parent);
  }
  for (const c of items) {
    const kind = c.kind === 'reserved' ? null : c.kind;
    if (kind === 'device') box(c.w - 14, Math.max(c.depth - 8, 6), c.h - 14, mat('#2B292A', .5), tx + c.x + 7, yb + h - c.depth, ty + c.y + 7, parent);
    else if (kind) box(c.w - 10, Math.max(c.depth - 16, 6), c.h - 10, mat(kind === 'used' ? '${C.signal}' : '${C.bone}', .9), tx + c.x + 5, yb + h - c.depth, ty + c.y + 5, parent);
    labels.push({ code: c.code, name: D.names[c.key], p: new THREE.Vector3(tx + c.x + c.w / 2, yb + h + 4, ty + c.y + c.h / 2), parent });
  }
}
foamLevel(D.LEVELS.lower, D.CASE.lowerDepth, base, floor);
const tray = new THREE.Group(); root.add(tray);
foamLevel(D.LEVELS.upper, D.CASE.upperTrayDepth, tray, floor + D.CASE.lowerDepth);
const lid = new THREE.Group(); lid.position.set(0, baseH, 0); root.add(lid);
const lidIn = new THREE.Group(); lid.add(lidIn);
box(E.w, 18, E.d, M.shell, 0, lidT - 18, 0, lidIn);
box(tx, lidT, E.d, M.shell, 0, 0, 0, lidIn); box(tx, lidT, E.d, M.shell, E.w - tx, 0, 0, lidIn);
box(E.w - 2 * tx, lidT, ty, M.shell, tx, 0, 0, lidIn); box(E.w - 2 * tx, lidT, ty, M.shell, tx, 0, E.d - ty, lidIn);
box(I.w, 12, I.d, M.bone, tx, lidT - 30, ty, lidIn);
box(170, 2, 44, M.alu, (E.w - 170) / 2, lidT, (E.d - 44) / 2, lidIn);
const labEl = document.getElementById('labs');
labels.forEach((l) => { l.el = document.createElement('div'); l.el.className = 'lab'; l.el.textContent = l.code; l.el.title = l.name; labEl.appendChild(l.el); });
let mode = 'open', showLabels = true;
function apply(moveCamera = true) {
  if (moveCamera) { camera.position.set(...VIEWS[mode][0]); controls.target.set(...VIEWS[mode][1]); }
  lid.rotation.x = mode === 'closed' ? 0 : -1.92;
  tray.position.set(mode === 'exploded' ? E.w + 90 : 0, mode === 'exploded' ? -(floor + D.CASE.lowerDepth) : 0, 0);
  document.querySelectorAll('button[data-m]').forEach((b) => { if (b.dataset.m !== 'labels') b.classList.toggle('on', b.dataset.m === mode); });
}
document.querySelectorAll('button[data-m]').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.m === 'labels') { showLabels = !showLabels; b.classList.toggle('on', showLabels); } else { mode = b.dataset.m; apply(); }
}));
const params = new URLSearchParams(location.search);
if (params.get('mode')) mode = params.get('mode');
apply();
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const v = new THREE.Vector3(), w = new THREE.Vector3(), ray = new THREE.Raycaster();
function frame() {
  controls.update(); renderer.render(scene, camera);
  for (const l of labels) {
    const hidden = !showLabels || mode === 'closed' || (l.parent === base && mode === 'open');
    w.copy(l.p).applyMatrix4(l.parent.matrixWorld);
    let occluded = false;
    if (!hidden) {
      ray.set(camera.position, w.clone().sub(camera.position).normalize());
      const hit = ray.intersectObjects(root.children, true)[0];
      occluded = !!hit && hit.distance < camera.position.distanceTo(w) - 6;
    }
    v.copy(w).project(camera);
    l.el.style.display = hidden || occluded || v.z > 1 ? 'none' : 'block';
    l.el.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; l.el.style.top = ((1 - v.y) / 2 * innerHeight) + 'px';
  }
  requestAnimationFrame(frame);
}
frame();
window.__ready = true;
</script></body></html>`;
}

// ── Écriture ─────────────────────────────────────────────────────────────────────────────────────
await mkdir(out, { recursive: true });
const files = {
  '01-plan-implantation.svg': planSvg(),
  '02-vue-dessus.svg': topSvg(),
  '03-vue-face.svg': frontSvg(),
  '04-vue-ouverte.svg': isoSvg(),
  'viewer.html': viewerHtml()
};
for (const [n, c] of Object.entries(files)) await writeFile(join(out, n), c);
console.log(`[render-box] ${Object.keys(files).length} fichiers dans ${out}`);

if (process.argv.includes('--png')) {
  let chromium;
  try { ({ chromium } = await import('playwright')); } catch {
    ({ chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs'));
  }
  const fontDir = join(root, 'src', 'refonte-2026', 'fonts');
  const face = (fam, file, w) => `@font-face{font-family:'${fam}';src:url('${pathToFileURL(join(fontDir, file)).href}') format('woff2');font-weight:${w}}`;
  const fonts = face('Manrope', 'manrope-latin-wght-normal.woff2', '200 800') + face('Manrope', 'manrope-latin-ext-wght-normal.woff2', '200 800') +
    face('IBM Plex Mono', 'ibm-plex-mono-latin-400-normal.woff2', 400) + face('IBM Plex Mono', 'ibm-plex-mono-latin-500-normal.woff2', 500) +
    face('IBM Plex Mono', 'ibm-plex-mono-latin-ext-400-normal.woff2', 400);
  const browser = await chromium.launch();
  for (const n of Object.keys(files).filter((f) => f.endsWith('.svg'))) {
    const svg = await readFile(join(out, n), 'utf8');
    const [, vw, vh] = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    const page = await browser.newPage({ viewport: { width: +vw, height: +vh }, deviceScaleFactor: 2 });
    const tmp = join(out, `.${n}.html`);
    await writeFile(tmp, `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${fonts}html,body{margin:0}svg{display:block;width:${vw}px;height:${vh}px}</style></head><body>${svg}</body></html>`);
    await page.goto(pathToFileURL(tmp).href);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(out, n.replace('.svg', '.png')) });
    await page.close();
    await (await import('node:fs/promises')).rm(tmp);
  }
  // Rendu 3D : three est servi depuis node_modules à la place du CDN
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.180.0/**', async (r) => {
    const rel = new URL(r.request().url()).pathname.replace('/npm/three@0.180.0/', '');
    await r.fulfill({ path: join(root, 'node_modules', 'three', rel), contentType: 'text/javascript' });
  });
  for (const m of ['open', 'exploded', 'closed']) {
    await page.goto(pathToFileURL(join(out, 'viewer.html')).href + `?mode=${m}`);
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 20000 });
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(out, `05-3d-${m}.png`) });
  }
  await browser.close();
  console.log('[render-box] PNG écrits');
}
