# Partie 11 — Budget et business case

> Dossier KŌMØ OralScan Box V1 · version du 08/12/2026.
> **Estimations, pas des devis.** Tous les montants viennent du workbook `../KOMO_OralScan_Workbook_V1.xlsx`, calculés par formules à partir de prix publics relevés et des hypothèses de l'onglet « Hypothèses ». Pour changer un taux ou un prix, on modifie le workbook, pas ce texte.
> Les lignes « à confirmer » sont **exclues** des totaux. Chaque total est donc un **minimum connu**, accompagné du nombre de lignes qui manquent.

## Hypothèses principales

| Hypothèse | Valeur | Statut |
|---|---|---|
| EUR/JPY | 177 | Dernier point de marché trouvé (octobre 2026) [S49], à remplacer par le cours du jour |
| USD → EUR | 0,86 | **Hypothèse non sourcée**, à remplacer par le cours BCE |
| Frais d'import (transport, droits, frais) | 15 % | Hypothèse, à remplacer par un devis de transitaire |
| TVA | 20 % | Taux normal, y compris à l'import |
| Mousse sur mesure | 900 € HT | Milieu de la fourchette publiée de 300 à 1 500 € [S41] ; pas un devis |
| Prix à base TVA inconnue (IOPI Pro, OptraGate, Smile Lite) | Traités comme HT | Par prudence : le TTC est surestimé si le prix relevé était TTC |
| Temps opérateur | Non inclus | Coût horaire à saisir dans le workbook |
| Maintenance annuelle | Non incluse | À saisir après réception des conditions des fournisseurs |

## Les trois configurations

### A — Essential Box

Le strict nécessaire pour les premiers bilans fonctionnels, réalisés par un opérateur formé (variante A du protocole).

| Équipement | Référence | Prix HT estimé |
|---|---|---|
| iPad Air 11" 128 Go Wi-Fi + Cellular | MCFV4TY/A (à vérifier) | 640,83 € (769 € TTC) |
| Peli 1560 avec mousse d'origine | 1560 | 307,50 € (369 € TTC) |
| Balance KERN EMB 200-2 étalonnée | RS 882-3274 | 262,98 € |
| IOPI Pro | à confirmer | 2 856,00 € ⚠ base TVA inconnue |
| Micro, boîte à lumière et mire, poids de contrôle, chronomètre, thermo-hygromètre, coque et support | à choisir | à confirmer (6 lignes) |
| **Investissement initial** | | **4 067,31 € HT · 4 880,78 € TTC** (6 lignes non chiffrées) |

### B — Premium Box

La version à proposer aux hôtels, centres de longévité et cabinets partenaires : A, plus la mousse sur mesure, l'identité visuelle, et le kit photo et salivaire du dentiste partenaire (variante B).

| Ajout par rapport à A | Prix HT estimé |
|---|---|
| Mousse PE sur mesure | 900,00 € (hypothèse) |
| Smile Lite MDP2 | 939,55 € (950 USD converti, frais d'import inclus) ⚠ prix hors UE |
| Plaque aluminium gravée, miroirs de photographie | à confirmer (2 lignes) |
| **Investissement initial** | **5 906,86 € HT · 7 088,24 € TTC** (8 lignes non chiffrées) |

### C — Advanced Lab

B, plus les appareils japonais qui servent de référence aux critères publiés de l'hypofonction orale, et SillHa. **Uniquement en recherche déclarée, ou après marquage CE** (annexe A1). Le scanner imposé par le Prescale II fait de C un **poste fixe** ou une deuxième valise, pas une box mobile.

| Ajout par rapport à B | Prix catalogue | Prix HT estimé (import inclus) |
|---|---|---|
| JMS TPM-02 | 168 000 JPY | 1 091,53 € |
| Life Mucus | 95 000 JPY | 617,23 € |
| GC GS-IIN et set de filtration | 27 300 + 3 360 JPY | 199,20 € |
| GC Dental Prescale II, kit de démarrage | 425 000 JPY | 2 761,30 € |
| Takei Kenkokun Handy II TKK3352 | 49 000 JPY | 318,36 € |
| ARKRAY SillHa, scanner du Prescale | à confirmer | à confirmer (2 lignes) |
| **Investissement initial** | | **10 894,48 € HT · 13 073,38 € TTC** (10 lignes non chiffrées) |

### Synthèse

| | A — Essential | B — Premium | C — Advanced |
|---|---|---|---|
| Investissement initial HT | 4 067,31 € | 5 906,86 € | 10 894,48 € |
| Investissement initial TTC | 4 880,78 € | 7 088,24 € | 13 073,38 € |
| Consommables HT par bilan (lignes chiffrées) | 0,54 € | 6,78 € | 21,99 € |
| Kit de consommables pour 30 bilans HT | 26,92 € | 328,62 € | 1 047,34 € |
| Total HT (investissement + kit de 30) | 4 094,23 € | 6 235,48 € | 11 941,82 € |
| Total TTC | 4 913,08 € | 7 482,58 € | 14 330,19 € |
| Lignes non chiffrées (équipements + consommables) | 20 | 22 | 24 |
| Poids estimé, valise chargée | ≈ 12,3 kg | ≈ 12,7 kg | à estimer (deux ensembles) |
| Encombrement | Peli 1560 : 561 × 455 × 265 mm | idem | Peli 1560 + poste fixe ou deuxième valise |
| Durée du bilan (estimation) | 43 min | 59 min | à mesurer |
| Maintenance annuelle | à renseigner | à renseigner | à renseigner |

## Coût réel d'un bilan

Formule du workbook : (investissement HT + un an de maintenance) ÷ N, plus les consommables HT par bilan, plus le temps opérateur. N est le nombre de bilans de la première année. Maintenance et temps opérateur valent zéro tant qu'ils ne sont pas saisis.

| Coût HT par bilan | 30 participants | 100 participants | 300 participants |
|---|---|---|---|
| A — Essential | 136,12 € | 41,21 € | 14,10 € |
| B — Premium | 203,68 € | 65,85 € | 26,47 € |
| C — Advanced | 385,14 € | 130,93 € | 58,30 € |

| Coût TTC par bilan | 30 | 100 | 300 |
|---|---|---|---|
| A — Essential | 163,34 € | 49,45 € | 16,92 € |
| B — Premium | 244,41 € | 79,02 € | 31,77 € |
| C — Advanced | 462,17 € | 157,12 € | 69,96 € |

**Comment lire ces chiffres.**
1. **Ce sont des minimums.** Les ballonnets IOPI, la gomme, les contenants, les gants et les étiquettes ne sont pas encore chiffrés. Le coût des consommables de la configuration A (0,54 €) n'est donc pas réaliste en l'état : seules les lingettes y figurent.
2. **L'amortissement domine.** À 30 bilans, l'investissement représente plus de 99 % du coût d'un bilan A ; à 300 bilans, environ 96 %.
3. **Le temps opérateur sera le premier poste** une fois saisi. À titre d'ordre de grandeur, et seulement à titre d'exemple : un coût horaire de X € ajoute X × 43 / 60 € par bilan en variante A.
4. **Le prix de vente n'est pas traité ici.** Il dépend du positionnement, du partage avec le dentiste partenaire et du cadre réglementaire retenu (A1).

## Business case : les questions à trancher avec les chiffres du pilote

| Question | Donnée nécessaire | Source |
|---|---|---|
| Combien de bilans par jour et par opérateur ? | Temps réel par bilan, temps d'installation et de nettoyage | Pilote (Pulse horodate chaque étape) |
| Quelle part revient au dentiste partenaire en variante B ? | Temps du dentiste, modèle de rémunération | Négociation, cadre déontologique (A1) |
| B vaut-il le surcoût par rapport à A ? | Valeur perçue du kit photo et salivaire ; taux d'orientation vers le dentiste | Pilote |
| Où se situe le seuil de rentabilité ? | Prix de vente, coût opérateur, volume annuel | Workbook + hypothèses commerciales |
| Faut-il une deuxième box ? | Nombre de lieux simultanés | Planning commercial |

## Ce que le budget ne couvre pas encore

- Assurance responsabilité civile professionnelle de l'opérateur et de la société (devis à demander).
- Avis juridique (A1) et, le cas échéant, frais d'une démarche d'investigation clinique.
- Collecte DASRI, si cette filière est retenue.
- Formation de l'opérateur.
- Développement de Pulse Dental : interne, hors budget matériel.
- Hébergement des données de santé : conformité HDS à vérifier.
