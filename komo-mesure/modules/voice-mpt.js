// Respiration et voix · Durée maximale de phonation (protocole 1.0.0)
// Protocole de Maslan et al. (2011) : assis bien droit, après une inspiration maximale, tenir le son « a »
// le plus longtemps possible, à volume de conversation ; 3 essais séparés d'une minute de repos.
// Le chronomètre est remplacé par le microphone : début et fin du son sont détectés par le niveau sonore
// (au-dessus du bruit de la pièce) et par la périodicité propre à la voix. Résultat : moyenne des 3 essais,
// comme les valeurs publiées.

import { mean, round } from '../engine/stats.js';
import { openMic } from '../engine/audio.js';
import { liveStep, prepare, countdown } from '../engine/ui.js';

export const PROTOCOL = {
  trials: 3,
  restS: 60,
  // Détection du son (paramètres KŌMØ, à régler sur de vrais appareils).
  aboveFloorDb: 12,
  minDb: -60,
  minPeriodicity: 0.5,
  ignoreMs: 350, // le bip de départ ne doit pas être pris pour la voix
  maxGapMs: 300, // une brève cassure de la voix ne met pas fin à l'essai
  startWithinS: 10,
  maxS: 90,
  minTrialS: 1,
};

// Bruit de la pièce : niveau du 20e centile des trames d'avant le départ (insensible aux bips et à la voix de synthèse).
export function noiseFloor(frames) {
  const dbs = frames.map((f) => f.db).filter(Number.isFinite).sort((a, b) => a - b);
  return dbs.length ? dbs[Math.floor(dbs.length * 0.2)] : -90;
}

// frames : [{ t (ms), db, ac }] ; goT : instant du départ ; floorDb : bruit de la pièce.
// Renvoie le début et la fin du son tenu, sa durée, et s'il est terminé.
export function phonation(frames, { goT, floorDb }, p = PROTOCOL) {
  const threshold = Math.max(p.minDb, floorDb + p.aboveFloorDb);
  let start = null;
  let last = null;
  let ended = false;
  for (const f of frames) {
    if (f.t < goT + p.ignoreMs) continue;
    const voiced = f.db >= threshold && f.ac >= p.minPeriodicity;
    if (voiced) {
      if (start === null) start = f.t;
      last = f.t;
    } else if (start !== null && f.t - last > p.maxGapMs) {
      ended = true;
      break;
    }
  }
  return { start, end: last, durationS: start === null ? 0 : round((last - start) / 1000, 2), ended, threshold };
}

// trials : [{ durationS, floorDb }]
export function analyzeMpt(trials, p = PROTOCOL) {
  const ok = trials.filter((t) => t.durationS >= p.minTrialS);
  const ds = ok.map((t) => t.durationS);
  const flags = [];
  if (ok.length < p.trials) {
    flags.push(ok.length > 1
      ? `Seulement ${ok.length} essais valides sur ${p.trials} : le résultat publié est une moyenne de 3 essais.`
      : `Seulement ${ok.length} essai valide sur ${p.trials} : le résultat publié est une moyenne de 3 essais.`);
  }
  if (trials.some((t) => t.floorDb > -35)) flags.push('Pièce trop bruyante pour détecter correctement la fin du son.');
  return {
    result: {
      primary: {
        key: 'mpt', label: 'Durée maximale de phonation', value: round(mean(ds), 1), unit: 's', digits: 1,
        explain: 'Combien de temps vous tenez le son « a » sur une seule inspiration, en moyenne sur 3 essais. Chez des adultes de 65 à 90 ans en bonne santé, la moyenne publiée est d’environ 23 s pour les hommes et 21 s pour les femmes, avec de grandes différences d’une personne à l’autre. Comparez-vous surtout à vous-même.',
      },
      secondary: [
        { key: 'mpt_best', label: 'Meilleur essai', value: ds.length ? round(Math.max(...ds), 1) : NaN, unit: 's', digits: 1, direction: 'higher-better', explain: 'Le plus long des 3 essais.' },
        { key: 'mpt_spread', label: 'Écart entre essais', value: ds.length ? round(Math.max(...ds) - Math.min(...ds), 1) : NaN, unit: 's', digits: 1, direction: 'lower-better', explain: 'Différence entre le plus long et le plus court. Un grand écart rend la moyenne moins fiable : un essai a peut-être été manqué.' },
        { key: 'trials', label: 'Essais valides', value: ok.length, unit: `/ ${p.trials}`, digits: 0, direction: 'higher-better', explain: `Un essai compte si le son a été tenu au moins ${p.minTrialS} seconde.` },
      ],
      direction: 'higher-better',
    },
    quality: { valid: flags.length === 0, flags },
  };
}

const VOICE = (h) => {
  const orb = h('div', { class: 'voice-orb' }, h('span', { class: 'voice-core' }));
  return orb;
};

async function oneTrial(ctx, mic, n, p) {
  const { h, stage } = ctx;
  await prepare(ctx, {
    seconds: 5,
    art: 'voice',
    title: n === 1 ? 'Asseyez-vous bien droit' : `Essai ${n} sur ${p.trials}`,
    text: 'Au signal : inspirez à fond, puis tenez « aaa » le plus longtemps possible, à volume normal.',
    say: n === 1 ? 'Au signal, inspirez à fond, puis tenez le son a le plus longtemps possible.' : `Essai ${n}.`,
  });
  const frames = [];
  const sampler = setInterval(() => frames.push(mic.frame()), 25);
  try {
    // Une seconde de bruit de la pièce avant le décompte.
    await ctx.wait(1000);
    const goT = await countdown(ctx, { go: 'Aaa…' });
    const floorDb = noiseFloor(frames.filter((f) => f.t < goT));
    const big = h('span', { class: 'status-big' }, '0,0');
    const hint = h('p', { class: 'status-hint' }, 'Allez-y : « aaaaa »');
    const orb = VOICE(h);
    stage.replaceChildren(h('div', { class: 'live-status' }, h('p', { class: 'status-title' }, `Essai ${n} / ${p.trials}`), orb, h('div', { class: 'status-value' }, big, h('span', { class: 'status-unit' }, 's')), hint));
    let ph = null;
    for (;;) {
      await ctx.wait(80);
      const now = performance.now();
      ph = phonation(frames, { goT, floorDb }, p);
      const lastF = frames[frames.length - 1];
      const lvl = lastF ? Math.max(0, Math.min(1, (lastF.db - floorDb) / 40)) : 0;
      orb.style.setProperty('--lvl', lvl.toFixed(3));
      orb.classList.toggle('on', ph.start !== null && !ph.ended && lastF && lastF.db >= ph.threshold);
      if (ph.start !== null) {
        big.textContent = (((ph.ended ? ph.end : now) - ph.start) / 1000).toFixed(1).replace('.', ',');
        hint.textContent = 'Tenez… encore… jusqu’au bout du souffle';
      }
      if (ph.ended) break;
      if (ph.start === null && now - goT > p.startWithinS * 1000) break;
      if (now - goT > p.maxS * 1000) break;
    }
    ctx.beep(880, 150);
    ctx.vibrate(80);
    const from = goT - 1500;
    const to = (ph.end ?? performance.now()) + 1000;
    const trace = frames.filter((f) => f.t >= from && f.t <= to).map((f) => [round(f.t - goT), round(f.db, 1), round(f.ac, 2)]);
    return { durationS: ph.durationS, floorDb: round(floorDb, 1), heard: ph.start !== null, trace };
  } finally {
    clearInterval(sampler);
  }
}

async function run(ctx) {
  const p = PROTOCOL;
  await liveStep(ctx, {
    art: 'voice',
    title: 'Trois essais, une minute de repos entre chaque',
    text: 'Le téléphone posé devant vous, micro vers vous, à environ 30 cm. Pièce calme, porte fermée.',
    ok: 'Activer le micro',
  });
  let mic;
  try {
    mic = await openMic();
  } catch (err) {
    return { aborted: true, reason: `Microphone inaccessible : ${err.message}. Autorisez le micro dans les réglages du navigateur.` };
  }
  try {
    if (!mic.running) {
      await new Promise((resolve) => {
        const { h, stage } = ctx;
        stage.replaceChildren(h('div', { class: 'live-step' }, h('h2', { class: 'live-h' }, 'Touchez pour activer le micro'),
          h('div', { class: 'live-actions' }, h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { mic.resume().finally(resolve); } }, 'Activer'))));
      });
    }
    const trials = [];
    let retried = 0;
    while (trials.length < p.trials) {
      const n = trials.length + 1;
      const r = await oneTrial(ctx, mic, n, p);
      if (!r.heard && retried < 2) {
        retried += 1;
        await liveStep(ctx, { art: 'voice', title: 'Aucun son entendu', text: 'Rapprochez le téléphone et parlez à volume normal. On refait cet essai.', ok: 'Recommencer' });
        continue;
      }
      trials.push(r);
      if (trials.length < p.trials) {
        await liveStep(ctx, { art: 'voice', title: `${r.durationS.toFixed(1).replace('.', ',')} s`, text: `Essai ${n} enregistré. Reprenez votre souffle : une minute de repos.`, ok: 'Commencer le repos' });
        await prepare(ctx, { seconds: p.restS, art: 'quiet', title: 'Reposez-vous', text: 'Respirez normalement. L’essai suivant commence à la fin du cercle.' });
      }
    }
    ctx.say('Terminé.');
    return {
      method: 'microphone',
      raw: { trials: trials.map(({ durationS, floorDb, trace }) => ({ durationS, floorDb, trace })) },
      ...analyzeMpt(trials),
    };
  } finally {
    mic.stop();
  }
}

export default {
  id: 'respiratory.mpt',
  domain: 'respiratory',
  title: 'Durée de phonation',
  short: 'Tenir le son « a » le plus longtemps possible, trois fois.',
  protocolVersion: '1.0.0',
  duration: '4 min',
  sensors: ['Microphone'],
  measures: ['Durée moyenne', 'Meilleur essai', 'Régularité'],
  why: 'Tenir un son longtemps demande du souffle et une bonne fermeture des cordes vocales. C’est une mesure simple de la réserve respiratoire et vocale, qui se suit bien dans le temps.',
  evidence: {
    grade: 'B',
    why: 'La durée maximale de phonation est un examen de routine en phoniatrie, avec un protocole et des valeurs publiées chez l’adulte âgé, mesurées au chronomètre. La détection automatique du début et de la fin du son par le micro du téléphone n’a pas été validée.',
  },
  safety: [
    'Restez assis : tenir un son très longtemps peut faire tourner la tête.',
    'Arrêtez en cas de vertige, de toux ou de gêne dans la poitrine.',
  ],
  guide: [
    { art: 'voice', title: 'Inspirez à fond, puis « aaa »', text: 'Tenez le son le plus longtemps possible, à volume de conversation, sans forcer la voix.' },
    { art: 'chair', title: 'Assis, bien droit', text: 'Le téléphone posé devant vous à environ 30 cm, micro vers vous.' },
    { art: 'quiet', title: 'Dans une pièce calme', text: 'Le micro distingue votre voix du bruit de la pièce. Ni télévision, ni conversation autour.' },
  ],
  methods: null,
  limits: [
    'Le micro détecte la fin du son par son niveau et sa régularité : un son très faible ou très voilé en fin d’essai peut être coupé un peu tôt.',
    'Le résultat dépend beaucoup de l’effort et de la motivation : faites chaque essai jusqu’au bout du souffle.',
    'Les valeurs publiées ont été mesurées au chronomètre chez des adultes de 65 ans et plus, avec de grandes différences entre personnes : elles servent de repère, pas de norme.',
    'Cette mesure ne remplace ni une spirométrie ni un examen de la voix par un spécialiste.',
  ],
  references: [
    { label: 'Maslan J., Leng X., Rees C., Blalock D. & Butler S.G. (2011). Maximum phonation time in healthy older adults. Journal of Voice, 25(6), 709–713.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3128209' },
  ],
  run,
};
