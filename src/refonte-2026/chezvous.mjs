// Le bilan à faire chez soi (24/12/2026) : la porte d'entrée des particuliers. La page est en français ; en anglais, la carte et le pied de page mènent droit au bilan anglais (`/assessment`).
// Les nombres viennent de komo-one (src/config/roue.ts, src/parcours/taille.ts) : les corriger ici si la liste change là-bas.
import { ONE_URL } from './one.mjs';

export const CHEZ = '/fr/chez-vous/';
/** `o` : d'où vient la personne. L'application le garde jusqu'à une demande de rendez-vous. */
export const consultation = (o) => `${ONE_URL}consultation?o=${o}`;

/** L'anglais : pas de page à part, un lien direct vers le bilan en anglais. */
export const assessment = (o) => `${ONE_URL}assessment?o=${o}`;
export const HOME = {
  carte: { titre: 'Start at home.', texte: 'Nine areas, from your reflexes to your balance. All you need is a phone, and it is free.', lien: 'Take the assessment at home' },
  pied: 'Assessment at home',
  reserver: { titre: 'Not decided yet?', texte: 'Take a first assessment at home, free, with your phone.', lien: 'Start at home' }
};

export const CHEZVOUS = {
  nav: 'Chez vous',
  titre: 'Bilan de forme chez soi, gratuit, avec votre téléphone | KŌMØ',
  desc: 'Réflexes, souffle, audition, vue, peau, équilibre, marche : 9 domaines à mesurer chez vous avec votre téléphone. 25 minutes, un compte gratuit, et votre rapport à garder.',
  carte: { titre: 'Commencez chez vous.', texte: 'Neuf domaines, de vos réflexes à votre équilibre. Un téléphone suffit, et c’est gratuit.', lien: 'Voir le bilan chez soi' },
  tete: { h1: 'Votre bilan, chez vous.', lead: 'Neuf domaines, de vos réflexes à votre équilibre. Un téléphone, vingt-cinq minutes, et votre rapport au bout. Gratuit, avec un compte créé en une minute.', cta: 'Commencer mon bilan', essai: 'Essayer un test ici' },
  essai: {
    titre: 'Vos réflexes, tout de suite.', lead: 'Le soleil va sortir de l’eau. Touchez l’écran dès que vous le voyez. Trois essais.',
    pret: 'Toucher pour commencer', attendre: 'Attendez le soleil…', maintenant: 'Maintenant !', tot: 'Un peu tôt. Touchez pour reprendre.', encore: 'Touchez pour l’essai suivant.', fini: 'en moyenne sur trois essais', reprendre: 'Recommencer',
    suite: 'Un aperçu, fait en trois essais. Dans le bilan, un entraînement précède la mesure, et votre rapport garde le chiffre pour la prochaine fois.', cta: 'Faire les neuf domaines', aria: 'Essai de vos réflexes'
  },
  domaines: {
    titre: 'Neuf domaines, trois tests chacun.', lead: 'L’essentiel prend un test par domaine : 25 minutes. Le bilan complet prend les 27 : 1 h 20. Vous passez de l’un à l’autre sans rien refaire.',
    liste: [
      ['mental', 'Mental', 'Réagir, choisir, retenir.', 'Une personne assise touche l’écran de son téléphone'],
      ['souffle', 'Cœur, souffle', 'Le pouls, la respiration au calme, le souffle qui tient.', 'Une personne assise, le téléphone posé contre la poitrine'],
      ['mains', 'Mains', 'La vitesse des doigts, le calme des mains, la justesse du trait.', 'Une personne à table suit une spirale du doigt'],
      ['audition', 'Audition', 'Une voix dans le bruit, deux oreilles, un silence minuscule.', 'Une personne écoute avec un casque'],
      ['vision', 'Vision', 'Lire de près, voir les contrastes, voir les couleurs.', 'Une personne assise cache un œil et tend son téléphone'],
      ['peau', 'Peau', 'Le visage, les grains de beauté, une zone à suivre.', 'Une personne se photographie le visage avec son téléphone'],
      ['corps', 'Corps', 'Les épaules, la nuque, le dos.', 'Une personne lève les deux bras au ciel'],
      ['equilibre', 'Équilibre', 'Sur un pied, les yeux fermés, en tournant.', 'Une personne tient debout sur un pied'],
      ['mouvement', 'Mouvement', 'Se lever, marcher, tenir deux minutes.', 'Une personne marche au bord de l’eau']
    ]
  },
  pas: {
    titre: 'Un guide, du premier geste au rapport.',
    liste: [
      ['Vous ouvrez le lien', 'Un compte gratuit, et rien à installer. Sur un ordinateur, un code à photographier vous amène au bilan sur votre téléphone.', 'chez/entree', 'L’entrée du bilan KŌMØ sur téléphone'],
      ['On vous montre le geste', 'Avant chaque test, une personne fait le mouvement devant vous. Vous pouvez vous arrêter et reprendre plus tard.', 'chez/geste', 'Le guide du test d’équilibre sur téléphone'],
      ['Votre rapport est prêt', 'Un document à garder, à montrer à votre médecin si vous le souhaitez, et à rouvrir le mois prochain : vos chiffres reviennent, à côté des nouveaux.', 'chez/rapport', 'Le rapport du bilan sur téléphone']
    ],
    note: 'Écrans réels, personne et valeurs fictives.'
  },
  avant: {
    titre: 'Avant de commencer',
    prevoir: ['Ce qu’il vous faut', ['Un iPhone, un iPad ou un téléphone récent, chargé', 'Des écouteurs et une pièce silencieuse', 'Une chaise stable et un mur à portée de main', 'Quatre mètres dégagés', 'Une fenêtre et la lumière du jour, pour les photos de peau', 'Un mètre ruban et une carte au format carte bancaire, pour la vue']],
    seul: ['Quand ne pas le faire seul', 'Une douleur dans la poitrine, un malaise ou une chute récente, une opération de moins de trois mois, des vertiges : l’application vous pose la question au début. Un seul oui, et les tests debout ou à l’effort restent fermés. Parlez-en à votre médecin.']
  },
  centre: {
    titre: 'Ce qu’un téléphone ne voit pas.', texte: 'La force d’une main, le mouvement en trois dimensions, la tension, la peau sous plusieurs lumières : ces mesures demandent des appareils et quelqu’un à vos côtés. Un bilan au centre dure 90 minutes, à Cannes ou à Monaco.',
    cta: 'Demander un rendez-vous', lien: 'Voir ce que nous mesurons'
  },
  faq: {
    titre: 'Vos questions',
    items: [
      ['Est-ce vraiment gratuit ?', 'Oui. Vous créez un compte gratuit en une minute, sans carte bancaire et sans rien installer.'],
      ['Qui voit mes résultats ?', 'Vous seul. Vos réponses et vos mesures restent sur votre téléphone : nous ne les recevons pas. Vous pouvez les effacer quand vous voulez, ou envoyer votre rapport à la personne de votre choix.'],
      ['Est-ce une consultation médicale ?', 'Non. Ces mesures ne posent aucun diagnostic et ne remplacent pas votre médecin. Elles vous donnent un point de départ, pour vous comparer à vous-même.'],
      ['Est-ce que je recevrai une note ou un âge ?', 'Non. Chaque domaine donne sa propre réponse. Nous ne calculons ni score global, ni âge biologique.'],
      ['Faut-il tout faire d’un coup ?', 'Non. Fermez quand vous voulez : le bilan reprend où vous en étiez, sur le même téléphone, dans la semaine.'],
      ['Comment me comparer la fois suivante ?', 'Gardez le rapport PDF. Le mois suivant, touchez « Reprendre avec mon rapport » et choisissez ce fichier : vos chiffres d’avant reviennent, et se posent à côté des nouveaux.'],
      ['Et si le réseau coupe ?', 'Une fois le bilan commencé, il continue sans réseau, jusqu’au rapport.'],
      ['Mes mesures servent-elles si je viens au centre ?', 'Oui. Venez avec votre rapport : avec votre accord, vos chiffres entrent dans votre dossier, dans une série à part.'],
      ['Pourquoi demander la caméra ou le micro ?', 'Le pouls se lit avec la caméra, le souffle avec le micro, l’équilibre avec le capteur de mouvement. Votre téléphone vous demande votre accord à chaque fois, et rien n’est envoyé.'],
      ['Que deviennent mes photos de peau ?', 'Elles restent sur votre appareil. Vous pouvez les garder dans un carnet, l’envoyer vous-même à votre dermatologue, ou tout effacer. Elles ne partent jamais seules.'],
      ['Que vaut l’outil pour la peau ?', 'C’est un outil d’évaluation et de suivi de la peau : vous photographiez, vous comparez, vous voyez ce qui change. Ce n’est ni une analyse médicale, ni un outil d’urgence, et il ne permet pas de diagnostic. La consultation d’un dermatologue prévaut toujours. Une tache change vite, saigne ou fait mal : voyez un médecin sans attendre.']
    ]
  },
  fin: { titre: 'Vingt-cinq minutes, et vous savez d’où vous partez.', lead: 'Gardez votre rapport. Le mois prochain, vous verrez ce qui a bougé.' },
  reserver: { titre: 'Pas encore décidé ?', texte: 'Faites d’abord un bilan chez vous, gratuitement, avec votre téléphone.', lien: 'Commencer chez vous' }
};
