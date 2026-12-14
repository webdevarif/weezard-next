# 0004. Media Library and Image Upload

**Date**: 2026-12-08
**Status**: Accepted

## Summary

Weezard will add a media library at `/admin/media` and a reusable `MediaPicker` modal so admins can upload images, import images from a URL, edit metadata, and reuse assets across future page, service, blog, and portfolio forms. Uploads travel through Next.js Route Handlers to Cloudinary (our cloud image host), where the server checks file bytes, strips unsafe scripts from SVGs, and stores asset metadata in PostgreSQL. Public pages will render uploaded images safely through `next-cloudinary` (`CldImage`) with automatic format and quality optimization.

## Context

Weezard already has a `MediaAsset` table in `prisma/schema.prisma`, a `cloudinary` Node SDK dependency in `package.json`, `res.cloudinary.com` allowed in `next.config.ts`, and a placeholder route at `/admin/media` from Spec 0003. However, admins currently have no way to upload new images, browse or search existing seeded assets, update alt text, or pick images inside upcoming Slice 2 and Slice 3 content forms.

Several technical constraints shape this feature. First, the app deploys as a standalone Next.js 15 server (`output: "standalone"` in `next.config.ts`) and must keep `CLOUDINARY_API_SECRET` strictly on the server. Second, Spec 0002 seeded existing static images with local `/seed-assets/...` paths alongside Cloudinary URLs, so public rendering must support both without breaking existing pages. Third, `MediaAsset` is referenced by four content tables (`Service`, `BlogPost`, `PortfolioItem`, and `PortfolioMedia`), so accidental deletion of an image in use would break live pages or fail database constraints.

Without a dedicated media workflow, upcoming content modules (pages, services, blogs, and portfolio) would each duplicate upload logic or fall back to pasting unvalidated external URLs.

## Requirements

**User stories**:
- As an admin, I want to upload local image files (via drag and drop or file picker) or import an image from an `https://` URL at `/admin/media` so that all site media lives in one managed library.
- As an admin, I want to search by filename or alt text, filter by folder, edit alt text, copy an image URL, and delete unused images so that the library stays organized and accessible.
- As an admin, I want a reusable `MediaPicker` modal so that upcoming Slice 2 and Slice 3 forms can select existing images or upload new ones without leaving the editor.
- As a site visitor, I want all uploaded images on public pages to load quickly in modern formats without broken links or unsafe SVG scripts.

**Acceptance criteria**:
- **AC-1**: An authenticated admin on `/admin/media` can upload a local image (`JPEG`, `PNG`, `WebP`, `AVIF`, or `SVG`, up to `10 MB`) via drag and drop or file picker through `POST /api/admin/media/upload`. The server verifies raster magic bytes (or sanitizes `SVG` to strip scripts and event attributes), uploads to Cloudinary under a unique `publicId` (`weezard/<folder>/<slug>-<shortId>`), and inserts a `MediaAsset` row in PostgreSQL.
- **AC-2**: An authenticated admin can import a remote image by pasting an `https://` URL into `POST /api/admin/media/import-url`. The server validates the URL (rejecting non `https://` schemes, private or loopback IPs, and unsafe redirect targets), streams up to `10 MB` on the server, and runs the same magic byte check, `SVG` sanitization, and `ingestImageBuffer()` pipeline as `POST /api/admin/media/upload`.
- **AC-3**: `GET /api/admin/media` returns paginated `MediaAsset` records (default `pageSize` 24, max 60, sorted by `createdAt desc, id desc`) supporting optional trimmed `q` search (case insensitive match on `filename` or `altText`) and `folder` filter (`general`, `blog`, `portfolio`, `services`, `pages`, `seed`). When `total` is `0`, `totalPages` is `0`, and requesting `page > totalPages` returns `200` with an empty `items` array.
- **AC-4**: On `/admin/media`, an admin can inspect an asset, copy its `secureUrl` to the clipboard, update its `altText` and `folder` in PostgreSQL via `PATCH /api/admin/media/[id]` (keeping `publicId` immutable), and select or upload assets through a reusable `MediaPicker` modal (`open`, `onOpenChange`, `onSelect`, optional `defaultFolder`) ready for Slice 2 and Slice 3 forms.
- **AC-5**: All `/api/admin/media*` routes enforce `requireAdminApi()` first (returning `401` or `403` JSON for unauthenticated or non admin callers) and `/admin/media` enforces `requireAdminSession()` (redirecting to `/admin/login`). Upload and URL import endpoints enforce a rate limit of 20 requests per 60 seconds keyed by `${session.user.id}:${ip}`, returning `429` with a `Retry-After` header when exceeded.
- **AC-6**: Deleting an asset via `DELETE /api/admin/media/[id]` checks references across `Service.heroImageId`, `BlogPost.coverImageId`, `PortfolioItem.thumbnailId`, and `PortfolioMedia.mediaAssetId`. If any reference exists (or if PostgreSQL raises `P2003`), the API returns `409 Conflict` with `{ usedIn: { services, blogPosts, portfolioItems, portfolioGallery } }`; otherwise it deletes the `MediaAsset` row first and then calls `cloudinary.uploader.destroy(publicId)` (skipping Cloudinary for `/seed-assets/...` records and treating `"not found"` as clean).
- **AC-7**: If Cloudinary upload succeeds but the PostgreSQL insert fails, the server performs a best effort `cloudinary.uploader.destroy(publicId)` rollback. If Cloudinary environment variables are missing, upload, import, and delete return `503 Service Unavailable` with a clear configuration message while `/admin/media` still lists existing database records.
- **AC-8**: Public components render `MediaAsset` images safely via a shared helper (`SafeMediaImage`) that uses `next-cloudinary` `CldImage` (automatic format and quality, supporting `fill` or fallback dimensions when `width` or `height` is `null`) for `res.cloudinary.com` raster URLs, and falls back cleanly to `next/image` or `<img>` for local `/seed-assets/...` paths, `SVG` assets, or when `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is unset.

## Options considered

### Option 1: Server Proxied Upload with Route Handlers and `next-cloudinary`

Browser clients send `multipart/form-data` (or a remote URL) to Next.js Route Handlers under `/api/admin/media/*`. The server verifies `AdminRole.ADMIN`, checks file size and magic bytes, sanitizes SVGs, uploads to Cloudinary using the `cloudinary` Node SDK v2, and records the `MediaAsset` row in PostgreSQL. Public components use `next-cloudinary@^6` (`CldImage`) for optimized delivery.

**Pros**:
- Keeps all validation (magic bytes, SVG script stripping, size limits) and `CLOUDINARY_API_SECRET` strictly on the server.
- Gives `/admin/media` and `MediaPicker` one consistent JSON API surface.
- Simple client code with no signature handshake or Cloudinary widget script required.

**Cons**:
- Buffering uploads through Next.js consumes server memory and hits Vercel's `4.5 MB` serverless body limit if deployed there instead of Docker or a VPS.

### Option 2: Signed Direct Browser Upload to Cloudinary

The browser requests a short lived upload signature from `/api/admin/media/sign`, uploads the file directly from the browser to Cloudinary's upload endpoint, and then calls `POST /api/admin/media` to persist the returned metadata in PostgreSQL.

**Pros**:
- Avoids Next.js server body size limits completely, supporting `10 MB` uploads even on serverless hosts like Vercel.
- Reduces server bandwidth and memory usage during concurrent uploads.

**Cons**:
- Requires a two step client flow (sign then upload then save) and allows files to reach Cloudinary before server side magic byte inspection or SVG sanitization runs.

### Option 3: Local Filesystem Storage in `public/uploads/`

Store uploaded files on the local disk under `public/uploads/` and serve them directly from Next.js without Cloudinary.

**Pros**:
- Zero external credentials or third party service setup needed.

**Cons**:
- Breaks on ephemeral serverless hosts, loses automatic WebP/AVIF resizing and CDN caching, and conflicts with the Cloudinary stack chosen in Spec 0001.

## Decision

**Chosen option**: Option 1: Server Proxied Upload with Route Handlers and `next-cloudinary`

Weezard will implement `/admin/media` and `MediaPicker` using server proxied Next.js Route Handlers (`/api/admin/media/*`), the `cloudinary` Node SDK v2 for server uploads and deletions, and `next-cloudinary@^6` (`CldImage`) for public image rendering.

**Implementation skills**: `cloudinary-next` (`cloudinary-devs/skills`, `.agents/skills/cloudinary-next/`) · `cloudinary-transformations` (`cloudinary-devs/skills`, `.agents/skills/cloudinary-transformations/`) · `prisma-client-api` (`prisma/skills`, `.agents/skills/prisma-client-api/`)

## Rationale

Server proxied uploads directly satisfy the requirement to verify raster magic bytes and sanitize SVGs on the server before any file is stored in Cloudinary, while keeping `CLOUDINARY_API_SECRET` private. Because Weezard already configures `output: "standalone"` in `next.config.ts` for Docker and VPS hosting, buffering up to `10 MB` per admin upload is safe and avoids the complexity of a two step signed upload handshake.

The engineer expressed a preference for server proxied upload over signed direct upload. This works cleanly on Docker and VPS deployments, though if Weezard later deploys to Vercel serverless functions, any upload over `4.5 MB` will hit the platform request body limit and require switching the transport to Option 2 (signed direct upload) while keeping the same `MediaAsset` schema and `MediaPicker` UI.

## Feature design

**Data model sketch**:

Update the existing `MediaAsset` model in `prisma/schema.prisma` with `updatedAt` and two read indexes:

| Entity | Primary Key | Fields | Relationships & Constraints |
|---|---|---|---|
| `MediaAsset` | `id` (`String`, `cuid`) | `publicId` (`String`, unique), `url` (`String`), `secureUrl` (`String`), `filename` (`String`), `mimeType` (`String`), `bytes` (`Int`), `width` (`Int?`), `height` (`Int?`), `altText` (`String?`), `folder` (`String?`, allowlist: `general`, `blog`, `portfolio`, `services`, `pages`, `seed`, default `general`), `uploadedById` (`String?`), `createdAt` (`DateTime`), `updatedAt` (`DateTime`) | `uploadedBy` -> `AdminUser` (`onDelete: SetNull`). Referenced by `Service.heroImageId` (`SetNull`), `BlogPost.coverImageId` (`SetNull`), `PortfolioItem.thumbnailId` (`SetNull`), `PortfolioMedia.mediaAssetId` (`Restrict`). Indexes: `@@unique([publicId])`, `@@index([folder])`, `@@index([createdAt])`. |

**API surface**:

| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/api/admin/media` | `GET` | `page` (int, default 1), `pageSize` (int, default 24, max 60), `q` (string, opt), `folder` (allowlist, opt) | `{ items, total, page, pageSize, totalPages }` | `requireAdminApi()` | `401`, `403`, `422` invalid query |
| `/api/admin/media/upload` | `POST` | `multipart/form-data`: `file` (`File`, req), `folder` (allowlist, opt, default `general`), `altText` (string, opt) | `201` `{ item: MediaAsset }` | `requireAdminApi()` | `401`, `413` > 10 MB, `422` invalid type/bytes, `429` rate limit, `503` missing config |
| `/api/admin/media/import-url` | `POST` | JSON: `url` (`https://` string, req), `folder` (allowlist, opt), `altText` (string, opt) | `201` `{ item: MediaAsset }` | `requireAdminApi()` | `401`, `422` unsafe/invalid URL, `429` rate limit, `502` fetch fail, `503` missing config |
| `/api/admin/media/[id]` | `PATCH` | JSON: `altText` (string or null, opt), `folder` (allowlist, opt) | `200` `{ item: MediaAsset }` | `requireAdminApi()` | `401`, `404` not found, `422` invalid input |
| `/api/admin/media/[id]` | `DELETE` | Path param: `id` (string) | `200` `{ deletedId }` | `requireAdminApi()` | `401`, `404` not found, `409` in use (`{ usedIn }`), `503` missing config |

**Value sourcing**:

| Action | Value produced / displayed | Source |
|---|---|---|
| List media (`GET`) | `items`, `total`, `page`, `pageSize`, `totalPages` | Queried from `MediaAsset` in PostgreSQL (`createdAt desc, id desc`) using validated `page`, `pageSize`, trimmed `q`, and `folder` query params; `totalPages = Math.ceil(total / pageSize)` |
| Upload or import (`POST`) | `publicId`, `filename`, `mimeType`, `bytes`, `width`, `height`, `url`, `secureUrl`, `uploadedById` | `publicId` built from `weezard/<folder>/<slug>-<shortId>` (ASCII stem max 48 chars, fallback `asset`, plus 8 random chars); `filename` from sanitized `file.name` or URL path (fallback `upload.<ext>` or `imported-image.<ext>`); `mimeType` from server magic byte or SVG detection; `bytes`, `width` (`null` allowed for SVG), `height` (`null` allowed for SVG), `url`, `secureUrl` from Cloudinary `resource_type: "image"` upload response; `uploadedById` from `session.user.id` |
| Update metadata (`PATCH`) | `altText`, `folder`, `updatedAt` | Validated JSON body (`altText`, `folder` allowlist) persisted to PostgreSQL only (`publicId`, `url`, `secureUrl` remain immutable) |
| Delete asset (`DELETE`) | `usedIn` conflict breakdown (`{ services, blogPosts, portfolioItems, portfolioGallery }`) | Counted on the server across `Service`, `BlogPost`, `PortfolioItem`, and `PortfolioMedia` before deleting the `MediaAsset` row in PostgreSQL and then destroying the Cloudinary asset |
| Public render (`SafeMediaImage`) | Optimized image element or local fallback | `CldImage` for `res.cloudinary.com` raster URLs when `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is set (`fill` or fallback dimensions when `width`/`height` are `null`); `next/image` or `<img>` for `/seed-assets/...`, `SVG`, or missing public cloud name |

**Key invariants**:
- Allowed MIME types and magic bytes are `image/jpeg`, `image/png`, `image/webp`, `image/avif`, and `image/svg+xml`, with a strict `10 MB` (`10 * 1024 * 1024` bytes) maximum; server detected `mimeType` always overrides client `file.type`.
- Every `SVG` upload (local file or imported URL) is sanitized on the server before upload to remove `<script>`, `<foreignObject>`, `<iframe>`, `<embed>`, `<object>`, `on*` event attributes, and `javascript:` URIs.
- `folder` must belong to the fixed allowlist (`general`, `blog`, `portfolio`, `services`, `pages`, `seed`), defaulting to `general`; `PATCH` updates `folder` in PostgreSQL only and never renames `publicId`.
- Every upload generates a unique `publicId` (`weezard/<folder>/<slug>-<shortId>`) so duplicate filenames never overwrite existing Cloudinary assets.
- `DELETE` deletes the PostgreSQL row first (only when all 4 reference counts equal `0`, catching `P2003` as `409 Conflict`), and only then calls `cloudinary.uploader.destroy(publicId)` (skipping `/seed-assets/...` records).
- URL import accepts `https://` only, resolves hostnames on the initial request and every redirect hop, blocks loopback (`127.0.0.0/8`, `::1`), link local (`169.254.0.0/16`), and private (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `fc00::/7`) ranges, and caps streamed download size at `10 MB`.

**Security model**:
- All `/admin/media` server pages enforce `requireAdminSession()` (`AdminRole.ADMIN`).
- All `/api/admin/media*` Route Handlers enforce `requireAdminApi()` (`AdminRole.ADMIN`), returning `401` when unauthenticated and `403` when unauthorized.
- Upload and URL import routes run `requireAdminApi()` first, then enforce a rate limit of 20 requests per 60 seconds keyed by `${session.user.id}:${ip}` (reading `x-forwarded-for` / `x-real-ip`), returning `429` with a `Retry-After` header.
- `CLOUDINARY_API_SECRET` is never exposed to client bundles; only `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is public.

**Configuration required**:
- `CLOUDINARY_CLOUD_NAME`: Cloudinary account cloud name used by the server SDK.
- `CLOUDINARY_API_KEY`: Cloudinary API key used by the server SDK.
- `CLOUDINARY_API_SECRET`: Cloudinary API secret used for server uploads and asset deletion.
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`: Public cloud name required by `next-cloudinary` (`CldImage`) on the client.

**Critical test scenarios**:
- Happy path: Admin uploads a valid PNG via `POST /api/admin/media/upload`, sees it in `GET /api/admin/media`, edits `altText` via `PATCH`, and copies its URL, verifies **AC-1, AC-3, AC-4**.
- Happy path (URL import): Admin imports an external `https://` image via `POST /api/admin/media/import-url` and receives `201` with a persisted `MediaAsset`, verifies **AC-2**.
- Failure case (invalid file & SSRF): Uploading a renamed `.exe` with non image magic bytes returns `422`; importing `http://127.0.0.1/test.png` returns `422`, verifies **AC-1, AC-2**.
- Failure case (delete in use): Calling `DELETE /api/admin/media/[id]` on an asset linked to a `BlogPost` or `PortfolioMedia` returns `409` with `usedIn` counts and leaves both Cloudinary and PostgreSQL untouched, verifies **AC-6**.
- Failure case (rollback & missing env): Database insert failure after upload triggers `cloudinary.uploader.destroy(publicId)`; missing Cloudinary env vars return `503` on upload while `GET /api/admin/media` still returns `200`, verifies **AC-7**.
- Auth/permission: Unauthenticated `POST /api/admin/media/upload` returns `401`; exceeding 20 uploads in 60 seconds returns `429`, verifies **AC-5**.

## Build plan

1. Add `updatedAt` and `folder` / `createdAt` indexes to `MediaAsset` in `prisma/schema.prisma`, run the Prisma migration, install `next-cloudinary@^6`, and create shared Zod schemas for media queries, upload metadata, URL import, and updates (`src/lib/validation/media.ts`), satisfies **AC-1, AC-2, AC-3, AC-5**.
2. Build server media utilities (`src/lib/media/`) covering lazy Cloudinary configuration (`503` guard), magic byte verification, SVG sanitization, SSRF URL validation, unique `publicId` generation, best effort Cloudinary rollback, rate limiting, and 4 table reference counting, satisfies **AC-1, AC-2, AC-6, AC-7**.
3. Implement Admin Media Route Handlers (`GET /api/admin/media`, `POST /api/admin/media/upload`, `POST /api/admin/media/import-url`, `PATCH /api/admin/media/[id]`, `DELETE /api/admin/media/[id]`) guarded by `requireAdminApi()`, satisfies **AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7**.
4. Replace the `/admin/media` placeholder with modular dashboard components (upload dropzone and URL import panel, folder tabs, search input, paginated asset grid, detail/alt text drawer, copy URL button, and `409` in use delete feedback), satisfies **AC-1, AC-2, AC-3, AC-4, AC-6, AC-7**.
5. Build the reusable `MediaPicker` modal (`src/app/admin/(dashboard)/components/MediaPicker.tsx`) for Slice 2 and Slice 3 forms and the `SafeMediaImage` public rendering component wrapping `CldImage` and local `/seed-assets/...` fallback, satisfies **AC-4, AC-8**.

## Consequences

**Positive**:
- All upcoming Slice 2 and Slice 3 CMS modules gain one consistent upload, browse, and `MediaPicker` workflow.
- Server side byte inspection and SVG sanitization prevent spoofed file types and script injection before files reach Cloudinary.
- Checking all four referencing tables before deletion protects live pages from broken image links.

**Negative / tradeoffs**:
- Server proxied uploads use Next.js server memory and are capped at `4.5 MB` if deployed on Vercel serverless functions instead of Docker or a VPS.
- Rate limiting in memory resets on server restart (acceptable for a single internal admin team; can move to PostgreSQL or Redis later if needed).

**Neutral**:
- Existing seeded `MediaAsset` rows with `/seed-assets/...` paths remain valid alongside newly uploaded Cloudinary assets via `SafeMediaImage`.

## Follow-up

- [ ] `cloudinary-next` and `cloudinary-transformations` conventions are not yet captured in a nested `src/lib/media/AGENTS.md` (with a one line pointer from root `AGENTS.md`). Add them before implementation begins so `/develop` follows the project's Cloudinary patterns.
- [ ] Pull the 1 pending commit on `origin/main` before starting implementation so local workspace state matches remote.
