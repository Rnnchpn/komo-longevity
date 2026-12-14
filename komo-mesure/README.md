# KŌMØ Mesure

Application d’auto-mesure KŌMØ : des tests guidés, faits seul avec le téléphone, suivis dans le temps.
Application web autonome, ouverte depuis PULSE et servie sur `pulse.komolongevity.com/mesure/`.
Le build (`scripts/komo-mesure-20261214.mjs`) lance les tests puis copie l’application dans `site/pulse-v14/mesure/`.

Statut : **prototype**. Aucune mesure n’a encore été validée contre une méthode de référence.

## Structure

| Dossier | Rôle |
| --- | --- |
| `engine/` | Moteur commun : statistiques, traitement de l’accéléromètre, capteurs, historique local, niveaux de preuve |
| `modules/` | Un fichier par test, avec son protocole versionné et sa fonction d’analyse pure ; `index.js` décrit les 15 domaines |
| `tests/` | Tests unitaires (`node --test komo-mesure/tests/engine.test.mjs`) sur des signaux synthétiques |

Chaque enregistrement sépare les données brutes, le résultat calculé, la qualité, la méthode, l’appareil et la version du protocole.
Deux mesures ne sont comparées que si la version majeure du protocole, la méthode et le type d’appareil sont identiques.
Les données restent dans le `localStorage` de l’appareil : rien n’est envoyé à un serveur.

## Ajouter un module

1. Créer `modules/<nom>.js` qui exporte une fonction d’analyse pure et un objet par défaut :
   `id`, `domain`, `title`, `short`, `protocolVersion`, `duration`, `sensors`, `evidence { grade, why }`,
   `safety`, `setup`, `limits`, `references` et `run(ctx, { method })`.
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

Aucun ICC, SEM ou MDC n’est affiché : ils seront calculés lors de l’étude de répétabilité KŌMØ.

## Prochaines étapes

1. Essais sur vrais iPhone et iPad, et réglage des seuils de l’accéléromètre sur des enregistrements réels.
2. Étude de comparaison avec un chronomètre (assis-debout, marche) et calcul de la répétabilité test-retest.
3. Modules suivants : Timed Up and Go, équilibre, tremblement, temps de réaction à choix, tour de taille guidé.
4. Les mesures qui demandent le flash ou Apple Santé (fréquence cardiaque au doigt) attendront une application native.
