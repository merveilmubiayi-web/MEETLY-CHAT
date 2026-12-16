# Sprint 1 — Authentication foundation

## Scope implemented

The isolated MEETLY-CHAT backend now contains the first authentication API:

- `POST /api/v1/auth/register` — email registration, bcrypt password hash (cost 12), initial session.
- `POST /api/v1/auth/login` — generic invalid-credentials response and initial session.
- `POST /api/v1/auth/refresh` — opaque refresh-token rotation; only a SHA-256 digest is stored.
- `POST /api/v1/auth/logout` — revokes the current session.
- `GET /api/v1/auth/me` — returns the authenticated account profile.

Access JWTs expire after 15 minutes. Refresh sessions expire after 30 days. Password hashes and refresh-token digests are never returned by the API. DTO validation inherits the global strict validation pipe.

## Security and known limitations

- This is an initial backend foundation, not yet connected to a live Neon database or a mobile client.
- Refresh rotation is performed in a database transaction. Concurrent refresh attempts are rejected once the session has been revoked.
- Access JWTs are stateless until expiry; logout revokes refresh capability but does not immediately invalidate an already-issued access JWT.
- Rate limiting, email verification, password reset, device/session listing and revocation, account lockout, audit events, and integration tests remain to be implemented.
- The development JWT fallback is not suitable for production. Production must supply a unique random `JWT_SECRET` of at least 32 characters before deployment.
- No SQL migration was generated or applied. No production service, database, legacy repository, or credentials were changed.

## Next validation

Run the backend CI, review its results, then design and review the initial Neon migration before any database change. Do not connect the mobile client until the deployed API and auth contract have been independently tested.
