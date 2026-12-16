# Sprint 1 — fondation API (première tranche)

Statut : socle NestJS + adaptateur Prisma initial poussé sur `main` ; CI GitHub Actions réussie.

## Ce qui est créé

- Workspace backend NestJS 11 sous `backend/`.
- Dépendances verrouillées dans `backend/package-lock.json`, reprises de la base NestJS 2.0 existante pour éviter une mise à jour de dépendances non contrôlée.
- Configuration TypeScript stricte, Nest CLI et ESLint.
- Bootstrap NestJS avec Helmet, préfixe `/api/v1`, validation DTO stricte et CORS configurable.
- Endpoint liveness : `GET /api/v1/health`.
- Endpoint readiness : `GET /api/v1/health/ready`, qui exécute une vérification PostgreSQL et renvoie HTTP 503 si la base n'est pas joignable.
- Module Database global et service Prisma avec vérification SQL `SELECT 1` sans connexion forcée au démarrage.
- Schéma Prisma initial limité à `User` et `UserSession`.
- Tests unitaires du contrôleur Health.
- Workflow GitHub Actions : npm ci, audit des dépendances de production, Prisma generate/validate, typecheck, lint, build et tests.
- Validation finale du socle Prisma réussie : run #9 sur le commit `529f8d04a2fa6720cacac488a022544fc62fb166`. Toutes les étapes sont vertes : installation verrouillée, audit production, génération/validation Prisma, typecheck, lint, build et tests unitaires.

## Ce qui n'est pas fait

- Aucun secret ni endpoint fournisseur n'a été ajouté.
- Aucun branchement à Neon ou Upstash.
- Aucune migration SQL créée ou exécutée.
- Aucun déploiement Render.
- Aucun transfert de données depuis Supabase.
- Aucun écran mobile n'a encore été connecté à cette API.
- Authentification, refresh tokens, profils et appareils ne sont pas encore implémentés.

## Critères de sortie de cette tranche

1. Le workflow GitHub Actions passe sur le commit du socle Prisma (run #9 réussi).
2. Le serveur compile et les tests passent.
3. L'endpoint readiness reste fermé tant que PostgreSQL n'est pas réellement disponible.
4. Aucun changement n'est apporté au dépôt historique ou à la production.

## Prochaine tranche

Intégrer le client Prisma et le module Database, puis ajouter les tests d'intégration sur une base PostgreSQL de test isolée. La configuration Neon ne sera utilisée qu'après validation de l'environnement et des secrets, sans migration de production automatique.
