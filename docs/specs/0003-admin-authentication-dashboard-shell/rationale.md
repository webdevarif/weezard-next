# 0003. Admin Authentication and Dashboard Shell: Rationale

## Context

Weezard already has a public marketing site under `src/app/[locale]/(frontend)/` with English (`en`) and Portuguese (`pt`) routes managed by `src/middleware.ts`, plus 16 PostgreSQL tables created in Spec 0001 and seeded in Spec 0002. Spec 0002 also bootstrapped an initial `AdminUser` and credential `Account` in the database, but there is no Better Auth server configuration, no login page, no route protection, and no admin UI yet.

Without this foundation, no content module in Slices 1 through 4 (media, pages, services, blogs, pricing, portfolio, reviews, or leads) can be safely exposed. The team needs a single internal admin login with public self registration disabled, reliable server side session checks on every page and write operation, and a shared navigation shell that upcoming slices can plug into without rework.

## Options considered

### Option 1: Standalone `/admin` route group with Better Auth and cookie cache

Place admin routes under `src/app/admin/` outside `[locale]`, configure Better Auth against the existing `AdminUser`, `Session`, `Account`, and `Verification` models with a 5 minute signed cookie cache, use Resend for password resets, and render the full sidebar shell with placeholder pages for Slice 1 to 4 modules.

**Pros**:
- Keeps admin URLs simple (`/admin`, `/admin/login`) without unnecessary `en` or `pt` locale prefixes.
- Avoids a database round trip on every sidebar click while keeping full server side session verification.
- Lets us verify the complete navigation shell and route protection across every `/admin/*` path immediately.

**Cons**:
- `src/middleware.ts` must explicitly branch between `/admin` routes and `next-intl` public routes.
- Placeholder pages for unbuilt modules exist in the codebase until Slices 1 to 4 replace them.

### Option 2: Locale prefixed `/[locale]/admin` with strict per request DB sessions

Keep admin routes inside `src/app/[locale]/admin/`, query PostgreSQL on every request without cookie caching, and show only Dashboard and Account links in the sidebar until each slice ships.

**Pros**:
- Requires fewer changes to `src/middleware.ts` because `next-intl` handles all page routes uniformly.
- Instant session revocation on every single page load without waiting for a 5 minute cache window.

**Cons**:
- Forces English only internal tools through `/en/admin` and `/pt/admin` URLs and locale layouts.
- Adds extra database latency to every navigation and requires editing the sidebar navigation in every future slice.

## Rationale

The internal team operates the CMS in English and deferred bilingual admin fields to a later phase (`docs/scope/scope.md`), so routing `/admin` outside `[locale]` keeps URLs clean and avoids loading public marketing layouts or `next-intl` dictionaries. Reusing the four existing Better Auth tables from `prisma/schema.prisma` avoids an extra database migration while meeting every security requirement through `disableSignUp: true`, HTTP only cookies, `AdminRole.ADMIN` checks, and Better Auth's built in rate limiter. Adding a 5 minute signed cookie cache keeps dashboard navigation snappy against remote Neon PostgreSQL while still clearing the cookie immediately on sign out.

Two small internal choices are settled here rather than left open. First, `src/middleware.ts` will do only an optimistic cookie presence check for `/admin/*` and delegate real database session verification to `requireAdminSession()` in `src/app/admin/(dashboard)/layout.tsx` (runner up: querying the database directly in Edge middleware, which adds bundle weight and fails if Edge runtime cannot reach `pg`). Second, when `RESEND_API_KEY` is absent in local development, `sendResetPassword` will log the reset URL to the server console in non production environments and return a clear configuration error in production (runner up: crashing app startup when Resend is unconfigured, which blocks local UI work).
