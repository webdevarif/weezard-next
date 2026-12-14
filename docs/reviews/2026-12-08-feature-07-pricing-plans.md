# Review, siam_codes_backend_01, 2026-12-08

**Reviewed by**: Gemini 3.8 Flash (blind-mode senior review, post-fix re-check)
**Scope**: Feature #7 ("Pricing plans editor", Spec 0008) — verification across `src/lib/validation/cms.ts`, `src/lib/validation/pricing.ts`, `src/lib/cms/` (`pricing-slugs.ts`, `pricing-revalidate.ts`, `pricing-format.ts`, `public-readers.ts`, `page-adapters.ts`), `src/app/api/admin/pricing/**`, `src/app/admin/(dashboard)/pricing/**`, `src/app/[locale]/components/sections/Pricing/**`, `src/app/[locale]/(frontend)/**`, `src/components/cms/PageTemplateRenderer.tsx`, and associated test suites, uncommitted
**Verdict**: Approve

## Summary

Feature #7 ("Pricing plans editor", Spec 0008) satisfies all acceptance criteria (`AC-1` through `AC-7`) after resolving the `PricingCardPreview` cross-module integration fix. The implementation enforces consistent admin auth boundaries, `.strict()` PATCH validation and normalization, atomic full-set reordering, ISO currency minor-unit formatting, accurate `[]` vs `undefined` live pricing precedence, and Monthly/Yearly billing interval switching across `/pricing`, `(home)`, `/services`, and `PageTemplateRenderer` while keeping `Service.sections.pricing.tiers` independent.

## Verified Acceptance Criteria (`AC-1`..`AC-7`)

- **Admin Pricing List & Editor (`AC-1`, `AC-2`)**: `/admin/pricing` renders a searchable, status- and highlight-filterable table of `PricingPlan` records ordered by `sortOrder asc, createdAt asc` (showing name, slug, badge, monthly/yearly formatted price, billing label, feature count, highlighted toggle, Move Up/Down reorder controls, publish toggle, and delete confirmation) backed by `GET /api/admin/pricing`. `/admin/pricing/new` and `/admin/pricing/[id]` provide modular forms for plan metadata, currency/cents/billing fields, ordered feature bullets (minimum 1 non-empty item), and a live `CardPricing` preview (`PricingCardPreview.tsx` passes `slug`, `badge`, `billingLabel`, `isStartingPrice`, `yearlyPrice`, `yearlyBillingLabel`, and `billingPeriod` onto `PricingCardDataProps` inside `NextIntlClientProvider`, matching public card rendering and interval switching).
- **Validation, Normalization, Error Mapping & Revalidation (`AC-3`)**: `pricingPlanCreateSchema` and `pricingPlanUpdateSchema` (`.strict()`, no defaults on update) normalize `"" -> null` on `badge` and `priceDisplay`, normalize `slug` (lowercase) and `currency` (uppercase 3-letter ISO), enforce 1–30 trimmed non-empty `features`, validate `ctaHref` with `safeHrefOrAssetSchema`, and reject reserved slugs (`"new"`, `"edit"`, `"admin"`, `"api"`) with `422`. `POST` computes the next `sortOrder` when omitted, routes map Prisma `P2002` -> `409` and `P2025` -> `404`, and mutations trigger locale-aware `revalidatePath` across `"en"` and `"pt"` (`/${locale}`, `/${locale}/pricing`, `/${locale}/services`, and `"/admin/pricing"`).
- **Atomic Reorder & Delete (`AC-4`)**: `PATCH /api/admin/pricing/reorder` validates `orderedIds` as the complete, deduplicated list of existing `PricingPlan` IDs (returning `422` on duplicate IDs or incomplete/mismatched sets and `404` on unknown IDs) and updates `sortOrder` atomically inside `prisma.$transaction`. On `/admin/pricing`, Move Up/Down controls are disabled/hidden whenever search, status, or highlight filters are active so partial lists cannot submit incomplete reorder payloads. `DELETE /api/admin/pricing/[id]` deletes the record (`200`, or `404` if missing) and revalidates affected paths.
- **Admin Auth Enforcement (`AC-5`)**: All `/api/admin/pricing*` Route Handlers enforce `requireAdminApi()` (`401` JSON for unauthorized callers) and all `/admin/pricing*` pages enforce `requireAdminSession()` inside the `force-dynamic` dashboard shell.
- **Currency Formatting & Public Reader Precedence (`AC-6`)**: `getValidatedPricingPlans()` queries `status: "PUBLISHED"` ordered by `[{ sortOrder: "asc" }, { createdAt: "asc" }]`, trims `priceDisplay`, formats fallback prices via `formatPricingCents(minorUnits, currency, isStartingPrice)` using `Intl.NumberFormat` ISO minor-unit precision (supporting 2-decimal currencies such as USD/EUR/GBP and 0-decimal currencies such as JPY without hardcoded `$`), preserves `[]` when DB rows exist and none are `PUBLISHED`, and falls back to `SEED_PRICING_PLANS` only when unseeded, all published rows fail Zod, or DB errors occur.
- **Public Wiring, Toggle & Service Independence (`AC-7`)**: `adaptPricingPlans()` preserves `adaptPricingTiers()` fallback behavior when `pricingPlans === undefined` while giving `pricingPlans !== undefined` canonical precedence (rendering 0 cards when `pricingPlans` is `[]`, keeping `Page.sections` for header copy and surrounding blocks). `Pricing` and `CardPricing` key variant styling on `slug` first then `title`, honor `badge`, `billingLabel`, `isStartingPrice`, and explicit `isHighlighted` (allowing Growth to be unhighlighted), and show a Monthly/Yearly toggle whenever at least one rendered plan has `yearlyCents !== null` (falling back per card to monthly `priceDisplay` and `billingLabel` when `yearlyCents === null`). Live `getValidatedPricingPlans()` is wired into `/[locale]/pricing`, `/[locale]`, `/[locale]/services`, and `PageTemplateRenderer`, while service detail pages retain `Service.sections.pricing.tiers` independence (`Spec 0006`).

## Strengths

- **Cross-module preview fidelity (resolved post-fix)**: `PricingCardPreview` cleanly maps editor state to `PricingCardDataProps` and passes `billingPeriod` directly to `CardPricing`, eliminating drift between admin preview and public cards.
- **Strict `.strict()` PATCH & normalization boundaries**: Partial updates never inject default values or mask explicit `null` clears on `badge`, `priceDisplay`, or `yearlyCents`, and `safeHrefOrAssetSchema` guards all CTA links.
- **Transactional full-set reorder integrity**: Checking completeness and deduplication against all persisted `PricingPlan` IDs before running `prisma.$transaction` prevents partial-list corruption, matched by UI filter guards.
- **Locale-aware ISO minor-unit currency math**: String decimal parsing (`parseMajorCurrencyToMinorUnits`) and `Intl.NumberFormat` fraction-digit resolution (`getCurrencyFractionDigits`, `formatPricingCents`) handle zero-decimal and two-decimal ISO currencies without floating-point drift.
- **Clean `[]` vs `undefined` precedence & toggle fallback**: Unpublishing all plans renders 0 cards cleanly instead of reverting to stale `Page.sections`, and plans without `yearlyCents` degrade gracefully to monthly pricing in Yearly view.

## Non-Blocking Notes

- `Page.sections` `tiers.list` / `pricing.tiers` fields remain in `home` and `pricing` page templates for backward compatibility when `pricingPlans` is `undefined`; live sites read from `PricingPlan`.
- Portuguese (`pt`) admin pricing fields and role-based access control remain deferred and excluded per `docs/scope/scope.md` and Spec 0008.

## Test coverage

- Verified test suites covering Feature #7:
  - `src/lib/cms/pricing-helpers.test.ts` (reserved slugs, locale revalidation paths, ISO minor-unit currency parsing/formatting, and annual billing label derivation)
  - `src/lib/validation/pricing.test.ts` (`pricingQuerySchema`, `pricingPlanCreateSchema`, `.strict()` `pricingPlanUpdateSchema`, `pricingReorderSchema`, normalization, and `safeHrefOrAssetSchema`)
  - `src/lib/cms/public-readers.test.ts` (`getValidatedPricingPlans()` ordering with `createdAt` tie-breaker, ISO currency formatting, empty `priceDisplay` normalization, `[]` vs `SEED_PRICING_PLANS` fallback)
  - `src/lib/cms/page-adapters.test.ts` (`adaptPricingTiers()` backward compatibility and `adaptPricingPlans()` `[]` vs `undefined` precedence)
  - `src/app/api/admin/pricing/route.test.ts` (`GET`/`POST` auth, filtering, next `sortOrder`, reserved slug `422`, duplicate slug `409`, and locale revalidation)
  - `src/app/api/admin/pricing/[id]/route.test.ts` (`GET`/`PATCH`/`DELETE` auth, `.strict()` partial updates, Prisma `P2002`/`P2025` error mapping, and revalidation)
  - `src/app/api/admin/pricing/reorder/route.test.ts` (auth, complete/deduplicated ID validation `422`/`404`, atomic `$transaction` update, and revalidation)
  - `src/app/admin/(dashboard)/pricing/admin-pricing-pages.test.tsx` (`/admin/pricing`, `/admin/pricing/new`, `/admin/pricing/[id]` SSR session guards, `notFound()`, and live `PricingCardPreview` / Monthly-Yearly toggle integration)
  - `src/app/admin/(dashboard)/pricing/components/pricing-editor-validation.test.ts` (client/server validation mapping and major-unit to minor-unit conversion)
  - `src/app/[locale]/(frontend)/core-pages.test.tsx` (live `getValidatedPricingPlans()` wiring across `(home)`, `/pricing`, and `/services`)
  - `src/app/[locale]/(frontend)/[slug]/page.test.tsx` (custom `home`/`pricing`/`services` template page `pricingPlans` forwarding)
  - `src/app/[locale]/(frontend)/services/service-templates.test.tsx` (`Service.sections.pricing.tiers` independence on service detail routes)
  - `src/components/cms/PageTemplateRenderer.test.tsx` (`pricingPlans` prop forwarding, `Pricing`/`CardPricing` badges, billing labels, highlight override, and Monthly/Yearly toggle behavior)
