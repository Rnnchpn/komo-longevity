// KŌMØ — les trois programmes : Longévité, Golf, Combat (29/12/2026).
// Source unique : le site, l'outil de séance et le dossier lisent ce fichier. Ajouter un test se fait ici, jamais dans un écran.
// Les fiches viennent du catalogue de KŌMØ ØNE (src/config/modules.ts), du plan golf du 22/12/2026 et du protocole PULSE V4.
// `relu: false` : aucune fiche n'est validée tant que le Dr Chapon ne l'a pas relue.

export const VERSION = 'KOMO_PROGRAMMES_V1';

/** Les lieux possibles. « confirme: false » : le lieu n'est jamais affiché au public. */
export const LIEUX = [
  { id: 'cannes', nom: 'Maison Epigenetic, Cannes', confirme: true },
  { id: 'club', nom: 'Club partenaire', confirme: false },
  { id: 'golf', nom: 'Golf, sur place', confirme: false }
];

/** Les appareils VALD et ce qu'ils mesurent. */
export const APPAREILS = {
  forcedecks: { nom: 'ForceDecks', quoi: 'plateformes de force' },
  dynamo: { nom: 'DynaMo', quoi: 'dynamomètre' },
  humantrak: { nom: 'HumanTrak', quoi: 'caméra 3D' },
  forceframe: { nom: 'ForceFrame', quoi: 'cadre de force' },
  smartspeed: { nom: 'SmartSpeed', quoi: 'portes chronométrées' },
  chrono: { nom: 'Chronomètre', quoi: 'chronomètre et couloir' },
  terrain: { nom: 'Matériel de terrain', quoi: 'barre, ballon, cible' }
};

const c = (cle, nom, unite, min, max, dec, plus = {}) => ({ cle, nom, unite, min, max, dec, sens: 'haut', essais: 3, garder: 'max', ...plus });
/** Une mesure par côté. `ecart` : seuil d'écart gauche-droite, en points de % sauf mention. */
const gd = (cle, unite, min, max, dec, plus = {}) => [c(`${cle}_g`, 'Gauche', unite, min, max, dec, { cote: 'g', paire: cle, ...plus }), c(`${cle}_d`, 'Droite', unite, min, max, dec, { cote: 'd', paire: cle, ...plus })];

// Repères publiés. Hors de ces repères, une valeur se compare seulement à la personne elle-même.
export const SOURCES = {
  araujo: { texte: 'Araújo et coll., Br J Sports Med, 2022', url: 'https://bjsm.bmj.com/content/56/17/975' },
  studenski: { texte: 'Studenski et coll., JAMA, 2011', url: 'https://pubmed.ncbi.nlm.nih.gov/21205966/' },
  ewgsop: { texte: 'Consensus européen EWGSOP2, Age and Ageing, 2019', url: 'https://pubmed.ncbi.nlm.nih.gov/30312372/' },
  guralnik: { texte: 'Guralnik et coll., J Gerontol, 1994', url: 'https://pubmed.ncbi.nlm.nih.gov/8126356/' },
  brennan: { texte: 'Brennan et coll., Sports Medicine, 2024', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11239735/' },
  loturco: { texte: 'Loturco et coll., J Strength Cond Res, 2016', url: 'https://pubmed.ncbi.nlm.nih.gov/26110348/' }
};

/**
 * Les tests. `geste` : mouvement du personnage 3D (corps.js). `domaine` : un seul par mesure.
 * `effort` : demande un effort physique (bloqué par la tension). `saut` : demande d'abord l'appui sur un pied. `cou` : bloqué après un choc à la tête.
 * `marge` : au-dessous, l'écart avec le bilan précédent se lit « Stable ». `provisoire: true` : marge à mesurer nous-mêmes.
 */
export const TESTS = {
  appui: { nom: 'Appui sur un pied', court: 'Appui', geste: 'unipodal', banc: 'appui', appareils: ['forcedecks', 'humantrak', 'chrono'], domaine: 'equilibre', minutes: 3, effort: true,
    champs: gd('appui', 's', 0, 30, 1, { essais: 2, outil: 'tenue', echelle: [0, 30] }), repere: { seuil: 10, sens: 'haut', source: 'araujo', texte: 'tenir 10 secondes' }, marge: { seuil: 10 },
    consigne: 'Mains sur les hanches, regard devant. Levez un pied, tenez jusqu’à 30 secondes.', protocole: 'Un à deux essais par côté, arrêt dès que le pied se pose ou que l’appui bouge. Rester à portée de main.' },
  tandem: { nom: 'Pieds alignés', court: 'Tandem', geste: 'aligne', banc: 'appui', appareils: ['humantrak', 'chrono'], domaine: 'equilibre', minutes: 2, effort: true,
    champs: [c('tandem', 'Durée', 's', 0, 10, 1, { essais: 1, outil: 'tenue', echelle: [0, 10] })], repere: { seuil: 10, sens: 'haut', source: 'guralnik', texte: 'tenir 10 secondes' }, marge: { seuil: 10 },
    consigne: 'Un pied juste devant l’autre, comme sur un fil. Tenez dix secondes.', protocole: 'Talon contre orteils, bras libres. Praticien à côté.' },
  cheville: { nom: 'Souplesse des chevilles', court: 'Cheville', geste: 'fente', banc: 'cheville', appareils: ['humantrak'], domaine: 'mobilite', minutes: 3, effort: true,
    champs: gd('cheville', '°', 5, 70, 0, { echelle: [10, 60] }), ecart: { points: 5, unite: '°' }, marge: { abs: 5 },
    consigne: 'Avancez le genou au-dessus du pied, le talon reste au sol.', protocole: 'Trois répétitions par jambe, la meilleure retenue.' },
  squat: { nom: 'Accroupi, bras levés', court: 'Accroupi', geste: 'accroupi', banc: null, appareils: ['humantrak'], domaine: 'mobilite', minutes: 2, effort: true,
    champs: [{ cle: 'squat', nom: 'Ce que l’on observe', choix: ['Stable', 'Compensation légère', 'Compensation nette'] }],
    consigne: 'Cinq accroupis lents, bras levés, talons au sol.', protocole: 'Noter le plus net des trois niveaux observés, de face puis de profil.' },
  hanche_rot: { nom: 'Rotation des hanches', court: 'Rotation hanche', geste: 'hanche_rotation', banc: 'hanche_rot', appareils: ['humantrak'], domaine: 'rotation', minutes: 4, effort: false,
    champs: gd('hanche_rot', '°', 0, 80, 0, { echelle: [10, 60] }), ecart: { points: 10, unite: '°' }, marge: { abs: 10, provisoire: true },
    consigne: 'Assis, genou à 90°. Écartez le pied vers l’extérieur sans décoller le bassin.', protocole: 'Trois répétitions par côté, bassin fixe, tronc droit.' },
  buste: { nom: 'Rotation du buste', court: 'Rotation buste', geste: 'buste', banc: 'buste', appareils: ['humantrak'], domaine: 'rotation', minutes: 3, effort: false,
    champs: gd('buste', '°', 0, 100, 0, { echelle: [20, 80] }), ecart: { points: 10, unite: '°' }, marge: { abs: 10, provisoire: true },
    consigne: 'Assis, bras croisés. Tournez le buste le plus loin possible, le bassin ne bouge pas.', protocole: 'Ballon entre les genoux pour fixer le bassin. Trois rotations par côté.' },
  epaule_mob: { nom: 'Élévation du bras', court: 'Épaule', geste: 'bras_leve', banc: 'epaule_mob', appareils: ['humantrak'], domaine: 'mobilite', minutes: 2, effort: false,
    champs: gd('epaule_mob', '°', 0, 200, 0, { echelle: [100, 190] }), ecart: { points: 10, unite: '°' }, marge: { abs: 10, provisoire: true },
    consigne: 'Bras tendu, montez devant vous le plus haut possible, sans cambrer.', protocole: 'Trois répétitions par côté, pic tenu une seconde.' },
  dissociation: { nom: 'Écart bassin et épaules', court: 'Dissociation', geste: 'golf', banc: 'swing', appareils: ['humantrak'], domaine: 'rotation', minutes: 3, effort: false,
    champs: gd('dissociation', '°', 0, 90, 0, { echelle: [10, 70] }), ecart: { points: 10, unite: '°' }, marge: { abs: 10, provisoire: true },
    consigne: 'En position d’adresse, tournez les épaules en gardant le bassin le plus fixe possible.', protocole: 'Bras croisés sur la poitrine. Trois rotations lentes par côté.' },
  prehension: { nom: 'Force de la main', court: 'Main', geste: 'main', banc: 'main', appareils: ['dynamo'], domaine: 'force', minutes: 3, effort: true,
    champs: gd('prehension', 'N', 20, 1000, 0, { echelle: { F: [100, 450], M: [150, 700] } }), ecart: { points: 10, unite: '%' }, marge: { abs: 50 }, repere: { sexe: { F: 157, M: 265 }, sens: 'haut', source: 'ewgsop', texte: '16 kg pour une femme, 27 kg pour un homme' },
    consigne: 'Serrez de plus en plus fort, puis à fond pendant trois secondes.', protocole: 'Assis, coude à 90°. Un essai à moitié de la force, puis trois à fond par côté, en alternant.' },
  jambe: { nom: 'Force de la cuisse', court: 'Cuisse', geste: 'jambe', banc: 'jambe', appareils: ['dynamo'], domaine: 'force', minutes: 4, effort: true,
    champs: gd('jambe', 'N', 20, 2000, 0, { echelle: [100, 900] }), ecart: { points: 10, unite: '%' }, marge: { pct: 20 },
    consigne: 'Assis, poussez la jambe vers l’avant contre l’appareil.', protocole: 'Appareil tenu par la sangle, jamais à la main. Trois essais de 3 à 5 secondes par côté.' },
  hanche_abd: { nom: 'Hanche, écarter', court: 'Écarter', geste: 'hanche_rotation', banc: 'hanche_force', appareils: ['forceframe', 'dynamo'], domaine: 'hanches', minutes: 3, effort: true,
    champs: gd('hanche_abd', 'N', 20, 1200, 0, { echelle: [80, 500] }), ecart: { points: 10, unite: '%' }, marge: { pct: 20 },
    consigne: 'Poussez les genoux vers l’extérieur pendant cinq secondes.', protocole: 'Même position et même appareil à chaque bilan. Trois essais, 30 secondes de repos.' },
  hanche_add: { nom: 'Hanche, serrer', court: 'Serrer', geste: 'serrer', banc: 'serrer', appareils: ['forceframe', 'dynamo'], domaine: 'hanches', minutes: 3, effort: true,
    champs: gd('hanche_add', 'N', 20, 1200, 0, { echelle: [80, 550] }), ecart: { points: 10, unite: '%' }, marge: { pct: 20 },
    consigne: 'Allongé, genoux pliés. Serrez les genoux pendant cinq secondes.', protocole: 'Hanches pliées à 45°. Un essai à moitié, puis trois à fond.' },
  epaule_force: { nom: 'Épaule, tourner vers l’extérieur', court: 'Épaule', geste: 'coude', banc: 'epaule_force', appareils: ['forceframe', 'dynamo'], domaine: 'haut', minutes: 3, effort: true,
    champs: gd('epaule_force', 'N', 5, 600, 0, { echelle: [40, 300] }), ecart: { points: 10, unite: '%' }, marge: { pct: 20 },
    consigne: 'Coude au corps, poussez la main vers l’extérieur pendant cinq secondes.', protocole: 'Allongé sur le dos, coude à 90°. Trois essais par côté.' },
  cou: { nom: 'Force du cou', court: 'Cou', geste: 'cou', banc: 'cou', appareils: ['forceframe', 'dynamo'], domaine: 'haut', minutes: 3, effort: true, cou: true,
    champs: [c('cou_avant', 'Vers l’avant', 'N', 5, 600, 0, { echelle: [40, 300] }), c('cou_arriere', 'Vers l’arrière', 'N', 5, 800, 0, { echelle: [40, 400] })], marge: { pct: 20, provisoire: true },
    consigne: 'Buste calé, poussez le front contre l’appareil. Montez lentement, jamais d’à-coup.', protocole: 'Montée progressive en trois secondes. Ne pas faire en cas de douleur du cou.' },
  cmj: { nom: 'Saut avec élan', court: 'Saut', geste: 'saut', banc: 'saut', appareils: ['forcedecks'], domaine: 'puissance', minutes: 5, effort: true, saut: true,
    champs: [c('cmj_hauteur', 'Hauteur', 'cm', 3, 100, 1, { echelle: { F: [5, 45], M: [10, 60] } }), c('cmj_puissance', 'Puissance par kilo', 'W/kg', 5, 120, 1, { echelle: [15, 75], facultatif: true }), c('cmj_impulsion', 'Impulsion nette', 'N·s', 20, 600, 0, { echelle: [60, 320], facultatif: true })], marge: { pct: 10 },
    consigne: 'Mains sur les hanches. Descendez et sautez le plus haut possible.', protocole: 'Pesée d’abord. Immobile une seconde avant chaque saut. Trois sauts, 30 secondes de repos.' },
  saut_tenu: { nom: 'Saut sans élan', court: 'Saut sans élan', geste: 'saut_tenu', banc: null, appareils: ['forcedecks'], domaine: 'puissance', minutes: 3, effort: true, saut: true,
    champs: [c('sj_hauteur', 'Hauteur', 'cm', 3, 100, 1, { echelle: { F: [5, 40], M: [10, 55] } })], marge: { pct: 10 },
    consigne: 'Tenez la position basse trois secondes, puis sautez sans redescendre.', protocole: 'Trois sauts. Refaire si l’appareil signale un élan.' },
  rebonds: { nom: 'Dix rebonds enchaînés', court: 'Rebonds', geste: 'rebonds', banc: 'rebonds', appareils: ['forcedecks'], domaine: 'puissance', minutes: 3, effort: true, saut: true,
    champs: [c('rebonds', 'Indice de force réactive', 'm/s', 0.1, 6, 2, { essais: 1, echelle: [0.5, 4] })], marge: { pct: 15, provisoire: true },
    consigne: 'Dix rebonds de suite, hauts et brefs, jambes presque tendues.', protocole: 'Un essai pour apprendre, puis un essai noté. Moyenne des cinq meilleurs rebonds, contact sous 250 ms.' },
  traction: { nom: 'Traction à mi-cuisse', court: 'Traction', geste: 'traction', banc: 'traction', appareils: ['forcedecks'], domaine: 'force', minutes: 6, effort: true,
    champs: [c('traction', 'Force maximale', 'N', 300, 8000, 0, { echelle: { F: [800, 3500], M: [1200, 5000] } })], marge: { pct: 10 },
    consigne: 'Barre fixe à mi-cuisse. Tirez fort et vite pendant cinq secondes.', protocole: 'Sangles, genoux entre 125 et 145°. Deux essais montants, puis trois à fond, deux minutes de repos.' },
  chaise5: { nom: 'Cinq levers de chaise', court: '5 levers', geste: 'chaise', banc: 'chaise', appareils: ['forcedecks', 'humantrak', 'chrono'], domaine: 'quotidien', minutes: 2, effort: true,
    champs: [c('chaise5', 'Temps', 's', 2, 60, 1, { sens: 'bas', essais: 1, garder: 'min', outil: 'chrono', echelle: [5, 20] })], repere: { seuil: 15, sens: 'bas', source: 'ewgsop', texte: '15 secondes ou moins' }, marge: { abs: 1.5, provisoire: true },
    consigne: 'Bras croisés. Levez-vous et asseyez-vous cinq fois, le plus vite possible en sécurité.', protocole: 'Chaise de 43 cm calée contre le mur. Arrêt au cinquième lever, debout.' },
  marche: { nom: 'Marche sur quatre mètres', court: 'Marche', geste: 'marche', banc: 'marche', appareils: ['chrono', 'humantrak'], domaine: 'quotidien', minutes: 3, effort: true,
    champs: [c('marche', 'Vitesse', 'm/s', 0.1, 3, 2, { essais: 2, echelle: [0.4, 1.6] })], repere: { seuil: 0.8, sens: 'haut', source: 'studenski', texte: '0,8 m/s' }, marge: { abs: 0.1 },
    consigne: 'Marchez à votre allure de tous les jours, jusqu’au bout du couloir.', protocole: 'Départ arrêté. Deux passages, le plus rapide retenu.' },
  swing: { nom: 'Vitesse de club', court: 'Club', geste: 'golf', banc: 'swing', appareils: ['terrain'], domaine: 'jeu', minutes: 6, effort: true,
    champs: [c('swing', 'Tête de club', 'km/h', 40, 260, 0, { echelle: [80, 220] })], marge: { abs: 5, provisoire: true },
    consigne: 'Même club, même balle, trois swings habituels.', protocole: 'Radar ou simulateur du club, driver du joueur, après dix balles d’échauffement.' },
  pompe: { nom: 'Pompe explosive', court: 'Pompe', geste: 'pompe', banc: 'pompe', appareils: ['forcedecks'], domaine: 'sport', minutes: 3, effort: true,
    champs: [c('pompe', 'Force maximale', 'N', 100, 4000, 0, { echelle: [300, 2000] })], marge: { pct: 10, provisoire: true },
    consigne: 'Mains sur les plateformes. Descendez et poussez le plus vite possible.', protocole: 'Corps gainé. Trois répétitions, 30 secondes de repos.' },
  lancer: { nom: 'Lancer en rotation', court: 'Lancer', geste: 'lancer', banc: null, appareils: ['terrain'], domaine: 'sport', minutes: 4, effort: true,
    champs: gd('lancer', 'm', 0.5, 30, 1, { echelle: [2, 18] }), ecart: { points: 10, unite: '%' }, marge: { pct: 10, provisoire: true },
    consigne: 'De profil, lancez le ballon le plus loin possible en tournant les hanches.', protocole: 'Ballon de 3 kg, toujours le même. Trois essais par côté.' },
  reaction: { nom: 'Réaction à la lumière', court: 'Réaction', geste: 'course', banc: null, appareils: ['smartspeed'], domaine: 'sport', minutes: 3, effort: true,
    champs: [c('reaction', 'Temps moyen', 'ms', 100, 2000, 0, { sens: 'bas', garder: 'moyenne', echelle: [200, 800] })], marge: { pct: 10, provisoire: true },
    consigne: 'Partez dès que la porte s’allume.', protocole: 'Un essai pour apprendre, puis trois notés, délai aléatoire.' },
  pieds: { nom: 'Coups de pied en 10 secondes', court: 'Coups de pied', geste: 'coup_pied', banc: null, appareils: ['terrain'], domaine: 'sport', minutes: 2, effort: true,
    champs: [c('pieds', 'Coups nets', '', 1, 60, 0, { essais: 1, echelle: [5, 35] })], marge: { abs: 2, provisoire: true },
    consigne: 'Frappez la cible le plus de fois possible en dix secondes, jambes alternées.', protocole: 'Compter seulement les coups nets.' },
  tractions: { nom: 'Tractions', court: 'Tractions', geste: 'tractions', banc: null, appareils: ['terrain'], domaine: 'sport', minutes: 3, effort: true,
    champs: [c('tractions', 'Répétitions', '', 0, 80, 0, { essais: 1, echelle: [0, 40] })], marge: { abs: 2, provisoire: true },
    consigne: 'Menton au-dessus de la barre, sans élan.', protocole: 'Bras tendus entre deux répétitions.' },
  suspension: { nom: 'Suspension à la barre', court: 'Suspension', geste: 'suspension', banc: null, appareils: ['terrain'], domaine: 'sport', minutes: 3, effort: true,
    champs: [c('suspension', 'Durée', 's', 0, 300, 0, { essais: 1, outil: 'tenue', echelle: [0, 120] })], marge: { pct: 15, provisoire: true },
    consigne: 'Suspendez-vous bras tendus et tenez le plus longtemps possible.', protocole: 'Pieds décollés. Arrêt quand une main lâche.' },
  kimono: { nom: 'Prise au kimono', court: 'Kimono', geste: 'kimono', banc: null, appareils: ['terrain'], domaine: 'sport', minutes: 3, effort: true,
    champs: [c('kimono', 'Durée', 's', 0, 200, 0, { essais: 1, outil: 'tenue', echelle: [0, 90] })], marge: { pct: 15, provisoire: true },
    consigne: 'Suspendu à la veste, coudes pliés, tenez le plus longtemps possible.', protocole: 'Arrêt quand la position change ou qu’une main lâche.' },
  sjft: { nom: 'Test spécifique du judo', court: 'SJFT', geste: 'combat', banc: null, appareils: ['terrain'], domaine: 'sport', minutes: 6, effort: true,
    champs: [c('sjft', 'Projections', '', 1, 60, 0, { essais: 1, echelle: [10, 40] })], marge: { abs: 2, provisoire: true },
    consigne: 'Trois séries de projections : 15, 30 et 30 secondes, dix secondes de repos.', protocole: 'Deux partenaires de même gabarit, à six mètres. Prendre le pouls à la fin, puis après une minute.' }
};

export const DOMAINES = {
  equilibre: 'Équilibre', mobilite: 'Mobilité', rotation: 'Rotation', force: 'Force', hanches: 'Force des hanches', haut: 'Haut du corps', puissance: 'Puissance des jambes', quotidien: 'Gestes du quotidien', sport: 'Tests de la discipline', jeu: 'Au practice'
};

/** Disciplines de combat → tests propres, dans l'ordre. */
export const DISCIPLINES = {
  boxe: { nom: 'Boxe', tests: ['pompe', 'lancer', 'reaction'] }, mma: { nom: 'MMA', tests: ['pompe', 'lancer', 'tractions', 'suspension'] }, kickboxing: { nom: 'Kickboxing', tests: ['pompe', 'lancer', 'pieds'] },
  muay: { nom: 'Muay-thaï', tests: ['pompe', 'lancer', 'pieds'] }, judo: { nom: 'Judo', tests: ['tractions', 'kimono', 'sjft'] }, lutte: { nom: 'Lutte', tests: ['tractions', 'suspension'] },
  jjb: { nom: 'Jiu-jitsu brésilien', tests: ['tractions', 'suspension', 'kimono'] }, taekwondo: { nom: 'Taekwondo', tests: ['lancer', 'pieds'] }, karate: { nom: 'Karaté', tests: ['pompe', 'lancer', 'pieds'] }
};

/** `postes` : l'ordre de la séance. L'appui sur un pied passe toujours avant les sauts. */
export const PROGRAMMES = {
  longevite: { id: 'longevite', nom: 'Longévité', geste: 'marche', qui: 'helene', rdv: 90, accroche: 'Force, équilibre, marche et souplesse.', suivi: 'À 6 puis 12 semaines',
    postes: [{ nom: 'Mobilité', tests: ['cheville', 'squat'] }, { nom: 'Équilibre', tests: ['appui', 'tandem'] }, { nom: 'Force', tests: ['prehension', 'jambe'] }, { nom: 'Quotidien', tests: ['chaise5', 'marche'] }], options: ['cmj', 'epaule_mob', 'hanche_add'] },
  golf: { id: 'golf', nom: 'Golf', geste: 'golf', qui: 'philippe', rdv: 60, accroche: 'Rotation, jambes, hanches et équilibre.', suivi: 'À 6 à 12 semaines',
    postes: [{ nom: 'Rotation', tests: ['buste', 'hanche_rot', 'dissociation'] }, { nom: 'Équilibre et marche', tests: ['appui', 'chaise5', 'marche'] }, { nom: 'Puissance', tests: ['cmj'] }, { nom: 'Force', tests: ['hanche_abd', 'hanche_add', 'epaule_force', 'prehension'] }], options: ['swing', 'traction', 'epaule_mob', 'saut_tenu'] },
  combat: { id: 'combat', nom: 'Combat', geste: 'combat', qui: 'rayan', rdv: 75, accroche: 'Explosivité, force, cou et prise.', suivi: 'Trois passages avant le combat',
    postes: [{ nom: 'Mobilité et équilibre', tests: ['cheville', 'hanche_rot', 'appui'] }, { nom: 'Puissance', tests: ['cmj', 'rebonds'] }, { nom: 'Force', tests: ['traction', 'hanche_add', 'epaule_force', 'cou', 'prehension'] }, { nom: 'Votre discipline', tests: [], discipline: true }], options: ['saut_tenu', 'buste', 'marche'] }
};

/** Les questions de sécurité. `bloque` : ce que la réponse « oui » arrête. */
export const SECURITE = [
  { cle: 'thorax', texte: 'Une douleur à la poitrine, un malaise ou un essoufflement anormal à l’effort, récemment ?', bloque: 'effort' },
  { cle: 'operation', texte: 'Une opération ou une blessure ces trois derniers mois ?', bloque: 'decision' },
  { cle: 'grossesse', texte: 'Une grossesse en cours ?', bloque: 'decision' },
  { cle: 'douleur', texte: 'Une douleur aujourd’hui à la hanche, au genou, à la cheville ou au dos ?', bloque: 'saut' },
  { cle: 'tete', texte: 'Un choc à la tête ces quatre dernières semaines ?', bloque: 'tete' }
];
export const TENSION = { systole: 180, diastole: 110 };

/** Les tests d'une séance, dans l'ordre, options et discipline comprises. */
export function testsDe(programme, { discipline, options = [] } = {}) {
  const p = PROGRAMMES[programme];
  const postes = p.postes.map((x) => ({ nom: x.nom, tests: x.discipline ? (DISCIPLINES[discipline]?.tests ?? []) : [...x.tests] })).filter((x) => x.tests.length);
  const plus = options.filter((o) => p.options.includes(o) && !postes.some((x) => x.tests.includes(o)));
  if (plus.length) postes.push({ nom: 'En option', tests: plus });
  return postes;
}
export const tousLesTests = (programme, choix) => testsDe(programme, choix).flatMap((x) => x.tests);
export const minutesDe = (ids) => ids.reduce((s, id) => s + TESTS[id].minutes, 0);
