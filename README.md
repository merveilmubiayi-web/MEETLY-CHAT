# MEETLY 2.0

MEETLY is a mobile social and communication application combining private/group messaging, a social feed, stories, short videos, and audio/video experiences in one product.

## Project status

**Sprint 0 audit completed; Sprint 1 backend/auth foundation and all eight historical database migrations are CI-validated on an isolated branch.** This repository is isolated from the preserved legacy application in [merveilmubiayi-web/meetly](https://github.com/merveilmubiayi-web/meetly). No production configuration, credentials, databases, or deployed services are changed by this work.

## Target architecture

- Mobile: Expo + React Native.
- API: NestJS + TypeScript, deployed on Render.
- Primary database: Neon PostgreSQL with Prisma migrations.
- Cache and ephemeral coordination: Upstash Redis over TLS.
- Interactive audio/video: LiveKit Cloud.
- Private files and images: Cloudflare R2 with scoped signed URLs.
- Uploaded/on-demand video: Cloudflare Stream.
- Mobile push: Expo Notifications with APNs/FCM delivery.
- Observability: structured logs, error reporting, metrics and traces.

The existing mobile client currently has legacy Supabase Auth/Realtime/Edge Function integrations and Cloudinary usage. These remain untouched until replacement flows are implemented, tested on devices and approved for migration. Neon/Upstash/LiveKit/R2/Stream/Push are not considered production-ready merely because code or package dependencies exist.

## Non-negotiable rules

1. Preserve every existing user-facing feature unless the owner explicitly approves a removal.
2. Rebuild progressively in this repository; do not overwrite the legacy repository.
3. Keep PostgreSQL authoritative; Redis is not a database of record.
4. Never put provider secrets in source control or in the mobile bundle.
5. Do not migrate production data, change production environment variables, or run production migrations without an explicit approval and rollback plan.
6. A feature is complete only after API, authorization, mobile integration and relevant end-to-end tests pass.
7. Do not claim scale targets without load tests and provider capacity verification.

## Sprint documents

- [Inventory](docs/SPRINT-0-INVENTORY.md)
- [Feature preservation matrix](docs/FEATURE-MATRIX.md)
- [Target architecture](docs/ARCHITECTURE.md)
- [Migration plan](docs/MIGRATION-PLAN.md)
- [Verified Sprint 0 findings](docs/SPRINT-0-FINDINGS.md)
- [Sprint 1 backend foundation](docs/SPRINT-1-BACKEND-FOUNDATION.md)
- [Sprint 1 authentication foundation](docs/SPRINT-1-AUTH-FOUNDATION.md)

## Current source of truth

The legacy repository's latest audited `main` tree contains the Expo client and a partially implemented NestJS backend. Its README and provider rollout notes explicitly state that the Neon/Upstash cutovers and R2/Stream/Expo Push integrations are incomplete. Sprint 0 findings document the remaining manual mobile validation; the legacy code is a reference, not something to overwrite blindly.
