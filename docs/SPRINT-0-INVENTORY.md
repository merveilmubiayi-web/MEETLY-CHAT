# Sprint 0 — inventaire initial

## Référence examinée

- Dépôt historique : `merveilmubiayi-web/meetly`
- Branche : `main`
- Commit observé : `c3d13d790c74a81fd061bc4ce27ed7e381abeeb2`
- Arbre Git récursif : 403 entrées, réponse non tronquée.
- Nouveau dépôt : `merveilmubiayi-web/MEETLY-CHAT`, vide avant cette initialisation.

Cet inventaire décrit les fichiers versionnés. Il ne constitue pas une validation de compilation, d'installation, de déploiement ou de fonctionnement sur téléphone.

## Application mobile existante

Le dépôt historique contient une application Expo / React Native. Les dépendances déclarées comprennent Expo `~57.0.25`, React Native `0.86.3`, React `19.2.3`, React Navigation, Supabase JS, LiveKit, Expo Notifications, Expo Audio, Expo Video et des outils de sélection d'images.

29 écrans/fichiers d'écran ont été recensés :

- Compte : connexion, inscription, comptes récents, profil, paramètres, visibilité, certifications.
- Social : accueil/feed, amis, recherche, blocages, favoris, création de contenu.
- Contenu éphémère et vidéo : stories, lecteur de stories, vidéos verticales/TikTok.
- Messagerie : liste de conversations, chat privé, création de groupe, chat de groupe, informations du groupe.
- Temps réel : appels, live streaming, spectateur de live, barre des lives actifs.
- Système : notifications, aide, politique de confidentialité, écran introuvable.

Composants et contextes recensés comprennent notamment BottomTabBar, CustomDrawerContent, PostCard, StoriesBar, CommentsModal, VideoPreview, VoiceRecorderBar, IncomingCallModal, AuthContext, AppContext et ThemeContext.

## Backend existant dans le dépôt historique

Un service NestJS 11 est déjà présent sous `backend/`, avec Prisma 6.19 et des modules pour :

- authentification et sessions ;
- profils et relations sociales ;
- publications et stories ;
- conversations et messagerie temps réel ;
- appels et webhooks LiveKit ;
- accès PostgreSQL et Redis ;
- endpoint de santé.

Des migrations Prisma versionnées existent déjà pour identité, profils, relations, feed, stories/hashtags, messagerie, appels et reçus de webhooks LiveKit. Leur présence dans Git ne prouve pas qu'elles ont été appliquées à Neon ou à une base de production.

## État des fournisseurs selon la documentation historique

| Fournisseur | État documenté |
|---|---|
| Render / NestJS | API déployée historiquement sur un service gratuit ; configuration actuelle à revérifier avant toute action |
| Neon | Cible prévue ; cutover et vérification de l'hôte de production en attente |
| Upstash | Le code accepte REDIS_URL en TCP/TLS ; endpoint Upstash réel non confirmé |
| LiveKit Cloud | Code de tokens et webhooks présent ; clés absentes du service Render au dernier état documenté |
| Cloudflare R2 | Non intégré au backend au dernier état documenté |
| Cloudflare Stream | Non intégré au backend au dernier état documenté |
| Expo Push | Package mobile présent ; enregistrement serveur, envoi, reçus et tests physiques à implémenter |

## Dépendances historiques à préserver temporairement

Le client mobile utilise encore Supabase Auth, Realtime et Edge Functions, ainsi que des fonctions Cloudinary. Le README historique demande explicitement de ne pas les supprimer avant migration du client et remplacement testé des flux temps réel et médias.

Les abonnements Supabase Realtime, la présence globale, les écrans orphelins, les parcours d'appels et les flux de création de compte doivent être réinspectés et testés. Un ancien audit a signalé des abonnements globaux non filtrés et des parcours de live incomplets ; ces constats doivent être confirmés sur les fichiers et parcours actuels avant correction.

## Points de contrôle restant à compléter

- Matrice exhaustive des actions visibles et des états métier.
- Inventaire des appels directs Supabase/Cloudinary dans chaque écran et contexte.
- Vérification des assets, fichiers temporaires et secrets accidentellement versionnés.
- Baseline reproductible : installation verrouillée, lint, typecheck, build mobile et backend, tests.
- Tests manuels multi-comptes sur deux appareils.
- Vérification des domaines OAuth, notifications, appels en arrière-plan et réseaux mobiles faibles.
- Export/inventaire des données et médias avant toute décision de migration.

## Règle de conservation

Aucun écran ou service ne sera supprimé simplement parce qu'il semble inutilisé. Chaque fonction doit être reliée à un critère d'acceptation et marquée : non inspectée, inspectée, implémentée, testée, validée.
