# MEETLY 2.0 API

NestJS modular backend foundation.

## Local setup

- Node.js 20.11+ (CI uses Node 22).
- Run `npm ci`.
- Copy `.env.example` to `.env` and set a local-only `JWT_SECRET`.
- Run `npm run db:generate`, `npm run db:validate`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.

The API currently exposes liveness at `GET /api/v1/health`. Readiness intentionally returns HTTP 503 until a real database adapter is configured and verified. This prevents an unconnected service from advertising itself as production-ready.

## Database safety

The Prisma schema is a starting identity contract only. No migration is committed or applied by this foundation. CI uses a placeholder DATABASE_URL only for Prisma client generation and schema validation; it never connects to the user's Neon project.

## Next implementation sequence

1. Neon database adapter and isolated integration tests.
2. Auth, refresh-token rotation, sessions and device management.
3. Profile and account APIs.
4. Authorization tests and OpenAPI contract.
