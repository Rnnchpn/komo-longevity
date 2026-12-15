// Mise en forme des résultats : valeurs, indicateurs, signalements, petits graphiques.
import { h } from './dom.js';
import { levelBadge, fmt } from './kit.js';
import { KINDS, LEVELS } from '../core/catalog.js';

export const dateFr = iso => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
export const dateTimeFr = iso => new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** Valeur d'un indicateur, mise à l'échelle et arrondie. */
export function metricValue(m, values) {
  const v = values?.[m.key];
  if (typeof v !== 'number' || !Number.isFinite(v)) return null;
  return v * (m.scale ?? 1);
}
export const showValue = (m, v) => (v === null ? '—' : fmt(v, m.digits ?? 0));

/** Niveau et type effectifs d'un indicateur. */
export const metricLevel = (m, def) => m.level ?? def.level;
export const metricKind = (m, def) => m.kind ?? def.kind;

const FLAGS = {
  moins_de_5_levers_detectes: 'Moins de 5 levers détectés : vérifiez que chaque lever est complet.',
  mouvements_parasites: 'Mouvements parasites détectés pendant la mesure.',
  aucun_lever_detecte: 'Aucun lever détecté.',
  pas_insuffisants: 'Trop peu de pas détectés.',
  pas_irreguliers: 'Pas irréguliers (demi-tour, hésitation ?).',
  un_seul_essai_valide: 'Un seul essai exploitable.',
  marche_trop_courte: 'Marche trop courte pour l’analyse.',
  fin_detectee_au_toucher: 'La fin du parcours n’a pas été détectée : temps pris au toucher de l’écran (moins précis).',
  demi_tour_non_detecte: 'Demi-tour non détecté.',
  corps_non_detecte: 'Corps non détecté par la caméra.',
  repetitions_insuffisantes: 'Trop peu de répétitions détectées.',
  points_non_visibles: 'Certains points du corps n’étaient pas visibles.',
  gestes_insuffisants: 'Trop peu de gestes détectés.',
  ecart_droite_gauche_important: 'Écart important entre droite et gauche.',
  perte_equilibre: 'Perte d’équilibre détectée.',
  enregistrement_trop_court: 'Enregistrement trop court.',
  desaccord_spectre_pics: 'Les deux méthodes de calcul du pouls ne concordent pas : mesure peu fiable.',
  battements_irreguliers_ou_bruit: 'Battements irréguliers ou signal bruité. Si cela se répète, parlez-en à un médecin.',
  signal_pulsatile_faible: 'Signal du pouls faible (doigt mal placé, trop appuyé ou froid).',
  doigt_deplace: 'Le doigt a bougé pendant la mesure.',
  fenetres_insuffisantes: 'Signal insuffisant au début ou à la fin de la récupération.',
  signal_respiratoire_faible: 'Mouvement respiratoire peu visible.',
  environnement_bruyant_ou_voix_faible: 'Pièce bruyante ou voix trop faible.',
  phonation_non_detectee: 'Aucun « aaa » continu d’au moins une seconde n’a été entendu.',
  saturation_micro: 'Son trop fort (saturation du micro) : éloignez le téléphone.',
  aucune_parole_detectee: 'Aucune parole détectée.',
  voyelle_trop_courte: 'Voyelle trop courte pour l’analyse.',
  cycles_insuffisants: 'Trop peu de cycles vocaux analysables.',
  trop_peu_de_reponses_valides: 'Trop peu de réponses valides.',
  trop_peu_de_reponses: 'Trop peu de réponses.',
  beaucoup_d_erreurs: 'Beaucoup d’erreurs : consigne bien comprise ?',
  delai_court: 'Délai de moins de 8 minutes depuis l’apprentissage.',
  doigt_souvent_leve: 'Doigt souvent levé pendant le suivi.',
  limite_de_resolution_ecran: 'L’écran ne peut pas afficher des lettres plus petites : la vraie acuité peut être meilleure.',
  limite_de_l_ecran_atteinte: 'Contraste minimal de l’écran atteint : la vraie sensibilité peut être meilleure.',
  retest_1000Hz_ecart_R: 'Re-test à 1000 Hz différent de plus de 10 dB (oreille droite) : résultat peu fiable.',
  retest_1000Hz_ecart_L: 'Re-test à 1000 Hz différent de plus de 10 dB (oreille gauche) : résultat peu fiable.',
  reponses_sans_son_frequentes: 'Réponses fréquentes en l’absence de son.',
  non_entendu_au_maximum: 'Certains sons n’ont pas été entendus au niveau maximal.',
  stimuli_non_valides: 'Enregistrements de voix provisoires (synthèse vocale) : résultat non comparable aux normes.',
  trop_sombre: 'Photo trop sombre.', trop_clair: 'Photo surexposée.', eclairage_lateral: 'Éclairage inégal entre les deux côtés du visage.', reflets_brillance: 'Reflets ou brillance sur la peau.',
  photo_floue: 'Photo floue.', reflet_sur_la_dent: 'Reflet sur la dent.', sans_reference_blanche: 'Sans référence blanche : couleurs moins comparables.',
  tete_en_mouvement: 'La tête a bougé.', saccades_peu_detectees: 'Peu de saccades détectées.'
};
export function flagText(code) {
  if (FLAGS[code]) return FLAGS[code];
  const m = code.match(/^(position_non_tenue|perte_equilibre|pas_de_rythme_net)_(.+)$/);
  if (m) return { position_non_tenue: 'Position non tenue assez longtemps', perte_equilibre: 'Perte d’équilibre', pas_de_rythme_net: 'Pas de rythme net (normal en l’absence de tremblement)' }[m[1]] + ` (${m[2]}).`;
  return code.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase()) + '.';
}

/** Carte d'un indicateur, avec comparaison au résultat précédent comparable (sans interprétation). */
export function metricCard(m, def, r, prev, ctx) {
  const v = metricValue(m, r.values), lvl = metricLevel(m, def), kind = metricKind(m, def);
  const pv = prev ? metricValue(m, prev.values) : null;
  const ref = v !== null && m.ref ? m.ref(v / (m.scale ?? 1), r, ctx) : null;
  const exploratory = lvl === 'D';
  return h(`div.metric${m.primary ? '.primary' : ''}${exploratory ? '.exploratory' : ''}`,
    h('div.label', h('span', m.label), levelBadge(lvl, true)),
    h('div.value', showValue(m, v), m.unit ? h('small', m.unit) : null),
    h('div.kind', KINDS[kind]),
    pv !== null && v !== null ? h('div.cmp', `Précédent (${dateFr(prev.startedAt)}) : ${showValue(m, pv)} ${m.unit ?? ''} · écart ${fmt(v - pv, m.digits ?? 0)}`) : null,
    exploratory ? h('div.cmp', 'Exploratoire : à ne pas interpréter.') : null,
    ref ? h('div.ref', ref) : null
  );
}

/** Petit graphique d'évolution (SVG) d'une série { t: ISO, v }. */
export function lineChart(points, { unit = '', digits = 0 } = {}) {
  const W = 600, H = 160, P = { l: 44, r: 12, t: 14, b: 26 };
  const pts = points.filter(p => Number.isFinite(p.v));
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'chart'); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Évolution${unit ? ` en ${unit}` : ''}`);
  const add = (tag, attrs, text) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (text !== undefined) e.textContent = text; svg.append(e); return e; };
  if (!pts.length) { add('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle' }, 'Pas encore de données'); return svg; }
  const ts = pts.map(p => new Date(p.t).getTime()), vs = pts.map(p => p.v);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.15; lo -= pad; hi += pad;
  const t0 = Math.min(...ts), t1 = Math.max(...ts);
  const x = t => (t1 === t0 ? (P.l + W - P.r) / 2 : P.l + ((t - t0) / (t1 - t0)) * (W - P.l - P.r));
  const y = v => H - P.b - ((v - lo) / (hi - lo)) * (H - P.t - P.b);
  add('line', { x1: P.l, x2: W - P.r, y1: H - P.b, y2: H - P.b, class: 'axis' });
  for (const v of [lo + pad, hi - pad]) add('text', { x: P.l - 6, y: y(v) + 4, 'text-anchor': 'end' }, fmt(v, digits));
  add('text', { x: P.l, y: H - 6 }, dateFr(pts[0].t));
  if (pts.length > 1) add('text', { x: W - P.r, y: H - 6, 'text-anchor': 'end' }, dateFr(pts[pts.length - 1].t));
  if (pts.length > 1) add('polyline', { points: pts.map((p, i) => `${x(ts[i])},${y(p.v)}`).join(' '), class: 'line' });
  pts.forEach((p, i) => add('circle', { cx: x(ts[i]), cy: y(p.v), r: 4, class: 'dot' }));
  return svg;
}

export const levelLegend = () => h('div.card-list', Object.entries(LEVELS).map(([k, l]) => h('div.tile', h('div.meta', levelBadge(k)), h('p', l.text))));
