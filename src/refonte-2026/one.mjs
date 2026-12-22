// KŌMØ ØNE sur le site public : l'application des centres, ses trois univers, ses vrais écrans (22/12/2026).
// Mêmes mots et mêmes règles que l'application (dépôt komo-one) : pas de note globale, pas d'âge biologique, pas de diagnostic,
// OligoScan toujours présenté comme exploratoire, rien montré au client avant la signature.

export const ONE_URL = 'https://one.komolongevity.com/';

export const ONE = {
  fr: {
    nav: 'KŌMØ ØNE',
    metaTitle: 'KŌMØ ØNE : longévité, performance et bilan 360 dans une seule application',
    metaDesc: 'L’application des centres KŌMØ. Trois univers, Longevity, Performance et 360 : vos mesures, votre rapport et votre suivi dans un seul dossier.',
    band: {
      eyebrow: 'L’application de nos centres', title: 'Trois univers de mesure, un seul dossier.',
      lead: 'KŌMØ ØNE réunit vos mesures, les explique en mots simples et garde la trace de vos progrès.',
      more: 'Découvrir KŌMØ ØNE', open: 'Ouvrir l’application'
    },
    universe: {
      longevity: { name: 'Longevity', line: 'Bouger, tenir debout, garder ses forces.' },
      performance: { name: 'Performance', line: 'Combat et golf : votre potentiel physique, mesuré.' },
      360: { name: '360', line: 'Longevity et Performance dans un seul rapport.' }
    },
    hero: { sub: 'Human Performance & Longevity', lead: 'Vos mesures, votre rapport et votre suivi dans un seul dossier. Sur l’iPad de votre praticien, puis sur votre téléphone.', open: 'Ouvrir KŌMØ ØNE', book: 'Réserver une consultation' },
    worlds: {
      title: 'Choisissez votre univers.', lead: 'Chaque consultation a ses propres tests. Votre dossier, lui, reste le même.',
      longevity: [['KŌMØ Consultation', 'Mouvement, posture, mobilité, équilibre, force et gestes du quotidien.'], ['KŌMØ Epigenetic', 'La même base, avec MASAK pour le mental et le stress, VISIA pour la peau, et OligoScan pour les minéraux, en lecture exploratoire. Ce bilan ne mesure pas l’épigénome moléculaire.']],
      performance: [['Combat Performance', 'Un noyau commun, puis les tests propres à votre discipline : boxe, MMA, judo, lutte, jiu-jitsu et d’autres.'], ['Golf Performance', 'Rotation, force, puissance, équilibre et swing.']],
      360: [['KŌMØ 360', 'Les modules se choisissent avec vous. Tout tient dans un seul rapport.']],
      ask: 'Pour Performance et 360, écrivez-nous : nous composons le bilan avec vous.', write: 'Nous écrire'
    },
    read: {
      title: 'L’horizon est l’échelle. Le soleil est votre mesure.', lead: 'Un résultat se lit d’un coup d’œil : le soleil se pose sur la valeur du jour, un trait marque le bilan précédent.',
      metric: 'Vitesse de marche', unit: 'm/s', before: 'Bilan précédent', today: 'Aujourd’hui', note: 'Exemple. La même échelle sert à chaque bilan.', aria: 'Exemple : vitesse de marche 1,24 mètre par seconde aujourd’hui, 1,08 au bilan précédent, sur une échelle de 0,4 à 1,6.'
    },
    steps: {
      title: 'Avant, pendant, après.',
      items: [['Avant', 'Vous répondez au questionnaire sur votre téléphone, quand vous voulez.', 'tel-questions', 'Le questionnaire dans KŌMØ ØNE, sur téléphone'], ['Pendant', 'Votre praticien mène la séance sur l’iPad. Les rapports des appareils entrent dans votre dossier, et chaque valeur est relue avant d’être gardée.', 'ipad-seance', 'Une séance dans KŌMØ ØNE, sur iPad'], ['Après', 'Votre bilan relu et signé s’ouvre sur votre téléphone, avec son rapport à télécharger.', 'tel-bilan', 'Le bilan prêt dans KŌMØ ØNE, sur téléphone']],
      note: 'Écrans réels, personnes et valeurs fictives.'
    },
    rules: {
      title: 'Ce que l’application s’interdit.',
      items: [['Aucune note globale', 'Chaque système donne sa propre réponse. Ni score unique, ni âge biologique.'], ['Rien avant la signature', 'Vos résultats s’ouvrent à vous une fois relus et signés.'], ['Aucun diagnostic', 'Une valeur à surveiller vous est signalée, pour en parler à votre médecin.'], ['Votre accord d’abord', 'Le lieu qui vous accueille ne reçoit vos résultats qu’avec votre accord écrit.']]
    },
    final: { title: 'Vous avez reçu un code ?', lead: 'Ouvrez l’application, choisissez « Première visite, j’ai reçu un code », et votre dossier vous attend.', lang: '' }
  },
  en: {
    nav: 'KŌMØ ØNE',
    metaTitle: 'KŌMØ ØNE: longevity, performance and 360 assessments in one application',
    metaDesc: 'The application of the KŌMØ centres. Three worlds, Longevity, Performance and 360: your measurements, your report and your follow-up in one record.',
    band: {
      eyebrow: 'The application of our centres', title: 'Three worlds of measurement, one record.',
      lead: 'KŌMØ ØNE brings your measurements together, explains them in plain words and keeps track of your progress.',
      more: 'Discover KŌMØ ØNE', open: 'Open the application'
    },
    universe: {
      longevity: { name: 'Longevity', line: 'Move, stand steady, keep your strength.' },
      performance: { name: 'Performance', line: 'Combat and golf: your physical potential, measured.' },
      360: { name: '360', line: 'Longevity and Performance in one report.' }
    },
    hero: { sub: 'Human Performance & Longevity', lead: 'Your measurements, your report and your follow-up in one record. On your practitioner’s iPad, then on your phone.', open: 'Open KŌMØ ØNE', book: 'Book a consultation' },
    worlds: {
      title: 'Choose your world.', lead: 'Each consultation has its own tests. Your record stays the same.',
      longevity: [['KŌMØ Consultation', 'Movement, posture, mobility, balance, strength and everyday gestures.'], ['KŌMØ Epigenetic', 'The same base, with MASAK for mind and stress, VISIA for the skin, and OligoScan for minerals, as an exploratory reading. This assessment does not measure the molecular epigenome.']],
      performance: [['Combat Performance', 'A shared core, then the tests of your own discipline: boxing, MMA, judo, wrestling, jiu-jitsu and others.'], ['Golf Performance', 'Rotation, strength, power, balance and swing.']],
      360: [['KŌMØ 360', 'The modules are chosen with you. Everything fits in one report.']],
      ask: 'For Performance and 360, write to us: we build the assessment with you.', write: 'Write to us'
    },
    read: {
      title: 'The horizon is the scale. The sun is your measurement.', lead: 'A result reads at a glance: the sun settles on today’s value, a line marks the previous assessment.',
      metric: 'Walking speed', unit: 'm/s', before: 'Previous assessment', today: 'Today', note: 'Example. The same scale is used at every assessment.', aria: 'Example: walking speed 1.24 metres per second today, 1.08 at the previous assessment, on a scale from 0.4 to 1.6.'
    },
    steps: {
      title: 'Before, during, after.',
      items: [['Before', 'You answer the questionnaire on your phone, whenever you like.', 'tel-questions', 'The questionnaire in KŌMØ ØNE, on a phone'], ['During', 'Your practitioner runs the session on the iPad. The device reports enter your record, and every value is reviewed before it is kept.', 'ipad-seance', 'A session in KŌMØ ØNE, on an iPad'], ['After', 'Once reviewed and signed, your assessment opens on your phone, with its report to download.', 'tel-bilan', 'The finished assessment in KŌMØ ØNE, on a phone']],
      note: 'Real screens, fictitious people and values.'
    },
    rules: {
      title: 'What the application never does.',
      items: [['No overall score', 'Each system gives its own answer. No single score, no biological age.'], ['Nothing before the signature', 'Your results open to you once they are reviewed and signed.'], ['No diagnosis', 'A value to watch is pointed out to you, so you can discuss it with your doctor.'], ['Your consent first', 'The place that welcomes you receives your results only with your written consent.']]
    },
    final: { title: 'Have you received a code?', lead: 'Open the application, choose “Première visite, j’ai reçu un code”, and your record is waiting for you.', lang: 'The application is currently in French.' }
  },
  es: {
    nav: 'KŌMØ ØNE',
    metaTitle: 'KŌMØ ØNE: longevidad, rendimiento y evaluación 360 en una sola aplicación',
    metaDesc: 'La aplicación de los centros KŌMØ. Tres universos, Longevity, Performance y 360: tus mediciones, tu informe y tu seguimiento en un solo expediente.',
    band: {
      eyebrow: 'La aplicación de nuestros centros', title: 'Tres universos de medición, un solo expediente.',
      lead: 'KŌMØ ØNE reúne tus mediciones, las explica con palabras sencillas y guarda el rastro de tus progresos.',
      more: 'Descubrir KŌMØ ØNE', open: 'Abrir la aplicación'
    },
    universe: {
      longevity: { name: 'Longevity', line: 'Moverte, mantenerte en pie, conservar tu fuerza.' },
      performance: { name: 'Performance', line: 'Combate y golf: tu potencial físico, medido.' },
      360: { name: '360', line: 'Longevity y Performance en un solo informe.' }
    },
    hero: { sub: 'Human Performance & Longevity', lead: 'Tus mediciones, tu informe y tu seguimiento en un solo expediente. En el iPad de tu profesional y después en tu teléfono.', open: 'Abrir KŌMØ ØNE', book: 'Reservar una consulta' },
    worlds: {
      title: 'Elige tu universo.', lead: 'Cada consulta tiene sus propias pruebas. Tu expediente sigue siendo el mismo.',
      longevity: [['KŌMØ Consultation', 'Movimiento, postura, movilidad, equilibrio, fuerza y gestos cotidianos.'], ['KŌMØ Epigenetic', 'La misma base, con MASAK para la mente y el estrés, VISIA para la piel, y OligoScan para los minerales, como lectura exploratoria. Esta evaluación no mide el epigenoma molecular.']],
      performance: [['Combat Performance', 'Un núcleo común y después las pruebas de tu disciplina: boxeo, MMA, judo, lucha, jiu-jitsu y otras.'], ['Golf Performance', 'Rotación, fuerza, potencia, equilibrio y swing.']],
      360: [['KŌMØ 360', 'Los módulos se eligen contigo. Todo cabe en un solo informe.']],
      ask: 'Para Performance y 360, escríbenos: componemos la evaluación contigo.', write: 'Escribirnos'
    },
    read: {
      title: 'El horizonte es la escala. El sol es tu medición.', lead: 'Un resultado se lee de un vistazo: el sol se posa en el valor del día y una línea marca la evaluación anterior.',
      metric: 'Velocidad de marcha', unit: 'm/s', before: 'Evaluación anterior', today: 'Hoy', note: 'Ejemplo. La misma escala sirve para cada evaluación.', aria: 'Ejemplo: velocidad de marcha de 1,24 metros por segundo hoy, 1,08 en la evaluación anterior, en una escala de 0,4 a 1,6.'
    },
    steps: {
      title: 'Antes, durante, después.',
      items: [['Antes', 'Respondes al cuestionario en tu teléfono, cuando quieras.', 'tel-questions', 'El cuestionario en KŌMØ ØNE, en un teléfono'], ['Durante', 'Tu profesional dirige la sesión en el iPad. Los informes de los aparatos entran en tu expediente, y cada valor se revisa antes de guardarse.', 'ipad-seance', 'Una sesión en KŌMØ ØNE, en un iPad'], ['Después', 'Una vez revisada y firmada, tu evaluación se abre en tu teléfono, con su informe para descargar.', 'tel-bilan', 'La evaluación lista en KŌMØ ØNE, en un teléfono']],
      note: 'Pantallas reales, personas y valores ficticios.'
    },
    rules: {
      title: 'Lo que la aplicación nunca hace.',
      items: [['Ninguna nota global', 'Cada sistema da su propia respuesta. Ni puntuación única ni edad biológica.'], ['Nada antes de la firma', 'Tus resultados se abren para ti una vez revisados y firmados.'], ['Ningún diagnóstico', 'Se te señala un valor que conviene vigilar, para que lo hables con tu médico.'], ['Tu acuerdo primero', 'El lugar que te recibe solo obtiene tus resultados con tu acuerdo escrito.']]
    },
    final: { title: '¿Has recibido un código?', lead: 'Abre la aplicación, elige «Première visite, j’ai reçu un code», y tu expediente te espera.', lang: 'Por ahora, la aplicación está en francés.' }
  }
};
