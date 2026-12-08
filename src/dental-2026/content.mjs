// KŌMØ Dental — contenus de la page commerciale /dental (EN, FR, ES) : le bilan OralScan, liste d'attente.
// Règles éditoriales : aucun tarif affiché, aucune promesse, aucun diagnostic, aucun score de longévité.
// Le service n'est pas encore ouvert : la page vend une inscription sur liste d'attente, pas une prestation.
// Date d'ouverture (« 2027 ») : feuille de route du dossier OralScan (docs/oralscan/dossier/12-feuille-de-route.md).
// Sources vérifiées le 08/12/2026 (voir docs/oralscan/ pour le dossier complet).

export const ORIGIN = 'https://komolongevity.com';
export const EMAIL = 'contact@komolongevity.com';
export const LANGS = ['en', 'fr', 'es'];
export const ROUTES = { en: '/dental/', fr: '/fr/dental/', es: '/es/dental/' };
export const HOME = { en: '/en/', fr: '/fr/', es: '/es/' };
export const LOCALE = { en: 'en_GB', fr: 'fr_FR', es: 'es_ES' };
export const TAGLINE = 'Long live your teeth with KŌMØ.';
export const OPENING = '2027';

const mail = (subject) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

// Références communes (affichées dans la langue de la page, liens identiques).
export const REFS = [
  { id: 'minakuchi', who: 'Minakuchi S, Tsuga K, Ikebe K, et al.', what: 'Oral hypofunction in the older population: position paper of the Japanese Society of Gerodontology in 2016.', src: 'Gerodontology 2018;35(4):317–324.', url: 'https://doi.org/10.1111/ger.12347' },
  { id: 'tanaka', who: 'Tanaka T, Takahashi K, Hirano H, et al.', what: 'Oral frailty as a risk factor for physical frailty and mortality in community-dwelling elderly.', src: 'J Gerontol A Biol Sci Med Sci 2018;73(12):1661–1667.', url: 'https://pubmed.ncbi.nlm.nih.gov/29161342/' },
  { id: '8020', who: '8020 Promotion Foundation; Ministry of Health, Labour and Welfare (Japan).', what: '8020 campaign: keep at least 20 teeth at age 80. Survey of Dental Diseases, 2016.', src: '', url: 'https://8020zaidan.or.jp/english/' },
  { id: 'schimmel', who: 'Schimmel M, et al.', what: 'Assessing masticatory performance with a colour-mixing ability test using smartphone camera images.', src: 'J Oral Rehabil 2022.', url: 'https://doi.org/10.1111/joor.13352' }
];

const en = {
  langName: 'English',
  meta: {
    title: 'KŌMØ Dental — The oral longevity assessment, in Paris',
    desc: 'OralScan measures how your mouth works — saliva, tongue, chewing — in about 45 minutes, and follows it year after year. Opening in Paris in 2027: join the waitlist.'
  },
  skip: 'Skip to content',
  menu: 'Menu',
  nav: { offer: 'The assessment', measures: 'Measures', passport: 'Dental Passport', process: 'How it works', faq: 'Questions' },
  ctaShort: 'Waitlist',
  seq: {
    eyebrow: 'KŌMØ Dental · Paris · 2027',
    title: 'Oral longevity, measured.',
    lead: 'OralScan measures how your mouth works — saliva, tongue, chewing — and follows it year after year.',
    ctaPrimary: 'Join the waitlist',
    ctaSecondary: 'Discover the assessment',
    play: { pause: 'Pause', play: 'Play', pauseLabel: 'Pause the animation', playLabel: 'Play the animation' },
    chapters: [
      ['Thousands of times a day', 'Your mouth chews, swallows, speaks and smiles. Quietly, every day.'],
      ['A life in teeth', '20 milk teeth, then 28 to 32 permanent ones. The 8020 goal: still 20 natural teeth at 80.'],
      ['Function has a rhythm', 'It can be measured. And followed, year after year.']
    ],
    axisAge: 'Age (years)', axisTeeth: 'Natural teeth', mark8020: '8020 · 20 teeth at 80', milk: '20 milk teeth', permanent: '28–32 permanent teeth', curveA: 'Kept', curveB: 'Lost', illus: 'Illustration, not data',
    tagSub: 'Oral function, followed for life.',
    alt: 'Animation: a close-up of two front teeth pulls back to a full smile; the line of the teeth becomes a lifetime curve of natural teeth, then a heartbeat.'
  },
  offer: {
    eyebrow: 'The OralScan assessment',
    title: '45 minutes to measure what your mouth does.',
    lead: 'A standardised protocol, real measuring instruments and a clear report. At home in Paris, in your hotel, or at a partner dental practice.',
    facts: [['45', 'minutes, about'], ['5', 'functions measured'], ['0', 'needles, nothing painful'], ['1', 'Dental Passport, yours to keep']],
    note: 'Not a dental check-up: OralScan measures function and does not replace your dentist.'
  },
  measures: {
    eyebrow: 'What we measure',
    title: 'Five functions. Measured, not guessed.',
    lead: 'The same protocol every time, so that each result can be compared with the next.',
    items: [
      { name: 'Saliva', what: 'Resting and stimulated flow, collected over a timed period and weighed. pH and buffering capacity with a partner dentist.', unit: 'mL/min', icon: 'drop' },
      { name: 'Tongue strength', what: 'Maximum pressure of the tongue against the palate, on a soft single-use balloon.', unit: 'kPa', icon: 'press' },
      { name: 'Chewing', what: 'How well you mix a two-colour gum in a set number of chews, read from a standardised photo.', unit: 'mixing index', icon: 'mix' },
      { name: 'Oral motor speed', what: 'How fast and how regularly you repeat “pa”, “ta” and “ka”.', unit: 'syllables/s', icon: 'wave' },
      { name: 'Oral moisture', what: 'Moisture of the tongue’s surface, read by a small sensor in about two seconds.', unit: 'device units', icon: 'mist' },
      { name: 'Standardised photos', what: 'Comparable images, only with your consent, taken with a partner dentist. No automated diagnosis.', unit: 'images', icon: 'lens', status: 'With a partner dentist' },
      { name: 'Bite force', what: 'Maximum bite force, with a dedicated sensor.', unit: 'N', icon: 'bite', status: 'Coming later' }
    ],
    foot: 'Unit and method are fixed in advance. A measurement that cannot be taken properly is recorded as such, with the reason.'
  },
  passport: {
    eyebrow: 'Your Dental Passport',
    title: 'Your results. Your history. Yours to share.',
    lead: 'After the assessment you receive your Dental Passport: every measurement with its unit and its method, laid out clearly and compared with your previous assessments.',
    points: ['Raw values and units, never a score in disguise.', 'Published references only where they apply, always with their source.', 'Your history, year after year, with the same method.', 'A format made to be shared with your dentist.'],
    mock: {
      title: 'Dental Passport', sub: 'OralScan · assessment no. 3',
      rows: [['Tongue pressure', 'kPa'], ['Saliva flow, stimulated', 'mL/min'], ['Chewing', 'mixing index'], ['Oral motor speed', 'syll./s']],
      trend: 'Tongue pressure · same method', years: ['2027', '2028', '2029'],
      sections: ['Your assessment', 'Methods', 'Results', 'History', 'Limits', 'Follow-up', 'Your dentist'],
      caption: 'Mock-up. Illustrative layout: no real values, no score.'
    }
  },
  process: {
    eyebrow: 'How it works',
    title: 'We come to you.',
    steps: [
      ['Reserve', 'Join the waitlist. You will be among the first invited to book when Paris opens.'],
      ['We bring the lab', 'An operator arrives with the OralScan case: every instrument numbered, in its place.'],
      ['45 minutes', 'You speak, chew a gum, press your tongue on a soft balloon and collect a little saliva. That’s it.'],
      ['Your Passport', 'You receive your results, then measure again a year later to see what changes.']
    ],
    box: {
      title: 'The OralScan case', lead: 'One case, every instrument numbered. Clean and used items never share a compartment.',
      upper: 'Upper tray', lower: 'Lower level', lid: 'Lid', fig: 'OralScan case, top view, provisional layout',
      note: 'Provisional layout: final dimensions will follow the instruments’ measured sizes.'
    }
  },
  promise: {
    eyebrow: 'Our commitments',
    title: 'Measure function. Leave diagnosis to your dentist.',
    items: [
      ['We measure, we never diagnose', 'Caries, gum disease and any other condition remain your dentist’s call. If a result calls for it, we suggest you see them.'],
      ['No home-made score', 'No “dental age”, no longevity score. Only measurements, and published references with their source.'],
      ['Your data stays yours', 'Health data, processed only with your consent and never used for advertising. You can access or delete it at any time.']
    ]
  },
  science: {
    eyebrow: 'The science',
    title: 'Small signs, measured early.',
    lead: 'Oral function is studied as its own field. Four reference points behind OralScan.',
    items: [
      { fig: '7', unit: 'functions', text: 'measured to describe oral hypofunction: hygiene, dryness, bite force, tongue–lip speed, tongue pressure, chewing and swallowing.', ref: 'minakuchi' },
      { fig: '×2.2', unit: '', text: 'the risk of death associated with “oral frailty” in 2,011 adults aged 65 and over followed in Kashiwa, Japan. An association, not proof of cause.', ref: 'tanaka' },
      { fig: '> 50 %', unit: '', text: 'of people aged 80 and over in Japan had kept at least 20 natural teeth by 2016, the goal of the 8020 campaign launched in 1989.', ref: '8020' },
      { fig: '1', unit: 'photo', text: 'of a chewed two-colour gum, taken with a smartphone, is enough to estimate chewing performance.', ref: 'schimmel' }
    ],
    note: 'These studies describe specific populations. KŌMØ Dental does not diagnose and does not predict your lifespan.',
    refsTitle: 'References'
  },
  waitlist: {
    eyebrow: 'Waitlist',
    title: 'Be among the first.',
    lead: 'OralScan opens in Paris in 2027, first with a limited number of places. Pricing will be shared with the waitlist first.',
    perks: ['Priority access to the first sessions', 'Pricing announced to you first', 'No commitment, unsubscribe in one click'],
    form: {
      first: 'First name', email: 'Email', zip: 'Postcode (optional)', where: 'Where would you prefer?',
      whereOpts: [['home', 'At home'], ['practice', 'At a partner practice'], ['any', 'No preference']],
      consent: 'I agree that KŌMØ may contact me about the launch of KŌMØ Dental. I can unsubscribe at any time.',
      submit: 'Join the waitlist', sending: 'Sending…', ok: 'You’re on the list.', okLead: 'We will write to you before the Paris opening.',
      err: 'Something went wrong. Please try again, or write to us:', required: 'Please fill in this field.', invalidEmail: 'Please enter a valid email.', consentReq: 'Please tick the box to continue.',
      privacy: 'Privacy policy'
    },
    mail: mail('KŌMØ Dental — waitlist')
  },
  faq: {
    eyebrow: 'Questions',
    title: 'Questions.',
    items: [
      ['How much does it cost?', 'Pricing will be announced before opening, to the people on the waitlist first.'],
      ['When and where?', 'In Paris, in 2027. The first sessions will run as a pilot, with a limited number of places.'],
      ['Is this a dental check-up?', 'No. OralScan measures how your mouth works. It does not replace a check-up with your dentist.'],
      ['Will you look for cavities or gum disease?', 'No. We do not diagnose any condition. Photos are a record you can share, not an analysis.'],
      ['Does it hurt?', 'No. You speak, chew a gum, press your tongue on a soft balloon and collect a little saliva in a cup.'],
      ['Who takes the measurements?', 'A trained operator following a written protocol. Saliva tests and photographs inside the mouth are carried out with a partner dental professional.'],
      ['What happens to my data?', 'It is health data. It is processed only with your consent, never used for advertising, and you can access or delete it.']
    ]
  },
  final: { lead: 'Measure how your mouth works today. Follow it for life.', cta: 'Join the waitlist' },
  footer: {
    tagline: 'KŌMØ Dental — oral longevity, measured.',
    disclaimer: 'KŌMØ Dental measures oral function. It does not provide dental care, does not diagnose and does not replace your dentist. Service in preparation, opening in Paris in 2027.',
    partners: 'Dentists and partners: write to us', partnersMail: mail('KŌMØ Dental — partnership'),
    motion: 'KŌMØ Motion', legal: 'Legal notice', privacy: 'Privacy', cookies: 'Cookies', terms: 'Terms', medical: 'Medical information'
  }
};

const fr = {
  langName: 'Français',
  meta: {
    title: 'KŌMØ Dental — Le bilan de longévité orale, à Paris',
    desc: 'OralScan mesure le fonctionnement de votre bouche (salive, langue, mastication) en 45 minutes environ, et le suit d’année en année. Ouverture à Paris en 2027 : inscrivez-vous sur la liste d’attente.'
  },
  skip: 'Aller au contenu',
  menu: 'Menu',
  nav: { offer: 'Le bilan', measures: 'Mesures', passport: 'Dental Passport', process: 'Déroulé', faq: 'Questions' },
  ctaShort: 'Liste d’attente',
  seq: {
    eyebrow: 'KŌMØ Dental · Paris · 2027',
    title: 'La longévité orale, mesurée.',
    lead: 'OralScan mesure le fonctionnement de votre bouche (salive, langue, mastication) et le suit d’année en année.',
    ctaPrimary: 'Rejoindre la liste d’attente',
    ctaSecondary: 'Découvrir le bilan',
    play: { pause: 'Pause', play: 'Lecture', pauseLabel: 'Mettre l’animation en pause', playLabel: 'Reprendre l’animation' },
    chapters: [
      ['Des milliers de fois par jour', 'Votre bouche mâche, avale, parle et sourit. Sans bruit, tous les jours.'],
      ['Une vie de dents', '20 dents de lait, puis 28 à 32 dents définitives. L’objectif 8020 : 20 dents naturelles à 80 ans.'],
      ['La fonction a un rythme', 'Elle se mesure. Et se suit, année après année.']
    ],
    axisAge: 'Âge (années)', axisTeeth: 'Dents naturelles', mark8020: '8020 · 20 dents à 80 ans', milk: '20 dents de lait', permanent: '28 à 32 dents définitives', curveA: 'Conservées', curveB: 'Perdues', illus: 'Illustration, pas des données',
    tagSub: 'Longue vie à vos dents.',
    alt: 'Animation : le gros plan de deux incisives recule jusqu’au sourire entier ; la ligne des dents devient la courbe des dents naturelles au fil de la vie, puis un battement de cœur.'
  },
  offer: {
    eyebrow: 'Le bilan OralScan',
    title: '45 minutes pour mesurer ce que fait votre bouche.',
    lead: 'Un protocole standardisé, de vrais instruments de mesure, un compte rendu clair. Chez vous à Paris, à votre hôtel ou dans un cabinet dentaire partenaire.',
    facts: [['45', 'minutes environ'], ['5', 'fonctions mesurées'], ['0', 'aiguille, rien de douloureux'], ['1', 'Dental Passport, à vous']],
    note: 'Ce n’est pas un bilan dentaire : OralScan mesure la fonction et ne remplace pas votre dentiste.'
  },
  measures: {
    eyebrow: 'Ce que nous mesurons',
    title: 'Cinq fonctions. Mesurées, pas devinées.',
    lead: 'Le même protocole à chaque fois, pour que chaque résultat se compare au suivant.',
    items: [
      { name: 'Salive', what: 'Débit au repos et stimulé, recueilli pendant un temps fixé puis pesé. pH et pouvoir tampon avec un dentiste partenaire.', unit: 'mL/min', icon: 'drop' },
      { name: 'Force de la langue', what: 'Pression maximale de la langue contre le palais, sur un ballonnet souple à usage unique.', unit: 'kPa', icon: 'press' },
      { name: 'Mastication', what: 'Votre façon de mélanger un chewing-gum bicolore en un nombre de mastications fixé, lue sur une photo standardisée.', unit: 'indice de mélange', icon: 'mix' },
      { name: 'Vitesse oro-motrice', what: 'La vitesse et la régularité avec lesquelles vous répétez « pa », « ta » et « ka ».', unit: 'syllabes/s', icon: 'wave' },
      { name: 'Humidité buccale', what: 'Humidité de la surface de la langue, lue par un petit capteur en deux secondes environ.', unit: 'unités de l’appareil', icon: 'mist' },
      { name: 'Photos standardisées', what: 'Des images comparables, seulement avec votre accord, prises avec un dentiste partenaire. Aucun diagnostic automatique.', unit: 'images', icon: 'lens', status: 'Avec un dentiste partenaire' },
      { name: 'Force de morsure', what: 'Force maximale de morsure, avec un capteur dédié.', unit: 'N', icon: 'bite', status: 'Bientôt' }
    ],
    foot: 'Unité et méthode sont fixées à l’avance. Une mesure qui ne peut pas être prise correctement est notée comme telle, avec son motif.'
  },
  passport: {
    eyebrow: 'Votre Dental Passport',
    title: 'Vos résultats. Votre historique. À partager.',
    lead: 'Après le bilan, vous recevez votre Dental Passport : chaque mesure avec son unité et sa méthode, présentée clairement et comparée à vos bilans précédents.',
    points: ['Des valeurs brutes et leurs unités, jamais un score déguisé.', 'Des repères publiés seulement quand ils s’appliquent, toujours avec leur source.', 'Votre historique, année après année, avec la même méthode.', 'Un format pensé pour être partagé avec votre dentiste.'],
    mock: {
      title: 'Dental Passport', sub: 'OralScan · bilan n° 3',
      rows: [['Pression de la langue', 'kPa'], ['Débit salivaire stimulé', 'mL/min'], ['Mastication', 'indice de mélange'], ['Vitesse oro-motrice', 'syll./s']],
      trend: 'Pression de la langue · même méthode', years: ['2027', '2028', '2029'],
      sections: ['Votre bilan', 'Méthodes', 'Résultats', 'Historique', 'Limites', 'Suivi', 'Votre dentiste'],
      caption: 'Maquette. Mise en page illustrative : aucune valeur réelle, aucun score.'
    }
  },
  process: {
    eyebrow: 'Déroulé',
    title: 'Nous venons à vous.',
    steps: [
      ['Réservez', 'Inscrivez-vous sur la liste d’attente : vous serez parmi les premiers invités à réserver à l’ouverture parisienne.'],
      ['Le laboratoire se déplace', 'Un opérateur arrive avec la valise OralScan : chaque instrument numéroté, à sa place.'],
      ['45 minutes', 'Vous parlez, mâchez un chewing-gum, appuyez la langue sur un ballonnet souple et recueillez un peu de salive. C’est tout.'],
      ['Votre Passport', 'Vous recevez vos résultats, puis vous refaites la mesure un an plus tard pour voir ce qui change.']
    ],
    box: {
      title: 'La valise OralScan', lead: 'Une valise, chaque instrument numéroté. Le matériel propre et le matériel utilisé ne partagent jamais un compartiment.',
      upper: 'Plateau supérieur', lower: 'Niveau inférieur', lid: 'Couvercle', fig: 'Valise OralScan, vue de dessus, implantation provisoire',
      note: 'Implantation provisoire : les cotes définitives suivront les dimensions mesurées des instruments.'
    }
  },
  promise: {
    eyebrow: 'Nos engagements',
    title: 'Mesurer la fonction. Laisser le diagnostic au dentiste.',
    items: [
      ['Nous mesurons, nous ne diagnostiquons jamais', 'Caries, maladies des gencives et toute autre affection relèvent de votre dentiste. Si un résultat le justifie, nous vous invitons à le consulter.'],
      ['Pas de score maison', 'Pas d’« âge dentaire », pas de score de longévité. Des mesures, et des repères publiés avec leur source.'],
      ['Vos données restent les vôtres', 'Des données de santé, traitées seulement avec votre accord et jamais utilisées à des fins publicitaires. Vous pouvez y accéder ou les supprimer à tout moment.']
    ]
  },
  science: {
    eyebrow: 'La science',
    title: 'De petits signes, mesurés tôt.',
    lead: 'La fonction orale est un champ d’étude à part entière. Quatre repères derrière OralScan.',
    items: [
      { fig: '7', unit: 'fonctions', text: 'mesurées pour décrire l’hypofonction orale : hygiène, sécheresse, force de morsure, vitesse langue-lèvres, pression de la langue, mastication et déglutition.', ref: 'minakuchi' },
      { fig: '×2,2', unit: '', text: 'le risque de décès associé à la « fragilité orale » chez 2 011 personnes de 65 ans et plus suivies à Kashiwa, au Japon. Une association, pas la preuve d’une cause.', ref: 'tanaka' },
      { fig: '> 50 %', unit: '', text: 'des Japonais de 80 ans et plus avaient conservé au moins 20 dents naturelles en 2016, l’objectif de la campagne 8020 lancée en 1989.', ref: '8020' },
      { fig: '1', unit: 'photo', text: 'd’un chewing-gum bicolore mâché, prise au smartphone, suffit à estimer la performance masticatoire.', ref: 'schimmel' }
    ],
    note: 'Ces études décrivent des populations précises. KŌMØ Dental ne pose pas de diagnostic et ne prédit pas votre espérance de vie.',
    refsTitle: 'Références'
  },
  waitlist: {
    eyebrow: 'Liste d’attente',
    title: 'Soyez parmi les premiers.',
    lead: 'OralScan ouvre à Paris en 2027, d’abord avec un nombre de places limité. Le tarif sera communiqué en priorité aux inscrits.',
    perks: ['Un accès prioritaire aux premières sessions', 'Le tarif annoncé à vous en premier', 'Sans engagement, désinscription en un clic'],
    form: {
      first: 'Prénom', email: 'E-mail', zip: 'Code postal (facultatif)', where: 'Où préférez-vous faire le bilan ?',
      whereOpts: [['home', 'Chez moi'], ['practice', 'En cabinet partenaire'], ['any', 'Peu importe']],
      consent: 'J’accepte que KŌMØ me contacte au sujet du lancement de KŌMØ Dental. Je peux me désinscrire à tout moment.',
      submit: 'Rejoindre la liste d’attente', sending: 'Envoi…', ok: 'Vous êtes sur la liste.', okLead: 'Nous vous écrirons avant l’ouverture parisienne.',
      err: 'L’envoi n’a pas abouti. Réessayez, ou écrivez-nous :', required: 'Champ obligatoire.', invalidEmail: 'Adresse e-mail invalide.', consentReq: 'Cochez la case pour continuer.',
      privacy: 'Politique de confidentialité'
    },
    mail: mail('KŌMØ Dental — liste d’attente')
  },
  faq: {
    eyebrow: 'Questions',
    title: 'Questions.',
    items: [
      ['Combien coûte le bilan ?', 'Le tarif sera annoncé avant l’ouverture, en priorité aux personnes inscrites sur la liste d’attente.'],
      ['Quand et où ?', 'À Paris, en 2027. Les premières sessions se feront dans le cadre d’un pilote, avec un nombre de places limité.'],
      ['Est-ce un bilan dentaire ?', 'Non. OralScan mesure le fonctionnement de votre bouche. Il ne remplace pas le contrôle chez votre dentiste.'],
      ['Allez-vous chercher des caries ou une maladie des gencives ?', 'Non. Nous ne posons aucun diagnostic. Les photos sont une trace que vous pouvez partager, pas une analyse.'],
      ['Est-ce douloureux ?', 'Non. Vous parlez, mâchez un chewing-gum, appuyez la langue sur un ballonnet souple et recueillez un peu de salive dans un godet.'],
      ['Qui réalise les mesures ?', 'Un opérateur formé, qui suit un protocole écrit. Les tests salivaires et les photos de l’intérieur de la bouche sont réalisés avec un professionnel dentaire partenaire.'],
      ['Que deviennent mes données ?', 'Ce sont des données de santé. Elles ne sont traitées qu’avec votre accord, jamais utilisées à des fins publicitaires, et vous pouvez y accéder ou les supprimer.']
    ]
  },
  final: { lead: 'Mesurez aujourd’hui le fonctionnement de votre bouche. Suivez-le toute la vie.', cta: 'Rejoindre la liste d’attente' },
  footer: {
    tagline: 'KŌMØ Dental — la longévité orale, mesurée.',
    disclaimer: 'KŌMØ Dental mesure la fonction orale. Il ne délivre pas de soins dentaires, ne pose pas de diagnostic et ne remplace pas votre dentiste. Service en préparation, ouverture à Paris en 2027.',
    partners: 'Dentistes et partenaires : nous écrire', partnersMail: mail('KŌMØ Dental — partenariat'),
    motion: 'KŌMØ Motion', legal: 'Mentions légales', privacy: 'Confidentialité', cookies: 'Cookies', terms: 'Conditions', medical: 'Information médicale'
  }
};

const es = {
  langName: 'Español',
  meta: {
    title: 'KŌMØ Dental — La evaluación de longevidad oral, en París',
    desc: 'OralScan mide cómo funciona tu boca (saliva, lengua, masticación) en unos 45 minutos y lo sigue año tras año. Apertura en París en 2027: únete a la lista de espera.'
  },
  skip: 'Ir al contenido',
  menu: 'Menú',
  nav: { offer: 'La evaluación', measures: 'Mediciones', passport: 'Dental Passport', process: 'Cómo funciona', faq: 'Preguntas' },
  ctaShort: 'Lista de espera',
  seq: {
    eyebrow: 'KŌMØ Dental · París · 2027',
    title: 'La longevidad oral, medida.',
    lead: 'OralScan mide cómo funciona tu boca (saliva, lengua, masticación) y lo sigue año tras año.',
    ctaPrimary: 'Unirme a la lista de espera',
    ctaSecondary: 'Descubrir la evaluación',
    play: { pause: 'Pausa', play: 'Reproducir', pauseLabel: 'Pausar la animación', playLabel: 'Reanudar la animación' },
    chapters: [
      ['Miles de veces al día', 'Tu boca mastica, traga, habla y sonríe. En silencio, cada día.'],
      ['Una vida de dientes', '20 dientes de leche, luego de 28 a 32 definitivos. El objetivo 8020: 20 dientes naturales a los 80.'],
      ['La función tiene un ritmo', 'Se puede medir. Y seguir, año tras año.']
    ],
    axisAge: 'Edad (años)', axisTeeth: 'Dientes naturales', mark8020: '8020 · 20 dientes a los 80', milk: '20 dientes de leche', permanent: '28 a 32 dientes definitivos', curveA: 'Conservados', curveB: 'Perdidos', illus: 'Ilustración, no datos',
    tagSub: 'Larga vida a tus dientes.',
    alt: 'Animación: el primer plano de dos incisivos se aleja hasta la sonrisa completa; la línea de los dientes se convierte en la curva de los dientes naturales a lo largo de la vida, y luego en un latido.'
  },
  offer: {
    eyebrow: 'La evaluación OralScan',
    title: '45 minutos para medir lo que hace tu boca.',
    lead: 'Un protocolo estandarizado, instrumentos de medida reales y un informe claro. En tu casa en París, en tu hotel o en una clínica dental asociada.',
    facts: [['45', 'minutos aprox.'], ['5', 'funciones medidas'], ['0', 'agujas, nada doloroso'], ['1', 'Dental Passport, tuyo']],
    note: 'No es una revisión dental: OralScan mide la función y no sustituye a tu dentista.'
  },
  measures: {
    eyebrow: 'Qué medimos',
    title: 'Cinco funciones. Medidas, no supuestas.',
    lead: 'El mismo protocolo cada vez, para que cada resultado se pueda comparar con el siguiente.',
    items: [
      { name: 'Saliva', what: 'Flujo en reposo y estimulado, recogido durante un tiempo fijo y pesado. pH y capacidad tampón con un dentista asociado.', unit: 'mL/min', icon: 'drop' },
      { name: 'Fuerza de la lengua', what: 'Presión máxima de la lengua contra el paladar, sobre un globo blando de un solo uso.', unit: 'kPa', icon: 'press' },
      { name: 'Masticación', what: 'Cómo mezclas un chicle bicolor en un número fijo de masticaciones, leído en una foto estandarizada.', unit: 'índice de mezcla', icon: 'mix' },
      { name: 'Velocidad oromotora', what: 'La velocidad y la regularidad con las que repites «pa», «ta» y «ka».', unit: 'sílabas/s', icon: 'wave' },
      { name: 'Humedad oral', what: 'Humedad de la superficie de la lengua, leída por un pequeño sensor en unos dos segundos.', unit: 'unidades del aparato', icon: 'mist' },
      { name: 'Fotos estandarizadas', what: 'Imágenes comparables, solo con tu consentimiento, tomadas con un dentista asociado. Ningún diagnóstico automático.', unit: 'imágenes', icon: 'lens', status: 'Con un dentista asociado' },
      { name: 'Fuerza de mordida', what: 'Fuerza máxima de mordida, con un sensor específico.', unit: 'N', icon: 'bite', status: 'Próximamente' }
    ],
    foot: 'La unidad y el método se fijan de antemano. Una medición que no puede tomarse correctamente se registra como tal, con su motivo.'
  },
  passport: {
    eyebrow: 'Tu Dental Passport',
    title: 'Tus resultados. Tu historial. Para compartir.',
    lead: 'Tras la evaluación recibes tu Dental Passport: cada medición con su unidad y su método, presentada con claridad y comparada con tus evaluaciones anteriores.',
    points: ['Valores brutos y sus unidades, nunca una puntuación disfrazada.', 'Referencias publicadas solo cuando se aplican, siempre con su fuente.', 'Tu historial, año tras año, con el mismo método.', 'Un formato pensado para compartirlo con tu dentista.'],
    mock: {
      title: 'Dental Passport', sub: 'OralScan · evaluación n.º 3',
      rows: [['Presión de la lengua', 'kPa'], ['Flujo salival estimulado', 'mL/min'], ['Masticación', 'índice de mezcla'], ['Velocidad oromotora', 'síl./s']],
      trend: 'Presión de la lengua · mismo método', years: ['2027', '2028', '2029'],
      sections: ['Tu evaluación', 'Métodos', 'Resultados', 'Historial', 'Límites', 'Seguimiento', 'Tu dentista'],
      caption: 'Maqueta. Diseño ilustrativo: ningún valor real, ninguna puntuación.'
    }
  },
  process: {
    eyebrow: 'Cómo funciona',
    title: 'Vamos a ti.',
    steps: [
      ['Reserva', 'Únete a la lista de espera: estarás entre los primeros invitados a reservar cuando abra París.'],
      ['El laboratorio se desplaza', 'Un operador llega con el maletín OralScan: cada instrumento numerado, en su sitio.'],
      ['45 minutos', 'Hablas, masticas un chicle, presionas la lengua sobre un globo blando y recoges un poco de saliva. Eso es todo.'],
      ['Tu Passport', 'Recibes tus resultados y vuelves a medir un año después para ver qué cambia.']
    ],
    box: {
      title: 'El maletín OralScan', lead: 'Un maletín, cada instrumento numerado. El material limpio y el usado nunca comparten compartimento.',
      upper: 'Bandeja superior', lower: 'Nivel inferior', lid: 'Tapa', fig: 'Maletín OralScan, vista superior, distribución provisional',
      note: 'Distribución provisional: las cotas definitivas seguirán las dimensiones medidas de los instrumentos.'
    }
  },
  promise: {
    eyebrow: 'Nuestros compromisos',
    title: 'Medir la función. Dejar el diagnóstico al dentista.',
    items: [
      ['Medimos, nunca diagnosticamos', 'Caries, enfermedad de las encías o cualquier otra afección son competencia de tu dentista. Si un resultado lo justifica, te invitamos a consultarle.'],
      ['Ninguna puntuación propia', 'Ninguna «edad dental», ninguna puntuación de longevidad. Mediciones, y referencias publicadas con su fuente.'],
      ['Tus datos siguen siendo tuyos', 'Datos de salud, tratados solo con tu consentimiento y nunca con fines publicitarios. Puedes acceder a ellos o eliminarlos cuando quieras.']
    ]
  },
  science: {
    eyebrow: 'La ciencia',
    title: 'Pequeñas señales, medidas a tiempo.',
    lead: 'La función oral es un campo de estudio propio. Cuatro referencias detrás de OralScan.',
    items: [
      { fig: '7', unit: 'funciones', text: 'medidas para describir la hipofunción oral: higiene, sequedad, fuerza de mordida, velocidad lengua-labios, presión de la lengua, masticación y deglución.', ref: 'minakuchi' },
      { fig: '×2,2', unit: '', text: 'el riesgo de muerte asociado a la «fragilidad oral» en 2011 personas de 65 años o más seguidas en Kashiwa, Japón. Una asociación, no la prueba de una causa.', ref: 'tanaka' },
      { fig: '> 50 %', unit: '', text: 'de los japoneses de 80 años o más conservaban al menos 20 dientes naturales en 2016, el objetivo de la campaña 8020 iniciada en 1989.', ref: '8020' },
      { fig: '1', unit: 'foto', text: 'de un chicle bicolor masticado, tomada con un smartphone, basta para estimar el rendimiento masticatorio.', ref: 'schimmel' }
    ],
    note: 'Estos estudios describen poblaciones concretas. KŌMØ Dental no diagnostica ni predice tu esperanza de vida.',
    refsTitle: 'Referencias'
  },
  waitlist: {
    eyebrow: 'Lista de espera',
    title: 'Sé de los primeros.',
    lead: 'OralScan abre en París en 2027, primero con plazas limitadas. El precio se comunicará primero a la lista de espera.',
    perks: ['Acceso prioritario a las primeras sesiones', 'El precio, anunciado primero a ti', 'Sin compromiso, baja en un clic'],
    form: {
      first: 'Nombre', email: 'Correo electrónico', zip: 'Código postal (opcional)', where: '¿Dónde prefieres hacer la evaluación?',
      whereOpts: [['home', 'En casa'], ['practice', 'En una clínica asociada'], ['any', 'Me da igual']],
      consent: 'Acepto que KŌMØ me contacte sobre el lanzamiento de KŌMØ Dental. Puedo darme de baja en cualquier momento.',
      submit: 'Unirme a la lista de espera', sending: 'Enviando…', ok: 'Ya estás en la lista.', okLead: 'Te escribiremos antes de la apertura en París.',
      err: 'No se pudo enviar. Inténtalo de nuevo o escríbenos:', required: 'Campo obligatorio.', invalidEmail: 'Correo electrónico no válido.', consentReq: 'Marca la casilla para continuar.',
      privacy: 'Política de privacidad'
    },
    mail: mail('KŌMØ Dental — lista de espera')
  },
  faq: {
    eyebrow: 'Preguntas',
    title: 'Preguntas.',
    items: [
      ['¿Cuánto cuesta?', 'El precio se anunciará antes de la apertura, primero a las personas inscritas en la lista de espera.'],
      ['¿Cuándo y dónde?', 'En París, en 2027. Las primeras sesiones se harán en el marco de un piloto, con plazas limitadas.'],
      ['¿Es una revisión dental?', 'No. OralScan mide cómo funciona tu boca. No sustituye la revisión con tu dentista.'],
      ['¿Buscaréis caries o enfermedad de las encías?', 'No. No hacemos ningún diagnóstico. Las fotos son un registro que puedes compartir, no un análisis.'],
      ['¿Duele?', 'No. Hablas, masticas un chicle, presionas la lengua sobre un globo blando y recoges un poco de saliva en un vaso.'],
      ['¿Quién realiza las mediciones?', 'Un operador formado que sigue un protocolo escrito. Las pruebas de saliva y las fotos del interior de la boca se realizan con un profesional dental asociado.'],
      ['¿Qué pasa con mis datos?', 'Son datos de salud. Solo se tratan con tu consentimiento, nunca con fines publicitarios, y puedes acceder a ellos o borrarlos.']
    ]
  },
  final: { lead: 'Mide hoy cómo funciona tu boca. Síguelo toda la vida.', cta: 'Unirme a la lista de espera' },
  footer: {
    tagline: 'KŌMØ Dental — la longevidad oral, medida.',
    disclaimer: 'KŌMØ Dental mide la función oral. No presta atención dental, no diagnostica y no sustituye a tu dentista. Servicio en preparación, apertura en París en 2027.',
    partners: 'Dentistas y socios: escríbenos', partnersMail: mail('KŌMØ Dental — colaboración'),
    motion: 'KŌMØ Motion', legal: 'Aviso legal', privacy: 'Privacidad', cookies: 'Cookies', terms: 'Condiciones', medical: 'Información médica'
  }
};

export const T = { en, fr, es };
