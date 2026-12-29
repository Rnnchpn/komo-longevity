// KŌMØ Motion — contenus de la refonte (FR, EN, ES).
// Sources : protocole PULSE KOMO_MOTION_V4 (consultation Longévité clé en main, parcours par défaut), offres :
// consultation 90 min, contrôle 60 min ; aucun tarif affiché sur le site, lieux : Clinique HIRO (Beausoleil, Monaco) et Maison Epigenetic (Palm Beach, Cannes).
// Règles éditoriales : pas de diagnostic, pas de promesse, pas de score composite ni d'« âge » du mouvement.

import { stepsForTrack, DEFAULT_TRACK } from '../../pulse-v14-src/motion-protocol.mjs';
import { ONE, ONE_URL } from './one.mjs';
import { PERF } from './performance.mjs';

export { ONE_URL };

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
  fr: { home: '/fr/', book: '/fr/reserver/', monaco: '/fr/monaco/', cannes: '/fr/cannes/', one: '/fr/one/', performance: '/fr/performance/', longevite: '/fr/longevite/', golf: '/fr/golf/', combat: '/fr/combat/', mesures: '/fr/mesures/', espace: '/fr/mon-espace/' },
  en: { home: '/en/', book: '/en/book/', monaco: '/en/monaco/', cannes: '/en/cannes/', one: '/en/one/', performance: '/en/performance/', longevite: '/en/longevity/', golf: '/en/golf/', combat: '/en/combat/', mesures: '/en/measurements/', espace: '/en/my-account/' },
  es: { home: '/es/', book: '/es/reservar/', monaco: '/es/monaco/', cannes: '/es/cannes/', one: '/es/one/', performance: '/es/performance/', longevite: '/es/longevidad/', golf: '/es/golf/', combat: '/es/combate/', mesures: '/es/mediciones/', espace: '/es/mi-espacio/' }
};
export const LOCALE = { fr: 'fr_FR', en: 'en_GB', es: 'es_ES' };

const fr = {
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
  space: 'Mon espace',
  book: 'Réserver',
  menu: 'Menu',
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
    note: 'La même consultation à Monaco et à Cannes. Le tarif vous est communiqué avec la confirmation ; le règlement se fait sur place.',
    cta: 'Réserver une consultation'
  },
  founder: {
    title: 'Conçu par un neurochirurgien.',
    p1: 'Le Dr Renan Chapon a passé des années au bloc opératoire, auprès de patients dont la colonne, les nerfs ou l’équilibre ne tenaient plus. Une question ne l’a pas quitté : combien d’entre eux y seraient arrivés plus tard, ou pas du tout, si l’on avait mesuré plus tôt ?',
    p2: 'KŌMØ Motion est sa réponse : mesurer tôt, avec rigueur, et suivre dans le temps. Pour décider à partir de chiffres, avec le professionnel qui vous accompagne.',
    name: 'Dr Renan Chapon', role: 'Neurochirurgien du rachis, fondateur de KŌMØ', portrait: 'Portrait du Dr Renan Chapon'
  },
  footer: {
    tagline: 'Mesurer, comprendre et préserver le mouvement, tout au long de la vie.',
    colBilan: 'Le bilan', colPlaces: 'Adresses', colKomo: 'KŌMØ', colInfo: 'Informations',
    measures: 'Les mesures', science: 'La science', timeline: 'Le déroulé', offer: 'Prestations', book: 'Réserver',
    pulse: 'Mon espace', pros: 'Professionnels', contact: 'Contact',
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
    help: 'Nous vous répondons par e-mail pour confirmer le créneau.', sending: 'Envoi en cours…',
    okTitle: 'Demande envoyée.', okBody: 'Nous vous répondons par e-mail pour confirmer le créneau.',
    summary: 'Votre demande', place: 'Lieu', service: 'Prestation', duration: 'Durée', toChoose: 'À choisir',
    payNote: 'Le tarif vous est communiqué avec la confirmation. Règlement sur place, le jour du bilan ; aucun paiement en ligne.',
    errors: { place: 'Choisissez un lieu.', service: 'Choisissez une prestation.', date: 'Indiquez une date à partir d’aujourd’hui.', date2: 'Indiquez une date à partir d’aujourd’hui, ou laissez ce champ vide.', first: 'Indiquez votre prénom.', last: 'Indiquez votre nom.', email: 'Indiquez une adresse e-mail valide, par exemple nom@domaine.fr.', consent: 'Cochez cette case pour envoyer votre demande.' },
    doneTitle: 'L’envoi direct ne répond pas.',
    doneBody: 'Votre demande est prête. Envoyez-la par e-mail à contact@komolongevity.com : nous vous répondons pour confirmer le créneau.',
    doneOpen: 'Ouvrir l’e-mail', doneCopy: 'Copier la demande', doneCopied: 'Demande copiée', doneEdit: 'Modifier la demande',
    doneHelp: 'Votre messagerie ne s’ouvre pas ? Copiez la demande et envoyez-la à contact@komolongevity.com.',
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
  space: 'My account',
  book: 'Book',
  menu: 'Menu',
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
    note: 'The same consultation in Monaco and Cannes. The price is given with your confirmation; payment is made on site.',
    cta: 'Book a consultation'
  },
  founder: {
    title: 'Designed by a neurosurgeon.',
    p1: 'Dr Renan Chapon spent years in the operating theatre, with patients whose spine, nerves or balance had given way. One question stayed with him: how many of them would have reached surgery later, or not at all, if someone had measured earlier?',
    p2: 'KŌMØ Motion is his answer: measure early, rigorously, and follow over time. So that decisions are made from figures, with the professional who looks after you.',
    name: 'Dr Renan Chapon', role: 'Spine neurosurgeon, founder of KŌMØ', portrait: 'Portrait of Dr Renan Chapon'
  },
  footer: {
    tagline: 'Measuring, understanding and preserving movement, throughout life.',
    colBilan: 'The assessment', colPlaces: 'Locations', colKomo: 'KŌMØ', colInfo: 'Information',
    measures: 'Measurements', science: 'The science', timeline: 'How it works', offer: 'Services', book: 'Book',
    pulse: 'My account', pros: 'Professionals', contact: 'Contact',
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
    help: 'We reply by email to confirm your slot.', sending: 'Sending…',
    okTitle: 'Request sent.', okBody: 'We reply by email to confirm your slot.',
    summary: 'Your request', place: 'Location', service: 'Service', duration: 'Duration', toChoose: 'To choose',
    payNote: 'The price is given with your confirmation. Payment on site, on the day; no online payment.',
    errors: { place: 'Choose a location.', service: 'Choose a service.', date: 'Enter a date from today onwards.', date2: 'Enter a date from today onwards, or leave this field empty.', first: 'Enter your first name.', last: 'Enter your last name.', email: 'Enter a valid email address, for example name@domain.com.', consent: 'Tick this box to send your request.' },
    doneTitle: 'Direct sending is not responding.',
    doneBody: 'Your request is ready. Send it by email to contact@komolongevity.com, and we will reply to confirm your slot.',
    doneOpen: 'Open the email', doneCopy: 'Copy the request', doneCopied: 'Request copied', doneEdit: 'Edit the request',
    doneHelp: 'Email app not opening? Copy the request and send it to contact@komolongevity.com.',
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
  space: 'Mi espacio',
  book: 'Reservar',
  menu: 'Menú',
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
    note: 'La misma consulta en Mónaco y en Cannes. El precio se te indica con la confirmación; el pago se realiza en el lugar.',
    cta: 'Reservar una consulta'
  },
  founder: {
    title: 'Diseñado por un neurocirujano.',
    p1: 'El Dr. Renan Chapon pasó años en el quirófano, con pacientes cuya columna, nervios o equilibrio ya no resistían. Una pregunta no lo abandonó: ¿cuántos de ellos habrían llegado más tarde, o nunca, si alguien hubiera medido antes?',
    p2: 'KŌMØ Motion es su respuesta: medir pronto, con rigor, y hacer un seguimiento en el tiempo. Para decidir a partir de cifras, con el profesional que te acompaña.',
    name: 'Dr. Renan Chapon', role: 'Neurocirujano de columna, fundador de KŌMØ', portrait: 'Retrato del Dr. Renan Chapon'
  },
  footer: {
    tagline: 'Medir, comprender y preservar el movimiento, a lo largo de la vida.',
    colBilan: 'La evaluación', colPlaces: 'Direcciones', colKomo: 'KŌMØ', colInfo: 'Información',
    measures: 'Las mediciones', science: 'La ciencia', timeline: 'Cómo funciona', offer: 'Servicios', book: 'Reservar',
    pulse: 'Mi espacio', pros: 'Profesionales', contact: 'Contacto',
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
    help: 'Te respondemos por correo para confirmar la cita.', sending: 'Enviando…',
    okTitle: 'Solicitud enviada.', okBody: 'Te respondemos por correo para confirmar la cita.',
    summary: 'Tu solicitud', place: 'Lugar', service: 'Servicio', duration: 'Duración', toChoose: 'Por elegir',
    payNote: 'El precio se te indica con la confirmación. Pago en el lugar, el día de la evaluación; sin pago en línea.',
    errors: { place: 'Elige un lugar.', service: 'Elige un servicio.', date: 'Indica una fecha a partir de hoy.', date2: 'Indica una fecha a partir de hoy o deja este campo vacío.', first: 'Indica tu nombre.', last: 'Indica tus apellidos.', email: 'Indica un correo válido, por ejemplo nombre@dominio.es.', consent: 'Marca esta casilla para enviar tu solicitud.' },
    doneTitle: 'El envío directo no responde.',
    doneBody: 'Tu solicitud está lista. Envíala por correo a contact@komolongevity.com y te responderemos para confirmar la cita.',
    doneOpen: 'Abrir el correo', doneCopy: 'Copiar la solicitud', doneCopied: 'Solicitud copiada', doneEdit: 'Modificar la solicitud',
    doneHelp: '¿No se abre tu correo? Copia la solicitud y envíala a contact@komolongevity.com.',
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

export const T = { fr: frTypo({ ...fr, one: ONE.fr, perf: PERF.fr }), en: numTypo({ ...en, one: ONE.en, perf: PERF.en }), es: numTypo({ ...es, one: ONE.es, perf: PERF.es }) };
