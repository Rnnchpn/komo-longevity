// KŌMØ ØNE sur le site public (29/12/2026) : le bilan chez soi, les programmes et le Club. Un compte gratuit, un téléphone.
// Le bilan au centre, à Cannes ou à Monaco, vit à une autre adresse : KŌMØ PULSE. La page « Mon espace » (espace.mjs) aiguille entre les deux.
// Les nombres (27 tests, 25 minutes, 1 h 20) viennent de l'application elle-même, sur iPhone : les relire ici si la liste change là-bas.
// Mêmes règles que l'application : pas de note globale, pas d'âge biologique, pas de diagnostic.

export const ONE_URL = 'https://one.komolongevity.com/';

const E = (point, prog, club) => [[...point, 'chez/entree'], [...prog, 'one/tel-programme'], [...club, 'one/tel-club']];
export const ONE = {
  fr: {
    nav: 'KŌMØ ØNE',
    metaTitle: 'KŌMØ ØNE : votre bilan chez vous, des programmes courts et un club',
    metaDesc: '27 tests guidés sur votre téléphone, un rapport à garder, un programme de douze semaines et un club. Un compte gratuit, sans carte bancaire.',
    hero: { title: 'Votre forme, chez vous.', lead: '27 tests guidés sur votre téléphone, un programme court, un club pour ne pas bouger seul. Gratuit.', open: 'Ouvrir KŌMØ ØNE', more: 'Voir le bilan chez soi' },
    steps: {
      title: 'Mesurer, progresser, ensemble.',
      items: E(['Faites le point', 'L’essentiel en 25 minutes, ou les 27 tests en 1 h 20. À la fin, un rapport clair, à garder ou à montrer à votre médecin.', 'L’entrée du bilan KŌMØ ØNE sur téléphone'],
        ['Suivez un programme court', 'Un personnage fait les gestes avec vous et compte à votre place. Quelques minutes, trois ou quatre fois par semaine.', 'Les programmes de KŌMØ ØNE sur téléphone'],
        ['Avancez à plusieurs', 'Formez une équipe avec vos proches. Vos jours actifs s’additionnent, et personne n’y voit vos résultats.', 'Le Club de KŌMØ ØNE sur téléphone']),
      note: 'Écrans réels, personnes et messages fictifs.'
    },
    read: { title: 'L’horizon est l’échelle. Le soleil est votre mesure.', lead: 'Un résultat se lit d’un coup d’œil : le soleil se pose sur la valeur du jour, un trait marque la fois d’avant.' },
    rules: {
      title: 'Ce que l’application s’interdit.',
      items: [['Aucune note globale', 'Chaque domaine donne sa propre réponse. Ni score unique, ni âge biologique.'], ['Aucun diagnostic', 'Vous vous comparez à vous-même. Une valeur qui vous inquiète se montre à votre médecin.'], ['Rien d’envoyé sans vous', 'Vos mesures restent sur votre téléphone. Vous seul décidez de partager votre rapport.'], ['Aucun classement', 'Au Club, on voit des jours actifs. Jamais un résultat.']]
    },
    final: { title: 'Votre bilan a eu lieu au centre ?', lead: 'Les bilans faits à Cannes et à Monaco se retrouvent à une autre adresse : KŌMØ PULSE.', cta: 'Ouvrir mon bilan au centre', lang: '' }
  },
  en: {
    nav: 'KŌMØ ØNE',
    metaTitle: 'KŌMØ ØNE: your assessment at home, short programmes and a club',
    metaDesc: '27 guided tests on your phone, a report to keep, a twelve-week programme and a club. A free account, no bank card.',
    hero: { title: 'Your fitness, at home.', lead: '27 guided tests on your phone, a short programme, and a club so you never move alone. Free.', open: 'Open KŌMØ ØNE', more: 'Take the assessment at home' },
    steps: {
      title: 'Measure, progress, together.',
      items: E(['Take stock', 'The essentials in 25 minutes, or all 27 tests in 1 h 20. At the end, a clear report to keep or to show your doctor.', 'The start of the KŌMØ ØNE assessment on a phone, in French'],
        ['Follow a short programme', 'A character does the movements with you and counts for you. A few minutes, three or four times a week.', 'The KŌMØ ØNE programmes on a phone, in French'],
        ['Move forward with others', 'Form a team with the people close to you. Your active days add up, and nobody sees your results.', 'The KŌMØ ØNE Club on a phone, in French']),
      note: 'Real screens, shown in French. Fictitious people and messages. The application is available in English.'
    },
    read: { title: 'The horizon is the scale. The sun is your measurement.', lead: 'A result reads at a glance: the sun settles on today’s value, a line marks the time before.' },
    rules: {
      title: 'What the application never does.',
      items: [['No overall score', 'Each area gives its own answer. No single score, no biological age.'], ['No diagnosis', 'You compare yourself with yourself. Show your doctor any value that worries you.'], ['Nothing sent without you', 'Your measurements stay on your phone. You alone decide to share your report.'], ['No ranking', 'In the Club, people see active days. Never a result.']]
    },
    final: { title: 'Was your assessment at a centre?', lead: 'Assessments made in Cannes and Monaco live at another address: KŌMØ PULSE.', cta: 'Open my centre assessment', lang: 'PULSE is currently in French.' }
  },
  es: {
    nav: 'KŌMØ ØNE',
    metaTitle: 'KŌMØ ØNE: tu evaluación en casa, programas cortos y un club',
    metaDesc: '27 pruebas guiadas en tu teléfono, un informe para guardar, un programa de doce semanas y un club. Una cuenta gratuita, sin tarjeta bancaria.',
    hero: { title: 'Tu forma, en casa.', lead: '27 pruebas guiadas en tu teléfono, un programa corto y un club para no moverte solo. Gratis.', open: 'Abrir KŌMØ ØNE', more: '' },
    steps: {
      title: 'Medir, avanzar, juntos.',
      items: E(['Haz balance', 'Lo esencial en 25 minutos, o las 27 pruebas en 1 h 20. Al final, un informe claro, para guardar o para enseñar a tu médico.', 'El inicio de la evaluación KŌMØ ØNE en un teléfono, en francés'],
        ['Sigue un programa corto', 'Un personaje hace los movimientos contigo y cuenta por ti. Unos minutos, tres o cuatro veces por semana.', 'Los programas de KŌMØ ØNE en un teléfono, en francés'],
        ['Avanza acompañado', 'Forma un equipo con los tuyos. Vuestros días activos se suman, y nadie ve tus resultados.', 'El Club de KŌMØ ØNE en un teléfono, en francés']),
      note: 'Pantallas reales, en francés. Personas y mensajes ficticios. La aplicación está en francés y en inglés.'
    },
    read: { title: 'El horizonte es la escala. El sol es tu medición.', lead: 'Un resultado se lee de un vistazo: el sol se posa en el valor del día y una línea marca la vez anterior.' },
    rules: {
      title: 'Lo que la aplicación nunca hace.',
      items: [['Ninguna nota global', 'Cada ámbito da su propia respuesta. Ni puntuación única ni edad biológica.'], ['Ningún diagnóstico', 'Te comparas contigo mismo. Si un valor te preocupa, enséñaselo a tu médico.'], ['Nada se envía sin ti', 'Tus mediciones se quedan en tu teléfono. Solo tú decides compartir tu informe.'], ['Ninguna clasificación', 'En el Club se ven días activos. Nunca un resultado.']]
    },
    final: { title: '¿Tu evaluación fue en un centro?', lead: 'Las evaluaciones hechas en Cannes y en Mónaco están en otra dirección: KŌMØ PULSE.', cta: 'Abrir mi evaluación del centro', lang: 'PULSE está por ahora en francés.' }
  }
};
