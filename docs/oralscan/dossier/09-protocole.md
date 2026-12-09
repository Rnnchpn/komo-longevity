# Partie 9 — Protocole opératoire KŌMØ OralScan V1

> Identifiant proposé : `KOMO_ORALSCAN_V1`, version `1.0.0-draft`. **Protocole de travail, non validé** : il sera figé à la fin du pré-pilote (partie 12) puis versionné, comme le protocole Motion.
> Règle des seuils : un repère n'est affiché que s'il est **publié, référencé et adapté à la population et à la méthode utilisées**. Quand la méthode KŌMØ diffère de celle de la publication (autre appareil, autre population), **aucun seuil n'est appliqué** au participant : la valeur brute est affichée, et la référence n'est citée que dans la section « Méthodes » du rapport.
> Aucune étape ne produit de diagnostic. Le dentiste partenaire est le seul à interpréter cliniquement.

## Deux variantes

| | Variante A — opérateur formé seul | Variante B — avec le dentiste partenaire |
|---|---|---|
| Lieu | Domicile, hôtel, centre de longévité, studio KŌMØ | Cabinet du dentiste partenaire, ou présence du dentiste |
| Étapes réalisées | 1, 2, 3, 5 (déclaratif), 6, 7, 8, 11, 12 | Toutes, sauf 9 (V2) |
| Analyse salivaire (S01) | Non réalisée | Saliva-Check Buffer, réalisé par le dentiste selon la notice |
| Photographie (S08) | Non réalisée | Réalisée par le dentiste ou sous sa responsabilité |
| Durée cible | 35–45 min | 50–60 min (estimation, à mesurer) |

Le partage des actes entre l'opérateur et le dentiste reste **à valider juridiquement** (annexe A1). Tant que cette validation n'est pas obtenue, le pilote se déroule en variante B, en présence du dentiste.

## Conditions préalables (envoyées au participant 48 h avant)

Ces conditions influencent les mesures. Elles sont **déclarées et enregistrées** à l'étape 2 et figurent dans le rapport. Les durées marquées « proposition KŌMØ » sont à aligner sur la publication de référence de chaque méthode pendant le pré-pilote.

| Facteur | Consigne | Origine |
|---|---|---|
| Repas, boissons autres que l'eau, chewing-gum | Rien pendant 1 h avant le bilan | Proposition KŌMØ ; à aligner sur la méthode de Navazesh [S12] |
| Eau | Autorisée jusqu'à 1 h avant ; heure du dernier verre et quantité bue dans la journée déclarées | Proposition KŌMØ |
| Tabac, vapotage | Pas de consommation pendant 1 h avant ; heure de la dernière consommation déclarée | Proposition KŌMØ |
| Brossage, bain de bouche, fil dentaire | Pas pendant 1 h avant ; heure déclarée | Proposition KŌMØ |
| Médicaments | Liste déclarée (nom et heure de la dernière prise) ; la liste des médicaments à signaler est établie avec le dentiste partenaire | Déclaratif |
| Heure du bilan | Enregistrée ; les bilans de suivi se font à la même heure, à ± 1 h | Proposition KŌMØ (rythme circadien de la salive) |
| État du jour | Rhume, fièvre, douleur buccale, aphte, soin dentaire récent (date) | Déclaratif |
| Prothèse amovible | Portée comme d'habitude ; à déclarer | Déclaratif |
| Ambiance | Température et humidité de la pièce relevées au thermo-hygromètre | Mesure d'environnement |

**Arrêts et exclusions (non médicaux).** Un test n'est pas réalisé, avec un motif enregistré, si le participant signale : une douleur buccale ou de la mâchoire, une difficulté à avaler (pas de gomme), un appareil orthodontique fixe (pas de gomme), une allergie au latex tant que le matériau des ballonnets n'est pas confirmé, ou un refus. Les motifs reprennent ceux de Pulse : `safety`, `pain`, `refusal`, `device_unavailable`, `technical_error`, `other`. V1 : participants majeurs uniquement.

## Ordre et durée

| # | Étape | Variante | Durée A (estimation) | Durée B (estimation) |
|---|---|---|---|---|
| 1 | Accueil, consentement, questionnaire | A, B | 8 min (3 min si le questionnaire est rempli avant) | 8 min |
| 2 | Conditions préalables et préparation | A, B | 3 min | 3 min |
| 3 | Débit salivaire de repos puis stimulé | A, B | 10 min | 12 min |
| 4 | Analyse salivaire | B | — | 8 min |
| 5 | Humidité buccale | A, B | 1 min (déclaratif) | 1 min |
| 6 | Pression linguale | A, B | 4 min | 4 min |
| 7 | Motricité oro-linguale | A, B | 4 min | 4 min |
| 8 | Test masticatoire ChewScan | A, B | 6 min | 6 min |
| 9 | Force de morsure | — | V2 | V2 |
| 10 | Photographie | B | — | 6 min |
| 11 | Vérification des données | A, B | 2 min | 2 min |
| 12 | Rapport, restitution, remise en état | A, B | 5 min | 5 min |
| | **Total** | | **≈ 43 min** (≈ 38 min avec questionnaire préalable) | **≈ 59 min** |

**Faisabilité.** La variante A tient dans 30–45 minutes si le questionnaire est rempli en ligne avant la visite. La variante B dépasse 45 minutes : soit on accepte une durée d'une heure en cabinet, soit le dentiste ne réalise que S01 et S08 pendant que l'opérateur prépare le reste. Ces durées sont des **estimations** à remplacer par les temps chronométrés du pilote (Pulse horodate chaque étape).

**Pourquoi la salive passe en premier.** Le recueil de repos doit précéder toute stimulation : parler, mâcher et souffler dans un ballonnet modifient le débit. L'ordre « salive, puis langue, puis motricité, puis mastication » va donc de la mesure la plus sensible à la plus stimulante.

---

## Étape 1 — Accueil, consentement et questionnaire

| Champ | Contenu |
|---|---|
| Objectif | Identifier le participant (pseudonyme), recueillir les consentements, documenter les données déclaratives. |
| Appareil | iPad (S09), Pulse Dental. |
| Installation | Tablette chargée, connectée, bilan créé ; numéro pseudonyme attribué selon la règle Pulse (code, année de naissance). |
| Consignes | « Ce bilan mesure des fonctions de la bouche. Ce n'est pas un examen dentaire et il ne remplace pas une visite chez votre dentiste. » Lecture et signature des consentements : bilan, données de santé, photographies (variante B, consentement séparé), recontact. |
| Répétitions | 1. |
| Durée | 8 min (3 min si le questionnaire a été rempli avant). |
| Unité | Sans objet (réponses codées). |
| Variabilité | Compréhension des questions, mémoire du participant ; les réponses déclaratives ne sont jamais présentées comme des mesures. |
| Qualité | Consentements signés avant toute mesure ; questionnaire complet ou motif d'absence par question. |
| Nettoyage | Tablette essuyée devant le participant (produit compatible). |
| Données | Sections A à D du questionnaire, toutes marquées `declared` ; consentements versionnés et horodatés. |

**Questionnaire (S09).** Le contenu reprend le brief :
- **A. Informations générales** : âge, alimentation, boissons sucrées, tabac, alcool, hydratation.
- **B. Historique dentaire déclaré** : nombre estimé de dents naturelles, dents manquantes, prothèses, implants, traitements passés, fréquence des visites.
- **C. Fonction orale** : mastication, déglutition, sécheresse buccale, difficultés alimentaires, fatigue masticatoire.
- **D. Habitudes** : brossage, fil dentaire, visites préventives, soins.

Quand un questionnaire validé existe, on le préfère à une question maison. Le choix des instruments (par exemple pour la sécheresse buccale ou la qualité de vie orale), leurs versions françaises et leurs licences restent **à sourcer**.

## Étape 2 — Conditions préalables et préparation

| Champ | Contenu |
|---|---|
| Objectif | Vérifier que les conditions préalables sont respectées et préparer le poste. |
| Appareil | Check-list Pulse Dental ; thermo-hygromètre. |
| Installation | Table d'au moins 80 × 60 cm, chaise sans roulettes, champ de protection, valise ouverte à portée de main, bac de retour ouvert, gants. |
| Consignes | « Depuis une heure, avez-vous mangé, bu autre chose que de l'eau, fumé, mâché un chewing-gum ou utilisé un bain de bouche ? » |
| Répétitions | 1. |
| Durée | 3 min. |
| Unité | Heures et minutes ; °C et % d'humidité relative. |
| Variabilité | Délai depuis le dernier repas, la dernière boisson ou cigarette ; heure ; ambiance. |
| Qualité | Une condition non respectée **n'empêche pas** le bilan : elle est enregistrée et signalée dans le rapport. Le bilan peut aussi être reporté. |
| Nettoyage | — |
| Données | Heures déclarées, médicaments, état du jour, température, humidité, heure de début, numéro de série des appareils et lots des consommables. |

## Étape 3 — Débit salivaire de repos, puis stimulé (S02)

| Champ | Contenu |
|---|---|
| Objectif | Mesurer le débit de salive totale au repos puis sous stimulation mécanique, par pesée. |
| Appareil | Balance KERN EMB 200-2 (0,01 g), chronomètre, tube ou gobelet de recueil (C02), compresse et pot à couvercle (C03, C04). |
| Installation | Balance sur une surface plane, hors courant d'air, mise à niveau ; contrôle au poids étalon chaque jour ; tare de chaque contenant fermé, notée **avant** le recueil. |
| Consignes, repos | Méthode par crachat de **Navazesh** : assis, tête légèrement penchée, avaler une fois au début, puis laisser la salive s'accumuler sans avaler et la cracher dans le tube toutes les 60 s (ou selon la publication de référence) pendant **5 minutes** [S12]. Ne pas parler. |
| Consignes, stimulé | Variante A : **test de Saxon**. Mâcher la compresse pliée pendant **2 minutes** à un rythme régulier, puis la déposer dans le pot taré [S13]. Variante B : la stimulation suit le protocole du kit GC (cire), le recueil se fait dans le gobelet du kit, qui est pesé. |
| Répétitions | 1 recueil de repos, 1 recueil stimulé. |
| Durée | 5 min de repos + 2 min de stimulé (A) ou 5 min (B), + 3 min de manipulation. |
| Unité | g, converti en g/min ; affiché en mL/min avec la convention 1 g ≈ 1 mL des méthodes gravimétriques, à confirmer dans la publication de référence. Pour le Saxon : g par 2 min. |
| Repères publiés | Repos : **≤ 0,1 mL/min** (critère objectif ACR/EULAR 2016, contexte du syndrome de Sjögren) [S12] ; une étude propose 0,2 mL/min selon l'âge et le sexe [S12]. Stimulé : **< 0,7 mL/min sur 5 min** dans une étude de Valencia utilisant la méthode de Navazesh [S12]. Saxon : **< 2,00 g en 2 min** chez des sujets se plaignant de bouche sèche, contre une moyenne de 2,34 g chez des adultes sains (étude de 2008) [S13]. Le seuil de 2,75 g souvent cité **n'est pas confirmé**, il n'est pas utilisé. Le repère du stimulé à 0,7 mL/min ne s'applique pas au Saxon (autre méthode). |
| Variabilité | Heure, délai depuis le dernier repas, hydratation, tabac, médicaments, stress, posture, déglutition pendant le recueil, salive perdue sur les lèvres, évaporation si la pesée est tardive. |
| Qualité | Tare et pesée sur la même balance ; contenant fermé immédiatement ; pesée dans les 5 minutes ; déglutition ou incident noté ; valeur hors de la plage de la balance refusée. |
| Nettoyage | Contenants et compresse jetés dans la filière retenue (A1). Plateau de la balance essuyé. Changement de gants. |
| Données | Tares, masses brutes, durées réelles (chronomètre), débits calculés, méthode (`navazesh_spit_5min`, `saxon_2min`, `gc_wax_5min`), incidents ; provenance `objective`. |

**Règle de restitution.** Si une valeur est sous un repère publié pour **la même méthode**, le rapport l'indique en citant la source, puis recommande d'en parler à un dentiste ou à un médecin. Il ne parle ni de « sécheresse », ni de « syndrome », ni de « risque ». Ce libellé est à valider avec le dentiste partenaire et dans le cadre défini en A1.

## Étape 4 — Analyse salivaire (S01, variante B)

| Champ | Contenu |
|---|---|
| Objectif | Documenter la qualité de la salive (hydratation, viscosité, pH, quantité, pouvoir tampon) selon le kit GC. |
| Appareil | GC Saliva-Check Buffer (C01). |
| Installation | Selon la notice GC : kit à température ambiante (15–30 °C), composants ouverts au moment de l'usage [S10]. |
| Consignes | Celles de la notice, données par le dentiste. |
| Répétitions | 1. |
| Durée | ≈ 8 min (estimation, à mesurer). |
| Unité | Lectures visuelles codées selon la notice (couleurs, catégories). |
| Variabilité | Lecture visuelle et éclairage ; délai de lecture ; conditions préalables. |
| Qualité | Lecture faite par le dentiste dans le délai prévu par la notice ; photo de la bandelette sous éclairage standard (aide au double contrôle). |
| Nettoyage | Composants à usage unique jetés [S10]. |
| Données | Lectures, numéro de lot, nom du professionnel ; provenance `partner_professional`. |

L'enchaînement avec l'étape 3 (quelle salive pour quel test, sans double stimulation) est **à valider avec le dentiste** pendant le pré-pilote. Le test est vendu pour un **usage par un professionnel dentaire** [S10] : l'opérateur ne le réalise pas.

## Étape 5 — Humidité buccale (S05)

| Champ | Contenu |
|---|---|
| Objectif | V1 : documenter la sensation de sécheresse buccale déclarée. La mesure instrumentale est reportée en V2, faute d'humidimètre marqué CE identifié [S25]. |
| Appareil | Questionnaire (section C). |
| Installation | — |
| Consignes | Question validée à sourcer (voir étape 1). |
| Répétitions | 1. |
| Durée | 1 min. |
| Unité | Échelle du questionnaire retenu. |
| Variabilité | Subjectivité ; heure ; hydratation. |
| Qualité | Réponse complète. |
| Nettoyage | — |
| Données | Réponse ; provenance `declared`. Le tableau de bord affiche « Oral Moisture — mesure instrumentale prévue en V2 ». |

Pour mémoire, en V2 avec Mucus : repère < 27 (source secondaire citant Minakuchi 2018) ; Fukushima 2017 : ≥ 29,6 normal, 28,0–29,5 limite, ≤ 27,9 sécheresse [S19][S22]. Ces repères valent pour l'appareil Mucus de Life ; le Murata OC-100 donne des valeurs différentes [S22].

## Étape 6 — Pression linguale (S03)

| Champ | Contenu |
|---|---|
| Objectif | Mesurer la pression maximale que la langue exerce contre le palais. |
| Appareil | IOPI Pro (sous réserve de la conformité UE et du devis) et ballonnet lingual (C05). |
| Installation | Selon la notice IOPI : ballonnet neuf ou propre au participant, raccordement, mise à zéro, contrôle de l'absence de fuite. |
| Consignes | « Placez le ballonnet sur votre langue, juste derrière les dents du haut. Fermez les lèvres. Écrasez le ballonnet contre le palais aussi fort que possible avec la langue, pendant environ 2 à 3 secondes. Ne mordez pas. » Position du ballonnet et durée de l'effort à aligner sur la notice. |
| Répétitions | Proposition KŌMØ : 1 essai de familiarisation non enregistré, puis 3 essais séparés par 30 s de repos. Les 3 valeurs sont enregistrées ; la valeur maximale est affichée. Règle à aligner sur la notice IOPI et sur la publication de référence. |
| Durée | 4 min. |
| Unité | kPa. |
| Repères publiés | < 30 kPa pour l'hypofonction orale chez la personne âgée, **mesuré avec le JMS TPM** (Minakuchi 2018) [S19]. **Non applicable à l'IOPI** (autre appareil) : aucun seuil n'est affiché en V1. Des valeurs de référence IOPI par âge et par sexe sont à rechercher. |
| Variabilité | Position du ballonnet, morsure du ballonnet, motivation, fatigue, prothèse, compréhension de la consigne, effet d'apprentissage. |
| Qualité | Écart entre les deux meilleurs essais inférieur à une limite à fixer après le pilote ; essai refait si morsure ou fuite constatée. |
| Nettoyage | Ballonnet jeté ou attribué au participant selon la règle confirmée par IOPI ; appareil et tube essuyés avec un produit compatible avec la notice. Changement de gants. |
| Données | 3 valeurs, valeur retenue, numéro de série, lot du ballonnet, incidents ; provenance `objective`. |

## Étape 7 — Motricité oro-linguale, diadococinésie (S04)

| Champ | Contenu |
|---|---|
| Objectif | Compter le nombre de syllabes /pa/, /ta/ et /ka/ prononcées par seconde. |
| Appareil | V1 : micro-cravate et tablette, enregistrement dans Pulse Dental, comptage par algorithme KŌMØ **non validé**, doublé d'un comptage manuel pendant le pilote. Option : Kenkokun Handy II TKK3352 si le devis et le statut sont obtenus. |
| Installation | Pièce calme, bruit de fond enregistré pendant 5 s ; micro à distance fixe de la bouche (distance à fixer) ; bonnette neuve. |
| Consignes | « Répétez "pa" le plus vite et le plus distinctement possible jusqu'au signal. » Même consigne pour "ta" puis "ka". Démonstration par l'opérateur. |
| Répétitions | 1 essai de familiarisation, puis 1 série de 5 s par syllabe (principe du Kenkokun Handy [S21]). |
| Durée | 4 min. |
| Unité | Syllabes par seconde (pour chaque syllabe). |
| Repères publiés | < 6/s pour l'une des syllabes (Minakuchi 2018, personnes âgées, appareils et méthodes de l'étude) [S19][S20]. **Non appliqué en V1**, car l'algorithme KŌMØ n'est pas validé. |
| Variabilité | Langue maternelle, troubles de la parole, prothèse, fatigue, bruit ambiant, distance du micro, compréhension de la consigne. |
| Qualité | Rapport signal sur bruit suffisant (seuil à fixer) ; enregistrement réécoutable ; écart entre l'algorithme et le comptage manuel suivi sur tout le pilote. |
| Nettoyage | Bonnette jetée ; micro et câble essuyés. |
| Données | Fichiers audio (avec consentement), décomptes de l'algorithme et décomptes manuels, durées, version de l'algorithme ; provenance `objective`, marquée « méthode expérimentale ». |

## Étape 8 — Test masticatoire KŌMØ ChewScan (S06)

| Champ | Contenu |
|---|---|
| Objectif | Mesurer l'aptitude au mélange (homogénéité de couleur d'une gomme bicolore après un nombre fixé de cycles) et sa variabilité entre deux essais. |
| Appareil | Hue-Check Gum (C07), sachet (C08), film (C09), boîte à lumière, fond neutre, mire de couleur, tablette ou smartphone fixé ; analyse ViewGum (si licence obtenue) ou analyse d'image KŌMØ (non validée). |
| Installation | Boîte à lumière allumée depuis au moins 2 min ; appareil photo fixé à distance constante ; mire de couleur dans le champ ; balance des blancs bloquée. |
| Consignes | « Mâchez cette gomme normalement, des deux côtés si c'est votre habitude. Arrêtez-vous à mon signal. » L'opérateur compte les cycles. |
| Répétitions | 2 gommes ; nombre de cycles fixé d'après la publication de référence (les études citées testent de 1 à 30 cycles [S26][S28]). |
| Durée | 6 min. |
| Unité | SD-Hue de 0 à 1 (plus la valeur est basse, meilleur est le mélange) [S27] ; écart entre les deux essais. |
| Repères publiés | Aucun seuil retenu. La gomme bicolore et le GS-II sont interchangeables, mais **aucune formule de conversion n'est établie** [S28] : on n'emprunte pas le seuil du GS-II. |
| Variabilité | Nombre de cycles, côté de mastication, prothèse, salive, temps entre la mastication et la photo, éclairage, mise à plat du bol. |
| Qualité | Mire visible et non saturée ; bol photographié sur les deux faces selon la méthode ; nombre de cycles noté ; photo refaite si elle est floue. |
| Nettoyage | Bol et sachet jetés après la photo (ou conservés, avec consentement, pour une double lecture pendant le pilote). Plateau essuyé. |
| Données | Photos, SD-Hue par gomme, moyenne, écart, nombre de cycles, version du logiciel ; provenance `objective`, marquée « méthode expérimentale » si l'analyse est faite par KŌMØ. |

La gomme bicolore mesure le **mélange**, pas la fragmentation ni la granulométrie demandées par le brief : ces deux mesures font partie de la V2 de recherche (partie 12). Ce test ne mesure pas non plus la force occlusale.

## Étape 9 — Force de morsure (S07) : V2

Non réalisée en V1 (partie 3). Le tableau de bord affiche « Bite Force — prévu en V2 ».

## Étape 10 — Photographie intra-orale (S08, variante B)

| Champ | Contenu |
|---|---|
| Objectif | Documenter l'aspect visible pour un suivi dans le temps **avec le dentiste**. Aucune analyse automatique. |
| Appareil | Smartphone dédié ou tablette, Smile Lite MDP2, écarteur OptraGate (C10), miroirs fournis et stérilisés par le cabinet. |
| Installation | Éclairage aux réglages fixés et notés ; distance et cadrage repérés ; capture directe dans Pulse Dental (jamais dans la photothèque du téléphone). |
| Consignes | Données par le dentiste. Proposition de série, à valider avec lui : sourire de face, arcades en occlusion de face, profils droit et gauche, vues occlusales haute et basse au miroir. |
| Répétitions | 1 par vue ; une vue refaite si elle est floue. |
| Durée | 6 min. |
| Unité | Images (format, résolution et réglages notés). |
| Variabilité | Éclairage, angle, distance, salive, buée sur le miroir, écarteur. |
| Qualité | Netteté, cadrage conforme au gabarit, absence de reflet majeur ; vérification par le dentiste. |
| Nettoyage | Écarteur jeté ; miroirs dans le sac de retour vers la stérilisation du cabinet ; éclairage essuyé. |
| Données | Images, réglages, vues, nom du professionnel ; consentement photo spécifique ; provenance `visual` (observation sans interprétation). L'interprétation éventuelle est saisie par le dentiste en `partner_professional`. |

## Étape 11 — Vérification des données

| Champ | Contenu |
|---|---|
| Objectif | S'assurer que le bilan est complet, cohérent et traçable avant de générer le rapport. |
| Appareil | Écran « Contrôle qualité » de Pulse Dental. |
| Installation | — |
| Consignes | Le participant attend, assis ; on ne lui annonce aucun résultat à ce stade. |
| Répétitions | 1. |
| Durée | 2 min. |
| Unité | Statut de contrôle qualité par étape : `pass`, `review` ou `fail` (statuts déjà utilisés dans Pulse). |
| Variabilité | — |
| Qualité | Chaque étape est soit réalisée, soit marquée non réalisée avec un motif. Valeurs dans la plage de l'appareil. Répétitions complètes. Lots et numéros de série saisis. Écarts aux conditions préalables signalés. |
| Nettoyage | — |
| Données | Statut de contrôle par étape, identifiant de l'opérateur, horodatage de validation. |

## Étape 12 — Rapport, restitution et remise en état

| Champ | Contenu |
|---|---|
| Objectif | Remettre le Dental Passport et préparer le bilan suivant. |
| Appareil | Pulse Dental (PDF), valise. |
| Installation | — |
| Consignes | Restitution en langage non diagnostique (partie 10) ; remise de l'orientation vers un dentiste lorsque les règles validées le prévoient. |
| Répétitions | 1. |
| Durée | 5 min. |
| Unité | — |
| Variabilité | — |
| Qualité | Rapport relu par l'opérateur ; en variante B, validé par le dentiste pour les sections qui le concernent. |
| Nettoyage | Surfaces et appareils essuyés avec des produits compatibles ; matériel utilisé dans le bac de retour fermé ; déchets dans la filière retenue ; appareils propres remis dans leur logement ; inventaire rapide de la valise (check-list A2). |
| Données | Version du rapport, horodatage de remise, canal de remise, heure de fin. |
