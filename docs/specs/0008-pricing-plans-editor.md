# 0008. Pricing Plans Editor

**Date**: 2026-12-08
**Status**: Accepted

## Summary

Weezard will replace the `/admin/pricing` placeholder with a pricing plans manager and wire the live `PricingPlan` database table to `/[locale]/pricing`, `/[locale]`, and `/[locale]/services`. The team can create, edit, reorder, highlight, publish, unpublish, and delete plans (prices, billing cycles, feature bullets, highlighted badges, and call to action links) without touching code or redeploying. Edits saved in `/admin/pricing` revalidate all affected routes immediately while keeping static fallbacks intact when the database is unseeded or unavailable.

## Context

`Spec 0001` and `Spec 0002` already created and seeded the `PricingPlan` table (`starter`, `growth`, `scale`), `pricingPlanInputSchema` in `src/lib/validation/cms.ts`, and `getValidatedPricingPlans()` in `src/lib/cms/public-readers.ts`. However, `/admin/pricing` is still a placeholder page, and no public route calls `getValidatedPricingPlans()`.

Several structural gaps shape this build. First, `/[locale]/pricing`, `/[locale]`, and custom `PageTemplateRenderer` pages currently source pricing cards from `Page.sections` (`tiers.list` or `pricing.tiers`), and `/[locale]/services` renders hardcoded default tiers, so edits to `PricingPlan` would have no visible effect on the live site. Meanwhile, individual service detail pages (`web-design`, `web-development`, `digital-marketing`) maintain service specific packages in `Service.sections.pricing.tiers` (`Spec 0006`) and must stay independent.

Second, `CardPricing` and `adaptPricingTiers()` omit `badge` and `billingLabel`, hardcode `"Starts at/"` regardless of `isStartingPrice`, force `"Growth"` to stay highlighted even when `isHighlighted` is `false`, and have no Monthly/Yearly toggle when `yearlyCents` is populated. Third, `getValidatedPricingPlans()` orders only by `sortOrder` without a `createdAt` tie breaker and formats fallback `priceDisplay` with a hardcoded `$` and rounded dollars instead of currency aware formatting.

## Requirements

**User stories**:
- As an admin, I want to search, filter, reorder, highlight, publish, unpublish, create, edit, and delete `PricingPlan` records at `/admin/pricing`.
- As an admin, I want to edit plan names, slugs, badges, descriptions, monthly and optional yearly prices, currency, starting price indicator, billing labels, ordered feature bullets, and call to action links with live card preview.
- As a visitor, I want `/pricing`, the home pricing section, and `/services` overview to reflect live published `PricingPlan` changes immediately, including badges, billing labels, highlighted styling, and an optional Monthly/Yearly toggle when yearly pricing exists.

**Acceptance criteria**:
- **AC-1**: Authenticated admins opening `/admin/pricing` see a searchable, status and highlight filterable table of all `PricingPlan` records ordered by `sortOrder asc, createdAt asc` (name, slug, badge, formatted monthly/yearly price and billing label, feature count, highlighted toggle, move up/down reorder buttons, publish status toggle, and delete confirmation) backed by `GET /api/admin/pricing`.
- **AC-2**: On `/admin/pricing/new` and `/admin/pricing/[id]`, admins can edit `name`, normalized `slug` (auto suggested from name on create), `badge`, `description`, `currency` (3 letter uppercase ISO code), monthly and optional yearly prices in major currency units (converted cleanly to integer `monthlyCents` and `yearlyCents | null`), `isStartingPrice`, `billingLabel`, optional `priceDisplay` override with auto formatted preview, ordered `features` bullets (add, remove, reorder, minimum 1 non empty item), `ctaLabel`, `ctaHref`, `isHighlighted`, `sortOrder`, and `status`, plus a live `CardPricing` preview.
- **AC-3**: Saving via `POST /api/admin/pricing` (`pricingPlanCreateSchema`) or `PATCH /api/admin/pricing/[id]` (`pricingPlanUpdateSchema` with `.strict()` and no field defaults) normalizes `"" -> null` on `badge` and `priceDisplay`, normalizes `slug` (lowercase) and `currency` (uppercase 3 letter ISO), rejects reserved slugs (`"new"`, `"edit"`, `"admin"`, `"api"`) with `422`, rejects duplicate slugs with `409` (`P2002` -> `409`, `P2025` -> `404`), assigns the next `sortOrder` when omitted on `POST`, validates `ctaHref` with `safeHrefOrAssetSchema`, and calls locale aware `revalidatePath` across `"en"` and `"pt"` (`/${locale}`, `/${locale}/pricing`, `/${locale}/services`, and `"/admin/pricing"`).
- **AC-4**: Reordering via `PATCH /api/admin/pricing/reorder` (`orderedIds` validated as the complete, deduplicated list of all existing `PricingPlan` IDs, returning `422` on duplicate IDs or an incomplete/mismatched ID set and `404` if any ID does not exist) updates `sortOrder` atomically inside `prisma.$transaction`, while row Move Up/Down controls on `/admin/pricing` are disabled or hidden whenever search, status, or highlight filters are active, and `DELETE /api/admin/pricing/[id]` deletes the record (`200`, or `404` if missing), both revalidating public and admin pricing paths.
- **AC-5**: All `/api/admin/pricing*` endpoints enforce `requireAdminApi()` (`401` JSON for unauthorized callers) and `/admin/pricing*` pages enforce `requireAdminSession()` (redirecting unauthenticated visitors to `/admin/login`).
- **AC-6**: `getValidatedPricingPlans()` in `src/lib/cms/public-readers.ts` queries `status: "PUBLISHED"` ordered by `[{ sortOrder: "asc" }, { createdAt: "asc" }]`, formats fallback `priceDisplay` (when `priceDisplay` is `null` or whitespace) using a shared currency aware formatter `formatPricingCents(minorUnits, currency, isStartingPrice)` (resolving minor unit precision per ISO currency via `Intl.NumberFormat` so 2 decimal currencies like USD/EUR/GBP and 0 decimal currencies like JPY format accurately without hardcoded `$`), preserves `[]` when DB rows exist and none are `PUBLISHED`, and falls back to `SEED_PRICING_PLANS` only when unseeded, all published rows fail Zod, or DB errors occur.
- **AC-7**: Public `/[locale]/pricing` (`pricing/page.tsx`), `/[locale]` (`(home)/page.tsx`), `/[locale]/services` (`services/page.tsx`), and custom `home`/`pricing`/`services` pages via `[slug]/page.tsx` + `PageTemplateRenderer` pass live `getValidatedPricingPlans()` as `pricingPlans` into their `PageContent` components. A dedicated `adaptPricingPlans(pricingPlans, defaults, headerOverride, fallbackTiers)` helper keeps `adaptPricingTiers()` returning `defaults.list` when `Page.sections` `tiers` is `undefined` or `[]`, while giving `pricingPlans !== undefined` canonical precedence (rendering 0 cards when `pricingPlans` is `[]`, keeping `Page.sections` for header copy and surrounding blocks, and falling back to `adaptPricingTiers(fallbackTiers, ...)` only when `pricingPlans === undefined`; service detail pages keep `Service.sections.pricing.tiers`). `Pricing` and `CardPricing` key variant styling on `slug` first (falling back to `title` so renamed plans preserve styling), honor `badge`, `billingLabel`, `isStartingPrice`, and explicit `isHighlighted` (allowing Growth to be unhighlighted), and render an automatic Monthly/Yearly toggle whenever at least one rendered plan has `yearlyCents !== null` (in Yearly mode, plans with `yearlyCents !== null` show `formatPricingCents(yearlyCents, currency, isStartingPrice)` and an annual billing label derived from `billingLabel` such as `"/year"`, while plans with `yearlyCents === null` fall back to their monthly `priceDisplay` and monthly `billingLabel`).

## Options considered

### Option 1: Dedicated `PricingPlan` CRUD + Reorder APIs with Live Precedence on Marketing Pages

Build `/api/admin/pricing`, `/api/admin/pricing/[id]`, and `/api/admin/pricing/reorder` Route Handlers, replace `/admin/pricing` with modular list and form routes (`/admin/pricing`, `/admin/pricing/new`, `/admin/pricing/[id]`), refine `getValidatedPricingPlans()` and `adaptPricingTiers()` + `Pricing`/`CardPricing`, and pass live `pricingPlans` into `/pricing`, `(home)`, `/services`, and `PageTemplateRenderer`.

**Pros**:
- Uses the existing `PricingPlan` Prisma table (`Spec 0001` / `Spec 0002`) with zero schema migration and single source of truth updates across `/pricing`, `(home)`, and `/services`.
- Preserves `Service.sections.pricing.tiers` for service specific pages (`Spec 0006`) and `Page.sections` backward compatibility when `pricingPlans` is `undefined`.
- Keeps `CardPricing` visual design identical for seeded data while enabling badges, billing labels, currency formatting, highlight toggles, and optional yearly billing.

**Cons**:
- Requires updating `@/lib/cms/public-readers` mocks in `core-pages.test.tsx`, `[slug]/page.test.tsx`, `blog-pages.test.tsx`, and `service-templates.test.tsx` where routes begin calling `getValidatedPricingPlans()`, and keeping `Page.sections` `tiers` fields in `/admin/pages` marked as fallback/legacy for `home` and `pricing` templates.

### Option 2: Sync `PricingPlan` Mutations into `Page.sections` JSON on Every Save

Keep `Page.sections.tiers.list` and `Page.sections.pricing.tiers` as the runtime read source and overwrite those JSON blobs inside `Page` rows whenever an admin edits a `PricingPlan`.

**Pros**:
- Avoids passing `pricingPlans` into `PageContent` components.

**Cons**:
- Creates dual write drift between `PricingPlan` and `Page.sections` (including custom pages cloned from `home`/`pricing`), breaks `PricingPlan.yearlyCents` and `currency` support on `pricingTierSummarySchema`, and fails if `Page` rows are edited in `/admin/pages`.

## Decision

**Chosen option**: Option 1: Dedicated `PricingPlan` CRUD + Reorder APIs with Live Precedence on Marketing Pages.

Weezard will manage sitewide pricing tiers exclusively through the `PricingPlan` table via `/api/admin/pricing*` and `/admin/pricing*`, and give live `getValidatedPricingPlans()` canonical precedence on `/[locale]/pricing`, `/[locale]`, `/[locale]/services`, and matching `PageTemplateRenderer` pages while updating `adaptPricingTiers()` and `Pricing`/`CardPricing` to honor every `PricingPlan` field.

**Implementation skills**: `prisma-client-api` (`prisma/skills`, `.agents/skills/prisma-client-api/`) · `zod` (`zod`, `.agents/skills/zod/`) · `vercel-react-best-practices` (`vercel/skills`, `.agents/skills/vercel-react-best-practices/`) · `vitest` (`antfu/skills`, `.agents/skills/vitest/`) · `react-testing-library` (`itechmeat/llm-code`, `.agents/skills/react-testing-library/`)

## Rationale

Option 1 establishes a single source of truth in `PricingPlan` without dual write synchronization hazards, satisfies `scope.md` ("edits saved in the admin pricing editor update the live `/pricing` page and home pricing section immediately") across both seeded and custom template pages, and fixes the existing `CardPricing` and `public-readers.ts` bugs (`badge`, `billingLabel`, `isStartingPrice`, explicit `isHighlighted` override, currency formatting, and deterministic `sortOrder` tie breaking) without requiring any database migration or breaking existing `Spec 0005` / `Spec 0006` contracts.

## Feature design

**Data model sketch**:
Uses existing `PricingPlan` model from `prisma/schema.prisma` (no new migration required):
- `PricingPlan`: `id` (`cuid`), `slug` (`unique`), `name`, `badge` (`String?`), `description`, `monthlyCents` (`Int`), `yearlyCents` (`Int?`), `isStartingPrice` (`Boolean`, default `false`), `priceDisplay` (`String?`), `currency` (`String`, default `"USD"`), `billingLabel` (`String`), `features` (`Json`, validated as `string[]`), `ctaLabel` (`String`), `ctaHref` (`String`), `isHighlighted` (`Boolean`, default `false`), `sortOrder` (`Int`, default `0`), `status` (`PublishStatus`, default `PUBLISHED`), `createdAt`, `updatedAt`. Index: `@@index([status, sortOrder])`.

**API surface**:
| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/api/admin/pricing` | GET | `q?`, `status?`, `highlighted?` | `{ items: PricingPlanDto[], total }` | `requireAdminApi()` | `401` unauthorized, `422` invalid query |
| `/api/admin/pricing` | POST | `name`, `slug`, `badge?`, `description`, `monthlyCents`, `yearlyCents?`, `isStartingPrice?`, `priceDisplay?`, `currency?`, `billingLabel`, `features`, `ctaLabel`, `ctaHref`, `isHighlighted?`, `sortOrder?`, `status?` | `{ item: PricingPlanDto }` (`201`) | `requireAdminApi()` | `401` unauthorized, `409` duplicate slug, `422` Zod or reserved slug |
| `/api/admin/pricing/[id]` | GET | `id` path param | `{ item: PricingPlanDto }` | `requireAdminApi()` | `401` unauthorized, `404` not found |
| `/api/admin/pricing/[id]` | PATCH | partial/full `PricingPlan` update fields (`pricingPlanUpdateSchema`) | `{ item: PricingPlanDto }` | `requireAdminApi()` | `401` unauthorized, `404` not found, `409` duplicate slug, `422` Zod or reserved slug |
| `/api/admin/pricing/[id]` | DELETE | `id` path param | `{ deleted: true, id }` | `requireAdminApi()` | `401` unauthorized, `404` not found |
| `/api/admin/pricing/reorder` | PATCH | `orderedIds: string[]` (complete deduplicated list of all plan IDs) | `{ items: PricingPlanDto[] }` | `requireAdminApi()` | `401` unauthorized, `404` unknown plan ID, `422` Zod, duplicate IDs, or incomplete/mismatched ID set |

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| Admin pricing table | Plan name, slug, badge, monthly/yearly price, billing label, feature count, highlighted state, `sortOrder`, status | `prisma.pricingPlan.findMany` ordered by `[{ sortOrder: "asc" }, { createdAt: "asc" }]` |
| Monthly & yearly cents | Integer `monthlyCents` and `yearlyCents \| null` | Major currency string input in form converted cleanly via string decimal math scaled by ISO currency minor unit precision (`getCurrencyFractionDigits(currency)`) |
| Formatted price display | Card price string (`$99`, `$150+`, `€199`, `¥15,000`) | `PricingPlan.priceDisplay` when non empty in Monthly mode (never used in Yearly mode), else derived via `formatPricingCents(minorUnits, currency, isStartingPrice)` using `Intl.NumberFormat` minor unit precision |
| Yearly toggle & fallback | Monthly / Yearly switch, per card annual price & billing label | Toggle shown only when at least one rendered plan has `yearlyCents !== null`; in Yearly mode, plans with `yearlyCents !== null` display `formatPricingCents(yearlyCents, currency, isStartingPrice)` and `"/year"` (or annual label), while plans with `yearlyCents === null` fall back to monthly `priceDisplay` and monthly `billingLabel` |
| Card highlight & icon | Featured blue/yellow card vs navy card, badge pill, check colors | `PricingPlan.isHighlighted` (respecting explicit `false` even when named `"Growth"`), `badge`, and variant keyed on `slug` first (`"starter"`, `"growth"`, `"scale"`) then `title` |
| Public `/pricing`, `(home)`, `/services` tiers | Live published tier cards (`[]` when all plans are draft/archived) | `getValidatedPricingPlans()` passed as `pricingPlans` via `adaptPricingPlans()` (`pricingPlans === undefined` falls back to `adaptPricingTiers(fallbackTiers, ...)`); `Page.sections` supplies header title/subtitle and surrounding sections |
| Service detail page tiers | Service specific pricing cards | `Service.sections.pricing.tiers` via `service-adapters.ts` (`Spec 0006`, unchanged) |

**Key invariants**:
- `pricingPlanInputSchema.features` in `src/lib/validation/cms.ts` is aligned with `pricingPlanCreateSchema` / `pricingPlanUpdateSchema` in `src/lib/validation/pricing.ts` (`min(1, "At least one feature is required")`). `pricingPlanCreateSchema` and `pricingPlanUpdateSchema` (`.strict()`, no defaults on update) normalize `"" -> null` on `badge` and `priceDisplay`, normalize `slug` (`trim().toLowerCase()`) and `currency` (`trim().toUpperCase()` matching `/^[A-Z]{3}$/`), enforce `features` as 1 to 30 non empty trimmed strings (max 200 chars each), validate `ctaHref` via `safeHrefOrAssetSchema`, and reject reserved slugs (`"new"`, `"edit"`, `"admin"`, `"api"`) with `422`.
- `POST /api/admin/pricing` computes `sortOrder` as `(maxSortOrder ?? -1) + 1` when `sortOrder` is omitted, and handles Prisma `P2002` as `409`. `PATCH` and `DELETE` handle `P2002` as `409` and `P2025` as `404`.
- `PATCH /api/admin/pricing/reorder` requires `orderedIds` to be the complete, deduplicated list of all existing `PricingPlan` IDs (rejecting duplicate IDs or incomplete/mismatched sets against DB rows with `422`, and unknown IDs with `404`), and updates `sortOrder: index` atomically inside `prisma.$transaction`. On `/admin/pricing`, Move Up/Down row controls are disabled or hidden whenever search, status, or highlight filters are active so partial lists cannot trigger invalid reorder payloads.
- `getValidatedPricingPlans()` queries `where: { status: "PUBLISHED" }` ordered by `[{ sortOrder: "asc" }, { createdAt: "asc" }]`, trims `priceDisplay` (`""` falls back to `formatPricingCents` with ISO currency minor unit precision), returns `[]` when DB has plans and none are `PUBLISHED`, and falls back to `SEED_PRICING_PLANS` only when DB is empty, all published rows fail Zod, or DB errors occur.
- Every `POST`, `PATCH`, `DELETE`, and reorder mutation calls locale aware `revalidatePath` across `"en"` and `"pt"` (`/${locale}`, `/${locale}/pricing`, `/${locale}/services`, and `"/admin/pricing"`).
- `adaptPricingTiers()` keeps returning `defaults.list` when `Page.sections` `tiers` is `undefined` or `[]`, while `adaptPricingPlans()` resolves `pricingPlans === []` to `list: []` and delegates `pricingPlans === undefined` to `adaptPricingTiers()`. Both `adaptPricingTiers()` and `CardPricing` pass `slug` / variant on `PricingCardDataProps` (keying Starter/Growth/Scale styling on `slug` first, then `title`), respect explicit `isHighlighted` / `isFeatured` booleans (including `false` on `"Growth"`), preserve `"Starts at/"` when `isStartingPrice` is `true` or `undefined` and omit it when `false`, render `badge` and `billingLabel` when present, and show the Monthly/Yearly toggle in `Pricing` only when at least one plan has `yearlyCents !== null` (in Yearly mode, plans with `yearlyCents !== null` display `formatPricingCents(yearlyCents, currency, isStartingPrice)` + annual label, while plans with `yearlyCents === null` fall back to their monthly `priceDisplay` and monthly `billingLabel`).
- Portuguese (`pt`) admin fields and role based access remain deferred and out of scope.

**Security model**:
- All `/api/admin/pricing*` endpoints call `requireAdminApi()` (`401` JSON).
- All `/admin/pricing*` pages run inside `(dashboard)/layout.tsx` (`force-dynamic`) and call `requireAdminSession()`.
- `ctaHref` is validated by `safeHrefOrAssetSchema` (rejecting `javascript:`, `vbscript:`, `data:`, and `//` protocol relative URLs) both on write and inside `getValidatedPricingPlans()`.

**Critical test scenarios**:
- Happy path: Admin creates, updates, reorders, highlights, and publishes a pricing plan via `/api/admin/pricing*`, then visits `/en/pricing`, `/en`, and `/en/services` where the updated price, badge, billing label, features, CTA link, and optional yearly toggle render cleanly, verifying **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-6**, **AC-7**.
- Failure case: Reserved slug or invalid currency/features/unsafe `ctaHref` returns `422`; duplicate slug returns `409`; missing ID on `GET`/`PATCH`/`DELETE`/reorder returns `404`; unpublishing all plans yields `[]` from `getValidatedPricingPlans()` and renders 0 pricing cards on `/pricing` and `(home)` without falling back to stale `Page.sections`, verifying **AC-3**, **AC-4**, **AC-6**, **AC-7**.
- Auth and permission: Unauthenticated `/api/admin/pricing*` requests return `401` JSON; unauthenticated `/admin/pricing*` visits redirect to `/admin/login`, verifying **AC-5**.

## Build plan

1. Build pricing domain helpers (`src/lib/cms/pricing-slugs.ts`, `src/lib/cms/pricing-revalidate.ts`, `src/lib/cms/pricing-format.ts`), tighten `pricingPlanInputSchema.features` to `.min(1)` in `src/lib/validation/cms.ts`, add `src/lib/validation/pricing.ts` (`pricingQuerySchema`, `pricingPlanCreateSchema`, `pricingPlanUpdateSchema`, `pricingReorderSchema`, DTOs), refine `getValidatedPricingPlans()` in `src/lib/cms/public-readers.ts` (`createdAt` tie breaker + currency aware `formatPricingCents` + empty `priceDisplay` normalization), and implement `/api/admin/pricing`, `/api/admin/pricing/[id]`, and `/api/admin/pricing/reorder` Route Handlers, satisfies **AC-1**, **AC-3**, **AC-4**, **AC-5**, **AC-6**.
2. Build modular `/admin/pricing` UI (`src/app/admin/(dashboard)/pricing/page.tsx`, `new/page.tsx`, `[id]/page.tsx`, and components for list/filters/unfiltered reorder controls/toggles, plan details, currency/cents/billing inputs, ordered features editor, and live card preview), satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**.
3. Update `adaptPricingTiers()` and add `adaptPricingPlans()` in `src/lib/cms/page-adapters.ts`, update `Pricing` / `CardPricing` / `types.ts` in `src/app/[locale]/components/sections/Pricing/`, and wire live `getValidatedPricingPlans()` into `/[locale]/pricing` (`pricing/page.tsx`, `pricing/PageContent.tsx`), `/[locale]` (`(home)/page.tsx`, `(home)/PageContent.tsx`), `/[locale]/services` (`services/page.tsx`, `services/PageContent.tsx`), and `[slug]/page.tsx` + `PageTemplateRenderer.tsx` (updating `@/lib/cms/public-readers` mocks in `core-pages.test.tsx`, `[slug]/page.test.tsx`, `blog-pages.test.tsx`, and `service-templates.test.tsx` and adding public pricing rendering tests), satisfies **AC-6**, **AC-7**.

## Consequences

**Positive**:
- Single source of truth in `PricingPlan` keeps `/pricing`, `(home)`, and `/services` overview synchronized immediately after admin edits.
- Fixes `CardPricing` highlight override, missing badge/billing label rendering, and currency formatting while keeping zero schema migrations.

**Negative / tradeoffs**:
- `Home` and `Pricing` templates in `/admin/pages` still contain `pricing.tiers` / `tiers.list` in `Page.sections` for backward compatibility, which are ignored at runtime whenever `PricingPlan` rows are passed; admins must use `/admin/pricing` to edit live pricing cards.
- Adding `getValidatedPricingPlans()` to `pricing/page.tsx`, `(home)/page.tsx`, `services/page.tsx`, and `[slug]/page.tsx` requires updating `@/lib/cms/public-readers` mocks in `src/app/[locale]/(frontend)/core-pages.test.tsx`, `src/app/[locale]/(frontend)/[slug]/page.test.tsx`, `src/app/[locale]/(frontend)/blog/blog-pages.test.tsx`, and `src/app/[locale]/(frontend)/services/service-templates.test.tsx`.

**Neutral**:
- Service detail pages (`/services/web-design`, `/services/web-development`, `/services/digital-marketing`, and custom service pages) keep their service specific `Service.sections.pricing.tiers` configuration in `/admin/services`.
- Portuguese (`pt`) pricing fields and role based access remain deferred and out of scope.
