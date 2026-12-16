# Sprint 1 — Authentication foundation

## Scope implemented

The isolated MEETLY-CHAT backend now contains the first authentication API:

- `POST /api/v1/auth/register` — email registration, bcrypt password hash (cost 12), initial session.
- `POST /api/v1/auth/login` — generic invalid-credentials response and initial session.
- `POST /api/v1/auth/refresh` — opaque refresh-token rotation; only a SHA-256 digest is stored.
- `POST /api/v1/auth/logout` — revokes the current session.
- `GET /api/v1/auth/me` — returns the authenticated account profile.

Access JWTs expire after 15 minutes. Refresh sessions expire after 30 days. Password hashes and refresh-token digests are never returned by the API. DTO validation inherits the global strict validation pipe. Protected requests verify that the associated database session is still active, so logout revokes access immediately on subsequent guarded requests. Registration, login and refresh endpoints are rate-limited to five requests per minute per client IP. Password DTOs enforce bcrypt's 72-byte input limit.

## Security and known limitations

- This is an initial backend foundation, not yet connected to a live Neon database or a mobile client.
- Refresh rotation is performed in a database transaction. Concurrent refresh attempts are rejected once the session has been revoked.
- Session validation fails closed with a service-unavailable response if the database cannot be reached.
- Email verification, password reset, device/session listing and revocation, account lockout, and audit events remain to be implemented.
- The development JWT fallback is not suitable for production. Production must supply a unique random `JWT_SECRET` of at least 32 characters before deployment.
- No SQL migration was generated or applied. No production service, database, legacy repository, or credentials were changed.

## Validation

GitHub Actions run #19 passed on the current authentication branch. It provisions a disposable PostgreSQL 16 service, applies the Prisma schema only to that CI database, then passes locked dependency install, production dependency audit, Prisma generation/validation, TypeScript typecheck, ESLint, Nest build, unit tests, and HTTP integration tests. The integration suite verifies password/token hashing at rest, email normalization and duplicate rejection, login, refresh rotation and reuse rejection, protected profile access, logout revocation, and strict DTO validation.

## Database migration preparation

The initial PostgreSQL migration is checked in under `backend/prisma/migrations/20261216000000_initial_auth/`. CI applies it only to a disposable PostgreSQL 16 database. The review and rollout safeguards are documented in [the Neon migration plan](NEON-MIGRATION-PLAN.md). The migration has not been applied to Neon.

## Next validation

Next, design and review the initial Neon migration and its rollback/data-preservation strategy before any database change. Do not connect the mobile client until the deployed API and auth contract have been independently tested.
