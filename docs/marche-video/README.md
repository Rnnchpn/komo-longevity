# Analyse vidéo de la marche · iPad à 3,2 m

Page PULSE : `pulse.komolongevity.com/marche/`, ouverte depuis la consultation (étape « Marche 4 m », bouton
« Analyse vidéo de la marche · iPad à 3,2 m ») ou seule pour une démonstration (`/marche/?demo`).

Version du moteur : `KOMO_GAIT_VIDEO_V1` (`pulse-v14-src/motion-engine/gait-video.mjs`).
Méthode enregistrée dans le dossier : `VIDEO_GAIT_SAGITTAL_3M2_V1` (complément `video_gait` du protocole KOMO_MOTION_V3).

## Ce que la page fait

1. **Installation.** Le plan de la salle est affiché, avec la liste de contrôle. L'âge, le sexe et la taille du
   patient arrivent de la consultation par le fragment de l'adresse (`#…`), qui n'est jamais envoyé au serveur.
2. **Film.** On filme avec la caméra arrière de l'iPad, en 1080p et 60 images/s si l'iPad le permet. Un cadrage en
   direct vérifie que le corps entier est visible. On peut aussi importer une vidéo de l'app Appareil photo.
3. **Repères.** On touche les deux repères au sol, avec une loupe. Ils donnent l'échelle en mètres et la
   direction de la marche.
4. **Détection.** Les 33 points du corps sont détectés image par image sur l'iPad (MediaPipe Pose, le même
   détecteur que le reste de PULSE). La vidéo est lue au ralenti : aucune image n'est sautée.
5. **Calcul.** Le moteur fait les opérations suivantes :
   - correction de la perspective à 3,2 m ;
   - découpage en passages ;
   - correction des confusions entre jambe gauche et jambe droite ;
   - filtrage à 6 Hz ;
   - détection des contacts du talon et des décollements des orteils (méthode de Zeni) ;
   - calcul des cycles ;
   - mesure des angles sagittaux du côté filmé de près.
6. **Résultats.** La page affiche :
   - les paramètres spatio-temporels ;
   - la symétrie entre gauche et droite ;
   - les courbes du genou, de la hanche et de la cheville sur le cycle (moyenne ± écart-type) ;
   - la posture en marchant et debout ;
   - le contrôle de qualité ;
   - une revue image par image (squelette sur la vidéo).

   Trois actions sont proposées : export JSON, impression, enregistrement dans la consultation.

## Installation de la salle

Il faut un couloir de 7 m : 2 m d'élan, 3 m de champ mesuré, 2 m de sortie. Le schéma vu de dessus est dans la page.

| Élément | Consigne |
|---|---|
| iPad | À l'horizontale, sur un pied, bien droit (niveau). |
| Hauteur de l'objectif | Hauteur de hanche, environ 95 cm. |
| Distance | 3,2 m entre l'objectif et la ligne de marche, mesurés au mètre ruban, perpendiculairement à la ligne. |
| Ligne de marche | Ligne de scotch au sol, parallèle à l'iPad. |
| Repères A et B | Deux traits de scotch en travers de la ligne, à 3,00 m l'un de l'autre, centrés face à l'iPad. |
| Lumière | Franche et sans contre-jour : pas de fenêtre derrière le patient. |
| Fond | Uni si possible. |
| Tenue | Short ou vêtements près du corps, chaussage habituel. Noter si le patient est pieds nus. |

**Pourquoi 3,2 m.** La caméra arrière grand-angle de l'iPad voit environ 4 m de large à cette distance. Cela fait
deux à trois cycles complets par passage, avec le corps entier de la tête aux pieds. Plus près, la perspective
grossit les erreurs. Plus loin, chaque segment couvre moins de pixels et les angles deviennent plus bruités.

## Déroulé (environ 3 minutes)

1. Le patient se tient 3 s debout, de profil et immobile, au milieu du champ. Cela sert à la posture statique.
2. Il fait 3 allers et 3 retours à son allure habituelle (« comme dans la rue »). Il démarre et s'arrête hors du
   champ, et fait demi-tour hors du champ.
3. Pointer les repères A et B, puis lancer l'analyse. L'analyse devrait durer environ 1 à 2 fois la durée de la vidéo
   sur un iPad récent (estimation, à confirmer sur l'iPad).
4. Lire le contrôle de qualité, puis dérouler la revue image par image. Vérifier que les jambes ne sont pas
   confondues et que les talons sont bien suivis.
5. Enregistrer dans la consultation.

## Ce qui est mesuré, et avec quelle confiance

| Catégorie | Paramètres | Statut |
|---|---|---|
| Spatio-temporel, étalonné en mètres | Vitesse, cadence, longueur du pas et du cycle (gauche et droite), durée du pas et du cycle, variabilité, rapport de marche, symétrie | **Mesuré.** Exactitude vérifiée sur marches simulées (voir VALIDATION.md). À valider sur patients. |
| Phases | Appui, oscillation, simple appui, double appui | **Mesuré, biais connu.** La méthode de Zeni surestime l'appui d'environ 3 points et le double appui de 6 à 7 points. Le biais est constant, donc le suivi d'une séance à l'autre reste valable. Il sera corrigé après la validation. |
| Angles sagittaux, côté filmé de près | Genou, cuisse, hanche (cuisse / tronc), cheville, tronc, bras | **Indicatif.** Projection 2D. Le filtre à 6 Hz réduit les pics d'environ 2 à 3°. |
| Posture | En marchant : tronc, tête, oscillation du bassin, bras, récurvatum. Debout : mêmes définitions que la photo de profil. | **Indicatif.** |
| Hors champ | Rotations, bassin et hanche vus de face, largeur du pas, forces, activité musculaire | **Non mesuré.** |

Ce n'est **pas** une analyse quantifiée de la marche de laboratoire : il n'y a ni 3D, ni plateformes de force, ni EMG.
C'est une mesure vidéo **étalonnée, standardisée et reproductible**. Elle est faite pour comparer une séance à l'autre
dans les mêmes conditions et pour orienter l'examen clinique. Elle ne pose pas de diagnostic.

## Contrôle de qualité

La page note chaque enregistrement : **bonne qualité**, **acceptable · à vérifier** ou **insuffisante**. Une
analyse insuffisante ne s'enregistre qu'après confirmation.

| Contrôle | Bon | À vérifier |
|---|---|---|
| Cadence vidéo | ≥ 50 images/s | 25 à 50 images/s |
| Étalonnage | Repères au sol | Taille du patient, ou angle de champ |
| Cycles complets par côté | ≥ 6 | 2 à 5 |
| Passages | ≥ 2 dans chaque sens | 1 dans chaque sens |
| Visibilité de la jambe proche | ≥ 0,8 | 0,6 à 0,8 |
| Inversions gauche / droite corrigées | < 3 par seconde | Plus |
| Allure régulière (variation de vitesse) | < 8 % | 8 à 15 % |
| Pas × cadence = vitesse du bassin | Écart < 5 % | Écart de 5 à 12 % |
| Trajectoire parallèle à l'iPad | Dérive < 8 % | Dérive de 8 à 20 % |
| Patient sur la ligne des repères (échelle croisée avec la taille) | Écart < 5 % | Écart de 5 à 10 % |

## Données et confidentialité

- La vidéo reste dans la mémoire de la page sur l'iPad. Elle n'est **ni envoyée ni conservée**, et elle est
  libérée quand on quitte la page.
- Seules les mesures (champs `vg_*`, qualité, mode d'étalonnage) partent, et seulement quand le praticien appuie
  sur « Enregistrer dans la consultation ». Elles passent par la même fonction serveur que les autres mesures
  (`motion-live-test`, action `operator_results_bulk`), avec la session du praticien. Le dossier garde
  `video_retained: false`.
- L'export JSON ne contient aucune image.

## À faire avant l'usage patient

1. **Fonction `motion-live-test` : fait le 13/12/2026 (version 34).** La production connaît le complément
   `video_gait`. On a déployé la version de production (protocole 4.0.0) plus ce seul complément ; la source exacte
   et le retour en arrière sont dans `supabase/deploy-snapshots/motion-live-test/`. Premier appel réel à surveiller
   dans les journaux de la fonction.
2. **Porter cette branche sur `main` (protocole 4.0.0).** La page `marche/` et le lien depuis la consultation
   sont écrits sur le protocole 3.0.0 de cette branche. Pour l'enregistrement de bout en bout, il faut les porter
   sur `main` avant la mise en production de la page.
3. **Essai sur iPad réel**, via la préversion Vercel de la branche :
   - caméra arrière ;
   - 60 images/s ;
   - chargement du détecteur (≈ 10 Mo, une fois) ;
   - durée d'analyse ;
   - revue de la vidéo.
4. **Étude de validation** (VALIDATION.md) avant de communiquer des valeurs absolues de phases ou d'angles.

## Fichiers

| Fichier | Rôle |
|---|---|
| `pulse-v14-src/marche/` | Page iPad : installation, film, repères, analyse, résultats |
| `pulse-v14-src/motion-engine/gait-video.mjs` | Moteur de calcul (pur, testable sans navigateur) |
| `pulse-v14-src/motion-engine/gait-synth.mjs` | Marche simulée en 3D projetée (tests et démonstration) |
| `pulse-v14-src/motion-protocol.mjs` | Complément `video_gait` (champs et règles, communs à l'iPad et au serveur) |
| `scripts/gait-video-qa.mjs` | 14 tests du moteur |
| `scripts/gait-video-page-qa.mjs` | Parcours complet dans Chromium : vraie vidéo, repères, analyse, export, enregistrement |
| `.github/workflows/gait-video-ci.yml` | Intégration continue (tests seulement, aucun déploiement) |
