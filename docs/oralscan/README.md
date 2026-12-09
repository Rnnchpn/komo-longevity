# KŌMØ OralScan Box V1 — dossier technique, achats et design

Version du 08/12/2026. Cahier des charges pour passer de l'idée à la consultation des fournisseurs et au premier prototype à Paris. La page publique correspondante est `/dental` (`src/dental-2026/`).

## À lire en premier

1. `dossier/01-executive-summary-et-presentation.md` : la synthèse et les décisions.
2. `annexes/A1-cadre-reglementaire.md` : ce qu'un opérateur non-dentiste peut faire, et les 14 questions à poser à un avocat **avant le premier bilan**.
3. `KOMO_OralScan_Workbook_V1.xlsx` : les prix, les devis à obtenir, le budget et le suivi des commandes.

## Contenu

| Livrable demandé | Fichier |
|---|---|
| 1. Executive Summary · 2. Présentation | `dossier/01-executive-summary-et-presentation.md` |
| 3. Inventaire des appareils · 4. Comparatif · 5. Liste d'achat avec liens | `dossier/03-appareils-fournisseurs-achats.md` |
| 6. Consommables (30 bilans) | `dossier/06-consommables.md` |
| 7. Design industriel · 8. Organisation intérieure | `dossier/07-valise.md` |
| 9. Protocole opératoire (12 étapes) | `dossier/09-protocole.md` |
| 10. Architecture KŌMØ Pulse Dental et Dental Passport | `dossier/10-pulse-dental.md` |
| 11. Budget et business case (A / B / C, coût par bilan à 30, 100 et 300) | `dossier/11-budget.md` |
| 12. Feuille de route (30 jours, 90 jours, 6 à 18 mois) | `dossier/12-feuille-de-route.md` |
| Fichiers Excel de sourcing et de budget | `KOMO_OralScan_Workbook_V1.xlsx`, onglets Hypothèses, Sourcing, Consommables_30, Budget_ABC, Coût_par_bilan, Statut_commandes, Fournisseurs |
| Check-lists d'assemblage, d'avant-bilan, de nettoyage et de stockage | `annexes/A2-checklists.md` |
| Liste des contacts fournisseurs ; courriels de demande de devis FR et EN | `annexes/A3-fournisseurs-et-emails.md` et onglet « Fournisseurs » |
| Analyse réglementaire, matrice des actes, éléments à valider | `annexes/A1-cadre-reglementaire.md` |
| Plans de la valise (implantation, dessus, face, vue ouverte) et vue 3D | `box/` |
| Sources (S01 à S49) | `sources.md` |

## Légende commune

| Marque | Sens |
|---|---|
| **ACHETER MAINTENANT** | Référence identifiée, vendue en Europe, compatible avec un usage V1 encadré |
| **DEMANDER UN DEVIS** | Prix, disponibilité en Europe ou conformité à obtenir par écrit |
| **GARDER POUR V2** | Pas de marquage CE ni de distributeur européen trouvés, ou cadre clinique ou de recherche à monter |
| ⚠ RÉF. INCERTAINE | Référence non retrouvée telle que demandée |
| ⚠ COÛT NON VÉRIFIÉ | Prix ancien, hors UE, incohérent entre sources, ou base TVA inconnue |
| ⚠ RISQUE RÉGLEMENTAIRE | Voir A1 |
| « à confirmer » | Information non trouvée : **jamais estimée à la place du fabricant** |
| [Sxx] | Renvoi à `sources.md` |

## Règles suivies

- Aucun prix, aucune référence, aucune certification, aucune performance inventés. Ce qui n'a pas été trouvé est marqué « à confirmer ».
- Les prix sont des relevés publics ponctuels, **pas des devis**. Les estimations portent l'étiquette « Hypothèse ». Les totaux sont des minimums connus, accompagnés du nombre de lignes non chiffrées.
- Aucun seuil clinique n'est inventé. Un repère publié n'est affiché que pour la population, la méthode et l'appareil de sa publication.
- Aucun score de longévité dentaire. Aucun test fonctionnel n'est présenté comme un diagnostic.
- Une mention « non médical » ne suffit pas à rendre un acte autorisé (A1).
- La mousse définitive ne se fabrique qu'après réception, mesure et lecture des notices de chaque appareil.

## Limites de la recherche

Les sites des fabricants, Légifrance, EUDAMED et l'ANSM n'étaient pas lisibles directement depuis l'environnement de travail : les informations viennent de résultats de recherche web, cités. Chaque fait sera revérifié sur la page d'origine avant une commande ou une décision. Aucune photographie de produit n'est reproduite (droits) : le lien de la page produit en tient lieu. Le taux EUR/JPY (177) est le dernier point de marché trouvé ; le taux USD/EUR (0,86) est une hypothèse non sourcée.

## Régénérer

```bash
# Workbook (formules ; Excel les recalcule à l'ouverture)
python3 docs/oralscan/tools/build_workbook.py

# Plans et vue 3D, depuis src/dental-2026/box-layout.mjs (cotes en mm)
node docs/oralscan/tools/render-box.mjs          # SVG + viewer.html
node docs/oralscan/tools/render-box.mjs --png    # + rendus PNG (Playwright)
```

`box-layout.mjs` est la **source unique** des cotes : la page `/dental` et les plans du dossier le lisent tous les deux. Après la mesure des appareils, on modifie ce fichier, on régénère, et les deux suivent.
