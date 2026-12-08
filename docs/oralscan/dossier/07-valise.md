# Parties 7 et 8 — Design industriel de la valise et organisation intérieure

> Dossier KŌMØ OralScan Box V1 · version du 08/12/2026.
> **Plan provisoire.** Comme vous l'avez demandé, on ne lance pas la mousse définitive avant d'avoir reçu, mesuré et pesé chaque appareil avec ses accessoires, et lu ses contraintes de nettoyage. Les cotes des appareils ci-dessous sont des **enveloppes de travail** ; chacune indique sa source.
> Source unique des cotes : `src/dental-2026/box-layout.mjs`. Les plans (`../box/`) et la vue de la page /dental sont générés depuis ce fichier : une modification s'y fait une seule fois.

## Partie 7 — Design industriel

### Principe

Une valise rigide du commerce, éprouvée et étanche, habillée et aménagée par KŌMØ. On ne fabrique pas de coque sur mesure en V1 : c'est plus cher, plus long, et la coque n'est pas ce qui différencie le produit.

| Choix | Proposition V1 | Pourquoi |
|---|---|---|
| Coque | **Peli 1560 Protector** : intérieur 506 × 380 × 229 mm, extérieur 561 × 455 × 265 mm, IP67, 7,71 kg vide [S38] | Volume suffisant pour deux niveaux ; disponible en France à 369 € TTC [S39] ; référence connue des ateliers de mousse |
| Alternative | Peli Air 1615 : intérieur 752 × 394 × 238 mm, 7,98 kg avec mousse [S40] | Plus légère à volume égal, mais plus longue : à étudier si la 1560 est trop lourde une fois chargée |
| Roulettes, poignée télescopique, cadenas | À vérifier sur la fiche du modèle exact commandé | Transport par une seule personne |
| Intérieur | Mousse PE à cellules fermées usinée sur mesure, deux niveaux et un couvercle | Les cellules fermées n'absorbent pas les liquides ; nettoyage par essuyage |

### Direction artistique

Minimalisme nordique, inspiré des équipements médicaux haut de gamme. La palette reprend celle de la page /dental pour que le produit et le site se ressemblent.

| Rôle | Couleur | Code | Usage |
|---|---|---|---|
| Noir mat | Encre | `#0B0B0C` | Coque (coloris de série à vérifier selon la référence) ; pictogrammes |
| Blanc cassé | Os | `#F1EDE5` | Couche supérieure de la mousse des logements de consommables ; fiches protocole |
| Gris minéral | Graphite | `#3B3936` et `#6B675F` | Mousse des logements d'appareils |
| Aluminium | Aluminium brossé | — | Plaque de marquage KŌMØ, étiquettes d'inventaire |
| Signal | Rouge KŌMØ | `#E8442E` | Uniquement le bac « matériel utilisé » et les alertes |

Détails proposés, **faisabilité à confirmer avec l'atelier** :
- **Mousse bicolore** : 5 mm de blanc cassé contrecollés sur le gris pour les logements de consommables, gris plein pour les appareils. Lecture immédiate de ce qui est « appareil » et de ce qui est « consommable ».
- **Codes S01 à S09 gravés** dans la mousse, en police IBM Plex Mono (celle du site), à côté de chaque logement, avec une encoche de préhension pour chaque appareil.
- **Plaque aluminium** gravée « KŌMØ OralScan » collée sur la coque, **sans perçage**, pour garder l'étanchéité.
- **Couvercle** : panneau plat portant les fiches protocole A6 et la carte d'inventaire, qui se lit valise ouverte.
- **Bac retour rouge** fermé : le seul élément de couleur vive, pour qu'on ne remette jamais un objet utilisé dans un logement propre.

### Installation en moins de 15 minutes (objectif du brief)

1. Ouvrir la valise sur la table, couvercle vers le participant. 1 min.
2. Poser le champ de protection, sortir le thermo-hygromètre, relever l'ambiance. 2 min.
3. Sortir la tablette, ouvrir le bilan préparé dans Pulse Dental. 2 min.
4. Lever le plateau supérieur et le poser à côté de la valise. 1 min.
5. Installer la balance, la mettre à niveau, la contrôler au poids étalon. 4 min.
6. Préparer les consommables du bilan (étiquettes imprimées à l'avance). 3 min.
7. Ouvrir le bac retour. 1 min.

Total estimé : 14 minutes, à chronométrer pendant le pilote.

## Partie 8 — Plan d'organisation intérieure

### Coupe verticale (hauteur intérieure : 229 mm)

| Niveau | Profondeur | Contenu |
|---|---|---|
| Couvercle | 45 mm | Fiches protocole, carte d'inventaire, mousse plate |
| Plateau supérieur amovible | 75 mm | Appareils légers et tablette |
| Niveau inférieur | 109 mm | Balance, kits, consommables, photographie, hygiène, bac retour |

La répartition 45 / 75 / 109 est une **hypothèse de travail** à mesurer sur la valise réelle (épaisseur de la mousse de couvercle, jeu de fermeture). Le plateau supérieur se lève avec deux sangles. Une fois posé à côté de la valise, il sert de deuxième plan de travail.

### Niveau supérieur — plateau amovible

Origine des coordonnées : coin intérieur arrière gauche (côté charnière), x vers la droite, y vers l'avant, en mm. Marge aux parois : 16 mm.

| Code | Logement | x | y | Largeur × profondeur | Creux | Source de la cote | Usage V1 |
|---|---|---|---|---|---|---|---|
| S09 | Tablette | 16 | 16 | 262 × 192 | 20 | Apple : iPad Air 11" 247,6 × 178,5 × 6,1 mm + étui | iPad Air |
| S01 | Analyseur salivaire | 294 | 16 | 196 × 136 | 60 | Provisoire, non mesuré | Réservé (SillHa si retenu) |
| S03 | Pression linguale | 294 | 168 | 196 × 106 | 45 | Provisoire ; JMS W100 × L110 mm | **IOPI Pro** (cotes à confirmer) |
| S05 | Humidité buccale | 16 | 224 | 170 × 62 | 40 | Provisoire, non mesuré | Réservé V2 |
| S00 | Fiches protocole | 202 | 224 | 76 × 62 | 30 | Fiches A6 plastifiées | Fiches de secours |
| S04 | Compteur oro-moteur | 16 | 302 | 140 × 62 | 40 | Provisoire, non mesuré | Réservé (TKK3352 si retenu) |
| S04 | Microphone | 172 | 302 | 106 × 62 | 40 | Provisoire, micro à choisir | Micro-cravate et câbles |
| S03 | Sondes et tubes | 294 | 290 | 196 × 74 | 45 | Boîtes à mesurer | Ballonnets IOPI |

### Niveau inférieur

| Code | Logement | x | y | Largeur × profondeur | Creux | Source de la cote | Usage V1 |
|---|---|---|---|---|---|---|---|
| S02 | Balance 0,01 g | 16 | 16 | 250 × 184 | 60 | Provisoire, non mesurée | KERN EMB 200-2 et poids étalon |
| S01 | Kits salivaires | 282 | 16 | 208 × 100 | 90 | Boîtes à mesurer | Saliva-Check Buffer (variante B) |
| S06 | Mastication | 282 | 132 | 208 × 68 | 60 | Gommes, sachets, fond photo | ChewScan : gommes, sachets, mire |
| S08 | Photographie | 16 | 216 | 190 × 148 | 90 | Provisoire, éclairage dans son étui | Smile Lite MDP2 (variante B) |
| S02 | Recueil | 222 | 216 | 120 × 70 | 90 | Tubes, godets, compresses | Tubes, pots, compresses |
| HYG | Hygiène | 222 | 302 | 120 × 62 | 90 | Gants, lingettes compatibles | Gants, lingettes, champs |
| RET | Bac retour | 358 | 216 | 132 × 80 | 90 | Bac PP fermé | Matériel utilisé |
| S07 | Morsure | 358 | 312 | 132 × 52 | 60 | Réservé V2 | Vide (ou boîte à lumière pliée, à vérifier) |

Le script de contrôle (`checkLayout()` dans `box-layout.mjs`) vérifie à chaque build que chaque logement tient dans la valise, ne chevauche aucun autre et ne dépasse pas la profondeur de son niveau.

### Ce que le plan de référence ne règle pas encore

1. **Marges de mousse.** Le plan laisse 16 mm entre logements et parois. Un guide d'atelier conseille 20 à 30 mm par face [S41]. C'est à arbitrer avec l'atelier, entre protection et encombrement.
2. **Logements réservés.** S01 (analyseur), S04 (compteur) et S05 (humidimètre) restent vides en V1. On les garde pour ne pas recouper la mousse quand les appareils de V2 arriveront. Pour le prototype, ils accueillent des inserts amovibles.
3. **Boîte à lumière ChewScan.** Ses dimensions ne sont pas connues. Si elle ne tient pas pliée dans S06 ou S07, elle voyage dans une housse séparée.
4. **IOPI Pro.** Ses dimensions et celles de son étui ne sont pas connues. Il faut les obtenir avec le devis.

### Séparation du propre et de l'utilisé

- Un appareil ne retourne dans son logement qu'**après** nettoyage avec un produit compatible avec sa notice.
- Tout ce qui a été utilisé va dans le **bac retour fermé** (RET), jamais dans un logement.
- Les déchets ne rentrent jamais dans la valise : ils vont dans un sac de la filière retenue (A1), fermé sur place.
- Le bac retour est vidé et désinfecté en fin de journée.

### Poids total estimé

| Élément | Masse | Statut |
|---|---|---|
| Peli 1560, vide | 7,71 kg | Fiche Peli (version US) [S38] |
| Mousse sur mesure, deux niveaux et couvercle | 0,8 kg | Hypothèse |
| iPad Air 11" et coque | 0,6 kg | Hypothèse, à peser |
| IOPI Pro et étui | 0,5 kg | Hypothèse, à peser |
| Balance KERN EMB 200-2 et poids étalon | 0,6 kg | Hypothèse, à peser |
| Micro et câbles | 0,1 kg | Hypothèse |
| Smile Lite MDP2 (variante B) | 0,4 kg | Hypothèse |
| Boîte à lumière et mire ChewScan | 0,4 kg | Hypothèse |
| Consommables d'une journée | 1,0 kg | Hypothèse |
| Hygiène et bac retour | 0,6 kg | Hypothèse |
| **Total** | **≈ 12,7 kg** | **Estimation à remplacer par une pesée** |

Objectif KŌMØ : 13 kg au plus, valise chargée. Au-delà, la Peli Air 1615 devient intéressante : environ 1,1 kg de moins que la 1560 avec mousse d'origine [S38][S40].

### Proposition de mousse sur mesure

| Paramètre | Proposition | À valider |
|---|---|---|
| Matériau | PE à cellules fermées | Densité et dureté avec l'atelier |
| Procédé | Usinage CNC ou découpe jet d'eau [S41] | Selon l'atelier |
| Couleurs | Gris minéral ; couche supérieure blanc cassé de 5 mm pour les consommables | Coloris disponibles chez l'atelier |
| Marquage | Gravure des codes S01 à S09 et des pictogrammes | Lisibilité après nettoyage |
| Préhension | Encoche pour chaque appareil ; sangles de levage du plateau | — |
| Nettoyage | Essuyage avec lingettes | Compatibilité du PE avec le désinfectant retenu, à demander par écrit |
| Budget | 300 à 1 500 € pour une valise technique avec mousse usinée (fourchette publiée, pas un devis) [S41] | Trois devis |

**Méthode.**
1. Recevoir les appareils et les consommables retenus.
2. Mesurer chaque élément au pied à coulisse et le peser.
3. Le photographier sur une grille.
4. Mettre à jour `box-layout.mjs` et régénérer les plans.
5. Envoyer les plans à trois ateliers, avec la valise de référence.
6. Commander d'abord une **mousse prototype**, moins chère ou prédécoupée, pour 2 à 4 semaines de pilote.
7. Ne commander la mousse définitive qu'**après** le pilote.

### Fournisseurs

| Élément | Fournisseur | Lien | Statut |
|---|---|---|---|
| Peli 1560 avec mousse | Thomann, RS Components, Photocineshop | [S39] | Acheter (prototype) |
| Peli Air 1615 | Peli EU | [S40] | Option |
| Mousse sur mesure | Cut West, Caltech, Bagalu, Vexi, AJM Emballages, Engels, Rose Plastic (cités par HelloPro) | [S41] | Devis, après mesure des appareils |
| Plaque aluminium gravée | Graveur local | — | À sourcer |

### Plans

Les plans sont générés depuis `box-layout.mjs` par `docs/oralscan/tools/render-box.mjs` :

| Fichier | Vue |
|---|---|
| `../box/01-plan-implantation.svg` | Plan coté des deux niveaux |
| `../box/02-vue-dessus.svg` | Vue de dessus, valise fermée |
| `../box/03-vue-face.svg` | Vue de face et coupe des niveaux |
| `../box/04-vue-ouverte.svg` | Vue isométrique, valise ouverte |
| `../box/viewer.html` | Vue 3D interactive (three.js, chargé depuis le CDN jsDelivr, version 0.180.0) : fermée, ouverte, plateau sorti |
| `../box/01…04-*.png` | Rendus des quatre plans |
| `../box/05-3d-closed.png`, `05-3d-open.png`, `05-3d-exploded.png` | Rendus de la vue 3D |

Pour régénérer après une modification de `box-layout.mjs` : `node docs/oralscan/tools/render-box.mjs --png`. Le script refuse d'écrire si un logement sort de la valise, en chevauche un autre ou laisse moins de 10 mm de fond de mousse.
