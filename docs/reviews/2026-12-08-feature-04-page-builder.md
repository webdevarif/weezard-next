# Review, siam_codes_backend_01, 2026-12-08 (Post-Fix Re-Check)

**Reviewed by**: Blind-mode Senior Reviewer
**Scope**: Feature #4 ("Page templates & custom page builder", Spec 0005) — Gate 2 post-fix verification of updated implementation and test files across `src/lib/validation/`, `src/lib/cms/`, `src/components/media/`, `src/components/cms/`, `src/app/api/admin/pages/`, `src/app/admin/(dashboard)/pages/`, and the 8 core marketing routes/sections, uncommitted
**Verdict**: Approve

## Summary

All 3 Blockers, 2 Majors, 6 Minors, and 4 Nits from the initial review have been resolved cleanly with no regressions detected. `ApproachStepCard` now safely handles both `StaticImageData` objects and string asset URLs, `pricing/PageContent.tsx` maps `ComparisonMatrix` columns accurately (`growth` from `row.agency` and `growthPlus` from `row.weezard`), image/icon/flag schemas enforce `safeAssetUrlSchema` (rejecting `#anchors`) paired with `isSafeAssetSrc` guarding inside `SafeMediaImage`, `SolutionsSection` `items` and home `Portfolio`/`BlogSection` `cta` links are wired through, and dedicated unit test suites now cover `PageTemplateRenderer`, `page-builder-registry`, `page-builder-validation`, and core marketing page rendering. Verification passed cleanly: `npx tsc --noEmit` exited 0 and `npx vitest run` passed all 19 directly scoped Feature #4 test files (133 tests) plus 4 related DB/seed/media-reference test files (30 tests).

## Verified Fixes (Prior Findings Resolved)

### Resolved Blockers
- **`ApproachStepCard` `StaticImageData` crash (`src/app/[locale]/(frontend)/about-us/sections/our-approach/components/ApproachStepCard.tsx:52-78`, `our-approach/types.ts:15,19`)**: `ApproachStep.icon` and `connector` are now typed `StaticImageData | string`. `isStringUrlIcon` guards with `typeof step.icon === "string"` and accepts `https://`, `http://`, or root-relative `/` paths via `<SafeMediaImage>`, while object imports render through `<Image>`. Verified by `ApproachStepCard.test.tsx` (3 passed).
- **`ComparisonMatrix` column swap (`src/app/[locale]/(frontend)/pricing/PageContent.tsx:61-66`)**: Updated mapping to `growth: row.agency ?? row.weezard` and `growthPlus: row.weezard`. Verified by `core-pages.test.tsx`.
- **Image/icon URL & `#anchor` validation (`src/lib/validation/templates/shared.ts:70-124`, `page-templates.ts:49,109,114,162`, `src/components/media/SafeMediaImage.tsx:42-70`)**: `imageRefSchema.src`, `statMetricSchema.icon`, `featureCardSchema.icon`, `featureCardSchema.image`, `processStepSchema.image`, `promoBannerSchema.image`, `missionVision.mission.icon`, `missionVision.vision.icon`, and `globalReach.locations[].flag` all enforce `safeAssetUrlSchema` (rejecting `#anchors` and `javascript:`/`data:` schemes), `coreServices.items[].href` enforces `safeHrefOrAssetSchema`, and `SafeMediaImage` returns `null` via `isSafeAssetSrc` on unsafe/empty/`#anchor` sources. Verified by `templates/index.test.ts` (16 passed) and `SafeMediaImage.test.tsx` (4 passed).

### Resolved Majors
- **Dropped CMS fields wired through (`src/app/[locale]/(frontend)/pricing/PageContent.tsx:132-136`, `pricing/sections/solutions/index.tsx:27,123-139`, `(home)/sections/portfolio/index.tsx:112,161-177`, `(home)/sections/blogs/index.tsx:30,161-174`)**: `SolutionsSection` accepts and renders `items`, and home `Portfolio` and `BlogSection` destructure and render optional `cta` links. Verified by `core-pages.test.tsx`.
- **Test coverage added**: Added `PageTemplateRenderer.test.tsx` (9 passed), `page-builder-registry/index.test.ts` (4 passed), `page-builder-validation.test.ts` (6 passed), `core-pages.test.tsx` (5 passed covering `(home)`, `about-us`, `pricing`, and `reviews`), plus regression cases in `SafeMediaImage.test.tsx` and `templates/index.test.ts`.

### Resolved Minors & Nits
- **List query projection (`src/app/api/admin/pages/route.ts:82-97`, `src/app/admin/(dashboard)/pages/page.tsx:31-46`)**: Both `prisma.page.findMany` queries use explicit `select` clauses excluding `sections`.
- **Fetch deduplication & cancellation (`src/app/admin/(dashboard)/pages/components/PagesListClient.tsx:39-151`)**: Resets `page` inside the 250ms debounce handler, only calls `fetchPages` directly in `handleDelete` when `nextPage === page`, and guards stale async responses with `AbortController` (`controller.signal.aborted`).
- **Inline server validation mapping (`src/app/admin/(dashboard)/pages/components/page-builder-validation.ts:19-51`)**: `parseApiErrorToFieldMap` prefixes known section root keys with `sections.` for inline section card expansion and highlighting.
- **Mobile/desktop hero metric parity (`src/app/[locale]/(frontend)/(home)/sections/hero-banner/components/MobileStatsTree.tsx:37-54,139-205`)**: `floatingMetrics[1]` now maps to `satisfactionValue`/`satisfactionLabel`, `[2]` to `projectsValue`/`projectsLabel`, and `[3]` to `teamValue`/`teamLabel`.
- **Deterministic UTC date formatting (`src/app/[locale]/(frontend)/(home)/sections/blogs/index.tsx:102-107`)**: `toLocaleDateString` specifies `timeZone: "UTC"`.
- **Index-remapped collapse state (`src/app/admin/(dashboard)/pages/components/ArrayFieldEditor.tsx:76-87,97-112`)**: `handleRemove` and `handleMove` remap `collapsedMap` keys alongside item reordering/removal.
- **Resolved Nits**: `ChooseUsVisual.tsx:211,218` and `HeroAwardsBadge.tsx:81,101,121,141` safely resolve static asset imports; `our-approach/index.tsx`, `counter/index.tsx`, `ComparisonMatrix.tsx`, and `IncludedFeaturesCard.tsx` include loop indices in React `key` props; `PageBuilderForm.tsx:109` clears `statusMessage` when switching templates.

## Strengths

- **Consistent URL/asset defense in depth**: Validation schemas (`safeAssetUrlSchema` / `safeHrefOrAssetSchema`), server readers (`getValidatedPageBySlug`), and public rendering (`SafeMediaImage` `isSafeAssetSrc`) enforce aligned URL rules end to end.
- **Registry-to-schema parity verified**: `page-builder-registry/index.test.ts` explicitly verifies alignment between admin Page Builder registry field descriptors and Zod `templateSectionSchemas`.
- **Strict admin auth, slug protection, and cache revalidation**: Route Handlers enforce `requireAdminApi()`, admin SSR pages enforce `requireAdminSession()` with `dynamic = "force-dynamic"`, system slugs remain locked against rename/deletion, and mutations revalidate both `en` and `pt` locales.

## Test coverage

- **Typecheck (`npx tsc --noEmit`)**: Exit code `0`.
- **Directly scoped Feature #4 Vitest suites (`npx vitest run` across 19 files)**: **19 test files passed, 133 tests passed, 0 failed** (47.60s):
  - `src/lib/validation/pages.test.ts`: **11 passed**
  - `src/lib/validation/cms.test.ts`: **18 passed**
  - `src/lib/validation/templates/index.test.ts`: **16 passed**
  - `src/lib/cms/page-slugs.test.ts`: **4 passed**
  - `src/lib/cms/page-revalidate.test.ts`: **4 passed**
  - `src/lib/cms/page-adapters.test.ts`: **10 passed**
  - `src/lib/cms/page-builder-registry/index.test.ts`: **4 passed**
  - `src/lib/cms/public-readers.test.ts`: **10 passed**
  - `src/components/media/SafeMediaImage.test.tsx`: **4 passed**
  - `src/components/cms/PageTemplateRenderer.test.tsx`: **9 passed**
  - `src/app/api/admin/page-templates/route.test.ts`: **2 passed**
  - `src/app/api/admin/pages/route.test.ts`: **9 passed**
  - `src/app/api/admin/pages/[id]/route.test.ts`: **11 passed**
  - `src/app/admin/(dashboard)/pages/components/PagesListClient.test.tsx`: **1 passed**
  - `src/app/admin/(dashboard)/pages/components/PageBuilderForm.test.tsx`: **2 passed**
  - `src/app/admin/(dashboard)/pages/components/page-builder-validation.test.ts`: **6 passed**
  - `src/app/[locale]/(frontend)/[slug]/page.test.tsx`: **4 passed**
  - `src/app/[locale]/(frontend)/core-pages.test.tsx`: **5 passed** (covers 4 representative core routes: `(home)`, `about-us`, `pricing`, `reviews`)
  - `src/app/[locale]/(frontend)/about-us/sections/our-approach/components/ApproachStepCard.test.tsx`: **3 passed**
- **Related DB / seed / media-reference suites (`npx vitest run` across 4 files)**: **4 test files passed, 30 tests passed, 0 failed** (14.59s):
  - `src/lib/db/schema-contract.test.ts`: **7 passed**
  - `src/lib/media/references.test.ts`: **2 passed**
  - `src/lib/seed-data/index.test.ts`: **7 passed**
  - `src/lib/seed-data/seeders.test.ts`: **14 passed**
