# 0003. Admin Authentication and Dashboard Shell

**Date**: 2026-12-08
**Status**: Accepted

## Summary

Weezard will protect its `/admin` area using Better Auth (an authentication library already chosen in Spec 0001) backed by the existing PostgreSQL tables and Resend for password reset emails. Admin pages will live outside the public `[locale]` routes so dashboard URLs stay clean at `/admin` and `/admin/login`. Signed in team members will land on a shared dashboard shell with responsive navigation, sign out, live content counts, and placeholder pages for upcoming content modules.

## Requirements

**User stories**:
- As an internal Weezard team member, I want to sign in at `/admin/login` with my email and password so that only authorized staff can access the CMS dashboard.
- As an admin who forgot my password, I want to request a reset link by email so that I can regain access without asking a developer to edit the database.
- As a site owner, I want unauthenticated requests to `/admin` pages and admin APIs to be blocked automatically so that unpublished drafts, leads, and write actions stay private.
- As an admin, I want a shared sidebar and overview screen at `/admin` so that I can see live site stats and navigate across all CMS modules on desktop and mobile.

**Acceptance criteria**:
- **AC-1**: An admin can sign in at `/admin/login` with valid email and password credentials via Better Auth (`/api/auth/sign-in/email`), receiving an HTTP only session cookie valid for 7 days with sliding refresh (24 hour update interval) and a 5 minute signed cookie cache, and is redirected to `/admin` or a validated relative `?next=` path; already signed in admins visiting `/admin/login` redirect to `/admin`.
- **AC-2**: Public self registration is disabled (`disableSignUp: true`), and unauthenticated requests to any `/admin` page (except `/admin/login`, `/admin/forgot-password`, and `/admin/reset-password`) redirect to `/admin/login?next=...`, while unauthenticated requests to admin API routes or Server Actions return HTTP `401` JSON or throw an unauthorized error without redirecting.
- **AC-3**: Every protected `/admin` layout, Server Action, and API route validates the Better Auth session and verifies `AdminRole.ADMIN` on the server against PostgreSQL (via `requireAdminSession()` or `requireAdminApi()`), rather than relying solely on `src/middleware.ts` cookie presence.
- **AC-4**: An admin who forgets their password can request a reset link at `/admin/forgot-password` (passing `redirectTo: "/admin/reset-password"` and delivered via Resend `sendResetPassword` without revealing whether the email exists) and set a new password (minimum 8 characters) at `/admin/reset-password?token=...`, which consumes the one time `Verification` token, or displays a clear expired token error on `?error=INVALID_TOKEN` with a link back to `/admin/forgot-password`.
- **AC-5**: Sign in (`/sign-in/email`) and password reset (`/request-password-reset`) endpoints enforce Better Auth built in rate limiting via `rateLimit.customRules` (5 attempts per 60 seconds per IP, reading `x-forwarded-for` / `x-real-ip`) and origin checks (`BETTER_AUTH_TRUSTED_ORIGINS`), returning `429` when exceeded and generic error messages on invalid credentials.
- **AC-6**: Signed in admins see a responsive shared dashboard shell at `/admin` (outside `[locale]` routing, with `noindex, nofollow` metadata) containing a sidebar navigation (mobile drawer on small screens) with links to Dashboard (`/admin`) and all Slice 1 to 4 modules (`/admin/media`, `/admin/pages`, `/admin/services`, `/admin/blog`, `/admin/pricing`, `/admin/portfolio`, `/admin/testimonials`, `/admin/leads`), a top bar showing the signed in admin's name and email plus a working Sign Out button (clearing session, calling `router.refresh()`, and redirecting to `/admin/login`), and Coming Soon placeholders for unbuilt Slice 1 to 4 routes.
- **AC-7**: The `/admin` overview page displays live database counts for non archived Pages, Services, Blog Posts, and Portfolio Items (`status: { not: "ARCHIVED" }`), Pending Testimonials (`status: "PENDING"`), and New Leads (`status: "NEW"`) queried on the server via `Promise.allSettled`, showing `"—"` as a safe fallback if any individual query fails.

## Decision

**Chosen option**: Option 1: Standalone `/admin` route group with Better Auth and cookie cache.

Weezard will mount `/admin` outside `[locale]` at `src/app/admin/`, configure Better Auth (`better-auth@^1.7.30`) with the existing four Prisma models, 7 day sliding sessions, 5 minute signed cookie cache, in memory rate limiting, Resend password reset emails, and a shared dashboard shell with overview counts and module placeholders.

**Implementation skills**: `better-auth-best-practices` (`better-auth/skills`, `.agents/skills/better-auth-best-practices/`) · `better-auth-security-best-practices` (`better-auth/skills`, `.agents/skills/better-auth-security-best-practices/`) · `email-and-password-best-practices` (`better-auth/skills`, `.agents/skills/email-and-password-best-practices/`) · `resend` (`resend/resend-skills`, `.agents/skills/resend/`) · `zod` (`zod`, `.agents/skills/zod/`)

## Feature design

**Data model sketch**:
Uses the four existing Better Auth models in `prisma/schema.prisma` (no new migration required):
- `AdminUser`: `id` (`cuid`, PK), `name` (`String`), `email` (`String`, unique), `emailVerified` (`Boolean`, default `false`), `image` (`String?`), `role` (`AdminRole`, default `ADMIN`), `createdAt`, `updatedAt`.
- `Session`: `id` (`cuid`, PK), `token` (`String`, unique), `expiresAt` (`DateTime`), `ipAddress` (`String?`), `userAgent` (`String?`), `userId` (`String`, FK to `AdminUser.id` cascade delete), `createdAt`, `updatedAt`.
- `Account`: `id` (`cuid`, PK), `accountId` (`String`), `providerId` (`String`), `userId` (`String`, FK to `AdminUser.id` cascade delete), `password` (`String?`), token fields, `createdAt`, `updatedAt`. Unique on `(providerId, accountId)`.
- `Verification`: `id` (`cuid`, PK), `identifier` (`String`), `value` (`String`), `expiresAt` (`DateTime`), `createdAt`, `updatedAt`.

Better Auth's `prismaAdapter` maps `user.modelName` to `"adminUser"` and configures `user.additionalFields.role` (`type: "string"`, `required: false`, `input: false`) so `session.user.role` is populated and typed in both PostgreSQL queries and the 5 minute cookie cache.

**API surface**:

| Endpoint / Helper | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/api/auth/[...all]` | GET, POST | Better Auth standard payloads (email, password, token) | Session JSON, Set-Cookie headers, `{ status: "ok" }` on `/ok` | Public (auth endpoints) | `401` invalid credentials, `429` rate limit, `403` untrusted origin |
| `getAdminSession()` | Server helper | Request headers (`next/headers`) | `{ user, session } \| null` | Reads session | Returns `null` if missing or invalid |
| `requireAdminSession()` | Server helper | Optional `nextPath` string | `{ user, session }` (verified `ADMIN`) | Redirects to `/admin/login?next=...` | Redirects when unauthenticated or non `ADMIN` |
| `requireAdminApi()` | Server helper | Request headers | `{ user, session }` (verified `ADMIN`) | Throws / returns `401` JSON | `401 Unauthorized` (never redirects) |

**Value sourcing**:

| Action / Screen | Value produced / displayed | Source |
|---|---|---|
| Login redirect target | Safe destination path after sign in | Validated `?next=` query param (parsed via `new URL(next, "http://localhost")`, requiring same origin and `pathname === "/admin" \|\| pathname.startsWith("/admin/")`), fallback `"/admin"` |
| Protected route `next` param | Current path passed to `/admin/login?next=...` | `x-pathname` request header injected by `src/middleware.ts` and read by `requireAdminSession()` in `(dashboard)/layout.tsx` |
| Top bar admin identity | Admin display name and email | `session.user.name` and `session.user.email` from `requireAdminSession()` |
| Password reset email link | One time reset URL with token | Generated by Better Auth `requestPasswordReset` with `redirectTo: "/admin/reset-password"` using `BETTER_AUTH_URL` and `Verification.value` |
| Dashboard overview counts | Total non archived Pages, Services, Blog Posts, Portfolio Items, Pending Testimonials, New Leads | Server side `Promise.allSettled` Prisma `count()` queries (`status: { not: "ARCHIVED" }` for content, `PENDING` for Testimonials, `NEW` for Leads), fallback `"—"` on error |

**Key invariants**:
- Public sign up is always disabled (`emailAndPassword.disableSignUp: true`); accounts are provisioned only via `prisma/seed.ts` or CLI scripts.
- Every `?next=` redirect parameter is validated with `new URL(next, "http://localhost")` checking `origin === "http://localhost"` and `pathname === "/admin" || pathname.startsWith("/admin/")` to block open redirects such as `/admin-evil` or `/\evil.com`.
- `src/middleware.ts` uses `getSessionCookie(request)` from `better-auth/cookies` (handling both HTTP and `__Secure-` HTTPS cookie names) as an optimistic gate only and never as the sole authorization boundary; `src/app/admin/(dashboard)/layout.tsx` (with `export const dynamic = "force-dynamic"`), every Server Action, and every `/api/admin/*` route must call `requireAdminSession()` or `requireAdminApi()`.
- `requireAdminApi()` passes `disableCookieCache: true` to `auth.api.getSession()` so revoked or deleted admins cannot execute API mutations during the 5 minute cookie cache window.
- Env parsing in `src/lib/auth/auth.ts` remains lazy at request time so `next build` succeeds without live database or auth secrets.
- All `/admin/*` pages emit `robots: { index: false, follow: false }` metadata.

**Security model**:
- Single role `AdminRole.ADMIN` for all signed in dashboard users.
- Passwords hashed with Better Auth's built in scrypt helper (`better-auth/crypto`).
- Session cookies are HTTP only, SameSite Lax, and Secure in production, valid for 7 days (`expiresIn: 60 * 60 * 24 * 7`, `updateAge: 60 * 60 * 24`) with a 5 minute signed cookie cache (`cookieCache: { enabled: true, maxAge: 300 }`).
- In memory rate limiting enabled in Better Auth via `rateLimit.customRules` (`window: 60`, `max: 5` on `/sign-in/email` and `/request-password-reset`) with `advanced.ipAddress.ipAddressHeaders: ["x-forwarded-for", "x-real-ip"]`.
- `BETTER_AUTH_TRUSTED_ORIGINS` parsed via `src/lib/validation/env.ts` to protect against CSRF.

**Configuration required**:
- `BETTER_AUTH_SECRET`: 32+ character signing secret (already in `.env.example` and `src/lib/validation/env.ts`).
- `BETTER_AUTH_URL`: Canonical app URL for auth callbacks and reset links (already in `.env.example` and `src/lib/validation/env.ts`).
- `BETTER_AUTH_TRUSTED_ORIGINS`: Optional comma separated list of allowed origins (already in `src/lib/validation/env.ts`).
- `RESEND_API_KEY` and `RESEND_FROM_EMAIL`: Used by `sendResetPassword` with plain HTML/text email in production (already in `src/lib/validation/env.ts`; `resend` npm package to be installed). Both are required in production; in local development, if either is missing, `sendResetPassword` logs the reset URL to the server console.

**Critical test scenarios**:
- Happy path: Valid admin signs in at `/admin/login`, lands on `/admin` with sidebar, user info, and live counts, navigates to a placeholder module, and signs out back to `/admin/login`, verifying **AC-1**, **AC-6**, **AC-7**.
- Failure case: Submitting wrong credentials returns a generic error without leaking account existence; exceeding 5 attempts in 60 seconds returns `429`; requesting password reset works via Resend (or dev console fallback) and invalidates the token after one use, verifying **AC-4**, **AC-5**.
- Auth and permission: Visiting `/admin` or `/admin/pages` unauthenticated redirects to `/admin/login?next=...`; calling `/api/auth/sign-up/email` is rejected; calling an admin API or Server Action without a session returns `401` or throws unauthorized rather than redirecting, verifying **AC-2**, **AC-3**.

## Build plan

1. [x] Install `resend` and configure Better Auth server (`src/lib/auth/auth.ts` with `modelName: "adminUser"`, `user.additionalFields.role`, 7 day session, 5 minute cookie cache, `disableSignUp: true`, `rateLimit.customRules`, `ipAddressHeaders`, lazy env access, and Resend `sendResetPassword`), React client (`src/lib/auth/auth-client.ts`), server session helpers (`src/lib/auth/session.ts` with `disableCookieCache: true` in `requireAdminApi()`), and `/api/auth/[...all]/route.ts`, satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**.
2. [x] Update `src/middleware.ts` so `/admin/*` bypasses `next-intl` locale routing, injects `x-pathname`, and uses `getSessionCookie(request)` for an optimistic redirect to `/admin/login?next=...` for protected paths while keeping `/api/*` untouched, satisfies **AC-2**, **AC-6**.
3. [x] Build modular auth pages under `src/app/admin/(auth)/` (`login`, `forgot-password`, `reset-password`) with `noindex` metadata, already signed in redirect to `/admin`, `new URL(...)` `?next=` validation, `?token=` / `?error=INVALID_TOKEN` handling, and clean form error/loading states, satisfies **AC-1**, **AC-4**, **AC-5**.
4. [x] Build `src/app/admin/layout.tsx`, `src/app/admin/(dashboard)/layout.tsx` (`export const dynamic = "force-dynamic"`, enforcing `requireAdminSession()`), modular dashboard shell components (responsive sidebar with exact Slice 1 to 4 slugs, mobile drawer, top bar with admin name/email and sign out + `router.refresh()`), `/admin` overview page with `Promise.allSettled` live Prisma counts and `"—"` fallback, and Coming Soon placeholder pages for Slice 1 to 4 modules, satisfies **AC-3**, **AC-6**, **AC-7**.

## Consequences

**Positive**:
- Unlocks all Slice 1 through 4 admin modules with one shared authentication boundary and navigation shell.
- Reuses existing `prisma/schema.prisma` tables with zero database migration overhead.
- Keeps `/admin` routes isolated from public `[locale]` marketing layouts and search indexing.

**Negative / tradeoffs**:
- A 5 minute cookie cache means revoking a session in the database takes up to 5 minutes to propagate on passive navigation (signing out clears the cookie immediately).
- In memory rate limiting resets if the server process restarts and is per instance on multi instance hosts.

**Neutral**:
- Installing `resend` adds one production dependency (already planned in Spec 0001).
- Placeholder routes for unbuilt modules will be replaced incrementally as Slices 1 to 4 are developed.

## Follow-up

- [ ] `better-auth-best-practices`, `better-auth-security-best-practices`, and `email-and-password-best-practices` conventions are not yet referenced in a nested `src/lib/auth/AGENTS.md` (with a one line pointer in root `AGENTS.md`); capture them via `/sync` after building.
