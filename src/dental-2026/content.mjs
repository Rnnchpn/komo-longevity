// KŌMØ Dental — contenus de la page « The future of oral longevity » (EN, FR, ES).
// Règles éditoriales : aucune promesse, aucun diagnostic, aucun tarif, aucun score de longévité.
// Le programme est en préparation : rien ne doit laisser croire que le service est déjà ouvert.
// Sources vérifiées le 08/12/2026 (voir docs/oralscan/ pour le dossier complet).

export const ORIGIN = 'https://komolongevity.com';
export const EMAIL = 'contact@komolongevity.com';
export const LANGS = ['en', 'fr', 'es'];
export const ROUTES = { en: '/dental/', fr: '/fr/dental/', es: '/es/dental/' };
export const HOME = { en: '/en/', fr: '/fr/', es: '/es/' };
export const LOCALE = { en: 'en_GB', fr: 'fr_FR', es: 'es_ES' };
export const TAGLINE = 'Long live your teeth with KŌMØ.';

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
    title: 'The future of oral longevity — KŌMØ Dental',
    desc: 'KŌMØ Dental is building OralScan: a mobile lab that measures how your mouth works — saliva, tongue, chewing — the way we measure strength and balance. Pilot in preparation in Paris.'
  },
  skip: 'Skip to content',
  nav: { measures: 'Measures', science: 'Science', box: 'The box', method: 'Rules', roadmap: 'Roadmap', faq: 'Questions' },
  cta: 'Join the pilot',
  ctaMail: mail('KŌMØ Dental — Paris pilot list'),
  menu: 'Menu',
  seq: {
    eyebrow: 'KŌMØ Dental · Research programme · Paris',
    title: 'The future of oral longevity.',
    lead: 'Your mouth chews, swallows, speaks and protects, thousands of times a day. Its function can be measured, and followed over a lifetime.',
    scroll: 'Scroll',
    figs: [
      ['Fig. 01', 'Upper central incisors, close-up. The fine horizontal ridges are perikymata: growth lines laid down in the enamel as the tooth formed.'],
      ['Fig. 02', 'Upper arch, front view. The line of the biting edges draws the smile curve.'],
      ['Fig. 03', 'A life in teeth: 20 milk teeth, then 28 to 32 permanent ones. The 8020 goal: still 20 natural teeth at 80.'],
      ['Fig. 04', 'The rhythm of a life.']
    ],
    axisAge: 'Age (years)', axisTeeth: 'Natural teeth', mark8020: '8020 · 20 teeth at 80', milk: '20 milk teeth', permanent: '28–32 permanent teeth', curveA: 'Kept', curveB: 'Lost', illus: 'Illustration, not data',
    tagSub: 'Oral function, followed for life.',
    alt: 'Animation: a close-up of two front teeth pulls back to a full smile; the smile line becomes a lifetime curve of natural teeth, then a heartbeat.'
  },
  statement: 'We count teeth. We rarely measure what they do. Chewing, saliva, tongue strength and speed decline quietly, years before eating becomes difficult. Measuring early means seeing it before you feel it.',
  measures: {
    eyebrow: 'What we will measure',
    title: 'Nine modules. One standard protocol.',
    lead: 'Non-invasive measurements, taken the same way every time, so that your results can be compared from one year to the next.',
    head: ['Code', 'Function', 'What is measured', 'Unit', 'Status'],
    items: [
      ['S01', 'Saliva quality', 'pH and buffering capacity of resting and stimulated saliva, on colour test strips.', 'pH · score', 'V1 · with a partner dentist'],
      ['S02', 'Saliva flow', 'Resting and stimulated flow, collected over a timed period and weighed to 0.01 g.', 'mL/min', 'V1'],
      ['S03', 'Tongue pressure', 'Maximum pressure of the tongue against the palate, on a soft single-use balloon.', 'kPa', 'V1'],
      ['S04', 'Oral motor speed', 'How fast and how regularly you repeat “pa”, “ta” and “ka”.', 'syllables/s', 'V1'],
      ['S05', 'Oral moisture', 'Moisture of the tongue’s surface, read by a small sensor in about two seconds.', 'device units', 'V1'],
      ['S06', 'Chewing', 'How well you mix a two-colour gum in a set number of chews, analysed from a standard photo.', 'mixing index', 'V1'],
      ['S07', 'Bite force', 'Maximum bite force, with a dedicated sensor.', 'N', 'V2'],
      ['S08', 'Photo record', 'Standardised, comparable photographs, taken only with your consent. No automated diagnosis.', 'images', 'V1 · with a partner dentist'],
      ['S09', 'Questionnaire', 'Habits and declared dental history, kept apart from instrument measurements.', '—', 'V1']
    ],
    foot: 'Unit and method are fixed in advance. A measurement that cannot be taken properly is recorded as such, with the reason.'
  },
  science: {
    eyebrow: 'The science',
    title: 'Small signs, measured early.',
    lead: 'Oral function is studied as its own field. Four reference points behind the programme.',
    items: [
      { fig: '7', unit: 'functions', text: 'measured to describe oral hypofunction: hygiene, dryness, bite force, tongue–lip speed, tongue pressure, chewing and swallowing.', ref: 'minakuchi' },
      { fig: '×2.2', unit: '', text: 'the risk of death associated with “oral frailty” in 2,011 adults aged 65 and over followed in Kashiwa, Japan. An association, not proof of cause.', ref: 'tanaka' },
      { fig: '> 50 %', unit: '', text: 'of people aged 80 and over in Japan had kept at least 20 natural teeth by 2016, the goal of the 8020 campaign launched in 1989.', ref: '8020' },
      { fig: '1', unit: 'photo', text: 'of a chewed two-colour gum, taken with a smartphone, is enough to estimate chewing performance.', ref: 'schimmel' }
    ],
    note: 'These studies describe specific populations. KŌMØ Dental does not diagnose and does not predict your lifespan.',
    refsTitle: 'References'
  },
  box: {
    eyebrow: 'The OralScan box',
    title: 'One case. Nine modules.',
    lead: 'Every instrument has its numbered place. Clean and used items never share a compartment. Designed to be carried by one person and set up in under 15 minutes: a design target that the pilot will put to the test.',
    upper: 'Upper tray', lower: 'Lower level', lid: 'Lid', fig: 'Fig. 05 — OralScan Box V1, top view, provisional layout',
    note: 'Provisional layout: final dimensions will follow the instruments’ measured sizes.',
    where: [['Home', 'At home'], ['Hotel', 'In a hotel suite'], ['Centre', 'In a longevity centre'], ['Practice', 'In a partner dental practice']]
  },
  method: {
    eyebrow: 'Our rules',
    title: 'Measure function. Leave diagnosis to your dentist.',
    items: [
      ['Measure, never diagnose', 'We measure function. Caries, gum disease and any other condition remain your dentist’s call.'],
      ['Declared and measured, never mixed', 'What you tell us and what the instruments read are stored and shown separately.'],
      ['Published references only', 'No home-made thresholds. When we show a reference value, we cite it, with its population and method.'],
      ['Your dentist stays in the loop', 'You can share your results with your dentist. If something is outside the published references, we refer you.'],
      ['Photos with consent', 'Images are taken only with your explicit consent and handled as health data.'],
      ['No longevity score', 'No “dental age”, no score dressed up as validated, until the science supports it.']
    ]
  },
  roadmap: {
    eyebrow: 'Roadmap',
    title: 'Where we are.',
    now: 'Now',
    items: [
      ['30 days', 'Prototype', 'Instruments sourced, regulatory review, first box assembled, written protocol.'],
      ['90 days', 'Pilot', 'Volunteers in Paris: repeatability, real duration, report design.'],
      ['6–18 months', 'Evidence', 'Follow-up over time with partner dentists, and the conditions for scientific validation.']
    ]
  },
  partners: {
    eyebrow: 'Partners',
    title: 'Dentists, longevity centres, hotels.',
    lead: 'We are looking for dental practices to supervise the measurements that require them, and for places to host the first sessions.',
    cta: 'Talk to us',
    mail: mail('KŌMØ Dental — partnership')
  },
  faq: {
    eyebrow: 'Questions',
    title: 'Questions.',
    items: [
      ['Is this a dental check-up?', 'No. KŌMØ Dental measures how your mouth works. It does not replace a check-up with your dentist.'],
      ['Will you look for cavities or gum disease?', 'No. We do not diagnose any condition. Photos are a record you can share, not an analysis.'],
      ['Is it available today?', 'Not yet. A pilot is in preparation in Paris. Join the list to be among the first participants.'],
      ['Who takes the measurements?', 'A trained operator following a written protocol. Saliva tests and photographs inside the mouth are carried out with a partner dental professional.'],
      ['Does it hurt?', 'No. You speak, chew a gum, press your tongue on a soft balloon and collect a little saliva in a cup.'],
      ['What happens to my data?', 'It is health data. It is processed only with your consent, never used for advertising, and you can access or delete it.']
    ]
  },
  final: { title: 'Long live your teeth with KŌMØ.', lead: 'Be among the first to measure how your mouth works, and to follow it over time.', cta: 'Join the Paris pilot list' },
  footer: {
    tagline: 'KŌMØ Dental — the future of oral longevity.',
    disclaimer: 'KŌMØ Dental is a research and development programme. It does not provide dental care, does not diagnose, and does not replace your dentist.',
    motion: 'KŌMØ Motion', legal: 'Legal notice', privacy: 'Privacy', cookies: 'Cookies', terms: 'Terms', medical: 'Medical information'
  }
};

const fr = {
  langName: 'Français',
  meta: {
    title: 'L’avenir de la longévité orale — KŌMØ Dental',
    desc: 'KŌMØ Dental conçoit OralScan, un laboratoire mobile qui mesure le fonctionnement de votre bouche (salive, langue, mastication) comme on mesure la force et l’équilibre. Pilote en préparation à Paris.'
  },
  skip: 'Aller au contenu',
  nav: { measures: 'Mesures', science: 'Science', box: 'La valise', method: 'Règles', roadmap: 'Feuille de route', faq: 'Questions' },
  cta: 'Rejoindre le pilote',
  ctaMail: mail('KŌMØ Dental — liste du pilote parisien'),
  menu: 'Menu',
  seq: {
    eyebrow: 'KŌMØ Dental · Programme de recherche · Paris',
    title: 'L’avenir de la longévité orale.',
    lead: 'Votre bouche mâche, avale, parle et protège, des milliers de fois par jour. Son fonctionnement se mesure, et se suit tout au long de la vie.',
    scroll: 'Faites défiler',
    figs: [
      ['Fig. 01', 'Incisives centrales supérieures, en gros plan. Les fines stries horizontales sont des périkymaties : les lignes de croissance de l’émail, déposées pendant la formation de la dent.'],
      ['Fig. 02', 'Arcade supérieure, vue de face. La ligne des bords des dents dessine la courbe du sourire.'],
      ['Fig. 03', 'Une vie de dents : 20 dents de lait, puis 28 à 32 dents définitives. L’objectif 8020 : 20 dents naturelles à 80 ans.'],
      ['Fig. 04', 'Le rythme d’une vie.']
    ],
    axisAge: 'Âge (années)', axisTeeth: 'Dents naturelles', mark8020: '8020 · 20 dents à 80 ans', milk: '20 dents de lait', permanent: '28 à 32 dents définitives', curveA: 'Conservées', curveB: 'Perdues', illus: 'Illustration, pas des données',
    tagSub: 'Longue vie à vos dents.',
    alt: 'Animation : le gros plan de deux incisives recule jusqu’au sourire entier ; la ligne du sourire devient la courbe des dents naturelles au fil de la vie, puis un battement de cœur.'
  },
  statement: 'On compte les dents. On mesure rarement ce qu’elles font. Mastication, salive, force et vitesse de la langue déclinent sans bruit, des années avant que manger ne devienne difficile. Mesurer tôt, c’est le voir avant de le sentir.',
  measures: {
    eyebrow: 'Ce que nous mesurerons',
    title: 'Neuf modules. Un protocole standard.',
    lead: 'Des mesures non invasives, prises chaque fois de la même façon, pour comparer vos résultats d’une année sur l’autre.',
    head: ['Code', 'Fonction', 'Ce qui est mesuré', 'Unité', 'Statut'],
    items: [
      ['S01', 'Qualité de la salive', 'pH et pouvoir tampon de la salive au repos et stimulée, sur bandelettes colorimétriques.', 'pH · score', 'V1 · avec un dentiste partenaire'],
      ['S02', 'Débit salivaire', 'Débit au repos et stimulé, recueilli pendant un temps fixé et pesé au centième de gramme.', 'mL/min', 'V1'],
      ['S03', 'Pression de la langue', 'Pression maximale de la langue contre le palais, sur un ballonnet souple à usage unique.', 'kPa', 'V1'],
      ['S04', 'Vitesse oro-motrice', 'La vitesse et la régularité avec lesquelles vous répétez « pa », « ta » et « ka ».', 'syllabes/s', 'V1'],
      ['S05', 'Humidité buccale', 'Humidité de la surface de la langue, lue par un petit capteur en deux secondes environ.', 'unités de l’appareil', 'V1'],
      ['S06', 'Mastication', 'Votre façon de mélanger un chewing-gum bicolore en un nombre de mastications fixé, analysée sur une photo standardisée.', 'indice de mélange', 'V1'],
      ['S07', 'Force de morsure', 'Force maximale de morsure, avec un capteur dédié.', 'N', 'V2'],
      ['S08', 'Photographies', 'Des photos standardisées et comparables, prises seulement avec votre accord. Aucun diagnostic automatique.', 'images', 'V1 · avec un dentiste partenaire'],
      ['S09', 'Questionnaire', 'Habitudes et antécédents dentaires déclarés, conservés à part des mesures instrumentales.', '—', 'V1']
    ],
    foot: 'Unité et méthode sont fixées à l’avance. Une mesure qui ne peut pas être prise correctement est notée comme telle, avec son motif.'
  },
  science: {
    eyebrow: 'La science',
    title: 'De petits signes, mesurés tôt.',
    lead: 'La fonction orale est un champ d’étude à part entière. Quatre repères derrière le programme.',
    items: [
      { fig: '7', unit: 'fonctions', text: 'mesurées pour décrire l’hypofonction orale : hygiène, sécheresse, force de morsure, vitesse langue-lèvres, pression de la langue, mastication et déglutition.', ref: 'minakuchi' },
      { fig: '×2,2', unit: '', text: 'le risque de décès associé à la « fragilité orale » chez 2 011 personnes de 65 ans et plus suivies à Kashiwa, au Japon. Une association, pas la preuve d’une cause.', ref: 'tanaka' },
      { fig: '> 50 %', unit: '', text: 'des Japonais de 80 ans et plus avaient conservé au moins 20 dents naturelles en 2016, l’objectif de la campagne 8020 lancée en 1989.', ref: '8020' },
      { fig: '1', unit: 'photo', text: 'd’un chewing-gum bicolore mâché, prise au smartphone, suffit à estimer la performance masticatoire.', ref: 'schimmel' }
    ],
    note: 'Ces études décrivent des populations précises. KŌMØ Dental ne pose pas de diagnostic et ne prédit pas votre espérance de vie.',
    refsTitle: 'Références'
  },
  box: {
    eyebrow: 'La valise OralScan',
    title: 'Une valise. Neuf modules.',
    lead: 'Chaque instrument a sa place numérotée. Le matériel propre et le matériel utilisé ne partagent jamais un compartiment. Conçue pour être portée par une seule personne et installée en moins de 15 minutes : un objectif de conception que le pilote mettra à l’épreuve.',
    upper: 'Plateau supérieur', lower: 'Niveau inférieur', lid: 'Couvercle', fig: 'Fig. 05 — Valise OralScan V1, vue de dessus, implantation provisoire',
    note: 'Implantation provisoire : les cotes définitives suivront les dimensions mesurées des instruments.',
    where: [['Domicile', 'À domicile'], ['Hôtel', 'Dans une suite d’hôtel'], ['Centre', 'Dans un centre de longévité'], ['Cabinet', 'Dans un cabinet dentaire partenaire']]
  },
  method: {
    eyebrow: 'Nos règles',
    title: 'Mesurer la fonction. Laisser le diagnostic au dentiste.',
    items: [
      ['Mesurer, jamais diagnostiquer', 'Nous mesurons la fonction. Caries, maladies des gencives et toute autre affection relèvent de votre dentiste.'],
      ['Déclaré et mesuré, jamais mélangés', 'Ce que vous nous dites et ce que lisent les instruments sont conservés et présentés séparément.'],
      ['Uniquement des repères publiés', 'Aucun seuil maison. Quand nous affichons une valeur de référence, nous la citons, avec sa population et sa méthode.'],
      ['Votre dentiste reste dans la boucle', 'Vous pouvez partager vos résultats avec votre dentiste. Si une mesure sort des repères publiés, nous vous orientons vers lui.'],
      ['Des photos avec votre accord', 'Les images ne sont prises qu’avec votre accord explicite et traitées comme des données de santé.'],
      ['Pas de score de longévité', 'Pas d’« âge dentaire », pas de score présenté comme validé, tant que la science ne le permet pas.']
    ]
  },
  roadmap: {
    eyebrow: 'Feuille de route',
    title: 'Où nous en sommes.',
    now: 'Maintenant',
    items: [
      ['30 jours', 'Prototype', 'Instruments sourcés, revue réglementaire, première valise assemblée, protocole écrit.'],
      ['90 jours', 'Pilote', 'Volontaires à Paris : reproductibilité, durée réelle, conception du rapport.'],
      ['6 à 18 mois', 'Preuves', 'Suivi dans le temps avec des dentistes partenaires, et conditions d’une validation scientifique.']
    ]
  },
  partners: {
    eyebrow: 'Partenaires',
    title: 'Dentistes, centres de longévité, hôtels.',
    lead: 'Nous cherchons des cabinets dentaires pour encadrer les mesures qui l’exigent, et des lieux pour accueillir les premières sessions.',
    cta: 'Nous écrire',
    mail: mail('KŌMØ Dental — partenariat')
  },
  faq: {
    eyebrow: 'Questions',
    title: 'Questions.',
    items: [
      ['Est-ce un bilan dentaire ?', 'Non. KŌMØ Dental mesure le fonctionnement de votre bouche. Il ne remplace pas le contrôle chez votre dentiste.'],
      ['Allez-vous chercher des caries ou une maladie des gencives ?', 'Non. Nous ne posons aucun diagnostic. Les photos sont une trace que vous pouvez partager, pas une analyse.'],
      ['Est-ce déjà disponible ?', 'Pas encore. Un pilote est en préparation à Paris. Inscrivez-vous pour faire partie des premiers participants.'],
      ['Qui réalise les mesures ?', 'Un opérateur formé, qui suit un protocole écrit. Les tests salivaires et les photos de l’intérieur de la bouche sont réalisés avec un professionnel dentaire partenaire.'],
      ['Est-ce douloureux ?', 'Non. Vous parlez, mâchez un chewing-gum, appuyez la langue sur un ballonnet souple et recueillez un peu de salive dans un godet.'],
      ['Que deviennent mes données ?', 'Ce sont des données de santé. Elles ne sont traitées qu’avec votre accord, jamais utilisées à des fins publicitaires, et vous pouvez y accéder ou les supprimer.']
    ]
  },
  final: { title: 'Long live your teeth with KŌMØ.', lead: 'Soyez parmi les premiers à mesurer le fonctionnement de votre bouche, et à le suivre dans le temps.', cta: 'Rejoindre la liste du pilote parisien' },
  footer: {
    tagline: 'KŌMØ Dental — l’avenir de la longévité orale.',
    disclaimer: 'KŌMØ Dental est un programme de recherche et développement. Il ne délivre pas de soins dentaires, ne pose pas de diagnostic et ne remplace pas votre dentiste.',
    motion: 'KŌMØ Motion', legal: 'Mentions légales', privacy: 'Confidentialité', cookies: 'Cookies', terms: 'Conditions', medical: 'Information médicale'
  }
};

const es = {
  langName: 'Español',
  meta: {
    title: 'El futuro de la longevidad oral — KŌMØ Dental',
    desc: 'KŌMØ Dental diseña OralScan, un laboratorio móvil que mide cómo funciona tu boca (saliva, lengua, masticación) como se miden la fuerza y el equilibrio. Piloto en preparación en París.'
  },
  skip: 'Ir al contenido',
  nav: { measures: 'Mediciones', science: 'Ciencia', box: 'El maletín', method: 'Reglas', roadmap: 'Hoja de ruta', faq: 'Preguntas' },
  cta: 'Unirme al piloto',
  ctaMail: mail('KŌMØ Dental — lista del piloto de París'),
  menu: 'Menú',
  seq: {
    eyebrow: 'KŌMØ Dental · Programa de investigación · París',
    title: 'El futuro de la longevidad oral.',
    lead: 'Tu boca mastica, traga, habla y protege, miles de veces al día. Su funcionamiento se puede medir, y seguir a lo largo de la vida.',
    scroll: 'Desliza',
    figs: [
      ['Fig. 01', 'Incisivos centrales superiores, en primer plano. Las finas estrías horizontales son periquimatías: líneas de crecimiento del esmalte, depositadas mientras se formaba el diente.'],
      ['Fig. 02', 'Arcada superior, vista frontal. La línea de los bordes de los dientes dibuja la curva de la sonrisa.'],
      ['Fig. 03', 'Una vida de dientes: 20 dientes de leche, luego de 28 a 32 definitivos. El objetivo 8020: 20 dientes naturales a los 80 años.'],
      ['Fig. 04', 'El ritmo de una vida.']
    ],
    axisAge: 'Edad (años)', axisTeeth: 'Dientes naturales', mark8020: '8020 · 20 dientes a los 80', milk: '20 dientes de leche', permanent: '28 a 32 dientes definitivos', curveA: 'Conservados', curveB: 'Perdidos', illus: 'Ilustración, no datos',
    tagSub: 'Larga vida a tus dientes.',
    alt: 'Animación: el primer plano de dos incisivos se aleja hasta la sonrisa completa; la línea de la sonrisa se convierte en la curva de dientes naturales a lo largo de la vida y luego en un latido.'
  },
  statement: 'Contamos los dientes. Rara vez medimos lo que hacen. La masticación, la saliva, la fuerza y la velocidad de la lengua disminuyen en silencio, años antes de que comer se vuelva difícil. Medir pronto es verlo antes de sentirlo.',
  measures: {
    eyebrow: 'Lo que mediremos',
    title: 'Nueve módulos. Un protocolo estándar.',
    lead: 'Mediciones no invasivas, tomadas siempre de la misma manera, para comparar tus resultados de un año a otro.',
    head: ['Código', 'Función', 'Qué se mide', 'Unidad', 'Estado'],
    items: [
      ['S01', 'Calidad de la saliva', 'pH y capacidad tampón de la saliva en reposo y estimulada, con tiras colorimétricas.', 'pH · puntuación', 'V1 · con un dentista asociado'],
      ['S02', 'Flujo salival', 'Flujo en reposo y estimulado, recogido durante un tiempo fijo y pesado al centésimo de gramo.', 'mL/min', 'V1'],
      ['S03', 'Presión de la lengua', 'Presión máxima de la lengua contra el paladar, sobre un globo blando de un solo uso.', 'kPa', 'V1'],
      ['S04', 'Velocidad oromotora', 'La velocidad y la regularidad con que repites «pa», «ta» y «ka».', 'sílabas/s', 'V1'],
      ['S05', 'Humedad oral', 'Humedad de la superficie de la lengua, leída por un pequeño sensor en unos dos segundos.', 'unidades del equipo', 'V1'],
      ['S06', 'Masticación', 'Cómo mezclas un chicle bicolor en un número fijo de masticaciones, analizado en una foto estandarizada.', 'índice de mezcla', 'V1'],
      ['S07', 'Fuerza de mordida', 'Fuerza máxima de mordida, con un sensor específico.', 'N', 'V2'],
      ['S08', 'Fotografías', 'Fotos estandarizadas y comparables, tomadas solo con tu consentimiento. Sin diagnóstico automático.', 'imágenes', 'V1 · con un dentista asociado'],
      ['S09', 'Cuestionario', 'Hábitos e historial dental declarado, guardados aparte de las mediciones instrumentales.', '—', 'V1']
    ],
    foot: 'La unidad y el método se fijan de antemano. Una medición que no puede tomarse correctamente se registra como tal, con su motivo.'
  },
  science: {
    eyebrow: 'La ciencia',
    title: 'Pequeñas señales, medidas a tiempo.',
    lead: 'La función oral es un campo de estudio propio. Cuatro referencias detrás del programa.',
    items: [
      { fig: '7', unit: 'funciones', text: 'medidas para describir la hipofunción oral: higiene, sequedad, fuerza de mordida, velocidad lengua-labios, presión de la lengua, masticación y deglución.', ref: 'minakuchi' },
      { fig: '×2,2', unit: '', text: 'el riesgo de muerte asociado a la «fragilidad oral» en 2011 personas de 65 años o más seguidas en Kashiwa, Japón. Una asociación, no la prueba de una causa.', ref: 'tanaka' },
      { fig: '> 50 %', unit: '', text: 'de los japoneses de 80 años o más conservaban al menos 20 dientes naturales en 2016, el objetivo de la campaña 8020 iniciada en 1989.', ref: '8020' },
      { fig: '1', unit: 'foto', text: 'de un chicle bicolor masticado, tomada con un smartphone, basta para estimar el rendimiento masticatorio.', ref: 'schimmel' }
    ],
    note: 'Estos estudios describen poblaciones concretas. KŌMØ Dental no diagnostica ni predice tu esperanza de vida.',
    refsTitle: 'Referencias'
  },
  box: {
    eyebrow: 'El maletín OralScan',
    title: 'Un maletín. Nueve módulos.',
    lead: 'Cada instrumento tiene su lugar numerado. El material limpio y el usado nunca comparten compartimento. Diseñado para que lo lleve una sola persona y se instale en menos de 15 minutos: un objetivo de diseño que el piloto pondrá a prueba.',
    upper: 'Bandeja superior', lower: 'Nivel inferior', lid: 'Tapa', fig: 'Fig. 05 — Maletín OralScan V1, vista superior, distribución provisional',
    note: 'Distribución provisional: las cotas definitivas seguirán las dimensiones medidas de los instrumentos.',
    where: [['Casa', 'En casa'], ['Hotel', 'En una suite de hotel'], ['Centro', 'En un centro de longevidad'], ['Clínica', 'En una clínica dental asociada']]
  },
  method: {
    eyebrow: 'Nuestras reglas',
    title: 'Medir la función. Dejar el diagnóstico al dentista.',
    items: [
      ['Medir, nunca diagnosticar', 'Medimos la función. Caries, enfermedad de las encías y cualquier otra afección corresponden a tu dentista.'],
      ['Declarado y medido, nunca mezclados', 'Lo que nos cuentas y lo que leen los instrumentos se guardan y se muestran por separado.'],
      ['Solo referencias publicadas', 'Ningún umbral propio. Cuando mostramos un valor de referencia, lo citamos, con su población y su método.'],
      ['Tu dentista sigue presente', 'Puedes compartir tus resultados con tu dentista. Si una medición sale de las referencias publicadas, te orientamos hacia él.'],
      ['Fotos con tu consentimiento', 'Las imágenes solo se toman con tu consentimiento explícito y se tratan como datos de salud.'],
      ['Sin puntuación de longevidad', 'Sin «edad dental», sin puntuaciones presentadas como validadas, mientras la ciencia no lo permita.']
    ]
  },
  roadmap: {
    eyebrow: 'Hoja de ruta',
    title: 'Dónde estamos.',
    now: 'Ahora',
    items: [
      ['30 días', 'Prototipo', 'Instrumentos seleccionados, revisión regulatoria, primer maletín montado, protocolo escrito.'],
      ['90 días', 'Piloto', 'Voluntarios en París: reproducibilidad, duración real, diseño del informe.'],
      ['6 a 18 meses', 'Evidencia', 'Seguimiento en el tiempo con dentistas asociados y condiciones de una validación científica.']
    ]
  },
  partners: {
    eyebrow: 'Socios',
    title: 'Dentistas, centros de longevidad, hoteles.',
    lead: 'Buscamos clínicas dentales que supervisen las mediciones que lo requieren, y lugares que acojan las primeras sesiones.',
    cta: 'Escríbenos',
    mail: mail('KŌMØ Dental — colaboración')
  },
  faq: {
    eyebrow: 'Preguntas',
    title: 'Preguntas.',
    items: [
      ['¿Es una revisión dental?', 'No. KŌMØ Dental mide cómo funciona tu boca. No sustituye la revisión con tu dentista.'],
      ['¿Buscaréis caries o enfermedad de las encías?', 'No. No hacemos ningún diagnóstico. Las fotos son un registro que puedes compartir, no un análisis.'],
      ['¿Está ya disponible?', 'Todavía no. Se prepara un piloto en París. Apúntate para estar entre los primeros participantes.'],
      ['¿Quién realiza las mediciones?', 'Un operador formado que sigue un protocolo escrito. Las pruebas de saliva y las fotos del interior de la boca se realizan con un profesional dental asociado.'],
      ['¿Duele?', 'No. Hablas, masticas un chicle, presionas la lengua sobre un globo blando y recoges un poco de saliva en un vaso.'],
      ['¿Qué pasa con mis datos?', 'Son datos de salud. Solo se tratan con tu consentimiento, nunca con fines publicitarios, y puedes acceder a ellos o borrarlos.']
    ]
  },
  final: { title: 'Long live your teeth with KŌMØ.', lead: 'Sé de los primeros en medir cómo funciona tu boca, y en seguirlo en el tiempo.', cta: 'Unirme a la lista del piloto de París' },
  footer: {
    tagline: 'KŌMØ Dental — el futuro de la longevidad oral.',
    disclaimer: 'KŌMØ Dental es un programa de investigación y desarrollo. No presta atención dental, no diagnostica y no sustituye a tu dentista.',
    motion: 'KŌMØ Motion', legal: 'Aviso legal', privacy: 'Privacidad', cookies: 'Cookies', terms: 'Condiciones', medical: 'Información médica'
  }
};

export const T = { en, fr, es };
