# KŌMØ — application de mesure (prototype)

Application web installable (PWA) pour iPhone et iPad qui mesure **15 domaines** du corps avec les seuls capteurs de l’appareil : caméra, flash, micro, haut-parleur, capteurs de mouvement, écran tactile. Tout est calculé et stocké **sur l’appareil** (IndexedDB) : pas de compte, pas de serveur.

> **Statut : prototype non validé.** Aucune mesure n’a encore été testée sur un vrai iPhone ou iPad, ni comparée à une méthode de référence. KŌMØ n’est pas un dispositif médical. Aucun test n’est classé A.

## Lancer

```bash
npm install
npm run dev        # copie le moteur MediaPipe, télécharge les 3 modèles, puis lance Vite
npm test           # tests unitaires (signal, catalogue, analyses)
npm run build      # produit dist/
npm run e2e        # test de fumée dans Chromium (Playwright installé sur la machine)
```

Caméra, micro et capteurs de mouvement ne sont accessibles qu’en **HTTPS** (ou sur `localhost`). Pour tester sur iPhone : servir `dist/` depuis un hébergement HTTPS, ouvrir dans Safari, puis « Partager › Sur l’écran d’accueil ».

## Principes appliqués dans le code

- **Niveau de preuve par mesure** (A validé, B prometteur, C indirect/déclaratif, D exploratoire, E appareil externe), affiché sur chaque test, chaque valeur et dans le rapport. Un indicateur peut avoir un niveau plus faible que son test (ex. RMSSD en D dans le test de pouls en B).
- **Seules les valeurs déclarées sont affichées** ; les valeurs D portent la mention « à ne pas interpréter ».
- **Pas de score global, pas d’âge biologique.** Comparaison avec soi-même uniquement, même version de protocole ; l’écart est affiché sans interprétation tant que l’erreur de mesure n’est pas connue.
- **Repères publiés** seulement pour les outils validés (OMS, FINDRISC, WHO-5, AUDIT-C…), avec la source dans la fiche.
- **Rien n’est inventé** : aucune valeur d’ICC, de sensibilité, de SEM ou de MDC. Les champs inconnus de la fiche sont « À établir ».
- **Mesures impossibles au téléphone** (tension, SpO₂, ECG, glycémie, HbA1c, lipides, spirométrie, audiogramme, examen dentaire, vue…) : entrées E, saisies depuis un appareil ou un professionnel, jamais calculées.
- **Jamais d’humeur déduite du visage ou de la voix** ; les questionnaires restent des déclarations.
- **Qualité** : chaque résultat garde ses signalements (bruit, mouvement, détection) ; un test sans valeur exploitable n’enregistre rien.
- **Données** : séparation mesures brutes / valeurs calculées / réponses ; protocole et algorithme versionnés dans chaque résultat ; consentement explicite (photos à part) ; export JSON et effacement complet dans Réglages.

## Organisation

| Dossier | Rôle |
|---|---|
| `src/signal/` | Traitement du signal pur, testé : filtres, FFT, pas et levers, pouls par caméra, voix, couleur de peau, angles, psychophysique |
| `src/core/` | Catalogue (domaines, niveaux, fiche à 16 champs, parcours), stockage local, capteurs, voix, modèles MediaPipe |
| `src/runners/` | Exécuteurs par type de mesure (mouvement, PPG, pose, visage, micro, questionnaire, saisie) et tâches spécialisées (cognition, motricité fine, vision, audition, photos) |
| `src/tests/` | Les 93 tests, un fichier par domaine : protocole, analyse, indicateurs, fiche scientifique |
| `src/views/`, `src/app/` | Interface : Découvrir, Évaluer (parcours), Suivre, Réglages, rapport imprimable |
| `test/`, `e2e/` | Tests unitaires et test de fumée navigateur |

## Parcours

| Parcours | Tests | Durée estimée |
|---|---|---|
| Quick Check | levers de chaise, appui unipodal, pouls | ≈ 6 min |
| Bilan KŌMØ | + vitesse de marche, liste de mots (apprentissage et rappel différé), humeur | ≈ 15 min |
| Bilan étendu | + Timed Up and Go, équilibre 4 positions, respiration, tapotement, réaction, somnolence, WHO-5 | ≈ 28 min |

Durées estimées à partir des consignes, **à mesurer sur de vrais utilisateurs**. Vision et audition se font hors parcours (calibrage de l’écran et casque nécessaires).

## État des mesures

93 tests : **B 29 · C 23 · D 27 · E 14 · A 0**. Tableau généré par `node scripts/status-table.mjs`.

### 01 · Mouvement et biomécanique

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Cinq levers de chaise (`m.sts5`) | B — Prometteur | Mesure du téléphone | mouvement |
| Levers de chaise en 30 secondes (`m.sts30`) | B — Prometteur | Mesure du téléphone | mouvement |
| Lever et marcher chronométré (`m.tug`) | B — Prometteur | Mesure du téléphone | mouvement |
| Vitesse de marche sur 4 mètres (`m.gait4`) | B — Prometteur | Mesure du téléphone | mouvement |
| Marche d’une minute (`m.walk`) | B — Prometteur | Mesure du téléphone | mouvement |
| Mobilité du cou (inclinomètre) (`m.rom.neck`) | B — Prometteur | Mesure du téléphone | mouvement |
| Fente vers le mur (cheville) (`m.rom.ankle`) | B — Prometteur | Mesure du téléphone | mouvement |
| Squats filmés (`m.squat`) | D — Exploratoire | Exploratoire | caméra (pose) |
| Posture debout (photos) (`m.posture`) | D — Exploratoire | Exploratoire | caméra (pose) |
| Amplitude des épaules (vidéo) (`m.rom.shoulder`) | D — Exploratoire | Exploratoire | caméra (pose) |
| Flexion de hanche (vidéo) (`m.rom.hip`) | D — Exploratoire | Exploratoire | caméra (pose) |
| Flexion du genou (vidéo) (`m.rom.knee`) | D — Exploratoire | Exploratoire | caméra (pose) |
| Fluidité d’un geste du bras (`m.smooth`) | D — Exploratoire | Exploratoire | mouvement |

### 02 · Cardiovasculaire

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Pouls au repos (`c.hr`) | B — Prometteur | Mesure du téléphone | caméra + flash |
| Récupération du pouls après effort (`c.recovery`) | D — Exploratoire | Exploratoire | caméra + flash |
| Tension artérielle (tensiomètre) (`c.bp`) | E — Appareil externe | Appareil externe ou professionnel | saisie |
| Saturation en oxygène (oxymètre) (`c.spo2`) | E — Appareil externe | Appareil externe ou professionnel | saisie |
| ECG d’une montre ou d’un appareil (`c.ecg`) | E — Appareil externe | Appareil externe ou professionnel | saisie |

### 03 · Métabolisme et mensurations

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Taille et poids (`me.anthro`) | C — Indirect ou déclaratif | Réponse déclarée | saisie |
| Tour de taille et de hanches (`me.waist`) | C — Indirect ou déclaratif | Réponse déclarée | saisie |
| Risque de diabète de type 2 (FINDRISC) (`me.findrisc`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Glycémie à jeun (laboratoire) (`me.glucose`) | E — Appareil externe | Appareil externe ou professionnel | saisie |
| Hémoglobine glyquée (HbA1c) (`me.hba1c`) | E — Appareil externe | Appareil externe ou professionnel | saisie |
| Bilan lipidique (laboratoire) (`me.lipids`) | E — Appareil externe | Appareil externe ou professionnel | saisie |
| Composition corporelle (appareil) (`me.bodycomp`) | E — Appareil externe | Appareil externe ou professionnel | saisie |

### 04 · Cognition

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Temps de réaction simple (`co.srt`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Temps de réaction à choix (`co.crt`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Go / No-go (`co.gonogo`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Vigilance (3 minutes) (`co.pvt`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Stroop couleurs (`co.stroop`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Empan de chiffres (`co.digitspan`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Blocs de Corsi (`co.corsi`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Codage symboles-chiffres (`co.coding`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Parcours A et B (`co.trails`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Liste de mots : apprentissage (`co.words`) | D — Exploratoire | Exploratoire | écran tactile |
| Liste de mots : rappel différé (`co.words.delayed`) | D — Exploratoire | Exploratoire | écran tactile |
| Poursuite au doigt (`co.track`) | D — Exploratoire | Exploratoire | écran tactile |
| Marche et calcul (double tâche) (`co.dual`) | D — Exploratoire | Exploratoire | mouvement |

### 05 · Neuromoteur

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Tapotement d’un doigt (`n.tap`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Tapotement alterné (`n.alt`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Retournements rapides de la main (`n.prono`) | B — Prometteur | Mesure du téléphone | mouvement |
| Coordination des deux mains (`n.bimanual`) | D — Exploratoire | Exploratoire | écran tactile |
| Tremblement des mains (`n.tremor`) | D — Exploratoire | Exploratoire | mouvement |
| Spirale (`n.spiral`) | D — Exploratoire | Exploratoire | écran tactile |

### 06 · Respiration et voix

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Fréquence respiratoire au repos (`r.rate`) | B — Prometteur | Mesure du téléphone | mouvement |
| Temps maximal de phonation (`r.mpt`) | B — Prometteur | Mesure du téléphone | micro |
| Lecture à voix haute (`r.reading`) | B — Prometteur | Mesure du téléphone | micro |
| Qualité de la voix (`r.voice`) | D — Exploratoire | Exploratoire | micro |
| Débit expiratoire de pointe (`r.pef`) | E — Appareil externe | Appareil externe ou professionnel | saisie |
| Spirométrie (compte rendu) (`r.spiro`) | E — Appareil externe | Appareil externe ou professionnel | saisie |

### 07 · Sommeil et récupération

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Journal de sommeil (`s.diary`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Somnolence du moment (`s.kss`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Fatigue et récupération (`s.fatigue`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Rythme de sommeil (`s.habits`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Nuit mesurée par un appareil (`s.wearable`) | E — Appareil externe | Appareil externe ou professionnel | saisie |

### 08 · Peau

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Peau et soleil (`sk.habits`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Photo de peau standardisée (`sk.face`) | D — Exploratoire | Exploratoire | caméra (visage) |

### 09 · Vision

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Calibrage de l’écran (`v.calib`) | B — Prometteur | Calcul | écran tactile |
| Acuité visuelle de près (`v.near`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Acuité visuelle de loin (2 m) (`v.far`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Vitesse de lecture (`v.reading`) | B — Prometteur | Mesure du téléphone | écran tactile |
| Sensibilité aux contrastes (`v.contrast`) | D — Exploratoire | Exploratoire | écran tactile |
| Vision des couleurs (`v.color`) | D — Exploratoire | Exploratoire | écran tactile |
| Mouvements des yeux (`v.eyes`) | D — Exploratoire | Exploratoire | caméra (visage) |
| Examen de la vue (compte rendu) (`v.optician`) | E — Appareil externe | Appareil externe ou professionnel | saisie |

### 10 · Audition et ORL

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Acouphènes (`h.tinnitus`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Gêne aux sons et audition au quotidien (`h.hyperacusis`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Audiométrie tonale au casque (`h.audio`) | D — Exploratoire | Exploratoire | casque |
| Chiffres dans le bruit (`h.din`) | D — Exploratoire | Exploratoire | casque |
| Mots proches dans le bruit (`h.pairs`) | D — Exploratoire | Exploratoire | casque |
| Audiogramme (compte rendu) (`h.audiogram`) | E — Appareil externe | Appareil externe ou professionnel | saisie |

### 11 · Bouche et dents

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Hygiène et santé de la bouche (`d.habits`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Photo des dents et des gencives (`d.photos`) | D — Exploratoire | Exploratoire | caméra |
| Bilan dentaire (compte rendu) (`d.dentist`) | E — Appareil externe | Appareil externe ou professionnel | saisie |

### 12 · Équilibre

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Équilibre en quatre positions (`b.stances`) | B — Prometteur | Mesure du téléphone | mouvement |
| Appui sur un pied (`b.single`) | B — Prometteur | Mesure du téléphone | mouvement |
| Vertiges et chutes (`b.dizzy`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Équilibre avec mouvements de tête (`b.headturns`) | D — Exploratoire | Exploratoire | mouvement |

### 13 · Nutrition et mode de vie

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Diversité alimentaire d’hier (`nu.diversity`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Habitudes alimentaires (`nu.habits`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Consommation d’alcool (AUDIT-C) (`nu.audit`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Caféine et tabac (`nu.caffeine`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Activité physique (IPAQ court) (`nu.activity`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Photo d’un repas (`nu.meal`) | D — Exploratoire | Exploratoire | caméra |

### 14 · Bien-être

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Indice de bien-être OMS-5 (`w.who5`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Stress perçu (PSS-10) (`w.pss`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Résilience (Brief Resilience Scale) (`w.brs`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Satisfaction de vie (SWLS) (`w.swls`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Humeur et énergie du jour (`w.mood`) | C — Indirect ou déclaratif | Réponse déclarée | — |

### 15 · Fonctions sensorielles

| Test | Niveau | Nature | Capteur |
|---|---|---|---|
| Odorat, goût et toucher (`se.smell`) | C — Indirect ou déclaratif | Réponse déclarée | — |
| Discrimination de hauteur (`se.pitch`) | D — Exploratoire | Exploratoire | casque |
| Orientation des lignes (`se.lines`) | D — Exploratoire | Exploratoire | écran tactile |
| Test d’odorat avec un kit (`se.smelltest`) | E — Appareil externe | Appareil externe ou professionnel | saisie |

## Ce qui reste à faire avant toute validation

- **Essais sur iPhone et iPad réels** (Safari) : autorisations, flash, fréquence des capteurs, performance de MediaPipe, voix. Rien n’a été vérifié sur appareil.
- **Fiabilité test-retest** de chaque protocole B (ICC, SEM, MDC) puis **comparaison** à la méthode de référence citée dans la fiche.
- **Stimuli audio** : actuellement synthétiques (voir `public/audio/fr/README.txt`), à remplacer par des enregistrements calibrés ; l’audiométrie reste relative (dBFS, casque non étalonné) et donc D.
- **Traductions** des questionnaires à vérifier contre les versions françaises officielles, et **licences** à confirmer (PSS notamment).
- Revue réglementaire (dispositif médical ou bien-être) avant toute diffusion.
