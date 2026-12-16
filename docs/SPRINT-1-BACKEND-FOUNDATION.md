# Sprint 1 — API backend foundation

Status: backend foundation, authentication and complete historical migration-chain validation passed in GitHub Actions. PR #2 remains a draft; no production rollout has occurred.

## Foundation

- NestJS 11 backend workspace under `backend/`.
- Locked dependencies and strict TypeScript configuration.
- Helmet, global API prefix `/api/v1`, strict DTO validation and configurable CORS.
- Global Prisma database module/service.
- Liveness endpoint: `GET /api/v1/health`.
- Readiness endpoint: `GET /api/v1/health/ready`, checks PostgreSQL with `SELECT 1` and returns 503 when unavailable.
- Full MEETLY Prisma schema restored, including identity, profiles, relationships, feed, stories, messaging and calls.
- All eight original Prisma migrations restored exactly from the preserved legacy repository.
- Separate pooled runtime and direct migration connection variables: `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.

## Authentication

Email/password registration and login, JWT access tokens, rotating opaque refresh sessions, protected profile, logout, session listing and per-session revocation are implemented. Session access is scoped to the authenticated account. See [Sprint 1 authentication foundation](SPRINT-1-AUTH-FOUNDATION.md).

## Final automated validation

GitHub Actions run #48 passed on commit `cfab7a246f5f53345effa25e4595e0eadbeb9d02`: locked install, production dependency audit, Prisma generation and validation, TypeScript typecheck, ESLint, Nest build, all eight migrations applied to a fresh disposable PostgreSQL 16 instance, and all unit/HTTP integration tests.

## Neon target and safety

The selected Neon project is `my-neon-project` (`cold-bonus-55561693`), organization `org-hidden-credit-30840426`. The default `production` branch was inspected read-only. A dedicated `meetly-2-auth-validation` branch was created from it; its schema and eight migration records were inspected read-only. No application SQL or migration has been executed against either Neon branch.

## Not part of this validated scope

- No Neon connection string or privileged database password has been placed in GitHub.
- No migration has been applied to Neon production or the isolated Neon validation branch.
- Upstash Redis has not yet been connected; the current rate limiter uses Nest's in-memory storage. The limit is configurable and remains five requests per minute by default.
- No Render deployment, legacy Supabase data transfer, Expo/mobile client switch, or production credentials have been changed.

## Exit boundary

The backend/auth foundation and full migration chain are CI-validated. The next step is an isolated Neon connection smoke test. Production migration, deployment and mobile cutover remain separate steps requiring explicit approval.
