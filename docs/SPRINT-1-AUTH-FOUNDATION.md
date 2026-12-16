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
- Email verification, password reset, device/session listing and revocation, account lockout, audit events, and database-backed integration tests remain to be implemented.
- The development JWT fallback is not suitable for production. Production must supply a unique random `JWT_SECRET` of at least 32 characters before deployment.
- No SQL migration was generated or applied. No production service, database, legacy repository, or credentials were changed.

## Validation

GitHub Actions run #12 passed on the authentication branch: locked dependency install, production dependency audit, Prisma client generation and schema validation, TypeScript typecheck, ESLint, Nest build and unit tests.

## Next validation

Add database-backed integration tests on an isolated PostgreSQL test database, then design and review the initial Neon migration before any database change. Do not connect the mobile client until the deployed API and auth contract have been independently tested.
