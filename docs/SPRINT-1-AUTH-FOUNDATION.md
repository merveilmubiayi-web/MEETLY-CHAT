# Sprint 1 — Authentication foundation

Status: implementation complete in the isolated `feat/auth-foundation` branch; awaiting the latest CI run and review. The pull request remains a draft.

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
- Registration, login and refresh are rate-limited to five requests per minute per client IP.
- Strict DTO validation rejects unknown fields; email input is trimmed and normalized.
- Database validation fails closed when session state cannot be checked.
- Production configuration requires a unique `JWT_SECRET` of at least 32 characters; the development fallback must never be used in production.

## Automated validation

GitHub Actions provisions a disposable PostgreSQL 16 service and runs locked dependency installation, production dependency audit, Prisma client generation/schema validation, TypeScript typecheck, ESLint, Nest build, `prisma migrate deploy`, and unit/HTTP integration tests. The integration suite covers registration, password/token hashes at rest, email normalization and duplicate rejection, login, refresh rotation/reuse rejection, invalid credentials, protected profile, logout revocation, strict DTO validation, session listing, session revocation and cross-account session-isolation checks.

The final full pipeline passed in GitHub Actions run #32 on commit `1190e5f97bd886062b2f5721aaed657f8edcb93d`, including the cross-account session-isolation test. Run #29 also passed the session-management baseline.

## Database migration preparation

The initial migration is checked in under `backend/prisma/migrations/20261216000000_initial_auth/`. It is applied only to the disposable CI database. See [NEON-MIGRATION-PLAN.md](NEON-MIGRATION-PLAN.md).

**No migration has been applied to Neon or another shared database.** No production service has been deployed, no legacy Supabase data has been transferred, and no mobile client has been switched.

## Exit boundary

The code and isolated PostgreSQL validation can be completed without production credentials. A real Neon smoke test is deliberately outside this sprint's automated scope until the exact project and disposable target branch are confirmed. Production database changes, deployment and mobile-client cutover require separate explicit approval.
