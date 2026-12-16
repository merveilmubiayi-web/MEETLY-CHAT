# Sprint 1 — API backend foundation

Status: implementation and isolated CI validation complete on `feat/auth-foundation`. Review remains open in PR #1; no production rollout has been performed.

## Foundation

- NestJS 11 backend workspace under `backend/`.
- Locked dependencies and strict TypeScript configuration.
- Helmet, global API prefix `/api/v1`, strict DTO validation and configurable CORS.
- Global Prisma database module/service.
- Liveness endpoint: `GET /api/v1/health`.
- Readiness endpoint: `GET /api/v1/health/ready`, checks PostgreSQL with `SELECT 1` and returns 503 when unavailable.
- Initial Prisma schema and migration for `users` and `user_sessions`.
- GitHub Actions uses disposable PostgreSQL 16, applies migrations with `prisma migrate deploy`, and runs security audit, generation/validation, typecheck, lint, build, unit and HTTP integration tests.

## Authentication

The first authentication API is implemented. The full endpoint contract, token/session security controls and integration coverage are documented in [Sprint 1 authentication foundation](SPRINT-1-AUTH-FOUNDATION.md).

## Final automated validation

GitHub Actions run #32 passed on commit `1190e5f97bd886062b2f5721aaed657f8edcb93d`: locked install, production dependency audit, Prisma generation and validation, TypeScript typecheck, ESLint, Nest build, migration against disposable PostgreSQL 16, and all unit/HTTP integration tests.

## Not part of this validated scope

- No real Neon project or branch has been connected.
- No migration has been applied to Neon or another shared database.
- Upstash Redis has not yet been connected; the current rate limiter uses Nest's in-memory storage. The rate limit is configurable and remains five requests per minute by default.
- No Render deployment, legacy Supabase data transfer, Expo/mobile client switch, or production credentials have been changed.

## Exit boundary

The isolated backend and authentication foundation are CI-validated. A real Neon smoke test requires confirmation of the exact project and disposable branch. Production migration, deployment and mobile cutover remain separate steps requiring explicit approval.
