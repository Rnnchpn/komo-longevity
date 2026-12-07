# Certification des opérateurs du réseau

07/12/2026 · S’applique à tout opérateur qui réalise le bilan standard (« Longévité locomotrice ») dans un centre du réseau. Les nombres sont réglés par réseau dans PULSE : bilans supervisés (`supervised_bilans_required`, 5 par défaut) et durée de validité (`certification_months`, 12 par défaut).

## Les étapes

| Étape | Qui | Dans PULSE Réseau |
|---|---|---|
| 1. Prérequis : membre actif d’un centre du réseau, compte PULSE personnel (jamais partagé) | Centre | — |
| 2. Formation théorique : [manuel de l’opérateur](MANUEL_OPERATEUR.md), [fiche de la valise](VALISE.md), questions de sécurité et conduite à tenir | Opérateur | — |
| 3. Formation pratique : installation de la valise, chaque étape sur un collègue, saisie dans la consultation, contrôle quotidien | Référent ou formateur désigné | — |
| 4. Inscription | Référent | Opérateurs › **Inscrire** → « En formation » |
| 5. Bilans supervisés, **sur dossiers fictifs** tant que le centre est en test | Opérateur | Chaque bilan transmis porte la mention « Supervisé » ; le référent le revoit en détail |
| 6. Certification, possible une fois le nombre de bilans supervisés **validés** atteint | Référent | Opérateurs › **Certifier** (bouton inactif avant) |
| 7. Maintien : chaque bilan reste revu à distance par le référent | Référent | Revue |
| 8. Recertification : à l’échéance, ou à chaque nouvelle version du protocole | Référent | Opérateurs › **Recertifier** |

## Règles appliquées par PULSE

- Seul un bilan supervisé **validé** compte. Une reprise ou une orientation ne compte pas. Après une reprise, le bilan retransmis puis validé compte une fois.
- **Statuts qui empêchent toute transmission :**
  - non inscrit ;
  - suspendu ;
  - certification expirée ;
  - certification obtenue sur une version antérieure du protocole.
- Un opérateur en formation peut transmettre : ses bilans sont marqués « supervisés ».
- La certification est liée au parcours et à la version du protocole en vigueur au moment où elle est donnée.
- Toutes ces actions sont tracées dans le journal du réseau, qui est non modifiable : inscription, certification, suspension, décisions.

## Suspension

Le référent suspend sans délai en cas de :

- incident de sécurité ;
- mesure saisie sans avoir été réalisée ;
- écart répété au protocole ;
- compte partagé.

Il peut aussi suspendre si les reprises se répètent sur les mêmes étapes. Une suspension bloque toute transmission. L’opérateur peut être réinscrit en formation (Opérateurs › **Réinscrire**) et repasse alors par les bilans supervisés.

## Suivi de la qualité

Indicateurs à suivre par centre et par opérateur :

- part des bilans validés du premier coup ;
- reprises par étape ;
- mesures signalées comme peu plausibles ;
- étapes confirmées par la synchronisation VALD plutôt que saisies ;
- jours avec un contrôle de valise conforme ;
- délai de revue.

Le tableau de bord du réseau en affiche déjà une partie par centre (`/reseau/`, onglet Réseau).

## Décisions ouvertes

- Nombre de bilans supervisés et durée de validité pour le réseau.
- Faut-il de nouveaux bilans supervisés à chaque version du protocole ? Aujourd’hui, la recertification ne les exige pas.
- Profil requis des opérateurs : professionnel de santé, de l’activité physique adaptée ou autre.
- Qui forme : le référent seul, ou des formateurs certifiés par centre.
