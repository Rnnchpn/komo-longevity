// Photos guidées : dents et gencives (couleur relative, exploratoire), repas (suggestion de groupes d'aliments).
import { h } from '../ui/dom.js';
import { screen, aborted, waitButton } from '../ui/kit.js';
import { openCamera, grab } from '../core/sensors.js';
import { classifierModel } from '../core/models.js';
import { saveMedia } from '../core/store.js';
import { sampleColor, sharpness } from '../signal/image.js';

/** Prend une photo (caméra avant ou arrière) avec un cadre de visée ; renvoie l'image figée. */
async function capture(ctx, { facing, title, hint, frame = 'rect' }) {
  const stop = aborted(ctx.signal);
  const cam = await openCamera({ facing, width: 1920, height: 1440 });
  try {
    const shoot = waitButton('Prendre la photo');
    screen(ctx, h('h2', title), h(`div.camstage${facing === 'user' ? '.mirror' : ''}`, cam.video, h(`div.${frame}`)), h('p.hint', hint), h('div.actions', shoot.el));
    await Promise.race([shoot.clicked, stop]);
    return grab(cam.video, 1600);
  } finally { cam.stop(); }
}

/** Affiche l'image figée et attend un toucher ; renvoie les coordonnées en pixels de l'image, ou null (passer). */
function tapOn(ctx, g, title, hint, optional = false) {
  return new Promise((resolve, reject) => {
    aborted(ctx.signal).catch(reject);
    const view = h('canvas.tapimg');
    view.width = g.canvas.width; view.height = g.canvas.height;
    view.getContext('2d').drawImage(g.canvas, 0, 0);
    view.addEventListener('click', e => {
      const r = view.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * view.width, y = ((e.clientY - r.top) / r.height) * view.height;
      const c = view.getContext('2d');
      c.strokeStyle = '#2A3BD6'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, view.width / 60, 0, 7); c.stroke();
      setTimeout(() => resolve({ x, y }), 250);
    });
    screen(ctx, h('h2', title), h('p.hint', hint), view, optional ? h('div.actions', h('button.btn.ghost', { type: 'button', onclick: () => resolve(null) }, 'Passer')) : null);
  });
}

/**
 * Dents et gencives : photo du sourire, puis l'utilisateur touche une incisive, la gencive et (facultatif) une feuille blanche.
 * Les couleurs dépendent fortement de la lumière et de l'appareil : comparaison avec soi-même uniquement.
 */
export async function dental(def, ctx) {
  const g = await capture(ctx, {
    facing: 'user', frame: 'mouth', title: 'Grand sourire, dents serrées',
    hint: 'Face à une fenêtre, sans flash. Écartez les lèvres avec les doigts si besoin. Tenez si possible une feuille blanche près de la joue.'
  });
  const r = Math.round(g.canvas.width / 90);
  const tooth = await tapOn(ctx, g, 'Touchez le centre d’une incisive du haut', 'La dent la plus visible, au milieu, sans reflet.');
  const gum = await tapOn(ctx, g, 'Touchez la gencive au-dessus de cette dent', 'La partie rose entre la dent et la lèvre.', true);
  const paper = await tapOn(ctx, g, 'Touchez la feuille blanche', 'Elle sert de référence de couleur. Touchez « Passer » s’il n’y en a pas.', true);
  const T = sampleColor(g.image, tooth.x, tooth.y, r);
  const G = gum ? sampleColor(g.image, gum.x, gum.y, r) : null;
  const W = paper ? sampleColor(g.image, paper.x, paper.y, r * 2) : null;
  const flags = [];
  if (T.clipped > 0.1) flags.push('reflet_sur_la_dent');
  if (!W) flags.push('sans_reference_blanche');
  const sharp = sharpness(g.image);
  if (sharp < 20) flags.push('photo_floue');
  const values = { toothL: T.L, toothB: T.b };
  if (W) { values.toothBRel = T.b - W.b; values.toothLRel = T.L - W.L; }
  if (G) { values.gumA = G.a; if (W) values.gumARel = G.a - W.a; }
  const photoId = ctx.consent?.photos ? await saveMedia(await g.blob(), { testId: def.id }) : null;
  return { values, conditions: { reference: !!W, resolution: `${g.canvas.width}×${g.canvas.height}` }, flags, quality: flags.length > 1 ? 0.5 : 1, media: photoId ? [photoId] : [] };
}

/** Groupes d'aliments de l'indicateur MDD-W (FAO, 2021). */
export const FOOD_GROUPS = [
  ['grains', 'Céréales, racines et tubercules blancs, plantains'],
  ['pulses', 'Légumineuses (haricots, pois, lentilles)'],
  ['nuts', 'Fruits à coque et graines'],
  ['dairy', 'Produits laitiers'],
  ['meat', 'Viande, volaille, poisson'],
  ['eggs', 'Œufs'],
  ['leafy', 'Légumes à feuilles vert foncé'],
  ['vitA', 'Autres fruits et légumes riches en vitamine A (orange)'],
  ['otherveg', 'Autres légumes'],
  ['otherfruit', 'Autres fruits']
];

/** Correspondance indicative entre étiquettes ImageNet et groupes ; l'utilisateur confirme toujours. */
const LABEL_GROUPS = {
  pizza: ['grains', 'dairy'], cheeseburger: ['grains', 'meat', 'dairy'], hotdog: ['grains', 'meat'], 'french loaf': ['grains'],
  bagel: ['grains'], pretzel: ['grains'], dough: ['grains'], corn: ['grains'], ear: ['grains'], 'mashed potato': ['grains'],
  carbonara: ['grains', 'eggs', 'dairy'], burrito: ['grains', 'pulses', 'meat'], potpie: ['grains', 'meat'], 'meat loaf': ['meat'],
  'hot pot': ['meat', 'otherveg'], consomme: ['meat'], 'ice cream': ['dairy'], eggnog: ['dairy', 'eggs'], trifle: ['dairy'],
  broccoli: ['otherveg'], cauliflower: ['otherveg'], zucchini: ['otherveg'], cucumber: ['otherveg'], 'head cabbage': ['otherveg'],
  artichoke: ['otherveg'], cardoon: ['otherveg'], mushroom: ['otherveg'], 'bell pepper': ['otherveg'], 'spaghetti squash': ['otherveg'],
  'butternut squash': ['vitA'], 'acorn squash': ['vitA'], guacamole: ['otherveg'],
  banana: ['otherfruit'], orange: ['otherfruit'], lemon: ['otherfruit'], pineapple: ['otherfruit'], strawberry: ['otherfruit'],
  pomegranate: ['otherfruit'], fig: ['otherfruit'], 'granny smith': ['otherfruit'], 'custard apple': ['otherfruit'], jackfruit: ['otherfruit']
};

/** Photo d'un repas : suggestions de groupes par un classifieur sur l'appareil, confirmées par l'utilisateur. Aucune calorie. */
export async function meal(def, ctx) {
  const g = await capture(ctx, { facing: 'environment', title: 'Photographiez votre assiette', hint: 'Vue du dessus, toute l’assiette dans le cadre, bonne lumière.' });
  screen(ctx, h('h2', 'Analyse de la photo…'), h('p.hint', 'Calcul sur votre appareil ; la photo n’est pas envoyée.'));
  let labels = [];
  const classify = async cpu => (await classifierModel(cpu)).classify(g.canvas);
  try {
    let res;
    try { res = await classify(false); } catch { res = await classify(true); }
    labels = (res.classifications?.[0]?.categories ?? []).map(c => ({ name: c.categoryName, score: c.score }));
  } catch { labels = []; }
  const suggested = new Set(labels.filter(l => l.score > 0.08).flatMap(l => LABEL_GROUPS[l.name.toLowerCase()] ?? []));
  const chosen = await new Promise((resolve, reject) => {
    aborted(ctx.signal).catch(reject);
    const boxes = FOOD_GROUPS.map(([id, label]) => {
      const cb = h('input', { type: 'checkbox', value: id, checked: suggested.has(id) });
      return h('label.check', cb, h('span', label), suggested.has(id) ? h('em', ' suggéré') : null);
    });
    screen(ctx, h('h2', 'Que contient ce repas ?'),
      h('p.hint', labels.length ? `Le classifieur propose : ${labels.slice(0, 3).map(l => l.name).join(', ')}. Ces suggestions sont souvent fausses : cochez vous-même ce qui est dans l’assiette.` : 'Cochez les groupes présents dans l’assiette.'),
      h('div.checks', boxes),
      h('div.actions', h('button.btn.primary', { type: 'button', onclick: () => resolve(boxes.map(b => b.querySelector('input')).filter(i => i.checked).map(i => i.value)) }, 'Valider')));
  });
  const photoId = ctx.consent?.photos ? await saveMedia(await g.blob(), { testId: def.id }) : null;
  const agree = chosen.filter(c => suggested.has(c)).length;
  return {
    values: { groups: chosen.length },
    answers: { groups: chosen },
    conditions: { suggestions: labels.slice(0, 5).map(l => `${l.name} ${(l.score * 100).toFixed(0)} %`).join(' · '), suggestedGroups: [...suggested].join(','), agreement: suggested.size ? agree / suggested.size : null },
    flags: [], quality: 1, media: photoId ? [photoId] : []
  };
}
