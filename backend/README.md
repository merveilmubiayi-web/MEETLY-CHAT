# MEETLY 2.0 API

NestJS modular backend for the MEETLY mobile application.

## Local setup

- Node.js 20.11+ (CI uses Node 22).
- Run `npm ci`.
- Copy `.env.example` to `.env` and configure a local PostgreSQL database plus a local-only `JWT_SECRET`.
- Run `npm run db:generate`, `npm run db:validate`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.

The API currently exposes liveness at `GET /api/v1/health`. Readiness must not be treated as production-ready until the configured Neon connection and required provider dependencies have been verified.

## Database and migrations

Prisma is the sole schema and migration authority. The checked-in Prisma schema and eight versioned migrations describe the existing identity, profile, social, feed, stories, messaging, calls and LiveKit webhook data model.

- Runtime queries use the pooled Neon `DATABASE_URL`.
- Prisma migration tooling uses the direct `DATABASE_URL_UNPOOLED`.
- CI applies migrations only to its disposable PostgreSQL service.
- Never run migrations against Neon production as part of a local or CI validation.
- Do not create duplicate/parallel SQL migration systems or destructive migrations during the transition.

## Provider integration status

The environment template documents the target providers: Neon PostgreSQL, Upstash Redis, LiveKit Cloud, Cloudflare R2, Cloudflare Stream, Expo Notifications and Google OAuth. Placeholders are not evidence of a configured provider. Production credentials must remain in private Render environment settings and must never be committed or placed in the mobile bundle.

Supabase variables and the `/auth/sync-supabase` endpoint are retained only as a temporary identity-bridge compatibility path. New mobile/API features must use the NestJS API and target providers; the bridge can be retired only after existing account identities have been safely mapped and validated.

## Implementation sequence

1. Verify Neon runtime and direct connections against an isolated validation branch.
2. Complete Auth, OAuth, refresh-token rotation and account/session migration safeguards.
3. Implement profile, social graph, feed and stories REST APIs with authorization tests.
4. Implement messaging REST/WebSocket contracts and replace legacy Realtime calls incrementally.
5. Implement calls/live token issuance and signed LiveKit webhooks.
6. Implement R2 uploads, Stream video workflows and Expo push delivery.
7. Integrate the Expo mobile client feature by feature; validate two-account/two-device workflows before any production cutover.
