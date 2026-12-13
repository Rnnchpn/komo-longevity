# KŌMØ Réseau · bilan délégué, revue à distance et visio

07/12/2026 · Pour le réseau de centres de longévité de Xavier Bélanger (« Cercle Paris », orthographe à confirmer), et pour tout réseau de centres partenaires.

## L’idée

La valise KŌMØ se franchise. Dans chaque centre, **un opérateur formé et certifié** réalise le bilan standard avec la valise. Renan ne fait plus les exercices : il est **référent KŌMØ**. Il revoit chaque bilan à distance, voit le patient en visio depuis son téléphone ou son ordinateur, puis décide :

- **valider** : le rapport peut être remis au patient ;
- **demander une reprise** : l’opérateur refait les étapes cochées ;
- **orienter vers un médecin**.

Le propriétaire du réseau (Xavier) suit chaque centre avec des indicateurs agrégés, sans jamais voir un dossier patient.

Le bilan standard est le parcours **« KŌMØ 20 »** du protocole KŌMØ Motion v3.0.0 : 7 étapes, ≈ 20 min, sans HumanTrak ni sauts, ce qui le fait tenir dans une valise. Le parcours « Longévité locomotrice » (13 étapes, 75 à 90 min) reste la consultation complète de Renan. Les autres documents :

| Document | Contenu | Source |
|---|---|---|
| [MANUEL_OPERATEUR.md](MANUEL_OPERATEUR.md) | Déroulé, sécurité, chaque étape (installation, phrase à dire, réalisation, saisie) | Généré depuis le protocole |
| [VALISE.md](VALISE.md) | Matériel, ce que le centre fournit, stations, contrôle quotidien | Généré depuis le protocole |
| [CERTIFICATION.md](CERTIFICATION.md) | Programme de certification des opérateurs | Rédigé |
| [plan-affaires/index.html](plan-affaires/index.html) | Plan d’affaires « KŌMØ 20 » : bilan de 20 minutes, 20 valises, visio en option, simulateur sur 36 mois | Modèle testé (`node --test scripts/network-business-qa.mjs`) |

Pour régénérer après un changement de protocole : `node scripts/network-franchise-docs.mjs`. Un test échoue si les documents ne sont plus à jour.

## Le bilan de 20 minutes (KŌMØ 20)

Le plan d’affaires du 07/12/2026 vise un bilan plus court, vendu au plus grand nombre : 7 étapes du parcours ci-dessus (masse et taille, lever de chaise, appui sur un pied, préhension, extension du genou, marche 4 m), environ 20 minutes, questionnaire rempli avant la visite. La visio avec le référent devient une option payante ; la revue à distance reste un contrôle qualité de chaque bilan. Le parcours `komo20` est dans le protocole, sa copie serveur, la consultation iPad (essais DynaMo raccourcis, textes d’installation propres au parcours), le rapport et le standard du réseau (migration, contrôle de valise V2 sans la photographie posturale). La fonction serveur `motion-live-test` doit être redéployée pour qu’une consultation puisse le choisir : changement de production, à décider.

## Qui fait quoi

| Rôle | Où | Peut | Ne peut pas |
|---|---|---|---|
| **Opérateur** (membre d’un centre) | `/consultation/` pour le bilan, `/reseau/` (Centre) pour le reste | Contrôler la valise du jour, transmettre **ses** bilans, rejoindre la visio, voir les décisions | Transmettre sans certification valide, sans contrôle de valise du jour ou sans attestation ; voir les autres centres |
| **Référent KŌMØ** (Renan) | `/reseau/` (Revue, Opérateurs) | Ouvrir les dossiers transmis, appeler le centre en visio, décider, inscrire, certifier ou suspendre les opérateurs | Voir un bilan non transmis ; modifier une mesure |
| **Propriétaire du réseau** (Xavier) | `/reseau/` (Réseau) | Voir par centre : valises, contrôles, opérateurs, bilans, décisions, délai de revue | Voir un nom, un dossier ou une valeur de mesure |

Un réseau peut avoir **plusieurs référents**. Ce sera nécessaire à 15 centres. Exemple : 15 centres × 3 bilans par jour = 45 revues par jour, au-delà de ce qu’une seule personne peut absorber avec une visio par bilan.

## Le circuit d’un bilan

1. **Contrôle de la valise** (8 points), dans PULSE Réseau, avant le premier bilan du jour.
2. **Bilan** dans la consultation iPad existante, parcours « KŌMØ 20 » : consentement et questionnaire sur le téléphone du client (QR code), questions de sécurité, 3 stations.
3. **Transmission** au référent par l’opérateur qui a fait le bilan. La base de données refuse la transmission si l’une de ces conditions manque :
   - bilan terminé ;
   - parcours standard du réseau et version actuelle du protocole ;
   - sécurité confirmée ;
   - attestation d’information du patient (revue à distance et visio sans enregistrement) ;
   - opérateur inscrit et non suspendu, avec une certification valide et à jour (ou en formation, et alors bilan « supervisé ») ;
   - contrôle de valise conforme le jour du bilan, fait avant la fin du bilan.
4. **Revue** par le référent. Chaque ouverture du dossier est journalisée. Le dossier contient :
   - l’identité ;
   - les mesures par station ;
   - les mesures à vérifier (cohérence, écarts gauche/droite, étapes non réalisées et leur motif) ;
   - l’origine de chaque valeur (confirmée par VALD ou saisie) ;
   - le questionnaire.
5. **Visio** : le référent appelle, le centre voit « Rejoindre la visio » sur le bilan, l’iPad est face au patient. Le centre peut passer à la caméra arrière pour montrer un mouvement.
6. **Décision.** Une reprise ne peut être retransmise qu’une fois **chaque** étape demandée refaite après la décision ; la base le vérifie. Un bilan supervisé validé compte pour la certification de l’opérateur.

## Ce qui est construit

| Élément | Fichier | Statut |
|---|---|---|
| Tables, fonctions, droits, journal | `supabase/migrations/20261207120000_network_delegated_bilan.sql` | **PROPOSÉ, non appliqué** sur Supabase |
| Tests de la base (73 contrôles) | `supabase/tests/network_*.sql`, `scripts/network-db-test.sh` | TESTÉ sur PostgreSQL 16 jetable |
| Règles du bilan, valise, certification | `pulse-v14-src/reseau/network-model.mjs` | TESTÉ (`node --test scripts/network-bilan-qa.mjs`) |
| Page Réseau (centre, revue, opérateurs, réseau) | `pulse-v14-src/reseau/` | TESTÉ de bout en bout (`scripts/network-e2e.mjs`), compilation complète du site OK |
| Visio WebRTC | `pulse-v14-src/reseau/visio.mjs` | TESTÉ entre deux navigateurs (caméras simulées) |
| Manuel, fiche valise | `docs/reseau/`, `scripts/network-franchise-docs.mjs` | Générés |

Principes de la base de données :

- Aucune table existante n’est modifiée.
- Les nouvelles tables ont la RLS activée sans aucune politique : rien n’est lisible directement depuis le navigateur.
- Tout passe par 14 fonctions `SECURITY DEFINER`, exécutables seulement par un utilisateur connecté, qui vérifient elles-mêmes le rôle.
- Le journal (`network_review_events`) ne peut être ni modifié ni effacé.

Pour lancer les tests :

```bash
# base jetable, jamais Supabase
NETWORK_TEST_DATABASE_URL=postgres://… scripts/network-db-test.sh
node --test scripts/network-bilan-qa.mjs
NETWORK_E2E_DATABASE_URL=postgres://…/base_vide node scripts/network-e2e.mjs
```

## Visio

- **Pair à pair (WebRTC).** Image et son sont chiffrés (DTLS-SRTP), ne passent par aucun serveur KŌMØ et ne sont **jamais enregistrés**.
- **Signalisation.** Seuls les messages de connexion transitent par la base. Ils ne contiennent pas de donnée patient, mais contiennent les adresses IP des appareils. Ils sont **effacés à la fin de l’appel**, et l’appel est limité à 600 messages.
- **Aucun service tiers ni abonnement.** Le seul service externe est un serveur STUN public (Cloudflare), qui sert à découvrir l’adresse réseau des appareils.
- **Limite connue.** Sans serveur TURN, la connexion directe peut échouer derrière certains réseaux d’entreprise ou d’hôpital. La page affiche alors « Connexion impossible ». Voir les décisions.

## Positionnement réglementaire (à faire valider)

Ces points sont des hypothèses de travail, à valider par un juriste et le DPO. Ce ne sont pas des affirmations de conformité.

- **Bilan fonctionnel de prévention, non diagnostique.** L’opérateur mesure et n’interprète pas. Les signalements de l’application portent sur la qualité et la complétude des mesures, jamais sur un diagnostic.
- **La revue du référent est une « revue à distance » avec restitution en visio, pas une téléconsultation.** Tout signal médical conduit à « Orienter vers un médecin ». Si le référent est un médecin et pose un acte médical, le cadre change : à décider.
- **Données de santé.**
  - Les centres partenaires démarrent en `test_only` : uniquement des dossiers fictifs, verrou déjà imposé par la consultation.
  - Avant un vrai patient :
    - hébergement HDS ;
    - contrat de sous-traitance entre les centres et KŌMØ (rôles responsable de traitement / sous-traitant à fixer) ;
    - registre des traitements ;
    - AIPD probable (données de santé, réseau de 15 centres) ;
    - passage du centre en `production_enabled` après audit.
- **Information du patient.** Le consentement actuel (KOMO_CONSENT_V2) ne mentionne ni la revue à distance, ni la visio, ni le partage au sein du réseau. Il décrit une photo « de profil » alors que le parcours en prend trois. En attendant sa mise à jour, l’opérateur atteste l’information à chaque transmission.
- **Cloisonnement.**
  - Le propriétaire du réseau ne voit que des agrégats.
  - Le référent ne voit que les bilans transmis à son réseau.
  - Un opérateur ne voit que son centre, et les mesures de ses propres bilans seulement.

## Mise en service (chaque étape attend le feu vert du fondateur)

1. Relire et appliquer la migration, d’abord sur une **branche Supabase**, puis lancer les advisors sécurité et performance.
2. Créer le réseau et y rattacher les centres (modèle ci-dessous, identifiants à remplacer).
3. Déployer le front : la page sera servie à `pulse.komolongevity.com/reseau/`.
4. Former les opérateurs ([CERTIFICATION.md](CERTIFICATION.md)), les inscrire dans PULSE Réseau, faire les bilans supervisés **sur dossiers fictifs**.
5. Données réelles : seulement après les points réglementaires ci-dessus.

```sql
-- MODÈLE, à relire : identifiants à remplacer, organisations et comptes déjà créés dans PULSE.
insert into public.care_networks (slug, name) values ('cercle-paris', 'Cercle Paris') returning id;
insert into public.care_network_centers (network_id, organization_id) values ('<réseau>', '<organisation du centre>');
insert into public.care_network_members (network_id, user_id, role) values
  ('<réseau>', '<compte de Renan>', 'referent'),
  ('<réseau>', '<compte de Xavier>', 'owner');
insert into public.device_kits (organization_id, kit_code, display_name, status)
  values ('<organisation du centre>', 'VALISE-01', 'Valise <centre>', 'active');
```

## Décisions à prendre

1. **Appliquer la migration** sur KOMO Pulse (après revue, sur une branche d’abord).
2. **Remise du rapport.** Aujourd’hui, rien n’empêche un centre du réseau de remettre le rapport depuis la consultation **avant** la validation du référent. Pour la rendre impossible, il faut modifier la fonction serveur `motion-live-test`, ce qui est un changement de production.
3. **Serveur TURN** pour fiabiliser la visio, par exemple Cloudflare Calls TURN. Il demande une clé côté serveur et des identifiants temporaires distribués par une fonction.
4. **Texte du consentement.** Il doit couvrir la revue à distance, la visio, le réseau et les trois vues posturales, et il faut fixer qui est responsable du traitement.
5. **Hébergement HDS, contrat de sous-traitance, AIPD** avant tout patient réel.
6. **Certification** : nombre de bilans supervisés (5 par défaut), durée (12 mois), et faut-il de nouveaux bilans supervisés à chaque nouvelle version du protocole ? Aujourd’hui la recertification ne les exige pas.
7. **Référents supplémentaires** et **délai de revue cible**, par exemple sous 24 h ou pendant la présence du patient.
8. **Nom exact du réseau.**
