# Annexe A2 — Check-lists

> Dossier KŌMØ OralScan Box V1 · version du 08/12/2026. Ces listes seront reprises dans l'écran « Check-list matériel » de Pulse Dental (partie 10). Version papier : fiches A6 plastifiées dans le couvercle.

## 1. Check-list d'assemblage du prototype

**Réception**
- [ ] Chaque article reçu est comparé au bon de commande ; le statut passe à « Reçu » dans le workbook.
- [ ] Numéros de série relevés (balance, IOPI, iPad, éclairage).
- [ ] Lots et dates de péremption étiquetés sur chaque boîte de consommables.
- [ ] Notices reçues et rangées dans `docs/oralscan/notices/` (copie numérique) ; colonne « Notice reçue » cochée.
- [ ] Certificat d'étalonnage de la balance archivé.
- [ ] Déclaration de conformité UE de l'IOPI Pro archivée **avant** la première utilisation.

**Mesure**
- [ ] Chaque appareil, dans son étui s'il voyage avec, mesuré au pied à coulisse (L × l × h, en mm) et pesé.
- [ ] Chaque boîte de consommables mesurée.
- [ ] Photo de chaque élément sur une grille de 10 mm.
- [ ] Contraintes de nettoyage relevées dans chaque notice : produits autorisés, pièces à usage unique, pièces à ne pas mouiller.
- [ ] Désinfectants compatibles confirmés pour chaque appareil, sinon question écrite au fabricant.

**Implantation**
- [ ] `src/dental-2026/box-layout.mjs` mis à jour avec les cotes réelles ; `checkLayout()` ne renvoie aucune erreur.
- [ ] Plans régénérés (`node docs/oralscan/tools/render-box.mjs`).
- [ ] Prototype assemblé en mousse d'origine ou provisoire : chaque appareil tient, ne bouge pas valise retournée, et se sort d'une main.
- [ ] Plateau supérieur levé et reposé 10 fois sans gêne.
- [ ] Valise chargée pesée : la masse réelle est notée et remplace l'estimation de la partie 7.
- [ ] Installation complète chronométrée par une personne qui ne connaît pas la valise : objectif moins de 15 minutes.

**Mousse définitive (après le pilote seulement)**
- [ ] Plans à jour envoyés à trois ateliers, avec la référence exacte de la valise.
- [ ] Échantillons de mousse testés au désinfectant retenu.
- [ ] Devis comparés dans le workbook ; bon à tirer validé sur plan.

## 2. Check-list avant chaque bilan

**La veille**
- [ ] Participant prévenu des conditions préalables (48 h avant) ; questionnaire en ligne envoyé.
- [ ] Bilan créé dans Pulse Dental, avec la bonne variante (A ou B) et le bon centre (`test_only` pendant le pilote).
- [ ] Étiquettes pseudonymisées imprimées : 2 contenants salivaires, 2 sachets de gomme, 1 dossier, 1 en réserve.
- [ ] Batteries chargées : iPad, éclairage photo (variante B). Piles de rechange présentes.
- [ ] Consommables de la journée comptés selon le nombre de bilans, plus un jeu de réserve ; dates de péremption vérifiées.
- [ ] Dentiste confirmé (variante B) ; miroirs stérilisés prévus par le cabinet.

**Sur place, avant le participant**
- [ ] Table stable d'au moins 80 × 60 cm, chaise sans roulettes, pièce calme (pour l'audio).
- [ ] Champ de protection posé ; mains lavées ou désinfectées ; gants.
- [ ] Thermo-hygromètre posé ; température et humidité relevées.
- [ ] Balance mise à niveau, contrôlée au poids étalon ; résultat saisi.
- [ ] IOPI : contrôle selon la notice ; ballonnets neufs disponibles.
- [ ] Micro branché ; enregistrement test de 5 s pour le bruit de fond.
- [ ] Boîte à lumière ChewScan allumée ; mire en place ; réglages de l'appareil photo bloqués.
- [ ] Bac retour ouvert, sac à déchets ouvert.
- [ ] Mode « ne pas déranger » activé sur l'iPad.

**Avec le participant, avant la première mesure**
- [ ] Information donnée : bilan fonctionnel, pas un examen dentaire.
- [ ] Consentements signés : bilan, données de santé, audio, photos (variante B), recontact.
- [ ] Conditions préalables vérifiées et saisies ; écarts notés.
- [ ] Questions d'exclusion posées : douleur buccale ou de la mâchoire, difficulté à avaler, appareil orthodontique fixe, allergie au latex.

## 3. Check-list de nettoyage et de rangement

**Entre deux participants**
- [ ] Articles à usage unique jetés dans la filière retenue (A1, section 7) : contenants, compresses, ballonnet (selon la règle IOPI confirmée), bonnette, gomme et sachet, écarteur.
- [ ] Gants retirés puis remplacés ; hygiène des mains.
- [ ] Appareils essuyés avec le produit compatible de leur notice : IOPI et tube, plateau de la balance, micro et câble, iPad, boîte à lumière, éclairage photo.
- [ ] Temps de contact du désinfectant respecté (fiche produit).
- [ ] Miroirs placés dans le sac de retour vers la stérilisation du cabinet (variante B).
- [ ] Champ de protection remplacé.
- [ ] Rien d'utilisé n'est remis dans un logement de mousse.

**En fin de journée**
- [ ] Bac retour vidé, nettoyé, désinfecté et séché.
- [ ] Sac à déchets fermé et éliminé selon la filière (DASRI : collecteur et bordereau si cette filière est retenue).
- [ ] Mousse inspectée, essuyée si elle est tachée ; séchage valise ouverte.
- [ ] Inventaire : chaque logement S01 à S09 occupé ou marqué vide ; consommables restants comptés et saisis.
- [ ] Batteries mises en charge.
- [ ] Incidents de la journée saisis dans le journal des appareils.
- [ ] Valise stockée dans un local tempéré, jamais dans un véhicule (le Saliva-Check Buffer se conserve entre 15 et 30 °C [S10]).

**Chaque semaine**
- [ ] Dates de péremption revues ; lingettes ouvertes depuis plus de 3 mois jetées [S42].
- [ ] Synchronisation de Pulse Dental vérifiée ; aucune donnée locale restante sur l'iPad.
- [ ] Contrôle de la balance consigné ; échéance de l'étalonnage notée.
