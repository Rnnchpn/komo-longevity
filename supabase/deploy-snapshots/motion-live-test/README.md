# motion-live-test · source exacte déployée en production

Copie exacte de ce que la fonction Supabase `motion-live-test` exécute en production depuis le 13/12/2026
(version 34, déployée à 11:16 UTC, commit `bceb27e`).
La fonction déployée ne contient qu'une ligne : elle importe `index.ts` de ce dossier, depuis GitHub, au commit
indiqué dans le déploiement. `./protocol.ts` se résout dans le même dossier, au même commit.

Contenu : la version qui tournait en production (v33 = commit `0e1bf4f`, PR 277, protocole KOMO_MOTION_V4 4.0.0),
plus **seulement** le complément `video_gait`, c'est-à-dire l'analyse vidéo de la marche sur iPad à 3,2 m :

- `protocol.ts` régénéré par `scripts/motion-protocol-sync.mjs`, avec 143 lignes ajoutées (définition du
  complément) et aucune ligne retirée ;
- `index.ts` : les mesures du complément sont étiquetées `video_measurement`, avec `video_retained: false`.

Le correctif complet, appliqué à `0e1bf4f`, est dans `docs/marche-video/deploy/motion-live-test-v4-video_gait.patch`.

Volontairement **non inclus** : le retrait du parcours « Performance » côté serveur (PR 283 sur `main`), pas encore
déployé avant cette mise à jour. Il reste à déployer séparément.

## Empreintes

| Fichier | SHA-256 |
|---|---|
| `index.ts` | `06b1f6bb32d698b7bc2597d4b63c4534c7337121213094cae8e4023cff088c0a` |
| `protocol.ts` | `3077e390bc288b24ab03f38fc7ee8480caecf80f2af96797e333a8fd57ebd6ce` |

## Vérifications avant déploiement

- `node scripts/motion-protocol-sync.mjs --check` à `0e1bf4f` avec le correctif : PASS (31 étapes).
- Contrôles de `0e1bf4f` avec le correctif, tous PASS :
  - `pulse-longevity-v4-qa` ;
  - `pulse-consultation-ipad-qa-20261202` ;
  - `pulse-consultation-3d-qa-20261203`.
- `index.ts` est transpilé sans erreur (esbuild).
- La validation du serveur, sans modification, est exécutée sur des mesures produites par le moteur vidéo :
  - 3 jeux de mesures sont acceptés (repères au sol et taille, qualité bonne et acceptable) ;
  - 3 refus attendus : vitesse manquante, précision excessive, qualité inconnue.

## Retour en arrière

Redéployer la fonction `motion-live-test` (`verify_jwt: false`) avec ce seul fichier `index.ts` :

```ts
// KŌMØ motion-live-test v4.0.0 — source exacte du dépôt (commit 0e1bf4f, PR 277)
import "https://raw.githubusercontent.com/Rnnchpn/komo-longevity/0e1bf4fdec67ec14abc19e1bc15539099a94a10b/supabase/functions/motion-live-test/index.ts";
```

Les mesures `video_gait` déjà enregistrées restent dans les dossiers. Les pages qui ne connaissent pas ce
complément les ignorent.
