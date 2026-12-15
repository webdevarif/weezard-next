# Database & Seeding (`prisma/`)

This area holds the PostgreSQL schema, Prisma 7 migrations, and non destructive content seeders.

## Structure & pointers

- Schema & migrations: `prisma/schema.prisma`, `prisma/migrations/`, `prisma.config.ts`
- Seed runner & modular seeders: `prisma/seed.ts`, `prisma/seeders/`
- Optional Cloudinary mirror script: `prisma/seed-cloudinary.ts` (`npm run seed:cloudinary`)
- Shared seed data & public fallbacks: `src/lib/seed-data/`, `src/lib/cms/public-readers.ts`
- Governing specs: `docs/specs/0001-backend-stack-and-data-model/index.md`, `docs/specs/0002-existing-website-data-seeding.md`

## Conventions

- **Prisma 7 client & adapter**: Generated client outputs to `src/generated/prisma/` and connects via `@prisma/adapter-pg` in `src/lib/db/prisma.ts`.
- **Non destructive seeding**: `npx prisma db seed` inserts missing records by unique `key` or `slug` so admin edits are preserved. `--force-reset` is blocked when `NODE_ENV=production` unless `ALLOW_PRODUCTION_SEED_RESET=true` is set, and never deletes `AdminUser`, `Session`, `Account`, `Verification`, or `Lead` rows.
- **Offline seed assets**: CMS seed images live under `public/seed-assets/` as plain URL strings so CLI scripts run without webpack asset imports.

_Drafted by /sync from the introducing change, worth a quick human pass._
