# KŌMØ Skin Intelligence — standalone

Application web indépendante de Pulse, conçue pour iPad et navigateur desktop.

## V1
- Trois vues guidées : face, profil gauche, profil droit.
- Import photo ou capture via caméra de l'appareil.
- Consentement explicite avant analyse.
- Contrôle local de résolution, luminance et écrêtage.
- Repérage facial via MediaPipe Face Landmarker.
- Rapport imprimable depuis le navigateur.
- Images conservées uniquement en mémoire navigateur et révoquées à la fermeture/réinitialisation.

## Déploiement
Projet Vercel séparé, avec le répertoire racine `skin-intelligence-app`. Aucun lien applicatif avec Pulse et aucune dépendance à son authentification ou à sa base de données.

Le déploiement Vercel est déclenché par un commit sur la branche `skin-intelligence-standalone-v1`.

## Limites scientifiques
Le module ne mesure pas l'hydratation, le sébum, la profondeur des rides, les pores ou les lésions. Il ne génère pas de score dermatologique et ne constitue pas un dispositif médical. Les descripteurs sont exploratoires et sensibles à l'éclairage, à la caméra, à la distance et au phototype. MediaPipe fournit des repères géométriques, pas une classification dermatologique.

## Données et confidentialité
Aucun transfert d'image vers une API métier n'est implémenté. Le chargement initial de MediaPipe et du modèle s'effectue depuis des CDN publics ; les images de la séance ne sont pas envoyées à ces fournisseurs. Ne pas utiliser avec des photographies identifiantes en conditions réelles avant validation de la politique de confidentialité, de l'hébergement et des mesures de sécurité.
