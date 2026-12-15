// Silhouette · Rapport tour de taille / taille (protocole 1.0.0)
// Mesure guidée au mètre ruban et saisie manuelle. Méthode de mesure et repères de NICE (NG246, 2025) :
// tour de taille à mi-distance entre le bas des côtes et le haut des hanches, après une expiration normale ;
// 0,4 à 0,49 : adiposité centrale saine ; 0,5 à 0,59 : accrue ; 0,6 ou plus : élevée.
// Choix KŌMØ : deux mesures du tour de taille, dont on garde la moyenne ; au-delà de 2 cm d'écart, on recommence.

import { round } from '../engine/stats.js';
import { liveStep } from '../engine/ui.js';
import { ART } from '../engine/art.js';

export const PROTOCOL = {
  heightCm: [120, 220],
  waistCm: [40, 200],
  maxWaistGapCm: 2,
};

export const BANDS = [
  { from: 0.6, label: 'adiposité centrale élevée', risk: 'un risque pour la santé encore plus accru' },
  { from: 0.5, label: 'adiposité centrale accrue', risk: 'un risque accru pour la santé' },
  { from: 0.4, label: 'adiposité centrale saine', risk: 'aucun risque accru pour la santé' },
];

export function band(ratio) {
  return BANDS.find((b) => ratio >= b.from) || null;
}

const fr = (v, d) => v.toFixed(d).replace('.', ',');

export function analyzeWaist({ heightCm, waist1Cm, waist2Cm }, p = PROTOCOL) {
  const flags = [];
  const inRange = (v, [lo, hi]) => Number.isFinite(v) && v >= lo && v <= hi;
  if (!inRange(heightCm, p.heightCm)) flags.push(`Taille hors de la plage attendue (${p.heightCm[0]} à ${p.heightCm[1]} cm).`);
  if (!inRange(waist1Cm, p.waistCm) || !inRange(waist2Cm, p.waistCm)) flags.push(`Tour de taille hors de la plage attendue (${p.waistCm[0]} à ${p.waistCm[1]} cm).`);
  const gap = Math.abs(waist1Cm - waist2Cm);
  if (Number.isFinite(gap) && gap > p.maxWaistGapCm) flags.push(`Les deux mesures du tour de taille diffèrent de plus de ${p.maxWaistGapCm} cm : refaites la mesure.`);
  const waist = (waist1Cm + waist2Cm) / 2;
  // Les repères NICE sont donnés à deux décimales : la zone se lit sur la valeur affichée.
  const ratio = round(waist / heightCm, 2);
  const b = Number.isFinite(ratio) ? band(ratio) : null;
  const where = !Number.isFinite(ratio) ? ''
    : b ? ` À ${fr(ratio, 2)}, vous êtes dans la zone « ${b.label} », que NICE associe à ${b.risk}.`
      : ` À ${fr(ratio, 2)}, vous êtes sous 0,4, en dessous des repères NICE.`;
  return {
    result: {
      primary: {
        key: 'whtr', label: 'Tour de taille / taille', value: ratio, unit: '', digits: 2,
        explain: `Votre tour de taille divisé par votre taille. Il reflète la graisse accumulée autour du ventre, un repère que le poids seul ne donne pas. Repère de NICE : garder un tour de taille inférieur à la moitié de sa taille (moins de 0,5).${where}`,
      },
      secondary: [
        { key: 'waist', label: 'Tour de taille', value: round(waist, 1), unit: 'cm', digits: 1, direction: 'lower-better', explain: 'Moyenne de vos deux mesures, à mi-distance entre le bas des côtes et le haut des hanches.' },
        { key: 'height', label: 'Taille', value: round(heightCm, 0), unit: 'cm', digits: 0, direction: 'neutral', explain: 'Taille debout, sans chaussures.' },
        { key: 'waist_gap', label: 'Écart entre les deux mesures', value: round(gap, 1), unit: 'cm', digits: 1, direction: 'lower-better', explain: `Au-delà de ${p.maxWaistGapCm} cm, la mesure n’est pas retenue.` },
      ],
      direction: 'lower-better',
    },
    quality: { valid: flags.length === 0, flags },
  };
}

const PROFILE_KEY = 'komo.mesure.profile';
const loadHeight = () => {
  try { return JSON.parse(globalThis.localStorage?.getItem(PROFILE_KEY) || '{}').heightCm || null; } catch { return null; }
};
const saveHeight = (heightCm) => {
  try {
    const prev = JSON.parse(globalThis.localStorage?.getItem(PROFILE_KEY) || '{}');
    globalThis.localStorage?.setItem(PROFILE_KEY, JSON.stringify({ ...prev, heightCm }));
  } catch { /* stockage indisponible */ }
};

const parse = (v) => Number(String(v).replace(',', '.').trim());

// Saisie d'un nombre en centimètres, avec contrôle de plage.
function askNumber(ctx, { art, title, text, value = null, range }) {
  const { h, stage } = ctx;
  return new Promise((resolve) => {
    const input = h('input', { class: 'num-input', type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '—', 'aria-label': title });
    if (value !== null) input.value = String(value).replace('.', ',');
    const err = h('p', { class: 'num-error', role: 'alert' });
    const ok = h('button', { class: 'btn btn-primary', type: 'submit' }, 'Valider');
    const form = h('form', { class: 'live-step', novalidate: true },
      art ? (() => { const d = h('div', { class: 'live-art small' }); d.innerHTML = ART[art] || ''; return d; })() : null,
      h('h2', { class: 'live-h' }, title),
      text ? h('p', { class: 'lead muted' }, text) : null,
      h('label', { class: 'num-field' }, input, h('span', { class: 'num-unit' }, 'cm')),
      err,
      h('div', { class: 'live-actions' }, ok));
    form.onsubmit = (e) => {
      e.preventDefault();
      const v = parse(input.value);
      if (!Number.isFinite(v) || v < range[0] || v > range[1]) {
        err.textContent = `Entrez une valeur entre ${range[0]} et ${range[1]} cm.`;
        input.focus();
        return;
      }
      resolve(v);
    };
    stage.replaceChildren(form);
    setTimeout(() => input.focus(), 350);
  });
}

async function run(ctx) {
  const p = PROTOCOL;
  for (;;) {
    const heightCm = await askNumber(ctx, { art: 'height', title: 'Votre taille', text: 'Debout, sans chaussures. Si vous ne l’avez pas mesurée récemment, mesurez-la contre un mur.', value: loadHeight(), range: p.heightCm });
    saveHeight(heightCm);
    await liveStep(ctx, { art: 'waist', title: 'Trouvez le bon niveau', text: 'Repérez le bas de vos côtes et le haut de vos hanches. Le mètre passe à mi-distance, bien horizontal, sur la peau, sans serrer.', ok: 'C’est fait' });
    await liveStep(ctx, { art: 'waist', title: 'Expirez normalement', text: 'Relâchez le ventre, soufflez sans forcer, et lisez la mesure à la fin de l’expiration.', ok: 'J’ai ma mesure' });
    const waist1Cm = await askNumber(ctx, { art: 'measure', title: 'Tour de taille, 1re mesure', text: 'Au demi-centimètre près.', range: p.waistCm });
    await liveStep(ctx, { art: 'waist', title: 'Une seconde mesure', text: 'Retirez le mètre, puis remettez-le au même niveau et mesurez à nouveau, toujours en fin d’expiration.', ok: 'J’ai ma mesure' });
    const waist2Cm = await askNumber(ctx, { art: 'measure', title: 'Tour de taille, 2e mesure', text: 'Sans regarder la première.', range: p.waistCm });
    const out = analyzeWaist({ heightCm, waist1Cm, waist2Cm });
    if (Math.abs(waist1Cm - waist2Cm) > p.maxWaistGapCm) {
      const again = await liveStep(ctx, { art: 'measure', title: 'Les deux mesures sont trop différentes', text: `${fr(Math.abs(waist1Cm - waist2Cm), 1)} cm d’écart. Vérifiez que le mètre est bien horizontal et au même niveau, puis recommencez.`, ok: 'Recommencer', alt: 'Voir quand même' });
      if (again === 'ok') continue;
    }
    return { method: 'manual', raw: { heightCm, waist1Cm, waist2Cm }, ...out };
  }
}

export default {
  id: 'metabolic.whtr',
  domain: 'metabolic',
  title: 'Tour de taille / taille',
  short: 'Un mètre ruban, deux mesures guidées, un repère clair.',
  protocolVersion: '1.0.0',
  duration: '3 min',
  sensors: ['Mètre ruban', 'Saisie'],
  measures: ['Rapport tour de taille / taille', 'Tour de taille'],
  why: 'La graisse accumulée autour du ventre est associée à un risque accru de diabète de type 2 et de maladies cardiovasculaires, y compris quand le poids paraît normal. Le rapport tour de taille / taille est simple, gratuit, et recommandé par NICE au Royaume-Uni en complément de l’IMC.',
  evidence: {
    grade: 'C',
    why: 'Les repères et la méthode de mesure sont ceux de NICE (2025). La mesure est faite par vous-même au mètre ruban et saisie à la main : sa précision dépend du placement du mètre et de la lecture. Le téléphone ne mesure rien lui-même.',
  },
  safety: null,
  guide: [
    { art: 'measure', title: 'Un mètre ruban souple', text: 'Celui de couture convient. Debout, ventre découvert, devant un miroir si possible.' },
    { art: 'waist', title: 'À mi-distance des côtes et des hanches', text: 'Le mètre passe à mi-chemin entre le bas des côtes et le haut des hanches, bien horizontal, sans serrer.' },
    { art: 'waist', title: 'Après une expiration normale', text: 'Lisez la mesure en fin d’expiration, ventre relâché. Deux mesures, pour limiter les erreurs.' },
  ],
  methods: null,
  limits: [
    'Les repères NICE concernent les adultes dont l’IMC est inférieur à 35 ; au-delà, ils ne s’appliquent pas.',
    'Une erreur de placement du mètre ou de lecture d’un ou deux centimètres change le rapport d’environ 0,01.',
    'Le rapport ne mesure pas directement la graisse : il ne distingue pas la graisse du muscle ni la graisse profonde de la graisse sous la peau.',
    'Ce n’est pas un diagnostic. Parlez de votre résultat à votre médecin si vous êtes dans une zone de risque.',
  ],
  references: [
    { label: 'NICE (2025). Overweight and obesity management (NG246) — Identifying and assessing overweight, obesity and central adiposity.', url: 'https://www.nice.org.uk/guidance/NG246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity' },
  ],
  run,
};
