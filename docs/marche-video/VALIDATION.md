# Validation de l'analyse vidéo de la marche (KOMO_GAIT_VIDEO_V1)

Statut au 13/12/2026 : **vérifié sur marches simulées et sur une vraie vidéo dans Chromium. Pas encore validé sur
patients.** Ce document dit ce qui est prouvé, comment, et ce qu'il reste à prouver.

## 1. Ce qui est déjà vérifié

### Moteur seul : `node --test scripts/gait-video-qa.mjs` (14 tests)

Les tests utilisent une marche simulée en 3D (`gait-synth.mjs`) :

- pieds posés avec talon, pied à plat puis orteils ;
- oscillation de la jambe, genou plié en avant ;
- bassin, tronc, tête et bras ;
- projection en perspective par une caméra à 3,2 m et 95 cm de haut, en 1920 × 1080 ;
- bruit de détection (2 px côté proche, 4 px côté éloigné) ;
- visibilité réduite du côté éloigné ;
- confusions gauche / droite par rafales, et passages entiers inversés.

La vérité terrain est connue exactement.

| Mesure | Écart obtenu (60 i/s, repères au sol) | Tolérance du test |
|---|---|---|
| Vitesse | < 1 % | ± 2 % |
| Cadence | < 0,1 % | ± 1 % |
| Longueur du pas (gauche et droite) | ≈ 1 mm | ± 1,5 cm |
| Durée du cycle | ≈ 2 ms | ± 12 ms |
| Variabilité de la durée du cycle (vraie valeur 0) | 0,3 % | < 2 % |
| Contact du talon (Zeni) | −20 ms (en avance) | −20 ± 10 ms |
| Décollement des orteils (Zeni) | +16 ms (en retard) | +16 ± 10 ms |
| Appui | + 3 à + 3,5 points | + 1 à + 5 |
| Double appui | + 6,5 à + 7 points | + 3 à + 9 |
| Pics des angles (genou, cuisse, hanche, cheville) | ≤ 2,5° | ± 3,5° |
| Amplitude du balancement des bras | ≤ 2° | ± 3° |
| Posture debout et en marchant | ≤ 0,6° | ± 1,5° |
| Asymétrie imposée (pas 0,652 / 0,766 m) | 0,651 / 0,767 m | côté et rapport retrouvés |
| Vidéo en miroir, inversions à 3 Hz, 30 i/s, 8 graines | Résultats stables | voir tests 7, 8, 12 |
| Étalonnage par la taille seule | ≈ 1,5 % sur la vitesse | ± 5 % |
| Patient décalé de 25 cm de la ligne | Détecté (ligne estimée à 3,39 m, vraie valeur 3,45 m) | contrôle « Patient sur la ligne » |

### Page complète : `node scripts/gait-video-page-qa.mjs` (Chromium)

Une vraie vidéo WebM de 12,9 s est enregistrée dans le navigateur à environ 30 i/s, puis traitée ainsi :

1. importée comme une vidéo de l'app Appareil photo ;
2. étalonnée en touchant les deux repères à l'écran ;
3. lue et analysée image par image. Le détecteur MediaPipe est remplacé par un double qui relit, dans les pixels
   de chaque image, le numéro de l'image simulée.

Ce test vérifie donc le décodage vidéo, la boucle image par image, l'horodatage, l'étalonnage tactile, le moteur,
l'affichage, l'export et l'envoi des mesures.

Résultat : vitesse 1,300 m/s pour 1,300 attendus, cadence 110,0 pas/min pour 110,0 attendus, pas à ± 4 mm.

### Ce qui n'est **pas** encore vérifié

- **La détection MediaPipe sur de vrais patients filmés à 3,2 m.** C'est la principale source d'erreur réelle :
  - confusions entre les jambes ;
  - talon et orteils mal placés avec des chaussures sombres ;
  - côté éloigné caché.
- **Le fonctionnement sur iPad réel :**
  - caméra arrière à 60 i/s ;
  - durée de l'analyse ;
  - mémoire pour une vidéo de 40 s en 1080p ;
  - `requestVideoFrameCallback` dans Safari.

## 2. Étude de validation proposée

### 2.1 Étape 0 · iPad (1 demi-journée, sans patient)

- Mêmes iPad que ceux de la valise, préversion Vercel de la branche.
- 5 volontaires du personnel, installation standard.
- À vérifier : 60 i/s effectifs, durée de l'analyse, aucun plantage, revue image par image lisible.
- Comparer la vitesse vidéo avec le chronomètre sur 4 m de l'étape `gait_4m` faite le même jour.

### 2.2 Étape 1 · Concordance avec des références (30 adultes, 2 centres)

| Référence | Paramètres comparés |
|---|---|
| Chronomètre sur 4 m (protocole actuel) | Vitesse |
| HumanTrak (VALD), quand il est dans la valise | Vitesse, cadence, longueur du pas, angles sagittaux |
| Tapis instrumenté (GAITRite, Zebris ou équivalent) dans un laboratoire partenaire | Paramètres spatio-temporels, phases d'appui |
| Système optoélectronique 3D (si un laboratoire partenaire est d'accord) | Angles du genou, de la hanche et de la cheville |

- **Population :**
  - 30 adultes de 20 à 85 ans, au moins 10 de plus de 65 ans ;
  - au moins 5 avec une marche anormale connue (prothèse, arthrose, suite d'AVC légère).
- **Enregistrement simultané :** l'iPad à 3,2 m et la référence sur les mêmes passages.
- **Analyse :**
  - CCI(2,1) d'accord absolu ;
  - Bland-Altman : biais et limites d'accord à 95 % ;
  - erreur absolue moyenne.
- **Critères d'acceptation proposés :**

| Paramètre | Critère |
|---|---|
| Vitesse, cadence | CCI ≥ 0,90, biais < 3 % |
| Longueur du pas | CCI ≥ 0,85, limites d'accord < ± 5 cm |
| Appui, double appui | Biais mesuré puis corrigé, CCI ≥ 0,75 |
| Pics du genou | Limites d'accord < ± 8° |
| Hanche, cheville | Rapportés comme indicatifs si le critère du genou n'est pas atteint |

### 2.3 Étape 2 · Fidélité test-retest (20 adultes)

- 2 séances à 7 jours d'intervalle, 2 opérateurs différents formés au protocole KŌMØ.
- À calculer : CCI(3,1), erreur type de mesure (SEM) et plus petit changement détectable (MDC95) pour chaque
  paramètre.
- Le MDC95 devient le seuil « changement réel » affiché dans le suivi du patient.

### 2.4 Correction des événements

La page lit `event_offsets_ms` dans les options du moteur, `{hs:0,to:0}` par défaut :

- `hs` : décalage appliqué au contact du talon ;
- `to` : décalage appliqué au décollement des orteils.

Après l'étape 1, on remplace ces valeurs par les décalages mesurés contre le tapis instrumenté. Sur simulation,
ce seraient environ +20 ms pour `hs` et −16 ms pour `to`. Le changement s'accompagne :

- d'un nouveau numéro de version du moteur (`KOMO_GAIT_VIDEO_V2`) ;
- d'une note dans le dossier pour les mesures déjà faites.

Le test 4 de `gait-video-qa.mjs` vérifie déjà que la correction s'applique.

## 3. Règles de communication tant que la validation n'est pas faite

- **Parler de mesure vidéo étalonnée**, pas d'« analyse quantifiée de laboratoire ».
- Vitesse, cadence et longueur du pas : présentables en valeur absolue, avec les repères publiés :
  - Bohannon et Williams Andrews 2011 ;
  - Studenski et al. 2011.
- Phases et angles : à présenter **en évolution chez le même patient** et en symétrie gauche / droite. Pas de
  valeur absolue comparée à une norme.
- Aucun diagnostic. Les observations « À retenir » se confrontent à l'examen clinique.

## Références

- Zeni JA, Richards JG, Higginson JS. Two simple methods for determining gait events during treadmill and
  overground walking using kinematic data. Gait Posture 2008;27:710-4.
- Bohannon RW, Williams Andrews A. Normal walking speed: a descriptive meta-analysis. Physiotherapy 2011;97:182-9.
- Studenski S et al. Gait speed and survival in older adults. JAMA 2011;305:50-8.
- Patterson KK et al. Evaluation of gait symmetry after stroke: a comparison of current methods and
  recommendations for standardization. Gait Posture 2010;31:241-6.
- Perry J, Burnfield JM. Gait Analysis: Normal and Pathological Function. 2nd ed. SLACK; 2010.
- Winter DA. Biomechanics and Motor Control of Human Movement. 4th ed. Wiley; 2009 (filtrage, Butterworth).
- Lugaresi C et al. MediaPipe: a framework for building perception pipelines. 2019 ; Bazarevsky V et al. BlazePose:
  on-device real-time body pose tracking. 2020.
