// Catalogue : domaines, niveaux de preuve, types de données, parcours. Les tests sont déclarés dans src/tests/.

export const LEVELS = {
  A: { label: 'A', name: 'Validé pour cet usage', text: 'Mesure suffisamment validée pour l’usage envisagé.' },
  B: { label: 'B', name: 'Prometteur', text: 'Mesure prometteuse, validation complémentaire nécessaire. À comparer avec vous-même, sur le même appareil.' },
  C: { label: 'C', name: 'Indirect ou déclaratif', text: 'Mesure indirecte ou réponse à un questionnaire.' },
  D: { label: 'D', name: 'Exploratoire', text: 'Fiabilité insuffisante : résultat expérimental, à ne pas interpréter. Affiché pour la recherche et le suivi de photos.' },
  E: { label: 'E', name: 'Appareil externe', text: 'Impossible avec le téléphone seul : valeur saisie depuis un appareil ou un professionnel.' }
};

export const KINDS = {
  measured: 'Mesure du téléphone',
  estimated: 'Estimation',
  computed: 'Calcul',
  declared: 'Réponse déclarée',
  external: 'Appareil externe ou professionnel',
  exploratory: 'Exploratoire'
};

export const DOMAINS = [
  { id: 'motion', n: 1, name: 'Mouvement et biomécanique', short: 'Mouvement', color: '#2A3BD6', blurb: 'Force des jambes, marche, posture, mobilité des articulations.' },
  { id: 'cardio', n: 2, name: 'Cardiovasculaire', short: 'Cœur', color: '#B4233C', blurb: 'Pouls au repos par la caméra, récupération après un effort.' },
  { id: 'metabolic', n: 3, name: 'Métabolisme et mensurations', short: 'Métabolisme', color: '#B26A00', blurb: 'Taille, poids, tour de taille, habitudes et risque publié.' },
  { id: 'cognitive', n: 4, name: 'Cognition', short: 'Cognition', color: '#6B3FA0', blurb: 'Réaction, attention, mémoire, inhibition, vitesse, vigilance.' },
  { id: 'neuromotor', n: 5, name: 'Neuromoteur', short: 'Neuromoteur', color: '#0F7B6C', blurb: 'Tapotement, tremblement, dextérité, coordination des deux mains.' },
  { id: 'respiratory', n: 6, name: 'Respiration et voix', short: 'Respiration', color: '#1F6FB2', blurb: 'Fréquence respiratoire, phonation, débit de parole, voix.' },
  { id: 'sleep', n: 7, name: 'Sommeil et récupération', short: 'Sommeil', color: '#3A4A8C', blurb: 'Journal de sommeil, somnolence, fatigue, régularité.' },
  { id: 'skin', n: 8, name: 'Peau', short: 'Peau', color: '#C0573E', blurb: 'Photo standardisée du visage, suivie dans le temps.' },
  { id: 'vision', n: 9, name: 'Vision', short: 'Vision', color: '#14707E', blurb: 'Acuité de près et de loin, contraste, couleurs, lecture.' },
  { id: 'hearing', n: 10, name: 'Audition et ORL', short: 'Audition', color: '#7A5C00', blurb: 'Seuils tonals, chiffres dans le bruit, acouphènes.' },
  { id: 'dental', n: 11, name: 'Bouche et dents', short: 'Dents', color: '#5E6B73', blurb: 'Photos guidées des dents et des gencives, hygiène.' },
  { id: 'balance', n: 12, name: 'Équilibre', short: 'Équilibre', color: '#2E7D32', blurb: 'Quatre positions debout, appui sur un pied, vertiges.' },
  { id: 'nutrition', n: 13, name: 'Nutrition et mode de vie', short: 'Nutrition', color: '#8C5A2B', blurb: 'Diversité, protéines, hydratation, alcool, activité, repas.' },
  { id: 'wellbeing', n: 14, name: 'Bien-être', short: 'Bien-être', color: '#A23B72', blurb: 'Bien-être, stress perçu, résilience, satisfaction de vie.' },
  { id: 'sensory', n: 15, name: 'Fonctions sensorielles', short: 'Sens', color: '#4F5B66', blurb: 'Discrimination fine des sons et des orientations ; synthèse vision et audition.' }
];

export const domainById = id => DOMAINS.find(d => d.id === id);

/** Fiche scientifique : 16 rubriques. Les rubriques non renseignées sont marquées « à établir ». */
export const FICHE_FIELDS = [
  ['definition', 'Définition opérationnelle'], ['sensor', 'Capteur utilisé'], ['feasibility', 'Faisabilité avec le téléphone seul'],
  ['protocol', 'Protocole'], ['duration', 'Durée'], ['raw', 'Variables brutes'], ['algorithm', 'Algorithme'], ['unit', 'Unité'],
  ['comparator', 'Comparateur de référence'], ['validity', 'Validité (capteur, algorithme, résultat)'], ['reproducibility', 'Reproductibilité'],
  ['confounders', 'Facteurs confondants'], ['limits', 'Limites'], ['ios', 'Compatibilité iOS et iPadOS'], ['evidence', 'Niveau de preuve'], ['refs', 'Références']
];

const TBD = 'À établir : aucune donnée de validation propre à KŌMØ à ce jour.';

/** Normalise une fiche : chaque rubrique existe. */
export function fiche(f = {}, def = {}) {
  const out = {};
  for (const [k] of FICHE_FIELDS) out[k] = f[k] ?? (k === 'duration' && def.minutes ? `Environ ${def.minutes} min` : k === 'evidence' && def.level ? `${def.level} — ${LEVELS[def.level].name} (classement provisoire)` : TBD);
  if (!f.reproducibility) out.reproducibility = 'Non mesurée pour le protocole KŌMØ. Tant que l’erreur de mesure n’est pas connue, un écart entre deux séances n’est pas interprété comme un changement réel.';
  return out;
}

/** Registre des tests (rempli par src/tests/index.js). */
export const TESTS = new Map();
export function register(list) {
  for (const t of list) {
    if (TESTS.has(t.id)) throw new Error(`Test en double : ${t.id}`);
    t.fiche = fiche(t.fiche, t);
    t.protocolVersion ??= '1.0.0';
    t.alsoIn ??= [];
    TESTS.set(t.id, t);
  }
}
export const testById = id => TESTS.get(id);
export const testsForDomain = id => [...TESTS.values()].filter(t => t.domain === id);
export const linkedTests = id => [...TESTS.values()].filter(t => t.alsoIn.includes(id));

/** Parcours : durées indicatives, objectifs à vérifier sur de vrais utilisateurs. */
export const PLANS = {
  quick: {
    id: 'quick', name: 'Quick Check', target: '≈ 5 min',
    text: 'Force des jambes, équilibre, pouls, réaction, humeur.',
    tests: ['m.sts5', 'b.single', 'c.hr', 'co.srt', 'w.mood']
  },
  standard: {
    id: 'standard', name: 'Bilan KŌMØ', target: '≈ 15 min',
    text: 'Le Quick Check, plus la marche, l’équilibre en quatre positions, la mémoire, la respiration, le sommeil et le bien-être.',
    tests: ['co.words', 'm.sts5', 'm.gait4', 'b.stances', 'b.single', 'c.hr', 'r.rate', 'n.tap', 'co.srt', 'co.crt', 's.kss', 's.diary', 'w.who5', 'w.mood', 'co.words.delayed']
  },
  extended: {
    id: 'extended', name: 'Bilan étendu', target: '≈ 30 min',
    text: 'Le Bilan KŌMØ, plus le Timed Up and Go, la marche d’une minute, le tremblement, la voix, l’attention, la vision de près et l’audition.',
    tests: ['co.words', 'm.sts5', 'm.sts30', 'm.tug', 'm.gait4', 'm.walk', 'b.stances', 'b.single', 'c.hr', 'r.rate', 'n.tap', 'n.tremor', 'n.prono', 'r.mpt', 'r.reading', 'co.srt', 'co.crt', 'co.stroop', 'co.trails', 'v.near', 'h.audio', 's.kss', 's.diary', 'w.who5', 'w.mood', 'co.words.delayed']
  }
};

export const planMinutes = plan => Math.round(plan.tests.reduce((s, id) => s + (TESTS.get(id)?.minutes ?? 1), 0) + plan.tests.length * 0.3);
