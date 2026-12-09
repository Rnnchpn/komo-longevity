# PULSE — architecture de référence (21 novembre 2026)

Ce fichier décrit ce qui est réellement en production. Il remplace les notes « Online » archivées dans `docs/archive/motion-online-2026/`.

## Une seule application

| Couche | Emplacement | Rôle |
| --- | --- | --- |
| Application PULSE | `pulse-v14-src/` → `site/pulse-v14/` | Servie sur pulse.komolongevity.com (réécriture `middleware.js` et `vercel.json`). |
| Console de consultation | `pulse-v14-src/consultation/` | **Seule console** (iPad) : dossier, consentement, tests, questionnaires, rapport. L'ancienne console ordinateur et la caméra iPhone ont été retirées le 10/12/2026. |
| Questionnaires | `pulse-v14-src/motion-engine/intake-model.mjs` | Modèle des questionnaires (le suivi de pose iPhone et la voix ont été retirés avec l'ancienne console). |
| Protocole | `pulse-v14-src/motion-protocol.mjs` | **Source unique** : parcours, étapes, consignes, bornes, motifs de non-réalisation. |
| Serveur | `supabase/functions/motion-live-test/` | `index.ts` + `protocol.ts` (copie générée du protocole). |

PULSE v12 et v13 ne sont plus publiées : `scripts/pulse-retire-legacy-generations.mjs` retire leurs dossiers du build et `vercel.json` redirige `/pulse-v12/*` et `/pulse-v13/*` vers pulse.komolongevity.com. `pulse-app/` et `pulse-v13-src/` restent des entrées de la chaîne de build, car des passes du site public en dépendent. Leur suppression complète demande un chantier dédié.

## Protocole KŌMØ Longévité (v4.0.0, 10/12/2026)

- Identifiant `KOMO_MOTION_V4`, version `4.0.0`, mode `TRACKS`.
- **Parcours Longévité** (standard, ≈ 90 min, 16 tests) : bilan sanguin, tension et fréquence cardiaque, composition corporelle et tour de taille, peau VISIA, posture et équilibre HumanTrak (appui sur un pied, semi-tandem, tandem), cheville et squat HumanTrak, préhension DynaMo, 5 levers de chaise, marche 4 m (habituelle et rapide), Timed Up and Go, marche 3D HumanTrak, lever de chaise 30 s.
- **Option Performance** (≈ 60 min) : DynaMo complet, plateformes ForceDecks (sauts), mobilité HumanTrak.
- Parcours retirés (`retired:true`) : « Complet » et « Longévité locomotrice ». Étapes retirées (`tracks:[]`) : Quiet Stand yeux ouverts et fermés, Sit to Stand sur plateformes, photographie posturale 3 vues. Elles restent décrites pour relire les anciens dossiers ; un dossier s'affiche avec les tests figés à sa préparation (`progress.protocol.test_order`).
- Consentement `KOMO_CONSENT_V3` : ajoute l'accord pour les photos VISIA (`skin`). Le serveur accepte encore un consentement V2 pendant la transition.
- Chaque résultat porte `protocol` et `protocol_version`. Un test non réalisé exige un motif : `safety`, `pain`, `refusal`, `device_unavailable`, `technical_error` ou `other`.

Pour modifier le protocole :

1. Éditer `pulse-v14-src/motion-protocol.mjs`.
2. Lancer `node scripts/motion-protocol-sync.mjs`.
3. Déployer `motion-live-test` avec `index.ts` et `protocol.ts`.

Le build échoue si la copie serveur diverge de la source.

## Version du front

Toutes les références locales portent la même étiquette `?v=`. Pour la changer : `node scripts/pulse-v14-release.mjs AAAAMMJJ-libelle`. Le contrôle `scripts/pulse-v14-standard-qa.mjs` refuse :

- une étiquette multiple ;
- un fichier orphelin ;
- une référence cassée ;
- toute trace de l'offre à distance retirée.

## Centres (`organizations`)

| Centre | Statut des données | Usage |
| --- | --- | --- |
| KŌMØ Beausoleil — Clinique HIRO | `production_enabled` | Consultations réelles pseudonymisées (code HIRO-AAMMJJ-NN, année de naissance). |
| KŌMØ Cannes | `test_only` | Démonstration et répétition. À passer en `production_enabled` le jour des consultations réelles à la Maison Epigenetic. |
| Komo Clinic, Myodev, KOMO LONGEVITY, Lily of the Valley — TEST | archivés | Anciens centres de test (réversible). |

## Fonctions serveur

- **Utilisées par PULSE :**
  - `motion-live-test` : consultation, caméra, résultats, questionnaire, historique.
  - `professional-patient` : création de dossier.
- **Autres applications :** `world-card`, `world-admin`, `gstaad-state`, `command-state`, `pulse-notify` (API), `myocare-webhook` (partenaire, signé HMAC).
- **Ancienne offre à distance**, à désactiver une fois le lien Stripe coupé : `motion-online-guest`, `motion-online-dossier`, `motion-online-operator`, `motion-online-stripe-dossier`, `motion-200-intake`.
- **Ancienne PULSE v12**, inertes car elles exigent un JWT et ne sont plus appelées : `admin-*`, `center-*`, `professional-admin`, `professional-dashboard`, `professional-application`, `patient-intake`, `motion-journey-status`, `komo-operator-*`, `myocare-admin`, `privacy-*`, `pulse-config-health`, `temp-check`, `komo-founder-run-v1`. `komo-openai-health-v1` est déjà désactivée (HTTP 410).
