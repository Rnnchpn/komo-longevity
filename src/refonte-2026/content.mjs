// KŌMØ Motion — contenus de la refonte (FR, EN, ES).
// Sources : protocole PULSE KOMO_MOTION 2.5.0 (14 étapes), offres validées (bilan 60 min,
// contrôle 45 min ; aucun tarif affiché sur le site), lieux : Clinique HIRO (Beausoleil, Monaco) et Maison Epigenetic (Palm Beach, Cannes).
// Règles éditoriales : pas de diagnostic, pas de promesse, pas de score composite ni d'« âge » du mouvement.

export const ORIGIN = 'https://komolongevity.com';
export const EMAIL = 'contact@komolongevity.com';
export const PULSE_URL = 'https://pulse.komolongevity.com/';
export const DENTAL_URL = { fr: '/fr/dental/', en: '/dental/', es: '/es/dental/' };
export const DURATIONS = { bilan: 60, controle: 45 };
export const MAPS_CANNES = 'https://www.google.com/maps/search/?api=1&query=Maison%20Epigenetic%2C%20Place%20Franklin%20Roosevelt%2C%2006400%20Cannes';

export const LANGS = ['fr', 'en', 'es'];
export const ROUTES = {
  fr: { home: '/fr/', book: '/fr/reserver/', monaco: '/fr/monaco/', cannes: '/fr/cannes/' },
  en: { home: '/en/', book: '/en/book/', monaco: '/en/monaco/', cannes: '/en/cannes/' },
  es: { home: '/es/', book: '/es/reservar/', monaco: '/es/monaco/', cannes: '/es/cannes/' }
};
export const LOCALE = { fr: 'fr_FR', en: 'en_GB', es: 'es_ES' };

const fr = {
  langName: 'Français',
  meta: {
    homeTitle: 'Bilan du mouvement à Monaco et Cannes : force, équilibre, marche | KŌMØ Motion',
    homeDesc: 'En 60 minutes, sachez où en sont votre force, votre équilibre et votre marche, mesurés sur plateformes de force et au dynamomètre. À Monaco et à Cannes.',
    bookTitle: 'Réserver un bilan KŌMØ Motion — Monaco ou Cannes',
    bookDesc: 'Demandez votre créneau pour un bilan KŌMØ Motion (60 min) ou un contrôle (45 min), à Monaco ou à Cannes.',
    monacoTitle: 'Bilan KŌMØ Motion à Monaco — Clinique HIRO, Beausoleil',
    monacoDesc: 'Votre bilan du mouvement KŌMØ Motion à la Clinique HIRO, aux portes de Monaco : 14 mesures en 60 minutes.',
    cannesTitle: 'Bilan KŌMØ Motion à Cannes — Maison Epigenetic, Palm Beach',
    cannesDesc: 'Votre bilan du mouvement KŌMØ Motion à la Maison Epigenetic, Palm Beach, Cannes : 14 mesures en 60 minutes.'
  },
  skip: 'Aller au contenu',
  nav: { bilan: 'Le bilan', science: 'La science', deroule: 'Déroulé', adresses: 'Adresses', prestations: 'Prestations', questions: 'Questions' },
  dental: {
    tag: 'Nouveau', eyebrow: 'KŌMØ Dental · Paris, 2027', menu: 'KŌMØ Dental, nouveau',
    title: 'Après le mouvement, la bouche.',
    lead: 'Salive, force et agilité de la langue, mastication : OralScan mesure en 45 minutes environ comment votre bouche fonctionne, puis la suit d’année en année. Il ne remplace pas votre dentiste.',
    cta: 'Découvrir KŌMØ Dental', wait: 'Rejoindre la liste d’attente', img: 'Gros plan de dents, image de synthèse'
  },
  eyebrows: { bilan: 'Le bilan', science: 'La science', method: 'Méthode', deroule: 'Déroulé', passport: 'Passeport', traj: 'Suivi', adresses: 'Adresses', prestations: 'Prestations', founder: 'Fondateur', faq: 'Questions' },
  example: 'Exemple',
  space: 'Mon espace',
  book: 'Réserver',
  menu: 'Menu',
  close: 'Fermer',
  hero: {
    title: 'Gardez votre élan.',
    lead: 'Marcher d’un bon pas, porter vos valises, rester sûr de vos appuis. En 60 minutes, vous savez où en sont votre force, votre équilibre et votre marche, et ce qu’il faut travailler.',
    cta: 'Réserver mon bilan',
    more: 'Comment ça se passe',
    eyebrow: 'Bilan du mouvement · Monaco · Cannes',
    fig: 'Fig. 01 — Stabilométrie',
    cond: 'Debout, yeux fermés, 30 s',
    live: 'En direct',
    ml: 'Médio-latéral', ap: 'Antéro-postérieur',
    ellipse: 'Ellipse de confiance à 95 %',
    read: { t: 'Temps', area: 'Surface 95 %', vel: 'Vitesse moyenne', load: 'Appui G / D' },
    caption: 'Le centre de pression d’une personne debout, les yeux fermés, sur deux plateformes de force.',
    illus: 'Tracé d’illustration, simulé dans votre navigateur.',
    canvasLabel: 'Animation : tracé du centre de pression d’une personne debout, qui oscille légèrement, avec son ellipse de confiance à 95 % et ses déplacements médio-latéral et antéro-postérieur.'
  },
  specs: [['14', 'mesures instrumentées'], ['4', 'capacités de votre quotidien : force, équilibre, puissance, marche'], ['60', 'minutes, résultats compris'], ['0 · 6 · 12', 'semaines : trois rendez-vous pour suivre votre évolution']],
  ribbon: [['Force', 'Équilibre', 'Puissance', 'Marche'], ['60 minutes', '14 mesures', 'Monaco', 'Cannes']],
  statement: 'Vous ne le sentez pas venir. Avec les années, la force, l’équilibre et la vitesse de marche baissent sans bruit, jusqu’au jour où l’escalier paraît plus long et le pas moins sûr. Mesurer tôt, c’est le voir avant de le sentir.',
  evo: {
    eyebrow: 'Prologue',
    title: 'Sept millions d’années pour apprendre à marcher.',
    fig: 'Fig. 00 — Locomotion, vue sagittale. Cinématique simulée.',
    unit: 'ans', speed: 'Vitesse', cadence: 'Cadence', cadenceUnit: 'pas/min', scroll: 'Faites défiler', skip: 'Passer l’introduction',
    stages: [
      { label: '−7 Ma', when: 'Il y a 6 à 7 millions d’années', title: 'Sur quatre appuis', text: 'La lignée humaine se sépare de celle des chimpanzés, qui avancent aujourd’hui encore sur les jambes et sur les mains.' },
      { label: '−3,2 Ma', when: 'Il y a 3,2 millions d’années', title: 'Debout', text: 'Lucy, Australopithecus afarensis : un bassin et des jambes de marcheuse, des bras encore longs. À Laetoli, des pas bipèdes sont restés imprimés dans la cendre.' },
      { label: '−1,9 Ma', when: 'Il y a 1,9 million d’années', title: 'Aller loin', text: 'Homo erectus : de longues jambes et des proportions proches des nôtres. Un corps fait pour marcher longtemps.' },
      { label: '−300 000', when: 'Il y a environ 300 000 ans', title: 'Homo sapiens', text: 'Notre espèce apparaît en Afrique. La marche prend la forme que nous lui connaissons.' },
      { label: '1882', when: '1882', title: 'Décomposer le geste', text: 'Étienne-Jules Marey habille un marcheur de noir, des repères blancs sur les membres, et superpose ses poses sur une seule plaque : la chronophotographie. Le mouvement devient une mesure.' },
      { label: '2026', when: 'Aujourd’hui', title: 'Mesurer le vôtre', text: 'Plateformes de force et dynamomètre : votre force, votre équilibre et votre marche, en chiffres, en 60 minutes.' },
      { label: '', when: 'Sept millions d’années de marche', title: 'Un héritage à entretenir', text: 'Se tenir debout et marcher loin sont nos plus anciennes capacités. Elles se mesurent, et se suivent dans le temps.' }
    ]
  },
  photo: { alt: 'Une femme marche sur une terrasse face à la Méditerranée.', caption: 'Mesurer aujourd’hui, pour continuer à avancer.', hud: 'Vitesse de marche', hudNote: 'Exemple' },
  measures: {
    title: 'mesures de ce qui vous porte au quotidien.',
    figs: ['Fig. 02 — Force isométrique maximale', 'Fig. 03 — Stabilométrie, 30 s', 'Fig. 04 — Courbe force-temps du saut', 'Fig. 05 — Vitesse de marche sur 4 m'],
    asym: 'Écart', asymRule: 'Repère : écart gauche-droite ≤ 10 %',
    area: 'Surface 95 %', vel: 'Vitesse', romberg: 'Quotient yeux fermés / ouverts',
    bodyWeight: 'Poids du corps',
    gaitLow: 'Performance basse ≤ 0,8 m/s · EWGSOP2', gaitRef: 'Repère 1,0 m/s · AWGS 2019', gaitScale: 'Vitesse de marche, en m/s',
    lead: 'Porter, vous relever, tenir debout, marcher : chaque capacité est mesurée sur deux plateformes de force VALD ForceDecks et un dynamomètre VALD DynaMo, les instruments des équipes sportives et des laboratoires de recherche.',
    foot: 'S’y ajoutent votre taille et votre poids, pour situer chaque résultat. Les valeurs affichées sont des exemples.',
    left: 'Gauche', right: 'Droite',
    panels: [
      { key: 'force', title: 'Porter, pousser, vous relever.',
        body: 'Vos valises, vos courses, un enfant dans les bras : tout commence par la force. Assis au dynamomètre, vous poussez et tirez de toutes vos forces, hanche, genou et coude, côté par côté ; puis la gauche est comparée à la droite.',
        meta: 'Dynamomètre VALD DynaMo. Cinq mouvements, à gauche et à droite.' },
      { key: 'balance', title: 'Rester sûr de vos pas.',
        body: 'Sur un ponton, un sentier ou un trottoir mouillé, l’équilibre se joue au millimètre. Debout sur les plateformes, yeux ouverts puis fermés, pendant 30 secondes ; puis sur un pied, jusqu’à 30 secondes de chaque côté.',
        meta: 'Plateformes de force VALD ForceDecks. Quatre mesures.' },
      { key: 'power', title: 'Monter l’escalier sans y penser.',
        body: 'Se relever vite, rattraper un faux pas : c’est la puissance des jambes. Vous vous levez d’une chaise, vous sautez le plus haut possible, et les plateformes enregistrent la force à chaque instant. Puis le nombre de levers de chaise en 30 secondes.',
        meta: 'Plateformes de force et chronomètre. Trois mesures.' },
      { key: 'gait', title: 'Marcher d’un bon pas.',
        body: 'Traverser au feu vert, suivre le rythme des autres. Votre vitesse de marche, chronométrée sur quatre mètres en deux passages, est l’un des repères les plus étudiés du vieillissement en bonne santé.',
        meta: 'Couloir balisé et chronomètre. Le meilleur des deux passages est retenu.' }
    ],
    force: [['Flexion de hanche', 212, 236], ['Abduction de hanche', 168, 174], ['Extension de genou', 301, 288], ['Flexion de genou', 154, 149], ['Flexion du coude', 142, 151]],
    forceUnit: 'N',
    eyesOpen: 'Yeux ouverts', eyesClosed: 'Yeux fermés', swayUnit: 'mm',
    curve: { force: 'Force', time: 'Temps', dip: 'Élan', push: 'Poussée', flight: 'Envol', land: 'Réception', height: 'Hauteur du saut', chairs: 'Levers en 30 s' },
    gaitUnit: 'm/s', gaitLabel: 'Vitesse de marche, meilleur passage', m: 'm'
  },
  timeline: {
    title: 'Votre heure, en quatre temps.',
    lead: 'Le même déroulé à chaque séance, pour que vos chiffres d’aujourd’hui se comparent à ceux de demain.',
    scale: ['0', '10', '50', '60 min'],
    steps: [
      { t: 'Accueil', d: '10 min', b: 'Vos objectifs, votre contexte et quelques questions de sécurité. Vous donnez votre consentement.' },
      { t: 'Mesures', d: '40 min', b: 'La force assise d’abord, puis les plateformes, la marche et le lever de chaise. Chaque test peut être interrompu.' },
      { t: 'Restitution', d: '10 min', b: 'Nous lisons vos résultats ensemble et fixons trois priorités.' },
      { t: 'Ensuite', d: '6 et 12 sem.', b: 'Votre passeport arrive par e-mail, avec un programme de six semaines. Puis deux contrôles, pour mesurer l’évolution.' }
    ]
  },
  passport: {
    title: 'Vous repartez avec vos chiffres.',
    body: 'Votre passeport KŌMØ Motion arrive par un lien personnel : vos résultats, vos priorités et votre programme, à garder et à partager avec qui vous voulez.',
    list: ['Chaque mesure avec son unité, à gauche et à droite.', 'Vos résultats situés par rapport à des repères publiés.', 'Trois priorités claires.', 'Un programme de six semaines.'],
    note: 'Le bilan décrit ce que vous réalisez le jour du test. Il ne pose pas de diagnostic.',
    card: {
      title: 'Passeport KŌMØ Motion', sub: 'Bilan initial, exemple', ref: 'Réf. KM-0417', asym: 'Écart',
      rows: [['Vitesse de marche', '', '1,24', 'm/s'], ['Levers de chaise en 30 s', '', '16', ''], ['Flexion de hanche, en N', 'G 212', '236', 'D'], ['Appui sur un pied, en s', 'G 30', '24', 'D'], ['Saut vertical', '', '27', 'cm']],
      prio: 'Vos priorités', prios: ['Force de la hanche gauche', 'Équilibre sur le pied droit', 'Endurance au lever de chaise'],
      fake: 'Données fictives', unitN: 'N', unitS: 's'
    }
  },
  trajectory: {
    title: 'Une mesure dit où vous en êtes. Trois disent où vous allez.',
    body: 'À 6 puis 12 semaines, nous refaisons exactement les mêmes tests, avec les mêmes appareils et dans les mêmes conditions. Un changement ne compte que s’il dépasse la marge d’erreur de la mesure. Ce qui progresse est conservé, ce qui stagne est ajusté.',
    points: ['Bilan', '6 semaines', '12 semaines'], metric: 'Levers de chaise en 30 s, exemple', band: 'Marge d’erreur de la mesure',
    within: 'Dans la marge : on ne conclut pas', beyond: 'Au-delà : changement réel', fig: 'Fig. 06 — Trajectoire'
  },
  science: {
    title: 'Pourquoi ces quatre capacités comptent.',
    lead: 'La recherche les relie, plus que toute autre mesure, à une vie longue et autonome. Voici quelques-uns des travaux sur lesquels repose votre bilan.',
    items: [
      { tag: 'Marche', fig: '−12 %', text: 'de risque de décès pour chaque 0,1 m/s de vitesse de marche en plus.', who: '34 485 personnes de 65 ans et plus, neuf cohortes.', ref: 1 },
      { tag: 'Équilibre', fig: '+84 %', text: 'de risque de décès, sur environ sept ans, chez les personnes qui ne tenaient pas 10 secondes sur un pied.', who: '1 702 personnes de 51 à 75 ans.', ref: 2 },
      { tag: 'Puissance', fig: '2,6 · 2,1', unit: 'W/kg', text: 'seuils de puissance au lever de chaise, chez l’homme et chez la femme, sous lesquels les limitations de mobilité étaient plus fréquentes.', who: 'Puissance estimée à partir du lever de chaise.', ref: 3 },
      { tag: 'Agir', fig: '−¼', text: 'de chutes, environ, avec des programmes d’exercice d’équilibre et de renforcement.', who: 'Revue Cochrane d’essais randomisés.', ref: 4 }
    ],
    note: 'Ces chiffres décrivent des associations observées dans de grandes populations. Ils ne prédisent pas un parcours individuel, et le bilan KŌMØ Motion ne pose pas de diagnostic.',
    refsTitle: 'Références',
    refs: [
      ['Studenski S. et al.', 'JAMA, 2011.', 'Vitesse de marche et survie chez l’adulte âgé.', 'https://pubmed.ncbi.nlm.nih.gov/21205966/'],
      ['Araújo C. G. et al.', 'Br J Sports Med, 2022.', 'Appui de 10 secondes sur un pied et survie.', 'https://bjsm.bmj.com/content/56/17/975'],
      ['Alcazar J. et al.', 'J Cachexia Sarcopenia Muscle, 2021.', 'Puissance relative au lever de chaise.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8350203/'],
      ['Sherrington C. et al.', 'Cochrane Database Syst Rev, 2019.', 'Exercice et prévention des chutes.', 'https://pubmed.ncbi.nlm.nih.gov/30703272/'],
      ['Cruz-Jentoft A. J. et al.', 'Age Ageing, 2019.', 'Consensus européen sur la sarcopénie (EWGSOP2).', 'https://doi.org/10.1093/ageing/afy169'],
      ['Chen L.-K. et al.', 'J Am Med Dir Assoc, 2020.', 'Consensus asiatique sur la sarcopénie (AWGS 2019).', 'https://doi.org/10.1016/j.jamda.2019.12.022']
    ]
  },
  method: {
    title: 'Des chiffres sur lesquels compter.',
    lead: 'Six règles, appliquées à chaque bilan, pour qu’un changement soit réel, et pas une impression.',
    items: [
      ['Standardisé', 'Même protocole, mêmes consignes, même ordre à chaque séance : chaque bilan est comparable au suivant.'],
      ['Instrumenté', 'Plateformes de force et dynamomètre : des newtons, des millimètres et des secondes, pas une estimation à l’œil.'],
      ['Bilatéral', 'Chaque côté est mesuré, puis comparé à l’autre. Un écart de plus de 10 % est signalé.'],
      ['Situé', 'Vos résultats sont placés face aux repères publiés quand ils existent ; sinon, suivis d’une séance à l’autre.'],
      ['Significatif', 'Un changement ne compte que s’il dépasse la marge d’erreur de la mesure.'],
      ['Protégé', 'Dans les appareils, vos résultats sont enregistrés sous un code. Le lieu ne les reçoit qu’avec votre accord écrit.']
    ]
  },
  venues: {
    title: 'Deux adresses sur la Riviera.',
    lead: 'Monaco ou Cannes : le même protocole et les mêmes appareils, au plus près de chez vous.',
    note: 'KŌMØ réalise ses bilans en toute indépendance dans les lieux qui l’accueillent. Le lieu ne reçoit vos résultats qu’avec votre accord écrit.',
    nice: 'Nice', sea: 'Méditerranée',
    monaco: { coords: '43,74° N · 7,42° E', city: 'Monaco', name: 'Clinique HIRO', place: 'Beausoleil, aux portes de Monaco.', detail: 'Adresse exacte et accès envoyés avec la confirmation.', cta: 'Réserver à Monaco', more: 'Le bilan à Monaco' },
    cannes: { coords: '43,54° N · 7,03° E', city: 'Cannes', name: 'Maison Epigenetic', place: 'Palm Beach, place Franklin-Roosevelt, 06400 Cannes.', detail: 'Sur la pointe de la Croisette.', cta: 'Réserver à Cannes', more: 'Le bilan à Cannes', maps: 'Itinéraire' }
  },
  offer: {
    title: 'Un bilan, puis des contrôles.',
    items: [
      { key: 'bilan', name: 'Bilan KŌMØ Motion', what: 'Les 14 mesures, la restitution, votre passeport et votre programme de six semaines.' },
      { key: 'controle', name: 'Contrôle', what: 'Les mêmes mesures à 6 ou 12 semaines, votre évolution comparée et le programme ajusté.' }
    ],
    note: 'Le même bilan à Monaco et à Cannes. Le tarif vous est communiqué avec la confirmation ; le règlement se fait sur place, le jour du bilan.',
    cta: 'Réserver un bilan'
  },
  founder: {
    title: 'Conçu par un neurochirurgien.',
    p1: 'Le Dr Renan Chapon a passé des années au bloc opératoire, auprès de patients dont la colonne, les nerfs ou l’équilibre ne tenaient plus. Une question ne l’a pas quitté : combien d’entre eux y seraient arrivés plus tard, ou pas du tout, si l’on avait mesuré plus tôt ?',
    p2: 'KŌMØ Motion est sa réponse : mesurer tôt, avec rigueur, et suivre dans le temps. Pour décider à partir de chiffres, avec le professionnel qui vous accompagne.',
    name: 'Dr Renan Chapon', role: 'Neurochirurgien du rachis, fondateur de KŌMØ', portrait: 'Portrait du Dr Renan Chapon'
  },
  faq: {
    title: 'Vos questions.',
    items: [
      ['Est-ce une consultation médicale ?', 'Non. KŌMØ Motion est un bilan fonctionnel du mouvement, réalisé selon un protocole conçu par un neurochirurgien. Il ne pose pas de diagnostic et ne remplace pas votre médecin, avec qui vous pouvez partager votre passeport.'],
      ['Faut-il être sportif ?', 'Non. Les tests reprennent des gestes du quotidien : se lever, tenir debout, marcher. Chaque test est adapté à vos capacités, et il peut être interrompu ou non réalisé si la sécurité l’exige.'],
      ['Comment m’habiller ?', 'Une tenue souple dans laquelle vous bougez facilement, et des chaussures plates. Prévoyez d’arriver cinq minutes en avance.'],
      ['Quand et comment payer ?', 'Sur place, le jour du bilan. Aucun paiement n’est demandé en ligne.'],
      ['Que deviennent mes données ?', 'Vos résultats sont conservés dans votre dossier KŌMØ PULSE ; dans les appareils de mesure, ils sont enregistrés sous un code. Le lieu qui vous accueille ne les reçoit qu’avec votre accord écrit. Pour y accéder, les corriger ou les faire effacer, écrivez à contact@komolongevity.com.'],
      ['Pourquoi revenir à 6 et 12 semaines ?', 'Parce qu’une seule mesure ne dit pas si quelque chose change. Refaire les mêmes tests, dans les mêmes conditions, montre ce qui progresse vraiment, au-delà de la marge d’erreur.'],
      ['Comment modifier ou annuler ?', 'Répondez simplement à l’e-mail de confirmation, ou écrivez à contact@komolongevity.com.']
    ]
  },
  final: { title: 'Et vous, où en êtes-vous ?', lead: '60 minutes pour le savoir, à Monaco ou à Cannes.' },
  footer: {
    tagline: 'Mesurer, comprendre et préserver le mouvement, tout au long de la vie.',
    colBilan: 'Le bilan', colPlaces: 'Adresses', colKomo: 'KŌMØ', colInfo: 'Informations',
    measures: 'Les mesures', science: 'La science', timeline: 'Le déroulé', offer: 'Prestations', book: 'Réserver',
    pulse: 'Mon espace PULSE', pros: 'Professionnels', contact: 'Contact',
    legal: 'Mentions légales', privacy: 'Confidentialité', cookies: 'Cookies', terms: 'Conditions d’utilisation', medical: 'Informations médicales', cgv: 'Conditions générales de vente',
    company: 'KŌMØ SAS, 45 boulevard de la Croisette, 06400 Cannes.',
    disclaimer: 'Le bilan KŌMØ Motion est un bilan fonctionnel. Il ne constitue pas un diagnostic médical.'
  },
  city: {
    monaco: { sub: 'Votre bilan KŌMØ Motion à la Clinique HIRO, à Beausoleil, aux portes de Monaco.', placeTitle: 'Le lieu',
      place: 'La Clinique HIRO accueille les bilans KŌMØ Motion sur rendez-vous. KŌMØ y réalise ses mesures en toute indépendance.',
      address: 'Adresse exacte et accès envoyés avec la confirmation.', crossQ: 'Plus près de Cannes ?', crossA: 'Le même bilan vous attend à la Maison Epigenetic, à Palm Beach.', crossLink: 'Voir Cannes' },
    cannes: { sub: 'Votre bilan KŌMØ Motion à la Maison Epigenetic, à Palm Beach, sur la pointe de la Croisette.', placeTitle: 'Le lieu',
      place: 'La Maison Epigenetic accueille les bilans KŌMØ Motion sur rendez-vous. KŌMØ y réalise ses mesures en toute indépendance.',
      address: 'Place Franklin-Roosevelt, 06400 Cannes.', crossQ: 'Plus près de Monaco ?', crossA: 'Le même bilan vous attend à la Clinique HIRO, à Beausoleil.', crossLink: 'Voir Monaco' },
    facts: [['60 min', 'pour le bilan complet'], ['14', 'mesures'], ['6', 'semaines de programme']],
    bilanTitle: 'Le bilan', bilan: 'Force, équilibre, puissance et marche : 14 mesures en 60 minutes, sur plateformes de force et au dynamomètre, puis la lecture de vos résultats.', bilanLink: 'Tout savoir sur le bilan',
    comeTitle: 'Pour venir', come: 'Une tenue souple et des chaussures plates. Arrivez cinq minutes en avance ; le reste est sur place.',
    titleSr: 'Bilan KŌMØ Motion à'
  },
  booking: {
    title: 'Réserver votre bilan.',
    lead: 'Choisissez un lieu, une prestation et vos disponibilités. Nous vous répondons pour confirmer le créneau.',
    s1: 'Le lieu', s2: 'La prestation', s3: 'Vos disponibilités', s4: 'Vos coordonnées',
    monaco: ['Monaco', 'Clinique HIRO, Beausoleil'], cannes: ['Cannes', 'Maison Epigenetic, Palm Beach'],
    bilan: ['Bilan KŌMØ Motion', 'Premier bilan complet'], controle: ['Contrôle', 'Après un premier bilan'],
    date1: 'Date souhaitée', date2: 'Autre date possible', optional: '(facultatif)', slot: 'Moment de la journée',
    slots: ['Indifférent', 'Matin', 'Après-midi', 'Fin de journée'],
    first: 'Prénom', last: 'Nom', email: 'E-mail', phone: 'Téléphone',
    consent: 'Je comprends que cette demande ne réserve pas encore le créneau, et je n’y indique aucune information médicale.',
    submit: 'Envoyer ma demande',
    help: 'Votre messagerie s’ouvre avec la demande déjà rédigée : il vous suffit de l’envoyer.',
    summary: 'Votre demande', place: 'Lieu', service: 'Prestation', duration: 'Durée', toChoose: 'À choisir',
    payNote: 'Le tarif vous est communiqué avec la confirmation. Règlement sur place, le jour du bilan ; aucun paiement en ligne.',
    errors: { place: 'Choisissez un lieu.', service: 'Choisissez une prestation.', date: 'Indiquez une date à partir d’aujourd’hui.', date2: 'Indiquez une date à partir d’aujourd’hui, ou laissez ce champ vide.', first: 'Indiquez votre prénom.', last: 'Indiquez votre nom.', email: 'Indiquez une adresse e-mail valide, par exemple nom@domaine.fr.', consent: 'Cochez cette case pour envoyer votre demande.' },
    doneTitle: 'Il ne reste qu’à envoyer l’e-mail.',
    doneBody: 'Votre messagerie s’est ouverte avec votre demande, adressée à contact@komolongevity.com. Envoyez-la : nous vous répondons pour confirmer le créneau.',
    doneOpen: 'Ouvrir l’e-mail', doneCopy: 'Copier la demande', doneCopied: 'Demande copiée', doneEdit: 'Modifier la demande',
    doneHelp: 'Votre messagerie ne s’est pas ouverte ? Copiez la demande et envoyez-la à contact@komolongevity.com.',
    mail: {
      subject: 'Demande de rendez-vous KŌMØ Motion : {service}, {place}',
      hello: 'Bonjour,', intro: 'Je souhaite réserver un créneau.',
      place: 'Lieu', service: 'Prestation', date1: 'Date souhaitée', date2: 'Autre date', slot: 'Moment', name: 'Nom', email: 'E-mail', phone: 'Téléphone',
      none: 'Non précisé', outro: 'Merci de me confirmer la disponibilité.', bye: 'Bien cordialement,'
    },
    dateLocale: 'fr-FR'
  }
};

const en = {
  langName: 'English',
  meta: {
    homeTitle: 'Movement assessment in Monaco and Cannes: strength, balance, gait | KŌMØ Motion',
    homeDesc: 'In 60 minutes, find out where your strength, balance and gait stand, measured on force platforms and a dynamometer. In Monaco and Cannes.',
    bookTitle: 'Book a KŌMØ Motion assessment — Monaco or Cannes',
    bookDesc: 'Request a slot for a KŌMØ Motion assessment (60 min) or a follow-up (45 min), in Monaco or Cannes.',
    monacoTitle: 'KŌMØ Motion assessment in Monaco — Clinique HIRO, Beausoleil',
    monacoDesc: 'Your KŌMØ Motion movement assessment at Clinique HIRO, on the doorstep of Monaco: 14 measurements in 60 minutes.',
    cannesTitle: 'KŌMØ Motion assessment in Cannes — Maison Epigenetic, Palm Beach',
    cannesDesc: 'Your KŌMØ Motion movement assessment at Maison Epigenetic, Palm Beach, Cannes: 14 measurements in 60 minutes.'
  },
  skip: 'Skip to content',
  nav: { bilan: 'The assessment', science: 'The science', deroule: 'How it works', adresses: 'Locations', prestations: 'Services', questions: 'Questions' },
  dental: {
    tag: 'New', eyebrow: 'KŌMØ Dental · Paris, 2027', menu: 'KŌMØ Dental, new',
    title: 'After movement, the mouth.',
    lead: 'Saliva, tongue strength and agility, chewing: in about 45 minutes, OralScan measures how your mouth works, then follows it year after year. It does not replace your dentist.',
    cta: 'Discover KŌMØ Dental', wait: 'Join the waitlist', img: 'Close-up of teeth, computer-generated image'
  },
  eyebrows: { bilan: 'The assessment', science: 'The science', method: 'Method', deroule: 'How it works', passport: 'Passport', traj: 'Follow-up', adresses: 'Locations', prestations: 'Services', founder: 'Founder', faq: 'Questions' },
  example: 'Example',
  space: 'My account',
  book: 'Book',
  menu: 'Menu',
  close: 'Close',
  hero: {
    title: 'Keep your stride.',
    lead: 'Walking at a good pace, carrying your bags, staying sure on your feet. In 60 minutes, you know where your strength, balance and gait stand, and what to work on.',
    cta: 'Book my assessment',
    more: 'How it works',
    eyebrow: 'Movement assessment · Monaco · Cannes',
    fig: 'Fig. 01 — Stabilometry',
    cond: 'Standing, eyes closed, 30 s',
    live: 'Live',
    ml: 'Mediolateral', ap: 'Anteroposterior',
    ellipse: '95% confidence ellipse',
    read: { t: 'Time', area: '95% area', vel: 'Mean velocity', load: 'Load L / R' },
    caption: 'The centre of pressure of a person standing with eyes closed, on two force platforms.',
    illus: 'Illustrative trace, simulated in your browser.',
    canvasLabel: 'Animation: the centre-of-pressure trace of a person standing still, swaying slightly, with its 95% confidence ellipse and its mediolateral and anteroposterior displacement.'
  },
  specs: [['14', 'instrumented measurements'], ['4', 'everyday capacities: strength, balance, power, gait'], ['60', 'minutes, results included'], ['0 · 6 · 12', 'weeks: three visits to track change over time']],
  ribbon: [['Strength', 'Balance', 'Power', 'Gait'], ['60 minutes', '14 measurements', 'Monaco', 'Cannes']],
  statement: 'You don’t feel it coming. With the years, strength, balance and walking speed decline quietly, until the day the stairs feel longer and your step less certain. Measuring early means seeing it before you feel it.',
  evo: {
    eyebrow: 'Prologue',
    title: 'Seven million years to learn to walk.',
    fig: 'Fig. 00 — Locomotion, sagittal view. Simulated kinematics.',
    unit: 'years', speed: 'Speed', cadence: 'Cadence', cadenceUnit: 'steps/min', scroll: 'Scroll', skip: 'Skip the intro',
    stages: [
      { label: '−7 Ma', when: '6 to 7 million years ago', title: 'On four limbs', text: 'The human line splits from that of chimpanzees, which still move on their legs and knuckles today.' },
      { label: '−3.2 Ma', when: '3.2 million years ago', title: 'Upright', text: 'Lucy, Australopithecus afarensis: a walker’s pelvis and legs, arms still long. At Laetoli, bipedal footprints were left in volcanic ash.' },
      { label: '−1.9 Ma', when: '1.9 million years ago', title: 'Going far', text: 'Homo erectus: long legs and proportions close to ours. A body built to walk for a long time.' },
      { label: '−300,000', when: 'About 300,000 years ago', title: 'Homo sapiens', text: 'Our species appears in Africa. Walking takes the form we know today.' },
      { label: '1882', when: '1882', title: 'Breaking down the gesture', text: 'Étienne-Jules Marey dresses a walker in black with white markers on the limbs, and overlays each pose on a single plate: chronophotography. Movement becomes a measurement.' },
      { label: '2026', when: 'Today', title: 'Measuring yours', text: 'Force plates and a dynamometer: your strength, balance and walking, in numbers, in 60 minutes.' },
      { label: '', when: 'Seven million years of walking', title: 'A legacy worth maintaining', text: 'Standing upright and walking far are our oldest abilities. They can be measured, and followed over time.' }
    ]
  },
  photo: { alt: 'A woman walks along a terrace overlooking the Mediterranean.', caption: 'Measure today, to keep moving forward.', hud: 'Walking speed', hudNote: 'Example' },
  measures: {
    title: 'measurements of what carries you through the day.',
    figs: ['Fig. 02 — Maximal isometric strength', 'Fig. 03 — Stabilometry, 30 s', 'Fig. 04 — Jump force-time curve', 'Fig. 05 — Walking speed over 4 m'],
    asym: 'Gap', asymRule: 'Reference: left-right gap ≤ 10%',
    area: '95% area', vel: 'Velocity', romberg: 'Eyes closed / open ratio',
    bodyWeight: 'Body weight',
    gaitLow: 'Low performance ≤ 0.8 m/s · EWGSOP2', gaitRef: 'Reference 1.0 m/s · AWGS 2019', gaitScale: 'Walking speed, in m/s',
    lead: 'Carrying, getting up, standing steady, walking: each capacity is measured on two VALD ForceDecks force platforms and a VALD DynaMo dynamometer, the instruments of sports teams and research laboratories.',
    foot: 'Plus your height and weight, to put every result in context. The values shown are examples.',
    left: 'Left', right: 'Right',
    panels: [
      { key: 'force', title: 'Carry, push, get back up.',
        body: 'Your suitcases, your shopping, a child in your arms: it all starts with strength. Seated at the dynamometer, you push and pull as hard as you can, hip, knee and elbow, side by side; then left is compared with right.',
        meta: 'VALD DynaMo dynamometer. Five movements, left and right.' },
      { key: 'balance', title: 'Stay sure on your feet.',
        body: 'On a jetty, a trail or a wet pavement, balance is a matter of millimetres. Standing on the platforms, eyes open then closed, for 30 seconds; then on one foot, for up to 30 seconds on each side.',
        meta: 'VALD ForceDecks force platforms. Four measurements.' },
      { key: 'power', title: 'Take the stairs without thinking.',
        body: 'Getting up quickly, catching a stumble: that is leg power. You rise from a chair, jump as high as you can, and the platforms record force at every instant. Then the number of chair rises in 30 seconds.',
        meta: 'Force platforms and stopwatch. Three measurements.' },
      { key: 'gait', title: 'Walk at a good pace.',
        body: 'Crossing before the lights change, keeping up with others. Your walking speed, timed over four metres in two passes, is one of the most studied markers of healthy ageing.',
        meta: 'Marked corridor and stopwatch. The better of the two passes is kept.' }
    ],
    force: [['Hip flexion', 212, 236], ['Hip abduction', 168, 174], ['Knee extension', 301, 288], ['Knee flexion', 154, 149], ['Elbow flexion', 142, 151]],
    forceUnit: 'N',
    eyesOpen: 'Eyes open', eyesClosed: 'Eyes closed', swayUnit: 'mm',
    curve: { force: 'Force', time: 'Time', dip: 'Dip', push: 'Push', flight: 'Flight', land: 'Landing', height: 'Jump height', chairs: 'Rises in 30 s' },
    gaitUnit: 'm/s', gaitLabel: 'Walking speed, best pass', m: 'm'
  },
  timeline: {
    title: 'Your hour, in four steps.',
    lead: 'The same sequence at every session, so today’s figures can be compared with tomorrow’s.',
    scale: ['0', '10', '50', '60 min'],
    steps: [
      { t: 'Welcome', d: '10 min', b: 'Your goals, your context and a few safety questions. You give your consent.' },
      { t: 'Measurements', d: '40 min', b: 'Seated strength first, then the platforms, walking and chair rises. Any test can be stopped.' },
      { t: 'Review', d: '10 min', b: 'We go through your results together and set three priorities.' },
      { t: 'Afterwards', d: '6 and 12 wks', b: 'Your passport arrives by email, with a six-week programme. Then two follow-ups, to measure the change.' }
    ]
  },
  passport: {
    title: 'You leave with your figures.',
    body: 'Your KŌMØ Motion passport arrives through a personal link: your results, your priorities and your programme, to keep and to share with whomever you choose.',
    list: ['Every measurement with its unit, left and right.', 'Your results placed against published reference values.', 'Three clear priorities.', 'A six-week programme.'],
    note: 'The assessment describes what you do on the day of the test. It does not make a diagnosis.',
    card: {
      title: 'KŌMØ Motion passport', sub: 'Initial assessment, example', ref: 'Ref. KM-0417', asym: 'Gap',
      rows: [['Walking speed', '', '1.24', 'm/s'], ['Chair rises in 30 s', '', '16', ''], ['Hip flexion, in N', 'L 212', '236', 'R'], ['Single-leg stance, in s', 'L 30', '24', 'R'], ['Vertical jump', '', '27', 'cm']],
      prio: 'Your priorities', prios: ['Left hip strength', 'Balance on the right foot', 'Chair-rise endurance'],
      fake: 'Fictitious data', unitN: 'N', unitS: 's'
    }
  },
  trajectory: {
    title: 'One measurement shows where you are. Three show where you are heading.',
    body: 'At 6 and then 12 weeks, we repeat exactly the same tests, with the same instruments and in the same conditions. A change only counts if it exceeds the measurement’s margin of error. What improves is kept; what stalls is adjusted.',
    points: ['Assessment', '6 weeks', '12 weeks'], metric: 'Chair rises in 30 s, example', band: 'Measurement margin of error',
    within: 'Within the margin: no conclusion', beyond: 'Beyond it: a real change', fig: 'Fig. 06 — Trajectory'
  },
  science: {
    title: 'Why these four capacities matter.',
    lead: 'Research links them, more than any other measurement, to a long and independent life. Here are some of the studies your assessment is built on.',
    items: [
      { tag: 'Gait', fig: '−12%', text: 'risk of death for every additional 0.1 m/s of walking speed.', who: '34,485 people aged 65 and over, nine cohorts.', ref: 1 },
      { tag: 'Balance', fig: '+84%', text: 'risk of death, over about seven years, in people who could not stand on one leg for 10 seconds.', who: '1,702 people aged 51 to 75.', ref: 2 },
      { tag: 'Power', fig: '2.6 · 2.1', unit: 'W/kg', text: 'chair-rise power thresholds, in men and in women, below which mobility limitations were more frequent.', who: 'Power estimated from the chair-rise test.', ref: 3 },
      { tag: 'Acting', fig: '−¼', text: 'falls, roughly, with exercise programmes built on balance and strength.', who: 'Cochrane review of randomised trials.', ref: 4 }
    ],
    note: 'These figures describe associations observed in large populations. They do not predict an individual path, and the KŌMØ Motion assessment does not make a diagnosis.',
    refsTitle: 'References',
    refs: [
      ['Studenski S. et al.', 'JAMA, 2011.', 'Gait speed and survival in older adults.', 'https://pubmed.ncbi.nlm.nih.gov/21205966/'],
      ['Araújo C. G. et al.', 'Br J Sports Med, 2022.', 'Ten-second one-legged stance and survival.', 'https://bjsm.bmj.com/content/56/17/975'],
      ['Alcazar J. et al.', 'J Cachexia Sarcopenia Muscle, 2021.', 'Relative sit-to-stand power.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8350203/'],
      ['Sherrington C. et al.', 'Cochrane Database Syst Rev, 2019.', 'Exercise for preventing falls.', 'https://pubmed.ncbi.nlm.nih.gov/30703272/'],
      ['Cruz-Jentoft A. J. et al.', 'Age Ageing, 2019.', 'European consensus on sarcopenia (EWGSOP2).', 'https://doi.org/10.1093/ageing/afy169'],
      ['Chen L.-K. et al.', 'J Am Med Dir Assoc, 2020.', 'Asian consensus on sarcopenia (AWGS 2019).', 'https://doi.org/10.1016/j.jamda.2019.12.022']
    ]
  },
  method: {
    title: 'Figures you can rely on.',
    lead: 'Six rules, applied at every assessment, so that a change is real and not an impression.',
    items: [
      ['Standardised', 'Same protocol, same instructions, same order at every session: each assessment can be compared with the next.'],
      ['Instrumented', 'Force platforms and a dynamometer: newtons, millimetres and seconds, not an estimate by eye.'],
      ['Bilateral', 'Each side is measured, then compared with the other. A gap of more than 10% is flagged.'],
      ['Referenced', 'Your results are placed against published reference values where they exist; otherwise, followed from one session to the next.'],
      ['Meaningful', 'A change only counts if it exceeds the measurement’s margin of error.'],
      ['Protected', 'In the devices, your results are stored under a code. The venue only receives them with your written consent.']
    ]
  },
  venues: {
    title: 'Two addresses on the Riviera.',
    lead: 'Monaco or Cannes: the same protocol and the same instruments, close to home.',
    note: 'KŌMØ carries out its assessments independently in the venues that host it. The venue only receives your results with your written consent.',
    nice: 'Nice', sea: 'Mediterranean',
    monaco: { coords: '43.74° N · 7.42° E', city: 'Monaco', name: 'Clinique HIRO', place: 'Beausoleil, on the doorstep of Monaco.', detail: 'Exact address and directions sent with your confirmation.', cta: 'Book in Monaco', more: 'The assessment in Monaco' },
    cannes: { coords: '43.54° N · 7.03° E', city: 'Cannes', name: 'Maison Epigenetic', place: 'Palm Beach, place Franklin-Roosevelt, 06400 Cannes.', detail: 'At the tip of the Croisette.', cta: 'Book in Cannes', more: 'The assessment in Cannes', maps: 'Directions' }
  },
  offer: {
    title: 'One assessment, then follow-ups.',
    items: [
      { key: 'bilan', name: 'KŌMØ Motion assessment', what: 'All 14 measurements, the review, your passport and your six-week programme.' },
      { key: 'controle', name: 'Follow-up', what: 'The same measurements at 6 or 12 weeks, your progress compared and your programme adjusted.' }
    ],
    note: 'The same assessment in Monaco and Cannes. The price is given with your confirmation; payment is made on site, on the day.',
    cta: 'Book an assessment'
  },
  founder: {
    title: 'Designed by a neurosurgeon.',
    p1: 'Dr Renan Chapon spent years in the operating theatre, with patients whose spine, nerves or balance had given way. One question stayed with him: how many of them would have reached surgery later, or not at all, if someone had measured earlier?',
    p2: 'KŌMØ Motion is his answer: measure early, rigorously, and follow over time. So that decisions are made from figures, with the professional who looks after you.',
    name: 'Dr Renan Chapon', role: 'Spine neurosurgeon, founder of KŌMØ', portrait: 'Portrait of Dr Renan Chapon'
  },
  faq: {
    title: 'Your questions.',
    items: [
      ['Is this a medical consultation?', 'No. KŌMØ Motion is a functional movement assessment, carried out under a protocol designed by a neurosurgeon. It does not make a diagnosis and does not replace your doctor, with whom you can share your passport.'],
      ['Do I need to be sporty?', 'No. The tests use everyday movements: standing up, standing still, walking. Each test is adapted to you, and it can be stopped or skipped whenever safety requires.'],
      ['What should I wear?', 'Comfortable clothes you can move in easily, and flat shoes. Please arrive five minutes early.'],
      ['When and how do I pay?', 'On site, on the day of the assessment. No online payment is required.'],
      ['What happens to my data?', 'Your results are kept in your KŌMØ PULSE record; in the measuring devices they are stored under a code. The venue that hosts you only receives them with your written consent. To access, correct or delete them, write to contact@komolongevity.com.'],
      ['Why come back at 6 and 12 weeks?', 'Because a single measurement cannot tell whether something is changing. Repeating the same tests, in the same conditions, shows what is really improving, beyond the margin of error.'],
      ['How do I change or cancel?', 'Simply reply to the confirmation email, or write to contact@komolongevity.com.']
    ]
  },
  final: { title: 'And you, where do you stand?', lead: '60 minutes to find out, in Monaco or Cannes.' },
  footer: {
    tagline: 'Measuring, understanding and preserving movement, throughout life.',
    colBilan: 'The assessment', colPlaces: 'Locations', colKomo: 'KŌMØ', colInfo: 'Information',
    measures: 'Measurements', science: 'The science', timeline: 'How it works', offer: 'Services', book: 'Book',
    pulse: 'My PULSE account', pros: 'Professionals', contact: 'Contact',
    legal: 'Legal notice', privacy: 'Privacy', cookies: 'Cookies', terms: 'Terms of use', medical: 'Medical information', cgv: 'Terms of sale',
    company: 'KŌMØ SAS, 45 boulevard de la Croisette, 06400 Cannes, France.',
    disclaimer: 'The KŌMØ Motion assessment is a functional assessment. It is not a medical diagnosis.'
  },
  city: {
    monaco: { sub: 'Your KŌMØ Motion assessment at Clinique HIRO, in Beausoleil, on the doorstep of Monaco.', placeTitle: 'The venue',
      place: 'Clinique HIRO hosts KŌMØ Motion assessments by appointment. KŌMØ carries out its measurements there independently.',
      address: 'Exact address and directions sent with your confirmation.', crossQ: 'Closer to Cannes?', crossA: 'The same assessment is available at Maison Epigenetic, Palm Beach.', crossLink: 'See Cannes' },
    cannes: { sub: 'Your KŌMØ Motion assessment at Maison Epigenetic, Palm Beach, at the tip of the Croisette.', placeTitle: 'The venue',
      place: 'Maison Epigenetic hosts KŌMØ Motion assessments by appointment. KŌMØ carries out its measurements there independently.',
      address: 'Place Franklin-Roosevelt, 06400 Cannes.', crossQ: 'Closer to Monaco?', crossA: 'The same assessment is available at Clinique HIRO, Beausoleil.', crossLink: 'See Monaco' },
    facts: [['60 min', 'for the full assessment'], ['14', 'measurements'], ['6', 'week programme']],
    bilanTitle: 'The assessment', bilan: 'Strength, balance, power and gait: 14 measurements in 60 minutes, on force platforms and a dynamometer, followed by a review of your results.', bilanLink: 'All about the assessment',
    comeTitle: 'Before you come', come: 'Comfortable clothes and flat shoes. Arrive five minutes early; everything else is on site.',
    titleSr: 'KŌMØ Motion assessment in'
  },
  booking: {
    title: 'Book your assessment.',
    lead: 'Choose a location, a service and when you are available. We will reply to confirm your slot.',
    s1: 'Location', s2: 'Service', s3: 'Your availability', s4: 'Your details',
    monaco: ['Monaco', 'Clinique HIRO, Beausoleil'], cannes: ['Cannes', 'Maison Epigenetic, Palm Beach'],
    bilan: ['KŌMØ Motion assessment', 'First full assessment'], controle: ['Follow-up', 'After a first assessment'],
    date1: 'Preferred date', date2: 'Another possible date', optional: '(optional)', slot: 'Time of day',
    slots: ['Any time', 'Morning', 'Afternoon', 'Early evening'],
    first: 'First name', last: 'Last name', email: 'Email', phone: 'Phone',
    consent: 'I understand that this request does not yet book the slot, and I am not including any medical information.',
    submit: 'Send my request',
    help: 'Your email app opens with the request already written: just send it.',
    summary: 'Your request', place: 'Location', service: 'Service', duration: 'Duration', toChoose: 'To choose',
    payNote: 'The price is given with your confirmation. Payment on site, on the day; no online payment.',
    errors: { place: 'Choose a location.', service: 'Choose a service.', date: 'Enter a date from today onwards.', date2: 'Enter a date from today onwards, or leave this field empty.', first: 'Enter your first name.', last: 'Enter your last name.', email: 'Enter a valid email address, for example name@domain.com.', consent: 'Tick this box to send your request.' },
    doneTitle: 'All that is left is to send the email.',
    doneBody: 'Your email app has opened with your request, addressed to contact@komolongevity.com. Send it, and we will reply to confirm your slot.',
    doneOpen: 'Open the email', doneCopy: 'Copy the request', doneCopied: 'Request copied', doneEdit: 'Edit the request',
    doneHelp: 'Email app did not open? Copy the request and send it to contact@komolongevity.com.',
    mail: {
      subject: 'KŌMØ Motion appointment request: {service}, {place}',
      hello: 'Hello,', intro: 'I would like to book a slot.',
      place: 'Location', service: 'Service', date1: 'Preferred date', date2: 'Other date', slot: 'Time of day', name: 'Name', email: 'Email', phone: 'Phone',
      none: 'Not specified', outro: 'Please confirm availability.', bye: 'Kind regards,'
    },
    dateLocale: 'en-GB'
  }
};

const es = {
  langName: 'Español',
  meta: {
    homeTitle: 'Evaluación del movimiento en Mónaco y Cannes: fuerza, equilibrio, marcha | KŌMØ Motion',
    homeDesc: 'En 60 minutos, descubre cómo están tu fuerza, tu equilibrio y tu marcha, medidos con plataformas de fuerza y dinamómetro. En Mónaco y en Cannes.',
    bookTitle: 'Reservar una evaluación KŌMØ Motion — Mónaco o Cannes',
    bookDesc: 'Solicita tu cita para una evaluación KŌMØ Motion (60 min) o un control (45 min), en Mónaco o en Cannes.',
    monacoTitle: 'Evaluación KŌMØ Motion en Mónaco — Clinique HIRO, Beausoleil',
    monacoDesc: 'Tu evaluación del movimiento KŌMØ Motion en la Clinique HIRO, a las puertas de Mónaco: 14 mediciones en 60 minutos.',
    cannesTitle: 'Evaluación KŌMØ Motion en Cannes — Maison Epigenetic, Palm Beach',
    cannesDesc: 'Tu evaluación del movimiento KŌMØ Motion en la Maison Epigenetic, Palm Beach, Cannes: 14 mediciones en 60 minutos.'
  },
  skip: 'Ir al contenido',
  nav: { bilan: 'La evaluación', science: 'La ciencia', deroule: 'Cómo funciona', adresses: 'Direcciones', prestations: 'Servicios', questions: 'Preguntas' },
  dental: {
    tag: 'Novedad', eyebrow: 'KŌMØ Dental · París, 2027', menu: 'KŌMØ Dental, novedad',
    title: 'Después del movimiento, la boca.',
    lead: 'Saliva, fuerza y agilidad de la lengua, masticación: en unos 45 minutos, OralScan mide cómo funciona tu boca y la sigue año tras año. No sustituye a tu dentista.',
    cta: 'Descubrir KŌMØ Dental', wait: 'Unirme a la lista de espera', img: 'Primer plano de dientes, imagen de síntesis'
  },
  eyebrows: { bilan: 'La evaluación', science: 'La ciencia', method: 'Método', deroule: 'Cómo funciona', passport: 'Pasaporte', traj: 'Seguimiento', adresses: 'Direcciones', prestations: 'Servicios', founder: 'Fundador', faq: 'Preguntas' },
  example: 'Ejemplo',
  space: 'Mi espacio',
  book: 'Reservar',
  menu: 'Menú',
  close: 'Cerrar',
  hero: {
    title: 'Conserva tu impulso.',
    lead: 'Caminar a buen paso, cargar tus maletas, pisar con seguridad. En 60 minutos sabes cómo están tu fuerza, tu equilibrio y tu marcha, y qué conviene trabajar.',
    cta: 'Reservar mi evaluación',
    more: 'Cómo funciona',
    eyebrow: 'Evaluación del movimiento · Mónaco · Cannes',
    fig: 'Fig. 01 — Estabilometría',
    cond: 'De pie, ojos cerrados, 30 s',
    live: 'En directo',
    ml: 'Mediolateral', ap: 'Anteroposterior',
    ellipse: 'Elipse de confianza del 95 %',
    read: { t: 'Tiempo', area: 'Superficie 95 %', vel: 'Velocidad media', load: 'Apoyo I / D' },
    caption: 'El centro de presión de una persona de pie, con los ojos cerrados, sobre dos plataformas de fuerza.',
    illus: 'Trazado ilustrativo, simulado en tu navegador.',
    canvasLabel: 'Animación: trazado del centro de presión de una persona de pie, que oscila ligeramente, con su elipse de confianza del 95 % y sus desplazamientos mediolateral y anteroposterior.'
  },
  specs: [['14', 'mediciones instrumentadas'], ['4', 'capacidades de tu día a día: fuerza, equilibrio, potencia, marcha'], ['60', 'minutos, resultados incluidos'], ['0 · 6 · 12', 'semanas: tres citas para seguir tu evolución']],
  ribbon: [['Fuerza', 'Equilibrio', 'Potencia', 'Marcha'], ['60 minutos', '14 mediciones', 'Mónaco', 'Cannes']],
  statement: 'No lo notas venir. Con los años, la fuerza, el equilibrio y la velocidad de marcha disminuyen sin hacer ruido, hasta el día en que la escalera parece más larga y el paso menos seguro. Medir pronto es verlo antes de sentirlo.',
  evo: {
    eyebrow: 'Prólogo',
    title: 'Siete millones de años para aprender a caminar.',
    fig: 'Fig. 00 — Locomoción, vista sagital. Cinemática simulada.',
    unit: 'años', speed: 'Velocidad', cadence: 'Cadencia', cadenceUnit: 'pasos/min', scroll: 'Desliza', skip: 'Saltar la introducción',
    stages: [
      { label: '−7 Ma', when: 'Hace 6 a 7 millones de años', title: 'Sobre cuatro apoyos', text: 'El linaje humano se separa del de los chimpancés, que aún hoy avanzan sobre las piernas y los nudillos.' },
      { label: '−3,2 Ma', when: 'Hace 3,2 millones de años', title: 'De pie', text: 'Lucy, Australopithecus afarensis: una pelvis y unas piernas de caminante, los brazos todavía largos. En Laetoli, unas huellas bípedas quedaron impresas en la ceniza.' },
      { label: '−1,9 Ma', when: 'Hace 1,9 millones de años', title: 'Llegar lejos', text: 'Homo erectus: piernas largas y proporciones cercanas a las nuestras. Un cuerpo hecho para caminar mucho tiempo.' },
      { label: '−300 000', when: 'Hace unos 300 000 años', title: 'Homo sapiens', text: 'Nuestra especie aparece en África. La marcha adopta la forma que conocemos.' },
      { label: '1882', when: '1882', title: 'Descomponer el gesto', text: 'Étienne-Jules Marey viste de negro a un caminante, con marcas blancas en los miembros, y superpone sus poses en una sola placa: la cronofotografía. El movimiento se convierte en una medida.' },
      { label: '2026', when: 'Hoy', title: 'Medir el tuyo', text: 'Plataformas de fuerza y dinamómetro: tu fuerza, tu equilibrio y tu marcha, en cifras, en 60 minutos.' },
      { label: '', when: 'Siete millones de años de marcha', title: 'Un legado que cuidar', text: 'Mantenerse de pie y caminar lejos son nuestras capacidades más antiguas. Se pueden medir y seguir en el tiempo.' }
    ]
  },
  photo: { alt: 'Una mujer camina por una terraza frente al Mediterráneo.', caption: 'Medir hoy, para seguir avanzando.', hud: 'Velocidad de marcha', hudNote: 'Ejemplo' },
  measures: {
    title: 'mediciones de lo que te sostiene cada día.',
    figs: ['Fig. 02 — Fuerza isométrica máxima', 'Fig. 03 — Estabilometría, 30 s', 'Fig. 04 — Curva fuerza-tiempo del salto', 'Fig. 05 — Velocidad de marcha en 4 m'],
    asym: 'Diferencia', asymRule: 'Referencia: diferencia izquierda-derecha ≤ 10 %',
    area: 'Superficie 95 %', vel: 'Velocidad', romberg: 'Cociente ojos cerrados / abiertos',
    bodyWeight: 'Peso corporal',
    gaitLow: 'Rendimiento bajo ≤ 0,8 m/s · EWGSOP2', gaitRef: 'Referencia 1,0 m/s · AWGS 2019', gaitScale: 'Velocidad de marcha, en m/s',
    lead: 'Cargar, levantarte, mantenerte en pie, caminar: cada capacidad se mide con dos plataformas de fuerza VALD ForceDecks y un dinamómetro VALD DynaMo, los instrumentos de equipos deportivos y laboratorios de investigación.',
    foot: 'A ello se suman tu estatura y tu peso, para situar cada resultado. Los valores mostrados son ejemplos.',
    left: 'Izquierda', right: 'Derecha',
    panels: [
      { key: 'force', title: 'Cargar, empujar, levantarte.',
        body: 'Tus maletas, la compra, un niño en brazos: todo empieza por la fuerza. Sentado en el dinamómetro, empujas y tiras con todas tus fuerzas, cadera, rodilla y codo, lado a lado; después se compara la izquierda con la derecha.',
        meta: 'Dinamómetro VALD DynaMo. Cinco movimientos, izquierda y derecha.' },
      { key: 'balance', title: 'Pisar con seguridad.',
        body: 'En un pantalán, un sendero o una acera mojada, el equilibrio se juega al milímetro. De pie sobre las plataformas, con los ojos abiertos y luego cerrados, durante 30 segundos; después sobre un pie, hasta 30 segundos de cada lado.',
        meta: 'Plataformas de fuerza VALD ForceDecks. Cuatro mediciones.' },
      { key: 'power', title: 'Subir la escalera sin pensarlo.',
        body: 'Levantarte rápido, recuperar un tropiezo: eso es la potencia de las piernas. Te levantas de una silla, saltas lo más alto posible y las plataformas registran la fuerza en cada instante. Después, cuántas veces te levantas de la silla en 30 segundos.',
        meta: 'Plataformas de fuerza y cronómetro. Tres mediciones.' },
      { key: 'gait', title: 'Caminar a buen paso.',
        body: 'Cruzar antes de que cambie el semáforo, seguir el ritmo de los demás. Tu velocidad de marcha, cronometrada en cuatro metros y dos pasadas, es uno de los indicadores más estudiados del envejecimiento saludable.',
        meta: 'Pasillo señalizado y cronómetro. Se conserva la mejor de las dos pasadas.' }
    ],
    force: [['Flexión de cadera', 212, 236], ['Abducción de cadera', 168, 174], ['Extensión de rodilla', 301, 288], ['Flexión de rodilla', 154, 149], ['Flexión del codo', 142, 151]],
    forceUnit: 'N',
    eyesOpen: 'Ojos abiertos', eyesClosed: 'Ojos cerrados', swayUnit: 'mm',
    curve: { force: 'Fuerza', time: 'Tiempo', dip: 'Impulso', push: 'Empuje', flight: 'Vuelo', land: 'Caída', height: 'Altura del salto', chairs: 'Levantadas en 30 s' },
    gaitUnit: 'm/s', gaitLabel: 'Velocidad de marcha, mejor pasada', m: 'm'
  },
  timeline: {
    title: 'Tu hora, en cuatro tiempos.',
    lead: 'El mismo desarrollo en cada sesión, para que tus cifras de hoy se puedan comparar con las de mañana.',
    scale: ['0', '10', '50', '60 min'],
    steps: [
      { t: 'Bienvenida', d: '10 min', b: 'Tus objetivos, tu contexto y algunas preguntas de seguridad. Das tu consentimiento.' },
      { t: 'Mediciones', d: '40 min', b: 'Primero la fuerza sentado, después las plataformas, la marcha y la silla. Cualquier prueba puede interrumpirse.' },
      { t: 'Resultados', d: '10 min', b: 'Revisamos juntos tus resultados y fijamos tres prioridades.' },
      { t: 'Después', d: '6 y 12 sem.', b: 'Tu pasaporte llega por correo, con un programa de seis semanas. Después, dos controles para medir la evolución.' }
    ]
  },
  passport: {
    title: 'Te llevas tus cifras.',
    body: 'Tu pasaporte KŌMØ Motion llega mediante un enlace personal: tus resultados, tus prioridades y tu programa, para guardarlos y compartirlos con quien quieras.',
    list: ['Cada medición con su unidad, a la izquierda y a la derecha.', 'Tus resultados situados respecto a valores de referencia publicados.', 'Tres prioridades claras.', 'Un programa de seis semanas.'],
    note: 'La evaluación describe lo que realizas el día de la prueba. No establece ningún diagnóstico.',
    card: {
      title: 'Pasaporte KŌMØ Motion', sub: 'Evaluación inicial, ejemplo', ref: 'Ref. KM-0417', asym: 'Dif.',
      rows: [['Velocidad de marcha', '', '1,24', 'm/s'], ['Levantadas de silla en 30 s', '', '16', ''], ['Flexión de cadera, en N', 'I 212', '236', 'D'], ['Apoyo sobre un pie, en s', 'I 30', '24', 'D'], ['Salto vertical', '', '27', 'cm']],
      prio: 'Tus prioridades', prios: ['Fuerza de la cadera izquierda', 'Equilibrio sobre el pie derecho', 'Resistencia al levantarse de la silla'],
      fake: 'Datos ficticios', unitN: 'N', unitS: 's'
    }
  },
  trajectory: {
    title: 'Una medición dice dónde estás. Tres dicen hacia dónde vas.',
    body: 'A las 6 y después a las 12 semanas, repetimos exactamente las mismas pruebas, con los mismos aparatos y en las mismas condiciones. Un cambio solo cuenta si supera el margen de error de la medición. Lo que mejora se mantiene; lo que se estanca se ajusta.',
    points: ['Evaluación', '6 semanas', '12 semanas'], metric: 'Levantadas de silla en 30 s, ejemplo', band: 'Margen de error de la medición',
    within: 'Dentro del margen: no se concluye', beyond: 'Más allá: cambio real', fig: 'Fig. 06 — Trayectoria'
  },
  science: {
    title: 'Por qué importan estas cuatro capacidades.',
    lead: 'La investigación las relaciona, más que cualquier otra medición, con una vida larga y autónoma. Estos son algunos de los trabajos en los que se basa tu evaluación.',
    items: [
      { tag: 'Marcha', fig: '−12 %', text: 'de riesgo de muerte por cada 0,1 m/s más de velocidad de marcha.', who: '34 485 personas de 65 años o más, nueve cohortes.', ref: 1 },
      { tag: 'Equilibrio', fig: '+84 %', text: 'de riesgo de muerte, en unos siete años, en las personas que no aguantaban 10 segundos sobre un pie.', who: '1702 personas de 51 a 75 años.', ref: 2 },
      { tag: 'Potencia', fig: '2,6 · 2,1', unit: 'W/kg', text: 'umbrales de potencia al levantarse de la silla, en hombres y en mujeres, por debajo de los cuales las limitaciones de movilidad eran más frecuentes.', who: 'Potencia estimada a partir de la prueba de la silla.', ref: 3 },
      { tag: 'Actuar', fig: '−¼', text: 'de caídas, aproximadamente, con programas de ejercicio de equilibrio y fuerza.', who: 'Revisión Cochrane de ensayos aleatorizados.', ref: 4 }
    ],
    note: 'Estas cifras describen asociaciones observadas en grandes poblaciones. No predicen un recorrido individual, y la evaluación KŌMØ Motion no establece ningún diagnóstico.',
    refsTitle: 'Referencias',
    refs: [
      ['Studenski S. et al.', 'JAMA, 2011.', 'Velocidad de marcha y supervivencia en personas mayores.', 'https://pubmed.ncbi.nlm.nih.gov/21205966/'],
      ['Araújo C. G. et al.', 'Br J Sports Med, 2022.', 'Apoyo de 10 segundos sobre un pie y supervivencia.', 'https://bjsm.bmj.com/content/56/17/975'],
      ['Alcazar J. et al.', 'J Cachexia Sarcopenia Muscle, 2021.', 'Potencia relativa al levantarse de la silla.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8350203/'],
      ['Sherrington C. et al.', 'Cochrane Database Syst Rev, 2019.', 'Ejercicio y prevención de caídas.', 'https://pubmed.ncbi.nlm.nih.gov/30703272/'],
      ['Cruz-Jentoft A. J. et al.', 'Age Ageing, 2019.', 'Consenso europeo sobre la sarcopenia (EWGSOP2).', 'https://doi.org/10.1093/ageing/afy169'],
      ['Chen L.-K. et al.', 'J Am Med Dir Assoc, 2020.', 'Consenso asiático sobre la sarcopenia (AWGS 2019).', 'https://doi.org/10.1016/j.jamda.2019.12.022']
    ]
  },
  method: {
    title: 'Cifras en las que puedes confiar.',
    lead: 'Seis reglas, aplicadas en cada evaluación, para que un cambio sea real y no una impresión.',
    items: [
      ['Estandarizada', 'El mismo protocolo, las mismas instrucciones y el mismo orden en cada sesión: cada evaluación se puede comparar con la siguiente.'],
      ['Instrumentada', 'Plataformas de fuerza y dinamómetro: newtons, milímetros y segundos, no una estimación a ojo.'],
      ['Bilateral', 'Se mide cada lado y se compara con el otro. Una diferencia de más del 10 % se señala.'],
      ['Situada', 'Tus resultados se sitúan frente a los valores de referencia publicados cuando existen; si no, se siguen de una sesión a otra.'],
      ['Significativa', 'Un cambio solo cuenta si supera el margen de error de la medición.'],
      ['Protegida', 'En los aparatos, tus resultados se registran bajo un código. El lugar solo los recibe con tu consentimiento por escrito.']
    ]
  },
  venues: {
    title: 'Dos direcciones en la Riviera.',
    lead: 'Mónaco o Cannes: el mismo protocolo y los mismos aparatos, cerca de ti.',
    note: 'KŌMØ realiza sus evaluaciones con total independencia en los lugares que la acogen. El lugar solo recibe tus resultados con tu consentimiento por escrito.',
    nice: 'Niza', sea: 'Mediterráneo',
    monaco: { coords: '43,74° N · 7,42° E', city: 'Mónaco', name: 'Clinique HIRO', place: 'Beausoleil, a las puertas de Mónaco.', detail: 'Dirección exacta y acceso enviados con la confirmación.', cta: 'Reservar en Mónaco', more: 'La evaluación en Mónaco' },
    cannes: { coords: '43,54° N · 7,03° E', city: 'Cannes', name: 'Maison Epigenetic', place: 'Palm Beach, place Franklin-Roosevelt, 06400 Cannes.', detail: 'En la punta de la Croisette.', cta: 'Reservar en Cannes', more: 'La evaluación en Cannes', maps: 'Cómo llegar' }
  },
  offer: {
    title: 'Una evaluación, luego controles.',
    items: [
      { key: 'bilan', name: 'Evaluación KŌMØ Motion', what: 'Las 14 mediciones, la revisión, tu pasaporte y tu programa de seis semanas.' },
      { key: 'controle', name: 'Control', what: 'Las mismas mediciones a las 6 o 12 semanas, tu evolución comparada y el programa ajustado.' }
    ],
    note: 'La misma evaluación en Mónaco y en Cannes. El precio se te indica con la confirmación; el pago se realiza en el lugar, el día de la evaluación.',
    cta: 'Reservar una evaluación'
  },
  founder: {
    title: 'Diseñado por un neurocirujano.',
    p1: 'El Dr. Renan Chapon pasó años en el quirófano, con pacientes cuya columna, nervios o equilibrio ya no resistían. Una pregunta no lo abandonó: ¿cuántos de ellos habrían llegado más tarde, o nunca, si alguien hubiera medido antes?',
    p2: 'KŌMØ Motion es su respuesta: medir pronto, con rigor, y hacer un seguimiento en el tiempo. Para decidir a partir de cifras, con el profesional que te acompaña.',
    name: 'Dr. Renan Chapon', role: 'Neurocirujano de columna, fundador de KŌMØ', portrait: 'Retrato del Dr. Renan Chapon'
  },
  faq: {
    title: 'Tus preguntas.',
    items: [
      ['¿Es una consulta médica?', 'No. KŌMØ Motion es una evaluación funcional del movimiento, realizada según un protocolo diseñado por un neurocirujano. No establece diagnósticos ni sustituye a tu médico, con quien puedes compartir tu pasaporte.'],
      ['¿Hay que ser deportista?', 'No. Las pruebas retoman gestos cotidianos: levantarse, mantenerse de pie, caminar. Cada prueba se adapta a ti y puede interrumpirse u omitirse si la seguridad lo exige.'],
      ['¿Cómo debo vestirme?', 'Con ropa cómoda en la que te muevas con facilidad y calzado plano. Llega cinco minutos antes.'],
      ['¿Cuándo y cómo se paga?', 'En el lugar, el día de la evaluación. No se pide ningún pago en línea.'],
      ['¿Qué pasa con mis datos?', 'Tus resultados se conservan en tu expediente KŌMØ PULSE; en los aparatos de medición se registran bajo un código. El lugar que te acoge solo los recibe con tu consentimiento por escrito. Para consultarlos, corregirlos o borrarlos, escribe a contact@komolongevity.com.'],
      ['¿Por qué volver a las 6 y 12 semanas?', 'Porque una sola medición no dice si algo cambia. Repetir las mismas pruebas, en las mismas condiciones, muestra lo que mejora de verdad, más allá del margen de error.'],
      ['¿Cómo modificar o cancelar?', 'Responde al correo de confirmación o escribe a contact@komolongevity.com.']
    ]
  },
  final: { title: '¿Y tú, en qué punto estás?', lead: '60 minutos para saberlo, en Mónaco o en Cannes.' },
  footer: {
    tagline: 'Medir, comprender y preservar el movimiento, a lo largo de la vida.',
    colBilan: 'La evaluación', colPlaces: 'Direcciones', colKomo: 'KŌMØ', colInfo: 'Información',
    measures: 'Las mediciones', science: 'La ciencia', timeline: 'Cómo funciona', offer: 'Servicios', book: 'Reservar',
    pulse: 'Mi espacio PULSE', pros: 'Profesionales', contact: 'Contacto',
    legal: 'Aviso legal', privacy: 'Privacidad', cookies: 'Cookies', terms: 'Condiciones de uso', medical: 'Información médica', cgv: 'Condiciones de venta',
    company: 'KŌMØ SAS, 45 boulevard de la Croisette, 06400 Cannes, Francia.',
    disclaimer: 'La evaluación KŌMØ Motion es una evaluación funcional. No constituye un diagnóstico médico.'
  },
  city: {
    monaco: { sub: 'Tu evaluación KŌMØ Motion en la Clinique HIRO, en Beausoleil, a las puertas de Mónaco.', placeTitle: 'El lugar',
      place: 'La Clinique HIRO acoge las evaluaciones KŌMØ Motion con cita previa. KŌMØ realiza allí sus mediciones con total independencia.',
      address: 'Dirección exacta y acceso enviados con la confirmación.', crossQ: '¿Más cerca de Cannes?', crossA: 'La misma evaluación te espera en la Maison Epigenetic, en Palm Beach.', crossLink: 'Ver Cannes' },
    cannes: { sub: 'Tu evaluación KŌMØ Motion en la Maison Epigenetic, en Palm Beach, en la punta de la Croisette.', placeTitle: 'El lugar',
      place: 'La Maison Epigenetic acoge las evaluaciones KŌMØ Motion con cita previa. KŌMØ realiza allí sus mediciones con total independencia.',
      address: 'Place Franklin-Roosevelt, 06400 Cannes.', crossQ: '¿Más cerca de Mónaco?', crossA: 'La misma evaluación te espera en la Clinique HIRO, en Beausoleil.', crossLink: 'Ver Mónaco' },
    facts: [['60 min', 'para la evaluación completa'], ['14', 'mediciones'], ['6', 'semanas de programa']],
    bilanTitle: 'La evaluación', bilan: 'Fuerza, equilibrio, potencia y marcha: 14 mediciones en 60 minutos, con plataformas de fuerza y dinamómetro, y después la revisión de tus resultados.', bilanLink: 'Todo sobre la evaluación',
    comeTitle: 'Antes de venir', come: 'Ropa cómoda y calzado plano. Llega cinco minutos antes; todo lo demás está en el lugar.',
    titleSr: 'Evaluación KŌMØ Motion en'
  },
  booking: {
    title: 'Reserva tu evaluación.',
    lead: 'Elige un lugar, un servicio y tu disponibilidad. Te responderemos para confirmar la cita.',
    s1: 'El lugar', s2: 'El servicio', s3: 'Tu disponibilidad', s4: 'Tus datos',
    monaco: ['Mónaco', 'Clinique HIRO, Beausoleil'], cannes: ['Cannes', 'Maison Epigenetic, Palm Beach'],
    bilan: ['Evaluación KŌMØ Motion', 'Primera evaluación completa'], controle: ['Control', 'Tras una primera evaluación'],
    date1: 'Fecha deseada', date2: 'Otra fecha posible', optional: '(opcional)', slot: 'Momento del día',
    slots: ['Indiferente', 'Mañana', 'Tarde', 'Última hora de la tarde'],
    first: 'Nombre', last: 'Apellidos', email: 'Correo electrónico', phone: 'Teléfono',
    consent: 'Entiendo que esta solicitud todavía no reserva la cita y no incluyo ninguna información médica.',
    submit: 'Enviar mi solicitud',
    help: 'Tu aplicación de correo se abre con la solicitud ya redactada: solo tienes que enviarla.',
    summary: 'Tu solicitud', place: 'Lugar', service: 'Servicio', duration: 'Duración', toChoose: 'Por elegir',
    payNote: 'El precio se te indica con la confirmación. Pago en el lugar, el día de la evaluación; sin pago en línea.',
    errors: { place: 'Elige un lugar.', service: 'Elige un servicio.', date: 'Indica una fecha a partir de hoy.', date2: 'Indica una fecha a partir de hoy o deja este campo vacío.', first: 'Indica tu nombre.', last: 'Indica tus apellidos.', email: 'Indica un correo válido, por ejemplo nombre@dominio.es.', consent: 'Marca esta casilla para enviar tu solicitud.' },
    doneTitle: 'Solo queda enviar el correo.',
    doneBody: 'Tu aplicación de correo se ha abierto con tu solicitud, dirigida a contact@komolongevity.com. Envíala y te responderemos para confirmar la cita.',
    doneOpen: 'Abrir el correo', doneCopy: 'Copiar la solicitud', doneCopied: 'Solicitud copiada', doneEdit: 'Modificar la solicitud',
    doneHelp: '¿No se ha abierto tu correo? Copia la solicitud y envíala a contact@komolongevity.com.',
    mail: {
      subject: 'Solicitud de cita KŌMØ Motion: {service}, {place}',
      hello: 'Hola:', intro: 'Me gustaría reservar una cita.',
      place: 'Lugar', service: 'Servicio', date1: 'Fecha deseada', date2: 'Otra fecha', slot: 'Momento', name: 'Nombre', email: 'Correo', phone: 'Teléfono',
      none: 'No indicado', outro: 'Gracias por confirmarme la disponibilidad.', bye: 'Un saludo,'
    },
    dateLocale: 'es-ES'
  }
};

// Typographie française : espaces insécables avant : ; ? ! € et entre un nombre et son unité.
function frTypo(value) {
  if (typeof value === 'string') {
    return value
      .replace(/ ([:])/g, ' $1')
      .replace(/ ([;?!])/g, ' $1')
      .replace(/(\d) (€|min|mm|cm|N|s|m\/s|semaines|minutes|mesures|secondes)\b/g, '$1 $2')
      .replace(/(\d) €/g, '$1 €')
      .replace(/(\d) %/g, '$1 %')
      .replace(/(\d) (°)/g, '$1$2');
  }
  if (Array.isArray(value)) return value.map(frTypo);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, frTypo(v)]));
  return value;
}
function numTypo(value) {
  // EN / ES : espace insécable entre un nombre et son unité.
  if (typeof value === 'string') return value.replace(/(\d) (€|min|mm|cm|N|s|m\/s|minutes|minutos|weeks|semanas|seconds|segundos)\b/g, '$1 $2').replace(/(\d) €/g, '$1 €').replace(/(\d) %/g, '$1 %');
  if (Array.isArray(value)) return value.map(numTypo);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, numTypo(v)]));
  return value;
}

export const T = { fr: frTypo(fr), en: numTypo(en), es: numTypo(es) };
