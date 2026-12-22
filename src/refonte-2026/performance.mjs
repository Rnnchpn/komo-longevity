// KŌMØ Performance (23/12/2026) : golf et sports de combat. Page destinée aux sportifs, aux clubs et aux coachs.
// Règles : aucun prix, aucun témoignage, aucune comparaison, aucune promesse de résultat ; chaque chiffre scientifique est lié à sa source.
// Les tests par discipline reprennent le catalogue de l'application (dépôt komo-one, src/config/parcours.ts et modules.ts).

// Lien moyen avec la vitesse de la tête de club (z de Fisher, intervalle à 95 %). Brennan et coll., Sports Medicine 2024, 54, 1553–1577.
export const LIENS = [['impulsion', 0.82, 0.63, 1.02], ['explosifHaut', 0.67, 0.53, 0.8], ['puissance', 0.66, 0.53, 0.79], ['hauteur', 0.53, 0.28, 0.78], ['forceHaut', 0.48, 0.28, 0.68], ['forceBas', 0.47, 0.24, 0.69], ['souplesse', -0.04, -0.33, 0.26], ['equilibre', -0.06, -0.46, 0.34]];
export const SOURCES = {
  brennan: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11239735/',
  entrainement: 'https://link.springer.com/article/10.1007/s40279-026-02531-3',
  boxe: 'https://pubmed.ncbi.nlm.nih.gov/26110348/'
};
// Discipline → tests propres, dans l'ordre du catalogue.
export const DISCIPLINES = {
  boxe: ['pompe', 'lancer', 'cou', 'reaction'], mma: ['pompe', 'lancer', 'cou', 'tractions', 'suspension', 'rebonds', 'reaction'], kickboxing: ['pompe', 'lancer', 'cou', 'pieds'],
  muay: ['pompe', 'lancer', 'cou', 'pieds'], judo: ['tractions', 'suspension', 'kimono', 'sjft'], lutte: ['tractions', 'suspension'], jjb: ['tractions', 'suspension', 'kimono'],
  taekwondo: ['lancer', 'cou', 'pieds'], karate: ['pompe', 'lancer', 'cou', 'pieds']
};

export const PERF = {
  fr: {
    nav: 'Performance',
    metaTitle: 'Performance golf et combat : force, saut, mobilité, équilibre | KŌMØ',
    metaDesc: 'Tests physiques pour golfeurs et combattants, au club ou sur rendez-vous : plateformes de force, force des hanches, rotation, équilibre. Des mesures expliquées, refaites dans les mêmes conditions.',
    hero: {
      title: 'Une seconde de saut en dit long.',
      lead: 'KŌMØ Performance mesure la force, l’explosivité, la mobilité et l’équilibre des golfeurs et des combattants. Au club, ou sur rendez-vous.',
      club: 'Organiser une journée au club', solo: 'Demander un bilan individuel',
      legend: 'L’horizon est votre poids. Quand la ligne passe au-dessus, vous poussez.'
    },
    jump: {
      title: 'Lire un saut.', lead: 'La courbe montre la force de vos pieds sur le sol. Glissez le long du saut, ou touchez une étape.',
      range: 'Avancer dans le saut', play: 'Rejouer le saut', pause: 'Mettre en pause', force: 'Force au sol', weight: '× le poids', height: 'Bassin', speed: 'Vitesse',
      phases: [
        ['Immobile', 'Vous ne bougez pas. Le sol porte votre poids, rien de plus.'],
        ['Allègement', 'Vous vous laissez descendre. La courbe passe sous l’horizon.'],
        ['Freinage', 'Vos jambes arrêtent la descente et prennent leur élan.'],
        ['Poussée', 'La surface au-dessus de l’horizon s’appelle l’impulsion. Chez le golfeur, c’est la mesure la plus liée à la vitesse de club.'],
        ['Vol', 'Plus aucun appui. La hauteur se déduit de l’impulsion.'],
        ['Réception', 'Le sol vous rend jusqu’à trois fois votre poids. On regarde comment chaque jambe amortit.']
      ],
      note: 'Saut d’exemple, calculé avec les lois du mouvement : 33 cm depuis le décollage, 0,52 s en l’air. Ce ne sont pas les mesures d’une personne.'
    },
    golf: {
      title: 'Golf : ce qui va avec la vitesse de club.', lead: 'Une revue de 20 études a cherché quelles qualités physiques accompagnent la vitesse de la tête de club. L’élan des jambes arrive en tête. Pour la souplesse et l’équilibre, aucun lien n’est démontré.',
      rows: { impulsion: 'Impulsion au saut', explosifHaut: 'Explosivité du haut du corps', puissance: 'Puissance au saut', hauteur: 'Hauteur de saut', forceHaut: 'Force du haut du corps', forceBas: 'Force des jambes', souplesse: 'Souplesse', equilibre: 'Équilibre' },
      none: 'Aucun lien', strong: 'Lien fort', legend: 'Le point donne le lien moyen, le trait sa marge d’incertitude à 95 %. Un lien n’est pas une cause.',
      source: 'Brennan et coll., Sports Medicine, 2024', aria: 'Force du lien avec la vitesse de club, de la plus forte à la plus faible',
      train: 'Et l’entraînement ?', trainBody: 'Dans les essais contrôlés réunis en 2026, la préparation physique ajoute en moyenne 1,05 m/s à la vitesse de club, soit près de 4 km/h. Les auteurs jugent ce chiffre encore peu certain.', trainSource: 'Revue avec méta-analyse, Sports Medicine, 2026',
      what: 'Golf Motion, 40 minutes de mesures', list: ['Sauts sur plateformes de force', 'Force des hanches, côté par côté', 'Rotation du bassin et du buste', 'Équilibre sur un pied', 'Restitution, avec votre coach si vous le souhaitez']
    },
    combat: {
      title: 'Combat : votre discipline, vos tests.', lead: 'Un noyau commun, puis les gestes de votre sport. Choisissez le vôtre.',
      pick: 'Choisir une discipline', core: 'Pour tous', coreList: 'Mobilité, force, explosivité, vitesse, endurance', own: 'Propre à votre sport',
      names: { boxe: 'Boxe', mma: 'MMA', kickboxing: 'Kickboxing', muay: 'Muay-thaï', judo: 'Judo', lutte: 'Lutte', jjb: 'Jiu-jitsu brésilien', taekwondo: 'Taekwondo', karate: 'Karaté' },
      tests: { pompe: ['Pompe explosive', 'la poussée des bras, sur plateformes de force'], lancer: ['Lancer en rotation', 'la puissance des hanches, côté par côté'], cou: ['Force du cou', 'vers l’avant et vers l’arrière, sans à-coup'], reaction: ['Réaction à la lumière', 'le temps qu’il vous faut pour partir'], pieds: ['Coups de pied en 10 secondes', 'jambes alternées, coups nets seulement'], tractions: ['Tractions', 'répétitions complètes, sans élan'], suspension: ['Suspension à la barre', 'combien de temps vos mains tiennent'], kimono: ['Prise au kimono', 'tenir suspendu à la veste'], sjft: ['Test spécifique du judo', 'trois séries de projections, puis le pouls'], rebonds: ['Dix rebonds enchaînés', 'hauts et brefs, jambes presque tendues'] },
      proof: 'Chez des boxeurs amateurs de haut niveau, la force et la puissance sont nettement liées à l’impact du coup.', proofSource: 'Loturco et coll., J Strength Cond Res, 2016',
      safety: 'Un choc à la tête ces quatre dernières semaines ? Nous reportons le bilan. La reprise du combat se décide avec un médecin.'
    },
    ways: {
      title: 'Trois façons de venir.',
      items: [['Journée au club', 'Huit golfeurs ou douze sportifs dans la journée. Nous apportons le matériel. Il nous faut une pièce de 12 à 20 m², au sol plat.', 'day'], ['Bilan individuel', '40 minutes de mesures, puis la restitution. Un contrôle six à douze semaines plus tard montre ce qui a changé.', 'solo'], ['Préparer un combat', 'Trois passages : au début, au milieu et la dernière semaine. Mêmes tests, mêmes conditions.', 'fight']],
      ask: 'Faire une demande'
    },
    limits: {
      title: 'Ce que nous ne promettons pas.',
      items: [['Des mètres en plus', 'Nous mesurons ce qui accompagne la vitesse. Le travail se fait avec votre coach.'], ['Une blessure évitée', 'Un écart entre vos deux jambes se surveille. Il ne prédit pas une blessure.'], ['Un score de champion', 'Chaque mesure garde son unité. Ni note globale, ni âge du corps.']]
    },
    form: {
      title: 'Parlons de votre date.', lead: 'Dites-nous ce que vous cherchez. Nous vous répondons par e-mail, avec un déroulé et un prix écrit.',
      type: 'Votre demande', first: 'Prénom', last: 'Nom', email: 'E-mail', org: 'Club ou structure', optional: 'facultatif', message: 'Votre message', hint: 'Date souhaitée, nombre de personnes, discipline…',
      consent: 'J’accepte que KŌMØ utilise ces informations pour me répondre. Je n’indique aucune information médicale.', privacy: 'Confidentialité',
      submit: 'Envoyer ma demande', sending: 'Envoi en cours…', okTitle: 'Demande envoyée.', okBody: 'Nous vous répondons par e-mail.',
      failTitle: 'L’envoi direct ne répond pas.', failBody: 'Votre message est prêt. Envoyez-le par e-mail, il arrivera au même endroit.', open: 'Ouvrir mon e-mail', retry: 'Réessayer',
      errors: { first: 'Indiquez votre prénom.', last: 'Indiquez votre nom.', email: 'Indiquez un e-mail valide, par exemple nom@domaine.fr.', org: 'Indiquez le nom du club ou de la structure.', consent: 'Cochez cette case pour envoyer votre demande.' }, alone: 'À titre individuel', subject: 'Demande KŌMØ Performance'
    }
  },
  en: {
    nav: 'Performance',
    metaTitle: 'Golf and combat performance: strength, jump, mobility, balance | KŌMØ',
    metaDesc: 'Physical testing for golfers and fighters, at your club or by appointment: force plates, hip strength, rotation, balance. Measurements explained, then repeated in the same conditions.',
    hero: {
      title: 'One second of jumping says a lot.',
      lead: 'KŌMØ Performance measures the strength, explosiveness, mobility and balance of golfers and fighters. At your club, or by appointment.',
      club: 'Set up a day at your club', solo: 'Request an individual assessment',
      legend: 'The horizon is your weight. When the line rises above it, you are pushing.'
    },
    jump: {
      title: 'Reading a jump.', lead: 'The curve shows the force of your feet on the ground. Slide along the jump, or tap a step.',
      range: 'Move through the jump', play: 'Replay the jump', pause: 'Pause', force: 'Ground force', weight: '× body weight', height: 'Pelvis', speed: 'Speed',
      phases: [
        ['Still', 'You are not moving. The ground carries your weight, nothing more.'],
        ['Unloading', 'You let yourself drop. The curve dips below the horizon.'],
        ['Braking', 'Your legs stop the descent and wind up.'],
        ['Push', 'The area above the horizon is called impulse. In golfers, it is the measurement most closely linked to clubhead speed.'],
        ['Flight', 'No contact at all. Height follows from impulse.'],
        ['Landing', 'The ground gives back up to three times your weight. We look at how each leg absorbs it.']
      ],
      note: 'Example jump, computed from the laws of motion: 33 cm from take-off, 0.52 s in the air. These are not a person’s measurements.'
    },
    golf: {
      title: 'Golf: what goes with clubhead speed.', lead: 'A review of 20 studies looked at which physical qualities go along with clubhead speed. The drive of the legs comes first. For flexibility and balance, no link has been shown.',
      rows: { impulsion: 'Jump impulse', explosifHaut: 'Upper-body explosiveness', puissance: 'Jump power', hauteur: 'Jump height', forceHaut: 'Upper-body strength', forceBas: 'Leg strength', souplesse: 'Flexibility', equilibre: 'Balance' },
      none: 'No link', strong: 'Strong link', legend: 'The dot gives the average link, the line its 95% margin of uncertainty. A link is not a cause.',
      source: 'Brennan et al., Sports Medicine, 2024', aria: 'Strength of the link with clubhead speed, from strongest to weakest',
      train: 'What about training?', trainBody: 'In the controlled trials pooled in 2026, physical training adds 1.05 m/s to clubhead speed on average, a little over 2 mph. The authors still rate this figure as uncertain.', trainSource: 'Review with meta-analysis, Sports Medicine, 2026',
      what: 'Golf Motion, 40 minutes of measurements', list: ['Jumps on force plates', 'Hip strength, side by side', 'Pelvis and trunk rotation', 'Single-leg balance', 'A debrief, with your coach if you wish']
    },
    combat: {
      title: 'Combat: your discipline, your tests.', lead: 'A shared core, then the gestures of your sport. Choose yours.',
      pick: 'Choose a discipline', core: 'For everyone', coreList: 'Mobility, strength, explosiveness, speed, endurance', own: 'Specific to your sport',
      names: { boxe: 'Boxing', mma: 'MMA', kickboxing: 'Kickboxing', muay: 'Muay Thai', judo: 'Judo', lutte: 'Wrestling', jjb: 'Brazilian jiu-jitsu', taekwondo: 'Taekwondo', karate: 'Karate' },
      tests: { pompe: ['Explosive push-up', 'the push of the arms, on force plates'], lancer: ['Rotational throw', 'hip power, side by side'], cou: ['Neck strength', 'forwards and backwards, without jolts'], reaction: ['Reaction to light', 'the time you need to get going'], pieds: ['Kicks in 10 seconds', 'alternate legs, clean kicks only'], tractions: ['Pull-ups', 'full repetitions, no swing'], suspension: ['Bar hang', 'how long your hands hold'], kimono: ['Kimono grip', 'hanging from the jacket'], sjft: ['Special judo fitness test', 'three sets of throws, then the pulse'], rebonds: ['Ten rebound jumps', 'high and brief, legs almost straight'] },
      proof: 'In elite amateur boxers, strength and power are clearly linked to punch impact.', proofSource: 'Loturco et al., J Strength Cond Res, 2016',
      safety: 'A blow to the head in the past four weeks? We postpone the assessment. Returning to combat is decided with a doctor.'
    },
    ways: {
      title: 'Three ways to come.',
      items: [['A day at your club', 'Eight golfers or twelve athletes in a day. We bring the equipment. We need a room of 12 to 20 m² with a flat floor.', 'day'], ['Individual assessment', '40 minutes of measurements, then the debrief. A follow-up six to twelve weeks later shows what has changed.', 'solo'], ['Prepare a fight', 'Three visits: at the start, halfway and in the final week. Same tests, same conditions.', 'fight']],
      ask: 'Make a request'
    },
    limits: {
      title: 'What we do not promise.',
      items: [['Extra yards', 'We measure what goes along with speed. The work is done with your coach.'], ['An injury avoided', 'A gap between your two legs is worth watching. It does not predict an injury.'], ['A champion’s score', 'Each measurement keeps its unit. No overall score, no body age.']]
    },
    form: {
      title: 'Let’s talk about your date.', lead: 'Tell us what you are looking for. We reply by email, with a schedule and a written price.',
      type: 'Your request', first: 'First name', last: 'Last name', email: 'Email', org: 'Club or organisation', optional: 'optional', message: 'Your message', hint: 'Preferred date, number of people, discipline…',
      consent: 'I agree that KŌMØ may use this information to reply to me. I am not including any medical information.', privacy: 'Privacy',
      submit: 'Send my request', sending: 'Sending…', okTitle: 'Request sent.', okBody: 'We will reply by email.',
      failTitle: 'Direct sending is not responding.', failBody: 'Your message is ready. Send it by email, it will reach the same place.', open: 'Open my email', retry: 'Try again',
      errors: { first: 'Enter your first name.', last: 'Enter your last name.', email: 'Enter a valid email, for example name@domain.com.', org: 'Enter the name of the club or organisation.', consent: 'Tick this box to send your request.' }, alone: 'Individual request', subject: 'KŌMØ Performance request'
    }
  },
  es: {
    nav: 'Performance',
    metaTitle: 'Rendimiento en golf y combate: fuerza, salto, movilidad, equilibrio | KŌMØ',
    metaDesc: 'Pruebas físicas para golfistas y luchadores, en el club o con cita: plataformas de fuerza, fuerza de cadera, rotación, equilibrio. Mediciones explicadas y repetidas en las mismas condiciones.',
    hero: {
      title: 'Un segundo de salto dice mucho.',
      lead: 'KŌMØ Performance mide la fuerza, la explosividad, la movilidad y el equilibrio de golfistas y deportistas de combate. En el club o con cita.',
      club: 'Organizar una jornada en el club', solo: 'Pedir una evaluación individual',
      legend: 'El horizonte es tu peso. Cuando la línea lo supera, estás empujando.'
    },
    jump: {
      title: 'Leer un salto.', lead: 'La curva muestra la fuerza de tus pies sobre el suelo. Deslízate por el salto o toca una etapa.',
      range: 'Avanzar en el salto', play: 'Repetir el salto', pause: 'Pausar', force: 'Fuerza en el suelo', weight: '× el peso', height: 'Pelvis', speed: 'Velocidad',
      phases: [
        ['Inmóvil', 'No te mueves. El suelo sostiene tu peso, nada más.'],
        ['Descarga', 'Te dejas bajar. La curva pasa por debajo del horizonte.'],
        ['Frenado', 'Tus piernas detienen la bajada y toman impulso.'],
        ['Empuje', 'La superficie por encima del horizonte se llama impulso mecánico. En el golfista, es la medida más ligada a la velocidad del palo.'],
        ['Vuelo', 'Ningún apoyo. La altura se deduce del impulso.'],
        ['Recepción', 'El suelo te devuelve hasta tres veces tu peso. Miramos cómo amortigua cada pierna.']
      ],
      note: 'Salto de ejemplo, calculado con las leyes del movimiento: 33 cm desde el despegue, 0,52 s en el aire. No son las mediciones de una persona.'
    },
    golf: {
      title: 'Golf: lo que acompaña a la velocidad del palo.', lead: 'Una revisión de 20 estudios buscó qué cualidades físicas acompañan a la velocidad de la cabeza del palo. El impulso de las piernas va primero. Para la flexibilidad y el equilibrio no se ha demostrado ninguna relación.',
      rows: { impulsion: 'Impulso en el salto', explosifHaut: 'Explosividad del tren superior', puissance: 'Potencia en el salto', hauteur: 'Altura del salto', forceHaut: 'Fuerza del tren superior', forceBas: 'Fuerza de las piernas', souplesse: 'Flexibilidad', equilibre: 'Equilibrio' },
      none: 'Sin relación', strong: 'Relación fuerte', legend: 'El punto da la relación media, la línea su margen de incertidumbre del 95 %. Una relación no es una causa.',
      source: 'Brennan et al., Sports Medicine, 2024', aria: 'Fuerza de la relación con la velocidad del palo, de mayor a menor',
      train: '¿Y el entrenamiento?', trainBody: 'En los ensayos controlados reunidos en 2026, la preparación física añade de media 1,05 m/s a la velocidad del palo, casi 4 km/h. Los autores consideran que esta cifra es todavía poco segura.', trainSource: 'Revisión con metaanálisis, Sports Medicine, 2026',
      what: 'Golf Motion, 40 minutos de mediciones', list: ['Saltos en plataformas de fuerza', 'Fuerza de las caderas, lado a lado', 'Rotación de la pelvis y del tronco', 'Equilibrio sobre un pie', 'Explicación de resultados, con tu entrenador si quieres']
    },
    combat: {
      title: 'Combate: tu disciplina, tus pruebas.', lead: 'Un núcleo común y después los gestos de tu deporte. Elige el tuyo.',
      pick: 'Elegir una disciplina', core: 'Para todos', coreList: 'Movilidad, fuerza, explosividad, velocidad, resistencia', own: 'Propio de tu deporte',
      names: { boxe: 'Boxeo', mma: 'MMA', kickboxing: 'Kickboxing', muay: 'Muay thai', judo: 'Judo', lutte: 'Lucha', jjb: 'Jiu-jitsu brasileño', taekwondo: 'Taekwondo', karate: 'Karate' },
      tests: { pompe: ['Flexión explosiva', 'el empuje de los brazos, en plataformas de fuerza'], lancer: ['Lanzamiento en rotación', 'la potencia de las caderas, lado a lado'], cou: ['Fuerza del cuello', 'hacia delante y hacia atrás, sin tirones'], reaction: ['Reacción a la luz', 'el tiempo que necesitas para salir'], pieds: ['Patadas en 10 segundos', 'piernas alternas, solo golpes limpios'], tractions: ['Dominadas', 'repeticiones completas, sin impulso'], suspension: ['Suspensión en la barra', 'cuánto aguantan tus manos'], kimono: ['Agarre al kimono', 'aguantar colgado de la chaqueta'], sjft: ['Prueba específica de judo', 'tres series de proyecciones y luego el pulso'], rebonds: ['Diez rebotes seguidos', 'altos y breves, piernas casi rectas'] },
      proof: 'En boxeadores amateurs de alto nivel, la fuerza y la potencia están claramente ligadas al impacto del golpe.', proofSource: 'Loturco et al., J Strength Cond Res, 2016',
      safety: '¿Un golpe en la cabeza en las últimas cuatro semanas? Aplazamos la evaluación. La vuelta al combate se decide con un médico.'
    },
    ways: {
      title: 'Tres maneras de venir.',
      items: [['Jornada en el club', 'Ocho golfistas o doce deportistas en un día. Llevamos el material. Necesitamos una sala de 12 a 20 m², con suelo plano.', 'day'], ['Evaluación individual', '40 minutos de mediciones y luego la explicación. Un control seis a doce semanas después muestra lo que ha cambiado.', 'solo'], ['Preparar un combate', 'Tres visitas: al principio, a la mitad y la última semana. Mismas pruebas, mismas condiciones.', 'fight']],
      ask: 'Hacer una solicitud'
    },
    limits: {
      title: 'Lo que no prometemos.',
      items: [['Metros de más', 'Medimos lo que acompaña a la velocidad. El trabajo se hace con tu entrenador.'], ['Una lesión evitada', 'Una diferencia entre tus dos piernas se vigila. No predice una lesión.'], ['Una nota de campeón', 'Cada medición conserva su unidad. Ni nota global ni edad del cuerpo.']]
    },
    form: {
      title: 'Hablemos de tu fecha.', lead: 'Dinos qué buscas. Te respondemos por correo, con un programa y un precio por escrito.',
      type: 'Tu solicitud', first: 'Nombre', last: 'Apellidos', email: 'Correo electrónico', org: 'Club u organización', optional: 'opcional', message: 'Tu mensaje', hint: 'Fecha deseada, número de personas, disciplina…',
      consent: 'Acepto que KŌMØ utilice estos datos para responderme. No incluyo ninguna información médica.', privacy: 'Privacidad',
      submit: 'Enviar mi solicitud', sending: 'Enviando…', okTitle: 'Solicitud enviada.', okBody: 'Te respondemos por correo.',
      failTitle: 'El envío directo no responde.', failBody: 'Tu mensaje está listo. Envíalo por correo, llegará al mismo sitio.', open: 'Abrir mi correo', retry: 'Volver a intentarlo',
      errors: { first: 'Indica tu nombre.', last: 'Indica tus apellidos.', email: 'Indica un correo válido, por ejemplo nombre@dominio.es.', org: 'Indica el nombre del club o de la organización.', consent: 'Marca esta casilla para enviar tu solicitud.' }, alone: 'A título individual', subject: 'Solicitud KŌMØ Performance'
    }
  }
};
