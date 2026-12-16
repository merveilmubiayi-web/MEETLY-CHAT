# Sprint 1 — Authentication foundation

Status: authentication implementation and full migration-chain CI validation passed on the isolated `feat/auth-foundation-neon-baseline` branch. PR #2 remains a draft for review.

## API contract

All routes are under `/api/v1`:

- `POST /auth/register` — email registration, bcrypt password hash (cost 12), initial session.
- `POST /auth/login` — email/password login with a generic invalid-credentials response.
- `POST /auth/refresh` — opaque refresh-token rotation; only a SHA-256 digest is stored.
- `POST /auth/logout` — revokes the current session.
- `GET /auth/me` — protected account profile.
- `GET /auth/sessions` — lists only the authenticated account's active sessions, with device label, creation/expiry timestamps and a current-session flag. No token or token hash is returned.
- `DELETE /auth/sessions/:sessionId` — revokes a session only when it belongs to the authenticated account.

## Security controls

- Access JWT lifetime: 15 minutes; refresh session lifetime: 30 days.
- Refresh tokens are cryptographically random opaque values; only SHA-256 digests are persisted.
- Passwords are hashed with bcrypt cost 12; DTOs enforce bcrypt's 72-byte maximum.
- Refresh rotation revokes the old session and creates its replacement in one database transaction; reuse is rejected.
- Protected requests validate the backing session in PostgreSQL, so logout and session revocation invalidate access on subsequent requests.
- Session reads and revocation are scoped by authenticated user ID to prevent cross-account access.
- Registration, login and refresh are rate-limited to five requests per minute by default. CI uses a higher isolated test limit only.
- Strict DTO validation rejects unknown fields; email input is trimmed and normalized.
- Production configuration requires a unique `JWT_SECRET` of at least 32 characters; the development fallback must never be used in production.

## Database alignment

The selected Neon project already contains the MEETLY identity and social schema. The complete Prisma schema and the eight original migration SQL files have been restored in this branch. The eight migration files match the legacy repository byte-for-byte; the Neon validation branch records the same eight migrations. The duplicate initial-auth migration from the first draft was removed so it cannot recreate existing tables. See [NEON-MIGRATION-PLAN.md](NEON-MIGRATION-PLAN.md).

## Automated validation

GitHub Actions run #48 passed on commit `cfab7a246f5f53345effa25e4595e0eadbeb9d02`: locked dependency installation, production dependency audit, Prisma client generation/schema validation, TypeScript typecheck, ESLint, Nest build, all eight migrations applied to a fresh disposable PostgreSQL 16 instance, and unit/HTTP integration tests.

The integration suite covers registration, password/token hashes at rest, email normalization and duplicate rejection, login, refresh rotation/reuse rejection, invalid credentials, protected profile, logout revocation, strict DTO validation, session listing, session revocation and cross-account session-isolation checks.

## Scope boundary

No migration or application SQL has been run against Neon production or the Neon validation branch. No connection string has been stored in GitHub. No Render deployment, legacy Supabase data transfer, or mobile-client switch has happened. The next stage is a read-only/isolated connection smoke test; production rollout remains a separate approval gate.
