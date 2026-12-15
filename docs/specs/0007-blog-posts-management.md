# 0007. Blog Posts Management

**Date**: 2026-12-08
**Status**: Accepted

## Summary

Weezard will build an admin blog manager at `/admin/blog` and wire `/[locale]/blog` and `/[locale]/blog/[slug]` to PostgreSQL so the team can write, edit, upload cover images, set SEO metadata, and publish or unpublish articles without touching code. Posts use the existing five block content structure (paragraphs, headings, ordered or unordered lists, images picked via `MediaPicker`, and quotes) with automatic read time estimation and dynamic table of contents generation. Draft or archived posts return `404` on `/blog/[slug]` while published posts render immediately across all locales.

## Context

`Spec 0001` and `Spec 0002` already created and seeded the `BlogPost` table (`39` articles), `blogPostInputSchema` in `src/lib/validation/cms.ts`, `BlogPost.coverImageId` delete protection in `src/lib/media/references.ts`, and `getValidatedBlogPosts()` / `getValidatedBlogPostBySlug()` in `src/lib/cms/public-readers.ts`. However, `/admin/blog` is still a placeholder page, `/blog` still renders static data from `blog-feed/data.ts`, and `/blog/[slug]` still renders hardcoded PPC article content regardless of the requested slug.

Several technical details shape this build. First, `getValidatedBlogPosts()` and `getValidatedBlogPostBySlug()` currently fall back to static `SEED_BLOG_POSTS` cover URLs when `coverImageId` is cleared to `null`, omit `safeAssetUrlSchema` checks on `coverImage.secureUrl`, and omit `seoTitle` and `seoDescription` from their return objects. Second, `blog/sections/blog-feed` cards use `next/image` without `SafeMediaImage` or nullable cover image handling, and `blog/[slug]/sections/ArticleContent` and `TableOfContents` hardcode static JSX instead of rendering `post.content.blocks`. Third, `blog/page.tsx` and `(home)/sections/blogs` need live `getValidatedBlogPosts()` data while preserving existing visual cards, filters, and redirects at `/blogs` and `/blogs/[slug]`.

## Requirements

**User stories**:
- As an admin, I want to search, filter, create, edit, feature, publish, unpublish, and delete blog posts at `/admin/blog`.
- As an admin, I want a structured block editor supporting paragraphs, headings, lists, images via `MediaPicker`, and quotes, along with cover image picking, tags, SEO fields, and automatic read time estimation.
- As a visitor, I want `/blog` and `/blog/[slug]` to display live published posts with working category filters, search, pagination, dynamic table of contents, and SEO metadata, while draft or unknown slugs return `404`.

**Acceptance criteria**:
- **AC-1**: Authenticated admins opening `/admin/blog` see a paginated, searchable, status and category filterable list of `BlogPost` records (title, slug, category, `isFeatured`, status badge, `readTimeMinutes`, `publishedAt`, and cover thumbnail, omitting heavy `content` JSONB in list queries) backed by `GET /api/admin/blog`.
- **AC-2**: On `/admin/blog/new` and `/admin/blog/[id]`, admins can edit `title`, normalized `slug` (auto suggested from title on create), `excerpt`, `category`, `tags`, `isFeatured`, `readTimeMinutes` (with word count auto calculation button and manual integer override), `status`, `authorName`, `authorRole`, `dateDisplay`, `seoTitle`, `seoDescription`, `coverImageId` (via `MediaPicker` `defaultFolder="blog"`), and an ordered `content.blocks` editor supporting all 5 `blogContentBlockSchema` variants (`paragraph`, `heading` level 2 or 3, `list`, `image` via `MediaPicker`, `quote`) with add, remove, and reorder controls.
- **AC-3**: Saving via `POST /api/admin/blog` (`blogPostCreateSchema`) or `PATCH /api/admin/blog/[id]` (`blogPostUpdateSchema` with `.strict()` and no field defaults) normalizes `"" -> null` on `coverImageId`, `seoTitle`, `seoDescription`, and `publishedAt`, normalizes `"" -> undefined` on `content.authorRole` and `content.dateDisplay`, rejects reserved slugs (`"new"`, `"edit"`, `"admin"`, `"api"`) with `422`, validates `coverImageId` against `MediaAsset` (`422` if missing, catching Prisma `P2003` as `422`, `P2002` as `409`, `P2025` as `404`), assigns `authorId` from `session.user.id` on `POST` only after verifying `AdminUser` existence (else `null`), validates image block URLs with `safeAssetUrlSchema`, sets `publishedAt` on transitions to `PUBLISHED` when `null` (preserving existing `publishedAt` when unpublishing), and calls `revalidatePath` across all locales (`/${locale}/blog`, `/${locale}/blog/${slug}`, `/${locale}/blogs`, `/${locale}/blogs/${slug}`, `/${locale}`, plus `/admin/blog`).
- **AC-4**: Deleting a post via `DELETE /api/admin/blog/[id]` removes the record (`200`), returns `404` if missing, and revalidates affected public and admin paths.
- **AC-5**: All `/api/admin/blog*` endpoints enforce `requireAdminApi()` (`401` JSON for unauthorized callers) and `/admin/blog*` routes enforce `requireAdminSession()` (redirecting unauthenticated visitors to `/admin/login`).
- **AC-6**: Public `/[locale]/blog` (`blog/page.tsx`, plus custom `blog` pages via `PageTemplateRenderer`) loads live published posts via `getValidatedBlogPosts()` alongside page template data (`getValidatedPageBySlug("blog")`), merges core and distinct published post categories case insensitively in `CategoryFilters`, supports search and pagination, promotes at most the top `isFeatured` post to `FeaturedBlogCard` (excluding it from `BlogGrid` so it is not duplicated, and omitting the featured card when none is featured), and renders covers via `SafeMediaImage` (with a clean styled placeholder when `coverImageUrl` is `null`), while `/[locale]/blogs` continues redirecting to `/blog`.
- **AC-7**: Public `/[locale]/blog/[slug]` (`blog/[slug]/page.tsx`, `export const dynamic = "force-dynamic"`, `BaseLayout` `footerVariant="secondary"`) checks reserved slugs (`"new"`, `"edit"`, `"admin"`, `"api"`) before DB lookup, loads the post via `getValidatedBlogPostBySlug(slug)` (preserving `coverImageUrl: null` when cleared in DB, validating `coverImageUrl` with `safeAssetUrlSchema`, and exposing `seoTitle`, `seoDescription`, and `updatedAt`), returns `NOT_FOUND_METADATA` / `notFound()` when reserved, `DRAFT`, `ARCHIVED`, or missing, emits article OG metadata (`type: "article"`, `publishedTime`, `modifiedTime`, `author`, `coverImageUrl`), renders all 5 `content.blocks` types, dynamic `TableOfContents` from heading blocks, tags, UTC formatted dates, and `${readTimeMinutes} Minute Read`, and passes live `getValidatedBlogPosts()` to home page teasers (both `(home)/page.tsx` and custom `home` template pages in `PageTemplateRenderer`).

## Options considered

### Option 1: Authenticated Route Handlers with Structured 5 Block Editor and Server Computed TOC

Build `/api/admin/blog` and `/api/admin/blog/[id]` Route Handlers matching `Spec 0005` and `Spec 0006`, create a modular five block editor under `/admin/blog` integrated with `MediaPicker`, fix `getValidatedBlogPosts()` / `getValidatedBlogPostBySlug()` in `public-readers.ts`, and replace static article JSX with a block renderer and derived TOC.

**Pros**:
- Matches existing `blogContentSchema` and seeded `SEED_BLOG_POSTS` (`39` articles) with zero database schema migration.
- Keeps image URLs (`SafeMediaImage` + `safeAssetUrlSchema`) and HTML output safe without arbitrary HTML injection (`dangerouslySetInnerHTML`).
- Mirrors Slice 1 and Slice 2 API/auth/revalidation conventions cleanly.

**Cons**:
- Requires updating `public-readers.test.ts` where tests asserted the old `coverImageUrl` static fallback bug on DB rows with `coverImageId: null`.

### Option 2: Markdown or Rich HTML Textarea Stored Inside a Single Paragraph Block

Store raw Markdown or HTML inside `BlogPost.content` and parse it at render time.

**Pros**:
- Faster single textarea editor.

**Cons**:
- Breaks existing `blogContentBlockSchema` (`paragraph`, `heading`, `list`, `image`, `quote`) and seeded `39` articles, requires adding HTML sanitization dependencies, and bypasses `MediaPicker`.

## Decision

**Chosen option**: Option 1: Authenticated Route Handlers with Structured 5 Block Editor and Server Computed TOC.

Weezard will manage blog posts through `/api/admin/blog` and `/api/admin/blog/[id]`, a modular five block editor at `/admin/blog` with `MediaPicker` and read time estimation, fixed Zod validated blog readers in `public-readers.ts`, and dynamic block/TOC rendering on `/blog`, `/blog/[slug]`, and home blog teasers.

**Implementation skills**: `prisma-client-api` (`prisma/skills`, `.agents/skills/prisma-client-api/`) · `zod` (`zod`, `.agents/skills/zod/`) · `vercel-react-best-practices` (`vercel/skills`, `.agents/skills/vercel-react-best-practices/`) · `vitest` (`antfu/skills`, `.agents/skills/vitest/`) · `react-testing-library` (`itechmeat/llm-code`, `.agents/skills/react-testing-library/`)

## Rationale

Option 1 works natively with `Spec 0001` (`BlogPost.content` JSON) and `Spec 0002` (`39` seeded articles), avoids raw HTML XSS risks, reuses `MediaPicker` and `SafeMediaImage`, and aligns `BlogPost` null `coverImageUrl` and `DRAFT` behavior with `Spec 0006`.

## Feature design

**Data model sketch**:
Uses existing `BlogPost` model from `prisma/schema.prisma` (no new migration required):
- `BlogPost`: `id` (`cuid`), `slug` (`unique`), `title`, `excerpt`, `content` (`Json`), `category`, `tags` (`String[]`), `isFeatured` (`Boolean`), `readTimeMinutes` (`Int`), `status` (`DRAFT` | `PUBLISHED` | `ARCHIVED`), `seoTitle?`, `seoDescription?`, `publishedAt?`, `coverImageId?` (FK to `MediaAsset.id`, `onDelete: SetNull`), `authorId?` (FK to `AdminUser.id`, `onDelete: SetNull`), `createdAt`, `updatedAt`.

**API surface**:
| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/api/admin/blog` | GET | `q?`, `status?`, `category?`, `featured?`, `page?`, `pageSize?` | `{ items: BlogPostSummaryDto[], categories: string[], total, page, pageSize, totalPages }` | `requireAdminApi()` | `401` unauthorized, `422` invalid query |
| `/api/admin/blog` | POST | `title`, `slug`, `excerpt`, `category`, `tags`, `isFeatured`, `readTimeMinutes`, `status`, `coverImageId?`, `content`, `seoTitle?`, `seoDescription?`, `publishedAt?` | `{ item: BlogPostDetailDto }` (`201`) | `requireAdminApi()` | `401` unauthorized, `409` duplicate slug, `422` Zod, reserved slug, or unknown `coverImageId` |
| `/api/admin/blog/[id]` | GET | `id` path param | `{ item: BlogPostDetailDto }` | `requireAdminApi()` | `401` unauthorized, `404` not found |
| `/api/admin/blog/[id]` | PATCH | partial/full `BlogPost` update fields (`blogPostUpdateSchema`) | `{ item: BlogPostDetailDto }` | `requireAdminApi()` | `401` unauthorized, `404` not found, `409` duplicate slug, `422` Zod, reserved slug, or unknown `coverImageId` |
| `/api/admin/blog/[id]` | DELETE | `id` path param | `{ deleted: true, id }` | `requireAdminApi()` | `401` unauthorized, `404` not found |

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| Admin blog table | Title, slug, category, `isFeatured`, status, `readTimeMinutes`, `publishedAt`, cover thumbnail | `prisma.blogPost.findMany` (`select` omitting `content` JSONB) joined with `coverImage` and `author` |
| Author association | `BlogPost.authorId` and default `content.authorName` | `authorId` set server side from `session.user.id` on `POST` after verifying `AdminUser` exists (else `null`); `content.authorName` editable in form (defaulting to `session.user.name` or `"Nahian Mussarat Isha"`) |
| Read time estimation | `readTimeMinutes` (`1..120`) | Word count across `paragraph`, `heading`, `list`, `quote`, and `image.caption` divided by `200` wpm (clamped `1..120`), with manual override |
| Public `/blog` listing | Published posts (`isFeatured desc, publishedAt desc, createdAt desc`), featured card, category pills | `getValidatedBlogPosts()` in `src/lib/cms/public-readers.ts` (returns `[]` when DB posts exist and none are `PUBLISHED` or match `category`), combined with `getValidatedPageBySlug("blog")` (`PageTemplateRenderer` forwards `blogPosts` for custom `blog` pages too) |
| Public `/blog/[slug]` article | Post metadata (`type: "article"`, `publishedTime`, `modifiedTime`, `author`), cover banner, 5 block content, dynamic TOC headings, tags | `getValidatedBlogPostBySlug(slug)` in `src/lib/cms/public-readers.ts` + deterministic heading ID slugifier + `timeZone: "UTC"` fallback date formatting when `content.dateDisplay` is omitted |
| Home blog teasers | Up to 3 published teaser cards | `getValidatedBlogPosts()` passed from `(home)/page.tsx` and `[slug]/page.tsx` (`PageTemplateRenderer`) into `HomePageContent` / `BlogSection` (matching `teaserSlugs` first, filling up to 3 from newest published non duplicate posts; falling back to `SEED_BLOG_POSTS` only when `posts` prop is `undefined`, rendering empty if `posts` is `[]`) |

**Key invariants**:
- `blogPostCreateSchema` and `blogPostUpdateSchema` (`.strict()`, no defaults on update) normalize `"" -> null` on `coverImageId`, `seoTitle`, `seoDescription`, and `publishedAt`, normalize `"" -> undefined` on `content.authorRole` and `content.dateDisplay`, verify `coverImageId` exists in `MediaAsset` when non null (catching `P2003` -> `422`, `P2002` -> `409`, `P2025` -> `404`), and reject reserved slugs (`"new"`, `"edit"`, `"admin"`, `"api"`).
- `authorId` on `POST` checks `AdminUser` existence before linking (setting `null` if absent so non DB sessions never trigger `coverImageId` `P2003`).
- `blogContentBlockSchema` image `src` enforces `safeAssetUrlSchema` (disallowing `#` anchors and `javascript:`/`vbscript:`/`data:` schemes).
- `getValidatedBlogPosts()` and `getValidatedBlogPostBySlug()` preserve `coverImageUrl: null` when a DB row has `coverImageId: null`, validate `row.coverImage?.secureUrl` via `safeAssetUrlSchema`, expose `seoTitle`, `seoDescription`, and `updatedAt`, match categories case insensitively (`mode: "insensitive"`), return `[]` when DB rows exist and none are `PUBLISHED` (or match category), and sort by `[{ isFeatured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }]`.
- Every `POST`, `PATCH`, and `DELETE` calls locale aware `revalidatePath` across `"en"` and `"pt"` (`/${locale}/blog`, `/${locale}/blog/${slug}`, `/${locale}/blogs`, `/${locale}/blogs/${slug}`, `/${locale}`, plus old slug on rename and `"/admin/blog"`).
- `blog/[slug]/page.tsx` runs with `export const dynamic = "force-dynamic"` inside `BaseLayout` (`footerVariant="secondary"`), checks `isReservedBlogSlug(slug)` before DB queries, returns `NOT_FOUND_METADATA` / `notFound()` when reserved, `DRAFT`, `ARCHIVED`, or missing, formats fallback dates with `timeZone: "UTC"`, and preserves `blogs/page.tsx` + `blogs/[slug]/page.tsx` redirects.
- Portuguese (`pt`) CMS fields and role based access remain deferred and out of scope.

**Security model**:
- All `/api/admin/blog*` endpoints call `requireAdminApi()` (`401` JSON).
- All `/admin/blog*` pages run inside `(dashboard)/layout.tsx` (`force-dynamic`) and call `requireAdminSession()`.
- `authorId` is derived strictly from the authenticated server session on `POST`, never from client payloads.
- All rendered images use `SafeMediaImage` and pass `safeAssetUrlSchema`.

**Critical test scenarios**:
- Happy path: Admin creates a multi block post with cover image via `POST /api/admin/blog`, publishes it (`publishedAt` set), visits `/en/blog` and `/en/blog/<slug>` where blocks, dynamic TOC, tags, and SEO metadata render cleanly, verifying **AC-1**, **AC-2**, **AC-3**, **AC-6**, **AC-7**.
- Failure case: Reserved slug or unknown `coverImageId` (`P2003`) returns `422`; duplicate slug returns `409`; clearing `coverImageId` keeps `coverImageUrl: null`; unpublishing to `DRAFT` returns `notFound()` on `/en/blog/<slug>` and removes it from `/en/blog`, verifying **AC-3**, **AC-4**, **AC-6**, **AC-7**.
- Auth and permission: Unauthenticated `/api/admin/blog*` requests return `401` JSON; unauthenticated `/admin/blog*` visits redirect to `/admin/login`, verifying **AC-5**.

## Build plan

1. Build blog domain helpers (`src/lib/cms/blog-slugs.ts`, `src/lib/cms/blog-revalidate.ts`, `src/lib/cms/blog-read-time.ts`, `src/lib/cms/blog-toc.ts`), tighten `blogContentBlockSchema` image `src` to `safeAssetUrlSchema` in `src/lib/validation/cms.ts`, add `src/lib/validation/blog.ts` (`blogQuerySchema`, `blogPostCreateSchema`, `blogPostUpdateSchema`, DTOs), fix `getValidatedBlogPosts()` and `getValidatedBlogPostBySlug()` in `src/lib/cms/public-readers.ts`, and implement `/api/admin/blog` + `/api/admin/blog/[id]` Route Handlers, satisfies **AC-1**, **AC-3**, **AC-4**, **AC-5**, **AC-7**.
2. Build modular `/admin/blog` UI (`src/app/admin/(dashboard)/blog/page.tsx`, `new/page.tsx`, `[id]/page.tsx`, and components for list/filters, post metadata/cover `MediaPicker`/SEO fields, read time estimator, and 5 block structured editor with add/remove/reorder), satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**.
3. Wire live `BlogPost` queries and block/TOC rendering into `/[locale]/blog` (`blog/page.tsx`, `blog/PageContent.tsx`, `blog-feed/*` with `SafeMediaImage`, placeholder for `coverImageUrl: null`, single featured card deduplication, and dynamic `CategoryFilters`), `/[locale]/blog/[slug]` (`blog/[slug]/page.tsx` with `force-dynamic`, `footerVariant="secondary"`, reserved slug check, article `generateMetadata`, `ArticleContent` 5 block renderer, dynamic `TableOfContents`, UTC date formatting), `(home)/page.tsx` + `(home)/sections/blogs` live post resolution, and `PageTemplateRenderer` + `[slug]/page.tsx` `blogPosts` forwarding for custom `blog`/`home` template pages while keeping `/blogs` redirects intact, satisfies **AC-6**, **AC-7**.

## Consequences

**Positive**:
- Full end to end editorial publishing workflow from `/admin/blog` to `/blog`, `/blog/[slug]`, and home page teasers without deploys.
- Fixes `coverImageUrl: null` fallback and missing SEO metadata in `public-readers.ts` consistently with `Spec 0006`.

**Negative / tradeoffs**:
- Fixing `coverImageUrl: null` and tightening `blogContentBlockSchema` image `src` to `safeAssetUrlSchema` requires updating existing assertions in `public-readers.test.ts` and `cms.test.ts`.

**Neutral**:
- Existing blog comments/sidebar consultation UI components remain static visual shells until Scope Item #10 wires lead submissions.
- Portuguese (`pt`) CMS columns remain deferred; both `en` and `pt` routes display published English blog content.
