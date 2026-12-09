# Partie 12 — Feuille de route

> Dossier KŌMØ OralScan Box V1 · version du 08/12/2026. Départ fixé au lundi 14/12/2026 ; les dates se décalent avec lui.
> Chaque phase se termine par une **décision**, prise sur des faits écrits : devis, avis juridique, données du pilote. Pas d'achat de mousse définitive ni d'ouverture commerciale sans ces faits.

## Phase 1 — 30 jours (14/12/2026 → 15/01/2027) : prototype

| Semaine | Action | Livrable | Responsable |
|---|---|---|---|
| S1 | Lancer l'avis juridique sur la liste A1 (art dentaire, IVDR, biologie médicale, recherche, données de santé) | Questions envoyées à l'avocat ou au juriste santé | Fondateur |
| S1 | Identifier le dentiste partenaire à Paris ; partager le protocole et la matrice A1 | Accord de principe écrit | Fondateur |
| S1 | Envoyer les demandes de devis (annexe A3) : IOPI, Smile Line, ARKRAY, WiFoAZM et Berne, Takei / AS ONE, JMS | 6 courriels envoyés ; statut dans le workbook | Achats |
| S1 | Commander ce qui est classé ACHETER MAINTENANT : Peli 1560, balance étalonnée, iPad, lingettes ; Saliva-Check Buffer et OptraGate pour le dentiste | Commandes passées | Achats |
| S2 | Commander l'IOPI Pro **dès réception** de la déclaration de conformité UE et du devis | Commande ou blocage documenté | Achats |
| S2 | Choisir et commander les consommables « à choisir » (contenants, compresses, gants, étiquettes, micro, boîte à lumière) | Références figées dans le workbook | Achats |
| S2–S3 | Mesurer et peser chaque appareil reçu ; lire chaque notice (nettoyage, désinfectants compatibles) | Colonnes « dimensions », « poids », « notice », « nettoyage » du workbook | Produit |
| S3 | Mettre à jour `box-layout.mjs`, régénérer les plans, assembler le prototype en mousse d'origine ou provisoire | Prototype photographié | Produit |
| S3 | Rédiger le protocole `KOMO_ORALSCAN_V1@1.0.0-draft` dans `oralscan-protocol.mjs` (source unique) | Fichier versionné | Produit et Pulse |
| S4 | Développer le premier écran Pulse Dental : création d'un bilan, check-list, saisie des 12 étapes, motifs de non-réalisation, dans un centre en `test_only` | Écran déployé en test | Pulse |
| S4 | Répétition à blanc : 3 bilans complets sur l'équipe, chronométrés | Temps réels, liste d'irritants | Opérateur |

**Décision fin de phase 1.**
- Le pilote peut-il démarrer, et sous quelle forme ?
- Conditions : avis juridique reçu ; variante (A ou B) autorisée ; qualification du pilote, recherche ou non (A1) ; assurance en place.

## Phase 2 — jours 31 à 90 (15/01/2027 → 15/03/2027) : pilote

| Objectif du brief | Ce qu'on fait | Indicateur |
|---|---|---|
| Tester le fonctionnement des appareils | Journal d'incidents par appareil ; contrôle quotidien de la balance | Incidents pour 10 bilans |
| Pilote avec des participants volontaires | Proposition : 20 à 30 adultes volontaires, dans le cadre validé en phase 1 (cabinet partenaire, variante B, au début) | Nombre de bilans complets |
| Étudier la reproductibilité | Proposition : chaque participant refait le bilan 7 à 14 jours plus tard, à la même heure, avec le même opérateur, puis un autre opérateur pour une partie | Reproductibilité test-retest et inter-opérateur par mesure (coefficient de corrélation intraclasse, écart type de mesure) |
| Valider le comptage audio | Comptage manuel en aveugle de tous les enregistrements de diadococinésie | Concordance algorithme / comptage manuel (méthode de Bland-Altman) |
| Valider la lecture ChewScan | Double lecture des photos ; ViewGum en référence si la licence est obtenue | Concordance de la lecture KŌMØ avec la référence |
| Mesurer le temps réel par bilan | Horodatage Pulse par étape | Médiane et étendue par étape et au total ; respect de la fenêtre de 30 à 45 min |
| Optimiser l'ergonomie | Retours de l'opérateur et des participants ; vidéo de l'installation (avec accord) | Temps d'installation < 15 min |
| Évaluer les coûts de consommables | Consommation réelle comparée aux unités par bilan du workbook | Écart en % par consommable |
| Améliorer le rapport PDF | Test de compréhension du Dental Passport par les participants ; relecture par le dentiste | Questions mal comprises ; phrases interdites détectées |

**Décision fin de phase 2.**
- Quelles mesures garder en V1 commerciale ? Uniquement celles dont la reproductibilité est jugée suffisante, selon un critère fixé **avant** le pilote.
- Commander la mousse définitive : plans mis à jour et trois devis.
- Choisir entre la configuration A et la configuration B comme offre de lancement.

## Phase 3 — 6 à 18 mois (juin 2027 → juin 2028) : modules propriétaires et validation

| Chantier du brief | Contenu | Condition |
|---|---|---|
| Développer les modules propriétaires | Comptage audio et lecture ChewScan intégrés à Pulse, versionnés, testés sur les données du pilote | Toute finalité médicale revendiquée fait du logiciel un dispositif médical potentiel : qualification MDR à faire **avant** (A1) |
| Améliorer ChewScan | Étudier un module de granulométrie : matériau test, tamisage ou analyse d'image des fragments, comparaison avec une méthode de référence publiée | Protocole de recherche ; matériau sourcé en Europe |
| Automatiser les transferts | Connexion directe des appareils quand le fabricant documente une interface (IOPI, balance) ; sinon, saisie guidée et contrôle de plausibilité | Documentation des fabricants |
| Construire la base longitudinale | Bilans répétés, même protocole, même heure ; versions de protocole respectées | Consentements de recontact ; hébergement conforme |
| Collaborer avec des dentistes | Réseau de cabinets partenaires ; retour des événements dentaires réels (soins, pertes de dents) saisis par le dentiste en `partner_professional` | Convention écrite ; cadre déontologique |
| Étudier les associations avec les événements dentaires réels | Analyse prospective : mesures fonctionnelles et événements survenus | **Recherche impliquant la personne humaine** : protocole, avis éthique, déclaration, à qualifier en A1 |
| Définir les conditions d'une validation scientifique | Protocole préenregistré, critères de jugement, taille d'échantillon calculée, partenaire académique, publication des limites | Aucun indice ni score présenté comme validé avant cette étape |
| V2 matérielle | Appareils de la configuration C si leur statut UE est établi : marquage CE, ou investigation clinique déclarée | Réponses des fabricants (A3) |

## Jalons

| Date cible | Jalon |
|---|---|
| 18/12/2026 | Demandes de devis et questions juridiques envoyées |
| 15/01/2027 | Prototype assemblé ; protocole draft ; premier écran Pulse Dental ; décision de pilote |
| 15/03/2027 | Fin du pilote ; rapport de reproductibilité ; commande de la mousse définitive |
| Juin 2027 | Offre de lancement (A ou B) ; premiers partenaires (hôtel, centre, cabinet) |
| Juin 2028 | Base longitudinale ; décision sur un projet de validation scientifique |
