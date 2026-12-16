# Prisma bootstrap

This directory contains the initial MEETLY 2.0 identity schema.

- `npm run db:generate` generates the Prisma client.
- `npm run db:validate` validates the schema.
- No SQL migration is included in this bootstrap.
- No Neon database is connected or modified by CI.
- The first migration must be created only after the identity contract, constraints, indexes and rollback plan are reviewed.
- Never run `prisma migrate reset` against shared or production data.
