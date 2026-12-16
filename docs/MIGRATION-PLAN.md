# Plan de migration progressive

## Règle de sécurité

Le dépôt historique `merveilmubiayi-web/meetly`, ses déploiements et ses données restent intacts. Le nouveau dépôt `MEETLY-CHAT` évolue indépendamment. Aucune suppression de fournisseur, modification de secret, migration de production ou bascule de trafic n'est autorisée sans validation explicite, sauvegarde et plan de retour arrière.

## Sprint 0 — préparation

- [x] Confirmer le nouveau dépôt et son état initial.
- [x] Inventorier les fichiers de l'ancien dépôt et identifier les écrans majeurs.
- [x] Recenser le backend NestJS/Prisma déjà présent dans l'ancien dépôt.
- [x] Documenter la stack cible et les responsabilités fournisseurs.
- [x] Créer la matrice de fonctionnalités à préserver.
- [ ] Compléter l'inventaire des actions et appels directs aux fournisseurs.
- [ ] Auditer les assets, secrets, fichiers temporaires et licences.
- [ ] Exécuter une baseline reproductible lint/typecheck/build/tests sur les sources candidates.
- [ ] Valider manuellement les parcours sur deux comptes et appareils.

**Sortie Sprint 0 :** inventaire approuvé, architecture stabilisée, liste des écarts priorisée, baseline reproductible et plan de migration/rollback revu.

## Sprint 1 — socle API et identité

- Workspace NestJS, configuration et conventions.
- Neon PostgreSQL/Prisma en environnement isolé.
- Auth, sessions rotatives, appareils, profils et permissions.
- Upstash Redis pour cache/rate limit après tests de connectivité.
- OpenAPI, logs, tests unitaires et intégration.

**Sortie :** création/connexion/refresh/révocation testés, isolation entre comptes, CI verte.

## Sprint 2 — profils et social

- Profils, relations, blocages, publications, commentaires, réactions, favoris.
- Stories et feed paginé.
- Contrôle de visibilité et modération initiale.
- Adaptateurs mobiles vers API.

**Sortie :** parcours sociaux acceptés et tests d'accès négatifs passés.

## Sprint 3 — messagerie

- Conversations privées et groupes.
- Messages, réponses, édition/suppression, reçus et pagination.
- WebSocket authentifié et rooms privées.
- Push de message et reconnexion.
- R2 pour pièces jointes, après contrôles d'accès.

**Sortie :** deux comptes sur deux appareils échangent, retrouvent l'historique et se reconnectent après coupure.

## Sprint 4 — appels

- Cycle de vie d'appel, signalisation et permissions.
- Tokens LiveKit limités, webhooks signés et idempotents.
- Notifications d'appel et reprise après reconnexion.
- Tests audio/vidéo sur appareils physiques.

**Sortie :** appels entrants/sortants validés sur Android et iOS, réseau Wi-Fi et mobile.

## Sprint 5 — vidéos et lives

- R2 pour médias durables.
- Stream pour upload/encodage/lecture vidéo.
- LiveKit pour live interactif.
- Rôles hôte/intervenant/spectateur/modérateur.
- Recommandations et règles de modération.

**Sortie :** publication, lecture, live, participation et suppression testés.

## Sprint 6 — notifications, administration et production

- Enregistrement des tokens Expo, APNs/FCM, tickets/reçus/retries.
- Signalements, sanctions, audit logs et outils d'administration.
- Tests sécurité, charge, restauration et reprise.
- Déploiement progressif et rollback vérifié.

## Migration des données

1. Inventorier tables, volumes, relations et objets médias.
2. Exporter une sauvegarde chiffrée et vérifier sa restauration.
3. Établir le mapping des identités, messages, relations et médias.
4. Importer sur environnement de test isolé.
5. Comparer volumes, contraintes, relations et échantillons.
6. Répéter la migration et mesurer la durée.
7. Préparer gel d'écriture ou synchronisation finale, fenêtre de bascule et rollback.
8. Ne retirer l'ancien système qu'après période de stabilisation et validation explicite.

## Definition of Done

- Tests pertinents automatisés et manuels réussis.
- Lint, typecheck et build verts.
- Contrôles d'accès testés avec utilisateurs autorisés et non autorisés.
- Aucun secret dans Git ou le bundle mobile.
- Logs et alertes sur parcours critiques.
- Documentation et variables d'environnement alignées.
- PR relue ; aucun merge/deploy automatique non autorisé.
- Aucun retrait de fonctionnalité sans décision écrite.
