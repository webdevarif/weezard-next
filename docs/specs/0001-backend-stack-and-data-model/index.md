# 0001. Backend Stack and Core Data Model

**Date**: 2026-12-07
**Status**: In Progress

## Summary

Weezard will add its backend directly inside the existing Next.js 15 application using PostgreSQL (a relational database) and Prisma 7 ORM (a typed database toolkit). Admin authentication will use Better Auth, uploaded images will live in Cloudinary, and lead emails will go through Resend. Every page, service, blog post, pricing plan, portfolio item, testimonial, and lead maps to a relational table with structured JSON (JavaScript Object Notation) sections so the existing design renders identically from database records.

## Decision

**Chosen option**: Option 1: Unified Next.js 15 Full Stack Monolith (PostgreSQL, Prisma 7 ORM, Better Auth, Cloudinary, Resend, and Zod).

Weezard will run a single Next.js 15 monolith combining Server Actions for admin mutations, Route Handlers for authentication and public endpoints, PostgreSQL via Prisma 7 ORM (`@prisma/adapter-pg`) for relational and JSONB data, Better Auth for admin sessions, Cloudinary (`next-cloudinary@^6`) for media, and Resend for lead notifications.

**Implementation skills**: `prisma-database-setup` (`prisma/skills`, `.agents/skills/prisma-database-setup/`) · `prisma-client-api` (`prisma/skills`, `.agents/skills/prisma-client-api/`) · `prisma-cli` (`prisma/skills`, `.agents/skills/prisma-cli/`) · `better-auth-best-practices` (`better-auth/skills`, `.agents/skills/better-auth-best-practices/`) · `better-auth-security-best-practices` (`better-auth/skills`, `.agents/skills/better-auth-security-best-practices/`) · `email-and-password-best-practices` (`better-auth/skills`, `.agents/skills/email-and-password-best-practices/`) · `cloudinary-next` (`cloudinary-devs/skills`, `.agents/skills/cloudinary-next/`) · `cloudinary-transformations` (`cloudinary-devs/skills`, `.agents/skills/cloudinary-transformations/`) · `resend` (`resend/resend-skills`, `.agents/skills/resend/`) · `react-email` (`resend/react-email`, `.agents/skills/react-email/`)

## Proposed stack

| Layer | Choice | Reason |
|---|---|---|
| Language & Runtime | TypeScript 5.7 on Node.js 22 LTS | Matches existing codebase while meeting Prisma 7 Node >= 20.19.0 requirement (`node:22-alpine` in `Dockerfile`). |
| Framework & API | Next.js 15.1.3 App Router (Server Actions + Route Handlers) | Keeps UI, admin mutations, auth endpoints, and public webhooks in one deployable unit. |
| Primary DB | PostgreSQL 16/17 (Docker Compose locally; Neon, Supabase, or self hosted in production) | Gives ACID transactions, relational foreign keys, and JSONB columns across serverless and VPS hosts. |
| ORM & Migrations | Prisma `7.10.1` (`prisma@^7.10.1`, `prisma.config.ts`, `prisma-client` generator, `@prisma/adapter-pg` + `pg`) | Chosen by engineer for declarative schema modeling, automated migrations, and clean nested writes (pinned to `@7` because npm `latest` currently points to `8.0.0-rc.40`). |
| Validation | Zod (shared client/server schemas + code registry `src/lib/validation/templates/`) | Validates form inputs, Server Actions, and JSON section blocks at runtime. |
| Auth & Sessions | Better Auth (Prisma adapter, `nextCookies()`, `httpOnly` cookie sessions) | Provides TypeScript native auth, secure session cookies, and automatic Prisma schema support. |
| File Storage | Cloudinary (`next-cloudinary@^6` + `cloudinary` Node SDK) | Compatible with Next.js 15.1.3 (`v7` requires Next 16) and delivers automatic WebP/AVIF resizing across Vercel and VPS. |
| Email | Resend (`resend` + `react-email`) | Sends reliable lead notification emails with idempotency keys from serverless or VPS. |
| Hosting | Portable (Vercel or VPS / Docker) | Stack uses standard `DATABASE_URL` / `DIRECT_URL` and cloud media/email APIs with zero host lock in. |

## Core data model

All CMS entities standardize on `String @id @default(cuid())` (and Better Auth `advanced.database.generateId` aligned to string IDs), plus `createdAt` and `updatedAt` timestamps.

| Entity | Key Fields | Foreign Keys & Indexes | Cardinality & Rules |
|---|---|---|---|
| `AdminUser` | `name`, `email` (unique), `emailVerified`, `image`, `role` (`ADMIN`), timestamps | Mapped via Better Auth `user: { modelName: "adminUser" }` | `1:N` with `Session`, `Account`, `MediaAsset`, `BlogPost`; `disableSignUp: true` |
| `Session` | `token` (unique), `expiresAt`, `ipAddress?`, `userAgent?`, timestamps | `userId` → `AdminUser.id` (`Cascade`), `@@index([userId])` | Better Auth active sessions |
| `Account` | `accountId`, `providerId`, `accessToken?`, `refreshToken?`, `idToken?`, `accessTokenExpiresAt?`, `refreshTokenExpiresAt?`, `scope?`, `password?`, timestamps | `userId` → `AdminUser.id` (`Cascade`), `@@unique([providerId, accountId])`, `@@index([userId])` | Stores credential password hashes and OAuth tokens |
| `Verification` | `identifier`, `value`, `expiresAt`, timestamps | `@@index([identifier])` | Better Auth verification and password reset tokens (no `userId`) |
| `MediaAsset` | `publicId` (unique), `url`, `secureUrl`, `filename`, `mimeType`, `bytes`, `width?`, `height?`, `altText?`, `folder?`, `createdAt` | `uploadedById?` → `AdminUser.id` (`SetNull`), `@@index([uploadedById])` | `1:N` referenced by `BlogPost`, `PortfolioItem`, `PortfolioMedia`, `Service` |
| `PageTemplate` | `key` (unique, e.g. `home`, `about-us`, `contact-us`, `pricing`), `name`, `description?`, `fieldSchema` (JSON UI metadata), `defaultSections` (JSON), timestamps | None | `1:N` with `Page` (`onDelete: Restrict`) |
| `Page` | `slug` (unique), `title`, `status` (`DRAFT` \| `PUBLISHED` \| `ARCHIVED`), `sections` (JSONB), `seoTitle?`, `seoDescription?`, `ogImageUrl?`, `publishedAt?`, timestamps | `templateId` → `PageTemplate.id` (`Restrict`), `@@index([status])`, `@@index([templateId])` | `N:1` to `PageTemplate`; flat or route segment slug |
| `ServiceTemplate` | `key` (unique: `web-design`, `web-development`, `digital-marketing`), `name`, `description?`, `fieldSchema` (JSON UI metadata), `defaultSections` (JSON), timestamps | None | `1:N` with `Service` (`onDelete: Restrict`) |
| `Service` | `slug` (unique), `title`, `shortDescription`, `status` (`DRAFT` \| `PUBLISHED` \| `ARCHIVED`), `sortOrder`, `sections` (JSONB), `seoTitle?`, `seoDescription?`, timestamps | `templateId` → `ServiceTemplate.id` (`Restrict`), `heroImageId?` → `MediaAsset.id` (`SetNull`), `@@index([status, sortOrder])`, `@@index([templateId])` | `N:1` to `ServiceTemplate` |
| `BlogPost` | `slug` (unique), `title`, `excerpt`, `content` (`Json`), `category`, `tags` (`String[]`), `isFeatured` (`Boolean`), `readTimeMinutes` (`Int`), `status` (`DRAFT` \| `PUBLISHED` \| `ARCHIVED`), `seoTitle?`, `seoDescription?`, `publishedAt?`, timestamps | `coverImageId?` → `MediaAsset.id` (`SetNull`), `authorId?` → `AdminUser.id` (`SetNull`), `@@index([status, publishedAt])`, `@@index([category, status])`, `@@index([authorId])` | Structured JSON supports TOC and subsections in `ArticleContent` |
| `PricingPlan` | `slug` (unique), `name`, `badge?`, `description`, `monthlyCents` (`Int`), `yearlyCents?` (`Int`), `isStartingPrice` (`Boolean`), `priceDisplay?`, `currency`, `billingLabel`, `features` (JSONB), `ctaLabel`, `ctaHref`, `isHighlighted`, `sortOrder`, `status` (`DRAFT` \| `PUBLISHED` \| `ARCHIVED`), timestamps | `@@index([status, sortOrder])` | Supports `"$150+"` style display alongside exact integer cents |
| `PortfolioItem` | `slug` (unique), `title`, `clientName`, `category`, `summary`, `challenge`, `solution`, `projectUrl?`, `caseStudy` (`Json?`), `tags` (`String[]`), `isFeatured`, `sortOrder`, `status` (`DRAFT` \| `PUBLISHED` \| `ARCHIVED`), timestamps | `thumbnailId?` → `MediaAsset.id` (`SetNull`), `@@index([status, isFeatured, sortOrder])` | Case study JSON holds comparison banner and metadata |
| `PortfolioMedia` | `sortOrder`, `altText?`, `caption?` | `portfolioItemId` → `PortfolioItem.id` (`Cascade`), `mediaAssetId` → `MediaAsset.id` (`Restrict`), `@@index([portfolioItemId, sortOrder])` | Preserves ordered gallery `{ src, alt }` with FK integrity |
| `Testimonial` | `source` (`MANUAL` \| `GOOGLE`), `externalId?` (unique), `category` (`Website Design` \| `Web Development` \| `Digital Marketing`), `authorName`, `authorRole?`, `companyName?`, `authorAvatarUrl?`, `rating` (`Float`), `quote`, `status` (`PENDING` \| `APPROVED` \| `HIDDEN`), `isFeatured`, `sortOrder`, `syncedAt?`, timestamps | `@@index([status, isFeatured, sortOrder])`, `@@index([category, status])` | `Float` supports `4.5` ratings; unique `externalId` prevents duplicate Google syncs |
| `Lead` | `source` (`CONTACT_FORM` \| `CONSULTATION_MODAL` \| `BLOG_SIDEBAR`), `name`, `email`, `phone?`, `company?`, `serviceInterest?`, `budgetRange?`, `preferredContactTime?`, `message`, `status` (`NEW` \| `CONTACTED` \| `QUALIFIED` \| `ARCHIVED`), `notes?`, `notifiedAt?`, timestamps | `@@index([status, createdAt])` | Stores form submissions and Resend notification timestamp |

**Key invariants & runtime contracts**:
- Every template in use (`PageTemplate`, `ServiceTemplate`) blocks deletion (`Restrict`) while any `Page` or `Service` references it.
- Runtime Zod validation lives in code (`src/lib/validation/templates/` keyed by `template.key`), while DB `fieldSchema` stores UI form metadata only; every `Page` and `Service` write passes `safeParse` so existing React components never receive malformed props.
- Edge `src/middleware.ts` (`next-intl`) excludes `/admin` and `/api` from locale prefixing and uses optimistic cookie check (`getSessionCookie`) only; full `auth.api.getSession({ headers: await headers() })` runs on the Node.js server in `/admin` layouts, Server Actions, and API routes.
- `next.config.ts` adds `res.cloudinary.com` to `images.remotePatterns`, and `package.json` runs `prisma generate` in `postinstall` / `prebuild` (and `Dockerfile` before `npm run build`).
- `POST /api/leads` persists the `Lead` row first, sends via Resend using `idempotencyKey: "lead-notification/" + lead.id`, inspects `{ data, error }` (since Resend SDK does not throw), and sets `notifiedAt` only on success.
- Google reviews use `externalId` upsert so repeated sync runs update existing entries without duplicates and default new imports to `PENDING`.

**Configuration required**:
- `DATABASE_URL` and `DIRECT_URL`: Pooled PostgreSQL URL for runtime and direct unpooled URL for Prisma migrations.
- `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`: Local Docker Compose PostgreSQL variables (loaded consistently via `.env` / `.env.local`).
- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_TRUSTED_ORIGINS`, `NEXT_PUBLIC_SITE_URL`: Session signing secret, canonical base URL, and allowed preview/www origins.
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Client widget and server signed upload credentials for `next-cloudinary@^6`.
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `LEAD_NOTIFICATION_EMAIL`: Resend API key, verified sender address, and destination inbox.
- `GOOGLE_PLACES_API_KEY`, `GOOGLE_PLACE_ID`: Used in Slice 4 (`#9 Testimonials & Google live reviews sync`).

## Consequences

**Positive**:
- Zero separate backend deployment; the existing Next.js 15 app serves both the public marketing site and the `/admin` CMS.
- Exact Better Auth models, `Float` ratings, `PortfolioMedia` relations, and `next-cloudinary@^6` pinning prevent migration churn and build failures during `/develop`.
- Portable across Vercel serverless and Docker/VPS hosts because PostgreSQL, Cloudinary, and Resend are externalized over standard environment variables.

**Negative / tradeoffs**:
- Prisma 7 requires `@prisma/adapter-pg`, `node:22-alpine`, `prisma.config.ts`, and `prisma generate` in build scripts, adding setup steps compared to raw SQL builders.
- Pooled serverless Postgres connections require maintaining both `DATABASE_URL` and `DIRECT_URL` for migrations.
- Relying on Cloudinary and Resend introduces external SaaS credentials and free tier/usage quotas to monitor.

**Neutral**:
- Existing `en`/`pt` i18n routing remains untouched; admin content fields start in English (`en`) as scoped, with Portuguese (`pt`) CMS columns deferred to a later migration.
- Local development uses Docker Compose PostgreSQL 16/17 so team members can run migrations offline without touching production data.

## Follow-up

- [ ] `prisma-database-setup`, `prisma-client-api`, `prisma-cli`, and `zod` conventions belong in root `AGENTS.md` `## Rules` because ORM and validation patterns apply project wide.
- [ ] Area specific conventions should be linked from root `AGENTS.md` once created: `better-auth-*` and `email-and-password-best-practices` in `src/lib/auth/AGENTS.md`, `cloudinary-*` in `src/lib/storage/AGENTS.md`, and `resend`/`react-email` in `src/lib/email/AGENTS.md`.
- [ ] Optional MCP servers skipped for now: Prisma MCP (`https://mcp.prisma.io/mcp`), Cloudinary Asset Management MCP (`https://asset-management.mcp.cloudinary.com/mcp`), and Resend MCP can be connected later in MCP settings for live DB/media/email inspection.
- [ ] Design `#11 Existing website data seeding` next (`/architect existing website data seeding`) before building Slice 1 so existing static copy and assets map cleanly into the seeded schema.

## Rationale

Reasoning, stack comparisons, and references: see [rationale.md](rationale.md).
