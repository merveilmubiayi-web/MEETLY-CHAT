# Sprint 0 — constats techniques vérifiés

Date de l'inspection : 16 décembre 2026.

## Références et état des dépôts

- Nouveau dépôt : `merveilmubiayi-web/MEETLY-CHAT`.
- Dépôt historique : `merveilmubiayi-web/meetly`.
- Branche historique examinée : `main`.
- Commit historique : `c3d13d790c74a81fd061bc4ce27ed7e381abeeb2`.
- Arbre Git récursif : 403 entrées.
- Le nouveau dépôt contient à ce stade les documents Sprint 0 ; aucun code applicatif n'a été copié.
- Le dépôt historique n'a pas été modifié pendant cet audit.

## Fonctionnalités / architecture mobile

### Confirmé dans le code

- Le client Expo est l'application mobile actuelle.
- Le montage racine dans `App.js` installe AuthProvider, AppProvider, ThemeProvider et I18nProvider.
- `AppContext.js` interroge directement Supabase pour les compteurs non lus et utilise deux canaux Realtime filtrés par utilisateur.
- `AuthContext.js` interroge directement Supabase Auth et la table `profiles`, et initialise la présence via le client historique.
- `ChatScreen.js` accède directement à Supabase pour identité, profil, messages, broadcast typing et historique Realtime.
- `LiveStreamScreen.js` crée une session dans `call_sessions` via Supabase puis navigue vers `LiveRoomScreen`.
- `AppNavigator.js` ne déclare pas de route `LiveRoomScreen` dans la version examinée ; l'arbre ne contient pas de fichier `LiveRoomScreen`.
- `LiveViewerScreen.js` utilise également la route `LiveRoomScreen`.
- `CallAndPushHost.js` existe dans les composants mais n'est pas importé ni monté par `App.js` ou `AppNavigator.js` dans la version examinée. Les commentaires de `ChatScreen.js` indiquent pourtant que la gestion des appels entrants doit être globale.

### Conséquence

Le client n'est pas encore découplé de Supabase. Le remplacement de la base et du backend ne peut pas être fait en changeant uniquement l'URL API : les contextes et plusieurs écrans contiennent leurs propres requêtes et abonnements. Le live présente en plus une incohérence de navigation objectivement visible dans les fichiers. Ces défauts doivent être traités dans les sprints concernés, sans casser les parcours existants.

## Backend existant

Le backend NestJS 11 / Prisma est déjà structuré dans l'ancien dépôt. Modules confirmés : Auth, Database, Health, Redis, Profiles, Relationships, Posts, Stories, Messaging et Calls.

L'arbre actuel contient 15 fichiers de tests unitaires/intégration `*.spec.ts` ou `*.e2e-spec.ts` sous `backend/src` et `backend/test`. Les domaines couverts incluent auth, appels, webhooks LiveKit, messagerie, publications, profils, Redis, relations, stories et health. Il ne faut donc pas considérer que le backend est dépourvu de tests.

Le workflow GitHub Actions `Meetly 2.0 Backend` exécute notamment :
- installation verrouillée via `npm ci` ;
- audit des dépendances de production ;
- génération et validation Prisma ;
- typecheck, lint et build ;
- tests Jest avec couverture.

Le dernier run backend réussi observé est le run #207 sur le commit `1bf943e7a23ff8238260f3d84e0e1e8cd983985a` (15 décembre). Les commits ultérieurs de `main` inspectés concernent l'application mobile et la navigation ; ce run n'est donc pas un résultat de test exact du commit actuel. Le commit actuel `c3d13d7` possède un statut Vercel réussi. Le dernier run backend réussi observé est #207 sur le SHA `1bf943e7a23ff8238260f3d84e0e1e8cd983985a`. Une comparaison GitHub de ce SHA au commit courant `c3d13d7` montre 12 commits d'avance mais aucun fichier `backend/` modifié : les validations backend du run #207 restent donc pertinentes pour le code backend actuellement sur `main`. Aucun build natif Expo ni test manuel sur téléphone n'a été effectué par cet audit. L'environnement d'audit ne peut pas cloner GitHub directement, donc la baseline locale complète reste à exécuter dans CI ou un environnement de développement connecté.

## Neon et les pull requests existantes

Deux PR sont ouvertes dans le dépôt historique et ne doivent pas être fusionnées automatiquement :

### PR #16 — schéma Prisma / Neon

[Voir PR #16](https://github.com/merveilmubiayi-web/meetly/pull/16)

Elle ajuste l'ordre de tri de deux index Prisma pour correspondre aux migrations Neon et met à jour la documentation. Sa description affirme que huit migrations ont été appliquées à la branche Neon dédiée `production` (`br-quiet-resonance-bh21u7zo`), que les checksums ont été vérifiés et qu'aucune donnée Supabase n'a été copiée. Elle précise aussi que l'API Meetly n'a pas encore été basculée vers Neon. Ces déclarations proviennent du texte de la PR ; l'état live de Neon n'a pas été revalidé pendant cette inspection.

Le diff est ciblé : `backend/prisma/schema.prisma` et `backend/prisma/README.md`. Le run backend GitHub Actions #205 sur le SHA de la PR est réussi et le statut Vercel de ce SHA est réussi. La PR est ouverte, marquée mergeable par GitHub au moment de l'inspection, mais sa base est un ancien commit. Revalider la branche et la CI sur la base actuelle avant toute décision.

### PR #19 — deadlock du listener Supabase Auth

[Voir PR #19](https://github.com/merveilmubiayi-web/meetly/pull/19)

Elle modifie uniquement `src/contexts/AuthContext.js` pour différer les appels Supabase de données et Realtime après le callback `onAuthStateChange`, afin d'éviter le verrou interne de Supabase Auth pendant la restauration de session.

Le fichier de `main` examiné exécute encore `ensureProfile()` et `presenceManager.initialize()` directement depuis le callback d'authentification. Le correctif de la PR n'est donc pas dans le commit actuel. Le statut Vercel du SHA de la PR indique que le déploiement preview est terminé avec succès. Cela confirme le build/déploiement, pas le parcours de connexion. Le test navigateur de connexion/restauration de session reste à effectuer. Ne pas fusionner sans cette validation fonctionnelle.

## Décisions Sprint 0

1. Ne pas copier aveuglément l'ancien dépôt dans le nouveau.
2. Préserver tous les écrans, composants, assets et comportements utiles ; chaque remplacement doit avoir un test d'acceptation.
3. Traiter Supabase comme une dépendance historique pendant la migration du client ; ne pas la désactiver avant remplacement et tests.
4. Conserver Neon comme base cible, mais vérifier l'état du projet et la cohérence des migrations avant de brancher le backend.
5. Implémenter un backend NestJS autonome dans le nouveau dépôt, puis connecter le mobile par domaines.
6. Priorité de correction à documenter : restauration d'auth, navigation des lives, gestionnaire global des appels entrants, extraction des appels Supabase des écrans/contextes.
7. Ne pas toucher aux secrets, données de production, déploiements ni migrations de production dans ce Sprint 0.

## Baseline encore nécessaire

- Installer depuis les lockfiles exacts et relever les versions Node/npm.
- Lancer lint/typecheck/build/tests backend sur le commit de référence exact.
- Lancer les vérifications Expo (diagnostic, export web si pertinent, build Android EAS si configuration disponible).
- Parcours manuels : inscription, connexion, restauration après fermeture, feed, profil, chat privé, groupe, story, vidéo, appel entrant/sortant, live, notifications.
- Tester deux comptes et au moins deux appareils, avec Wi-Fi et réseau mobile.
- Relever les résultats réels et ne marquer que les parcours effectivement réussis comme validés.

## Sortie du Sprint 0

L'architecture et la stratégie de préservation sont documentées. Le Sprint 0 reste **en cours** jusqu'à la baseline reproductible, la matrice détaillée des parcours et la revue des deux PR historiques. Aucun backend nouveau ni migration de production n'a été engagé.
