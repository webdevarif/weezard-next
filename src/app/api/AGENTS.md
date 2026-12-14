# API Route Handlers (`src/app/api/`)

This area holds the Better Auth handler, the public lead submission endpoint, and all protected admin REST endpoints.

## Structure & pointers

- Better Auth catch all handler: `src/app/api/auth/[...all]/route.ts`
- Public lead submission: `src/app/api/leads/route.ts`
- Admin CMS & media endpoints (`media`, `pages`, `page-templates`, `services`, `service-templates`, `blog`, `pricing`, `portfolio`, `testimonials`, `leads`): `src/app/api/admin/`
- Shared Zod request schemas: `src/lib/validation/`
- Governing specs: `docs/specs/0003-admin-authentication-dashboard-shell/index.md` through `docs/specs/0011-contact-consultation-leads-inbox.md`

## Conventions

- **Auth guard on admin routes**: Every handler under `src/app/api/admin/` must call `requireAdminApi()` from `src/lib/auth/session.ts` and return `401` on `AdminUnauthorizedError`.
- **Input validation & status codes**: Parse JSON bodies safely and validate payloads with Zod (`safeParse`), returning `422` on validation failures and `429` with rate limit headers when throttled.
- **Public lead flow**: `POST /api/leads` enforces IP rate limiting, persists the `Lead` row first, sends the Resend alert with an idempotency key, and revalidates admin lead views.

_Drafted by /sync from the introducing change, worth a quick human pass._
