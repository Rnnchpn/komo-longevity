# Parties 1 et 2 — Executive Summary et présentation de KŌMØ OralScan

> Dossier KŌMØ OralScan Box V1 · version du 08/12/2026.

## Partie 1 — Executive Summary

**Le projet.** KŌMØ OralScan Box est une valise d'évaluation fonctionnelle de la santé orale, transportable par une personne. Elle sert de base à un premier prototype à Paris. Elle assemble des appareils du commerce, un protocole KŌMØ de 12 étapes et un module PULSE, Pulse Dental, qui produit un « Dental Passport ». Elle mesure des **fonctions**, pas des maladies. Elle ne pose aucun diagnostic et ne calcule aucun score de longévité.

**Ce que la recherche a établi.**
1. **Les appareils de référence des critères publiés sont japonais**, et aucun n'a été trouvé avec un marquage CE ou un distributeur européen : JMS TPM-02 (pression linguale), Takei Kenkokun Handy (diadococinésie), Life Mucus (humidité buccale), GC GS-IIN (mastication), JMS OBM-01 et GC Prescale II (force de morsure). Ces critères sont ceux de Minakuchi 2018 [S19]. La V1 est donc construite sur ce qui se vend en Europe ; les appareils japonais passent en V2 ou en recherche déclarée.
2. **La référence ARKRAY SillHa LH-4912 n'a pas été retrouvée.** Les sources citent ST-4910 et LH-4920. La page européenne indique que le système n'est pas disponible partout, et au Japon il est présenté comme réservé à la recherche. On demande un devis et un statut écrit.
3. **Le GC Saliva-Check Buffer est vendu en France** (98,90 € HT les 20 tests [S08]), mais sa notice le réserve à un **professionnel dentaire** [S10]. Il est donc réalisé par le dentiste partenaire.
4. **L'IOPI Pro est l'option réaliste pour la pression linguale** : il figure comme dispositif de classe I sur une fiche liée à EUDAMED [S17] (environ 2 856 € chez un revendeur espagnol). On attend sa déclaration de conformité et un devis. Les seuils publiés pour le JMS (< 30 kPa) ne s'appliquent pas à l'IOPI.
5. **La gomme bicolore (Hue-Check Gum) remplace la granulométrie en V1.** Elle mesure le mélange et non la fragmentation ; elle est disponible sur demande motivée [S26]. La granulométrie devient un module de recherche V2.
6. **Le risque principal est juridique.** L'art dentaire inclut la **prévention** (CSP, L4141-1), et l'exercice illégal est puni de deux ans d'emprisonnement et de 30 000 € d'amende (L4161-5) [S43]. Une mention « non médical » ne protège pas. L'opérateur ne doit rien introduire dans la bouche ni rien interpréter cliniquement. Le partage des actes doit être validé par un avocat avant tout bilan (annexe A1).

**Recommandation.** Lancer la **configuration A (Essential)** comme prototype. Le pilote démarre **en variante B, en cabinet partenaire**, tant que l'avis juridique n'est pas reçu. On ne commande la mousse définitive qu'après le pilote, comme vous l'avez demandé.

**Chiffres clés** (workbook ; estimations, pas des devis ; minimums connus) :

| | A — Essential | B — Premium | C — Advanced |
|---|---|---|---|
| Investissement initial HT | 4 067 € | 5 907 € | 10 894 € |
| Coût HT par bilan, 30 / 100 / 300 participants | 136 € / 41 € / 14 € | 204 € / 66 € / 26 € | 385 € / 131 € / 58 € |
| Lignes encore non chiffrées | 20 | 22 | 24 |

Ces coûts excluent le temps opérateur et la maintenance, et 20 à 24 lignes restent à chiffrer.

**Prochaines décisions** (partie 12) :
- **18/12/2026** : demandes de devis et questions juridiques envoyées.
- **15/01/2027** : prototype assemblé, premier écran Pulse Dental, décision de pilote.
- **15/03/2027** : fin du pilote, reproductibilité de chaque mesure, mousse définitive.

## Partie 2 — Présentation de KŌMØ OralScan

### Positionnement

*Portable Oral Function & Dental Longevity Assessment Laboratory.* Sur la page publique komolongevity.com/dental : « Long live your teeth with Komo ».

KŌMØ OralScan documente dans le temps, avec un protocole standardisé, des **fonctions** de la bouche : salive, langue, motricité, mastication. Le participant repart avec des mesures datées, comparables d'un bilan à l'autre, et avec une orientation vers un chirurgien-dentiste quand c'est utile. Le dentiste partenaire garde seul l'examen, le diagnostic et le soin.

### Pourquoi la fonction orale

- Au Japon, la Société de gérodontologie a proposé un ensemble de critères de « l'hypofonction orale » : hygiène, sécheresse, force occlusale, motricité langue-lèvres, pression linguale, mastication, déglutition. L'hypofonction est retenue quand au moins 3 critères sur 7 sont présents (Minakuchi 2018) [S19].
- Dans la cohorte de Kashiwa (2 011 personnes de 65 ans et plus), la « fragilité orale » était associée à un risque plus élevé de fragilité physique, de sarcopénie, de dépendance et de mortalité (Tanaka 2018) [S47]. C'est une **association observée** dans une population âgée japonaise, **pas une preuve** que mesurer ces fonctions allonge la vie.
- La campagne japonaise « 8020 » (garder 20 dents à 80 ans) a atteint son objectif de 50 % en 2016 [S48].

Ces travaux justifient de **mesurer et de suivre**. Ils ne justifient aucun seuil appliqué à une autre population, ni aucun score.

### Ce que mesure la V1

| Module | V1 | Méthode | Qui |
|---|---|---|---|
| S01 Analyse salivaire | Variante B | GC Saliva-Check Buffer | Dentiste |
| S02 Débit salivaire | Oui | Pesée : Navazesh (repos), Saxon (stimulé) | Opérateur (participant) |
| S03 Pression linguale | Oui, sous réserve | IOPI Pro | Opérateur (participant), selon la notice |
| S04 Motricité oro-linguale | Oui, expérimental | Micro + tablette, comptage KŌMØ non validé | Opérateur |
| S05 Humidité buccale | Déclaratif | Questionnaire ; mesure en V2 | — |
| S06 Mastication | Oui, expérimental | Hue-Check Gum + photo standardisée | Opérateur (participant) |
| S07 Force de morsure | V2 | — | Dentiste, en V2 |
| S08 Photographie | Variante B | Smile Lite MDP2, sans analyse automatique | Dentiste |
| S09 Questionnaire | Oui | iPad, Pulse Dental | Opérateur |

### Où et comment

- **Lieux visés par le brief** : domicile, hôtel, centre de longévité, cabinet partenaire, studio KŌMØ. Le **pilote** commence en cabinet partenaire.
- **Format** : une valise rigide (Peli 1560, 561 × 455 × 265 mm, environ 12,7 kg chargée selon l'estimation), installée en moins de 15 minutes. Bilan de 35 à 45 minutes en variante A, environ une heure en variante B (estimations à mesurer).
- **Données** : PULSE, avec les quatre provenances séparées (mesure, déclaration, observation visuelle, professionnel), des repères publiés affichés seulement quand ils s'appliquent, et aucun score.

### Ce que KŌMØ OralScan n'est pas

- Pas un examen dentaire, pas un dépistage de carie ou de maladie parodontale.
- Pas un score de longévité dentaire : un indice expérimental ne pourrait être étudié qu'en recherche (partie 10).
- Pas un dispositif médical KŌMØ : aucune finalité médicale n'est revendiquée. Toute évolution vers une interprétation automatique suppose une qualification réglementaire préalable (A1).

### Organisation du dossier

| Partie | Fichier |
|---|---|
| 1–2 | `01-executive-summary-et-presentation.md` (ce fichier) |
| 3–5 | `03-appareils-fournisseurs-achats.md` |
| 6 | `06-consommables.md` |
| 7–8 | `07-valise.md` + plans dans `../box/` |
| 9 | `09-protocole.md` |
| 10 | `10-pulse-dental.md` |
| 11 | `11-budget.md` + `../KOMO_OralScan_Workbook_V1.xlsx` |
| 12 | `12-feuille-de-route.md` |
| Annexes | `../annexes/A1-cadre-reglementaire.md`, `A2-checklists.md`, `A3-fournisseurs-et-emails.md` |
| Sources | `../sources.md` |
