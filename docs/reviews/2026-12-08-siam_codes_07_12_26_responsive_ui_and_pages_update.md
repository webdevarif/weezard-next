# Review, siam_codes_07_12_26_responsive_ui_and_pages_update, 2026-12-08

**Reviewed by**: Gemini (fresh re-review session; author in prior session)
**Scope**: 47 files, branch vs main (re-review of Feature #2: admin authentication & dashboard shell + test suite, merge-base `cb301c60c2f367167b775200bd71de12d50c7c2d`)
**Verdict**: Blocked

## Summary

All prior Blocker/Major findings and almost all Minor findings from the initial review were cleanly addressed: the middleware `/admin/login` stale-cookie redirect loop is gone, `border-solid` and Tailwind 3.4 utilities (`shadow-sm`, `backdrop-blur-sm`) are applied across `/admin`, `revokeSessionsOnPasswordReset: true` and `escapeHtml` are active, `ForgotPasswordForm` and `SignOutButton` handle errors properly, and an 8-file / 23-test Vitest suite plus Playwright scaffold were added. However, merging remains **blocked** by a Next.js App Router partial-rendering authentication bypass on `/admin`: because `src/middleware.ts` only checks cookie presence and `src/app/admin/(dashboard)/page.tsx` runs live Prisma count queries without verifying the session itself, crafted RSC requests carrying `Next-Router-State-Tree` and any dummy `better-auth.session_token` cookie skip `(dashboard)/layout.tsx` and read live counts. Two **Major** test-coverage gaps (under `TESTS = configured`) also remain around `src/lib/auth/auth.ts` and security/error branches in the auth guards and forms.

## Blockers

### 🔴 RSC partial-rendering layout bypass leaks live overview counts without verifying session, `src/app/admin/(dashboard)/page.tsx:35`
**Problem**: `src/middleware.ts:28-43` performs only an optimistic `getSessionCookie(request)` presence check (never verifying cookie signature or database session state), delegating real auth enforcement to `requireAdminSession()` inside `src/app/admin/(dashboard)/layout.tsx:15`. Meanwhile, `AdminOverviewPage` (`src/app/admin/(dashboard)/page.tsx:35-50`) executes all six `prisma.*.count(...)` queries (`Page`, `Service`, `BlogPost`, `PortfolioItem`, `Pending Testimonials`, `New Leads`) directly without calling `requireAdminSession()`. In Next.js 15 (`walkTreeWithFlightRouterState`), when a request sends `RSC: 1` and a `Next-Router-State-Tree` header matching the `(dashboard)` layout segment along with any arbitrary cookie `better-auth.session_token=x`, Next.js skips executing `(dashboard)/layout.tsx` and renders only `AdminOverviewPage`. The same layout-skip also happens during client-side soft navigation back to `/admin` if a session was revoked or expired while the tab stayed open, and on normal cold loads `page.tsx` and `layout.tsx` execute concurrently so unauthenticated/expired-cookie requests still run all 6 Prisma queries before `layout.tsx` redirects.
**Why it matters**: Any unauthenticated caller can pass a forged `better-auth.session_token` cookie plus `RSC: 1` and `Next-Router-State-Tree` to retrieve live CMS and lead counts from `/admin` in the Flight response, bypassing `AdminDashboardLayout`'s auth boundary.
**Suggested fix**: Call `await requireAdminSession("/admin")` directly inside `AdminOverviewPage` (`src/app/admin/(dashboard)/page.tsx`) before running the `Promise.allSettled` Prisma queries (and enforce the same Data Access Layer check in every future Slice 1–4 `page.tsx`). Wrap the per-request session lookup in `src/lib/auth/session.ts` with React's `cache()` so calling `requireAdminSession()` in both `layout.tsx` and `page.tsx` executes Better Auth verification only once per request, and update `src/app/admin/(dashboard)/page.test.tsx` accordingly.

## Major

### 🟠 `src/lib/auth/auth.ts` has zero automated test coverage for branching, error handling, and security config, `src/lib/auth/auth.ts:26`
**Problem**: `TESTS = configured` (`test-preferences.json`), yet `src/lib/auth/auth.ts` has no `auth.test.ts` file. Untested logic includes lazy env validation in `getAuth()`/`createAuthInstance()`, `BETTER_AUTH_TRUSTED_ORIGINS` comma-splitting/trimming, `escapeHtml()` sanitization, and `sendResetPassword()` branching (dev console logging vs production missing-Resend throw, and throwing when `resend.emails.send()` returns `{ error }`).
**Why it matters**: Changes to environment validation, reset email delivery/error handling, or security options (`disableSignUp`, `revokeSessionsOnPasswordReset`, `rateLimit.customRules`) can silently regress without automated signal.
**Suggested fix**: Add `src/lib/auth/auth.test.ts` mocking `prisma`, `better-auth`, and `resend` to verify lazy `getAuth()` failure on invalid env, `trustedOrigins` parsing, `sendResetPassword` dev vs production behavior, Resend error propagation, HTML escaping of `user.name`, and critical auth options.

### 🟠 Untested security and error-handling branches in auth guards, middleware, login redirect, and forms, `src/lib/auth/session.ts:63`
**Problem**: Several security-relevant and error-handling branches in the new code remain uncovered by Vitest:
- `src/lib/auth/session.test.ts` never tests `requireAdminApi()` with a non-`ADMIN` role (e.g., `USER`) or its happy-path return value, nor `requireAdminSession()` with a non-`ADMIN` role or explicit `nextPath` override.
- `src/app/admin/(auth)/login/page.tsx:29-31` (`if (session) redirect(safeNext)`) has no Vitest or Playwright test proving already-signed-in admins redirect out of `/admin/login`.
- `src/app/admin/(dashboard)/components/AdminShell.test.tsx` only tests `SignOutButton` success, leaving the `error` / `catch` failure branch (`SignOutButton.tsx:24-35`, showing `"Sign out failed"` and withholding redirect) untested; `AdminSidebar` active-link (`aria-current="page"`) and close-button/backdrop dismissal are also untested.
- `src/app/admin/(auth)/components/ForgotPasswordForm.test.tsx:40` names its test `"429 or server error"` but only exercises status `500`, leaving the `429` rate-limit message and `catch` branch untested; `ResetPasswordForm.test.tsx` does not test `< 8` char validation, API `{ error }`, or `catch`; `LoginForm.test.tsx` does not test its `catch` branch; `src/middleware.test.ts` does not test exact `/admin`, `x-pathname` injection, or `/admin-evil` pass-through.
**Why it matters**: The exact error-handling fixes introduced in `SignOutButton` and `ForgotPasswordForm` plus role/API guard boundaries lack regression protection.
**Suggested fix**: Expand the existing `*.test.ts` / `*.test.tsx` files (and add a unit test for `AdminLoginPage`) to cover every security, role, redirect, and error branch noted above.

## Minor

### 🟡 `getSafeAdminRedirect` allows auth routes, enabling a self-redirect loop on `?next=/admin/login`, `src/lib/auth/redirect.ts:18`
**Problem**: `getSafeAdminRedirect("/admin/login")` (and `/admin/forgot-password`, `/admin/reset-password`) passes the `pathname.startsWith("/admin/")` check and returns `"/admin/login"`. Visiting `/admin/login?next=/admin/login` while signed in (or signing in from that URL) causes `src/app/admin/(auth)/login/page.tsx:30` to call `redirect("/admin/login")` in a 307 loop.
**Why it matters**: While normal middleware redirects skip auth routes, any bookmarked or crafted `?next=/admin/login` link traps an authenticated admin in a redirect loop.
**Suggested fix**: Exclude normalized `/admin/login`, `/admin/forgot-password`, and `/admin/reset-password` paths inside `getSafeAdminRedirect()` (returning `"/admin"` instead) and add a case to `src/lib/auth/redirect.test.ts`.

### 🟡 Mobile drawer still lacks focus management and body scroll lock, `src/app/admin/(dashboard)/components/AdminSidebar.tsx:150`
**Problem**: `AdminTopBar.tsx:31-32` now sets `aria-expanded` / `aria-controls`, `AdminSidebar.tsx:54-63` closes on `Escape`, and `AdminSidebar.tsx:124-127` displays `user.name` / `user.email` on `< sm` viewports. However, the custom `role="dialog" aria-modal="true"` drawer in `AdminSidebar.tsx:150-167` still does not place initial focus inside the drawer on open, trap `Tab`/`Shift+Tab` focus, restore focus to the menu trigger on close, or lock background scrolling—even though `src/app/[locale]/components/ui/sheet.tsx` (Radix Dialog) already exists in the repo and `design.md:18` mandates full keyboard and screen-reader accessibility.
**Why it matters**: Keyboard users opening the mobile drawer continue tabbing into obscured dashboard controls behind the backdrop.
**Suggested fix**: Replace the manual drawer markup in `AdminSidebar.tsx` with the existing `Sheet` / `SheetContent` primitive (`src/app/[locale]/components/ui/sheet.tsx`) or add initial focus, focus trapping, trigger-focus restoration, and scroll lock.

### 🟡 Playwright config skips `.env.local` and E2E covers only the happy path, `playwright.config.ts:1`
**Problem**: `playwright.config.ts` does not load `.env.local` (unlike `prisma/seed.ts`), and `e2e/admin-auth.spec.ts:4` defaults `SEED_ADMIN_PASSWORD` to `"admin123"` whereas `.env.example:35` specifies `"change-this-password"`. Additionally, `e2e/admin-auth.spec.ts` only exercises the single happy-path flow, omitting Spec 0003 critical test scenarios such as invalid credentials, authenticated `/admin/login` redirect, and `/admin/reset-password?error=INVALID_TOKEN`.
**Why it matters**: Running `npx playwright test` against a database seeded from `.env.local` fails authentication unless `SEED_ADMIN_*` is also exported in the shell, and negative E2E auth paths go unverified.
**Suggested fix**: Load `.env.local` / `.env` in `playwright.config.ts` via `dotenv`, align the fallback password or require env configuration consistently, and add E2E assertions for invalid login, already-authenticated `/admin/login` redirect, and `?error=INVALID_TOKEN`.

## Nits

- ⚪ `src/app/admin/(auth)/components/AuthShell.tsx:33`, `<Link href="/">` crosses two distinct root layouts (`src/app/admin/layout.tsx` and `src/app/[locale]/layout.tsx`), causing a wasted RSC fetch before hard navigation; a plain `<a href="/">` (as used in `AdminSidebar.tsx:129`) is cleaner.
- ⚪ `src/app/admin/(auth)/components/ResetPasswordForm.tsx:136`, the submit-time invalid/expired token error alert still lacks a quick `"Request new reset link"` action (unlike the `?error=INVALID_TOKEN` view).
- ⚪ `src/app/admin/(dashboard)/components/AdminSidebar.tsx:66`, the `lg:h-screen` sidebar wrapper lacks `overflow-y-auto`, so on short landscape viewports or high browser zoom the bottom `"View live site"` shortcut can clip.
- ⚪ `src/app/admin/(dashboard)/page.test.tsx:46`, tests verify rendered count strings and `console.error`, but do not assert the Prisma `where` filters (`status: { not: "ARCHIVED" }`, `"PENDING"`, `"NEW"`) required by AC-7.
- ⚪ `vitest.config.ts:1` & `package.json:5`, running `npx vitest run` emits Vite's CJS-loading-ESM warning (`vitest.config.mts` removes the warning), and `package.json` has no `"test"` script for `vitest run`.

## Strengths

- **Clean resolution of prior CSS & middleware loop defects**: Removing the optimistic `/admin/login` redirect in `src/middleware.ts`, normalizing trailing slashes, and applying `border-solid` + Tailwind 3.4-valid utilities (`shadow-sm`, `backdrop-blur-sm`) across all `/admin` UI surfaces fixed the stale-cookie redirect loop and missing borders without regressing public `[locale]` pages.
- **Solid Better Auth & security hardening**: `src/lib/auth/auth.ts` configures `disableSignUp: true`, `revokeSessionsOnPasswordReset: true`, `rateLimit.customRules` (`5 / 60s`), `ipAddressHeaders`, lazy `getAuth()`, HTML escaping on `user.name`, and `requireAdminApi()` with `disableCookieCache: true`.
- **Well-structured, readable tests and UI**: `redirect.test.ts`, `LoginForm.test.tsx`, `ForgotPasswordForm.test.tsx`, `ResetPasswordForm.test.tsx`, `AdminShell.test.tsx`, and `page.test.tsx` test real user interactions with `@testing-library/user-event` and meaningful assertions rather than implementation details, and components are cleanly modularized with `@fileoverview` docs across all 8 placeholder routes.

## Test coverage

`TESTS = configured` (`test-preferences.json` specifies `vitest`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, and `playwright`). During this review, `npx vitest run` passed all 8 test files (23 tests), `npx tsc --noEmit` exited `0`, and `npm run lint` exited `0` with zero warnings/errors in Feature #2 files. Core client forms, `getSafeAdminRedirect`, `AdminShell`, `AdminOverviewPage`, `middleware.ts`, and `session.ts` happy/unauthenticated paths are covered; however, `src/lib/auth/auth.ts` and `src/app/admin/(auth)/login/page.tsx` lack unit tests, several security/error branches (`requireAdminApi` non-ADMIN/happy path, `SignOutButton` failure, `ForgotPasswordForm` 429, `ResetPasswordForm` `< 8` / error) are untested, and `e2e/admin-auth.spec.ts` has not been executed live against PostgreSQL in this review.
