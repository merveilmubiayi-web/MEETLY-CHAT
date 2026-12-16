# Neon migration plan — initial authentication schema

## Status

**Draft only. Not applied to Neon or any shared database.** The SQL migration is version-controlled and is validated against a disposable PostgreSQL 16 instance in GitHub Actions.

## Scope

The initial migration creates only:

- `users`: UUID identity, unique email, bcrypt password hash, display name, creation/update timestamps.
- `user_sessions`: UUID session identity, user foreign key, SHA-256 refresh-token digest, optional device label, expiry and revocation timestamps.

It creates unique indexes for user email and refresh-token digest, a lookup index on `(user_id, expires_at)`, and a cascading foreign key from sessions to users. No organization, posts, messages, media, calls, or legacy Supabase data is included in this first migration.

## Validation strategy

1. GitHub Actions starts a clean PostgreSQL 16 service dedicated to the run.
2. `prisma migrate deploy` applies the checked-in migration to that disposable database.
3. The authentication HTTP integration tests exercise registration, login, refresh rotation, profile access, logout, and persistence invariants against the migrated schema.
4. The CI database is discarded when the job ends.

## Before any Neon application

Do not run this migration against a real Neon branch until all of the following have been reviewed and explicitly approved:

- Confirm the exact Neon project and target branch; never infer production from a branch name.
- Confirm the target schema is empty or reconcile existing objects without destructive changes.
- Take and verify a recoverable Neon restore point/branch before applying SQL.
- Compare the migration's table/index/constraint definitions against the live schema.
- Confirm connection method and SSL settings; use a pooled URL for runtime only if appropriate, and a direct connection for migration tooling when required by the Neon configuration.
- Apply first to a disposable Neon branch, verify `_prisma_migrations`, run auth smoke tests, and inspect logs.
- Only then propose a separate, explicitly approved production rollout.

## Rollback and data safety

Prisma migrations are forward-only in this workflow. If an application fails, stop rollout and use a reviewed corrective migration or restore the pre-migration Neon restore point/branch. Do not automatically drop tables or delete rows as a rollback. This initial migration contains no data copy and must not be used as a legacy Supabase migration.

## Open decisions

- Confirm Neon project and branch names with the user before connecting.
- Confirm whether the initial deployment should use a dedicated application schema or PostgreSQL `public`.
- Review retention policy for revoked/expired sessions before implementing cleanup.
