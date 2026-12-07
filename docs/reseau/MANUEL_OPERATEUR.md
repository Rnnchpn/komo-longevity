# Manuel de l’opérateur · bilan standard du réseau

> Document généré par `scripts/network-franchise-docs.mjs` depuis le protocole KOMO_MOTION_V3 v3.0.0 (parcours « Longévité locomotrice »). Ne pas le modifier à la main : modifier le protocole puis régénérer.


## Le bilan en une page

- Parcours : **Longévité locomotrice** · ≈ 75–90 min · 13 étapes en 4 stations.
- ForceDecks, DynaMo, marche chronométrée sur 4 m et photographie posturale standardisée. Sans HumanTrak.
- L’opérateur réalise les mesures et les saisit dans la consultation iPad PULSE. Il n’interprète pas les résultats : le référent KŌMØ revoit chaque bilan à distance, échange avec le patient en visio et décide.
- Aucune mesure ne se fait hors protocole. Une étape impossible est déclarée « non réalisée » avec son motif, jamais inventée ni estimée.

## Déroulé de la journée

1. **Avant le premier bilan** : contrôle de la valise dans PULSE Réseau (`/reseau/`, carte « Valise du jour »). Sans contrôle conforme, les bilans du jour ne peuvent pas être transmis.
2. **Accueil** : dans la consultation iPad (`/consultation/`), nouveau patient, parcours « Longévité locomotrice ».
3. **Consentement et questionnaire** : l’iPad est remis au patient (consentement KOMO_CONSENT_V2, puis questionnaires).
4. **Questions de sécurité** (ci-dessous), puis les stations dans l’ordre.
5. **Transmission** : dans PULSE Réseau, le bilan terminé apparaît « À transmettre ». Cocher l’attestation, transmettre.
6. **Visio** : gardez PULSE Réseau ouvert. Quand le référent appelle, « Rejoindre la visio » apparaît sur le bilan. iPad face au patient.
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

**Installation.** Patient assis au bord de la table d’examen, du début à la fin de la station : préhension, extension puis flexion de genou, abduction puis flexion de hanche. App DynaMo ouverte, profil au code PULSE.

### Préhension · DynaMo

- **Matériel** : DynaMo Plus · poignée de préhension
- **Essais** : 1 essai à 50 % + 3 maximaux par côté, en alternant
- **App VALD** : DynaMo · Grip (préhension) · poignée · Assis, coude à 90° · 3 essais par côté

**Installation du patient.** Assis au bord de la table, dos droit, pieds à plat au sol. Bras le long du corps, épaule relâchée, coude fléchi à 90°, avant-bras et poignet en position neutre (pouce vers le haut). DynaMo Plus équipé de la poignée de préhension dans la main testée ; ta main soutient l’appareil sans le serrer.

**À dire.** « 3, 2, 1 — serrez, serrez, serrez… et relâchez. »

**Réalisation.** Un essai à 50 % pour apprendre le geste, puis 3 essais maximaux de 3 à 5 s par côté en alternant droite et gauche, 30 s de repos. Le coude reste à 90° contre le corps et le poignet ne plie pas. Saisir le meilleur essai de chaque côté. Arrêt immédiat si douleur de la main ou du poignet.

**Astuce VALD.** Si l’écran DynaMo affiche des kg, utilise la bascule N / kg : PULSE enregistre toujours en newtons.

**À saisir dans PULSE.**

- Gauche · meilleur essai · N (0 à 1300 N) — VALD : « Max Force · gauche »
- Droite · meilleur essai · N (0 à 1300 N) — VALD : « Max Force · droite »

### Extension de genou · DynaMo

- **Matériel** : DynaMo Plus · pad
- **Essais** : 1 essai à 50 % + 3 maximaux par côté
- **App VALD** : DynaMo · Knee Extension (extension de genou) · Assis 90° · 3 essais par côté

**Installation du patient.** Assis au bord de la table, hanches et genoux à 90°, pieds sans contact avec le sol, bras croisés. Pad sur la face antérieure du tibia.

**À dire.** « 3, 2, 1 — poussez, poussez, poussez… et relâchez. »

**Réalisation.** Un essai à 50 % pour apprendre le geste, puis 3 essais de 3 à 5 s par côté, 30 s de repos. Saisir le meilleur. Arrêt immédiat si douleur. Même distance pad–malléole à chaque séance.

**À saisir dans PULSE.**

- Gauche · meilleur essai · N (0 à 2500 N) — VALD : « Force max · gauche »
- Droite · meilleur essai · N (0 à 2500 N) — VALD : « Force max · droite »

### Flexion de genou assise · DynaMo

- **Matériel** : DynaMo Plus · pad
- **Essais** : 1 essai à 50 % + 3 maximaux par côté
- **App VALD** : DynaMo · Knee Flexion (flexion de genou) · Assis 90° · 3 essais par côté

**Installation du patient.** Même position que l’extension : assis au bord de la table, hanches et genoux à 90°, pieds sans contact avec le sol, mains à plat sur la table. Pad derrière la jambe, juste au-dessus du talon, à la même hauteur que pour l’extension ; le praticien tient le DynaMo et résiste vers l’avant.

**À dire.** « 3, 2, 1 — ramenez le talon vers la table, tirez, tirez… et relâchez. »

**Réalisation.** Un essai à 50 % pour apprendre le geste, puis 3 essais de 3 à 5 s par côté, 30 s de repos. Saisir le meilleur. Le buste reste droit, les fesses posées ; arrêt immédiat en cas de crampe ou de douleur.

**À saisir dans PULSE.**

- Gauche · meilleur essai · N (0 à 2000 N) — VALD : « Force max · gauche »
- Droite · meilleur essai · N (0 à 2000 N) — VALD : « Force max · droite »

### Abduction de hanche assise · DynaMo

- **Matériel** : DynaMo Plus · pad
- **Essais** : 1 essai à 50 % + 3 maximaux par côté
- **App VALD** : DynaMo · Hip Abduction (abduction de hanche) · Assis 90° · 3 essais par côté

**Installation du patient.** Assis au bord de la table, hanches et genoux à 90°, pieds sans contact avec le sol, mains posées à plat sur la table sans tirer. Pad sur la face externe de la cuisse, juste au-dessus du genou, même point à chaque séance ; le praticien bloque le DynaMo vers l’intérieur.

**À dire.** « 3, 2, 1 — écartez le genou vers l’extérieur, poussez, poussez… et relâchez. »

**Réalisation.** Un essai à 50 % pour apprendre le geste, puis 3 essais de 3 à 5 s par côté, 30 s de repos. Saisir le meilleur. Les deux fesses restent posées, le buste droit : refaire l’essai si le patient se penche sur le côté ; arrêt immédiat si douleur.

**À saisir dans PULSE.**

- Gauche · meilleur essai · N (0 à 2000 N) — VALD : « Force max · gauche »
- Droite · meilleur essai · N (0 à 2000 N) — VALD : « Force max · droite »

### Flexion de hanche · DynaMo

- **Matériel** : DynaMo Plus · pad
- **Essais** : 1 essai à 50 % + 3 maximaux par côté
- **App VALD** : DynaMo · Hip Flexion (flexion de hanche) · Assis 90° · 3 essais par côté

**Installation du patient.** Assis au bord de la table, hanches et genoux à 90°, pieds sans contact avec le sol, mains posées à plat sur la table sans tirer. Pad sur le dessus de la cuisse, juste au-dessus du genou, même point à chaque séance ; le praticien bloque le DynaMo vers le bas.

**À dire.** « 3, 2, 1 — montez le genou vers le plafond, poussez, poussez… et relâchez. »

**Réalisation.** Un essai à 50 % pour apprendre le geste, puis 3 essais de 3 à 5 s par côté, 30 s de repos. Saisir le meilleur. Le bassin reste posé : refaire l’essai si le patient se penche en arrière ; arrêt immédiat si douleur.

**À saisir dans PULSE.**

- Gauche · meilleur essai · N (0 à 2000 N) — VALD : « Force max · gauche »
- Droite · meilleur essai · N (0 à 2000 N) — VALD : « Force max · droite »

## Station B · Plateformes · ForceDecks

**Installation.** Chaise de 43 cm sans accoudoirs contre le mur, plateformes juste devant, un appui (mur ou dossier) à portée de main. Pesée et taille, équilibre debout yeux ouverts puis yeux fermés, Sit to Stand, puis appui sur un pied. App ForceDecks ouverte, profil au code PULSE.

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

### Quiet Stand 30 s · ForceDecks

- **Matériel** : 2 ForceDecks Mini
- **Essais** : 1 essai de 30 s
- **App VALD** : ForceDecks · Balance › Quiet Stand · Exercise Length 30 s · aucune option cochée (yeux ouverts, sol stable)

**Installation du patient.** Le patient remonte sur les plateformes après la taille : un pied sur chaque, à largeur d’épaules, mains sur les hanches, buste droit, regard devant. La chaise est derrière lui.

**À dire.** « Mains sur les hanches, regardez devant vous. Gardez les pieds fixes et restez aussi immobile que possible pendant 30 secondes. »

**Réalisation.** Attendre que le patient soit immobile, puis lancer l’enregistrement (compte à rebours de 3 s) et attendre les 30 s sans lui parler. Ne jamais se tester soi-même en tenant l’iPad : le moindre geste fausse la mesure. Recopier les 3 oscillations (CoP Range ML et AP, Mean Velocity) et l’asymétrie de la carte Mean Force. Côté le plus chargé = Left ou Right, celui dont la force est la plus haute sur cette carte ; les « Right » des cartes CoP ne comptent pas. La vitesse du centre de pression est la valeur la plus reproductible : c’est elle qu’on suit.

**Astuce VALD.** L’écran affiche 5 cartes : Mean Force – Asymmetry, Area of CoP Ellipse, Mean Velocity, CoP Range ML et AP. L’aire de l’ellipse et les asymétries des cartes CoP ne se recopient pas. Ordre de grandeur debout immobile : 10 à 20 mm/s ; une valeur bien plus haute signale un mouvement pendant l’enregistrement.

**À saisir dans PULSE.**

- Oscillation latérale · mm (0 à 1000 mm) — VALD : « CoP Range, Medial-Lateral – Bilateral »
- Oscillation avant-arrière · mm (0 à 1000 mm) — VALD : « CoP Range, Anterior-Posterior – Bilateral »
- Vitesse moyenne du centre de pression · mm/s (0 à 1000 mm/s) — VALD : « Mean Velocity »
- Asymétrie de charge · % (0 à 100 %) — VALD : « Mean Force – Asymmetry »
- Côté le plus chargé (force la plus haute) : Gauche / Droite / Équilibré

### Quiet Stand yeux fermés · ForceDecks

- **Matériel** : 2 ForceDecks Mini
- **Essais** : 1 essai de 30 s
- **App VALD** : ForceDecks · Balance › Quiet Stand · Exercise Length 30 s · option Eyes Closed cochée

**Installation du patient.** Même position que le Quiet Stand : un pied sur chaque plateforme, mains sur les hanches. Praticien tout près, mains prêtes, sans toucher.

**À dire.** « Même position. Fermez les yeux et restez aussi immobile que possible pendant 30 secondes. Je suis juste à côté de vous. »

**Réalisation.** Cocher « Eyes Closed » dans les réglages, lancer l’enregistrement une fois le patient immobile, puis recopier les 3 oscillations (CoP Range ML et AP, Mean Velocity). Si le patient ouvre les yeux, déplace un pied ou se rattrape : arrêter et marquer le test non réalisé, motif « Sécurité ». Comparé aux yeux ouverts, il montre à quel point l’équilibre dépend de la vue.

**À saisir dans PULSE.**

- Oscillation latérale · mm (0 à 1000 mm) — VALD : « CoP Range, Medial-Lateral – Bilateral »
- Oscillation avant-arrière · mm (0 à 1000 mm) — VALD : « CoP Range, Anterior-Posterior – Bilateral »
- Vitesse moyenne du centre de pression · mm/s (0 à 1000 mm/s) — VALD : « Mean Velocity »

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

## Station P · Photographie posturale

**Installation.** Trois vues standardisées : antérieure, profil et postérieure. Appareil à hauteur du bassin, distance fixe, fond uni, corps entier visible.

### Photographie posturale · 3 vues

- **Matériel** : Appareil photo iPad · capture locale
- **Essais** : 3 vues · antérieure, profil, postérieure

**Installation du patient.** Consentement photo vérifié dans la fiche de préparation. Patient debout naturellement, pieds nus si possible, pieds sur repères au sol, regard horizontal, bras relâchés. Appareil à hauteur du bassin, distance et cadrage identiques aux suivis. Fond uni, corps entier visible.

**À dire.** « Tenez-vous debout naturellement, sans corriger volontairement votre posture. Nous allons prendre une vue de face, une de profil et une de dos. »

**Réalisation.** Capturer les trois vues dans la séance PULSE. Les images restent uniquement dans la mémoire temporaire de cet iPad : elles ne sont ni téléversées ni conservées. Seuls le statut de chaque vue et la note descriptive de l’opérateur sont enregistrés. Décrire les observations sans inférer une mesure radiographique ni un diagnostic.

**À saisir dans PULSE.**

- Vue antérieure : Photo réalisée / Non réalisée / Non interprétable
- Vue de profil : Photo réalisée / Non réalisée / Non interprétable
- Vue postérieure : Photo réalisée / Non réalisée / Non interprétable

## Après la décision

- **Validé** : le rapport peut être remis au patient depuis la consultation (synthèse).
- **Reprise demandée** : refaire uniquement les étapes indiquées, dans le même dossier de la consultation, dans les 7 jours suivant le bilan, après le contrôle de la valise du jour ; puis retransmettre. PULSE refuse la retransmission tant qu’une étape demandée n’a pas été refaite.
- **Orienté vers un médecin** : le rapport n’est pas remis ; le centre organise la consultation médicale avec le patient.
