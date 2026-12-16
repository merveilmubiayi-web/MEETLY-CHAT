# Neon integration plan — existing MEETLY schema

## Verified target

- Organization: `org-hidden-credit-30840426`
- Project: `my-neon-project` (`cold-bonus-55561693`)
- Region: `aws-eu-central-1`
- PostgreSQL: 18
- Default branch: `production` (`br-quiet-resonance-bh21u7zo`)
- Isolated validation branch: `meetly-2-auth-validation` (`br-round-art-bhv22asg`), created from production on 16 December 2026.
- Existing sibling branch: `mcp-migration-2026-12-15T17-26-03`.

The project and branches were inspected read-only before any code changes. Production's `users` and `user_sessions` tables currently report zero rows. No production SQL or migration has been executed.

## Important discovery and correction

The target database is not an empty database. It already contains the complete MEETLY social/chat/calls schema and eight successful Prisma migrations:

1. `20261214150000_init_identity`
2. `20261214153000_user_profiles`
3. `20261214160000_relationships`
4. `20261214170000_posts_feed`
5. `20261214180000_stories_hashtags`
6. `20261214190000_messaging`
7. `20261214200000_calls`
8. `20261214210000_livekit_webhook_events`

The first draft's `20261216000000_initial_auth` would recreate `users` and `user_sessions`, so it was removed. The full Prisma schema and all eight original migration SQL files have been restored from the preserved legacy repository; each migration file was compared against its source and found identical. The Neon migration history on the isolated branch contains the same eight names and checksums.

## Connection conventions

- Runtime application traffic: pooled `DATABASE_URL`.
- Prisma migration tooling: direct/unpooled `DATABASE_URL_UNPOOLED`.
- Both variables are placeholders in `backend/.env.example`; no privileged connection string or password has been copied into GitHub.
- TLS/SSL settings must be preserved from Neon-generated connection details. Do not paste credentials into chat or commit them.

## Validation performed

- Read-only inspection of production and the dedicated validation branch.
- Confirmed all eight recorded migration names/checksums on the validation branch.
- Confirmed `users` and `user_sessions` schema definitions and existing indexes/FK.
- CI run #48 passed the complete migration chain on a fresh disposable PostgreSQL 16 instance, along with dependency audit, Prisma validation, typecheck, lint, build and authentication unit/HTTP integration tests.

## Not yet performed

- No `DATABASE_URL` has been retrieved or stored in the repository.
- No Prisma migration or application SQL has been run against the Neon validation branch.
- No Neon production schema or data has been modified.
- No Render deployment, environment variable change, legacy Supabase transfer, or Expo client cutover has happened.

## Next safe step

Run a read-only connection smoke test from the isolated branch using a temporary, private runtime context, then validate the API's health/readiness and auth endpoints against the isolated branch. Keep credentials out of GitHub source and logs. Only after that succeeds should we propose a separate migration/deployment plan.

## Production approval gate

Production rollout requires a separate explicit approval after the isolated smoke test, a verified restore point, a schema diff review, and a rollback plan. Never run `prisma migrate deploy` against the production branch as part of this sprint.
