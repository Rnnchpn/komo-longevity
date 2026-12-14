# KŌMØ Mesure

Application d’auto-mesure KŌMØ : des tests guidés, faits seul avec le téléphone, suivis dans le temps.
Application web autonome, ouverte depuis PULSE et servie sur `pulse.komolongevity.com/mesure/`.
Le build (`scripts/komo-mesure-20261214.mjs`) lance les tests puis copie l’application dans `site/pulse-v14/mesure/`.

Statut : **prototype**. Aucune mesure n’a encore été validée contre une méthode de référence.

## Structure

| Dossier | Rôle |
| --- | --- |
| `engine/` | Moteur commun : statistiques, accéléromètre, caméra, analyse d’image (CIELAB), photopléthysmographie, optotypes et calibrage d’écran, historique local, photos (IndexedDB), illustrations, niveaux de preuve |
| `modules/` | Un fichier par test, avec son protocole versionné et sa fonction d’analyse pure ; `index.js` décrit les 15 domaines |
| `tests/` | Tests unitaires (`node --test komo-mesure/tests/engine.test.mjs`) sur des signaux synthétiques |

Chaque enregistrement sépare les données brutes, le résultat calculé, la qualité, la méthode, l’appareil et la version du protocole.
Deux mesures ne sont comparées que si la version majeure du protocole, la méthode et le type d’appareil sont identiques.
Les données restent sur l’appareil (`localStorage`, et IndexedDB pour les vignettes de peau) : rien n’est envoyé à un serveur, aucune API ni bibliothèque externe n’est appelée.

## Interface

- Écrans enchaînés par l’API View Transitions (repli CSS), animations coupées si « réduire les animations » est activé.
- Chaque test : présentation, étapes illustrées et animées (`guide`), sécurité, choix de la méthode, écran de mesure sombre et immersif, résultat avec comparaison à la mesure précédente comparable.
- Chaque résultat affiche son niveau de preuve, une explication en mots simples, les limites et les références.

## Ajouter un module

1. Créer `modules/<nom>.js` qui exporte une fonction d’analyse pure et un objet par défaut :
   `id`, `domain`, `title`, `short`, `protocolVersion`, `duration`, `sensors`, `evidence { grade, why }`,
   `measures`, `why`, `guide` (étapes `{ art, title, text }`), `methods`, `safety`, `limits`, `references` et `run(ctx, { method })`.
2. L’ajouter dans `MODULES` et dans le domaine correspondant de `modules/index.js`.
3. Écrire ses tests dans `tests/`.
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

Les seuils de qualité (lumière, netteté, rapport signal/bruit, stabilité) sont des paramètres de protocole KŌMØ, à régler sur des mesures réelles ; ce ne sont pas des valeurs publiées.

Aucun ICC, SEM ou MDC n’est affiché : ils seront calculés lors de l’étude de répétabilité KŌMØ.

## Prochaines étapes

1. Essais sur vrais iPhone et iPad : seuils de l’accéléromètre, de la caméra (peau, pouls) et confort du calibrage.
2. Études de comparaison : chronomètre (assis-debout, marche), oxymètre ou ECG (pouls), planches en cabinet (vision) ; répétabilité test-retest.
3. Modules suivants : récupération cardiaque après l’assis-debout, équilibre, tremblement, temps de réaction à choix, audition, tour de taille guidé, questionnaires.
