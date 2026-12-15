// 15/12/2026 — Offre commerciale de KŌMØ : Mesurer (KŌMØ Mesure, gratuit, chez soi), Comprendre (Bilan Longévité,
// 90 min à Monaco ou Cannes), Suivre (Programme 12 semaines, Suivi annuel, Contrôle).
// Une seule source pour les prix : l'accueil, les pages lieux et la réservation les lisent ici, et le build échoue si une
// page affiche un montant qui n'est pas dans PRICES. Prix TTC, réglés sur place ; aucun paiement en ligne.
// Ces textes complètent content.mjs (fusionnés avant la typographie de chaque langue).

export const MESURE_URL = 'https://pulse.komolongevity.com/mesure/';
export const PRICES = { mesure: 0, bilan: 390, programme: 650, suivi: 990, controle: 190 };
// Ce que coûteraient les mêmes rendez-vous à l'unité : la remise vient de l'engagement, pas d'une promotion.
export const UNIT_PRICE = {
  programme: PRICES.bilan + 2 * PRICES.controle,
  suivi: PRICES.bilan + 4 * PRICES.controle
};
const OFFER_KEYS = ['mesure', 'bilan', 'programme', 'suivi', 'controle'];

// Montant affiché selon l'usage de chaque langue : « 390 € » en français et en espagnol, « €390 » en anglais.
export function money(lang, n) {
  const s = n >= 1000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : ' ') : String(n);
  return lang === 'en' ? `€${s}` : `${s}\u00A0€`;
}

const COPY = {
  fr: (N) => ({
    nav: { prestations: 'Tarifs' },
    eyebrows: { parcours: 'Parcours', pourquoi: 'Pourquoi', apres: 'Après', prestations: 'Tarifs' },
    hero: {
      eyebrow: 'Longévité du mouvement · chez vous · Monaco · Cannes',
      lead: 'Marcher d’un bon pas, porter vos valises, rester sûr de vos appuis. Mesurez-vous gratuitement chez vous, puis faites le point en 90 minutes à Monaco ou à Cannes.',
      cta: 'Réserver mon bilan',
      mesure: 'Me mesurer gratuitement'
    },
    parcours: {
      title: 'Mesurer. Comprendre. Suivre.',
      lead: 'Commencez chez vous, gratuitement. Venez nous voir quand vous voulez comprendre. Revenez pour vérifier que ça change.',
      items: [
        { key: 'mesure', step: 'Chez vous', name: 'KŌMØ Mesure', price: 'Gratuit', body: '14 tests avec votre téléphone : marche, équilibre, lever de chaise, pouls, voix, vision, peau… Chaque résultat indique son niveau de preuve et reste sur votre téléphone.', cta: 'Me mesurer gratuitement' },
        { key: 'bilan', step: 'Avec nous', name: 'Bilan Longévité', price: 'bilan', body: '90 minutes à Monaco ou à Cannes, avec des instruments de mesure : vos chiffres, trois priorités et un programme de six semaines.', cta: 'Réserver mon bilan' },
        { key: 'suivi', step: 'Dans l’année', name: 'Programme et suivi', price: 'from', body: 'Les mêmes tests à 6 et 12 semaines, puis au fil de l’année. Un changement ne compte que s’il dépasse la marge d’erreur de la mesure.', cta: 'Voir les tarifs' }
      ],
      from: 'dès {0}'
    },
    pourquoi: {
      title: 'À quoi servent les tests.',
      lead: 'À voir tôt ce qui baisse sans bruit, puis à vérifier que ce que vous faites marche.',
      items: [
        ['Voir avant de sentir', 'La marche, l’équilibre et la force baissent avec les années sans qu’on le remarque. Les mesurer, c’est le voir avant que l’escalier paraisse plus long.'],
        ['Avoir un point de référence', 'Une première mesure, datée, avec son unité. On ne sait pas où l’on va sans savoir d’où l’on part.'],
        ['Savoir quoi travailler', 'Trois priorités et un programme de six semaines, plutôt que des conseils généraux.'],
        ['Prouver le changement', 'Les mêmes tests, dans les mêmes conditions. Vous voyez ce qui progresse vraiment.'],
        ['En parler à votre médecin', 'Votre passeport se partage en un lien. Nous ne remplaçons pas votre médecin : nous lui apportons des mesures.']
      ],
      not: 'Les tests ne posent pas de diagnostic, ne prédisent pas de maladie et ne donnent ni âge biologique ni score global.'
    },
    apres: {
      title: 'Et après vos résultats ?',
      lead: 'Chaque résultat mène à une suite claire. La dernière ne se vend pas : elle se partage avec votre médecin.',
      when: 'Si', then: 'Alors', offerLabel: 'Offre',
      items: [
        { when: 'Vos résultats sont dans les repères publiés et stables', then: 'Continuer', what: 'Mesurez-vous chaque mois chez vous avec KŌMØ Mesure, et faites un contrôle par an.', offer: 'Mesure · Contrôle' },
        { when: 'Une capacité est sous les repères, ou un côté est plus faible de plus de 10 %', then: 'Travailler', what: 'Un programme ciblé de six semaines, puis un contrôle pour mesurer l’effet.', offer: 'Programme 12 semaines' },
        { when: 'Plusieurs capacités sont à travailler, ou vous avez un objectif dans l’année', then: 'Suivre', what: 'Des contrôles réguliers, et un programme ajusté à chaque fois.', offer: 'Suivi annuel' },
        { when: 'Une valeur est à signaler, ou un test est interrompu', then: 'En parler à votre médecin', what: 'Le test s’arrête si la sécurité l’exige. Votre passeport mentionne la valeur, pour la lui montrer.', offer: 'Sans frais' }
      ]
    },
    offer: {
      title: 'Des prix publics.',
      lead: 'Les mêmes à Monaco et à Cannes, toutes taxes comprises.',
      items: {
        mesure: { name: 'KŌMØ Mesure', unit: 'chez vous', what: '14 tests chez vous, avec votre téléphone. Vos résultats restent sur votre téléphone.', cta: 'Commencer' },
        bilan: { name: 'Bilan Longévité', unit: '90 min', what: `Les ${N} mesures, la restitution, votre passeport et votre programme de six semaines.` },
        programme: { name: 'Programme 12 semaines', unit: '3 rendez-vous', what: 'Le bilan, puis deux contrôles à 6 et 12 semaines, avec le programme ajusté à chaque contrôle.' },
        suivi: { name: 'Suivi annuel', unit: 'par an', what: 'Le programme 12 semaines, puis deux contrôles à 6 et 9 mois, et la priorité de réservation.' },
        controle: { name: 'Contrôle', unit: '60 min', what: 'Les mêmes mesures, votre évolution comparée et le programme ajusté, après un premier bilan.' }
      },
      featured: 'Recommandé',
      unitPrice: '{0} à l’unité',
      note: 'Prix TTC. Règlement sur place, au premier rendez-vous ; aucun paiement n’est demandé en ligne. Le bilan n’est pas pris en charge par l’Assurance maladie.',
      cta: 'Réserver un bilan'
    },
    faqPay: ['Quand et comment payer ?', 'Sur place, au premier rendez-vous. Aucun paiement n’est demandé en ligne. Les prix sont TTC et les mêmes à Monaco et à Cannes.'],
    faqAdd: [
      ['Est-ce remboursé ?', 'Non. Le bilan n’est pas pris en charge par l’Assurance maladie.'],
      ['Pourquoi KŌMØ Mesure est-il gratuit ?', 'Parce que vos résultats restent sur votre téléphone : nous n’avons rien à conserver pour vous. Mesure vous permet de commencer sans engagement, puis de vous suivre entre deux rendez-vous.']
    ],
    final: { lead: '90 minutes pour le savoir, à Monaco ou à Cannes. Ou quelques minutes chez vous, gratuitement.', mesure: 'Me mesurer gratuitement' },
    booking: {
      bilan: ['Bilan Longévité', 'Premier bilan complet'],
      payNote: 'Prix TTC : Bilan Longévité 390 €, Contrôle 190 €. Le Programme 12 semaines (650 €) et le Suivi annuel (990 € par an) se choisissent au premier rendez-vous. Règlement sur place ; aucun paiement en ligne.'
    }
  }),
  en: (N) => ({
    nav: { prestations: 'Pricing' },
    eyebrows: { parcours: 'Pathway', pourquoi: 'Why', apres: 'Next', prestations: 'Pricing' },
    hero: {
      eyebrow: 'Movement longevity · at home · Monaco · Cannes',
      lead: 'Walk at a good pace, carry your bags, stay sure on your feet. Measure yourself free at home, then take stock in 90 minutes in Monaco or Cannes.',
      cta: 'Book my assessment',
      mesure: 'Measure myself for free'
    },
    parcours: {
      title: 'Measure. Understand. Follow.',
      lead: 'Start at home, for free. Come and see us when you want to understand. Come back to check that things are changing.',
      items: [
        { key: 'mesure', step: 'At home', name: 'KŌMØ Mesure', price: 'Free', body: '14 tests with your phone: walking, balance, chair rise, pulse, voice, vision, skin… Each result shows its level of evidence and stays on your phone.', cta: 'Measure myself for free' },
        { key: 'bilan', step: 'With us', name: 'Longevity assessment', price: 'bilan', body: '90 minutes in Monaco or Cannes, with measuring instruments: your numbers, three priorities and a six-week programme.', cta: 'Book my assessment' },
        { key: 'suivi', step: 'Through the year', name: 'Programme and follow-up', price: 'from', body: 'The same tests at 6 and 12 weeks, then through the year. A change only counts if it exceeds the measurement’s margin of error.', cta: 'See pricing' }
      ],
      from: 'from {0}'
    },
    pourquoi: {
      title: 'What the tests are for.',
      lead: 'To spot early what declines quietly, then to check that what you do is working.',
      items: [
        ['See it before you feel it', 'Walking, balance and strength decline with the years without you noticing. Measuring them means seeing it before the stairs feel longer.'],
        ['Have a baseline', 'A first measurement, dated, with its unit. You can’t tell where you’re heading without knowing where you start.'],
        ['Know what to work on', 'Three priorities and a six-week programme, rather than general advice.'],
        ['Prove the change', 'The same tests, in the same conditions. You see what is really improving.'],
        ['Talk to your doctor', 'Your passport is shared with a link. We don’t replace your doctor: we bring them measurements.']
      ],
      not: 'The tests don’t diagnose, don’t predict disease, and give neither a biological age nor an overall score.'
    },
    apres: {
      title: 'And after your results?',
      lead: 'Each result leads to one clear next step. The last one is never sold: it is shared with your doctor.',
      when: 'If', then: 'Then', offerLabel: 'Offer',
      items: [
        { when: 'Your results are within the published references and stable', then: 'Keep going', what: 'Measure yourself at home each month with KŌMØ Mesure, and have one follow-up a year.', offer: 'Mesure · Follow-up' },
        { when: 'A capacity is below the references, or one side is more than 10% weaker', then: 'Work on it', what: 'A targeted six-week programme, then a follow-up to measure the effect.', offer: '12-week programme' },
        { when: 'Several capacities need work, or you have a goal within the year', then: 'Follow up', what: 'Regular follow-ups, and a programme adjusted each time.', offer: 'Annual follow-up' },
        { when: 'A value is worth flagging, or a test is stopped', then: 'Talk to your doctor', what: 'The test stops if safety requires it. Your passport records the value so you can show it to them.', offer: 'No charge' }
      ]
    },
    offer: {
      title: 'Public prices.',
      lead: 'The same in Monaco and Cannes, all taxes included.',
      items: {
        mesure: { name: 'KŌMØ Mesure', unit: 'at home', what: '14 tests at home with your phone. Your results stay on your phone.', cta: 'Start' },
        bilan: { name: 'Longevity assessment', unit: '90 min', what: `The ${N} measurements, the debrief, your passport and your six-week programme.` },
        programme: { name: '12-week programme', unit: '3 appointments', what: 'The assessment, then two follow-ups at 6 and 12 weeks, with the programme adjusted at each one.' },
        suivi: { name: 'Annual follow-up', unit: 'per year', what: 'The 12-week programme, then two more follow-ups at 6 and 9 months, and priority booking.' },
        controle: { name: 'Follow-up', unit: '60 min', what: 'The same measurements, your progress compared and the programme adjusted, after a first assessment.' }
      },
      featured: 'Recommended',
      unitPrice: '{0} separately',
      note: 'Prices include VAT. Payment on site at your first appointment; no online payment. The assessment is not reimbursed by the French national health insurance.',
      cta: 'Book an assessment'
    },
    faqPay: ['When and how do I pay?', 'On site, at your first appointment. No online payment is required. Prices include VAT and are the same in Monaco and Cannes.'],
    faqAdd: [
      ['Is it reimbursed?', 'No. The assessment is not reimbursed by the French national health insurance.'],
      ['Why is KŌMØ Mesure free?', 'Because your results stay on your phone: we have nothing to store for you. Mesure lets you start with no commitment, then follow yourself between appointments.']
    ],
    final: { lead: '90 minutes to find out, in Monaco or Cannes. Or a few minutes at home, for free.', mesure: 'Measure myself for free' },
    booking: {
      bilan: ['Longevity assessment', 'First full assessment'],
      payNote: 'Prices include VAT: Longevity assessment €390, Follow-up €190. The 12-week programme (€650) and the Annual follow-up (€990 per year) are chosen at the first appointment. Payment on site; no online payment.'
    }
  }),
  es: (N) => ({
    nav: { prestations: 'Precios' },
    eyebrows: { parcours: 'Recorrido', pourquoi: 'Para qué', apres: 'Después', prestations: 'Precios' },
    hero: {
      eyebrow: 'Longevidad del movimiento · en casa · Mónaco · Cannes',
      lead: 'Caminar a buen paso, llevar tus maletas, mantenerte seguro sobre tus pies. Mídete gratis en casa y luego haz balance en 90 minutos en Mónaco o en Cannes.',
      cta: 'Reservar mi evaluación',
      mesure: 'Medirme gratis'
    },
    parcours: {
      title: 'Medir. Comprender. Seguir.',
      lead: 'Empieza en casa, gratis. Ven a vernos cuando quieras entender. Vuelve para comprobar que cambia.',
      items: [
        { key: 'mesure', step: 'En casa', name: 'KŌMØ Mesure', price: 'Gratis', body: '14 pruebas con tu teléfono: marcha, equilibrio, levantarse de la silla, pulso, voz, visión, piel… Cada resultado indica su nivel de evidencia y se queda en tu teléfono.', cta: 'Medirme gratis' },
        { key: 'bilan', step: 'Con nosotros', name: 'Evaluación de longevidad', price: 'bilan', body: '90 minutos en Mónaco o en Cannes, con instrumentos de medida: tus cifras, tres prioridades y un programa de seis semanas.', cta: 'Reservar mi evaluación' },
        { key: 'suivi', step: 'Durante el año', name: 'Programa y seguimiento', price: 'from', body: 'Las mismas pruebas a las 6 y 12 semanas, y luego a lo largo del año. Un cambio solo cuenta si supera el margen de error de la medida.', cta: 'Ver los precios' }
      ],
      from: 'desde {0}'
    },
    pourquoi: {
      title: 'Para qué sirven las pruebas.',
      lead: 'Para ver pronto lo que baja sin hacer ruido, y luego comprobar que lo que haces funciona.',
      items: [
        ['Verlo antes de sentirlo', 'La marcha, el equilibrio y la fuerza bajan con los años sin que lo notes. Medirlos es verlo antes de que la escalera parezca más larga.'],
        ['Tener un punto de referencia', 'Una primera medida, fechada, con su unidad. No sabes adónde vas sin saber de dónde partes.'],
        ['Saber qué trabajar', 'Tres prioridades y un programa de seis semanas, en lugar de consejos generales.'],
        ['Demostrar el cambio', 'Las mismas pruebas, en las mismas condiciones. Ves lo que mejora de verdad.'],
        ['Hablarlo con tu médico', 'Tu pasaporte se comparte con un enlace. No sustituimos a tu médico: le aportamos medidas.']
      ],
      not: 'Las pruebas no establecen un diagnóstico, no predicen enfermedades y no dan ni edad biológica ni puntuación global.'
    },
    apres: {
      title: '¿Y después de tus resultados?',
      lead: 'Cada resultado lleva a un paso claro. El último nunca se vende: se comparte con tu médico.',
      when: 'Si', then: 'Entonces', offerLabel: 'Oferta',
      items: [
        { when: 'Tus resultados están dentro de las referencias publicadas y estables', then: 'Seguir así', what: 'Mídete cada mes en casa con KŌMØ Mesure y haz un control al año.', offer: 'Mesure · Control' },
        { when: 'Una capacidad está por debajo de las referencias, o un lado es más de un 10 % más débil', then: 'Trabajarla', what: 'Un programa específico de seis semanas y luego un control para medir el efecto.', offer: 'Programa de 12 semanas' },
        { when: 'Tienes varias capacidades que trabajar, o un objetivo en el año', then: 'Hacer seguimiento', what: 'Controles regulares y un programa ajustado cada vez.', offer: 'Seguimiento anual' },
        { when: 'Hay un valor que señalar, o una prueba se interrumpe', then: 'Hablarlo con tu médico', what: 'La prueba se detiene si la seguridad lo exige. Tu pasaporte recoge el valor para que se lo enseñes.', offer: 'Sin coste' }
      ]
    },
    offer: {
      title: 'Precios públicos.',
      lead: 'Los mismos en Mónaco y en Cannes, impuestos incluidos.',
      items: {
        mesure: { name: 'KŌMØ Mesure', unit: 'en casa', what: '14 pruebas en casa con tu teléfono. Tus resultados se quedan en tu teléfono.', cta: 'Empezar' },
        bilan: { name: 'Evaluación de longevidad', unit: '90 min', what: `Las ${N} mediciones, la explicación de resultados, tu pasaporte y tu programa de seis semanas.` },
        programme: { name: 'Programa de 12 semanas', unit: '3 citas', what: 'La evaluación y luego dos controles a las 6 y 12 semanas, con el programa ajustado en cada control.' },
        suivi: { name: 'Seguimiento anual', unit: 'al año', what: 'El programa de 12 semanas y luego dos controles más a los 6 y 9 meses, con prioridad de reserva.' },
        controle: { name: 'Control', unit: '60 min', what: 'Las mismas mediciones, tu evolución comparada y el programa ajustado, tras una primera evaluación.' }
      },
      featured: 'Recomendado',
      unitPrice: '{0} por separado',
      note: 'Precios con IVA incluido. Pago en el lugar, en la primera cita; ningún pago en línea. La evaluación no la cubre la Seguridad Social francesa.',
      cta: 'Reservar una evaluación'
    },
    faqPay: ['¿Cuándo y cómo se paga?', 'En el lugar, en la primera cita. No se pide ningún pago en línea. Los precios incluyen IVA y son los mismos en Mónaco y en Cannes.'],
    faqAdd: [
      ['¿Está reembolsado?', 'No. La evaluación no la cubre la Seguridad Social francesa.'],
      ['¿Por qué KŌMØ Mesure es gratis?', 'Porque tus resultados se quedan en tu teléfono: no tenemos nada que guardar por ti. Mesure te permite empezar sin compromiso y seguirte entre dos citas.']
    ],
    final: { lead: '90 minutos para saberlo, en Mónaco o en Cannes. O unos minutos en casa, gratis.', mesure: 'Medirme gratis' },
    booking: {
      bilan: ['Evaluación de longevidad', 'Primera evaluación completa'],
      payNote: 'Precios con IVA incluido: Evaluación de longevidad 390 €, Control 190 €. El Programa de 12 semanas (650 €) y el Seguimiento anual (990 € al año) se eligen en la primera cita. Pago en el lugar; ningún pago en línea.'
    }
  })
};

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function deepMerge(base, add) {
  const out = { ...base };
  for (const [k, v] of Object.entries(add)) out[k] = isObj(v) && isObj(base[k]) ? deepMerge(base[k], v) : v;
  return out;
}

// Ajoute l'offre commerciale aux textes d'une langue : nouvelles sections, FAQ (paiement remplacé, deux questions
// ajoutées), offre de la section Tarifs dans l'ordre de OFFER_KEYS.
export function withCommerce(lang, base, N) {
  const c = COPY[lang](N);
  const { faqPay, faqAdd, offer, ...rest } = c;
  const merged = deepMerge(base, rest);
  const items = base.faq.items.map(([q, a]) => (q === faqPay[0] ? faqPay : [q, a]));
  if (!items.some(([q]) => q === faqPay[0])) throw new Error(`[commerce] question de paiement introuvable (${lang})`);
  merged.faq = { ...base.faq, items: [...items, ...faqAdd] };
  merged.offer = { ...offer, items: OFFER_KEYS.map((key) => ({ key, ...offer.items[key] })) };
  return merged;
}
