// Outils communs aux définitions de tests.
import { lowpass, mean } from '../signal/dsp.js';
import { G, angleBetween, gravityAt } from '../signal/motion.js';

/**
 * Indicateur affiché. Seuls les indicateurs déclarés ici sont montrés : une valeur calculée mais non déclarée est conservée
 * dans les données brutes, jamais affichée. level et kind remplacent ceux du test pour cet indicateur.
 * ref(v, ctx) peut renvoyer un repère publié (uniquement pour des outils validés).
 */
export const metric = (key, label, unit = '', digits = 0, opts = {}) => ({ key, label, unit, digits, ...opts });

/** Portion d'un enregistrement rééchantillonné, temps ramenés à 0 au début. */
export function segment(u, t0, t1 = Infinity) {
  const i0 = Math.max(0, Math.round(t0 * u.fs)), i1 = Math.min(u.ax.length, Math.round(t1 * u.fs));
  const s = { fs: u.fs, t0: u.t0 + t0 };
  for (const k of ['ax', 'ay', 'az', 'gx', 'gy', 'gz']) s[k] = u[k].slice(i0, i1);
  return s;
}

/** Inclinaison maximale (°) par rapport à une gravité de référence, sur les instants quasi immobiles d'une fenêtre. */
export function maxTilt(u, ref, t0, t1) {
  const fs = u.fs, gx = lowpass(u.ax, fs, 1.5), gy = lowpass(u.ay, fs, 1.5), gz = lowpass(u.az, fs, 1.5);
  let max = 0, held = 0;
  for (let i = Math.round(t0 * fs); i < Math.min(gx.length, Math.round(t1 * fs)); i++) {
    if (Math.abs(Math.hypot(u.ax[i], u.ay[i], u.az[i]) - G) > 0.8) continue;
    held++;
    max = Math.max(max, angleBetween(ref, [gx[i], gy[i], gz[i]]));
  }
  return { angle: max, heldSec: held / fs };
}

export const neutralRef = (u, marks, id = 'neutral') => gravityAt(u, marks[`${id}:start`] + 0.5, marks[`${id}:end`]);

/** Âge à partir du profil. */
export function ageOf(profile) {
  if (!profile?.birthYear) return null;
  return new Date().getFullYear() - Number(profile.birthYear);
}

/** Valeur d'un résultat précédent (pré-remplissage). */
export const lastValue = (ctx, testId, key) => ctx.lastOf?.(testId)?.values?.[key];

export const avg = xs => { const v = xs.filter(Number.isFinite); return v.length ? mean(v) : NaN; };
export const best = (xs, fn = Math.max) => { const v = xs.filter(Number.isFinite); return v.length ? fn(...v) : NaN; };

/** Phases de mouvement courantes. */
export const phase = {
  prep: (text, say, dur = 4) => ({ id: 'prep', label: 'Installation', text, say, dur, still: true }),
  timed: (id, label, text, say, dur, extra = {}) => ({ id, label, text, say, dur, countdown: 3, go: 'Partez', end: 'Stop', ...extra })
};

/** Placement standard du téléphone contre le sternum. */
export const CHEST = 'Tenez le téléphone à la verticale, écran contre vous, plaqué au milieu de la poitrine, bras croisés par-dessus.';

/** Fiches : textes réutilisés. */
export const IOS = {
  motion: 'iPhone et iPad (Safari, iOS 13 et plus) : accès au capteur de mouvement après autorisation. iPad : peu maniable pour ce test, iPhone conseillé.',
  camera: 'iPhone et iPad (Safari) : caméra accessible en HTTPS après autorisation.',
  torch: 'iPhone : le flash ne s’allume pas toujours depuis le navigateur ; une lampe peut le remplacer. iPad : pas de flash sur la plupart des modèles.',
  mic: 'iPhone et iPad (Safari) : micro accessible en HTTPS après autorisation ; traitements automatiques du son désactivés quand le navigateur le permet.',
  touch: 'iPhone et iPad : écran tactile ; la latence d’affichage et de toucher varie selon le modèle (comparaison sur le même appareil uniquement).',
  audio: 'iPhone et iPad : sortie casque filaire ou Bluetooth ; le volume système n’est pas lisible par le navigateur.',
  none: 'Tous les appareils (questionnaire ou saisie).'
};

export const SAME_DEVICE = 'Comparer uniquement avec vous-même, sur le même appareil, avec le même protocole.';
