# Partie 10 — Architecture KŌMØ Pulse Dental

> Dossier KŌMØ OralScan Box V1 · version du 08/12/2026.
> Pulse Dental est un **module de PULSE**, pas une nouvelle application. Il reprend ce qui existe déjà en production (voir `PULSE_ARCHITECTURE.md`) : un protocole source unique et versionné, des étapes opérateur, des motifs de non-réalisation, des centres (`organizations`) en `production_enabled` ou `test_only`, et des codes participants pseudonymisés.
> Règle absolue : **aucun score de longévité dentaire validé**. Le rapport montre des mesures, leurs méthodes et leurs limites.

## 1. Principes

1. **Quatre provenances, jamais mélangées** : mesure objective, déclaration, observation visuelle, donnée d'un professionnel partenaire. Chaque valeur porte sa provenance, de la saisie jusqu'au PDF.
2. **Brut d'abord.** Toutes les répétitions sont stockées. La valeur affichée en découle par une règle versionnée.
3. **Repères seulement s'ils sont publiés et applicables.** Un repère est un objet de données : source, population, méthode, appareil. Il ne s'affiche que si la méthode et l'appareil du bilan correspondent aux siens.
4. **Protocole source unique.** Comme pour Motion (`pulse-v14-src/motion-protocol.mjs`), un fichier `pulse-v14-src/oralscan-protocol.mjs` décrit les étapes, consignes, bornes, durées et motifs. Le serveur en garde une copie générée, et le build échoue si les deux divergent. Identifiant `KOMO_ORALSCAN_V1`.
5. **Traçabilité.** Chaque mesure enregistre l'opérateur, le numéro de série de l'appareil, les lots des consommables, la version du protocole et celle de l'algorithme.

## 2. Fonctions

### Participant

| Fonction | Contenu V1 |
|---|---|
| Profil | Code pseudonyme, année de naissance, langue, centre de rattachement |
| Questionnaire | Sections A à D (partie 9), à remplir avant la visite par lien sécurisé ou sur place |
| Consentement | Consentements séparés : bilan, données de santé, photographies, enregistrement audio, recontact, recherche (si un projet est déclaré). Versionnés et révocables |
| Historique | Liste des bilans, avec la version du protocole de chacun |
| Résultats | Dental Passport en PDF et vue en ligne |
| Comparaison | Évolution d'une même mesure, **seulement à méthode, appareil et protocole identiques** ; sinon la courbe est interrompue et la raison est affichée |

### Opérateur

| Fonction | Contenu V1 |
|---|---|
| Création d'un bilan | Choix du centre, du participant et de la variante (A ou B) ; préparation des étiquettes |
| Check-list matériel | Inventaire de la valise, appareils présents, numéros de série, lots et péremptions, contrôle de la balance, piles |
| Saisie des mesures | Un écran par étape, avec consigne, minuteur, répétitions, unités, bornes de plausibilité ; motif obligatoire si l'étape n'est pas faite |
| Contrôle qualité | Statut par étape : `pass`, `review` ou `fail` ; écarts aux conditions préalables |
| Import des données | V1 : saisie manuelle (connectivité de l'IOPI et de la balance à confirmer) ; audio et photos capturés dans l'application |
| Photographies | Capture guidée par un gabarit de cadrage ; stockage dans Pulse uniquement ; variante B seulement |
| Génération du rapport | PDF après validation du contrôle qualité ; sections du dentiste signées par lui |

### Tableau de bord

| Carte | Contenu V1 | Provenance |
|---|---|---|
| Saliva Profile | Lectures du Saliva-Check Buffer (variante B), sinon « non réalisé » | Professionnel partenaire |
| Saliva Flow | Débit de repos et débit stimulé, méthode affichée | Objective |
| Oral Moisture | Sécheresse déclarée ; « mesure instrumentale prévue en V2 » | Déclarative |
| Tongue Pressure | Valeur maximale et 3 essais, kPa, appareil affiché | Objective |
| Oral Motor Performance | /pa/, /ta/, /ka/ par seconde, mention « méthode expérimentale » | Objective (expérimentale) |
| Masticatory Performance | SD-Hue de deux essais, écart entre essais, mention « méthode expérimentale » si l'analyse est faite par KŌMØ | Objective (expérimentale) |
| Bite Force | « prévu en V2 » | — |
| Historique et évolution | Courbes à méthode identique, avec les conditions de chaque bilan | Toutes |

## 3. Modèle de données

Le modèle s'appuie sur les tables existantes (`organizations`, `patients`, `assessments`, `pulse_operator_sessions`, `pulse_operator_steps`, `pulse_measurement_sets`). **Le schéma de production est à vérifier avant toute migration** : la table `pulse_measurement_sets` est référencée dans le dépôt, mais sa définition n'y figure pas.

```
assessments (existante)
  └─ pulse_operator_sessions (existante) — protocol_version = 'KOMO_ORALSCAN_V1@1.0.0'
       └─ pulse_operator_steps (existante) — step_code = 'oral.saliva_flow', 'oral.tongue_pressure', …
            └─ oral_observations (nouvelle) — une ligne par valeur
oral_reference_sets (nouvelle) — repères publiés
oral_media (nouvelle) — photos et audio, stockage privé
oral_device_registry (nouvelle) — appareils, numéros de série, étalonnages
oral_consumable_lots (nouvelle) — lots, péremptions
```

**`oral_observations`** — une valeur, avec sa provenance.

| Colonne | Type | Rôle |
|---|---|---|
| `id` | uuid | Clé |
| `operator_step_id` | uuid | Étape du bilan |
| `provenance` | enum `objective`, `declared`, `visual`, `partner_professional` | **Séparation des quatre types de données** |
| `measure_code` | texte | Par exemple `saliva_flow.unstimulated`, `tongue_pressure.max`, `odk.pa`, `chew.sd_hue` |
| `method_code` | texte | Par exemple `navazesh_spit_5min`, `saxon_2min`, `iopi_anterior_max`, `odk_mic_v0`, `huecheck_viewgum` |
| `repetition` | entier | 1, 2, 3… ; 0 pour une valeur dérivée |
| `value_num` / `value_text` | nombre / texte | Valeur |
| `unit` | texte | `g`, `mL/min`, `kPa`, `syll/s`, `sd_hue`… |
| `derived_rule` | texte | Règle de calcul de la valeur dérivée, versionnée (par exemple `max_of_3@1`) |
| `device_id` | uuid | Appareil (numéro de série, date d'étalonnage) |
| `consumable_lot_ids` | uuid[] | Lots utilisés |
| `algorithm_version` | texte | Pour l'audio et l'image |
| `experimental` | booléen | Vrai pour toute méthode non validée |
| `qc_status` | enum `pass`, `review`, `fail` | Contrôle qualité |
| `conditions` | jsonb | Conditions préalables et ambiance |
| `entered_by` | uuid | Opérateur ou professionnel |
| `professional_role` | texte | Rempli seulement pour `partner_professional` (par exemple `chirurgien_dentiste`) |
| `created_at` | horodatage | — |

**`oral_reference_sets`** — un repère publié.

| Colonne | Exemple |
|---|---|
| `measure_code` | `saliva_flow.unstimulated` |
| `method_code` | `navazesh_spit_5min` |
| `device_family` | `gravimetric` |
| `population` | « Critères ACR/EULAR 2016, contexte du syndrome de Sjögren » |
| `comparator`, `value`, `unit` | `<=`, 0,1, `mL/min` |
| `citation`, `url` | Référence complète [S12] |
| `applicable_display` | Vrai seulement si méthode et appareil correspondent |
| `wording_fr`, `wording_en` | Libellé non diagnostique validé |
| `validated_by`, `validated_at` | Dentiste partenaire et date |

**Règles d'affichage.**
- Un repère ne s'affiche que si `method_code` et `device_family` du bilan correspondent aux siens.
- Pour la pression linguale à l'IOPI, aucun repère n'est enregistré en V1 : celui de < 30 kPa est lié au JMS TPM [S19].
- Les valeurs `experimental` portent un bandeau dans l'application et dans le PDF.

**Sécurité.**
- Photos et audio dans un espace de stockage privé, accès par lien temporaire.
- Chiffrement en transit et au repos.
- Journal d'accès (la table `audit_events` existe déjà).
- Hébergement de données de santé : la conformité HDS de l'hébergeur est à vérifier (annexe A1).

## 4. Dental Passport (rapport PDF)

Format A4, typographie du site (Manrope, IBM Plex Mono), palette os, encre et signal. Les neuf sections suivent l'ordre du brief.

| # | Section | Contenu | Règles d'écriture |
|---|---|---|---|
| 1 | Présentation du participant | Code, année de naissance, centre, opérateur, professionnel partenaire le cas échéant | Aucun nom en clair si le PDF quitte Pulse |
| 2 | Date et conditions du bilan | Date, heure, variante, conditions préalables, écarts, ambiance | Les écarts sont affichés, pas cachés |
| 3 | Méthodes utilisées | Pour chaque mesure : méthode, appareil, version du protocole et de l'algorithme, références bibliographiques | Les méthodes expérimentales sont nommées comme telles |
| 4 | Résultats bruts | Toutes les répétitions, les valeurs retenues, les unités ; les déclarations dans un bloc séparé et titré « Ce que vous avez déclaré » | Pas de note, pas de couleur « bien » ou « mal » |
| 5 | Visualisations | Valeurs sur l'échelle de la mesure ; repère publié en filigrane seulement s'il est applicable, avec sa source | Pas de jauge globale |
| 6 | Comparaison avec les bilans précédents | Courbes à méthode identique ; variation brute et nombre de bilans | Pas de tendance tirée de moins de 3 points |
| 7 | Limites | Variabilité connue de chaque mesure, conditions du jour, méthodes non validées, absence d'examen dentaire | Section toujours présente, jamais repliée |
| 8 | Recommandations de suivi | Refaire le bilan à la même heure, à intervalle fixe ; habitudes générales issues de sources publiques citées | Non diagnostiques ; aucun traitement |
| 9 | Orientation | « Nous vous recommandons d'en parler à un chirurgien-dentiste » quand une règle validée s'applique, ou quand le participant le demande ; coordonnées du dentiste partenaire | Règles écrites et validées par le dentiste partenaire (A1) |

**Phrases interdites dans le PDF et dans l'application** : « diagnostic », « vous avez », « pathologie », « maladie », « âge dentaire », « score de longévité », « risque de… », « normal / anormal ». **Phrases utilisées** : « valeur mesurée », « repère publié pour… », « en dessous du repère publié par… pour… », « nous recommandons d'en parler à… ». La liste est contrôlée automatiquement au build du gabarit de rapport.

## 5. Indice expérimental (hors V1)

Un indice composite ne peut être étudié qu'**en recherche**, séparément du rapport. Il suppose :
- un protocole déclaré ;
- des données longitudinales ;
- des événements dentaires réels recueillis par des dentistes (perte de dents, soins) ;
- une analyse statistique préenregistrée ;
- une publication des limites.

Il n'apparaît dans le Dental Passport qu'après une validation scientifique documentée (partie 12, phase 3), et sous le nom d'indice expérimental tant qu'elle n'est pas faite.

## 6. Premier écran (phase 1, 30 jours)

L'écran « Nouveau bilan OralScan » de la console opérateur comprend :
- le choix du participant et de la variante ;
- la check-list matériel avec la saisie des numéros de série et des lots ;
- les 12 étapes dans l'ordre du protocole, avec leur durée prévue ;
- pour chaque étape, la saisie des répétitions et le motif de non-réalisation.

Il réutilise `pulse_operator_sessions` et `pulse_operator_steps`, avec `protocol_version = 'KOMO_ORALSCAN_V1@1.0.0-draft'`, dans un centre en `test_only` jusqu'à la validation du cadre (A1).
