# Review, siam_codes_07_12_26_responsive_ui_and_pages_update (media), 2026-12-08

**Reviewed by**: Review subagent (fresh context)
**Scope**: 39 files (Feature #3 media library and image upload), uncommitted working tree changes
**Verdict**: Blocked

## Summary

Feature #3 adds a well structured server proxied media pipeline (`src/lib/media/`, `/api/admin/media/*`), an interactive `/admin/media` library, a reusable `MediaPicker` dialog, and `SafeMediaImage` for public pages. All 38 media Vitest tests across 13 files, `npx tsc --noEmit`, and `npm run lint` pass with no warnings in the media files. However, the remote URL importer has an IPv6 SSRF bypass and a DNS rebinding gap, the regex SVG sanitizer has several bypasses, and multiple security and error branches lack test coverage.

## Blockers

### 🔴 IPv4 mapped IPv6 bypass and DNS rebinding window in SSRF guard, `src/lib/media/ssrf.ts:45-58` and `src/lib/media/ssrf.ts:94-172`
**Problem**: First, JavaScript's `new URL()` normalizes IPv4 mapped IPv6 URLs such as `https://[::ffff:127.0.0.1]/` and `https://[::ffff:169.254.169.254]/` into hex hextets (`[::ffff:7f00:1]` and `[::ffff:a9fe:a9fe]`). In `isPrivateIp`, `normalized.slice("::ffff:".length)` produces `"7f00:1"`, so `net.isIP("7f00:1")` returns `0` instead of `4` and `isPrivateIp` returns `false`. Expanded IPv6 forms returned by DNS (such as `0:0:0:0:0:0:0:1`) and IPv4 compatible addresses (`::7f00:1`) also slip past exact string checks. Second, `assertSafePublicHttpsUrl` resolves DNS via `lookup()` before `fetch()`, and then `fetch()` resolves DNS again without pinning the checked IP.
**Why it matters**: Any external `https://` URL or redirect target passed to `POST /api/admin/media/import-url` can bypass the SSRF blocklist using `[::ffff:127.0.0.1]` or `[::ffff:169.254.169.254]`, or via DNS rebinding between `lookup()` and `fetch()`, exposing loopback services and cloud metadata endpoints.
**Suggested fix**: Parse IPv6 addresses into eight 16 bit words (expanding `::` and dotted trailing IPv4) and block `::ffff:0:0/96` whenever the low 32 bits match `isPrivateIpv4`, along with expanded `::1`, `::`, `::0:0/96`, `100::/64`, and `fec0::/10`. Pin the validated IP address when making the outbound request (for example through a custom `undici` dispatcher or `node:https` with a custom `lookup` callback while keeping the original `servername` for TLS).

## Major

### 🟠 Incomplete regex SVG sanitization allows script bypasses, `src/lib/media/inspect.ts:126-169`
**Problem**: `sanitizeSvgBuffer` runs single pass regular expressions across raw SVG text. Nested tags such as `<scr<script></script>ipt>alert(1)</script>` collapse into `<script>alert(1)</script>` after one pass, the event handler regex `/\s+on[a-z0-9_-]+\s*=.../` requires leading whitespace so `"x"onload="alert(1)"` stays intact, and the URI filter misses XML character entities (`&#106;avascript:alert(1)`), `data:text/html`, and `<animate>` / `<set>` attributes (`to`, `values`) targeting `href`.
**Why it matters**: Although `SafeMediaImage` isolates SVGs inside `<img>`, opening a Cloudinary `.svg` URL directly in a browser tab (or rendering it inline later) would run injected JavaScript.
**Suggested fix**: Replace regex stripping with an XML or DOM allowlist sanitizer (such as `isomorphic-dompurify` configured for SVG, or a real XML parser that drops unknown elements, `on*` attributes, `<animate>`/`<set>` `href` mutations, and any URI outside `https:`, `http:`, `#`, or raster `data:image/*`).

### 🟠 Missing test coverage on security and error branches, `src/lib/media/ssrf.test.ts:15-90`, `src/lib/media/references.ts:12-41`, and `src/app/api/admin/media/[id]/route.test.ts:58-178`
**Problem**: Vitest is configured (`TESTS = configured`), yet critical branches remain untested. `ssrf.test.ts` skips IPv6 private ranges (`::1`, `::ffff:127.0.0.1`, `fc00::/7`, `fe80::/10`), embedded credentials, redirect limit (`> 5`), non 2xx HTTP responses, and streaming overflow in `readResponseBufferWithLimit` without a `content-length` header. `src/lib/media/references.ts` is mocked in route tests and has no direct tests. Route tests also omit `413` oversized files and `422` missing/malformed inputs in `upload/route.test.ts`, `429`/`503`/`502` in `import-url/route.test.ts`, `folder=seed` and `includeFolders=1` in `route.test.ts`, and `404`/`503`/`P2003` plus Cloudinary deletion in `[id]/route.test.ts`.
**Why it matters**: Untested IPv6 normalization hid the `[::ffff:127.0.0.1]` SSRF bypass, and regressions in error handling or 4 table reference counting could ship undetected.
**Suggested fix**: Expand `ssrf.test.ts` to cover IPv6 literals, chunked stream truncation without `content-length`, redirect caps, and failed responses; add unit tests for `countMediaAssetReferences`; and cover the missing status codes and query filters across the API route tests.

## Minor

### 🟡 Stale async fetches and empty page trap after deleting the last item on a page, `src/app/admin/(dashboard)/media/components/MediaLibraryClient.tsx:50-148, 206` and `src/app/admin/(dashboard)/components/MediaPicker.tsx:64-112`
**Problem**: Neither `fetchMediaPage` nor `loadAssets` aborts or discards stale requests, so fast folder clicks or search typing can render an older slower response on top of newer state. In `MediaLibraryClient`, `handleDeleted` refetches the current `page`: if you delete the only item on page `2` and `totalPages` drops to `1`, the grid displays `"No media assets found"` while `data.totalPages > 1` hides pagination controls, leaving the user stuck on an empty page. Also `handleUploaded` calls both `setPage(1)` and `fetchMediaPage(1, ...)`, firing two requests whenever `page` was above `1`.
**Why it matters**: Admins can see mismatched folder results under slow networks or get trapped on an empty second page after deleting an image.
**Suggested fix**: Pass an `AbortSignal` into each fetch (aborting prior in flight requests), clamp `page` back to `Math.max(1, json.totalPages)` when an empty page returns with `total > 0`, and avoid calling `fetchMediaPage` manually when updating `page` already triggers the effect.

### 🟡 `MediaPicker` retains stale `activeTab` and `folder` across reopens and omits config warning, `src/app/admin/(dashboard)/components/MediaPicker.tsx:41-46, 109-112, 242-249`
**Problem**: `activeTab` and `folder` initialize once from `useState`, so changing `defaultFolder` or closing and reopening the same `MediaPicker` instance leaves the previous `folder`, search query, and `"upload"` tab active. `MediaPicker` also does not accept `isCloudinaryConfigured`, so `MediaUploadPanel` inside the modal skips the configuration warning banner.
**Why it matters**: Slice 2 and Slice 3 forms that share one picker across multiple image fields (for example blog cover and SEO image) will open in the wrong folder or tab.
**Suggested fix**: Synchronize `folder` with `defaultFolder` and reset `activeTab`, `searchInput`, `debouncedQuery`, and `page` when `open` transitions to `true`, and expose an optional `isCloudinaryConfigured` prop.

### 🟡 Unhandled DB errors in `PATCH` and UI desync after `DELETE` Cloudinary failure, `src/app/api/admin/media/[id]/route.ts:66-85, 105-146`
**Problem**: `PATCH` has no `try/catch` around `findUnique` and `update`, so a concurrent delete (`P2025`) or database outage throws an unhandled error instead of JSON `404` or `500`. In `DELETE`, `isSeedAsset` checks only `/seed-assets/` URLs and overlooks local `/services/` assets seeded by `prisma/seeders/media.ts` (`publicId` starting with `"local/"`), causing `503` when Cloudinary env vars are absent. Additionally, if `destroyCloudinaryAsset` fails after `prisma.mediaAsset.delete` already succeeded, `DELETE` returns `502` and `MediaDetailDrawer` leaves the deleted record visible in the grid.
**Why it matters**: Partial deletion failures leave the admin UI out of sync with PostgreSQL, and seeded `/services/` assets cannot be deleted locally without Cloudinary keys.
**Suggested fix**: Wrap `PATCH` Prisma calls in `try/catch` (`P2025` to `404`, others to `500`), check `existing.publicId.startsWith("local/") || existing.secureUrl.startsWith("/")` for local assets in `DELETE`, and log post delete Cloudinary failures without failing the `200` response (or refresh the list on `502`).

### 🟡 Substring check for `res.cloudinary.com` host in `SafeMediaImage`, `src/components/media/SafeMediaImage.tsx:55-58`
**Problem**: `isCloudinaryUrl` uses `.includes("res.cloudinary.com")`, so any URL with `res.cloudinary.com` in its path or query string matches and passes `unoptimized={false}` to `next/image` or enters `CldImage`.
**Why it matters**: A non Cloudinary URL containing that substring can cause `next/image` runtime host errors or broken `CldImage` URLs.
**Suggested fix**: Parse URLs safely with `new URL(...)` and check `parsed.protocol === "https:" && parsed.hostname === "res.cloudinary.com"`.

### 🟡 Spec drift on custom folders and unvalidated folder tab filtering, `src/lib/validation/media.ts:36-70`
**Problem**: Spec 0004 (`AC-3` and Key invariants) specifies a fixed six folder allowlist (`general`, `blog`, `portfolio`, `services`, `pages`, `seed`), whereas `mediaFolderSchema` and `MediaFolderSelect` allow creating arbitrary folders matching `MEDIA_FOLDER_PATTERN`. In addition, `mergeMediaFolders` does not filter out database values that violate `MEDIA_FOLDER_PATTERN`, which would create a filter tab that returns `422` when clicked.
**Why it matters**: Either the spec needs an update to reflect custom folders, or the schema needs tightening to the fixed allowlist; invalid DB folder names should never surface broken tabs.
**Suggested fix**: Confirm whether custom folders are intended (updating Spec 0004 if kept) and enforce `MEDIA_FOLDER_PATTERN.test(normalized)` inside `mergeMediaFolders`.

### 🟡 Multipart body is fully buffered before enforcing the 10 MB upload cap, `src/app/api/admin/media/upload/route.ts:43-61`
**Problem**: `request.formData()` reads the entire multipart payload into server memory before `fileEntry.size > MAX_MEDIA_BYTES` runs.
**Why it matters**: Large accidental or malicious payloads from an authenticated session consume memory before rejection.
**Suggested fix**: Check `request.headers.get("content-length")` upfront and return `413` early if it exceeds `MAX_MEDIA_BYTES` plus modest multipart overhead.

## Nits

- ⚪ `src/app/admin/(dashboard)/components/MediaPicker.tsx:122`, `backdrop-blur-xs` is a Tailwind v4 utility and has no effect in Tailwind `3.4.17`; replace with `backdrop-blur-sm`.
- ⚪ `src/app/api/admin/media/route.ts:29-34`, empty query params (`?page=`, `?folder=`) pass `""` to Zod and return `422` instead of falling back to defaults like `q` does.
- ⚪ `src/lib/media/ssrf.ts:162-190`, redirect responses do not cancel `response.body`, and `FETCH_TIMEOUT_MS` restarts per hop instead of sharing one deadline across redirects.
- ⚪ `src/lib/media/rate-limit.ts:41-51`, `requestLog` never deletes keys whose timestamps have all expired.
- ⚪ `src/app/admin/(dashboard)/media/components/MediaUploadPanel.tsx:1` and `src/app/admin/(dashboard)/media/components/MediaDetailDrawer.tsx:1`, at 330 and 376 lines both slightly exceed the 300 line guidance in `.agents/rules/component-architecture.md`.
- ⚪ `AGENTS.md:1`, the one line pointer to `src/lib/media/AGENTS.md` from Spec 0004 Follow-up is still missing.

## Strengths

- Clean server modularization across `src/lib/media/*` (`errors.ts`, `inspect.ts`, `public-id.ts`, `ssrf.ts`, `rate-limit.ts`, `references.ts`, `ingest.ts`, `cloudinary.ts`) with typed `MediaError` responses for `401`, `404`, `409`, `413`, `422`, `429`, `502`, and `503`.
- `ingestImageBuffer` (`src/lib/media/ingest.ts`) fails fast with `503` when credentials are missing, ignores client MIME headers in favor of raw byte inspection, builds unique `weezard/<folder>/<slug>-<shortId>` public IDs (`overwrite: false`), and rolls back Cloudinary on database insert failure.
- `DELETE /api/admin/media/[id]` checks all four referencing models (`Service`, `BlogPost`, `PortfolioItem`, `PortfolioMedia`), catches `P2003` race conditions as `409` with `{ usedIn }`, and deletes PostgreSQL rows before Cloudinary cleanup.
- `SafeMediaImage` cleanly applies `next-cloudinary` `CldImage` (`format="auto"`, `quality="auto"`, `fill` or fallback dimensions) for Cloudinary rasters while preserving `/seed-assets/...` paths, SVGs, and setups missing `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`.

## Test coverage

38 Vitest tests across 13 media test files ran and passed (`38 passed`), and `npx tsc --noEmit` plus `npm run lint` passed with zero issues in Feature #3 files. Core happy paths, `401` auth checks, rate limiting, `409` delete conflicts, and Cloudinary rollback on DB failure are covered well. Gaps remain on IPv6 and streaming branches in `ssrf.test.ts`, direct tests for `src/lib/media/references.ts`, `isAvifBuffer` compatible brands and `<embed>`/`<object>`/`vbscript:` branches in `inspect.test.ts`, and `404`/`413`/`422`/`503`/`P2003` error paths and `folder=seed` filtering across the `/api/admin/media/*` and UI tests.
