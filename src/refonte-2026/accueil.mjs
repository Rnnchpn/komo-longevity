// Accueil (23/12/2026) : un seul fil, « pourquoi on mesure ». Phrases courtes, un mot par idée, chaque fait scientifique lié à sa source.
// Règles : aucun diagnostic, aucune promesse, aucun prix, aucune comparaison avec un confrère, aucune note globale.

export const ETUDES = {
  fiatarone: 'https://pubmed.ncbi.nlm.nih.gov/8190152/',
  reid: 'https://pubmed.ncbi.nlm.nih.gov/22016147/',
  araujo: 'https://bjsm.bmj.com/content/56/17/975',
  studenski: 'https://pubmed.ncbi.nlm.nih.gov/21205966/',
  oms: 'https://www.who.int/news-room/fact-sheets/detail/hypertension',
  visia: 'https://www.canfieldsci.com/imaging-systems/visia-complexion-analysis/',
  modele: 'https://scielosp.org/pdf/bwho/2013.v91n9/661-670/en',
  sherrington: 'https://pubmed.ncbi.nlm.nih.gov/30703272/'
};
// Les cinq domaines, dans l'ordre de lecture : geste montré, étude citée.
export const DOMAINES = [['force', 'chaise', 'reid'], ['equilibre', 'unipodal', 'araujo'], ['marche', 'marche', 'studenski'], ['coeur', 'coeur', 'oms'], ['peau', 'peau', 'visia']];

export const ACCUEIL = {
  fr: {
    nav: { pourquoi: 'Pourquoi', bilan: 'Les mesures', deroule: 'Déroulé', adresses: 'Adresses' },
    hero: {
      title: 'Mesurer tôt ce que l’on sent tard.',
      lead: 'Force, équilibre, marche, cœur, peau. En 90 minutes, vous savez où vous en êtes et quoi travailler. À Monaco et à Cannes.',
      cta: 'Réserver ma consultation', why: 'Pourquoi mesurer'
    },
    why: {
      title: 'Pourquoi mesurer', reserve: 'Votre réserve', need: 'Ce que demande une journée', age: 'ans', trained: 'avec de l’exercice', alone: 'sans rien changer',
      steps: [
        ['À 30 ans, vous avez de la réserve.', 'Vous lever, porter, monter un étage : une journée demande bien moins que ce que votre corps sait faire.'],
        ['Puis elle baisse, en silence.', 'Un peu de force et d’équilibre en moins avec les années. Vos journées ne changent pas, alors vous ne remarquez rien.'],
        ['On le sent quand la marge est mince.', 'L’escalier paraît plus long, la valise plus lourde. La baisse, elle, avait commencé bien avant.'],
        ['Mesurée tôt, la réserve se travaille.', 'À 87 ans en moyenne, des résidents de maison de retraite ont plus que doublé leur force en dix semaines d’exercices. Encore faut-il savoir par où commencer.']
      ],
      source: 'Fiatarone, 1994', note: 'Schéma d’explication. Chaque parcours est différent.'
    },
    measures: {
      title: 'Ce que nous mesurons, et pourquoi.', lead: 'Cinq questions. Répondez d’abord dans votre tête.', how: 'Nous mesurons', why: 'Pourquoi',
      force: ['La force', 'Vous relevez-vous d’une chaise sans les mains ?', 'Votre poigne, puis vos levers de chaise au chronomètre.', 'Avec l’âge, la puissance baisse plus tôt et plus vite que la force. C’est elle qui vous relève.', 'Reid et Fielding, 2012'],
      equilibre: ['L’équilibre', 'Tenez-vous dix secondes sur un pied ?', 'Votre posture et votre appui sur chaque pied, devant une caméra 3D.', 'Dans une étude de 1 702 personnes de 51 à 75 ans, une sur cinq n’y arrivait pas.', 'Araújo, 2022'],
      marche: ['La marche', 'Suivez-vous le pas des autres ?', 'Votre vitesse sur quatre mètres, puis chaque pas en 3D.', 'Marcher fait travailler ensemble le cœur, les muscles et les nerfs. La vitesse les résume en un chiffre.', 'Studenski, 2011'],
      coeur: ['Le cœur', 'Connaissez-vous votre tension ?', 'Votre tension, votre pouls, votre composition corporelle. Votre prise de sang est relue avec vous.', 'Une tension trop haute ne se sent pas, le plus souvent. Pour le savoir, il faut la mesurer.', 'Organisation mondiale de la santé'],
      peau: ['La peau', 'Voyez-vous tout ce que le soleil a laissé ?', 'Trois photos du visage avec le VISIA : lumière normale, polarisée et UV.', 'Certaines taches du soleil ne se voient pas encore à l’œil nu. La photo UV les montre.', 'Canfield, fabricant du VISIA'],
      all: ['Voir les', 'mesures'],
      list: [['Force', 'dynamomètre VALD DynaMo, chronomètre', ['Force de la main', 'Cinq levers de chaise', 'Levers de chaise en 30 secondes']], ['Équilibre et mobilité', 'caméra 3D HumanTrak', ['Posture debout', 'Appui sur le pied gauche', 'Appui sur le pied droit', 'Pieds alignés', 'Souplesse des chevilles', 'Squat']], ['Marche', 'couloir de quatre mètres, HumanTrak', ['Vitesse sur quatre mètres', 'Se lever, marcher, revenir', 'Analyse du pas']], ['Cœur et métabolisme', 'laboratoire, tensiomètre, balance', ['Prise de sang relue', 'Tension et pouls', 'Composition corporelle et tour de taille']], ['Peau', 'Canfield VISIA', ['Analyse du visage']]]
    },
    result: {
      title: 'Un résultat se lit d’un coup d’œil.', lead: 'L’horizon est l’échelle. Le soleil se pose sur votre mesure du jour, le trait rappelle la précédente.',
      metric: 'Vitesse de marche', before: 'Il y a trois mois', today: 'aujourd’hui', note: 'Exemple.', slow: 'plus lent', fast: 'plus rapide',
      aria: 'Exemple : vitesse de marche 1,24 mètre par seconde aujourd’hui, 1,08 il y a trois mois, sur une échelle de 0,4 à 1,6.',
      points: [['Pas de note globale', 'Chaque valeur garde son unité, face à un repère publié quand il existe.'], ['Trois priorités', 'Choisies avec vous, avec un programme de six semaines.'], ['Un dossier qui reste à vous', 'Le lieu qui vous accueille ne le reçoit qu’avec votre accord écrit.']],
      one: 'Voir l’application KŌMØ ØNE'
    },
    how: {
      title: 'Comment ça se passe.',
      steps: [['Avant', 'Une prise de sang au laboratoire, si possible. Une tenue souple, des chaussures plates.'], ['90 minutes sur place', 'Les mesures d’abord. Puis nous lisons vos résultats ensemble.'], ['Vous repartez', 'Avec trois priorités et un programme de six semaines.'], ['À 6 et 12 semaines', 'Les mêmes mesures, en 60 minutes. Vous voyez ce qui a changé.']],
      note: 'Le tarif vous est donné avec la confirmation. Vous réglez sur place, le jour venu.'
    },
    perf: { title: 'Golf ou combat ?', text: 'KŌMØ Performance mesure la force, l’explosivité et la mobilité des sportifs. Au club, ou sur rendez-vous.', link: 'Voir KŌMØ Performance' },
    places: { title: 'Monaco ou Cannes.', lead: 'La même consultation aux deux adresses.' },
    doctor: { title: 'Conçu par un neurochirurgien.', text: 'Au bloc opératoire, le Dr Renan Chapon a vu des patients arriver tard. KŌMØ est né de là : mesurer plus tôt, et suivre dans le temps.' },
    faq: {
      title: 'Vos questions.',
      items: [
        ['Est-ce une consultation médicale ?', 'Non. C’est un bilan de prévention, selon un protocole conçu par un neurochirurgien. Il ne pose pas de diagnostic et ne remplace pas votre médecin. Si une valeur mérite son avis, nous vous le disons.'],
        ['Faut-il une prise de sang ?', 'C’est préférable. Faites-la à jeun, dans le mois qui précède, sur prescription de votre médecin. Nous relisons surtout les lipides, la glycémie, l’inflammation, la ferritine et les vitamines D et B12. Sans elle, la consultation a lieu, et vous pourrez l’ajouter ensuite.'],
        ['Faut-il être sportif ?', 'Non. Ce sont des gestes du quotidien : se lever, tenir debout, marcher. Chaque test s’adapte à vous et peut s’arrêter à tout moment.'],
        ['Que deviennent mes données ?', 'Elles restent dans votre dossier KŌMØ. Dans les appareils, elles sont enregistrées sous un code. Pour les consulter, les corriger ou les faire effacer, écrivez à contact@komolongevity.com.'],
        ['Comment modifier ou annuler ?', 'Répondez à l’e-mail de confirmation, ou écrivez à contact@komolongevity.com. Aucun paiement n’est demandé en ligne.']
      ]
    },
    sources: {
      title: 'Les études derrière ces mesures',
      note: 'Ces études décrivent des groupes de personnes. Elles ne prédisent pas votre parcours.',
      items: [
        ['modele', 'La réserve au fil de la vie', 'Modèle proposé à l’OMS par Kalache et Kickbusch en 1997, étudié dans le Bulletin de l’OMS, 2013.'],
        ['fiatarone', 'La force se travaille à tout âge', 'Fiatarone et coll., N Engl J Med, 1994. Cent résidents de maison de retraite, 87 ans en moyenne, dix semaines : force musculaire + 113 %.'],
        ['reid', 'La puissance baisse plus vite que la force', 'Reid et Fielding, Exerc Sport Sci Rev, 2012.'],
        ['araujo', 'Dix secondes sur un pied', 'Araújo et coll., Br J Sports Med, 2022. 1 702 personnes de 51 à 75 ans, 20,4 % ne tenaient pas.'],
        ['studenski', 'La vitesse de marche', 'Studenski et coll., JAMA, 2011. 34 485 personnes de 65 ans et plus, neuf cohortes.'],
        ['sherrington', 'L’exercice et les chutes', 'Sherrington et coll., Cochrane, 2019. Environ un quart de chutes en moins avec un travail d’équilibre et de renforcement.'],
        ['oms', 'La tension artérielle', 'Organisation mondiale de la santé, aide-mémoire sur l’hypertension.'],
        ['visia', 'La peau en lumière UV', 'Canfield Scientific, présentation du VISIA.']
      ]
    },
    final: { title: 'Et vous, où en êtes-vous ?', lead: '90 minutes pour le savoir.' },
    footer: { visit: 'La consultation', why: 'Pourquoi mesurer', measures: 'Les mesures', how: 'Le déroulé' },
    photo: 'Une femme aux cheveux gris marche sur une terrasse, face à la mer'
  },
  en: {
    nav: { pourquoi: 'Why', bilan: 'What we measure', deroule: 'Your visit', adresses: 'Where' },
    hero: {
      title: 'Measure early what you only feel late.',
      lead: 'Strength, balance, walking, heart, skin. In 90 minutes, you know where you stand and what to work on. In Monaco and Cannes.',
      cta: 'Book my consultation', why: 'Why measure'
    },
    why: {
      title: 'Why measure', reserve: 'Your reserve', need: 'What a day asks of you', age: '', trained: 'with exercise', alone: 'with no change',
      steps: [
        ['At 30, you have reserve.', 'Getting up, carrying, climbing the stairs: a day asks far less than your body can give.'],
        ['Then it drops, in silence.', 'A little less strength and balance as the years go by. Your days stay the same, so you notice nothing.'],
        ['You feel it when the margin is thin.', 'The stairs seem longer, the suitcase heavier. The decline had started long before.'],
        ['Measured early, reserve can be trained.', 'Nursing home residents, 87 years old on average, more than doubled their strength in ten weeks of exercise. You just need to know where to start.']
      ],
      source: 'Fiatarone, 1994', note: 'Explanatory diagram. Every life is different.'
    },
    measures: {
      title: 'What we measure, and why.', lead: 'Five questions. Answer them in your head first.', how: 'We measure', why: 'Why',
      force: ['Strength', 'Can you get up from a chair without using your hands?', 'Your grip, then your chair stands against the clock.', 'With age, power drops earlier and faster than strength. Power is what gets you up.', 'Reid and Fielding, 2012'],
      equilibre: ['Balance', 'Can you stand on one foot for ten seconds?', 'Your posture and your stance on each foot, in front of a 3D camera.', 'In a study of 1,702 people aged 51 to 75, one in five could not.', 'Araújo, 2022'],
      marche: ['Walking', 'Do you keep up with other people?', 'Your speed over four metres, then every step in 3D.', 'Walking makes the heart, muscles and nerves work together. Speed sums them up in one number.', 'Studenski, 2011'],
      coeur: ['Heart', 'Do you know your blood pressure?', 'Your blood pressure, pulse and body composition. We go through your blood test with you.', 'Most of the time, you cannot feel high blood pressure. The only way to know is to measure it.', 'World Health Organization'],
      peau: ['Skin', 'Can you see everything the sun has left?', 'Three photos of your face with the VISIA: standard, polarised and UV light.', 'Some sun spots are not yet visible to the naked eye. The UV photo shows them.', 'Canfield, maker of the VISIA'],
      all: ['See all', 'measurements'],
      list: [['Strength', 'VALD DynaMo dynamometer, stopwatch', ['Hand strength', 'Five chair stands', 'Chair stands in 30 seconds']], ['Balance and mobility', 'HumanTrak 3D camera', ['Standing posture', 'Left foot stance', 'Right foot stance', 'Feet in line', 'Ankle flexibility', 'Squat']], ['Walking', 'four-metre walkway, HumanTrak', ['Speed over four metres', 'Stand up, walk, come back', 'Step analysis']], ['Heart and metabolism', 'laboratory, blood pressure monitor, scale', ['Blood test review', 'Blood pressure and pulse', 'Body composition and waist']], ['Skin', 'Canfield VISIA', ['Face analysis']]]
    },
    result: {
      title: 'Read your result at a glance.', lead: 'The horizon is the scale. The sun rests on today’s measurement, the line marks the one before.',
      metric: 'Walking speed', before: 'Three months ago', today: 'today', note: 'Example.', slow: 'slower', fast: 'faster',
      aria: 'Example: walking speed 1.24 metres per second today, 1.08 three months ago, on a scale from 0.4 to 1.6.',
      points: [['No overall score', 'Each value keeps its unit, next to a published reference when one exists.'], ['Three priorities', 'Chosen with you, with a six-week programme.'], ['A record that stays yours', 'The place that hosts you only receives it with your written consent.']],
      one: 'See the KŌMØ ØNE application'
    },
    how: {
      title: 'How it works.',
      steps: [['Before', 'A blood test at a laboratory, if possible. Comfortable clothes, flat shoes.'], ['90 minutes with us', 'Measurements first. Then we read your results together.'], ['You leave', 'With three priorities and a six-week programme.'], ['At 6 and 12 weeks', 'The same measurements, in 60 minutes. You see what has changed.']],
      note: 'You receive the price with your confirmation. You pay on site, on the day.'
    },
    perf: { title: 'Golf or combat sports?', text: 'KŌMØ Performance measures strength, explosiveness and mobility in athletes. At your club, or by appointment.', link: 'See KŌMØ Performance' },
    places: { title: 'Monaco or Cannes.', lead: 'The same consultation at both addresses.' },
    doctor: { title: 'Designed by a neurosurgeon.', text: 'In the operating theatre, Dr Renan Chapon saw patients arrive late. KŌMØ was created to measure earlier, and to follow people over time.' },
    faq: {
      title: 'Your questions.',
      items: [
        ['Is this a medical consultation?', 'No. It is a preventive assessment, following a protocol designed by a neurosurgeon. It makes no diagnosis and does not replace your doctor. If a value deserves your doctor’s opinion, we tell you.'],
        ['Do I need a blood test?', 'It is better to have one. Do it fasting, within the month before, prescribed by your doctor. We mainly look at lipids, blood sugar, inflammation, ferritin and vitamins D and B12. Without it, the consultation still takes place, and you can add it later.'],
        ['Do I need to be fit?', 'No. These are everyday movements: getting up, standing, walking. Each test adapts to you and can stop at any time.'],
        ['What happens to my data?', 'It stays in your KŌMØ record. In the devices, it is stored under a code. To see it, correct it or have it erased, write to contact@komolongevity.com.'],
        ['How do I change or cancel?', 'Reply to the confirmation e-mail, or write to contact@komolongevity.com. No payment is taken online.']
      ]
    },
    sources: {
      title: 'The studies behind these measurements',
      note: 'These studies describe groups of people. They do not predict your own path.',
      items: [
        ['modele', 'Reserve through life', 'Model proposed at the WHO by Kalache and Kickbusch in 1997, examined in the Bulletin of the WHO, 2013.'],
        ['fiatarone', 'Strength can be trained at any age', 'Fiatarone et al., N Engl J Med, 1994. One hundred nursing home residents, 87 years old on average, ten weeks: muscle strength up 113%.'],
        ['reid', 'Power drops faster than strength', 'Reid and Fielding, Exerc Sport Sci Rev, 2012.'],
        ['araujo', 'Ten seconds on one foot', 'Araújo et al., Br J Sports Med, 2022. 1,702 people aged 51 to 75; 20.4% could not hold it.'],
        ['studenski', 'Walking speed', 'Studenski et al., JAMA, 2011. 34,485 people aged 65 and over, nine cohorts.'],
        ['sherrington', 'Exercise and falls', 'Sherrington et al., Cochrane, 2019. About a quarter fewer falls with balance and strength training.'],
        ['oms', 'Blood pressure', 'World Health Organization, hypertension fact sheet.'],
        ['visia', 'Skin under UV light', 'Canfield Scientific, VISIA overview.']
      ]
    },
    final: { title: 'And you, where do you stand?', lead: '90 minutes to find out.' },
    footer: { visit: 'The consultation', why: 'Why measure', measures: 'What we measure', how: 'Your visit' },
    photo: 'A woman with grey hair walks along a terrace, facing the sea'
  },
  es: {
    nav: { pourquoi: 'Por qué', bilan: 'Las medidas', deroule: 'Su visita', adresses: 'Dónde' },
    hero: {
      title: 'Medir pronto lo que se nota tarde.',
      lead: 'Fuerza, equilibrio, marcha, corazón, piel. En 90 minutos, sabe cómo está y qué trabajar. En Mónaco y en Cannes.',
      cta: 'Reservar mi consulta', why: 'Por qué medir'
    },
    why: {
      title: 'Por qué medir', reserve: 'Su reserva', need: 'Lo que pide un día', age: 'años', trained: 'con ejercicio', alone: 'sin cambiar nada',
      steps: [
        ['A los 30 años, tiene reserva.', 'Levantarse, cargar, subir un piso: un día pide mucho menos de lo que su cuerpo sabe hacer.'],
        ['Después baja, en silencio.', 'Un poco menos de fuerza y de equilibrio con los años. Sus días no cambian, así que no nota nada.'],
        ['Se nota cuando queda poco margen.', 'La escalera parece más larga, la maleta más pesada. La bajada había empezado mucho antes.'],
        ['Medida pronto, la reserva se trabaja.', 'Con 87 años de media, residentes de un geriátrico duplicaron con creces su fuerza en diez semanas de ejercicio. Solo falta saber por dónde empezar.']
      ],
      source: 'Fiatarone, 1994', note: 'Esquema explicativo. Cada trayectoria es distinta.'
    },
    measures: {
      title: 'Qué medimos, y por qué.', lead: 'Cinco preguntas. Responda primero mentalmente.', how: 'Medimos', why: 'Por qué',
      force: ['La fuerza', '¿Se levanta de una silla sin usar las manos?', 'Su fuerza de agarre y sus levantadas de la silla, con cronómetro.', 'Con la edad, la potencia baja antes y más rápido que la fuerza. Es la que le levanta.', 'Reid y Fielding, 2012'],
      equilibre: ['El equilibrio', '¿Aguanta diez segundos sobre un pie?', 'Su postura y su apoyo en cada pie, ante una cámara 3D.', 'En un estudio de 1702 personas de 51 a 75 años, una de cada cinco no lo lograba.', 'Araújo, 2022'],
      marche: ['La marcha', '¿Sigue el paso de los demás?', 'Su velocidad en cuatro metros y, después, cada paso en 3D.', 'Caminar hace trabajar juntos el corazón, los músculos y los nervios. La velocidad los resume en una cifra.', 'Studenski, 2011'],
      coeur: ['El corazón', '¿Conoce su tensión?', 'Su tensión, su pulso y su composición corporal. Repasamos su analítica con usted.', 'Una tensión demasiado alta no suele notarse. Para saberlo, hay que medirla.', 'Organización Mundial de la Salud'],
      peau: ['La piel', '¿Ve todo lo que el sol ha dejado?', 'Tres fotos del rostro con el VISIA: luz normal, polarizada y UV.', 'Algunas manchas del sol aún no se ven a simple vista. La foto UV las muestra.', 'Canfield, fabricante del VISIA'],
      all: ['Ver las', 'medidas'],
      list: [['Fuerza', 'dinamómetro VALD DynaMo, cronómetro', ['Fuerza de la mano', 'Cinco levantadas de la silla', 'Levantadas en 30 segundos']], ['Equilibrio y movilidad', 'cámara 3D HumanTrak', ['Postura de pie', 'Apoyo en el pie izquierdo', 'Apoyo en el pie derecho', 'Pies alineados', 'Flexibilidad de los tobillos', 'Sentadilla']], ['Marcha', 'pasillo de cuatro metros, HumanTrak', ['Velocidad en cuatro metros', 'Levantarse, caminar, volver', 'Análisis del paso']], ['Corazón y metabolismo', 'laboratorio, tensiómetro, báscula', ['Analítica repasada', 'Tensión y pulso', 'Composición corporal y cintura']], ['Piel', 'Canfield VISIA', ['Análisis del rostro']]]
    },
    result: {
      title: 'Un resultado se lee de un vistazo.', lead: 'El horizonte es la escala. El sol se posa en su medida de hoy, la línea recuerda la anterior.',
      metric: 'Velocidad de marcha', before: 'Hace tres meses', today: 'hoy', note: 'Ejemplo.', slow: 'más lento', fast: 'más rápido',
      aria: 'Ejemplo: velocidad de marcha de 1,24 metros por segundo hoy, 1,08 hace tres meses, en una escala de 0,4 a 1,6.',
      points: [['Sin nota global', 'Cada valor conserva su unidad, junto a una referencia publicada cuando existe.'], ['Tres prioridades', 'Elegidas con usted, con un programa de seis semanas.'], ['Un expediente que es suyo', 'El lugar que le recibe solo lo obtiene con su acuerdo por escrito.']],
      one: 'Ver la aplicación KŌMØ ØNE'
    },
    how: {
      title: 'Cómo funciona.',
      steps: [['Antes', 'Una analítica en el laboratorio, si es posible. Ropa cómoda, zapatos planos.'], ['90 minutos con nosotros', 'Primero las medidas. Después leemos juntos sus resultados.'], ['Al salir', 'Tres prioridades y un programa de seis semanas.'], ['A las 6 y 12 semanas', 'Las mismas medidas, en 60 minutos. Usted ve qué ha cambiado.']],
      note: 'Recibe la tarifa con la confirmación. Paga en el lugar, el mismo día.'
    },
    perf: { title: '¿Golf o combate?', text: 'KŌMØ Performance mide la fuerza, la explosividad y la movilidad de los deportistas. En el club o con cita.', link: 'Ver KŌMØ Performance' },
    places: { title: 'Mónaco o Cannes.', lead: 'La misma consulta en las dos direcciones.' },
    doctor: { title: 'Diseñado por un neurocirujano.', text: 'En el quirófano, el Dr. Renan Chapon vio llegar tarde a pacientes. De ahí nació KŌMØ: medir antes y seguir la evolución en el tiempo.' },
    faq: {
      title: 'Sus preguntas.',
      items: [
        ['¿Es una consulta médica?', 'No. Es una evaluación de prevención, según un protocolo diseñado por un neurocirujano. No establece un diagnóstico ni sustituye a su médico. Si un valor merece su opinión, se lo decimos.'],
        ['¿Hace falta una analítica?', 'Es preferible. Hágala en ayunas, en el mes anterior, con receta de su médico. Miramos sobre todo los lípidos, la glucosa, la inflamación, la ferritina y las vitaminas D y B12. Sin ella, la consulta tiene lugar igualmente y podrá añadirla después.'],
        ['¿Hay que ser deportista?', 'No. Son gestos de cada día: levantarse, estar de pie, caminar. Cada prueba se adapta a usted y puede detenerse en cualquier momento.'],
        ['¿Qué pasa con mis datos?', 'Se quedan en su expediente KŌMØ. En los aparatos se guardan con un código. Para verlos, corregirlos o borrarlos, escriba a contact@komolongevity.com.'],
        ['¿Cómo cambiar o anular?', 'Responda al correo de confirmación o escriba a contact@komolongevity.com. No se pide ningún pago en línea.']
      ]
    },
    sources: {
      title: 'Los estudios detrás de estas medidas',
      note: 'Estos estudios describen grupos de personas. No predicen su propia trayectoria.',
      items: [
        ['modele', 'La reserva a lo largo de la vida', 'Modelo propuesto en la OMS por Kalache y Kickbusch en 1997, estudiado en el Boletín de la OMS, 2013.'],
        ['fiatarone', 'La fuerza se trabaja a cualquier edad', 'Fiatarone y col., N Engl J Med, 1994. Cien residentes de un geriátrico, 87 años de media, diez semanas: fuerza muscular + 113 %.'],
        ['reid', 'La potencia baja más rápido que la fuerza', 'Reid y Fielding, Exerc Sport Sci Rev, 2012.'],
        ['araujo', 'Diez segundos sobre un pie', 'Araújo y col., Br J Sports Med, 2022. 1702 personas de 51 a 75 años; el 20,4 % no aguantaba.'],
        ['studenski', 'La velocidad de marcha', 'Studenski y col., JAMA, 2011. 34 485 personas de 65 años o más, nueve cohortes.'],
        ['sherrington', 'El ejercicio y las caídas', 'Sherrington y col., Cochrane, 2019. Alrededor de una cuarta parte menos de caídas con trabajo de equilibrio y fuerza.'],
        ['oms', 'La tensión arterial', 'Organización Mundial de la Salud, nota sobre la hipertensión.'],
        ['visia', 'La piel con luz UV', 'Canfield Scientific, presentación del VISIA.']
      ]
    },
    final: { title: 'Y usted, ¿cómo está?', lead: '90 minutos para saberlo.' },
    footer: { visit: 'La consulta', why: 'Por qué medir', measures: 'Las medidas', how: 'Su visita' },
    photo: 'Una mujer de pelo gris camina por una terraza, frente al mar'
  }
};
