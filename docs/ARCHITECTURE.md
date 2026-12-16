# MEETLY 2.0 — architecture cible

## Principes

- Conserver l'application Expo existante comme référence fonctionnelle, puis migrer ses écrans progressivement.
- Reconstruire le backend dans un monolithe modulaire NestJS avant d'envisager des microservices.
- PostgreSQL est la source de vérité transactionnelle.
- Redis ne stocke que des données éphémères/cache/coordination ; les messages et relations durables restent en PostgreSQL.
- Les autorisations sont vérifiées côté serveur à chaque accès.
- Les médias privés utilisent des URL temporaires et limitées.
- Les flux médias temps réel sont séparés des API métier.
- Environnements, migrations, sauvegardes, observabilité et tests sont définis avant production.

## Stack retenue

| Couche | Technologie | Responsabilité |
|---|---|---|
| Mobile | Expo / React Native | Android/iOS, UI, navigation et APIs natives |
| Backend | NestJS / TypeScript sur Render | API REST, WebSocket, règles métier et autorisations |
| Base | Neon PostgreSQL + Prisma | Données durables, contraintes et migrations |
| Cache | Upstash Redis via TLS | Cache, rate limiting, présence et coordination éphémère |
| Appels/live interactif | LiveKit Cloud | WebRTC/SFU, rooms et flux audio/vidéo |
| Fichiers | Cloudflare R2 | Images, avatars, pièces jointes et objets privés |
| Vidéo à la demande | Cloudflare Stream | Upload, encodage et lecture adaptative |
| Push | Expo Notifications / APNs / FCM | Notifications mobiles et réveil des parcours |
| Observabilité | Logs structurés, erreurs, métriques et traces | Diagnostic, alertes et mesure de fiabilité |

Aucun service tiers n'est considéré connecté sur la seule base d'une dépendance ou d'une variable d'environnement. La disponibilité régionale, les coûts et la latence depuis Kinshasa doivent être mesurés avant les choix de production.

## Modules backend

1. Auth et sessions : inscription, connexion, refresh, révocation, appareils et OAuth.
2. Users / Profiles : profil, paramètres, visibilité et préférences.
3. Social Graph : relations, abonnements, amis et blocages.
4. Content : publications, commentaires, réactions, favoris, hashtags et feed.
5. Stories : publication, vues, audience et expiration.
6. Short Video : catalogue, lecture, interactions, suivi et recommandations.
7. Messaging : conversations privées/groupes, messages, reçus et pièces jointes.
8. Calls : cycle de vie, invitations, participants, autorisations et webhooks.
9. Live : hôtes, intervenants, spectateurs, modération et fin de session.
10. Media : upload, métadonnées, accès, suppression et nettoyage.
11. Notifications : tokens appareil, préférences, envoi, reçus et retries.
12. Presence : heartbeat, statut éphémère et synchronisation.
13. Search : comptes et contenus autorisés.
14. Moderation / Reports : signalements, blocages, sanctions et audit.
15. Admin / Analytics : opérations contrôlées et métriques agrégées.

## Flux critiques

### Authentification
Le client s'authentifie auprès de l'API. Les tokens d'accès sont courts ; les refresh tokens sont rotatifs, stockés sous forme de hash et révocables par session. L'intégration des comptes Supabase existants exige un mapping d'identité et une stratégie de migration testée. Aucune double autorité d'identité ne doit être introduite silencieusement.

### Messagerie
L'API vérifie l'appartenance à la conversation avant REST ou WebSocket. Les événements Socket.IO ne sont émis qu'aux membres autorisés. L'historique durable est lu depuis PostgreSQL ; Redis sert uniquement à distribuer/optimiser les événements si nécessaire. Le client doit être migré explicitement : Supabase Realtime et Socket.IO ne sont pas interchangeables sans adaptation.

### Médias
R2 reçoit les objets durables via URL signée, avec bucket privé, contrôle MIME/taille, vérification de propriété et suppression. Stream gère les vidéos à la demande, encodage et playback. PostgreSQL conserve identifiants d'objet et métadonnées, pas les fichiers binaires.

### Appels et lives
NestJS gère invitations, états, permissions, tokens courts et webhooks signés. Les clients rejoignent LiveKit directement pour le média. Les secrets LiveKit restent serveur. Push est nécessaire pour les notifications en arrière-plan, mais le comportement d'appel natif doit être validé sur appareils réels.

### Notifications
Le serveur enregistre un token par appareil/utilisateur, traite la rotation/révocation, envoie par lots, gère les reçus et réessaie uniquement les erreurs transitoires. Les tokens invalides sont supprimés.

## Sécurité et exploitation

- DTO stricts, validation d'entrée, limitation de débit et CORS explicite.
- Identifiants utilisateur dérivés de la session, jamais acceptés comme autorité du client.
- Contrôles de propriété et de confidentialité au niveau service.
- Secrets dans les variables sécurisées des fournisseurs, jamais dans Git ou l'app.
- Migrations Prisma versionnées et protégées ; pas de migration automatique au démarrage.
- Sauvegardes et restauration testée avant bascule.
- Idempotence sur les webhooks, notifications et opérations temps réel.
- Observabilité sur authentification, messages, appels, upload et erreurs fournisseurs.
- Tests de charge avant toute affirmation de capacité simultanée.

## Services non encore réputés prêts

Au dernier état documenté dans l'ancien dépôt, le cutover Neon et Upstash restait à confirmer ; LiveKit Cloud n'avait pas de credentials actifs sur Render ; R2, Stream et l'envoi serveur Expo Push n'étaient pas intégrés. Ces états doivent être vérifiés avant toute activation.
