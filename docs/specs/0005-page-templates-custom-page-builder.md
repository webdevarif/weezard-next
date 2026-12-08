# 0005. Page Templates and Custom Page Builder

**Date**: 2026-12-08
**Status**: Accepted

## Summary

Weezard will turn its eight existing marketing pages into editable, database backed templates inside `/admin/pages` and add a dynamic `[slug]` public route so admins can create and publish new custom pages without code changes. Every page save validates its JSON section blocks against the code registry in `src/lib/validation/templates/` and blocks collisions with reserved route slugs. One shared template renderer powers both the eight core marketing pages and custom `[slug]` pages so existing Tailwind layouts, Framer Motion effects, and GSAP animations stay intact.

## Context

`Spec 0001` and `Spec 0002` already created and seeded the `PageTemplate` (8 rows) and `Page` (8 core marketing pages) tables, along with Zod schemas in `src/lib/validation/templates/page-templates.ts` and `getValidatedPageBySlug()` in `src/lib/cms/public-readers.ts`. However, `/admin/pages` is still a placeholder screen, and all eight public routes under `src/app/[locale]/(frontend)/` still read hardcoded static data instead of PostgreSQL.

Several technical constraints shape this feature. First, existing section components (`HeroBanner`, `Pricing`, `Faq`, `PromoBanner`, and per page `PageContent.tsx` files) expect prop shapes that differ in places from the normalized Zod schemas in `page-templates.ts`. Second, custom `[slug]` pages live at `src/app/[locale]/(frontend)/[slug]/page.tsx`, so user chosen slugs must not shadow existing static routes, locale codes, `/admin`, `/api`, or `/home`. Third, `next-intl` serves every public route under `/[locale]/...` (`en` and `pt`), so saving or publishing a page in the admin must revalidate both locale paths immediately.

## Requirements

**User stories**:
- As an admin, I want to browse all pages and templates at `/admin/pages`, pick one of the eight pre made page templates, edit title, slug, SEO metadata, and structured section blocks, and publish or save as draft.
- As an admin, I want to edit content and SEO fields on the eight existing core marketing pages (`home`, `about-us`, `contact-us`, `pricing`, `blog`, `portfolio`, `reviews`, `services`) without accidentally renaming or deleting their system URLs.
- As a site visitor, I want published core pages and newly created custom `/[slug]` pages to render with the exact Weezard layout, animations, and optimized images, while unpublished drafts return `404`.

**Acceptance criteria**:
- **AC-1**: Authenticated admins opening `/admin/pages` see a paginated, searchable, status filterable list of all `Page` records (showing title, slug, template name, status badge, updated date, and system vs custom indicator) backed by `GET /api/admin/pages` and `GET /api/admin/page-templates`.
- **AC-2**: On `/admin/pages/new`, picking any `PageTemplate` pre populates `sections` from `template.defaultSections` and renders structured form controls (text, textarea, links, lists, repeatable cards/steps/FAQs/tiers/rows, and `MediaPicker` image selectors) ordered by `template.fieldSchema.sections`, plus an option to reset a section to its template default.
- **AC-3**: Saving via `POST /api/admin/pages` (`pageCreateSchema`) or `PATCH /api/admin/pages/[id]` (`pageUpdateSchema` with optional fields, no `status` default, and immutable `templateId`) normalizes empty optional SEO/OG strings to `null`, rejects `#` anchors on `ogImageUrl` (allowing `http://`, `https://`, or `/...`), validates `sections` with `validateTemplateSections(template.key, sections)`, rejects duplicate slugs (`409 Conflict`), enforces reserved slug rules (`422` when creating or renaming a page to `home`, `about-us`, `contact-us`, `pricing`, `blog`, `blogs`, `portfolio`, `reviews`, `services`, `admin`, `api`, `en`, `pt`, `_next`, `_vercel`, `seed-assets`, `favicon.ico`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, `site.webmanifest`), sets `publishedAt` on transition to `PUBLISHED` when unset, and calls `revalidatePath` across all `next-intl` locale paths (`/${locale}` for `home`, `/${locale}/${slug}` for others, plus `/admin/pages`).
- **AC-4**: Seeded system pages (`slug` in `PAGE_TEMPLATE_KEYS`) keep their slug locked in the UI and API (`PATCH` rejects slug changes with `422`), and `DELETE /api/admin/pages/[id]` deletes custom pages (`200`) while rejecting deletion of seeded system pages with `409 Conflict`.
- **AC-5**: All `/api/admin/pages*` and `/api/admin/page-templates` endpoints enforce `requireAdminApi()` (`401` JSON for unauthorized callers) and `/admin/pages*` routes enforce `requireAdminSession()` (redirecting unauthenticated visitors to `/admin/login`).
- **AC-6**: Published custom pages created from any of the eight `PageTemplate` keys render live at `/[locale]/[slug]` via `src/app/[locale]/(frontend)/[slug]/page.tsx` (`export const dynamic = "force-dynamic"`) using a shared `PageTemplateRenderer` inside `BaseLayout` with the template's configured `footerVariant`, emitting `seoTitle`, `seoDescription`, and `ogImageUrl` metadata; `generateMetadata()` and the page component both check `isReservedPageSlug(slug)` first so `DRAFT`, `ARCHIVED`, unknown slugs, and reserved slugs (such as `/home`) return `notFound()`.
- **AC-7**: All eight core marketing routes (`(home)`, `about-us`, `contact-us`, `pricing`, `blog`, `portfolio`, `reviews`, `services`) run with `export const dynamic = "force-dynamic"`, load live data via `getValidatedPageBySlug()`, populate `generateMetadata()` from CMS SEO fields (falling back to existing localized/static metadata when blank), return `notFound()` when a core page is intentionally set to `DRAFT` or `ARCHIVED`, and preserve existing layout, animations, and visuals via typed adapter helpers and section level CMS prop overrides.

## Options considered

### Option 1: Route Handlers, Structured Descriptor Driven Builder, and Shared Template Adapters

Use authenticated JSON Route Handlers under `/api/admin/pages*` (matching `/api/admin/media/*`), build modular client section editors driven by a code first descriptor map paired with `validateTemplateSections()`, and refactor each `PageContent` component to accept optional CMS `sections` via typed adapters so both the eight core routes and `[slug]` share `PageTemplateRenderer`.

**Pros**:
- Matches existing Slice 1 Route Handler patterns (`requireAdminApi()`, structured `401`/`409`/`422` JSON) and cleanly supports client side testing with Vitest.
- Avoids duplicating eight full page layouts by sharing one `PageTemplateRenderer` across core routes and `[slug]`.
- Keeps existing Tailwind classes, Framer Motion, and GSAP animations intact with typed adapter fallbacks.

**Cons**:
- Requires adding typed adapter functions and optional props across the eight existing `PageContent` and section components.

### Option 2: Server Actions with Raw JSON Editor and Separate `[slug]` Renderer

Use Next.js Server Actions with a raw JSON textarea for `sections`, and build a separate generic block renderer only for `[slug]` while leaving the eight marketing pages untouched.

**Pros**:
- Fewer changes to existing `src/app/[locale]/(frontend)/` files.

**Cons**:
- Raw JSON editing fails the usability goal for non technical admins and bypasses `MediaPicker` integration.
- Leaving the eight core marketing pages hardcoded means admin edits to seeded pages never appear on the live site, and a separate `[slug]` renderer drifts visually from the real templates.

## Decision

**Chosen option**: Option 1: Route Handlers, Structured Descriptor Driven Builder, and Shared Template Adapters.

Weezard will manage pages through authenticated Route Handlers (`/api/admin/pages`, `/api/admin/pages/[id]`, `/api/admin/page-templates`), a modular structured section builder under `/admin/pages` with `MediaPicker`, and a shared `PageTemplateRenderer` plus typed adapters powering both the eight core marketing routes and `src/app/[locale]/(frontend)/[slug]/page.tsx`.

**Implementation skills**: `prisma-client-api` (`prisma/skills`, `.agents/skills/prisma-client-api/`) · `zod` (`zod`, `.agents/skills/zod/`) · `vercel-react-best-practices` (`vercel/skills`, `.agents/skills/vercel-react-best-practices/`) · `vitest` (`antfu/skills`, `.agents/skills/vitest/`) · `react-testing-library` (`itechmeat/llm-code`, `.agents/skills/react-testing-library/`)

## Rationale

Option 1 keeps API auth, status codes, and testability consistent with Slice 1 (`/api/admin/media/*`) while guaranteeing that every saved `sections` object satisfies `validateTemplateSections` before reaching PostgreSQL. Powering both the eight core routes and `[slug]` from `PageTemplateRenderer` with typed adapters ensures pixel fidelity on existing pages while letting admins launch unlimited custom landing pages using any of the eight proved templates.

## Feature design

**Data model sketch**:
Uses existing `PageTemplate` and `Page` models from `prisma/schema.prisma` (no new migration required):
- `PageTemplate`: `id` (`cuid`), `key` (unique: `home` | `about-us` | `contact-us` | `pricing` | `blog` | `portfolio` | `reviews` | `services`), `name`, `description?`, `fieldSchema` (`{ sections: string[] }`), `defaultSections` (`Json`), `createdAt`, `updatedAt`.
- `Page`: `id` (`cuid`), `slug` (unique), `title`, `status` (`DRAFT` | `PUBLISHED` | `ARCHIVED`), `sections` (`Json`), `seoTitle?`, `seoDescription?`, `ogImageUrl?`, `publishedAt?`, `templateId` (FK to `PageTemplate.id`, `onDelete: Restrict`), `createdAt`, `updatedAt`.

**State transitions**:
- `DRAFT -> PUBLISHED`: sets `publishedAt = new Date()` when `publishedAt` is null (or preserves existing `publishedAt` on re publish / edit).
- `PUBLISHED -> DRAFT | ARCHIVED`: hides page from public routes (`getValidatedPageBySlug` returns `null`) while keeping `publishedAt` history intact.

**API surface**:
| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/api/admin/page-templates` | GET | none | `{ items: PageTemplateDto[] }` | `requireAdminApi()` | `401` unauthorized |
| `/api/admin/pages` | GET | `q?`, `status?`, `templateKey?`, `page?`, `pageSize?` | `{ items: PageSummaryDto[], total, page, pageSize, totalPages }` | `requireAdminApi()` | `401` unauthorized, `422` invalid query |
| `/api/admin/pages` | POST | `title`, `slug`, `templateId`, `status`, `sections`, `seoTitle?`, `seoDescription?`, `ogImageUrl?` | `{ item: PageDetailDto }` (`201`) | `requireAdminApi()` | `401` unauthorized, `404` template missing, `409` duplicate slug, `422` `pageCreateSchema` or reserved slug |
| `/api/admin/pages/[id]` | GET | `id` path param | `{ item: PageDetailDto }` | `requireAdminApi()` | `401` unauthorized, `404` not found |
| `/api/admin/pages/[id]` | PATCH | partial/full `title?`, `slug?`, `status?`, `sections?`, `seoTitle?`, `seoDescription?`, `ogImageUrl?` (`pageUpdateSchema`) | `{ item: PageDetailDto }` | `requireAdminApi()` | `401` unauthorized, `404` not found, `409` duplicate slug, `422` locked system slug or Zod error |
| `/api/admin/pages/[id]` | DELETE | `id` path param | `{ deleted: true, id }` | `requireAdminApi()` | `401` unauthorized, `404` not found, `409` protected system page |

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| Admin pages table | Title, slug, template name, status, `isSystemPage`, updated timestamp | `prisma.page.findMany` joined with `template.key` and `template.name`; `isSystemPage = PAGE_TEMPLATE_KEYS.includes(page.slug)` |
| New page section defaults | Initial `sections` object and ordered section list | `PageTemplate.defaultSections` and `PageTemplate.fieldSchema.sections` from PostgreSQL |
| Custom `[slug]` render | Page metadata, template key, validated `sections` | `getValidatedPageBySlug(slug)` in `src/lib/cms/public-readers.ts` |
| Core 8 marketing pages | Page metadata and live `sections` | `getValidatedPageBySlug(coreSlug)` (`"home"`, `"about-us"`, `"contact-us"`, `"pricing"`, `"blog"`, `"portfolio"`, `"reviews"`, `"services"`) |
| Shared `Pricing` / `Faq` / `PromoBanner` props | UI formatted props (`FaqDataProps`, `PricingDataProps`, `PromoBannerProps`) | Typed adapter functions in `src/lib/cms/page-adapters.ts` transforming `validateTemplateSections` output (grouping flat `faqs.items` by `category ?? "General"`, mapping `pricingTierSummarySchema[]`, and converting `promoBannerSchema.cta` to `primaryButton`) |
| Section components across 8 templates | Section copy, stats, cards, steps, comparison rows, and CMS image URLs | Optional CMS prop overrides on child section components (`HeroBanner`, `ResultsNumber`, `AboutCounter`, `ComparisonMatrix`, `WhyChooseMatrix`, etc.), parsing numeric stat targets (`"250+"` -> `250`, `"+"`) for GSAP counters and keeping static defaults for decorative assets not in `Page.sections` |
| `BaseLayout` `footerVariant` | `"default"` / `"secondary"` / `"mobile-secondary"` | `getTemplateFooterVariant(templateKey)`: `"home"` -> `"default"`, `"about-us" \| "contact-us" \| "pricing" \| "blog" \| "portfolio"` -> `"secondary"`, `"reviews" \| "services"` -> `"mobile-secondary"` |
| Page `ogImageUrl` and section images | Safe image URL and alt text | Selected via `MediaPicker` (`MediaAsset.secureUrl`, `altText`) or validated via `safeAssetUrlSchema` (`ogImageUrl`: `http(s)://` or `/...`, no `#` anchors; `""` normalized to `null`) |

**Key invariants**:
- Every `Page` write (`POST` via `pageCreateSchema` and `PATCH` via `pageUpdateSchema` with no `status` default) normalizes `"" -> null` on optional SEO/OG strings, rejects `#` anchors on `ogImageUrl`, and runs `validateTemplateSections(template.key, sections)` before hitting Prisma; `templateId` is immutable after creation.
- `isSystemPage(slug)` (`PAGE_TEMPLATE_KEYS.includes(slug)`) locks slug renames (`422`) and blocks deletion (`409`).
- Custom pages cannot claim any slug in `RESERVED_PAGE_SLUGS` (the 8 system page slugs, `blogs`, `en`, `pt`, `admin`, `api`, `_next`, `_vercel`, `seed-assets`, `favicon.ico`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, `site.webmanifest`).
- `src/app/[locale]/(frontend)/[slug]/page.tsx` and its `generateMetadata()` check `isReservedPageSlug(slug)` first (calling `notFound()`, preventing `/home` duplicate access or leaked SEO tags) and never trigger `seed` fallback for non seeded slugs.
- All eight core `page.tsx` routes and `[slug]/page.tsx` export `dynamic = "force-dynamic"` so live DB reads and `DRAFT` unpublishing take effect immediately without stale build time prerendering.
- Every `POST`, `PATCH`, and `DELETE` calls locale aware `revalidatePath` on actual `next-intl` locale routes (`/${locale}` for `home`, `/${locale}/${slug}` for others, across `"en"` and `"pt"`) plus `/admin/pages`.
- `Page.ogImageUrl` and `Page.sections` store URL strings without `MediaAsset` FKs (per `Spec 0004` boundary, `countMediaAssetReferences()` does not block deleting an image referenced only in a `Page`), so page image rendering handles missing/external URLs gracefully.
- Portuguese (`pt`) CMS fields and multi role permissions remain deferred and out of scope.

**Security model**:
- Every `/api/admin/pages*` and `/api/admin/page-templates` handler calls `requireAdminApi()` first and verifies `AdminRole.ADMIN` against PostgreSQL.
- Every `/admin/pages*` page runs inside `(dashboard)/layout.tsx` (`force-dynamic`) and calls `requireAdminSession()`.
- All URLs (`ogImageUrl`, `cta.href`, image `src`) are validated through `safeHrefOrAssetSchema` (`http:`, `https:`, `/...`, `#...` only; `javascript:`, `vbscript:`, `data:`, and `//` rejected).
- Public `[slug]` and core pages render only `PUBLISHED` pages validated through `validateTemplateSections`.

**Critical test scenarios**:
- Happy path: Admin loads `/admin/pages/new`, selects a `PageTemplate`, edits sections and SEO fields, saves and publishes via `POST /api/admin/pages`, and visits `/en/<custom-slug>` where `PageTemplateRenderer` renders the published sections and SEO metadata, verifying **AC-1**, **AC-2**, **AC-3**, **AC-6**.
- Failure case: Creating a custom page with a reserved slug (`"pricing"`, `"admin"`, `"home"`) or invalid section payload returns `422`; renaming or deleting a seeded system page returns `422` / `409`; visiting a `DRAFT` page returns `notFound()`, verifying **AC-3**, **AC-4**, **AC-6**, **AC-7**.
- Auth and permission: Calling `/api/admin/pages`, `/api/admin/pages/[id]`, or `/api/admin/page-templates` without an admin session returns `401` JSON; visiting `/admin/pages` unauthenticated redirects to `/admin/login`, verifying **AC-5**.

## Build plan

1. Build shared page builder domain helpers (`src/lib/cms/page-slugs.ts` reserved and system slug guards, `src/lib/cms/page-revalidate.ts` locale path revalidation, `src/lib/validation/pages.ts` `pageCreateSchema`/`pageUpdateSchema`/`pageQuerySchema` with empty string normalization and `ogImageUrl` `safeAssetUrlSchema`) and update `getValidatedPageBySlug()` if needed for `safeAssetUrlSchema`, plus typed admin Route Handlers (`/api/admin/page-templates`, `/api/admin/pages`, `/api/admin/pages/[id]`) enforcing `requireAdminApi()` (`401`) and `validateTemplateSections()`, satisfies **AC-1**, **AC-3**, **AC-4**, **AC-5**.
2. Build modular `/admin/pages` UI (`/admin/pages` list with search/status/template filters, `/admin/pages/new` template picker and builder, `/admin/pages/[id]` editor, and structured section field components under `src/app/admin/(dashboard)/pages/components/` with `MediaPicker` and per section default reset), satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**.
3. Build `src/lib/cms/page-adapters.ts` (including `getTemplateFooterVariant`, numeric stat target parsing, `Faq`/`Pricing`/`PromoBanner`/matrix adapters), shared `PageTemplateRenderer`, and optional CMS prop overrides across the eight `PageContent` modules and their child section components (`export const dynamic = "force-dynamic"` on all eight `page.tsx` routes) so core marketing routes read live CMS data via `getValidatedPageBySlug()` while preserving existing layout and animations, satisfies **AC-7**.
4. Build dynamic custom route `src/app/[locale]/(frontend)/[slug]/page.tsx` (`export const dynamic = "force-dynamic"`) using reserved slug `notFound()` checks in both `generateMetadata()` and the page component, `getValidatedPageBySlug()`, CMS SEO metadata, and `PageTemplateRenderer` inside `BaseLayout`, satisfies **AC-6**.

## Consequences

**Positive**:
- Admins can edit all eight core marketing pages and launch unlimited new landing pages from `/admin/pages` without developer deploys.
- Sharing `PageTemplateRenderer` and typed adapters across core routes and `[slug]` guarantees consistent visual quality and animations.

**Negative / tradeoffs**:
- Adding optional CMS prop overrides to eight existing `PageContent` trees touches multiple frontend section components, requiring careful verification that seeded defaults render identically to current static pages.
- Code first field descriptors in the page builder must stay aligned with `src/lib/validation/templates/page-templates.ts` whenever new section fields are introduced.

**Neutral**:
- Existing static components in `src/app/[locale]/(frontend)/` retain default values for purely decorative motion assets not represented in `Page.sections`.
- Portuguese (`pt`) localized CMS columns remain deferred; `en` and `pt` routes render the published English CMS content until bilingual fields are scoped.
