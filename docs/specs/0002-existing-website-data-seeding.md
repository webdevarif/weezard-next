# 0002. Existing Website Data Seeding

**Date**: 2026-12-07
**Status**: In Progress

## Summary

Weezard will extract all current static marketing content (pages, service details, pricing plans, portfolio items, testimonials, blog posts, and image assets) into a repeatable Prisma TypeScript seed script. CMS images currently imported from `src/**/assets/` will be copied into `public/seed-assets/` so the CLI seed runs offline without webpack errors or broken links, and re running the seed will skip records edited by an admin. Public read helpers will validate database data with Zod and fall back to static defaults only on DB or validation errors while respecting intentional `DRAFT` or `ARCHIVED` states.

## Context

Weezard already has a complete static Next.js 15 marketing site (`en` and `pt` routes, Tailwind CSS layouts, Framer Motion and GSAP animations, 8 marketing/overview pages, 3 canonical service pages, pricing tiers, portfolio case studies, reviews, and blog posts). Moving these sections into PostgreSQL (`Spec 0001`) creates two immediate risks: an empty database would leave public pages blank, and most existing images use ES `StaticImageData` imports inside `src/**/assets/` which crash standalone `tsx` CLI scripts outside Next.js webpack.

At the same time, the seed script will run multiple times across local Docker development, staging, and production deploys. Once an admin edits pricing, blogs, or page sections in `/admin`, re running `prisma db seed` must never overwrite live changes or accidentally delete `AdminUser`, `Session`, or `Lead` rows.

## Requirements

**User stories**:
- As a site owner, I want all current website text, cards, pricing, services, portfolio, reviews, blogs, and images seeded into PostgreSQL so switching to dynamic data keeps every page looking identical.
- As an admin, I want re running the database seed to skip records I already edited in the dashboard so my updates are never lost.
- As a developer, I want one offline command to bootstrap the initial admin user and seed all content cleanly on a fresh database.

**Acceptance criteria**:
- **AC-1**: Running `npx prisma db seed` on an empty database populates all 8 `PageTemplate` + `Page` rows (`home`, `about-us`, `contact-us`, `pricing`, `blog`, `portfolio`, `reviews`, `services`), the 3 canonical `ServiceTemplate` + `Service` rows (`web-design`, `web-development`, `digital-marketing`, keeping `/services/website-development` as a route redirect only), `PricingPlan`, `PortfolioItem` + `PortfolioMedia`, `BlogPost`, `Testimonial`, and `MediaAsset` with the exact existing static website content.
- **AC-2**: Running `npx prisma db seed` a second time after an admin updates a record preserves admin edits (non destructive create if missing by unique `key`/`slug`, matching `MediaAsset` by stable `url`/`seedKey`), while passing `--force-reset` resets only seeded CMS tables in `Restrict` safe order in non production environments and preserves `AdminUser`, `Session`, `Account`, `Verification`, `Lead`, and admin uploaded `MediaAsset` rows.
- **AC-3**: When both `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` (at least 8 characters) are set and zero `AdminUser` rows exist, the seed creates one `AdminUser` (`emailVerified: true`, `role: "ADMIN"`) and `Account` (`providerId: "credential"`, `accountId: adminUser.id`, `password` hashed via `hashPassword` from `better-auth/crypto`), fails fast if only one env var is set, and skips if an admin already exists.
- **AC-4**: CMS managed static images are copied into `public/seed-assets/` (excluding component owned inline decorative SVGs) and referenced by pure framework free TS data modules with string URLs, so `npx prisma db seed` works offline with zero broken images, and an optional standalone script (`npm run seed:cloudinary`) mirrors them to Cloudinary and updates `MediaAsset.secureUrl` plus matching JSONB/string URLs without breaking `AC-2` idempotency.
- **AC-5**: Public read helpers (`getValidatedPageBySlug`, `getValidatedServiceBySlug`, and validated readers for `BlogPost`, `PricingPlan`, `PortfolioItem`, and `Testimonial`) validate DB payloads with Zod `safeParse`; an intentionally unpublished record (`DRAFT` or `ARCHIVED`) returns unpublished/404, whereas DB unreachable, unseeded empty DB, or invalid Zod payload logs the error and returns the typed static fallback.
- **AC-6**: Passing `--force-reset` when `NODE_ENV=production` is rejected immediately with a non zero exit code unless `ALLOW_PRODUCTION_SEED_RESET=true` is explicitly set.

## Options considered

### Option 1: Non Destructive Prisma TypeScript Seed with `public/seed-assets/` and Zod Fallback

Copy CMS images into `public/seed-assets/`, extract framework free TS seed modules shared between `prisma/seed.ts` and public fallbacks, insert missing records safely by unique `key`/`slug`, and run an optional `seed:cloudinary` script later for CDN optimization.

**Pros**:
- Works 100% offline with Docker Postgres and zero external API keys required for `prisma db seed`.
- Safe in CI/deploy pipelines because admin edits, leads, and auth tables are never overwritten.
- Prevents `tsx` `ERR_UNKNOWN_FILE_EXTENSION` crashes by removing webpack asset imports from seed data modules.

**Cons**:
- Requires maintaining typed static fallback modules alongside DB schemas until legacy static fallbacks are intentionally retired.
- Requires copying CMS assets from `src/**/assets/` into `public/seed-assets/` as an upfront step.

### Option 2: Destructive Overwrite Seed with Mandatory Cloudinary Upload

Every seed run uploads all local images to Cloudinary and overwrites all CMS tables with static defaults.

**Pros**:
- Guarantees database and Cloudinary state match static files on every run.

**Cons**:
- Destroys admin edits whenever a deploy or migration re runs the seed.
- Fails completely offline or without Cloudinary API credentials configured.

### Option 3: Raw SQL Dump Seed

Export a single `seed.sql` file and execute it via `psql`.

**Pros**:
- Fast execution with zero TypeScript dependencies.

**Cons**:
- Bypasses Zod validation, Better Auth `scrypt` password hashing, and Prisma types, making JSONB section changes brittle.

## Decision

**Chosen option**: Option 1: Non Destructive Prisma TypeScript Seed with `public/seed-assets/` and Zod Fallback.

Weezard will seed all existing website data through modular Prisma 7 TypeScript seeders configured in `prisma.config.ts` (loading `.env.local` and `.env` and connecting via `PrismaPg`), using `public/seed-assets/` string paths, `better-auth/crypto` password hashing, and Zod validated static fallbacks on public reads.

**Implementation skills**: `prisma-database-setup` (`prisma/skills`, `.agents/skills/prisma-database-setup/`) · `prisma-client-api` (`prisma/skills`, `.agents/skills/prisma-client-api/`) · `prisma-cli` (`prisma/skills`, `.agents/skills/prisma-cli/`) · `better-auth-best-practices` (`better-auth/skills`, `.agents/skills/better-auth-best-practices/`) · `cloudinary-next` (`cloudinary-devs/skills`, `.agents/skills/cloudinary-next/`)

## Rationale

Option 1 directly solves the `StaticImageData` webpack mismatch and protects live admin content from being overwritten across deploys. Copying CMS images to `public/seed-assets/` makes `prisma db seed` work inside standalone `tsx` CLI scripts and Docker `/app/public` builds without requiring live Cloudinary credentials on day one. Distinguishing intentional `DRAFT`/`ARCHIVED` states from DB/Zod errors ensures admins can unpublish pages once live while still guaranteeing zero broken layouts during partial rollouts.

## Feature design

**Data model sketch**:
Uses the core entities from `Spec 0001` (`0001-backend-stack-and-data-model/index.md`) with these extraction rules:
- `PageTemplate` (`8` keys: `home`, `about-us`, `contact-us`, `pricing`, `blog`, `portfolio`, `reviews`, `services`) and `Page` (`slug` unique).
- `ServiceTemplate` (`3` keys: `web-design`, `web-development`, `digital-marketing`) and `Service` (keeps `/services/website-development` as a Next.js redirect only; per service pricing overrides such as Digital Marketing's `$199`/`$499+`/`$899+` live inside `Service.sections.pricing`).
- `PricingPlan`: seeds the 3 canonical tiers (`starter`, `growth`, `scale`, `yearlyCents: null`, `isStartingPrice: true` for Growth and Scale).
- `PortfolioItem` + `PortfolioMedia`: seeds the 27 portfolio grid items with deterministic default `clientName`/`summary`/`challenge`/`solution` values, sets `isFeatured: true` for hero carousel items, and attaches `CASE_STUDY_DATA` plus 5 ordered `PortfolioMedia` rows to `finance-management-app`.
- `BlogPost`: seeds the featured post (`what-does-ppc-stand-for`) with full structured `content` JSON plus the 38 feed articles (parsing `readTimeMinutes` from `"3 MIN READ"` strings and providing starter `excerpt`/`content` JSON and `authorName` fallback `"Nahian Mussarat Isha"`).
- `Testimonial`: seeds reviews with required `category` (`Website Design` | `Web Development` | `Digital Marketing`), `Float` `rating`, and split `authorRole` / `companyName`.
- `MediaAsset`: seeded with `publicId: "local/<asset-key>"`, `url: "/seed-assets/..."`, `secureUrl: "/seed-assets/..."`, and `mimeType`/`bytes` read via `fs.statSync`.

**API surface**:
CLI scripts and internal server read helpers (no public HTTP write endpoints):

| Entry point | Type | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `npx prisma db seed` | CLI (`prisma/seed.ts`) | `--force-reset` (opt), `SEED_ADMIN_*` env (opt) | Inserted/skipped counts per entity | Local DB / CLI | Non zero exit on `--force-reset` in production, partial admin env, or Zod failure |
| `npm run seed:cloudinary` | CLI (`prisma/seed-cloudinary.ts`) | Cloudinary env vars | Updates `MediaAsset.secureUrl` and matching local URLs in JSONB/string fields | Local DB + Cloudinary API | Fails fast if Cloudinary env vars are missing |
| `getValidatedPageBySlug(slug)` / `getValidatedServiceBySlug(slug)` | Server helpers | `slug: string` | Validated DB record, `null` (404) if `DRAFT`/`ARCHIVED`, or static fallback on DB/Zod error | Public read | Logs Zod/DB error and returns static fallback |
| `getValidatedBlogPosts` / `PricingPlans` / `PortfolioItems` / `Testimonials` | Server helpers | Filter/slug params | Validated published DB records or static fallback on DB/Zod error | Public read | Logs Zod/DB error and returns static fallback |

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| Seed `PageTemplate` & `Page` | Hero, sections, FAQ, SEO copy | Extracted from `src/app/[locale]/(frontend)/` static modules into pure TS seed files |
| Seed `ServiceTemplate` & `Service` | 3 template schemas + service sections + per service pricing | Extracted from `services/web-design`, `web-development`, `digital-marketing` |
| Seed `BlogPost` | `title`, `excerpt`, `content` JSON, `isFeatured`, `readTimeMinutes` | Extracted from `blog/sections/blog-feed/data.ts` and `blog/[slug]/ArticleContent.tsx` |
| Seed `PricingPlan` | `monthlyCents`, `isStartingPrice`, `priceDisplay`, `features` | Extracted from `pricing` static data (`pricingData.ts`) |
| Seed `PortfolioItem` & `PortfolioMedia` | Case studies + ordered `{ src, alt }` gallery | Extracted from `portfolio/sections/portfolio-grid/data.ts`, `hero-carousel`, and `portfolio/[slug]/content.ts` |
| Seed `Testimonial` | `category`, `rating` (`Float`), `quote`, `authorName`, `authorRole`, `companyName` | Extracted from `reviews/sections/testimonials/` and `home/sections/testimonials/` |
| Seed initial `AdminUser` | `email`, `scrypt` hashed `password` in `Account` | `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` via `hashPassword` (`better-auth/crypto`) |

**Key invariants**:
- Every seeded JSON section passes the exact Zod schema in `src/lib/validation/templates/` before insertion.
- Re running `npx prisma db seed` without `--force-reset` checks existence by unique `key`/`slug` (and `MediaAsset.url`) so neither admin edits nor `seed:cloudinary` URL updates cause duplicates.
- `--force-reset` is blocked in production unless `ALLOW_PRODUCTION_SEED_RESET=true`, preserves `AdminUser`, `Session`, `Account`, `Verification`, `Lead`, and admin uploaded `MediaAsset` rows, and deletes CMS tables in `Restrict` safe order (`PortfolioMedia` -> `PortfolioItem`, `BlogPost`, `PricingPlan`, `Testimonial`, `Service` -> `ServiceTemplate`, `Page` -> `PageTemplate`, local `MediaAsset`s).
- `AdminUser` seeding runs only when `adminUser.count() === 0`.

**Security model**:
- CLI seed scripts run only in trusted developer/CI environments with direct `DATABASE_URL` access; never exposed via HTTP routes.
- `SEED_ADMIN_PASSWORD` (>= 8 chars) is read from env vars only, hashed via `hashPassword` from `better-auth/crypto`, and never logged or committed.

**Configuration required**:
- `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`: Initial admin credentials hashed into `Account.password` when zero admins exist.
- `ALLOW_PRODUCTION_SEED_RESET`: Optional explicit guard required if `--force-reset` is ever run when `NODE_ENV=production`.

**Critical test scenarios**:
- Happy path: Running `npx prisma db seed` on an empty DB populates all 8 pages, 3 service templates/services, pricing, portfolio + media, blogs, testimonials, and 1 `AdminUser`, and all sections pass Zod validation, verifies **AC-1**, **AC-3**, **AC-4**.
- Idempotency: Modifying a `PricingPlan` or running `seed:cloudinary`, then re running `npx prisma db seed`, preserves edits and creates zero duplicate rows, verifies **AC-2**, **AC-4**.
- Production safety guard: Running `npx prisma db seed -- --force-reset` with `NODE_ENV=production` aborts before deleting any row, verifies **AC-6**.
- Fallback vs unpublish: Corrupting `Page.sections` logs and returns static fallback, while setting `Page.status = "DRAFT"` returns unpublished/404 instead of falling back, verifies **AC-5**.

## Build plan

Following the **Tracer Bullet** approach, prepare pure assets and the seed runner first, then extract each module cleanly:

1. Copy CMS images to `public/seed-assets/` and configure Prisma 7 seed runner (`prisma.config.ts` loading `.env.local` + `.env`, `PrismaPg` + `pg.Pool` teardown), `--force-reset` safety guard, and `better-auth/crypto` `AdminUser` bootstrapper, satisfies **AC-2**, **AC-3**, **AC-4**, **AC-6**.
2. Extract pure TS data modules and seed the 8 `PageTemplate` + `Page` rows and 3 canonical `ServiceTemplate` + `Service` rows (preserving `/services/website-development` as redirect only) with Zod validation, satisfies **AC-1**, **AC-4**.
3. Extract and seed `PricingPlan` (3 canonical tiers), `PortfolioItem` + `PortfolioMedia`, `BlogPost`, `Testimonial`, and `MediaAsset` metadata (`fs.statSync`), satisfies **AC-1**, **AC-4**.
4. Implement Zod validated public read helpers (respecting `DRAFT`/`ARCHIVED` vs static fallback on DB/Zod errors) across pages, services, blogs, pricing, portfolio, and testimonials, plus `npm run seed:cloudinary`, satisfies **AC-4**, **AC-5**.

## Consequences

**Positive**:
- Every existing page, image, and service retains 100% visual and structural fidelity after switching to database reads.
- Pure framework free seed modules prevent `tsx` webpack import crashes and work offline in Docker Postgres.
- Admins can safely unpublish seeded pages without static fallbacks overriding `DRAFT` status.

**Negative / tradeoffs**:
- Copying CMS images into `public/seed-assets/` temporarily duplicates static asset references until legacy component ES imports are retired.
- Running `seed:cloudinary` is a separate step if the team wants seeded images served from Cloudinary CDN instead of `public/seed-assets/`.

**Neutral**:
- Initial seed targets English (`en`) content as scoped, leaving Portuguese (`pt`) DB fields deferred.

## Follow-up

- [ ] Define the per template Zod section schemas in `src/lib/validation/templates/` during `#1` / `#11` implementation so Step 2 of the seed build validates against real contracts.
- [ ] Run `#1` (`Backend stack & core data model`) build first via `/develop backend stack & core data model` so the Prisma schema and Postgres container exist before running `#11`.
