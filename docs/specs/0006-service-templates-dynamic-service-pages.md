# 0006. Service Templates and Dynamic Service Pages

**Date**: 2026-12-08
**Status**: Accepted

## Summary

Weezard will turn its three existing service pages (`web-design`, `web-development`, and `digital-marketing`) into reusable service templates inside `/admin/services` and serve both core and newly created services through one dynamic `/[locale]/services/[slug]` route. Admins can create a new service, pick one of the three templates, set its hero image, sort order, SEO metadata, and structured section content, and publish it without touching code. Existing Tailwind layouts, animations, and `/services/website-development` redirect behavior stay intact.

## Context

`Spec 0001` and `Spec 0002` already created and seeded `ServiceTemplate` (3 rows) and `Service` (3 published rows), along with Zod schemas in `src/lib/validation/templates/service-templates.ts`, `Service.heroImageId` delete protection in `src/lib/media/references.ts`, and `getValidatedServiceBySlug()` in `src/lib/cms/public-readers.ts`. However, `/admin/services` is still a placeholder page, and the public routes under `src/app/[locale]/(frontend)/services/` still serve hardcoded static data from `content.ts`, `data.ts`, and local `StaticImageData` asset imports.

Several structural constraints govern this feature. First, Next.js App Router gives static route segments (`services/web-design/page.tsx`, `services/web-development/page.tsx`, `services/digital-marketing/page.tsx`) precedence over a dynamic `services/[slug]/page.tsx`, so those three static `page.tsx` entrypoints must be unified into `[slug]/page.tsx` while preserving `services/website-development/page.tsx` as a redirect. Second, existing service section components expect prop shapes (`hero`, `features`, `stepProcess`, `comparisonTable`, `caseStudies`, `testimonials`, `blogs`, `ctaBanner`, `ctaForm`, `faqs`, `conclusion`) that differ from the normalized schemas in `service-templates.ts` and sometimes import `StaticImageData` objects that cannot receive unguarded `.startsWith()` string calls. Third, `Service` links a relational `heroImageId` (`MediaAsset`) in addition to `sections.hero`, and `Spec 0005` established reusable builder components and patterns we should mirror cleanly.

## Requirements

**User stories**:
- As an admin, I want to browse, filter, reorder, create, edit, publish, and delete services at `/admin/services` by picking one of the three service templates (`web-design`, `web-development`, `digital-marketing`).
- As an admin, I want to pick a hero `MediaAsset` via `MediaPicker` and edit structured service sections and SEO fields with inline validation instead of raw JSON.
- As a site visitor, I want canonical services and newly published custom services to render at `/[locale]/services/[slug]` with the chosen template layout, while unpublished drafts return `404` and `/services/website-development` still redirects to `/services/web-development`.

**Acceptance criteria**:
- **AC-1**: Authenticated admins opening `/admin/services` see a paginated, searchable, status and template filterable list of `Service` records (title, slug, template name, `sortOrder`, status badge, hero image preview, and system vs custom indicator) backed by `GET /api/admin/services` and `GET /api/admin/service-templates`.
- **AC-2**: On `/admin/services/new`, selecting any `ServiceTemplate` (`web-design`, `web-development`, `digital-marketing`) pre populates `sections` from `template.defaultSections` and renders structured form controls ordered by `template.fieldSchema.sections`, plus `shortDescription`, `sortOrder`, `heroImageId` (`MediaPicker` returning `MediaAsset.id`), SEO fields, and per section reset to template default.
- **AC-3**: Saving via `POST /api/admin/services` (`serviceCreateSchema`) or `PATCH /api/admin/services/[id]` (`serviceUpdateSchema` with optional fields, no `status` default, and immutable `templateId`) normalizes empty optional `seoTitle`, `seoDescription`, and `heroImageId` strings to `null`, validates `heroImageId` against `MediaAsset` (`422` if unknown, catching Prisma `P2003` as `422`, `P2002` as `409`, and `P2025` as `404`), validates `sections` with `validateTemplateSections(template.key, sections)` (with `safeAssetUrlSchema` and `safeHrefOrAssetSchema` enforced on all URL/icon/avatar/logo fields in `service-templates.ts`), rejects duplicate slugs (`409 Conflict`), enforces reserved service slug rules (`422` on `"web-design"`, `"web-development"`, `"digital-marketing"`, `"website-development"`, `"new"`, `"edit"`, `"admin"`, `"api"`), and calls `revalidatePath` across all locales (`/${locale}/services/${slug}`, `/${locale}/services`, plus `/admin/services`).
- **AC-4**: Seeded system services (`slug` in `SERVICE_TEMPLATE_KEYS`) keep their slug locked in the UI and API (`PATCH` rejects slug changes with `422`), and `DELETE /api/admin/services/[id]` deletes custom services (`200`) while rejecting deletion of seeded system services with `409 Conflict`.
- **AC-5**: All `/api/admin/services*` and `/api/admin/service-templates` endpoints enforce `requireAdminApi()` (`401` JSON for unauthorized callers) and `/admin/services*` routes enforce `requireAdminSession()` (redirecting unauthenticated visitors to `/admin/login`).
- **AC-6**: Published canonical and custom services render dynamically at `/[locale]/services/[slug]` via `src/app/[locale]/(frontend)/services/[slug]/page.tsx` (`export const dynamic = "force-dynamic"`) using `getValidatedServiceBySlug(slug)` and a shared `ServiceTemplateRenderer` inside `BaseLayout` (`footerVariant="secondary"` matching the existing service detail pages), emitting `seoTitle`, `seoDescription`, and `heroImageUrl` OG metadata; both `generateMetadata()` and the page component check non system reserved slugs (`"website-development"`, `"new"`, `"edit"`, `"admin"`, `"api"`) first and return `NOT_FOUND_METADATA` (`robots: { index: false, follow: false }`) / `notFound()` when reserved, `DRAFT`, `ARCHIVED`, or missing.
- **AC-7**: Static `page.tsx` entrypoints for `web-design`, `web-development`, and `digital-marketing` are removed so `[slug]/page.tsx` serves them cleanly via `ServiceTemplateRenderer` and typed adapters in `src/lib/cms/service-adapters.ts` (preserving existing visuals, animations, `StaticImageData | string` safety with `SafeMediaImage`, `heroImageUrl` precedence over `sections.hero` images, and full `blogs`, `ctaBanner`, `ctaForm` wiring on `digital-marketing`), while `services/website-development/page.tsx` continues redirecting to `/services/web-development` and `getValidatedServices()` exposes published services ordered by `sortOrder asc, createdAt asc` for the `/services` overview `CoreServices` list (returning `[]` when DB services exist but none are `PUBLISHED`).

## Options considered

### Option 1: Unified Dynamic `/services/[slug]` Route with Shared Service Adapters and Registry

Remove the three canonical static `page.tsx` entrypoints (keeping their `PageContent` and `sections/` modules), route all services through `src/app/[locale]/(frontend)/services/[slug]/page.tsx` + `ServiceTemplateRenderer` + `src/lib/cms/service-adapters.ts`, keep `services/website-development/page.tsx` as a static redirect, and build `/admin/services*` + `/api/admin/services*` reusing `Spec 0005` form field components.

**Pros**:
- Guarantees one single dynamic entrypoint (`[slug]/page.tsx`) serves both seeded and newly created services without route precedence conflicts.
- Reuses `MediaPicker`, `SafeMediaImage`, and `Spec 0005` builder primitives (`FieldRenderer`, `ArrayFieldEditor`, `SectionEditorCard`) so admin UX stays consistent and modular.
- Preserves existing Tailwind designs and animations across all three templates via typed adapters.

**Cons**:
- Requires refactoring all three existing service `PageContent` trees (`web-design`, `web-development`, `digital-marketing`) to accept optional CMS props and `SafeMediaImage` string URLs.

### Option 2: Keep Three Static Service `page.tsx` Files Alongside `[slug]/page.tsx`

Leave `web-design/page.tsx`, `web-development/page.tsx`, and `digital-marketing/page.tsx` in place as separate wrappers and add `[slug]/page.tsx` only for custom services.

**Pros**:
- Avoids deleting three existing `page.tsx` files.

**Cons**:
- Duplicates metadata, `notFound()`, and renderer logic across four route files and risks drift between static canonical routes and custom `[slug]` routes.

## Decision

**Chosen option**: Option 1: Unified Dynamic `/services/[slug]` Route with Shared Service Adapters and Registry.

Weezard will manage services through authenticated Route Handlers (`/api/admin/services`, `/api/admin/services/[id]`, `/api/admin/service-templates`), a modular `/admin/services` builder reusing `Spec 0005` section field primitives plus `heroImageId` `MediaPicker`, and one unified `ServiceTemplateRenderer` serving `/[locale]/services/[slug]` while keeping `/services/website-development` as a redirect.

**Implementation skills**: `prisma-client-api` (`prisma/skills`, `.agents/skills/prisma-client-api/`) · `zod` (`zod`, `.agents/skills/zod/`) · `vercel-react-best-practices` (`vercel/skills`, `.agents/skills/vercel-react-best-practices/`) · `vitest` (`antfu/skills`, `.agents/skills/vitest/`) · `react-testing-library` (`itechmeat/llm-code`, `.agents/skills/react-testing-library/`)

## Rationale

Option 1 eliminates Next.js App Router precedence ambiguity between static service folders and `[slug]/page.tsx`, guarantees `DRAFT` unpublishing and SEO metadata behave identically for seeded and custom services, and reuses `Spec 0005` builder UI primitives without duplicating form machinery.

## Feature design

**Data model sketch**:
Uses existing `ServiceTemplate` and `Service` models from `prisma/schema.prisma` (no new migration required):
- `ServiceTemplate`: `id` (`cuid`), `key` (unique: `web-design` | `web-development` | `digital-marketing`), `name`, `description?`, `fieldSchema` (`{ sections: string[] }`), `defaultSections` (`Json`), `createdAt`, `updatedAt`.
- `Service`: `id` (`cuid`), `slug` (unique), `title`, `shortDescription`, `status` (`DRAFT` | `PUBLISHED` | `ARCHIVED`), `sortOrder` (`Int`), `sections` (`Json`), `seoTitle?`, `seoDescription?`, `templateId` (FK to `ServiceTemplate.id`, `onDelete: Restrict`), `heroImageId?` (FK to `MediaAsset.id`, `onDelete: SetNull`), `createdAt`, `updatedAt`.

**API surface**:
| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/api/admin/service-templates` | GET | none | `{ items: ServiceTemplateDto[] }` | `requireAdminApi()` | `401` unauthorized |
| `/api/admin/services` | GET | `q?`, `status?`, `templateKey?`, `page?`, `pageSize?` | `{ items: ServiceSummaryDto[], total, page, pageSize, totalPages }` | `requireAdminApi()` | `401` unauthorized, `422` invalid query |
| `/api/admin/services` | POST | `title`, `slug`, `shortDescription`, `templateId`, `status`, `sortOrder`, `heroImageId?`, `sections`, `seoTitle?`, `seoDescription?` | `{ item: ServiceDetailDto }` (`201`) | `requireAdminApi()` | `401` unauthorized, `404` template missing, `409` duplicate slug, `422` Zod, reserved slug, or unknown `heroImageId` |
| `/api/admin/services/[id]` | GET | `id` path param | `{ item: ServiceDetailDto }` | `requireAdminApi()` | `401` unauthorized, `404` not found |
| `/api/admin/services/[id]` | PATCH | partial/full `title?`, `slug?`, `shortDescription?`, `status?`, `sortOrder?`, `heroImageId?`, `sections?`, `seoTitle?`, `seoDescription?` (`serviceUpdateSchema`) | `{ item: ServiceDetailDto }` | `requireAdminApi()` | `401` unauthorized, `404` not found, `409` duplicate slug, `422` locked system slug, unknown `heroImageId`, or Zod error |
| `/api/admin/services/[id]` | DELETE | `id` path param | `{ deleted: true, id }` | `requireAdminApi()` | `401` unauthorized, `404` not found, `409` protected system service |

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| Admin services table | Title, slug, template name, `sortOrder`, status, `isSystemService`, hero thumbnail | `prisma.service.findMany` joined with `template` (`id`, `key`, `name`) and `heroImage` (`id`, `secureUrl`, `altText`, `filename`, `mimeType`, `width`, `height`) |
| New service defaults | Initial `sections` object and ordered section list | `ServiceTemplate.defaultSections` and `ServiceTemplate.fieldSchema.sections` |
| Service hero image | `heroImageId` (FK) and public `heroImageUrl` | Selected via `MediaPicker` (`MediaAsset.id` / `secureUrl`), validated via `safeAssetUrlSchema` (preserving `null` when `heroImageId` is cleared in DB), and bridged with precedence `heroImageUrl ?? sections.hero.heroImage ?? sections.hero.images[0]` into `ServiceTemplateRenderer` and `generateMetadata` OG image |
| Public service `[slug]` render | Metadata, `templateKey`, `heroImageUrl`, validated `sections` | `getValidatedServiceBySlug(slug)` in `src/lib/cms/public-readers.ts`, rendered inside `BaseLayout` with `footerVariant="secondary"` |
| Service overview list | Published services ordered by `sortOrder asc, createdAt asc` | `getValidatedServices()` in `src/lib/cms/public-readers.ts` (falling back to `SEED_SERVICES` only when DB is empty/error, returning `[]` when all DB rows are unpublished); merged into `/services` `CoreServices` alongside `Page.sections.coreServices` (`HomePageContent` `CoreServices` remains governed by Spec 0005) |
| Three service template UIs | Formatted props for `web-design`, `web-development`, and `digital-marketing` sections | Typed adapter functions in `src/lib/cms/service-adapters.ts` (using `adaptPricingTiers`, `adaptFaqData`, `adaptPromoBanner`, `adaptComparisonRows`, mapping `blogs`/`ctaBanner`/`ctaForm` on `digital-marketing`, and `typeof src === "string"` guards for `SafeMediaImage`) |

**Key invariants**:
- Every `Service` write (`POST` via `serviceCreateSchema` and `PATCH` via `serviceUpdateSchema` with no `status` default) normalizes `"" -> null` on optional `seoTitle`, `seoDescription`, and `heroImageId`, verifies `heroImageId` exists in `MediaAsset` when non null (catching `P2003` -> `422`, `P2002` -> `409`, `P2025` -> `404`), and runs `validateTemplateSections(template.key, sections)`; `templateId` is immutable after creation.
- `getValidatedServiceBySlug(slug)` and `getValidatedServices()` validate `heroImageUrl` via `safeAssetUrlSchema` and preserve `null` when `heroImageId` is cleared on an existing DB row (falling back to static `heroImageUrl` only when DB is empty or errors).
- `isSystemServiceSlug(slug)` (`SERVICE_TEMPLATE_KEYS.includes(slug)`) locks slug renames (`422`) and blocks deletion (`409`).
- Custom services cannot claim any slug in `RESERVED_SERVICE_SLUGS` (`web-design`, `web-development`, `digital-marketing`, `website-development`, `new`, `edit`, `admin`, `api`).
- Static `page.tsx` entrypoints for `web-design`, `web-development`, and `digital-marketing` are removed so `services/[slug]/page.tsx` (`export const dynamic = "force-dynamic"`) is the single route handler (checking `isNonSystemReservedServiceSlug` in both `generateMetadata()` and the page component); `services/website-development/page.tsx` remains as the redirect to `/services/web-development`.
- Every `POST`, `PATCH`, and `DELETE` calls locale aware `revalidatePath` across `"en"` and `"pt"` (`/${locale}/services/${slug}`, `/${locale}/services`, plus old slug on rename and `/admin/services`).
- Every component accepting `StaticImageData | string` checks `typeof src === "string"` before calling string methods and renders string URLs via `SafeMediaImage`.
- Portuguese (`pt`) CMS fields and multi role permissions remain deferred and out of scope.

**Security model**:
- All `/api/admin/services*` and `/api/admin/service-templates` endpoints call `requireAdminApi()` (`401` JSON).
- All `/admin/services*` routes run inside `(dashboard)/layout.tsx` (`force-dynamic`) and call `requireAdminSession()`.
- All URLs (`cta.href`, image `src`, `avatar`, `heroImageUrl`) pass `safeAssetUrlSchema` / `safeHrefOrAssetSchema` (`http:`, `https:`, `/...`, `#...` for hrefs; no `javascript:`, `vbscript:`, `data:`, or `#` in image URLs).

**Critical test scenarios**:
- Happy path: Admin selects a `ServiceTemplate` at `/admin/services/new`, chooses a `MediaAsset` for `heroImageId`, edits sections, saves as `PUBLISHED` via `POST /api/admin/services`, and visits `/en/services/<custom-slug>` where `ServiceTemplateRenderer` renders the matching template layout and SEO metadata, verifying **AC-1**, **AC-2**, **AC-3**, **AC-6**.
- Failure case: Creating a service with a reserved slug (`"website-development"`, `"web-design"`), unknown `heroImageId`, or invalid section block returns `422`; renaming or deleting a system service returns `422` / `409`; visiting a `DRAFT` service returns `notFound()`, verifying **AC-3**, **AC-4**, **AC-6**, **AC-7**.
- Auth and permission: Calling `/api/admin/services*` or `/api/admin/service-templates` without an admin session returns `401` JSON; visiting `/admin/services` unauthenticated redirects to `/admin/login`, verifying **AC-5**.

## Build plan

1. Build service domain helpers (`src/lib/cms/service-slugs.ts`, `src/lib/cms/service-revalidate.ts`, `src/lib/validation/services.ts`, tighten the 5 unvalidated URL/image fields in `src/lib/validation/templates/service-templates.ts`, and update `src/lib/cms/public-readers.ts` to add `getValidatedServices()` and fix `getValidatedServiceBySlug` `heroImageUrl` `null`/validation handling) plus authenticated admin Route Handlers (`/api/admin/service-templates`, `/api/admin/services`, `/api/admin/services/[id]`) enforcing `requireAdminApi()`, `MediaAsset` `heroImageId` checks + `P2003`/`P2002`/`P2025` handling, and `validateTemplateSections()`, satisfies **AC-1**, **AC-3**, **AC-4**, **AC-5**, **AC-7**.
2. Build `src/lib/cms/service-builder-registry/` (descriptor metadata for `web-design`, `web-development`, `digital-marketing`) and modular `/admin/services` UI (`/admin/services`, `/admin/services/new`, `/admin/services/[id]`), updating shared `Spec 0005` builder primitives (`FieldRenderer`, `ArrayFieldEditor` with `rec.tab` summary, `SectionEditorCard`, `parseApiErrorToFieldMap` accepting service section keys) so both Pages and Services reuse them cleanly with `heroImageId` `MediaPicker`, satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**.
3. Build `src/lib/cms/service-adapters.ts`, shared `ServiceTemplateRenderer`, and prop accepting updates across `web-design`, `web-development`, and `digital-marketing` `PageContent` and section components (with `typeof src === "string"` + `SafeMediaImage` support, `heroImageUrl` precedence, `blogs`/`ctaBanner`/`ctaForm` wiring on `digital-marketing`, and `/services` overview `CoreServices` integration via `getValidatedServices()`), satisfies **AC-7**.
4. Create `src/app/[locale]/(frontend)/services/[slug]/page.tsx` (`export const dynamic = "force-dynamic"`, `footerVariant="secondary"`, `isNonSystemReservedServiceSlug` check + `NOT_FOUND_METADATA` in `generateMetadata()` and `notFound()`) and remove the three static `web-design/page.tsx`, `web-development/page.tsx`, and `digital-marketing/page.tsx` wrappers while keeping `services/website-development/page.tsx` redirect intact, satisfies **AC-6**, **AC-7**.

## Consequences

**Positive**:
- Admins can edit the three canonical services and launch unlimited new service pages from `/admin/services` using any of the three templates.
- Unifying `/services/[slug]/page.tsx` eliminates App Router precedence bugs and keeps SEO, `DRAFT` handling, and layout rendering consistent.

**Negative / tradeoffs**:
- Refactoring all three existing service templates (`web-design`, `web-development`, `digital-marketing`) touches many section components, requiring careful adapter defaults and runtime checks.

**Neutral**:
- Deleting `MediaAsset` records referenced by `Service.heroImageId` remains blocked with `409 Conflict` via `Spec 0004` (`src/lib/media/references.ts`), while image URLs inside `Service.sections` remain unlinked strings.
- Portuguese (`pt`) CMS fields remain deferred; `en` and `pt` routes display published English CMS content.
