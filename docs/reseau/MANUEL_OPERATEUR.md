# Manuel de l’opérateur · bilan standard du réseau

> Document généré par `scripts/network-franchise-docs.mjs` depuis le protocole KOMO_MOTION_V3 v3.0.0 (parcours « KŌMØ 20 »). Ne pas le modifier à la main : modifier le protocole puis régénérer.


## Le bilan en une page

- Parcours : **KŌMØ 20** · ≈ 20 min · 7 étapes en 3 stations.
- Force, puissance, équilibre et marche en 7 étapes avec la valise (DynaMo, ForceDecks, couloir de 4 m). Questionnaire rempli avant la visite.
- L’opérateur réalise les mesures et les saisit dans la consultation iPad PULSE. Il n’interprète pas les résultats : le référent KŌMØ revoit chaque bilan à distance, échange avec le patient en visio et décide.
- Aucune mesure ne se fait hors protocole. Une étape impossible est déclarée « non réalisée » avec son motif, jamais inventée ni estimée.

## Déroulé de la journée

1. **Avant le premier bilan** : contrôle de la valise dans PULSE Réseau (`/reseau/`, carte « Valise du jour »). Sans contrôle conforme, les bilans du jour ne peuvent pas être transmis.
2. **Accueil** : dans la consultation iPad (`/consultation/`), nouveau patient, parcours « KŌMØ 20 ».
3. **Consentement et questionnaire** : le patient les remplit sur son téléphone avec le QR code PULSE (consentement KOMO_CONSENT_V2, puis questionnaires), en salle d’attente, avant les tests. Ce temps ne compte pas dans la durée du bilan.
4. **Questions de sécurité** (ci-dessous), puis les stations dans l’ordre.
5. **Transmission** : dans PULSE Réseau, le bilan terminé apparaît « À transmettre ». Cocher l’attestation, transmettre.
6. **Visio, si le client l’a choisie** : gardez PULSE Réseau ouvert. Quand le référent appelle, « Rejoindre la visio » apparaît sur le bilan. iPad face au patient.
7. **Décision du référent** : validé (le rapport peut être remis), reprise demandée (refaire les étapes indiquées puis retransmettre) ou orientation vers un médecin (le rapport n’est pas remis).

### Attestation à la transmission

> Le patient a été informé que ses résultats sont revus à distance par le référent KŌMØ, qui peut échanger avec lui en visioconférence (sans enregistrement), et il l’a accepté.

### Décisions possibles du référent

- **Valider le bilan** : Le rapport peut être remis au patient.
- **Demander une reprise** : L’opérateur refait les étapes cochées puis retransmet le bilan.
- **Orienter vers un médecin** : Le bilan est arrêté ; le motif est transmis au centre.

## Questions de sécurité (avant le premier test)

Poser chaque question. Une réponse positive : ne pas réaliser les tests concernés, les déclarer « non réalisés · Sécurité », et le signaler au référent.

- Douleur thoracique, palpitations ou essoufflement inhabituel ces dernières semaines
- Malaise, perte de connaissance ou chute dans les 3 derniers mois
- Intervention chirurgicale, fracture ou prothèse récente (moins de 3 mois)
- Insuffisance cardiaque ou respiratoire mal équilibrée
- Tension artérielle non contrôlée
- Douleur aiguë actuelle : dos, hanche, genou, épaule ou main
- Ostéoporose sévère connue
- Vertiges ou trouble de l’équilibre connu

## Motifs de non-réalisation

- **Sécurité · contre-indication** (`safety`)
- **Douleur** (`pain`)
- **Refus du patient** (`refusal`)
- **Appareil indisponible** (`device_unavailable`)
- **Erreur technique** (`technical_error`)
- **Autre motif** (`other`)

« Douleur » et « Sécurité » sont signalés en priorité au référent ; « Erreur technique » et « Appareil indisponible » lui proposent une reprise.

## Station A · Force · DynaMo assis

**Installation.** Patient assis au bord de la table d’examen : préhension puis extension de genou, en alternant les côtés. App DynaMo ouverte, profil au code PULSE.

### Préhension · DynaMo

- **Matériel** : DynaMo Plus · poignée de préhension
- **Essais** : 1 essai à 50 % + 2 maximaux par côté, en alternant
- **App VALD** : DynaMo · Grip (préhension) · poignée · Assis, coude à 90° · 2 essais par côté

**Installation du patient.** Assis au bord de la table, dos droit, pieds à plat au sol. Bras le long du corps, épaule relâchée, coude fléchi à 90°, avant-bras et poignet en position neutre (pouce vers le haut). DynaMo Plus équipé de la poignée de préhension dans la main testée ; ta main soutient l’appareil sans le serrer.

**À dire.** « 3, 2, 1 — serrez, serrez, serrez… et relâchez. »

**Réalisation.** Un essai à 50 % pour apprendre le geste, puis 2 essais maximaux de 3 à 5 s par côté en alternant droite et gauche : chaque main se repose pendant l’essai de l’autre. Le coude reste à 90° contre le corps et le poignet ne plie pas. Saisir le meilleur essai de chaque côté. Arrêt immédiat si douleur de la main ou du poignet.

**Astuce VALD.** Si l’écran DynaMo affiche des kg, utilise la bascule N / kg : PULSE enregistre toujours en newtons.

**À saisir dans PULSE.**

- Gauche · meilleur essai · N (0 à 1300 N) — VALD : « Max Force · gauche »
- Droite · meilleur essai · N (0 à 1300 N) — VALD : « Max Force · droite »

### Extension de genou · DynaMo

- **Matériel** : DynaMo Plus · pad
- **Essais** : 1 essai à 50 % + 2 maximaux par côté, en alternant
- **App VALD** : DynaMo · Knee Extension (extension de genou) · Assis 90° · 2 essais par côté

**Installation du patient.** Assis au bord de la table, hanches et genoux à 90°, pieds sans contact avec le sol, bras croisés. Pad sur la face antérieure du tibia.

**À dire.** « 3, 2, 1 — poussez, poussez, poussez… et relâchez. »

**Réalisation.** Un essai à 50 % pour apprendre le geste, puis 2 essais de 3 à 5 s par côté en alternant droite et gauche : chaque jambe se repose pendant l’essai de l’autre. Saisir le meilleur. Arrêt immédiat si douleur. Même distance pad–malléole à chaque séance.

**À saisir dans PULSE.**

- Gauche · meilleur essai · N (0 à 2500 N) — VALD : « Force max · gauche »
- Droite · meilleur essai · N (0 à 2500 N) — VALD : « Force max · droite »

## Station B · Plateformes · ForceDecks

**Installation.** Chaise de 43 cm sans accoudoirs contre le mur, plateformes juste devant, un appui (mur ou dossier) à portée de main. Pesée et taille, Sit to Stand, puis appui sur un pied. App ForceDecks ouverte, profil au code PULSE.

### Masse et taille

- **Matériel** : Toise murale · pesée ForceDecks
- **Essais** : 1 mesure
- **App VALD** : ForceDecks · Pesée au début du Quiet Stand · Zéro sans personne sur les plateformes, puis pesée

**Installation du patient.** Masse d’abord : dans l’app ForceDecks, choisir le test Quiet Stand, mettre à zéro sans personne sur les plateformes, puis le patient monte un pied sur chaque et reste immobile : l’app le pèse. Taille ensuite : pieds nus ou en chaussettes, talons, fesses et épaules contre le mur, regard horizontal.

**À dire.** « Montez sur les deux plateformes, un pied sur chaque, et restez immobile. Maintenant, dos au mur, je mesure votre taille. »

**Réalisation.** Saisir la masse lue dans l’app ForceDecks, puis la taille, le chaussage et l’aide de marche : ces conditions sont reprises à chaque contrôle. La taille sert aussi au calcul de la puissance des jambes.

**À saisir dans PULSE.**

- Masse · kg (25 à 250 kg) — VALD : « Poids · pesée ForceDecks »
- Taille · cm (100 à 230 cm)
- Chaussage pendant le bilan : Pieds nus / Chaussettes / Chaussures
- Aide de marche : Aucune / Canne / Déambulateur / Autre

### Sit to Stand to Sit · ForceDecks

- **Matériel** : 2 ForceDecks Mini · chaise
- **Essais** : 3 répétitions
- **App VALD** : ForceDecks · Functional › Sit to Stand to Sit · Hauteur de chaise 0,43 m · 3 répétitions

**Installation du patient.** Après les tests debout, le patient descend des plateformes pour la mise à zéro. Chaise d’environ 43 cm, sans accoudoirs, contre le mur ; plateformes juste devant sans la toucher. Pesée debout sur les plateformes, puis assis, un pied sur chaque, bras croisés sur la poitrine.

**À dire.** « Bras croisés. Restez immobile. Penchez-vous en avant, levez-vous, restez debout une seconde, rasseyez-vous, puis restez immobile. On le fait trois fois. »

**Réalisation.** 2 à 3 s immobile avant et entre chaque répétition, 1 s debout immobile. Après la 3e, arrêter l’enregistrement et recopier les 2 premières valeurs de l’écran (moyenne des répétitions si l’app l’affiche).

**À saisir dans PULSE.**

- Temps pour se lever · s (0 à 20 s) — VALD : « Time to Stand »
- Asymétrie de force au lever · % (0 à 100 %) — VALD : « Mean Standing Force – Asymmetry »
- Côté le plus chargé (force la plus haute) : Gauche / Droite / Équilibré

### Appui pied gauche · ForceDecks

- **Matériel** : 1 ForceDecks Mini
- **Essais** : 1 à 2 essais, 30 s max, le meilleur retenu
- **App VALD** : ForceDecks · Balance › Single Leg Stand · Exercise Length 30 s · jambe gauche · aucune option cochée

**Installation du patient.** Après le Sit to Stand, le patient se lève et se place debout sur la plateforme gauche, pied gauche seul au centre, mains sur les hanches, regard devant. Appui stable à portée de main, praticien à côté.

**À dire.** « Levez le pied droit sans toucher l’autre jambe et tenez le plus longtemps possible, jusqu’à 30 secondes. Je reste à côté de vous. »

**Réalisation.** Lancer l’enregistrement ForceDecks (30 s). Dans PULSE, « Départ » quand le pied se lève, « Pied posé » s’il touche le sol ou l’autre jambe, ou si une main se pose ; à 30 s le chrono s’arrête seul. Moins de 30 s : un 2e essai, PULSE garde le meilleur. Ne recopier les valeurs de la plateforme que pour un essai tenu 30 s.

**Astuce VALD.** Les oscillations d’un essai interrompu ne sont pas comparables : laisse-les vides si le pied s’est posé.

**À saisir dans PULSE.**

- Durée tenue (meilleur essai) · s (0 à 30 s)

### Appui pied droit · ForceDecks

- **Matériel** : 1 ForceDecks Mini
- **Essais** : 1 à 2 essais, 30 s max, le meilleur retenu
- **App VALD** : ForceDecks · Balance › Single Leg Stand · Exercise Length 30 s · jambe droit · aucune option cochée

**Installation du patient.** Debout sur la plateforme droite, pied droit seul au centre, mains sur les hanches, regard devant. Appui stable à portée de main, praticien à côté.

**À dire.** « Levez le pied gauche sans toucher l’autre jambe et tenez le plus longtemps possible, jusqu’à 30 secondes. Je reste à côté de vous. »

**Réalisation.** Lancer l’enregistrement ForceDecks (30 s). Dans PULSE, « Départ » quand le pied se lève, « Pied posé » s’il touche le sol ou l’autre jambe, ou si une main se pose ; à 30 s le chrono s’arrête seul. Moins de 30 s : un 2e essai, PULSE garde le meilleur. Ne recopier les valeurs de la plateforme que pour un essai tenu 30 s.

**Astuce VALD.** Les oscillations d’un essai interrompu ne sont pas comparables : laisse-les vides si le pied s’est posé.

**À saisir dans PULSE.**

- Durée tenue (meilleur essai) · s (0 à 30 s)

## Station C · Marche & endurance

**Installation.** Couloir droit et dégagé : ligne de départ à 0 m, ligne d’arrivée à 4 m, un repère 2 m plus loin pour que le patient ne ralentisse pas avant l’arrivée. Chaussage et aide de marche identiques au début du bilan.

### Marche 4 m · départ arrêté

- **Matériel** : Chronomètre PULSE · couloir balisé
- **Essais** : 2 passages, le plus rapide retenu

**Installation du patient.** Couloir droit et dégagé : ligne de départ à 0 m, ligne d’arrivée à 4 m, un repère 2 m plus loin (6 m) pour que le patient ne ralentisse pas avant l’arrivée. Chaussage et aide de marche identiques au début du bilan.

**À dire.** « Pointes des pieds juste derrière la ligne. Au signal, marchez à votre allure habituelle, comme dans la rue, jusqu’au repère au bout. Prêt ? Partez. »

**Réalisation.** Démarre le chrono au premier mouvement du pied, pas au signal. Arrête-le dès qu’un pied a entièrement franchi la ligne des 4 m. Tiens-toi derrière le patient, un peu sur le côté. Deux passages : PULSE retient le plus rapide.

**À saisir dans PULSE.**

- Passage 1 · s (1 à 30 s)
- Passage 2 · s (1 à 30 s)

## Après la décision

- **Validé** : le rapport peut être remis au patient depuis la consultation (synthèse).
- **Reprise demandée** : refaire uniquement les étapes indiquées, dans le même dossier de la consultation, dans les 7 jours suivant le bilan, après le contrôle de la valise du jour ; puis retransmettre. PULSE refuse la retransmission tant qu’une étape demandée n’a pas été refaite.
- **Orienté vers un médecin** : le rapport n’est pas remis ; le centre organise la consultation médicale avec le patient.
