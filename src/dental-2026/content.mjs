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
    lead: 'OralScan measures your saliva, the strength and agility of your tongue, and your chewing, in about 45 minutes. Then follows them year after year.',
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
    title: 'An assessment that measures how your mouth works.',
    lead: 'About 45 minutes, with real measuring instruments and a written protocol. At home in Paris, at your hotel or at a partner dental practice.',
    pillars: [
      ['Measure', 'Four functions of the mouth, with measuring instruments and always the same method.'],
      ['Understand', 'A clear report: every value with its unit, its method and its limits.'],
      ['Follow', 'The same assessment every year, at the same time of day, to see what really changes.']
    ],
    facts: [
      ['45', 'minutes, about'],
      ['4', 'functions measured'],
      ['0', 'needles, nothing painful'],
      ['1', 'Dental Passport, yours to keep']
    ],
    note: 'Not a dental check-up: OralScan measures function and does not replace your dentist.'
  },
  why: {
    eyebrow: 'Why',
    title: 'Your dentist looks after your teeth. OralScan measures how your mouth works.',
    lead: 'Producing saliva, chewing, moving your tongue: these functions change slowly and quietly. OralScan measures them so you can follow them. The two work together.',
    cols: ['At your dentist', 'With OralScan'],
    rows: [
      ['The goal', 'Prevent, diagnose and treat.', 'Measure and follow, without diagnosis.'],
      ['What is looked at', 'Teeth, gums, X-rays.', 'Saliva, tongue strength and agility, chewing.'],
      ['What you get', 'A diagnosis and, if needed, treatment.', 'Measured values, each with its unit and method.'],
      ['How often', 'As your dentist advises.', 'Once a year, with the same protocol.']
    ],
    foot: 'Your Dental Passport is made to be shared with your dentist. If a result warrants it, we invite you to see them.'
  },
  measures: {
    eyebrow: 'The measures',
    title: 'What you do. What we measure.',
    lead: 'Four simple tests, always in the same order and with the same method, so each result can be compared with the next.',
    labels: { do: 'What you do', measure: 'What we measure', time: 'Time', method: 'Method' },
    items: [
      { key: 'saliva', name: 'Saliva', unit: 'mL/min', do: 'For five minutes, without talking, you let saliva gather and collect it in a tube. Then you chew for a few minutes to stimulate it.', measure: 'Saliva flow, at rest and then when the mouth is working, by weighing on a scale accurate to a hundredth of a gram.', time: 'About 10 min', method: 'Published methods: spitting method (Navazesh), Saxon test.' },
      { key: 'tongue', name: 'Tongue strength', unit: 'kPa', do: 'You place a soft bulb, reserved for you, on your tongue and press it against the roof of your mouth for two to three seconds. A few times, with rest in between.', measure: 'The maximum pressure your tongue exerts against the palate.', time: 'About 4 min', method: 'Dedicated tongue-pressure measuring device.' },
      { key: 'ddk', name: 'Tongue and lip agility', unit: 'syllables/s', do: 'You repeat “pa”, then “ta”, then “ka”, as fast and as clearly as you can, five seconds each.', measure: 'The number of syllables per second, for each of the three.', time: 'About 4 min', method: 'Published method (oral diadochokinesis). Automatic counting is checked by hand during the pilot.', status: 'Being validated' },
      { key: 'chew', name: 'Chewing', unit: 'index from 0 to 1', do: 'You chew a two-colour gum normally, a set number of times, then a second one. Both are photographed in a light box.', measure: 'How well the two colours have mixed: the lower the index, the more even the mix.', time: 'About 6 min', method: 'Published method (two-colour gum). Our image analysis is checked during the pilot.', status: 'Being validated' },
      { key: 'dry', name: 'Dry mouth', unit: 'self-reported', do: 'You answer a question about how dry your mouth feels.', measure: 'What you feel, recorded as an answer, never presented as a measurement.', time: '1 min', method: 'Questionnaire. A sensor-based measurement is planned for a later version.' }
    ],
    extras: [
      ['With a partner dentist', 'Saliva analysis (pH, buffering capacity, viscosity) and standardised photos of the mouth, taken with your consent. No automated diagnosis.'],
      ['Coming later', 'Bite force and tongue moisture, measured with sensors.']
    ],
    foot: 'A measurement that cannot be taken properly is recorded as such, with the reason.'
  },
  passport: {
    eyebrow: 'Your Dental Passport',
    title: 'Your results. Your history. Yours to share.',
    lead: 'After the assessment you receive your Dental Passport: every measurement with its unit and its method, laid out clearly and compared with your previous assessments.',
    points: ['Raw values and units, never a score in disguise.', 'Published references only where they apply, always with their source.', 'Your history, year after year, with the same method.', 'A format made to be shared with your dentist.'],
    mock: {
      title: 'Dental Passport', sub: 'OralScan · assessment no. 3',
      rows: [['Tongue pressure', 'kPa'], ['Saliva flow, stimulated', 'mL/min'], ['Chewing', 'mixing index'], ['Tongue and lip agility', 'syll./s']],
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
    timeline: {
      title: 'Your 45 minutes',
      total: '≈ 43 min',
      before: ['Before', 'In the hour before: no food, no drinks other than water, no smoking, no chewing gum, no brushing. Your follow-up assessments take place at the same time of day, within an hour.'],
      segs: [
        ['Welcome and questionnaire', 11],
        ['Saliva and dry mouth', 11],
        ['Tongue', 4],
        ['Pa · ta · ka', 4],
        ['Chewing', 6],
        ['Checks and results', 7]
      ],
      note: 'Estimated durations, to be timed during the pilot. With a partner dentist (saliva analysis and photos), allow about an hour.'
    },
    box: {
      title: 'The OralScan case', lead: 'One case, every instrument numbered. Clean and used items never share a compartment.',
      upper: 'Upper tray', lower: 'Lower level', lid: 'Lid', fig: 'OralScan case, top view, provisional layout',
      note: 'Provisional layout: final dimensions will follow the instruments’ measured sizes.'
    }
  },
  who: {
    eyebrow: 'Who it’s for',
    title: 'For people who want to follow their mouth over time.',
    items: [
      ['You want a starting point', 'Measure today, to have a reference to compare the following years against.'],
      ['You already track your health', 'Sleep, activity, blood tests: how your mouth works is often missing from the picture.'],
      ['You support someone close', 'A needle-free assessment that can take place at home, with a report to share with their dentist.']
    ],
    limit: 'Pain, bleeding, a broken tooth or a symptom that worries you? That is not OralScan’s role: see your dentist directly.'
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
    perks: ['Priority access to the first sessions', 'Pricing announced to you first', 'No commitment, unsubscribe whenever you ask'],
    form: {
      first: 'First name', email: 'Email', zip: 'Postcode (optional)', where: 'Where would you prefer?',
      whereOpts: [['home', 'At home'], ['practice', 'At a partner practice'], ['any', 'No preference']],
      consent: 'I agree that KŌMØ may contact me about the launch of KŌMØ Dental. I can unsubscribe at any time.',
      submit: 'Join the waitlist', sending: 'Sending…', ok: 'You’re on the list.', okLead: 'We will write to you before the Paris opening.',
      err: 'Something went wrong. Please try again, or write to us:', required: 'Please fill in this field.', invalidEmail: 'Please enter a valid email.', consentReq: 'Please tick the box to continue.',
      mailTitle: 'One last step: send your sign-up.', mailLead: 'Your request is ready in an email. Open it and send it: we will add you to the list as soon as it arrives.', mailCta: 'Open the email', mailIntro: 'Hello, I would like to join the KŌMØ Dental waitlist.',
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
      ['Does it hurt?', 'No. You collect a little saliva, press your tongue on a soft bulb, repeat a few syllables and chew two pieces of gum.'],
      ['How do I prepare?', 'In the hour before the assessment: no food, no drinks other than water, no smoking, no chewing gum, no brushing. If that is not possible, the assessment can still go ahead (it is noted in your report) or be rescheduled.'],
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
    lead: 'OralScan mesure en 45 minutes environ votre salive, la force et l’agilité de votre langue, et votre mastication. Puis les suit d’année en année.',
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
    title: 'Un bilan qui mesure comment fonctionne votre bouche.',
    lead: 'En 45 minutes environ, avec de vrais instruments de mesure et un protocole écrit. Chez vous à Paris, à votre hôtel ou dans un cabinet dentaire partenaire.',
    pillars: [
      ['Mesurer', 'Quatre fonctions de la bouche, avec des instruments de mesure et toujours la même méthode.'],
      ['Comprendre', 'Un compte rendu clair : chaque valeur avec son unité, sa méthode et ses limites.'],
      ['Suivre', 'Le même bilan chaque année, à la même heure, pour voir ce qui change vraiment.']
    ],
    facts: [
      ['45', 'minutes environ'],
      ['4', 'fonctions mesurées'],
      ['0', 'aiguille, rien de douloureux'],
      ['1', 'Dental Passport, à vous']
    ],
    note: 'Ce n’est pas un bilan dentaire : OralScan mesure la fonction et ne remplace pas votre dentiste.'
  },
  why: {
    eyebrow: 'Pourquoi',
    title: 'Votre dentiste soigne vos dents. OralScan mesure comment votre bouche fonctionne.',
    lead: 'Saliver, mâcher, bouger la langue : ces fonctions changent lentement, sans bruit. OralScan les mesure pour que vous puissiez les suivre. Les deux se complètent.',
    cols: ['Chez votre dentiste', 'Avec OralScan'],
    rows: [
      ['Le but', 'Prévenir, diagnostiquer et soigner.', 'Mesurer et suivre, sans diagnostic.'],
      ['Ce qui est regardé', 'Dents, gencives, radiographies.', 'Salive, force et agilité de la langue, mastication.'],
      ['Ce que vous obtenez', 'Un diagnostic et, si besoin, un traitement.', 'Des valeurs mesurées, chacune avec son unité et sa méthode.'],
      ['Le rythme', 'Celui que votre dentiste vous conseille.', 'Une fois par an, avec le même protocole.']
    ],
    foot: 'Votre Dental Passport est fait pour être partagé avec votre dentiste. Si un résultat le justifie, nous vous invitons à le consulter.'
  },
  measures: {
    eyebrow: 'Les mesures',
    title: 'Ce que vous faites. Ce que nous mesurons.',
    lead: 'Quatre tests simples, toujours dans le même ordre et avec la même méthode, pour que chaque résultat se compare au suivant.',
    labels: { do: 'Ce que vous faites', measure: 'Ce que nous mesurons', time: 'Durée', method: 'Méthode' },
    items: [
      { key: 'saliva', name: 'Salive', unit: 'mL/min', do: 'Pendant cinq minutes, sans parler, vous laissez venir la salive et la recueillez dans un tube. Puis vous mâchez quelques minutes pour la stimuler.', measure: 'Le débit de salive, au repos puis quand la bouche travaille, par pesée sur une balance au centième de gramme.', time: '10 min environ', method: 'Méthodes publiées : recueil par crachat (Navazesh), test de Saxon.' },
      { key: 'tongue', name: 'Force de la langue', unit: 'kPa', do: 'Vous placez sur la langue un ballonnet souple, réservé à vous, et l’écrasez contre le palais deux à trois secondes. Quelques essais, avec du repos entre chacun.', measure: 'La pression maximale que votre langue exerce contre le palais.', time: '4 min environ', method: 'Appareil dédié à la mesure de la pression de la langue.' },
      { key: 'ddk', name: 'Agilité de la langue et des lèvres', unit: 'syllabes/s', do: 'Vous répétez « pa », puis « ta », puis « ka », le plus vite et le plus distinctement possible, cinq secondes chacun.', measure: 'Le nombre de syllabes par seconde, pour chacune des trois.', time: '4 min environ', method: 'Méthode publiée (diadococinésie orale). Le comptage automatique est vérifié à la main pendant le pilote.', status: 'En validation' },
      { key: 'chew', name: 'Mastication', unit: 'indice de 0 à 1', do: 'Vous mâchez normalement une gomme bicolore, un nombre de fois fixé, puis une seconde. Elles sont photographiées dans une boîte à lumière.', measure: 'Comment les deux couleurs se sont mélangées : plus l’indice est bas, plus le mélange est homogène.', time: '6 min environ', method: 'Méthode publiée (gomme bicolore). Notre analyse d’image est vérifiée pendant le pilote.', status: 'En validation' },
      { key: 'dry', name: 'Bouche sèche', unit: 'déclaratif', do: 'Vous répondez à une question sur la sensation de bouche sèche.', measure: 'Ce que vous ressentez, noté comme une réponse, jamais présenté comme une mesure.', time: '1 min', method: 'Questionnaire. Une mesure par capteur est prévue dans une version suivante.' }
    ],
    extras: [
      ['Avec un dentiste partenaire', 'Analyse de la salive (pH, pouvoir tampon, viscosité) et photos standardisées de la bouche, prises avec votre accord. Aucun diagnostic automatique.'],
      ['Plus tard', 'Force de morsure et humidité de la langue, mesurées par capteur.']
    ],
    foot: 'Une mesure qui ne peut pas être prise correctement est notée comme telle, avec son motif.'
  },
  passport: {
    eyebrow: 'Votre Dental Passport',
    title: 'Vos résultats. Votre historique. À partager.',
    lead: 'Après le bilan, vous recevez votre Dental Passport : chaque mesure avec son unité et sa méthode, présentée clairement et comparée à vos bilans précédents.',
    points: ['Des valeurs brutes et leurs unités, jamais un score déguisé.', 'Des repères publiés seulement quand ils s’appliquent, toujours avec leur source.', 'Votre historique, année après année, avec la même méthode.', 'Un format pensé pour être partagé avec votre dentiste.'],
    mock: {
      title: 'Dental Passport', sub: 'OralScan · bilan n° 3',
      rows: [['Pression de la langue', 'kPa'], ['Débit salivaire stimulé', 'mL/min'], ['Mastication', 'indice de mélange'], ['Agilité langue et lèvres', 'syll./s']],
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
    timeline: {
      title: 'Vos 45 minutes',
      total: '≈ 43 min',
      before: ['Avant', 'Pendant l’heure qui précède : ni repas, ni boisson autre que l’eau, ni tabac, ni chewing-gum, ni brossage. Vos bilans suivants auront lieu à la même heure, à une heure près.'],
      segs: [
        ['Accueil et questionnaire', 11],
        ['Salive et bouche sèche', 11],
        ['Langue', 4],
        ['Pa · ta · ka', 4],
        ['Mastication', 6],
        ['Vérification et restitution', 7]
      ],
      note: 'Durées estimées, chronométrées pendant le pilote. Avec un dentiste partenaire (analyse de la salive et photos), comptez une heure environ.'
    },
    box: {
      title: 'La valise OralScan', lead: 'Une valise, chaque instrument numéroté. Le matériel propre et le matériel utilisé ne partagent jamais un compartiment.',
      upper: 'Plateau supérieur', lower: 'Niveau inférieur', lid: 'Couvercle', fig: 'Valise OralScan, vue de dessus, implantation provisoire',
      note: 'Implantation provisoire : les cotes définitives suivront les dimensions mesurées des instruments.'
    }
  },
  who: {
    eyebrow: 'Pour qui',
    title: 'Pour celles et ceux qui veulent suivre leur bouche dans le temps.',
    items: [
      ['Vous voulez un point de départ', 'Mesurer aujourd’hui, pour avoir une référence à laquelle comparer les années suivantes.'],
      ['Vous suivez déjà votre santé', 'Sommeil, activité, prises de sang : le fonctionnement de la bouche manque souvent au tableau.'],
      ['Vous accompagnez un proche', 'Un bilan sans aiguille, qui peut se faire à domicile, avec un compte rendu à partager avec son dentiste.']
    ],
    limit: 'Une douleur, un saignement, une dent cassée ou un symptôme qui vous inquiète ? Ce n’est pas le rôle d’OralScan : consultez directement votre dentiste.'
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
    perks: ['Un accès prioritaire aux premières sessions', 'Le tarif annoncé à vous en premier', 'Sans engagement, désinscription sur simple demande'],
    form: {
      first: 'Prénom', email: 'E-mail', zip: 'Code postal (facultatif)', where: 'Où préférez-vous faire le bilan ?',
      whereOpts: [['home', 'Chez moi'], ['practice', 'En cabinet partenaire'], ['any', 'Peu importe']],
      consent: 'J’accepte que KŌMØ me contacte au sujet du lancement de KŌMØ Dental. Je peux me désinscrire à tout moment.',
      submit: 'Rejoindre la liste d’attente', sending: 'Envoi…', ok: 'Vous êtes sur la liste.', okLead: 'Nous vous écrirons avant l’ouverture parisienne.',
      err: 'L’envoi n’a pas abouti. Réessayez, ou écrivez-nous :', required: 'Champ obligatoire.', invalidEmail: 'Adresse e-mail invalide.', consentReq: 'Cochez la case pour continuer.',
      mailTitle: 'Dernière étape : envoyez votre inscription.', mailLead: 'Votre demande est prête dans un e-mail. Ouvrez-le et envoyez-le : nous vous inscrirons dès sa réception.', mailCta: 'Ouvrir l’e-mail', mailIntro: 'Bonjour, je souhaite rejoindre la liste d’attente KŌMØ Dental.',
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
      ['Est-ce douloureux ?', 'Non. Vous recueillez un peu de salive, appuyez la langue sur un ballonnet souple, répétez quelques syllabes et mâchez deux gommes.'],
      ['Comment me préparer ?', 'Pendant l’heure qui précède le bilan : ni repas, ni boisson autre que l’eau, ni tabac, ni chewing-gum, ni brossage. Si ce n’est pas possible, le bilan peut avoir lieu quand même (c’est noté dans votre compte rendu) ou être reporté.'],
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
    lead: 'OralScan mide en unos 45 minutos tu saliva, la fuerza y la agilidad de tu lengua y tu masticación. Y las sigue año tras año.',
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
    title: 'Una evaluación que mide cómo funciona tu boca.',
    lead: 'Unos 45 minutos, con instrumentos de medida reales y un protocolo escrito. En tu casa en París, en tu hotel o en una clínica dental asociada.',
    pillars: [
      ['Medir', 'Cuatro funciones de la boca, con instrumentos de medida y siempre el mismo método.'],
      ['Entender', 'Un informe claro: cada valor con su unidad, su método y sus límites.'],
      ['Seguir', 'La misma evaluación cada año, a la misma hora, para ver qué cambia de verdad.']
    ],
    facts: [
      ['45', 'minutos aprox.'],
      ['4', 'funciones medidas'],
      ['0', 'agujas, nada doloroso'],
      ['1', 'Dental Passport, tuyo']
    ],
    note: 'No es una revisión dental: OralScan mide la función y no sustituye a tu dentista.'
  },
  why: {
    eyebrow: 'Por qué',
    title: 'Tu dentista cuida tus dientes. OralScan mide cómo funciona tu boca.',
    lead: 'Producir saliva, masticar, mover la lengua: estas funciones cambian despacio y en silencio. OralScan las mide para que puedas seguirlas. Ambos se complementan.',
    cols: ['En tu dentista', 'Con OralScan'],
    rows: [
      ['El objetivo', 'Prevenir, diagnosticar y tratar.', 'Medir y seguir, sin diagnóstico.'],
      ['Qué se observa', 'Dientes, encías, radiografías.', 'Saliva, fuerza y agilidad de la lengua, masticación.'],
      ['Qué obtienes', 'Un diagnóstico y, si hace falta, un tratamiento.', 'Valores medidos, cada uno con su unidad y su método.'],
      ['Con qué frecuencia', 'La que te aconseje tu dentista.', 'Una vez al año, con el mismo protocolo.']
    ],
    foot: 'Tu Dental Passport está pensado para compartirlo con tu dentista. Si un resultado lo justifica, te invitamos a consultarle.'
  },
  measures: {
    eyebrow: 'Las mediciones',
    title: 'Lo que haces. Lo que medimos.',
    lead: 'Cuatro pruebas sencillas, siempre en el mismo orden y con el mismo método, para que cada resultado se compare con el siguiente.',
    labels: { do: 'Lo que haces', measure: 'Lo que medimos', time: 'Duración', method: 'Método' },
    items: [
      { key: 'saliva', name: 'Saliva', unit: 'mL/min', do: 'Durante cinco minutos, sin hablar, dejas que la saliva se acumule y la recoges en un tubo. Después masticas unos minutos para estimularla.', measure: 'El flujo de saliva, en reposo y después con la boca en actividad, pesándola en una balanza de una centésima de gramo.', time: 'Unos 10 min', method: 'Métodos publicados: recogida por expectoración (Navazesh), test de Saxon.' },
      { key: 'tongue', name: 'Fuerza de la lengua', unit: 'kPa', do: 'Colocas sobre la lengua un globo blando, reservado para ti, y lo aprietas contra el paladar dos o tres segundos. Varios intentos, con descanso entre cada uno.', measure: 'La presión máxima que tu lengua ejerce contra el paladar.', time: 'Unos 4 min', method: 'Aparato dedicado a medir la presión de la lengua.' },
      { key: 'ddk', name: 'Agilidad de lengua y labios', unit: 'sílabas/s', do: 'Repites «pa», luego «ta», luego «ka», lo más rápido y claro posible, cinco segundos cada una.', measure: 'El número de sílabas por segundo, para cada una de las tres.', time: 'Unos 4 min', method: 'Método publicado (diadococinesia oral). El recuento automático se verifica a mano durante el piloto.', status: 'En validación' },
      { key: 'chew', name: 'Masticación', unit: 'índice de 0 a 1', do: 'Masticas con normalidad un chicle bicolor un número fijo de veces, y luego un segundo. Ambos se fotografían en una caja de luz.', measure: 'Cómo se han mezclado los dos colores: cuanto más bajo el índice, más homogénea la mezcla.', time: 'Unos 6 min', method: 'Método publicado (chicle bicolor). Nuestro análisis de imagen se verifica durante el piloto.', status: 'En validación' },
      { key: 'dry', name: 'Boca seca', unit: 'declarado', do: 'Respondes a una pregunta sobre la sensación de boca seca.', measure: 'Lo que sientes, anotado como una respuesta, nunca presentado como una medición.', time: '1 min', method: 'Cuestionario. Una medición con sensor está prevista en una versión posterior.' }
    ],
    extras: [
      ['Con un dentista asociado', 'Análisis de la saliva (pH, capacidad tampón, viscosidad) y fotos estandarizadas de la boca, con tu consentimiento. Ningún diagnóstico automático.'],
      ['Más adelante', 'Fuerza de mordida y humedad de la lengua, medidas con sensores.']
    ],
    foot: 'Una medición que no puede tomarse correctamente se anota como tal, con su motivo.'
  },
  passport: {
    eyebrow: 'Tu Dental Passport',
    title: 'Tus resultados. Tu historial. Para compartir.',
    lead: 'Tras la evaluación recibes tu Dental Passport: cada medición con su unidad y su método, presentada con claridad y comparada con tus evaluaciones anteriores.',
    points: ['Valores brutos y sus unidades, nunca una puntuación disfrazada.', 'Referencias publicadas solo cuando se aplican, siempre con su fuente.', 'Tu historial, año tras año, con el mismo método.', 'Un formato pensado para compartirlo con tu dentista.'],
    mock: {
      title: 'Dental Passport', sub: 'OralScan · evaluación n.º 3',
      rows: [['Presión de la lengua', 'kPa'], ['Flujo salival estimulado', 'mL/min'], ['Masticación', 'índice de mezcla'], ['Agilidad lengua y labios', 'síl./s']],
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
    timeline: {
      title: 'Tus 45 minutos',
      total: '≈ 43 min',
      before: ['Antes', 'Durante la hora previa: ni comida, ni bebidas que no sean agua, ni tabaco, ni chicle, ni cepillado. Tus evaluaciones de seguimiento se harán a la misma hora, con una hora de margen.'],
      segs: [
        ['Bienvenida y cuestionario', 11],
        ['Saliva y boca seca', 11],
        ['Lengua', 4],
        ['Pa · ta · ka', 4],
        ['Masticación', 6],
        ['Comprobación y resultados', 7]
      ],
      note: 'Duraciones estimadas, que se cronometrarán durante el piloto. Con un dentista asociado (análisis de saliva y fotos), cuenta alrededor de una hora.'
    },
    box: {
      title: 'El maletín OralScan', lead: 'Un maletín, cada instrumento numerado. El material limpio y el usado nunca comparten compartimento.',
      upper: 'Bandeja superior', lower: 'Nivel inferior', lid: 'Tapa', fig: 'Maletín OralScan, vista superior, distribución provisional',
      note: 'Distribución provisional: las cotas definitivas seguirán las dimensiones medidas de los instrumentos.'
    }
  },
  who: {
    eyebrow: 'Para quién',
    title: 'Para quienes quieren seguir su boca en el tiempo.',
    items: [
      ['Quieres un punto de partida', 'Medir hoy para tener una referencia con la que comparar los años siguientes.'],
      ['Ya sigues tu salud', 'Sueño, actividad, análisis de sangre: el funcionamiento de la boca suele faltar en el cuadro.'],
      ['Acompañas a un ser querido', 'Una evaluación sin agujas, que puede hacerse a domicilio, con un informe para compartir con su dentista.']
    ],
    limit: '¿Dolor, sangrado, un diente roto o un síntoma que te preocupa? No es el papel de OralScan: consulta directamente a tu dentista.'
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
    perks: ['Acceso prioritario a las primeras sesiones', 'El precio, anunciado primero a ti', 'Sin compromiso, baja cuando lo pidas'],
    form: {
      first: 'Nombre', email: 'Correo electrónico', zip: 'Código postal (opcional)', where: '¿Dónde prefieres hacer la evaluación?',
      whereOpts: [['home', 'En casa'], ['practice', 'En una clínica asociada'], ['any', 'Me da igual']],
      consent: 'Acepto que KŌMØ me contacte sobre el lanzamiento de KŌMØ Dental. Puedo darme de baja en cualquier momento.',
      submit: 'Unirme a la lista de espera', sending: 'Enviando…', ok: 'Ya estás en la lista.', okLead: 'Te escribiremos antes de la apertura en París.',
      err: 'No se pudo enviar. Inténtalo de nuevo o escríbenos:', required: 'Campo obligatorio.', invalidEmail: 'Correo electrónico no válido.', consentReq: 'Marca la casilla para continuar.',
      mailTitle: 'Último paso: envía tu inscripción.', mailLead: 'Tu solicitud está lista en un correo. Ábrelo y envíalo: te inscribiremos en cuanto llegue.', mailCta: 'Abrir el correo', mailIntro: 'Hola, quiero unirme a la lista de espera de KŌMØ Dental.',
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
      ['¿Duele?', 'No. Recoges un poco de saliva, aprietas la lengua sobre un globo blando, repites unas sílabas y masticas dos chicles.'],
      ['¿Cómo me preparo?', 'Durante la hora previa a la evaluación: ni comida, ni bebidas que no sean agua, ni tabaco, ni chicle, ni cepillado. Si no es posible, la evaluación puede hacerse igualmente (se anota en tu informe) o aplazarse.'],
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
