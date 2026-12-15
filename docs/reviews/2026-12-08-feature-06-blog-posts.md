# Review, siam_codes_backend_01, 2026-12-08

**Reviewed by**: Gemini 3.8 Flash (blind-mode senior review)
**Scope**: Feature #6 ("Blog posts management", Spec 0007) — verification across `src/lib/validation/cms.ts`, `src/lib/validation/blog.ts`, `src/lib/cms/` (`blog-slugs.ts`, `blog-revalidate.ts`, `blog-read-time.ts`, `blog-toc.ts`, `public-readers.ts`), `src/app/api/admin/blog/**`, `src/app/admin/(dashboard)/blog/**`, `src/app/[locale]/(frontend)/blog/**`, `src/app/[locale]/(frontend)/(home)/**`, `src/components/cms/PageTemplateRenderer.tsx`, and associated test suites, uncommitted
**Verdict**: Approve

## Summary

Feature #6 ("Blog posts management", Spec 0007) satisfies all acceptance criteria (`AC-1` through `AC-7`) cleanly with consistent auth boundaries, strict Zod validation and `.strict()` PATCH normalization, safe asset URL enforcement, and live database-driven rendering across `/blog`, `/blog/[slug]`, home blog teasers, and custom `PageTemplateRenderer` pages.

## Verified Acceptance Criteria (`AC-1`..`AC-7`)

- **Admin Blog List & Editor (`AC-1`, `AC-2`)**: `/admin/blog` renders a searchable, status/category-filterable, paginated summary list backed by `GET /api/admin/blog` (omitting heavy `content` JSONB in list queries). `/admin/blog/new` and `/admin/blog/[id]` provide modular metadata, `MediaPicker` (`defaultFolder="blog"`), SEO fields, read-time estimation with manual override, and an ordered 5-block editor (`paragraph`, `heading`, `list`, `image`, `quote`).
- **Validation, Normalization, Author Derivation & Revalidation (`AC-3`, `AC-4`)**: `blogPostCreateSchema` and `blogPostUpdateSchema` (`.strict()`, no defaults on update) normalize `"" -> null` on `coverImageId`, `seoTitle`, `seoDescription`, and `publishedAt`, and `"" -> undefined` on `content.authorRole` and `content.dateDisplay`. Reserved slugs (`"new"`, `"edit"`, `"admin"`, `"api"`) and missing `MediaAsset` `coverImageId` values are rejected with `422` (mapping Prisma `P2003` -> `422`, `P2002` -> `409`, `P2025` -> `404`). `POST` derives `authorId` server-side from `session.user.id` after checking `AdminUser` existence, sets `publishedAt` on transition to `PUBLISHED` when `null` (preserving `publishedAt` on unpublish), and `POST`/`PATCH`/`DELETE` revalidate both `en` and `pt` locales (`/${locale}/blog`, `/${locale}/blog/${slug}`, `/${locale}/blogs`, `/${locale}/blogs/${slug}`, `/${locale}`, plus `/admin/blog`).
- **Admin Auth Enforcement (`AC-5`)**: `/api/admin/blog*` endpoints enforce `requireAdminApi()` (`401` JSON) and `/admin/blog*` pages enforce `requireAdminSession()` inside the dynamic dashboard shell.
- **Public `/blog`, `/blog/[slug]`, Home Teasers & `PageTemplateRenderer` (`AC-6`, `AC-7`)**: `getValidatedBlogPosts()` and `getValidatedBlogPostBySlug()` preserve `coverImageUrl: null` when cleared in DB, validate `coverImage.secureUrl` and image block `src` with `safeAssetUrlSchema`, expose `seoTitle`, `seoDescription`, and `updatedAt`, and render covers via `SafeMediaImage`. `/[locale]/blog` deduplicates the featured card, merges core/published categories case-insensitively, and supports search/pagination. `/[locale]/blog/[slug]` runs `force-dynamic`, checks reserved slugs before DB queries, returns `notFound()` for missing/reserved/`DRAFT`/`ARCHIVED` posts, emits article OG metadata, and renders all 5 block types with dynamic TOC headings and UTC-formatted dates. Live `getValidatedBlogPosts()` is wired into `(home)` teasers and forwarded through `PageTemplateRenderer` for custom `home`/`blog` template pages.

## Strengths

- **Strict server-side auth & `authorId` derivation**: Admin routes and APIs consistently enforce session guards, and `authorId` is derived strictly from the authenticated server session after `AdminUser` verification rather than trusting client input.
- **Defense-in-depth for media & URLs**: Image block sources and cover URLs enforce `safeAssetUrlSchema` at validation and reader boundaries and render through `SafeMediaImage`.
- **Clean `.strict()` PATCH & `coverImageUrl: null` semantics**: Partial updates never inject default values or drop explicit `null` clears, and public readers accurately reflect cleared cover images rather than falling back to static seed assets.
- **Consistent locale-aware cache invalidation & dynamic rendering**: Mutations invalidate both `en` and `pt` blog/home paths, while `/[locale]/blog/[slug]` dynamically gates draft/archived visibility.

## Non-Blocking Notes

- Existing blog comments and consultation sidebar UI components remain static visual shells by design until Scope Item #10 ("Contact & consultation leads inbox") wires lead capture.
- Separate Portuguese (`pt`) CMS blog fields remain deferred per `docs/scope/scope.md`; both `en` and `pt` locales render published English blog content.

## Test coverage

- Verified test suites covering Feature #6:
  - `src/lib/cms/blog-helpers.test.ts` (reserved slugs, locale revalidation paths, read time estimation, and dynamic TOC extraction)
  - `src/lib/validation/blog.test.ts` (`blogQuerySchema`, `blogPostCreateSchema`, `.strict()` `blogPostUpdateSchema`, empty-string normalization, and `safeAssetUrlSchema` enforcement)
  - `src/lib/cms/public-readers.test.ts` (`getValidatedBlogPosts()`, `getValidatedBlogPostBySlug()`, `coverImageUrl: null` preservation, `seoTitle`/`seoDescription` exposure, and `DRAFT` filtering)
  - `src/app/api/admin/blog/route.test.ts` (`GET`/`POST` auth, filtering/pagination, reserved slug & `MediaAsset` validation, `authorId` derivation, and locale revalidation)
  - `src/app/api/admin/blog/[id]/route.test.ts` (`GET`/`PATCH`/`DELETE` auth, `.strict()` updates, `publishedAt` preservation, Prisma error mapping, and revalidation)
  - `src/app/admin/(dashboard)/blog/admin-blog-pages.test.tsx` (`/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]` SSR session guards and `notFound()`)
  - `src/app/admin/(dashboard)/blog/components/blog-editor-validation.test.ts` (client/server error mapping and editor payload validation)
  - `src/app/[locale]/(frontend)/blog/blog-pages.test.tsx` (public `/[locale]/blog`, `/[locale]/blog/[slug]` 5-block & TOC rendering, `DRAFT` 404, `coverImageUrl: null` handling, home teasers, and `PageTemplateRenderer` forwarding)
