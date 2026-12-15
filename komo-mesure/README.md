# KŌMØ Mesure

Application d’auto-mesure KŌMØ : des tests guidés, faits seul avec le téléphone, suivis dans le temps.
Application web autonome, ouverte depuis PULSE et servie sur `pulse.komolongevity.com/mesure/`.
Le build (`scripts/komo-mesure-20261214.mjs`) lance les tests puis copie l’application dans `site/pulse-v14/mesure/`.

Statut : **prototype**. Aucune mesure n’a encore été validée contre une méthode de référence.

## Structure

| Dossier | Rôle |
| --- | --- |
| `engine/` | Moteur commun : statistiques, accéléromètre, micro, caméra, analyse d’image (CIELAB), photopléthysmographie, optotypes et calibrage d’écran, historique local, photos (IndexedDB), illustrations et scènes animées des domaines, niveaux de preuve, norme des tests (`contract.js`) et composants d’écran communs (`ui.js`) |
| `modules/` | Un fichier par test, avec son protocole versionné et sa fonction d’analyse pure ; `index.js` décrit les 15 domaines |
| `i18n/` | Catalogues de traduction (anglais, espagnol, italien, allemand), gabarits des textes composés et outils de relevé (`extract.mjs`, `build.mjs`) |
| `tests/` | Tests unitaires (`node --test komo-mesure/tests/engine.test.mjs`) sur des signaux synthétiques |

Chaque enregistrement sépare les données brutes, le résultat calculé, la qualité, la méthode, l’appareil et la version du protocole.
Deux mesures ne sont comparées que si la version majeure du protocole, la méthode et le type d’appareil sont identiques.
Les résultats restent sur l’appareil (`localStorage`, et IndexedDB pour les vignettes de peau) : aucun résultat n’est envoyé à un serveur, aucune API tierce ni bibliothèque externe n’est appelée. Seules des statistiques d’usage anonymes partent vers la base KŌMØ (voir plus bas).

## Compte KŌMØ

- Le même compte que PULSE (Supabase Auth du projet KŌMØ Pulse, région Paris), sans bibliothèque : `engine/account.js` appelle directement le service d’authentification.
- Mesure est servie sur le même domaine que PULSE : la session est lue et écrite sous la même clé et au même format que la bibliothèque Supabase de PULSE. Quelqu’un de connecté à PULSE l’est aussi dans Mesure. Le renouvellement du jeton passe par le même verrou de navigateur (`lock:sb-…-auth-token`), pour ne jamais renouveler deux fois le même jeton.
- Connexion, création de compte, mot de passe oublié (le lien ouvre PULSE), déconnexion de ce téléphone seulement.
- Création de compte alignée sur l’inscription patient de PULSE : prénom, nom, e-mail, mot de passe d’au moins 8 caractères (jauge de solidité), mêmes données de profil (`signupData` : `first_name`, `last_name`, `full_name`, `locale` de la langue choisie, `komo_account_type: patient`, `komo_onboarding_target: home`) plus `source: komo-mesure` pour que Command compte les comptes créés depuis Mesure. Le même déclencheur `handle_new_komo_user` crée le profil.
- Confirmation par e-mail (réglage actuel du projet) : écran « Confirmez votre adresse », renvoi du lien (`resend`, avec délai), et retour dans Mesure déjà connecté : le lien revient sur `pulse.komolongevity.com/mesure/#access_token=…`, la session est enregistrée au format de PULSE (`completeRedirect`). Un lien expiré ou déjà utilisé affiche un message clair. Si l’adresse `https://pulse.komolongevity.com/mesure/**` n’est pas dans la liste des redirections autorisées de Supabase Auth, le lien ouvre PULSE, qui connecte aussi la personne.
- Adresse déjà inscrite (Supabase ne le dit pas en clair quand la confirmation est active) : proposée à la connexion avec cet e-mail. Adresse pas encore confirmée à la connexion : renvoi du lien en un geste.
- Après un résultat retenu, sans compte : une invitation discrète à ranger ses mesures sous son nom.
- Chaque mesure porte le compte connecté au moment de la mesure (`owner`), ou aucun en mode sans compte. Sur un téléphone partagé, chacun ne voit, n’exporte et n’efface que ses propres mesures. Les mesures faites sans compte peuvent être rattachées au compte après connexion.
- Aucun résultat de santé n’est envoyé au serveur : la base Supabase n’est pas certifiée HDS. La sauvegarde en ligne attend le choix d’un hébergeur certifié.

## Langues

- Français (langue source), anglais, espagnol, italien et allemand. Choix automatique selon la langue du téléphone (anglais par défaut), modifiable en bas de l’accueil et dans le compte, ou par `?lang=de` dans l’adresse ; le choix est gardé sur le téléphone (`komo.mesure.lang`).
- Le code reste écrit en français. `engine/i18n.js` traduit chaque texte au moment où il s’affiche (attributs `aria-label`, `title`, `placeholder` et voix comprises), d’après des catalogues `i18n/<langue>.txt` : une ligne par texte, `clé traduction`, où la clé est l’empreinte du texte français. Les textes composés (`${n} mesures`, « Main droite : … ») passent par des gabarits (`i18n/templates.txt`). Un élément marqué `translate="no"` (e-mail, nom, valeurs saisies) n’est jamais traduit. Nombres et dates suivent la langue.
- Après toute modification d’un texte : `node komo-mesure/i18n/build.mjs` régénère les gabarits et liste ce qui manque (`--missing de`) ; le test « chaque texte de l’app est traduit » échoue tant qu’un texte n’a pas sa traduction dans les quatre langues.
- Traductions faites sans relecture native : à faire relire, en priorité les textes médicaux (niveaux de preuve, limites, sécurité). Les références scientifiques sont citées telles quelles. Le numéro d’urgence est le 15 en français et le 112 ailleurs. Les e-mails de confirmation de Supabase restent en français. PULSE lui-même n’existe qu’en français et en anglais.

## Statistiques d’usage anonymes (supervision dans KŌMØ Command)

- `engine/usage.js` envoie à la table `komo_product_analytics` (surface `mesure`) les seuls événements d’usage : app ouverte, test ouvert, commencé, terminé (retenu ou non), interrompu, connexion et création de compte. Les métadonnées sont filtrées par une liste blanche (test, version du protocole, méthode, type d’appareil, retenu oui/non, type d’interruption) : aucune valeur, aucun résultat, aucune photo, aucun signal de capteur, ni l’e-mail ni l’identifiant du compte.
- Uniquement sur `pulse.komolongevity.com`, après l’accord donné dans l’app, et jamais si la personne a refusé (case dans l’écran Confidentialité). L’identifiant de l’appareil est tiré au hasard, sans lien avec le compte, et renouvelé au bout de 13 mois sans prolongation, comme le recommande la CNIL pour la mesure d’audience.
- KŌMØ Command (onglet « KŌMØ Mesure ») lit ces événements et les comptes créés depuis Mesure par la fonction `supabase/functions/command-mesure` (lecture seule, mêmes identifiants que Command) et n’affiche que des totaux.

## Interface

- Accueil : un héros sombre qui dit en une phrase pourquoi on est là, la carte des 15 domaines (anneau de 15 segments autour d’une silhouette balayée par un scanner), « Comment ça marche » en trois étapes animées, puis les engagements (niveau de preuve, données sur le téléphone, ni note globale ni âge biologique, pas un diagnostic). La carte est une couverture, jamais une note : un segment est orange si le domaine a été mesuré ces 30 derniers jours, gris clair s’il a des tests disponibles, à peine visible s’il est en préparation. Chaque segment ouvre son domaine.
- Chaque domaine a sa scène animée (`engine/scenes.js`) qui montre ce que le téléphone mesure et comment (chaise et 4 m chronométrés, onde de pouls au doigt, mètre ruban et rapport taille, signal, case et séquence de carrés…), puis trois lignes : ce qu’on mesure, comment, pourquoi le suivre (`story` dans `modules/index.js`). Aucune valeur affichée dans une scène n’est un résultat ou une norme.
- Écrans enchaînés par l’API View Transitions (repli CSS) : glissement vers la droite quand on avance, vers la gauche quand on revient, et l’icône d’un domaine passe de sa tuile à l’en-tête de sa page. Les sections apparaissent quand elles entrent à l’écran ; la scène d’un domaine recule en parallaxe au défilement quand le navigateur le permet. Le résultat se révèle (mise au point, décompte, éclat). Si « réduire les animations » est activé, tout est figé sur une image lisible.
- Chaque test : présentation, étapes illustrées et animées (`guide`), sécurité, choix de la méthode, écran de mesure sombre et immersif, résultat avec comparaison à la mesure précédente comparable.
- Chaque résultat affiche son niveau de preuve, une explication en mots simples, les limites et les références.
- Écran de mesure commun à tous les tests (`engine/ui.js`) : consigne illustrée, mise en position avec un anneau qui se vide, décompte 3-2-1 avec voix, son et vibration, grand chiffre en direct.
- Historique : chaque mesure se rouvre (`#/r/<id>`) avec son résultat complet. L’application s’installe sur l’écran d’accueil (manifeste et icônes).
- **Signature de chaque mesure** (`engine/signature.js`) : sous le résultat, « Ce que le téléphone a enregistré » redessine les données brutes gardées avec la mesure, propres à chaque test. Pouls battement par battement (8 dernières secondes, battements repérés), essais un par un avec la médiane (réaction simple et à choix), échelle des suites (mémoire spatiale), rythme des touches de chaque main (tapping), spectre du tremblement de chaque main, chemin du tronc vu de dessus pour chaque position (équilibre), forme des trois « aaa » (phonation), intensité du mouvement entre le départ et l’arrivée (assis-debout, marche, méthode téléphone), repère sur les seuils NICE (tour de taille), planche ligne par ligne pour chaque œil (acuité), E qui pâlissent (contraste), couleur mesurée de chaque zone (peau). Rien n’est extrapolé : seulement les données de la mesure, aucune norme ajoutée.
- **Retours en direct** : le temps de chaque essai s’affiche aussitôt (réaction simple et à choix, protocole 1.1.0, comparable aux mesures 1.0.0) avec un point d’avancement par essai ; « Meilleur résultat personnel » quand un résultat bat toutes les mesures comparables précédentes (au moins deux) ; pour la peau, la photo précédente apparaît en transparence pendant le cadrage pour reprendre la même distance et le même angle (elle n’entre pas dans la nouvelle photo).

### Ce que Mesure reprend des meilleures applications

| Idée | D’où elle vient | Dans Mesure |
| --- | --- | --- |
| Le temps affiché après chaque essai, la série d’essais visible | Tests de réaction en ligne et jeux d’entraînement cognitif | Réaction simple et à choix |
| Les touches, la voix et la mémoire spatiale enregistrées comme signaux, pas seulement comme scores | Études sur smartphone comme mPower (Sage Bionetworks) : tapping alterné sur deux cibles, « aaah » tenu, suite de cases à reproduire | Signatures du tapping, de la phonation et de la mémoire |
| La photo précédente en transparence pour reprendre le même cadrage | Applications de photos de progression | Peau |
| L’onde du pouls avec chaque battement | Applications de pouls par la caméra | Pouls |
| Le record personnel | Applications de sport | Tous les tests dont le sens est connu (plus haut ou plus bas = mieux) |
| Le chemin du tronc vu de dessus, le spectre du tremblement | Plateformes de posturographie et accélérométrie en laboratoire | Équilibre, tremblement |

## La norme KŌMØ

Tous les tests suivent la même norme, vérifiée automatiquement (`engine/contract.js`) par les tests unitaires et par l’application, qui refuse d’enregistrer un résultat non conforme :

- **Fiche** : identifiant, domaine, titre, durée, capteurs, raison d’être, niveau de preuve (A à E) et sa justification, étapes illustrées, méthodes (une seule recommandée), sécurité, limites et références (liens https).
- **Déroulé** : présentation, étapes, sécurité, méthode, mesure guidée avec les composants communs.
- **Résultat** : un chiffre principal et des chiffres secondaires, chacun avec son unité, sa précision et une explication en mots simples ; chaque chiffre secondaire dit s’il vaut mieux qu’il monte, qu’il baisse, ou s’il est neutre. La qualité est `{ valid, flags }` : un résultat non retenu dit toujours pourquoi.
- **Comparaison** : seulement entre mesures de même version majeure de protocole, même méthode et même type d’appareil.

## Ajouter un module

1. Créer `modules/<nom>.js` qui exporte une fonction d’analyse pure et un objet par défaut :
   `id`, `domain`, `title`, `short`, `protocolVersion`, `duration`, `sensors`, `evidence { grade, why }`,
   `measures`, `why`, `guide` (étapes `{ art, title, text }`), `methods`, `safety`, `limits`, `references` et `run(ctx, { method })`.
2. L’ajouter dans `MODULES` et dans le domaine correspondant de `modules/index.js`.
3. Écrire ses tests dans `tests/`, dont au moins un résultat valide et un résultat refusé dans le test de conformité à la norme.
4. Remplir sa fiche ci-dessous. Toute référence citée doit être vérifiée.

## Fiches des modules disponibles

| Critère | Assis-debout × 5 | Vitesse de marche 4 m | Tapping alterné | Temps de réaction |
| --- | --- | --- | --- | --- |
| Définition opérationnelle | Temps entre le signal et la fin du 5e lever, bras croisés | Temps pour 4 m, départ et arrêt arrêtés, allure habituelle | Touches alternées sur 2 cibles, 10 s par main | Délai entre le changement de couleur et le toucher |
| Capteur | Accéléromètre (ou chronomètre tenu par un proche) | Accéléromètre (ou proche) | Écran tactile | Écran tactile |
| Faisabilité au téléphone seul | Oui | Oui | Oui | Oui |
| Protocole | Chaise ~45 cm contre un mur, téléphone contre la poitrine | 4 m mesurés au mètre ruban, téléphone contre la poitrine | Téléphone à plat, index seul, poignet posé | 3 essais d’entraînement + 20 essais, attente 1,5 à 4 s |
| Durée | ~1 min | ~2 min | ~1 min | ~2 min |
| Variables brutes | Échantillons accéléromètre (t, x, y, z) | Échantillons accéléromètre | Horodatage et cible de chaque touche | Délai de chaque essai, anticipations |
| Algorithme | Séparation gravité / mouvement (passe-bas 800 ms), enveloppe lissée, 9 salves = 5 levers + 4 assis | Même enveloppe ; plus longue salve = marche ; pics verticaux = pas | Comptage, alternance, CV des intervalles | Médiane des essais entre 100 et 1 500 ms |
| Unité | s | m/s, pas/min | touches, % | ms |
| Comparateur de référence | Chronomètre manuel, plateforme de force | Chronométrage manuel ou cellules photoélectriques | Aucun en population générale | Tâche de Deary-Liewald |
| Validité scientifique | Test reconnu (Bohannon 2006) ; algorithme KŌMØ non validé | Indicateur reconnu (Studenski 2011) ; variante à départ arrêté non validée | Étudié dans la maladie de Parkinson (Lee 2016) | Test de laboratoire reconnu (Deary 2011) |
| Reproductibilité | Non mesurée par KŌMØ | Non mesurée | Non mesurée | Non mesurée |
| Facteurs confondants | Hauteur de chaise, chaussures, prise du téléphone | Distance mal mesurée, chaussures, sol | Taille d’écran, effort, entraînement | Latence écran et toucher, fatigue, caféine |
| Limites | Repères publiés obtenus au chronomètre | Plus lent qu’un départ lancé | Pas de repères publics | Comparer sur le même appareil |
| iOS / iPadOS | Safari, permission de mouvement demandée au toucher | Idem | Oui | Oui |
| Niveau de preuve | B | B | B | B |
| Références | [Bohannon 2006](https://sralab.org/rehabilitation-measures/five-times-sit-stand-test) | [Studenski 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3080184) | [Lee 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4965104) | [Deary 2011](https://pubmed.ncbi.nlm.nih.gov/21287123/) |

| Critère | Peau (photo guidée) | Acuité de près | Sensibilité aux contrastes | Fréquence cardiaque au repos |
| --- | --- | --- | --- | --- |
| Définition opérationnelle | Indices de couleur et de relief sur front et joues, photo de face standardisée | Plus petit E reconnu à 40 cm, œil par œil, score logMAR lettre par lettre | Triplet de E le plus pâle reconnu à 2 sur 3, deux yeux ouverts | Pouls dominant sur 30 s, au repos |
| Capteur | Caméra avant | Écran calibré | Écran | Caméra arrière + flash, ou caméra avant |
| Faisabilité au téléphone seul | Oui | Oui, avec une carte au format bancaire | Oui | Oui (flash selon le téléphone et le navigateur) |
| Protocole | Lumière du jour de face, sans maquillage ni lunettes ; déclenchement automatique quand cadrage, lumière, uniformité et immobilité sont bons | Calibrage carte ID-1, 40 cm, 3 essais d’entraînement, phase de dépistage puis lignes de 5 E (pas de 0,1 logMAR) | E de 2,8° à 40 cm, contraste divisé par √2 par triplet | Assis depuis 5 min ; 1 s de stabilisation puis 30 s ; reprise si le doigt ou le visage sort |
| Durée | ~1 min | ~4 min | ~2 min | ~1 min |
| Variables brutes | Statistiques par zone (L*, a*, b*), netteté, vignette locale | Chaque ligne et réponse, calibrage, densité de pixels | Chaque triplet, niveau de gris affiché | Moyennes RVB par image horodatée |
| Algorithme | sRGB → CIELAB (D65), masque de peau YCbCr, flous par image intégrale, ITA° | Score = ligne la plus haute + 0,1 − 0,02 × E reconnus | Règle de Pelli-Robson (arrêt à 2 erreurs sur 3) | Doigt : vert normalisé ; visage : POS ; spectre 0,7–3,5 Hz, rapport signal/bruit, stabilité sur 3 tiers |
| Unité | a*, ΔL*, %, ° | logMAR et /10 | log CS, % | bpm |
| Comparateur de référence | Colorimètre, imagerie standardisée | Planche ETDRS en cabinet | Planche de Pelli-Robson | ECG |
| Validité scientifique | Colorimétrie cutanée reconnue (Ly 2020), ITA (Chardon 1991) ; photo au téléphone non validée | Principes de Bailey-Lovie (1976) et E-ETDRS (Beck 2003) ; version KŌMØ non validée | Pelli-Robson (1988), répétabilité ±0,15 log (Elliott 1990) ; écran non validé | Doigt et visage comparés à l’ECG au repos (Yan 2017) ; version KŌMØ non validée |
| Reproductibilité | Deux prises de la même scène synthétique : même résultat ; non mesurée sur personnes | Non mesurée | Non mesurée | Non mesurée |
| Facteurs confondants | Lumière, téléphone, traitement d’image, maquillage | Distance, luminosité, correction portée | Luminosité, mode nuit, reflets, gamma de l’écran | Mouvement, froid, pression du doigt, lumière |
| Limites | Apparence seulement, pas de diagnostic | Plafond lié à la finesse de l’écran | Plafond vers 2,0 log CS (écran 8 bits) | Ne détecte pas les troubles du rythme |
| iOS / iPadOS | Safari, caméra avant | Oui | Oui | Flash si le navigateur le permet ; sinon lumière ambiante ou visage |
| Niveau de preuve | C | B | B | B |
| Références | [Chardon 1991](https://www.scilit.net/publications/610367238d23cd96cad6a45015f902d5), [Ly 2020](https://pubmed.ncbi.nlm.nih.gov/31864431/) | [Bailey 1976](https://pubmed.ncbi.nlm.nih.gov/998716/), [Beck 2003](https://doi.org/10.1016/S0002-9394(02)01825-1) | [Pelli 1988](https://precision-vision.com/wp-content/uploads/2021/10/b2f0f8ad-pelli-robson-instructions.pdf), [Elliott 1990](https://doi.org/10.1111/j.1475-1313.1990.tb01100.x) | [Yan 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5368348), [Wang 2017](https://doi.org/10.1109/TBME.2016.2609282) |

| Critère | Équilibre debout | Tremblement des mains | Réaction à choix | Mémoire spatiale |
| --- | --- | --- | --- | --- |
| Définition opérationnelle | Temps tenu sur un pied (jusqu’à 45 s) après 3 positions de 10 s ; oscillations du tronc | Amplitude efficace 2–15 Hz et fréquence dominante 3–12 Hz, bras tendu, 20 s par main | Médiane des réponses justes, 4 cases | Plus longue suite de carrés reproduite dans l’ordre |
| Capteur | Accéléromètre | Accéléromètre | Écran tactile | Écran tactile |
| Faisabilité au téléphone seul | Oui | Oui | Oui | Oui |
| Protocole | Test en 4 étapes du CDC (STEADI) : pieds joints, semi-tandem, tandem, un pied ; arrêt si une position n’est pas tenue 10 s ; bras croisés, téléphone contre le sternum | Assis, bras tendu à hauteur d’épaule, téléphone à plat dans la paume ; 3 s de stabilisation | 4 essais d’entraînement + 24 essais (6 par case), attente 1 à 3 s | 1 essai d’entraînement ; 2 suites par longueur dès 2 carrés ; arrêt quand les 2 sont manquées |
| Durée | ~3 min | ~2 min | ~3 min | ~4 min |
| Variables brutes | Échantillons accéléromètre, début et tenue de chaque position | Échantillons accéléromètre par main | Case, réponse et délai de chaque essai | Suite montrée et suite touchée |
| Algorithme | Perte d’équilibre = première secousse après le départ ; oscillation = RMS horizontal (gravité retirée) | Spectre de Hann sur 3 axes, énergie 2–15 Hz (Parseval), pic 3–12 Hz | Anticipations (< 150 ms ou avant la croix), erreurs et oublis exclus | Empan et score total (empan × suites justes, Kessels 2000) |
| Unité | s, / 4, cm/s² | cm/s², Hz | ms | carrés |
| Comparateur de référence | Chronomètre ; plateforme de force pour les oscillations | Accéléromètre de laboratoire | Tâche de Deary-Liewald | Blocs de Corsi en bois |
| Validité scientifique | Positions et règle du CDC ; valeurs sur un pied (Springer 2007) ; oscillations au capteur porté (Mancini 2012) ; détection KŌMØ non validée | Accéléromètre reconnu (Elble 2016), téléphone chez des patients (Kostikis 2015) ; version KŌMØ non validée | Test reconnu (Deary 2011) ; version tactile non validée | Test reconnu (Kessels 2000) ; disposition et version tactile propres à KŌMØ |
| Reproductibilité | Non mesurée | Non mesurée | Non mesurée | Non mesurée |
| Facteurs confondants | Prise du téléphone, chaussures, sol, pied choisi | Fatigue du bras, café, stress, heure | Latence de l’écran, fatigue | Fatigue, apprentissage du test |
| Limites | Un geste brusque peut imiter une perte d’équilibre | Ne distingue pas les types de tremblement | Comparer sur le même appareil | Normes publiées non transposables |
| iOS / iPadOS | Permission de mouvement demandée au toucher | Idem | Oui | Oui |
| Niveau de preuve | B | B | B | B |
| Références | [CDC STEADI](https://www.cdc.gov/steadi/media/pdfs/STEADI-Assessment-4Stage-508.pdf), [Springer 2007](https://geriatrictoolkit.missouri.edu/balance/Normative_Values_for_the_Unipedal_Stance_Test_Springer-JGPT.pdf), [Mancini 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3481400) | [Elble 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4872171), [Kostikis 2015](https://doi.org/10.1109/JBHI.2015.2471093) | [Deary 2011](https://pubmed.ncbi.nlm.nih.gov/21287123/) | [Kessels 2000](https://researchinformation.umcutrecht.nl/en/publications/the-corsi-block-tapping-task-standardization-and-normative-data/) |

| Critère | Durée de phonation | Tour de taille / taille |
| --- | --- | --- |
| Définition opérationnelle | Durée du son « a » tenu sur une inspiration, moyenne de 3 essais | Tour de taille (moyenne de 2 mesures) divisé par la taille |
| Capteur | Microphone | Mètre ruban et saisie manuelle |
| Faisabilité au téléphone seul | Oui | Oui, avec un mètre ruban |
| Protocole | Maslan 2011 : assis, inspiration maximale, volume de conversation, 3 essais, 1 min de repos | NICE NG246 : à mi-distance entre le bas des côtes et le haut des hanches, après une expiration normale ; 2 mesures, écart ≤ 2 cm (choix KŌMØ) |
| Durée | ~4 min | ~3 min |
| Variables brutes | Niveau (dB) et périodicité de chaque trame, bruit de la pièce | Taille, deux tours de taille |
| Algorithme | Voix = niveau ≥ bruit + 12 dB et autocorrélation ≥ 0,5 (70–400 Hz) ; cassures < 300 ms tolérées ; bip de départ ignoré | Rapport arrondi à 0,01 et zones NICE (0,4–0,49 ; 0,5–0,59 ; ≥ 0,6) |
| Unité | s | sans unité, cm |
| Comparateur de référence | Chronomètre (méthode publiée) | Mesure par un soignant |
| Validité scientifique | Valeurs publiées chez les 65–90 ans (Maslan 2011) ; détection par le micro non validée | Repères NICE (2025) ; mesure par soi-même |
| Reproductibilité | Non mesurée | Non mesurée |
| Facteurs confondants | Bruit de la pièce, effort, distance au micro | Placement et serrage du mètre, respiration |
| Limites | Fin d’un son très faible coupée un peu tôt | Repères valables si IMC < 35 |
| iOS / iPadOS | Micro autorisé dans Safari | Oui |
| Niveau de preuve | B | C |
| Références | [Maslan 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3128209) | [NICE NG246](https://www.nice.org.uk/guidance/NG246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity) |

Les seuils de qualité (lumière, netteté, rapport signal/bruit, stabilité, secousse de perte d’équilibre, détection de la voix) sont des paramètres de protocole KŌMØ, à régler sur des mesures réelles ; ce ne sont pas des valeurs publiées.

Aucun ICC, SEM ou MDC n’est affiché : ils seront calculés lors de l’étude de répétabilité KŌMØ.

## Prochaines étapes

1. Essais sur vrais iPhone et iPad : seuils de l’accéléromètre, de la caméra (peau, pouls) et confort du calibrage.
2. Études de comparaison : chronomètre (assis-debout, marche), oxymètre ou ECG (pouls), planches en cabinet (vision) ; répétabilité test-retest.
3. Modules suivants : récupération cardiaque après l’assis-debout, Timed Up and Go, équilibre yeux fermés, mémoire verbale, photos guidées de la bouche, audition (écouteurs connus), questionnaires validés après vérification de leur licence.
