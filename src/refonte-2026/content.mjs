// KŌMØ Motion — contenus de la refonte (FR, EN, ES).
// Sources : protocole PULSE KOMO_MOTION_V4 (consultation Longévité clé en main, parcours par défaut), offres :
// consultation 90 min, contrôle 60 min, option Performance 60 min sur demande ; aucun tarif affiché sur le site, lieux : Clinique HIRO (Beausoleil, Monaco) et Maison Epigenetic (Palm Beach, Cannes).
// Règles éditoriales : pas de diagnostic, pas de promesse, pas de score composite ni d'« âge » du mouvement.

import { stepsForTrack, DEFAULT_TRACK } from '../../pulse-v14-src/motion-protocol.mjs';

export const ORIGIN = 'https://komolongevity.com';
export const EMAIL = 'contact@komolongevity.com';
export const PULSE_URL = 'https://pulse.komolongevity.com/';
export const DENTAL_URL = { fr: '/fr/dental/', en: '/dental/', es: '/es/dental/' };
// Nombre de mesures : lu dans le protocole PULSE, pour que le site ne puisse pas s'en écarter.
export const N_MEASURES = stepsForTrack(DEFAULT_TRACK).length;
export const DURATIONS = { bilan: 90, controle: 60 };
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
    homeTitle: 'Consultation longévité à Monaco et Cannes : cœur, peau, équilibre, force, marche | KŌMØ',
    homeDesc: 'En 90 minutes : bilan sanguin relu, tension, composition corporelle, peau, posture, équilibre, force et marche, avec la caméra 3D HumanTrak, le dynamomètre et le VISIA. À Monaco et à Cannes.',
    bookTitle: 'Réserver une consultation KŌMØ Longévité — Monaco ou Cannes',
    bookDesc: 'Demandez votre créneau pour une consultation Longévité (90 min) ou un contrôle (60 min), à Monaco ou à Cannes.',
    monacoTitle: 'Consultation KŌMØ Longévité à Monaco — Clinique HIRO, Beausoleil',
    monacoDesc: `Votre consultation KŌMØ Longévité à la Clinique HIRO, aux portes de Monaco : ${N_MEASURES} mesures en 90 minutes.`,
    cannesTitle: 'Consultation KŌMØ Longévité à Cannes — Maison Epigenetic, Palm Beach',
    cannesDesc: `Votre consultation KŌMØ Longévité à la Maison Epigenetic, Palm Beach, Cannes : ${N_MEASURES} mesures en 90 minutes.`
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
    lead: 'Marcher d’un bon pas, porter vos valises, rester sûr de vos appuis. En 90 minutes, du bilan sanguin à la marche, vous savez où vous en êtes et ce qu’il faut travailler.',
    cta: 'Réserver ma consultation',
    more: 'Comment ça se passe',
    eyebrow: 'Consultation longévité · Monaco · Cannes',
    fig: 'Fig. 01 — Équilibre debout',
    cond: 'Debout, yeux fermés, 30 s',
    live: 'En direct',
    ml: 'Médio-latéral', ap: 'Antéro-postérieur',
    ellipse: 'Ellipse de confiance à 95 %',
    read: { t: 'Temps', area: 'Surface 95 %', vel: 'Vitesse moyenne', load: 'Appui G / D' },
    caption: 'Les oscillations d’une personne debout, les yeux fermés : des écarts de quelques millimètres, invisibles à l’œil.',
    illus: 'Tracé d’illustration, simulé dans votre navigateur.',
    canvasLabel: 'Animation : tracé du centre de pression d’une personne debout, qui oscille légèrement, avec son ellipse de confiance à 95 % et ses déplacements médio-latéral et antéro-postérieur.'
  },
  specs: [
    [`${N_MEASURES}`, 'mesures, du bilan sanguin à la marche'],
    ['5', 'domaines : cœur et métabolisme, peau, équilibre, force, marche'],
    ['90', 'minutes, résultats compris'],
    ['0 · 6 · 12', 'semaines : trois rendez-vous pour suivre votre évolution']
  ],
  ribbon: [['Cœur', 'Peau', 'Équilibre', 'Force', 'Marche'], ['90 minutes', `${N_MEASURES} mesures`, 'Monaco', 'Cannes']],
  statement: 'Vous ne le sentez pas venir. Avec les années, la force, l’équilibre et la vitesse de marche baissent sans bruit, jusqu’au jour où l’escalier paraît plus long et le pas moins sûr. Mesurer tôt, c’est le voir avant de le sentir.',
  evo: {
    eyebrow: 'Prologue',
    chapters: ['Chapitre 1 · L’espèce', 'Chapitre 2 · Une vie'],
    axis: ['L’espèce · 7 millions d’années', 'Une vie'],
    title: 'Sept millions d’années pour apprendre à marcher.',
    title2: 'Maintenant, il faut apprendre à ne pas perdre sa mobilité.',
    fig: 'Fig. 00 — Locomotion et cône d’économie (J. Dubousset), vue sagittale. Cinématique simulée, valeurs illustratives.',
    unit: 'ans', age: 'ans', now: 'aujourd’hui', speed: 'Vitesse de marche', cadence: 'Cadence', cadenceUnit: 'pas/min', scroll: 'Faites défiler', skip: 'Passer l’introduction',
    cone: 'Cône d’économie', states: ['Centré', 'En limite', 'Hors du cône'], effort: 'Effort pour tenir debout',
    lineup: ['−7 Ma', '−3,2 Ma', '−300 000', '75 ans · sans suivi', '75 ans · mesuré, entraîné'],
    stages: [
      { label: '−7 Ma', when: 'Il y a 7 millions d’années', title: 'Sur quatre appuis', text: 'Nos lointains ancêtres avancent sur les jambes et sur les mains, comme les chimpanzés aujourd’hui.' },
      { label: '−3,2 Ma', when: 'Il y a 3,2 millions d’années', title: 'Debout', text: 'Lucy se redresse : un bassin de marcheuse, des bras encore longs. Les mains sont libres, tout change.' },
      { label: '−300 000', when: 'Il y a 300 000 ans', title: 'La marche humaine', text: 'Homo sapiens marche droit, loin et sans effort. Une mécanique affinée pendant des millions d’années, que chaque enfant réapprend vers un an.' },
      { label: '30 ans', when: 'Une vie · 30 ans', title: 'Au centre du cône', text: 'Debout, la tête oscille sans cesse au-dessus des pieds, dans un cône invisible : le cône d’économie, décrit par le chirurgien Jean Dubousset. Tant qu’elle reste au centre, tenir debout et marcher ne coûtent presque rien.' },
      { label: '50 ans', when: 'Une vie · 50 ans', title: 'Le recul silencieux', text: 'La masse musculaire baisse d’environ 1 % par an. Le pas raccourcit, la tête avance, les oscillations s’élargissent. On ne sent encore rien.' },
      { label: '75 ans', when: 'Une vie · 75 ans, sans suivi', title: 'Hors du cône', text: 'Le dos se voûte et la tête passe devant les pieds. Hors du cône, les muscles travaillent en permanence pour ne pas tomber : la marche ralentit, fatigue, et chaque pas devient un risque de chute.' },
      { label: 'Aujourd’hui', when: 'Aujourd’hui', title: 'Mesurer pour rester dans le cône', text: 'Force, équilibre, posture et vitesse de marche : nous mesurons ce qui vous tient debout, comme Marey décomposait la marche en 1882. Ce qui se mesure se travaille, à tout âge.' },
      { label: '', when: 'Deux trajectoires', title: 'On a appris à marcher. Apprenons à ne pas perdre notre mobilité.', text: 'Le déclin n’est pas une fatalité : la force et l’équilibre se travaillent à tout âge. Encore faut-il le voir à temps.' }
    ]
  },
  photo: { alt: 'Une femme marche sur une terrasse face à la Méditerranée.', caption: 'Mesurer aujourd’hui, pour continuer à avancer.', hud: 'Vitesse de marche', hudNote: 'Exemple' },
  measures: {
    title: 'mesures, du bilan sanguin à la marche.',
    lead: 'Cœur, peau, posture, équilibre, force et marche, en une seule consultation : la caméra 3D HumanTrak, le dynamomètre VALD DynaMo et l’analyseur de peau Canfield VISIA, des instruments de clinique et de laboratoire.',
    foot: 'Vos résultats sont situés face aux repères publiés quand ils existent, sinon suivis d’une séance à l’autre. Les valeurs affichées sont des exemples.',
    figs: [
      'Fig. 02 — Cœur et métabolisme',
      'Fig. 03 — Peau, centiles pour l’âge',
      'Fig. 04 — Équilibre et mobilité',
      'Fig. 05 — Force',
      'Fig. 06 — Vitesse de marche sur 4 m'
    ],
    asym: 'Écart',
    asymRule: 'Repère : écart gauche-droite ≤ 10 %',
    left: 'Gauche',
    right: 'Droite',
    panels: [
      {
        key: 'bio',
        title: 'Le cœur et le métabolisme, en clair.',
        body: 'Votre prise de sang, faite en laboratoire avant la consultation, est relue avec vous : lipides, glycémie, inflammation, vitamines. Nous prenons votre tension et votre pouls au repos, puis votre composition corporelle et votre tour de taille.',
        meta: 'Compte rendu du laboratoire, tensiomètre validé, balance à impédance. Trois mesures.'
      },
      {
        key: 'skin',
        title: 'Votre peau, comparée à votre âge.',
        body: 'Trois photos du visage, en lumière standard, polarisée et UV. Le VISIA compare taches, rides, texture, pores et rougeurs à ceux des personnes de votre âge. Les images restent dans l’appareil, sous un code.',
        meta: 'Canfield VISIA. Une mesure, huit indicateurs.'
      },
      {
        key: 'balance',
        title: 'Rester sûr de vos pas.',
        body: 'Sur un ponton, un sentier ou un trottoir mouillé, l’équilibre se joue au millimètre. Face à la caméra 3D, sans capteur sur vous : votre posture, l’appui sur chaque pied jusqu’à 30 secondes, les pieds alignés, la souplesse des chevilles et un squat.',
        meta: 'Caméra 3D HumanTrak. Six mesures.'
      },
      {
        key: 'force',
        title: 'Porter, pousser, vous relever.',
        body: 'Vos valises, vos courses, un enfant dans les bras : tout commence par la force. Votre poigne au dynamomètre, à gauche et à droite, puis vos levers de chaise : cinq le plus vite possible, et le plus grand nombre en 30 secondes.',
        meta: 'Dynamomètre VALD DynaMo et chronomètre. Trois mesures.'
      },
      {
        key: 'gait',
        title: 'Marcher d’un bon pas.',
        body: 'Traverser au feu vert, suivre le rythme des autres. Votre vitesse sur quatre mètres, à allure habituelle puis rapide, l’aller-retour chronométré du Timed Up and Go, et votre pas analysé par la caméra 3D.',
        meta: 'Couloir balisé, chronomètre et HumanTrak. Trois mesures.'
      }
    ],
    bio: {
      tool: 'Laboratoire · tensiomètre · balance',
      rows: [
        ['Tension au repos', '124/78', 'mmHg', 'Repère : moins de 140/90 · ESH 2023'],
        ['Tour de taille', '84', 'cm', 'Repère : moins de 94 cm chez l’homme, 80 cm chez la femme · FID'],
        ['Hémoglobine glyquée', '5,4', '%', 'Repère : moins de 5,7 %'],
        ['Masse musculaire', '31,8', 'kg', 'Suivie d’une séance à l’autre']
      ]
    },
    skin: {
      tool: 'Canfield VISIA',
      note: 'Centile pour votre âge, de 0 à 99 : plus il est haut, mieux c’est.',
      rows: [['Taches', 62], ['Rides', 48], ['Texture', 71], ['Pores', 55], ['Zones rouges', 39], ['Taches UV', 44]]
    },
    balance: {
      tool: 'HumanTrak · caméra 3D',
      rows: [['Appui sur un pied, en s', 30, 24, 30], ['Dorsiflexion de cheville, en °', 41, 38, 50]],
      stats: [['10 s', 'pieds alignés'], ['1,2°', 'inclinaison du bassin']]
    },
    force: {
      tool: 'VALD DynaMo · chronomètre',
      rows: [['Préhension, en N', 312, 338, 400]],
      stats: [['9,8 s', '5 levers de chaise'], ['16', 'levers en 30 s']]
    },
    gaitLow: 'Performance basse ≤ 0,8 m/s · EWGSOP2',
    gaitRef: 'Repère 1,0 m/s · AWGS 2019',
    gaitScale: 'Vitesse de marche, en m/s',
    gaitUnit: 'm/s',
    gaitLabel: 'Vitesse de marche, meilleur passage',
    m: 'm'
  },
  timeline: {
    title: 'Votre consultation, en quatre temps.',
    lead: 'Le même déroulé à chaque séance, pour que vos chiffres d’aujourd’hui se comparent à ceux de demain.',
    scale: ['0', '15', '75', '90 min'],
    steps: [
      {
        t: 'Accueil',
        d: '15 min',
        b: 'Vos objectifs, votre contexte et quelques questions de sécurité. Vous donnez votre consentement ; nous relisons votre bilan sanguin et prenons votre tension.'
      },
      {
        t: 'Mesures',
        d: '60 min',
        b: 'Composition corporelle et peau d’abord, puis posture et équilibre devant la caméra 3D, la force de la main, les levers de chaise et la marche. Chaque test peut être interrompu.'
      },
      { t: 'Restitution', d: '15 min', b: 'Nous lisons vos résultats ensemble et fixons trois priorités.' },
      {
        t: 'Ensuite',
        d: '6 et 12 sem.',
        b: 'Votre passeport arrive par e-mail, avec un programme de six semaines. Puis deux contrôles, pour mesurer l’évolution.'
      }
    ]
  },
  passport: {
    title: 'Vous repartez avec vos chiffres.',
    body: 'Votre passeport KŌMØ Motion arrive par un lien personnel : vos résultats, vos priorités et votre programme, à garder et à partager avec qui vous voulez.',
    list: ['Chaque mesure avec son unité, à gauche et à droite.', 'Vos résultats situés par rapport à des repères publiés.', 'Trois priorités claires.', 'Un programme de six semaines.'],
    note: 'La consultation décrit ce que vous réalisez le jour du test. Elle ne pose pas de diagnostic : une valeur à surveiller vous est signalée, pour en parler à votre médecin.',
    card: {
      title: 'Passeport KŌMØ Longévité', sub: 'Consultation initiale, exemple', ref: 'Réf. KM-0417', asym: 'Écart',
      rows: [
        ['Vitesse de marche', '', '1,24', 'm/s'],
        ['Tension au repos', '', '124/78', 'mmHg'],
        ['Préhension, en N', 'G 312', '338', 'D'],
        ['Appui sur un pied, en s', 'G 30', '24', 'D'],
        ['Peau, texture', '', '71', 'centile']
      ],
      prio: 'Vos priorités', prios: ['Équilibre sur le pied droit', 'Force des jambes au lever de chaise', 'Tour de taille'],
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
    title: 'Pourquoi ces capacités comptent.',
    lead: 'La recherche les relie, plus que toute autre mesure, à une vie longue et autonome. Voici quelques-uns des travaux sur lesquels repose votre bilan.',
    items: [
      { tag: 'Marche', fig: '−12 %', text: 'de risque de décès pour chaque 0,1 m/s de vitesse de marche en plus.', who: '34 485 personnes de 65 ans et plus, neuf cohortes.', ref: 1 },
      { tag: 'Équilibre', fig: '+84 %', text: 'de risque de décès, sur environ sept ans, chez les personnes qui ne tenaient pas 10 secondes sur un pied.', who: '1 702 personnes de 51 à 75 ans.', ref: 2 },
      { tag: 'Puissance', fig: '2,6 · 2,1', unit: 'W/kg', text: 'seuils de puissance au lever de chaise, chez l’homme et chez la femme, sous lesquels les limitations de mobilité étaient plus fréquentes.', who: 'Puissance estimée à partir du lever de chaise.', ref: 3 },
      { tag: 'Agir', fig: '−¼', text: 'de chutes, environ, avec des programmes d’exercice d’équilibre et de renforcement.', who: 'Revue Cochrane d’essais randomisés.', ref: 4 }
    ],
    note: 'Ces chiffres décrivent des associations observées dans de grandes populations. Ils ne prédisent pas un parcours individuel, et la consultation KŌMØ Longévité ne pose pas de diagnostic.',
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
      ['Instrumenté', 'Caméra 3D, dynamomètre, tensiomètre et VISIA : des degrés, des newtons et des secondes, pas une estimation à l’œil.'],
      ['Bilatéral', 'Chaque côté est mesuré, puis comparé à l’autre. Un écart de plus de 10 % est signalé.'],
      ['Situé', 'Vos résultats sont placés face aux repères publiés quand ils existent ; sinon, suivis d’une séance à l’autre.'],
      ['Significatif', 'Un changement ne compte que s’il dépasse la marge d’erreur de la mesure.'],
      ['Protégé', 'Dans les appareils, vos résultats sont enregistrés sous un code. Le lieu ne les reçoit qu’avec votre accord écrit.']
    ]
  },
  venues: {
    title: 'Deux adresses sur la Riviera.',
    lead: 'Monaco ou Cannes : la même consultation, le même protocole, au plus près de chez vous.',
    note: 'KŌMØ réalise ses bilans en toute indépendance dans les lieux qui l’accueillent. Le lieu ne reçoit vos résultats qu’avec votre accord écrit.',
    nice: 'Nice', sea: 'Méditerranée',
    monaco: { coords: '43,74° N · 7,42° E', city: 'Monaco', name: 'Clinique HIRO', place: 'Beausoleil, aux portes de Monaco.', detail: 'Adresse exacte et accès envoyés avec la confirmation.', cta: 'Réserver à Monaco', more: 'La consultation à Monaco' },
    cannes: { coords: '43,54° N · 7,03° E', city: 'Cannes', name: 'Maison Epigenetic', place: 'Palm Beach, place Franklin-Roosevelt, 06400 Cannes.', detail: 'Sur la pointe de la Croisette.', cta: 'Réserver à Cannes', more: 'La consultation à Cannes', maps: 'Itinéraire' }
  },
  offer: {
    title: 'Une consultation, puis des contrôles.',
    items: [
      {
        key: 'bilan',
        name: 'Consultation Longévité',
        what: `Les ${N_MEASURES} mesures, votre bilan sanguin relu avec vous, la restitution, votre passeport et votre programme de six semaines.`
      },
      { key: 'controle', name: 'Contrôle', what: 'Les mêmes mesures à 6 ou 12 semaines, votre évolution comparée et le programme ajusté.' }
    ],
    note: 'La même consultation à Monaco et à Cannes. Sportif ? L’option Performance (60 min, force complète, plateformes de force et sauts) se demande à la réservation. Le tarif vous est communiqué avec la confirmation ; le règlement se fait sur place.',
    cta: 'Réserver une consultation'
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
      [
        'Est-ce une consultation médicale ?',
        'Non. La consultation KŌMØ Longévité est un bilan de prévention, réalisé selon un protocole conçu par un neurochirurgien. Elle ne pose pas de diagnostic et ne remplace pas votre médecin : une valeur à surveiller vous est signalée, et vous pouvez lui partager votre passeport.'
      ],
      [
        'Faut-il une prise de sang ?',
        'C’est préférable : faites-la à jeun en laboratoire dans le mois qui précède, sur prescription de votre médecin, et apportez le compte rendu. Les analyses que nous relisons : bilan lipidique avec ApoB et Lp(a), glycémie, HbA1c et insuline à jeun, CRP ultrasensible, ferritine, vitamines D et B12, homocystéine, TSH, créatinine et DFG, ALAT, gamma-GT, acide urique et hémoglobine. Sans prise de sang, la consultation a lieu sans la partie biologie, que vous pourrez ajouter ensuite.'
      ],
      [
        'Faut-il être sportif ?',
        'Non. Les tests reprennent des gestes du quotidien : se lever, tenir debout, marcher. Chaque test est adapté à vos capacités, et il peut être interrompu ou non réalisé si la sécurité l’exige.'
      ],
      [
        'Comment m’habiller ?',
        'Une tenue souple dans laquelle vous bougez facilement, des chaussures plates, et le visage sans maquillage pour l’analyse de la peau. Prévoyez d’arriver cinq minutes en avance.'
      ],
      ['Quand et comment payer ?', 'Sur place, le jour de la consultation. Aucun paiement n’est demandé en ligne.'],
      [
        'Que deviennent mes données ?',
        'Vos résultats sont conservés dans votre dossier KŌMØ PULSE ; dans les appareils de mesure, ils sont enregistrés sous un code, et les photos du visage restent dans le VISIA. Le lieu qui vous accueille ne reçoit vos résultats qu’avec votre accord écrit. Pour y accéder, les corriger ou les faire effacer, écrivez à contact@komolongevity.com.'
      ],
      [
        'Pourquoi revenir à 6 et 12 semaines ?',
        'Parce qu’une seule mesure ne dit pas si quelque chose change. Refaire les mêmes tests, dans les mêmes conditions, montre ce qui progresse vraiment, au-delà de la marge d’erreur.'
      ],
      ['Comment modifier ou annuler ?', 'Répondez simplement à l’e-mail de confirmation, ou écrivez à contact@komolongevity.com.']
    ]
  },
  final: { title: 'Et vous, où en êtes-vous ?', lead: '90 minutes pour le savoir, à Monaco ou à Cannes.' },
  footer: {
    tagline: 'Mesurer, comprendre et préserver le mouvement, tout au long de la vie.',
    colBilan: 'Le bilan', colPlaces: 'Adresses', colKomo: 'KŌMØ', colInfo: 'Informations',
    measures: 'Les mesures', science: 'La science', timeline: 'Le déroulé', offer: 'Prestations', book: 'Réserver',
    pulse: 'Mon espace PULSE', pros: 'Professionnels', contact: 'Contact',
    legal: 'Mentions légales', privacy: 'Confidentialité', cookies: 'Cookies', terms: 'Conditions d’utilisation', medical: 'Informations médicales', cgv: 'Conditions générales de vente',
    company: 'KŌMØ SAS, 45 boulevard de la Croisette, 06400 Cannes.',
    disclaimer: 'La consultation KŌMØ Longévité est un bilan de prévention. Elle ne constitue pas un diagnostic médical.'
  },
  city: {
    monaco: { sub: 'Votre consultation KŌMØ Longévité à la Clinique HIRO, à Beausoleil, aux portes de Monaco.', placeTitle: 'Le lieu',
      place: 'La Clinique HIRO accueille les consultations KŌMØ Longévité sur rendez-vous. KŌMØ y réalise ses mesures en toute indépendance.',
      address: 'Adresse exacte et accès envoyés avec la confirmation.', crossQ: 'Plus près de Cannes ?', crossA: 'La même consultation vous attend à la Maison Epigenetic, à Palm Beach.', crossLink: 'Voir Cannes' },
    cannes: { sub: 'Votre consultation KŌMØ Longévité à la Maison Epigenetic, à Palm Beach, sur la pointe de la Croisette.', placeTitle: 'Le lieu',
      place: 'La Maison Epigenetic accueille les consultations KŌMØ Longévité sur rendez-vous. KŌMØ y réalise ses mesures en toute indépendance.',
      address: 'Place Franklin-Roosevelt, 06400 Cannes.', crossQ: 'Plus près de Monaco ?', crossA: 'La même consultation vous attend à la Clinique HIRO, à Beausoleil.', crossLink: 'Voir Monaco' },
    facts: [['90 min', 'pour la consultation complète'], [`${N_MEASURES}`, 'mesures'], ['6', 'semaines de programme']],
    bilanTitle: 'La consultation', bilan: `Bilan sanguin relu, tension, composition corporelle, peau, posture, équilibre, force et marche : ${N_MEASURES} mesures en 90 minutes, puis la lecture de vos résultats.`, bilanLink: 'Tout savoir sur la consultation',
    comeTitle: 'Pour venir', come: 'Une tenue souple, des chaussures plates, le visage sans maquillage et le compte rendu de votre prise de sang. Arrivez cinq minutes en avance ; le reste est sur place.',
    titleSr: 'Consultation KŌMØ Longévité à'
  },
  booking: {
    title: 'Réserver votre consultation.',
    lead: 'Choisissez un lieu, une prestation et vos disponibilités. Nous vous répondons pour confirmer le créneau.',
    s1: 'Le lieu', s2: 'La prestation', s3: 'Vos disponibilités', s4: 'Vos coordonnées',
    monaco: ['Monaco', 'Clinique HIRO, Beausoleil'], cannes: ['Cannes', 'Maison Epigenetic, Palm Beach'],
    bilan: ['Consultation Longévité', 'Première consultation complète'], controle: ['Contrôle', 'Après un premier bilan'],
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
    homeTitle: 'Longevity consultation in Monaco and Cannes: heart, skin, balance, strength, gait | KŌMØ',
    homeDesc: 'In 90 minutes: your blood test reviewed, blood pressure, body composition, skin, posture, balance, strength and gait, with the HumanTrak 3D camera, a dynamometer and VISIA. In Monaco and Cannes.',
    bookTitle: 'Book a KŌMØ Longevity consultation — Monaco or Cannes',
    bookDesc: 'Request a slot for a Longevity consultation (90 min) or a follow-up (60 min), in Monaco or Cannes.',
    monacoTitle: 'KŌMØ Longevity consultation in Monaco — Clinique HIRO, Beausoleil',
    monacoDesc: `Your KŌMØ Longevity consultation at Clinique HIRO, on the doorstep of Monaco: ${N_MEASURES} measurements in 90 minutes.`,
    cannesTitle: 'KŌMØ Longevity consultation in Cannes — Maison Epigenetic, Palm Beach',
    cannesDesc: `Your KŌMØ Longevity consultation at Maison Epigenetic, Palm Beach, Cannes: ${N_MEASURES} measurements in 90 minutes.`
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
    lead: 'Walking at a good pace, carrying your bags, staying sure on your feet. In 90 minutes, from blood test to gait, you know where you stand and what to work on.',
    cta: 'Book my consultation',
    more: 'How it works',
    eyebrow: 'Longevity consultation · Monaco · Cannes',
    fig: 'Fig. 01 — Standing balance',
    cond: 'Standing, eyes closed, 30 s',
    live: 'Live',
    ml: 'Mediolateral', ap: 'Anteroposterior',
    ellipse: '95% confidence ellipse',
    read: { t: 'Time', area: '95% area', vel: 'Mean velocity', load: 'Load L / R' },
    caption: 'The sway of a person standing with eyes closed: shifts of a few millimetres, invisible to the eye.',
    illus: 'Illustrative trace, simulated in your browser.',
    canvasLabel: 'Animation: the centre-of-pressure trace of a person standing still, swaying slightly, with its 95% confidence ellipse and its mediolateral and anteroposterior displacement.'
  },
  specs: [
    [`${N_MEASURES}`, 'measurements, from blood test to gait'],
    ['5', 'areas: heart and metabolism, skin, balance, strength, gait'],
    ['90', 'minutes, results included'],
    ['0 · 6 · 12', 'weeks: three visits to track change over time']
  ],
  ribbon: [['Heart', 'Skin', 'Balance', 'Strength', 'Gait'], ['90 minutes', `${N_MEASURES} measurements`, 'Monaco', 'Cannes']],
  statement: 'You don’t feel it coming. With the years, strength, balance and walking speed decline quietly, until the day the stairs feel longer and your step less certain. Measuring early means seeing it before you feel it.',
  evo: {
    eyebrow: 'Prologue',
    chapters: ['Chapter 1 · The species', 'Chapter 2 · A lifetime'],
    axis: ['The species · 7 million years', 'A lifetime'],
    title: 'Seven million years to learn to walk.',
    title2: 'Now we have to learn not to lose our mobility.',
    fig: 'Fig. 00 — Locomotion and cone of economy (J. Dubousset), sagittal view. Simulated kinematics, illustrative values.',
    unit: 'years ago', age: 'years old', now: 'today', speed: 'Walking speed', cadence: 'Cadence', cadenceUnit: 'steps/min', scroll: 'Scroll', skip: 'Skip the intro',
    cone: 'Cone of economy', states: ['Centred', 'At the edge', 'Outside the cone'], effort: 'Effort to stay upright',
    lineup: ['−7 Ma', '−3.2 Ma', '−300,000', '75 · no follow-up', '75 · measured, trained'],
    stages: [
      { label: '−7 Ma', when: '7 million years ago', title: 'On four limbs', text: 'Our distant ancestors move on their legs and hands, like chimpanzees today.' },
      { label: '−3.2 Ma', when: '3.2 million years ago', title: 'Upright', text: 'Lucy stands up: a walker’s pelvis, arms still long. The hands are free, and everything changes.' },
      { label: '−300,000', when: '300,000 years ago', title: 'Human walking', text: 'Homo sapiens walks upright, far and with little effort. A mechanism refined over millions of years, which every child learns again at around one.' },
      { label: 'Age 30', when: 'A lifetime · age 30', title: 'At the centre of the cone', text: 'Standing, the head constantly sways above the feet within an invisible cone: the cone of economy, described by the surgeon Jean Dubousset. As long as it stays at the centre, standing and walking cost almost nothing.' },
      { label: 'Age 50', when: 'A lifetime · age 50', title: 'The silent decline', text: 'Muscle mass falls by about 1% a year. The step shortens, the head moves forward, the sway widens. You don’t feel anything yet.' },
      { label: 'Age 75', when: 'A lifetime · age 75, no follow-up', title: 'Outside the cone', text: 'The back rounds and the head moves in front of the feet. Outside the cone, the muscles work all the time to avoid falling: walking slows, tires, and every step becomes a fall risk.' },
      { label: 'Today', when: 'Today', title: 'Measure to stay in the cone', text: 'Strength, balance, posture and walking speed: we measure what keeps you upright, just as Marey broke down walking in 1882. What can be measured can be trained, at any age.' },
      { label: '', when: 'Two trajectories', title: 'We learned to walk. Now let’s learn not to lose our mobility.', text: 'Decline is not inevitable: strength and balance can be trained at any age. You just need to see it in time.' }
    ]
  },
  photo: { alt: 'A woman walks along a terrace overlooking the Mediterranean.', caption: 'Measure today, to keep moving forward.', hud: 'Walking speed', hudNote: 'Example' },
  measures: {
    title: 'measurements, from blood test to gait.',
    lead: 'Heart, skin, posture, balance, strength and gait, in a single consultation: the HumanTrak 3D camera, the VALD DynaMo dynamometer and the Canfield VISIA skin analyser, clinical and laboratory instruments.',
    foot: 'Your results are placed against published reference values when they exist, and otherwise followed from one session to the next. The values shown are examples.',
    figs: [
      'Fig. 02 — Heart and metabolism',
      'Fig. 03 — Skin, percentiles for age',
      'Fig. 04 — Balance and mobility',
      'Fig. 05 — Strength',
      'Fig. 06 — Walking speed over 4 m'
    ],
    asym: 'Gap',
    asymRule: 'Reference: left-right gap ≤ 10%',
    left: 'Left',
    right: 'Right',
    panels: [
      {
        key: 'bio',
        title: 'Heart and metabolism, made clear.',
        body: 'Your blood test, done at a laboratory before the consultation, is reviewed with you: lipids, blood sugar, inflammation, vitamins. We take your resting blood pressure and pulse, then your body composition and waist.',
        meta: 'Laboratory report, validated blood-pressure monitor, impedance scale. Three measurements.'
      },
      {
        key: 'skin',
        title: 'Your skin, compared with your age.',
        body: 'Three photos of the face, in standard, polarised and UV light. VISIA compares spots, wrinkles, texture, pores and redness with people of your age. The images stay in the device, under a code.',
        meta: 'Canfield VISIA. One measurement, eight indicators.'
      },
      {
        key: 'balance',
        title: 'Stay sure on your feet.',
        body: 'On a jetty, a trail or a wet pavement, balance is a matter of millimetres. In front of the 3D camera, with no sensors on you: your posture, standing on each foot for up to 30 seconds, feet in line, ankle flexibility and a squat.',
        meta: 'HumanTrak 3D camera. Six measurements.'
      },
      {
        key: 'force',
        title: 'Carry, push, get back up.',
        body: 'Your suitcases, your shopping, a child in your arms: it all starts with strength. Your grip on the dynamometer, left and right, then chair rises: five as fast as you can, and as many as possible in 30 seconds.',
        meta: 'VALD DynaMo dynamometer and stopwatch. Three measurements.'
      },
      {
        key: 'gait',
        title: 'Walk at a good pace.',
        body: 'Crossing before the lights change, keeping up with others. Your speed over four metres, at usual then fast pace, the timed Up and Go, and your stride analysed by the 3D camera.',
        meta: 'Marked corridor, stopwatch and HumanTrak. Three measurements.'
      }
    ],
    bio: {
      tool: 'Laboratory · BP monitor · scale',
      rows: [
        ['Resting blood pressure', '124/78', 'mmHg', 'Reference: below 140/90 · ESH 2023'],
        ['Waist', '84', 'cm', 'Reference: below 94 cm in men, 80 cm in women · IDF'],
        ['HbA1c', '5.4', '%', 'Reference: below 5.7%'],
        ['Muscle mass', '31.8', 'kg', 'Followed from one session to the next']
      ]
    },
    skin: {
      tool: 'Canfield VISIA',
      note: 'Percentile for your age, from 0 to 99: the higher, the better.',
      rows: [['Spots', 62], ['Wrinkles', 48], ['Texture', 71], ['Pores', 55], ['Red areas', 39], ['UV spots', 44]]
    },
    balance: {
      tool: 'HumanTrak · 3D camera',
      rows: [['Single-leg stance, in s', 30, 24, 30], ['Ankle dorsiflexion, in °', 41, 38, 50]],
      stats: [['10 s', 'feet in line'], ['1.2°', 'pelvic tilt']]
    },
    force: {
      tool: 'VALD DynaMo · stopwatch',
      rows: [['Grip, in N', 312, 338, 400]],
      stats: [['9.8 s', '5 chair rises'], ['16', 'rises in 30 s']]
    },
    gaitLow: 'Low performance ≤ 0.8 m/s · EWGSOP2',
    gaitRef: 'Reference 1.0 m/s · AWGS 2019',
    gaitScale: 'Walking speed, in m/s',
    gaitUnit: 'm/s',
    gaitLabel: 'Walking speed, best pass',
    m: 'm'
  },
  timeline: {
    title: 'Your consultation, in four steps.',
    lead: 'The same sequence at every session, so today’s figures can be compared with tomorrow’s.',
    scale: ['0', '15', '75', '90 min'],
    steps: [
      {
        t: 'Welcome',
        d: '15 min',
        b: 'Your goals, your context and a few safety questions. You give your consent; we review your blood test and take your blood pressure.'
      },
      {
        t: 'Measurements',
        d: '60 min',
        b: 'Body composition and skin first, then posture and balance in front of the 3D camera, grip strength, chair rises and walking. Any test can be stopped.'
      },
      { t: 'Review', d: '15 min', b: 'We go through your results together and set three priorities.' },
      {
        t: 'Afterwards',
        d: '6 and 12 wks',
        b: 'Your passport arrives by email, with a six-week programme. Then two follow-ups, to measure the change.'
      }
    ]
  },
  passport: {
    title: 'You leave with your figures.',
    body: 'Your KŌMØ Motion passport arrives through a personal link: your results, your priorities and your programme, to keep and to share with whomever you choose.',
    list: ['Every measurement with its unit, left and right.', 'Your results placed against published reference values.', 'Three clear priorities.', 'A six-week programme.'],
    note: 'The consultation describes what you do on the day of the test. It does not make a diagnosis: any value worth watching is pointed out, so you can discuss it with your doctor.',
    card: {
      title: 'KŌMØ Longevity passport', sub: 'Initial consultation, example', ref: 'Ref. KM-0417', asym: 'Gap',
      rows: [
        ['Walking speed', '', '1.24', 'm/s'],
        ['Resting blood pressure', '', '124/78', 'mmHg'],
        ['Grip, in N', 'L 312', '338', 'R'],
        ['Single-leg stance, in s', 'L 30', '24', 'R'],
        ['Skin, texture', '', '71', 'percentile']
      ],
      prio: 'Your priorities', prios: ['Balance on the right foot', 'Leg strength in chair rises', 'Waist'],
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
    title: 'Why these capacities matter.',
    lead: 'Research links them, more than any other measurement, to a long and independent life. Here are some of the studies your assessment is built on.',
    items: [
      { tag: 'Gait', fig: '−12%', text: 'risk of death for every additional 0.1 m/s of walking speed.', who: '34,485 people aged 65 and over, nine cohorts.', ref: 1 },
      { tag: 'Balance', fig: '+84%', text: 'risk of death, over about seven years, in people who could not stand on one leg for 10 seconds.', who: '1,702 people aged 51 to 75.', ref: 2 },
      { tag: 'Power', fig: '2.6 · 2.1', unit: 'W/kg', text: 'chair-rise power thresholds, in men and in women, below which mobility limitations were more frequent.', who: 'Power estimated from the chair-rise test.', ref: 3 },
      { tag: 'Acting', fig: '−¼', text: 'falls, roughly, with exercise programmes built on balance and strength.', who: 'Cochrane review of randomised trials.', ref: 4 }
    ],
    note: 'These figures describe associations observed in large populations. They do not predict an individual path, and the KŌMØ Longevity consultation does not make a diagnosis.',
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
      ['Instrumented', 'A 3D camera, a dynamometer, a blood-pressure monitor and VISIA: degrees, newtons and seconds, not an estimate by eye.'],
      ['Bilateral', 'Each side is measured, then compared with the other. A gap of more than 10% is flagged.'],
      ['Referenced', 'Your results are placed against published reference values where they exist; otherwise, followed from one session to the next.'],
      ['Meaningful', 'A change only counts if it exceeds the measurement’s margin of error.'],
      ['Protected', 'In the devices, your results are stored under a code. The venue only receives them with your written consent.']
    ]
  },
  venues: {
    title: 'Two addresses on the Riviera.',
    lead: 'Monaco or Cannes: the same consultation and the same protocol, close to home.',
    note: 'KŌMØ carries out its assessments independently in the venues that host it. The venue only receives your results with your written consent.',
    nice: 'Nice', sea: 'Mediterranean',
    monaco: { coords: '43.74° N · 7.42° E', city: 'Monaco', name: 'Clinique HIRO', place: 'Beausoleil, on the doorstep of Monaco.', detail: 'Exact address and directions sent with your confirmation.', cta: 'Book in Monaco', more: 'The consultation in Monaco' },
    cannes: { coords: '43.54° N · 7.03° E', city: 'Cannes', name: 'Maison Epigenetic', place: 'Palm Beach, place Franklin-Roosevelt, 06400 Cannes.', detail: 'At the tip of the Croisette.', cta: 'Book in Cannes', more: 'The consultation in Cannes', maps: 'Directions' }
  },
  offer: {
    title: 'One consultation, then follow-ups.',
    items: [
      {
        key: 'bilan',
        name: 'Longevity consultation',
        what: `All ${N_MEASURES} measurements, your blood test reviewed with you, the review, your passport and your six-week programme.`
      },
      { key: 'controle', name: 'Follow-up', what: 'The same measurements at 6 or 12 weeks, your progress compared and your programme adjusted.' }
    ],
    note: 'The same consultation in Monaco and Cannes. Into sport? The Performance option (60 min, full strength testing, force plates and jumps) can be requested when booking. The price is given with your confirmation; payment is made on site.',
    cta: 'Book a consultation'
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
      [
        'Is this a medical consultation?',
        'No. The KŌMØ Longevity consultation is a prevention check, carried out under a protocol designed by a neurosurgeon. It does not make a diagnosis and does not replace your doctor: any value worth watching is pointed out, and you can share your passport with them.'
      ],
      [
        'Do I need a blood test?',
        'It is best: have it done fasting at a laboratory in the month before, on your doctor’s prescription, and bring the report. The tests we review: lipid panel with ApoB and Lp(a), fasting glucose, HbA1c and insulin, high-sensitivity CRP, ferritin, vitamins D and B12, homocysteine, TSH, creatinine and eGFR, ALT, gamma-GT, uric acid and haemoglobin. Without a blood test, the consultation goes ahead without the biology part, which you can add later.'
      ],
      [
        'Do I need to be sporty?',
        'No. The tests use everyday movements: standing up, standing still, walking. Each test is adapted to you, and it can be stopped or skipped whenever safety requires.'
      ],
      [
        'What should I wear?',
        'Comfortable clothes you can move in easily, flat shoes, and no make-up on your face for the skin analysis. Please arrive five minutes early.'
      ],
      ['When and how do I pay?', 'On site, on the day of the consultation. No online payment is required.'],
      [
        'What happens to my data?',
        'Your results are kept in your KŌMØ PULSE record; in the measuring devices they are stored under a code, and the face photos stay in VISIA. The venue that hosts you only receives your results with your written consent. To access, correct or delete them, write to contact@komolongevity.com.'
      ],
      [
        'Why come back at 6 and 12 weeks?',
        'Because a single measurement cannot tell whether something is changing. Repeating the same tests, in the same conditions, shows what is really improving, beyond the margin of error.'
      ],
      ['How do I change or cancel?', 'Simply reply to the confirmation email, or write to contact@komolongevity.com.']
    ]
  },
  final: { title: 'And you, where do you stand?', lead: '90 minutes to find out, in Monaco or Cannes.' },
  footer: {
    tagline: 'Measuring, understanding and preserving movement, throughout life.',
    colBilan: 'The assessment', colPlaces: 'Locations', colKomo: 'KŌMØ', colInfo: 'Information',
    measures: 'Measurements', science: 'The science', timeline: 'How it works', offer: 'Services', book: 'Book',
    pulse: 'My PULSE account', pros: 'Professionals', contact: 'Contact',
    legal: 'Legal notice', privacy: 'Privacy', cookies: 'Cookies', terms: 'Terms of use', medical: 'Medical information', cgv: 'Terms of sale',
    company: 'KŌMØ SAS, 45 boulevard de la Croisette, 06400 Cannes, France.',
    disclaimer: 'The KŌMØ Longevity consultation is a prevention check. It is not a medical diagnosis.'
  },
  city: {
    monaco: { sub: 'Your KŌMØ Longevity consultation at Clinique HIRO, in Beausoleil, on the doorstep of Monaco.', placeTitle: 'The venue',
      place: 'Clinique HIRO hosts KŌMØ Longevity consultations by appointment. KŌMØ carries out its measurements there independently.',
      address: 'Exact address and directions sent with your confirmation.', crossQ: 'Closer to Cannes?', crossA: 'The same consultation is available at Maison Epigenetic, Palm Beach.', crossLink: 'See Cannes' },
    cannes: { sub: 'Your KŌMØ Longevity consultation at Maison Epigenetic, Palm Beach, at the tip of the Croisette.', placeTitle: 'The venue',
      place: 'Maison Epigenetic hosts KŌMØ Longevity consultations by appointment. KŌMØ carries out its measurements there independently.',
      address: 'Place Franklin-Roosevelt, 06400 Cannes.', crossQ: 'Closer to Monaco?', crossA: 'The same consultation is available at Clinique HIRO, Beausoleil.', crossLink: 'See Monaco' },
    facts: [['90 min', 'for the full consultation'], [`${N_MEASURES}`, 'measurements'], ['6', 'week programme']],
    bilanTitle: 'The consultation', bilan: `Your blood test reviewed, blood pressure, body composition, skin, posture, balance, strength and gait: ${N_MEASURES} measurements in 90 minutes, followed by a review of your results.`, bilanLink: 'All about the consultation',
    comeTitle: 'Before you come', come: 'Comfortable clothes, flat shoes, no make-up and your blood test report. Arrive five minutes early; everything else is on site.',
    titleSr: 'KŌMØ Longevity consultation in'
  },
  booking: {
    title: 'Book your consultation.',
    lead: 'Choose a location, a service and when you are available. We will reply to confirm your slot.',
    s1: 'Location', s2: 'Service', s3: 'Your availability', s4: 'Your details',
    monaco: ['Monaco', 'Clinique HIRO, Beausoleil'], cannes: ['Cannes', 'Maison Epigenetic, Palm Beach'],
    bilan: ['Longevity consultation', 'First full consultation'], controle: ['Follow-up', 'After a first assessment'],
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
    homeTitle: 'Consulta de longevidad en Mónaco y Cannes: corazón, piel, equilibrio, fuerza, marcha | KŌMØ',
    homeDesc: 'En 90 minutos: tu análisis de sangre revisado, tensión, composición corporal, piel, postura, equilibrio, fuerza y marcha, con la cámara 3D HumanTrak, un dinamómetro y VISIA. En Mónaco y en Cannes.',
    bookTitle: 'Reservar una consulta KŌMØ Longevidad — Mónaco o Cannes',
    bookDesc: 'Solicita tu cita para una consulta de Longevidad (90 min) o un control (60 min), en Mónaco o en Cannes.',
    monacoTitle: 'Consulta KŌMØ Longevidad en Mónaco — Clinique HIRO, Beausoleil',
    monacoDesc: `Tu consulta KŌMØ Longevidad en la Clinique HIRO, a las puertas de Mónaco: ${N_MEASURES} mediciones en 90 minutos.`,
    cannesTitle: 'Consulta KŌMØ Longevidad en Cannes — Maison Epigenetic, Palm Beach',
    cannesDesc: `Tu consulta KŌMØ Longevidad en la Maison Epigenetic, Palm Beach, Cannes: ${N_MEASURES} mediciones en 90 minutos.`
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
    lead: 'Caminar a buen paso, cargar tus maletas, pisar con seguridad. En 90 minutos, del análisis de sangre a la marcha, sabes en qué punto estás y qué conviene trabajar.',
    cta: 'Reservar mi consulta',
    more: 'Cómo funciona',
    eyebrow: 'Consulta de longevidad · Mónaco · Cannes',
    fig: 'Fig. 01 — Equilibrio de pie',
    cond: 'De pie, ojos cerrados, 30 s',
    live: 'En directo',
    ml: 'Mediolateral', ap: 'Anteroposterior',
    ellipse: 'Elipse de confianza del 95 %',
    read: { t: 'Tiempo', area: 'Superficie 95 %', vel: 'Velocidad media', load: 'Apoyo I / D' },
    caption: 'Las oscilaciones de una persona de pie, con los ojos cerrados: desplazamientos de pocos milímetros, invisibles a simple vista.',
    illus: 'Trazado ilustrativo, simulado en tu navegador.',
    canvasLabel: 'Animación: trazado del centro de presión de una persona de pie, que oscila ligeramente, con su elipse de confianza del 95 % y sus desplazamientos mediolateral y anteroposterior.'
  },
  specs: [
    [`${N_MEASURES}`, 'mediciones, del análisis de sangre a la marcha'],
    ['5', 'áreas: corazón y metabolismo, piel, equilibrio, fuerza, marcha'],
    ['90', 'minutos, resultados incluidos'],
    ['0 · 6 · 12', 'semanas: tres citas para seguir tu evolución']
  ],
  ribbon: [['Corazón', 'Piel', 'Equilibrio', 'Fuerza', 'Marcha'], ['90 minutos', `${N_MEASURES} mediciones`, 'Mónaco', 'Cannes']],
  statement: 'No lo notas venir. Con los años, la fuerza, el equilibrio y la velocidad de marcha disminuyen sin hacer ruido, hasta el día en que la escalera parece más larga y el paso menos seguro. Medir pronto es verlo antes de sentirlo.',
  evo: {
    eyebrow: 'Prólogo',
    chapters: ['Capítulo 1 · La especie', 'Capítulo 2 · Una vida'],
    axis: ['La especie · 7 millones de años', 'Una vida'],
    title: 'Siete millones de años para aprender a caminar.',
    title2: 'Ahora hay que aprender a no perder la movilidad.',
    fig: 'Fig. 00 — Locomoción y cono de economía (J. Dubousset), vista sagital. Cinemática simulada, valores ilustrativos.',
    unit: 'años', age: 'años', now: 'hoy', speed: 'Velocidad de marcha', cadence: 'Cadencia', cadenceUnit: 'pasos/min', scroll: 'Desliza', skip: 'Saltar la introducción',
    cone: 'Cono de economía', states: ['Centrado', 'En el límite', 'Fuera del cono'], effort: 'Esfuerzo para mantenerse de pie',
    lineup: ['−7 Ma', '−3,2 Ma', '−300 000', '75 años · sin seguimiento', '75 años · medido, entrenado'],
    stages: [
      { label: '−7 Ma', when: 'Hace 7 millones de años', title: 'Sobre cuatro apoyos', text: 'Nuestros lejanos antepasados avanzan sobre las piernas y las manos, como los chimpancés hoy.' },
      { label: '−3,2 Ma', when: 'Hace 3,2 millones de años', title: 'De pie', text: 'Lucy se endereza: una pelvis de caminante, los brazos todavía largos. Las manos quedan libres y todo cambia.' },
      { label: '−300 000', when: 'Hace 300 000 años', title: 'La marcha humana', text: 'Homo sapiens camina erguido, lejos y sin esfuerzo. Una mecánica afinada durante millones de años, que cada niño vuelve a aprender hacia el año.' },
      { label: '30 años', when: 'Una vida · 30 años', title: 'En el centro del cono', text: 'De pie, la cabeza oscila sin cesar sobre los pies, dentro de un cono invisible: el cono de economía, descrito por el cirujano Jean Dubousset. Mientras se mantiene en el centro, estar de pie y caminar no cuestan casi nada.' },
      { label: '50 años', when: 'Una vida · 50 años', title: 'El declive silencioso', text: 'La masa muscular baja alrededor de un 1 % al año. El paso se acorta, la cabeza avanza, las oscilaciones se amplían. Todavía no se nota nada.' },
      { label: '75 años', when: 'Una vida · 75 años, sin seguimiento', title: 'Fuera del cono', text: 'La espalda se curva y la cabeza pasa por delante de los pies. Fuera del cono, los músculos trabajan sin descanso para no caer: la marcha se ralentiza, cansa, y cada paso se convierte en un riesgo de caída.' },
      { label: 'Hoy', when: 'Hoy', title: 'Medir para seguir en el cono', text: 'Fuerza, equilibrio, postura y velocidad de marcha: medimos lo que te mantiene de pie, como Marey descomponía la marcha en 1882. Lo que se mide se entrena, a cualquier edad.' },
      { label: '', when: 'Dos trayectorias', title: 'Aprendimos a caminar. Aprendamos a no perder la movilidad.', text: 'El declive no es una fatalidad: la fuerza y el equilibrio se entrenan a cualquier edad. Hace falta verlo a tiempo.' }
    ]
  },
  photo: { alt: 'Una mujer camina por una terraza frente al Mediterráneo.', caption: 'Medir hoy, para seguir avanzando.', hud: 'Velocidad de marcha', hudNote: 'Ejemplo' },
  measures: {
    title: 'mediciones, del análisis de sangre a la marcha.',
    lead: 'Corazón, piel, postura, equilibrio, fuerza y marcha, en una sola consulta: la cámara 3D HumanTrak, el dinamómetro VALD DynaMo y el analizador de piel Canfield VISIA, instrumentos de clínica y de laboratorio.',
    foot: 'Tus resultados se sitúan frente a las referencias publicadas cuando existen; si no, se siguen de una sesión a otra. Los valores mostrados son ejemplos.',
    figs: [
      'Fig. 02 — Corazón y metabolismo',
      'Fig. 03 — Piel, percentiles para la edad',
      'Fig. 04 — Equilibrio y movilidad',
      'Fig. 05 — Fuerza',
      'Fig. 06 — Velocidad de marcha en 4 m'
    ],
    asym: 'Diferencia',
    asymRule: 'Referencia: diferencia izquierda-derecha ≤ 10 %',
    left: 'Izquierda',
    right: 'Derecha',
    panels: [
      {
        key: 'bio',
        title: 'El corazón y el metabolismo, con claridad.',
        body: 'Tu análisis de sangre, hecho en un laboratorio antes de la consulta, se revisa contigo: lípidos, glucosa, inflamación, vitaminas. Tomamos tu tensión y tu pulso en reposo, y después tu composición corporal y tu cintura.',
        meta: 'Informe del laboratorio, tensiómetro validado, báscula de impedancia. Tres mediciones.'
      },
      {
        key: 'skin',
        title: 'Tu piel, comparada con tu edad.',
        body: 'Tres fotos del rostro, con luz estándar, polarizada y UV. VISIA compara manchas, arrugas, textura, poros y rojeces con las de personas de tu edad. Las imágenes se quedan en el aparato, bajo un código.',
        meta: 'Canfield VISIA. Una medición, ocho indicadores.'
      },
      {
        key: 'balance',
        title: 'Pisar con seguridad.',
        body: 'En un pantalán, un sendero o una acera mojada, el equilibrio se juega al milímetro. Frente a la cámara 3D, sin sensores sobre ti: tu postura, el apoyo sobre cada pie hasta 30 segundos, los pies alineados, la flexibilidad de los tobillos y una sentadilla.',
        meta: 'Cámara 3D HumanTrak. Seis mediciones.'
      },
      {
        key: 'force',
        title: 'Cargar, empujar, levantarte.',
        body: 'Tus maletas, la compra, un niño en brazos: todo empieza por la fuerza. Tu fuerza de agarre con el dinamómetro, izquierda y derecha, y después tus levantadas de silla: cinco lo más rápido posible, y el máximo en 30 segundos.',
        meta: 'Dinamómetro VALD DynaMo y cronómetro. Tres mediciones.'
      },
      {
        key: 'gait',
        title: 'Caminar a buen paso.',
        body: 'Cruzar con el semáforo en verde, seguir el ritmo de los demás. Tu velocidad en cuatro metros, a ritmo habitual y rápido, el Timed Up and Go cronometrado y tu paso analizado por la cámara 3D.',
        meta: 'Pasillo señalizado, cronómetro y HumanTrak. Tres mediciones.'
      }
    ],
    bio: {
      tool: 'Laboratorio · tensiómetro · báscula',
      rows: [
        ['Tensión en reposo', '124/78', 'mmHg', 'Referencia: menos de 140/90 · ESH 2023'],
        ['Cintura', '84', 'cm', 'Referencia: menos de 94 cm en hombres, 80 cm en mujeres · FID'],
        ['Hemoglobina glicada', '5,4', '%', 'Referencia: menos de 5,7 %'],
        ['Masa muscular', '31,8', 'kg', 'Seguida de una sesión a otra']
      ]
    },
    skin: {
      tool: 'Canfield VISIA',
      note: 'Percentil para tu edad, de 0 a 99: cuanto más alto, mejor.',
      rows: [['Manchas', 62], ['Arrugas', 48], ['Textura', 71], ['Poros', 55], ['Zonas rojas', 39], ['Manchas UV', 44]]
    },
    balance: {
      tool: 'HumanTrak · cámara 3D',
      rows: [['Apoyo sobre un pie, en s', 30, 24, 30], ['Dorsiflexión de tobillo, en °', 41, 38, 50]],
      stats: [['10 s', 'pies alineados'], ['1,2°', 'inclinación de la pelvis']]
    },
    force: {
      tool: 'VALD DynaMo · cronómetro',
      rows: [['Agarre, en N', 312, 338, 400]],
      stats: [['9,8 s', '5 levantadas de silla'], ['16', 'levantadas en 30 s']]
    },
    gaitLow: 'Rendimiento bajo ≤ 0,8 m/s · EWGSOP2',
    gaitRef: 'Referencia 1,0 m/s · AWGS 2019',
    gaitScale: 'Velocidad de marcha, en m/s',
    gaitUnit: 'm/s',
    gaitLabel: 'Velocidad de marcha, mejor pasada',
    m: 'm'
  },
  timeline: {
    title: 'Tu consulta, en cuatro tiempos.',
    lead: 'El mismo desarrollo en cada sesión, para que tus cifras de hoy se puedan comparar con las de mañana.',
    scale: ['0', '15', '75', '90 min'],
    steps: [
      {
        t: 'Acogida',
        d: '15 min',
        b: 'Tus objetivos, tu contexto y algunas preguntas de seguridad. Das tu consentimiento; revisamos tu análisis de sangre y tomamos tu tensión.'
      },
      {
        t: 'Mediciones',
        d: '60 min',
        b: 'Primero composición corporal y piel, después postura y equilibrio frente a la cámara 3D, fuerza de la mano, levantadas de silla y marcha. Cada prueba puede interrumpirse.'
      },
      { t: 'Resultados', d: '15 min', b: 'Revisamos juntos tus resultados y fijamos tres prioridades.' },
      {
        t: 'Después',
        d: '6 y 12 sem.',
        b: 'Tu pasaporte llega por correo electrónico, con un programa de seis semanas. Después, dos controles para medir la evolución.'
      }
    ]
  },
  passport: {
    title: 'Te llevas tus cifras.',
    body: 'Tu pasaporte KŌMØ Motion llega mediante un enlace personal: tus resultados, tus prioridades y tu programa, para guardarlos y compartirlos con quien quieras.',
    list: ['Cada medición con su unidad, a la izquierda y a la derecha.', 'Tus resultados situados respecto a valores de referencia publicados.', 'Tres prioridades claras.', 'Un programa de seis semanas.'],
    note: 'La consulta describe lo que realizas el día de la prueba. No establece ningún diagnóstico: si un valor merece vigilancia, se te indica para que lo hables con tu médico.',
    card: {
      title: 'Pasaporte KŌMØ Longevidad', sub: 'Consulta inicial, ejemplo', ref: 'Ref. KM-0417', asym: 'Dif.',
      rows: [
        ['Velocidad de marcha', '', '1,24', 'm/s'],
        ['Tensión en reposo', '', '124/78', 'mmHg'],
        ['Agarre, en N', 'I 312', '338', 'D'],
        ['Apoyo sobre un pie, en s', 'I 30', '24', 'D'],
        ['Piel, textura', '', '71', 'percentil']
      ],
      prio: 'Tus prioridades', prios: ['Equilibrio sobre el pie derecho', 'Fuerza de piernas al levantarse de la silla', 'Cintura'],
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
    title: 'Por qué importan estas capacidades.',
    lead: 'La investigación las relaciona, más que cualquier otra medición, con una vida larga y autónoma. Estos son algunos de los trabajos en los que se basa tu evaluación.',
    items: [
      { tag: 'Marcha', fig: '−12 %', text: 'de riesgo de muerte por cada 0,1 m/s más de velocidad de marcha.', who: '34 485 personas de 65 años o más, nueve cohortes.', ref: 1 },
      { tag: 'Equilibrio', fig: '+84 %', text: 'de riesgo de muerte, en unos siete años, en las personas que no aguantaban 10 segundos sobre un pie.', who: '1702 personas de 51 a 75 años.', ref: 2 },
      { tag: 'Potencia', fig: '2,6 · 2,1', unit: 'W/kg', text: 'umbrales de potencia al levantarse de la silla, en hombres y en mujeres, por debajo de los cuales las limitaciones de movilidad eran más frecuentes.', who: 'Potencia estimada a partir de la prueba de la silla.', ref: 3 },
      { tag: 'Actuar', fig: '−¼', text: 'de caídas, aproximadamente, con programas de ejercicio de equilibrio y fuerza.', who: 'Revisión Cochrane de ensayos aleatorizados.', ref: 4 }
    ],
    note: 'Estas cifras describen asociaciones observadas en grandes poblaciones. No predicen un recorrido individual, y la consulta KŌMØ Longevidad no establece ningún diagnóstico.',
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
      ['Instrumentada', 'Cámara 3D, dinamómetro, tensiómetro y VISIA: grados, newtons y segundos, no una estimación a ojo.'],
      ['Bilateral', 'Se mide cada lado y se compara con el otro. Una diferencia de más del 10 % se señala.'],
      ['Situada', 'Tus resultados se sitúan frente a los valores de referencia publicados cuando existen; si no, se siguen de una sesión a otra.'],
      ['Significativa', 'Un cambio solo cuenta si supera el margen de error de la medición.'],
      ['Protegida', 'En los aparatos, tus resultados se registran bajo un código. El lugar solo los recibe con tu consentimiento por escrito.']
    ]
  },
  venues: {
    title: 'Dos direcciones en la Riviera.',
    lead: 'Mónaco o Cannes: la misma consulta y el mismo protocolo, cerca de ti.',
    note: 'KŌMØ realiza sus evaluaciones con total independencia en los lugares que la acogen. El lugar solo recibe tus resultados con tu consentimiento por escrito.',
    nice: 'Niza', sea: 'Mediterráneo',
    monaco: { coords: '43,74° N · 7,42° E', city: 'Mónaco', name: 'Clinique HIRO', place: 'Beausoleil, a las puertas de Mónaco.', detail: 'Dirección exacta y acceso enviados con la confirmación.', cta: 'Reservar en Mónaco', more: 'La consulta en Mónaco' },
    cannes: { coords: '43,54° N · 7,03° E', city: 'Cannes', name: 'Maison Epigenetic', place: 'Palm Beach, place Franklin-Roosevelt, 06400 Cannes.', detail: 'En la punta de la Croisette.', cta: 'Reservar en Cannes', more: 'La consulta en Cannes', maps: 'Cómo llegar' }
  },
  offer: {
    title: 'Una consulta, y después controles.',
    items: [
      {
        key: 'bilan',
        name: 'Consulta de Longevidad',
        what: `Las ${N_MEASURES} mediciones, tu análisis de sangre revisado contigo, los resultados, tu pasaporte y tu programa de seis semanas.`
      },
      { key: 'controle', name: 'Control', what: 'Las mismas mediciones a las 6 o 12 semanas, tu evolución comparada y el programa ajustado.' }
    ],
    note: 'La misma consulta en Mónaco y en Cannes. ¿Deportista? La opción Performance (60 min, fuerza completa, plataformas de fuerza y saltos) se solicita al reservar. El precio se te indica con la confirmación; el pago se realiza en el lugar.',
    cta: 'Reservar una consulta'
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
      [
        '¿Es una consulta médica?',
        'No. La consulta KŌMØ Longevidad es una revisión de prevención, realizada según un protocolo diseñado por un neurocirujano. No establece diagnósticos ni sustituye a tu médico: si un valor merece vigilancia, se te indica, y puedes compartir con él tu pasaporte.'
      ],
      [
        '¿Hace falta un análisis de sangre?',
        'Es preferible: hazlo en ayunas en un laboratorio durante el mes previo, con la prescripción de tu médico, y trae el informe. Los análisis que revisamos: perfil lipídico con ApoB y Lp(a), glucosa, HbA1c e insulina en ayunas, PCR ultrasensible, ferritina, vitaminas D y B12, homocisteína, TSH, creatinina y FG, ALT, gamma-GT, ácido úrico y hemoglobina. Sin análisis de sangre, la consulta se realiza sin la parte de biología, que podrás añadir después.'
      ],
      [
        '¿Hay que ser deportista?',
        'No. Las pruebas retoman gestos cotidianos: levantarse, mantenerse de pie, caminar. Cada prueba se adapta a ti y puede interrumpirse u omitirse si la seguridad lo exige.'
      ],
      [
        '¿Cómo debo vestirme?',
        'Con ropa cómoda en la que te muevas con facilidad, calzado plano y el rostro sin maquillaje para el análisis de la piel. Llega cinco minutos antes.'
      ],
      ['¿Cuándo y cómo se paga?', 'En el lugar, el día de la consulta. No se pide ningún pago en línea.'],
      [
        '¿Qué pasa con mis datos?',
        'Tus resultados se conservan en tu expediente KŌMØ PULSE; en los aparatos de medición se registran bajo un código, y las fotos del rostro se quedan en VISIA. El lugar que te acoge solo recibe tus resultados con tu consentimiento por escrito. Para consultarlos, corregirlos o borrarlos, escribe a contact@komolongevity.com.'
      ],
      [
        '¿Por qué volver a las 6 y 12 semanas?',
        'Porque una sola medición no dice si algo cambia. Repetir las mismas pruebas, en las mismas condiciones, muestra lo que mejora de verdad, más allá del margen de error.'
      ],
      ['¿Cómo modificar o cancelar?', 'Responde al correo de confirmación o escribe a contact@komolongevity.com.']
    ]
  },
  final: { title: '¿Y tú, en qué punto estás?', lead: '90 minutos para saberlo, en Mónaco o en Cannes.' },
  footer: {
    tagline: 'Medir, comprender y preservar el movimiento, a lo largo de la vida.',
    colBilan: 'La evaluación', colPlaces: 'Direcciones', colKomo: 'KŌMØ', colInfo: 'Información',
    measures: 'Las mediciones', science: 'La ciencia', timeline: 'Cómo funciona', offer: 'Servicios', book: 'Reservar',
    pulse: 'Mi espacio PULSE', pros: 'Profesionales', contact: 'Contacto',
    legal: 'Aviso legal', privacy: 'Privacidad', cookies: 'Cookies', terms: 'Condiciones de uso', medical: 'Información médica', cgv: 'Condiciones de venta',
    company: 'KŌMØ SAS, 45 boulevard de la Croisette, 06400 Cannes, Francia.',
    disclaimer: 'La consulta KŌMØ Longevidad es una revisión de prevención. No constituye un diagnóstico médico.'
  },
  city: {
    monaco: { sub: 'Tu consulta KŌMØ Longevidad en la Clinique HIRO, en Beausoleil, a las puertas de Mónaco.', placeTitle: 'El lugar',
      place: 'La Clinique HIRO acoge las consultas KŌMØ Longevidad con cita previa. KŌMØ realiza allí sus mediciones con total independencia.',
      address: 'Dirección exacta y acceso enviados con la confirmación.', crossQ: '¿Más cerca de Cannes?', crossA: 'La misma consulta te espera en la Maison Epigenetic, en Palm Beach.', crossLink: 'Ver Cannes' },
    cannes: { sub: 'Tu consulta KŌMØ Longevidad en la Maison Epigenetic, en Palm Beach, en la punta de la Croisette.', placeTitle: 'El lugar',
      place: 'La Maison Epigenetic acoge las consultas KŌMØ Longevidad con cita previa. KŌMØ realiza allí sus mediciones con total independencia.',
      address: 'Place Franklin-Roosevelt, 06400 Cannes.', crossQ: '¿Más cerca de Mónaco?', crossA: 'La misma consulta te espera en la Clinique HIRO, en Beausoleil.', crossLink: 'Ver Mónaco' },
    facts: [['90 min', 'para la consulta completa'], [`${N_MEASURES}`, 'mediciones'], ['6', 'semanas de programa']],
    bilanTitle: 'La consulta', bilan: `Tu análisis de sangre revisado, tensión, composición corporal, piel, postura, equilibrio, fuerza y marcha: ${N_MEASURES} mediciones en 90 minutos, y después la revisión de tus resultados.`, bilanLink: 'Todo sobre la consulta',
    comeTitle: 'Antes de venir', come: 'Ropa cómoda, calzado plano, el rostro sin maquillaje y el informe de tu análisis de sangre. Llega cinco minutos antes; todo lo demás está en el lugar.',
    titleSr: 'Consulta KŌMØ Longevidad en'
  },
  booking: {
    title: 'Reserva tu consulta.',
    lead: 'Elige un lugar, un servicio y tu disponibilidad. Te responderemos para confirmar la cita.',
    s1: 'El lugar', s2: 'El servicio', s3: 'Tu disponibilidad', s4: 'Tus datos',
    monaco: ['Mónaco', 'Clinique HIRO, Beausoleil'], cannes: ['Cannes', 'Maison Epigenetic, Palm Beach'],
    bilan: ['Consulta de Longevidad', 'Primera consulta completa'], controle: ['Control', 'Tras una primera evaluación'],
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
