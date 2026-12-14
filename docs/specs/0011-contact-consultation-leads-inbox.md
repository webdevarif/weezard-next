# 0011. Contact & Consultation Leads Inbox

**Date**: 2026-12-08
**Status**: Accepted

## Summary

Weezard will add a public lead submission endpoint (`POST /api/leads`) with anti-spam rate limiting and non-blocking Resend email notifications, wire all five public contact and consultation forms to save leads in PostgreSQL, and replace the `/admin/leads` placeholder with a full lead management inbox. Visitors submitting any contact form, consultation modal, service inquiry form, or blog sidebar quote form receive immediate confirmation while the team receives an escaped email alert when `RESEND_API_KEY` is configured. In the admin dashboard, team members can search, filter by status or source, see unread `NEW` counts, update lead status (`NEW`, `CONTACTED`, `QUALIFIED`, `ARCHIVED`), edit internal `notes`, and delete spam or obsolete submissions.

## Context

`Spec 0001` already created the `Lead` table in `prisma/schema.prisma` with `LeadSource` (`CONTACT_FORM`, `CONSULTATION_MODAL`, `BLOG_SIDEBAR`) and `LeadStatus` (`NEW`, `CONTACTED`, `QUALIFIED`, `ARCHIVED`), added `leadCreateSchema` in `src/lib/validation/cms.ts`, and added `resendEnvSchema` in `src/lib/validation/env.ts`. The admin overview page (`src/app/admin/(dashboard)/page.tsx`) also already counts `Lead` rows where `status = "NEW"`. However, `/admin/leads` is still a placeholder page, no `/api/leads` or `/api/admin/leads*` endpoints exist, and all public forms only update local React state without persisting submissions.

Several codebase facts and operational constraints shape this build:

1. **Exact Prisma `LeadSource` and `LeadStatus` contracts**: `prisma/schema.prisma` defines `LeadSource` as `CONTACT_FORM | CONSULTATION_MODAL | BLOG_SIDEBAR` and `LeadStatus` as `NEW | CONTACTED | QUALIFIED | ARCHIVED`. Both `src/lib/db/schema-contract.test.ts` and `src/lib/validation/cms.test.ts` explicitly lock these enum values. Keeping the existing schema avoids a database migration and keeps existing contract tests passing.
2. **Existing Resend environment setup**: Checking `.env.local` and `.env.example` confirms `RESEND_FROM_EMAIL` and `LEAD_NOTIFICATION_EMAIL` are already configured while `RESEND_API_KEY` is currently unset in local development, and `resend` (`^6.42.0`) is installed in `package.json`. Per the Slice 4 decision, Resend must be checked lazily at send time so missing credentials in development or test log a warning and leave `notifiedAt` as `null` without failing lead capture (`201`). Note also that the Resend Node SDK returns `{ data, error }` rather than throwing on API errors.
3. **Five public lead capture forms across the site**: Inspecting `src/app/[locale]/` reveals five lead-generation forms with local-only submit handlers: `ContactFormCard.tsx` (`/contact-us`), `ConsultationModal.tsx` (global modal), `SidebarContactForm.tsx` (`/blog/[slug]` sidebar), `LeadForm.tsx` (`/services/web-design` CTA), and `DigitalMarketingCtaForm` (`/services/digital-marketing` CTA). Meanwhile, `CommentForm.tsx` on blog articles is a blog comment form and stays out of scope. Three editable-message forms (`ContactFormCard.tsx`, `ConsultationModal.tsx`, and `SidebarContactForm.tsx`) currently do not enforce trimmed non-empty `message` validation client-side even though `Lead.message` is required (`min(1)`), `ConsultationModal.tsx` does not clear `formData` on success/reopen, `SidebarContactForm.tsx` uses an uncleaned `setTimeout` reset timer, and `DigitalMarketingCtaForm` has no message textarea (it captures name, email, website URL, and primary growth goal).
4. **Public endpoint abuse and privacy boundaries**: `src/middleware.ts` excludes `/api/*` from locale rewriting and session checks. Because `POST /api/leads` is an unauthenticated public endpoint, it must enforce per-IP rate limiting, support a hidden honeypot field, reject client-supplied internal fields (`status`, `notes`, `notifiedAt`), escape all user content in email HTML/headers, and return only a minimal confirmation (`{ id, received: true }`).

## Requirements

**User stories**:
- As a prospective client, I want submitting the contact page form, consultation modal, blog sidebar form, or service CTA forms to reliably save my inquiry and show clear loading, error, or confirmation feedback.
- As a Weezard team member, I want an email notification sent to `LEAD_NOTIFICATION_EMAIL` whenever a real lead arrives, without losing the lead in PostgreSQL if email delivery is unconfigured or temporarily fails.
- As an admin, I want to search, filter by `status` and `source`, see live `NEW` lead counts, quickly advance lead status, read full submission details, save internal `notes`, and delete unwanted leads at `/admin/leads`.

**Acceptance criteria**:
- **AC-1**: `POST /api/leads` (`src/app/api/leads/route.ts`) is publicly accessible without an admin session, enforces a bounded in-memory per-IP sliding window rate limit (`5` requests per `60` seconds via `src/lib/leads/rate-limit.ts`, returning `429` JSON with a `Retry-After` header when exceeded), parses JSON (`422` on malformed JSON), validates payloads against `publicLeadSubmissionSchema` (`.strict()`, rejecting unknown or privileged fields such as `status`, `notes`, `notifiedAt`, `id`, `createdAt`, `updatedAt` with `422`), trims all string fields *before* enforcing `leadCreateSchema` max-length bounds (`name` 120, `email` 160, `phone` 40, `company` 120, `serviceInterest` 120, `budgetRange` 80, `preferredContactTime` 80, `message` 4000) and normalizing optional empty strings (`"" -> null`), silently drops honeypot-filled submissions when `honeypot.trim().length > 0` with `201` `{ id: null, received: true }` without DB insert or email send, persists valid leads with hardcoded `status: "NEW"`, `notes: null`, and `notifiedAt: null`, revalidates `"/admin"` and `"/admin/leads"`, and returns `201` JSON `{ id: created.id, received: true }`.
- **AC-2**: Immediately after persisting a valid `Lead`, `POST /api/leads` awaits `sendLeadNotificationEmail(created)` (`src/lib/email/lead-notification.ts`) before returning `201`. `sendLeadNotificationEmail` executes inside a strictly non-throwing `try/catch` wrapping lazy `resendEnvSchema.safeParse(process.env)` / `isResendConfigured()`, `resend.emails.send(...)` (`idempotencyKey: "lead-notification/" + lead.id`, `replyTo: lead.email`, CR/LF-stripped subject, HTML-escaped body + plain-text body, and optional admin link using `NEXT_PUBLIC_SITE_URL` if valid `http(s)://`), and `prisma.lead.update({ where: { id: lead.id }, data: { notifiedAt: new Date() } })`. If Resend env keys are missing/invalid, it logs a warning (never logging secret values) and returns without sending (`notifiedAt: null`); if Resend returns `{ error }`, throws, or `prisma.lead.update` fails (e.g., `P2025`), it logs safely (scrubbing `RESEND_API_KEY`) and returns cleanly so serverless runtimes/tests never drop promises and `POST /api/leads` still returns `201`.
- **AC-3**: All five public lead capture forms (`ContactFormCard.tsx` with `source: "CONTACT_FORM"`, `ConsultationModal.tsx` with `source: "CONSULTATION_MODAL"`, `SidebarContactForm.tsx` with `source: "BLOG_SIDEBAR"`, `LeadForm.tsx` on Web Design with `source: "CONTACT_FORM"` and `serviceInterest`, and `DigitalMarketingCtaForm` on Digital Marketing with `source: "CONTACT_FORM"`, `company` from website URL, `serviceInterest` from growth goal, and synthesized audit `message`) submit via `POST /api/leads` (`src/lib/leads/submit-lead.ts`), include an autofill-safe visually hidden honeypot input (`name="honeypot"`, `autoComplete="off"`, `tabIndex={-1}`, `aria-hidden="true"`), enforce trimmed non-empty validation on required fields (`name`, `email`, and `message` across all editable-message forms including `ContactFormCard.tsx`, `ConsultationModal.tsx`, `SidebarContactForm.tsx`, and `LeadForm.tsx`) plus matching `maxLength` attributes (e.g. `company`/`website` `maxLength={120}`), display loading states and surface any API/422/429 error via `role="alert"`, reset `ConsultationModal.tsx` `formData` and error state cleanly on `201` success and modal reopen, clean up any `SidebarContactForm.tsx` reset timer on unmount (or use an explicit reset action), preserve existing Figma visual styling, and render confirmation states only on `201` success.
- **AC-4**: `GET /api/admin/leads` (`src/app/api/admin/leads/route.ts`) returns paginated `LeadDto` records ordered by `createdAt desc, id desc` (`default` `pageSize: 20`, `max: 60`), supporting trimmed `q` search (case-insensitive `contains` across `name`, `email`, `company`, `serviceInterest`, `message`), `status` filter (`NEW | CONTACTED | QUALIFIED | ARCHIVED`), and `source` filter (`CONTACT_FORM | CONSULTATION_MODAL | BLOG_SIDEBAR`), plus per-status counts (`counts: { all, NEW, CONTACTED, QUALIFIED, ARCHIVED }`) computed across all leads. Requesting `page > totalPages` returns `200` with `items: []`, and invalid query parameters return `422`.
- **AC-5**: `GET /api/admin/leads/[id]`, `PATCH /api/admin/leads/[id]`, and `DELETE /api/admin/leads/[id]` (`src/app/api/admin/leads/[id]/route.ts`) enforce `404` when `id` is missing (including `P2025 -> 404` on `update`/`delete`). `PATCH` validates with `.strict()` `leadUpdateSchema` (requiring at least one of `status` or `notes`, normalizing `notes` `"" -> null` up to `4000` chars, and rejecting immutable/unknown fields with `422`). Both `PATCH` and `DELETE` call `revalidateLeadPaths(id)` (`"/admin"`, `"/admin/leads"`, `"/admin/leads/${id}"`).
- **AC-6**: All `/api/admin/leads*` endpoints enforce `requireAdminApi()` (`401` JSON for unauthenticated or non-admin callers), and `/admin/leads` and `/admin/leads/[id]` pages enforce `requireAdminSession()` (redirecting unauthenticated visitors to `/admin/login`). `POST /api/leads` never exposes existing leads or internal fields (`status`, `notes`, `notifiedAt`) in its response.
- **AC-7**: Authenticated admins opening `/admin/leads` (`src/app/admin/(dashboard)/leads/page.tsx`) see live per-status summary tabs/counts highlighting unread `NEW` leads, debounced search (`q`), `status` and `source` filters, a Clear Filters action, a paginated table (`LeadsTable.tsx`) showing unread indicator (`NEW`), contact info (`name`, `email`, `company`), source badge, interest/budget/preferred time summary, message preview, email notification status (`Notified` vs `Not sent`), quick status change controls, link to `/admin/leads/[id]`, and inline delete confirmation. `LeadsInboxClient.tsx` clamps/steps back `page` (`page - 1` when deleting/filtering removes the last item on `page > 1`, or clamping to `totalPages` when `items.length === 0 && page > totalPages && totalPages > 0`) so admins are never stranded on an empty page `2+`.
- **AC-8**: Authenticated admins opening `/admin/leads/[id]` (`src/app/admin/(dashboard)/leads/[id]/page.tsx`) see the full lead record (`name`, `email` `mailto:`, `phone` `tel:`, `company`, `source`, `serviceInterest`, `budgetRange`, `preferredContactTime`, full `message`, `createdAt`, `updatedAt`, and `notifiedAt` status), can update `status` and internal `notes` (`max 4000` chars) via `PATCH /api/admin/leads/[id]` with dirty/saving feedback, or delete the lead via `DELETE /api/admin/leads/[id]` with confirmation and redirect back to `/admin/leads`. Missing IDs call `notFound()`.

## Options considered

### Option 1: Non-Blocking Resend Notification on `POST /api/leads` with Existing `LeadSource` Enum and Dedicated Admin Inbox

Build `POST /api/leads` using the existing `Lead`, `LeadSource` (`CONTACT_FORM`, `CONSULTATION_MODAL`, `BLOG_SIDEBAR`), and `LeadStatus` (`NEW`, `CONTACTED`, `QUALIFIED`, `ARCHIVED`) models, enforce per-IP sliding window rate limiting and honeypot filtering, run Resend email notification lazily (`resendEnvSchema`) and non-blockingly after DB insert (`notifiedAt` updated only on send success), wire all five public forms through one shared submit helper, and build modular `/api/admin/leads*` and `/admin/leads` list + `[id]` detail routes.

**Pros**:
- Zero Prisma schema migration; preserves `schema-contract.test.ts` and `cms.test.ts` contracts without altering existing enum tests.
- Guarantees zero lost leads when `RESEND_API_KEY` is unset in dev/test or if Resend experiences transient errors, while tracking exact delivery state via `Lead.notifiedAt`.
- Maps every public lead-capture surface cleanly (`ContactFormCard`, `LeadForm`, and `DigitalMarketingCtaForm` with `serviceInterest` -> `CONTACT_FORM`; `ConsultationModal` -> `CONSULTATION_MODAL`; `SidebarContactForm` -> `BLOG_SIDEBAR`) while preserving Figma UI.

**Cons**:
- Service CTA forms (`LeadForm` and `DigitalMarketingCtaForm`) share `LeadSource.CONTACT_FORM` and are distinguished by `serviceInterest` rather than having a dedicated `SERVICE_CTA` enum value.
- `DigitalMarketingCtaForm` has no user message textarea in its Figma layout, so its client wrapper synthesizes a clear `message` string from the selected growth goal and website URL to satisfy `Lead.message` (`min(1)`).

### Option 2: Add a `SERVICE_CTA` Enum Migration and Make Email Delivery Synchronous/Blocking

Add `SERVICE_CTA` to `enum LeadSource` via a new Prisma migration and reject `POST /api/leads` with `503`/`502` whenever `RESEND_API_KEY` is unset or Resend fails.

**Pros**:
- Separates service-page CTA submissions at the enum level without inspecting `serviceInterest`.

**Cons**:
- Requires a database migration and breaking updates to `schema-contract.test.ts` and `cms.test.ts` for minimal benefit when `serviceInterest` already identifies the service.
- Blocking `POST /api/leads` on `RESEND_API_KEY` breaks local dev/test form submissions and drops real customer inquiries whenever an external email API has downtime.

## Decision

**Chosen option**: Option 1: Non-Blocking Resend Notification on `POST /api/leads` with Existing `LeadSource` Enum and Dedicated Admin Inbox.

Weezard will persist public inquiries through `POST /api/leads` using the existing `Lead` schema, send non-blocking HTML-escaped Resend alerts when `RESEND_API_KEY` is configured, wire all five public lead capture forms cleanly, and provide `/api/admin/leads*` plus `/admin/leads` and `/admin/leads/[id]` for lead triage and internal notes.

**Resolved Slice 4 decisions**:
1. **Email provider & lazy fallback**: Use the existing `resend` SDK (`^6.42.0`) and `resendEnvSchema` (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `LEAD_NOTIFICATION_EMAIL`) lazily via `isResendConfigured()` / `resendEnvSchema.safeParse(process.env)`. When `RESEND_API_KEY` is unset (dev/test) or sending fails, log cleanly without leaking secrets and return `201` with `notifiedAt: null`.
2. **Deferred scope preserved**: Portuguese (`pt`) admin fields and Role-Based Access Control (Admin + Editor) remain deferred and out of scope.

**Implementation skills**: `resend` (`resend/resend-skills`, `.agents/skills/resend/`) · `prisma-client-api` (`prisma/skills`, `.agents/skills/prisma-client-api/`) · `zod` (`zod`, `.agents/skills/zod/`) · `vercel-react-best-practices` (`vercel/skills`, `.agents/skills/vercel-react-best-practices/`) · `vitest` (`antfu/skills`, `.agents/skills/vitest/`) · `react-testing-library` (`itechmeat/llm-code`, `.agents/skills/react-testing-library/`)

## Rationale

Option 1 satisfies every requirement with zero Prisma schema churn or test-contract breakage (`schema-contract.test.ts` and `cms.test.ts` remain green). Persisting the `Lead` row first and treating Resend delivery as non-blocking ensures visitors never lose an inquiry due to missing local dev keys or upstream email outages, while `Lead.notifiedAt` provides immediate observability in `/admin/leads`. Using `publicLeadSubmissionSchema` with `.strict()` and hardcoded `status: "NEW"` prevents clients from forging lead status or notes, and partitioning validation/API, public forms, and admin inbox UI into disjoint files keeps milestone execution conflict-free.

## Feature design

**Data model sketch**:
Uses the existing `Lead` model and enums from `prisma/schema.prisma` (no schema migration required):
- `LeadSource`: `CONTACT_FORM | CONSULTATION_MODAL | BLOG_SIDEBAR`
- `LeadStatus`: `NEW | CONTACTED | QUALIFIED | ARCHIVED`
- `Lead`: `id` (`cuid`), `source` (`LeadSource`), `name` (`String`), `email` (`String`), `phone` (`String?`), `company` (`String?`), `serviceInterest` (`String?`), `budgetRange` (`String?`), `preferredContactTime` (`String?`), `message` (`String`), `status` (`LeadStatus`, default `NEW`), `notes` (`String?`), `notifiedAt` (`DateTime?`), `createdAt` (`DateTime`), `updatedAt` (`DateTime`). Index: `@@index([status, createdAt])`.

**State transitions**:
- Public submission creates `Lead` in `NEW`.
- Admin triage transitions freely among `NEW`, `CONTACTED`, `QUALIFIED`, and `ARCHIVED` via `PATCH /api/admin/leads/[id]` (and permanently deletes via `DELETE /api/admin/leads/[id]`).

**API surface**:
| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/api/leads` | POST | `source` (`LeadSource`), `name`, `email`, `phone?`, `company?`, `serviceInterest?`, `budgetRange?`, `preferredContactTime?`, `message`, `honeypot?` (strict; forbids `status`, `notes`, `notifiedAt`) | `{ id: string \| null, received: true }` (`201`) | Public (rate-limited per IP) | `422` Zod / malformed JSON, `429` rate limit (`Retry-After`) |
| `/api/admin/leads` | GET | `q?`, `status?`, `source?`, `page?`, `pageSize?` | `{ items: LeadDto[], total, page, pageSize, totalPages, counts: { all, NEW, CONTACTED, QUALIFIED, ARCHIVED } }` | `requireAdminApi()` | `401` unauthorized, `422` invalid query |
| `/api/admin/leads/[id]` | GET | `id` path param | `{ item: LeadDto }` | `requireAdminApi()` | `401` unauthorized, `404` not found |
| `/api/admin/leads/[id]` | PATCH | `status?`, `notes?` (`leadUpdateSchema`, `.strict()`, at least one field) | `{ item: LeadDto }` | `requireAdminApi()` | `401` unauthorized, `404` not found (`P2025`), `422` Zod / invalid JSON |
| `/api/admin/leads/[id]` | DELETE | `id` path param | `{ deleted: true, id }` | `requireAdminApi()` | `401` unauthorized, `404` not found (`P2025`) |

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| Public `POST /api/leads` creation | `status`, `notes`, `notifiedAt`, `id` | Server hardcodes `status: "NEW"`, `notes: null`, `notifiedAt: null`; `id` generated by Prisma `cuid()`; honeypot returns `{ id: null, received: true }` without DB write |
| Resend notification email | `from`, `to`, `replyTo`, `subject`, `html`, `text`, `idempotencyKey`, `notifiedAt` | `from`/`to` from `resendEnvSchema` (`RESEND_FROM_EMAIL`, `LEAD_NOTIFICATION_EMAIL`); `replyTo` from validated `lead.email`; `subject` CR/LF-stripped from `lead.source` + `lead.name`; `html` escaped via `escapeHtml()`; `idempotencyKey` = `lead-notification/${lead.id}`; `notifiedAt` set to `new Date()` only if Resend returns `{ error: null }` |
| `ContactFormCard` submission | `source`, `name`, `email`, `phone`, `company`, `preferredContactTime`, `message` | `source: "CONTACT_FORM"`; mapped from `fullName`, `email`, `phone`, `businessName`, `preferredTime`, `message` |
| `ConsultationModal` submission | `source`, `name`, `email`, `preferredContactTime`, `message` | `source: "CONSULTATION_MODAL"`; mapped from `fullName`, `email`, readable `contactTime` label, `message` |
| `SidebarContactForm` submission | `source`, `name`, `email`, `message` | `source: "BLOG_SIDEBAR"`; mapped from `name`, `email`, `message` |
| `LeadForm` (Web Design) submission | `source`, `name`, `email`, `serviceInterest`, `message` | `source: "CONTACT_FORM"`; mapped from `fullName`, `email`, `service`, `message` |
| `DigitalMarketingCtaForm` submission | `source`, `name`, `email`, `company`, `serviceInterest`, `message` | `source: "CONTACT_FORM"`; mapped from `name`, `email`, `website`, `goal`, and synthesized `Digital Marketing Audit Request — Primary Growth Goal: <goal> ...` |
| Admin `/admin/leads` inbox & counts | Paginated `items`, `counts.{all, NEW, CONTACTED, QUALIFIED, ARCHIVED}` | `prisma.lead.findMany` ordered `[{ createdAt: "desc" }, { id: "desc" }]`; `prisma.lead.groupBy({ by: ["status"], _count: { _all: true } })` across all rows |
| Admin `/admin` dashboard `New Leads` card | Unread `NEW` count | Existing `prisma.lead.count({ where: { status: "NEW" } })` in `src/app/admin/(dashboard)/page.tsx`, kept fresh via `revalidateLeadPaths()` |

**Key invariants**:
- `src/lib/validation/cms.ts` retains `leadSourceSchema`, `leadStatusSchema`, and `leadCreateSchema` unchanged so `src/lib/validation/cms.test.ts` remains green. `src/lib/validation/leads.ts` defines `publicLeadSubmissionSchema` (`.strict()` with optional `honeypot` checked via `honeypot.trim().length > 0`, trimming all string fields *before* enforcing `leadCreateSchema` bounds — `name` 120, `email` 160, `phone` 40, `company` 120, `serviceInterest` 120, `budgetRange` 80, `preferredContactTime` 80, `message` 4000 — and omitting `status`/`notes`/`notifiedAt`), `leadQuerySchema`, `leadUpdateSchema` (`.strict()`, requiring `status !== undefined || notes !== undefined`), `LeadDto`, and `toLeadDto()`.
- `src/lib/leads/rate-limit.ts` reuses `getClientIp(request)` from `@/lib/media/rate-limit`, enforces `5` requests per `60_000` ms per IP, prunes stale entries when `map.size > 1000` to keep memory bounded, throws `LeadRateLimitError` (`429`, `Retry-After`), and exports `resetLeadRateLimitForTesting()`.
- `src/lib/email/lead-notification.ts` wraps `isResendConfigured()` / `resendEnvSchema.safeParse(process.env)`, `resend.emails.send(...)` (checking `{ error }` and thrown exceptions), and `prisma.lead.update({ where: { id: lead.id }, data: { notifiedAt: new Date() } })` (catching `P2025`/DB errors) in a strictly non-throwing `try/catch`, and `POST /api/leads` always `await`s `sendLeadNotificationEmail(created)` before returning `201`. Missing/invalid env logs a warning without secret values and skips sending; Resend `{ error }` or thrown exceptions are logged (scrubbing `RESEND_API_KEY`); `notifiedAt` is updated only when Resend succeeds. All dynamic HTML values are escaped with `escapeHtml()`, and `subject` strips `[\r\n]+`.
- `src/lib/cms/lead-revalidate.ts` revalidates `"/admin"`, `"/admin/leads"`, and optional `"/admin/leads/${id}"` using `safeRevalidatePath` (ignoring `"static generation store missing"` in unit tests).
- Public forms render autofill-safe hidden honeypots (`name="honeypot"`, `autoComplete="off"`, `tabIndex={-1}`, `aria-hidden="true"`), enforce matching `maxLength` attributes and trimmed required-field checks, surface any `422`/`429`/network error via `role="alert"`, disable duplicate clicks while `isSubmitting` is true, and never show the confirmation view unless `POST /api/leads` resolves `201` `{ received: true }`.

**Security model**:
- `POST /api/leads` is public, rate-limited per IP, honeypot-filtered, `.strict()` validated, and forces `status: "NEW"`, `notes: null`, `notifiedAt: null`. Its response returns only `{ id, received: true }` (zero PII echo or lead enumeration).
- All `/api/admin/leads*` endpoints enforce `requireAdminApi()` (`401` JSON).
- All `/admin/leads*` pages run inside `(dashboard)/layout.tsx` (`force-dynamic`) and call `requireAdminSession()`.
- `RESEND_API_KEY` is read strictly server side and scrubbed from logs/errors; email HTML escapes all visitor inputs and strips header injection newlines from subjects.

**Configuration required**:
- `RESEND_API_KEY`: Resend API key (optional in dev/test; enables live lead alert emails when set).
- `RESEND_FROM_EMAIL`: Sender address (`email` or `"Display Name <email>"`, already documented in `.env.example`).
- `LEAD_NOTIFICATION_EMAIL`: Destination team inbox email (already documented in `.env.example`).
- `NEXT_PUBLIC_SITE_URL`: Optional site origin used to build the admin lead detail link inside notification emails.

**Critical test scenarios**:
- Happy path: Submitting a valid payload to `POST /api/leads` persists `status: "NEW"`, calls Resend with escaped HTML and idempotency key, updates `notifiedAt`, revalidates `/admin` and `/admin/leads`, and appears in `/admin/leads` and `/admin/leads/[id]` where an admin updates `status` to `CONTACTED` and saves internal `notes`, verifying **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-7**, **AC-8**.
- Failure case: Missing `RESEND_API_KEY` or Resend API `{ error }` logs safely and still returns `201` with `notifiedAt: null`; honeypot-filled submission returns `201` `{ id: null, received: true }` without DB/email side effects; exceeding 5 submissions/min per IP returns `429` with `Retry-After`; passing `status: "QUALIFIED"` on `POST /api/leads` or unknown fields on `PATCH` returns `422`; missing lead ID returns `404` (`P2025`), verifying **AC-1**, **AC-2**, **AC-5**.
- Auth and permission: Unauthenticated `/api/admin/leads*` requests return `401` JSON and unauthenticated `/admin/leads*` visits redirect to `/admin/login`, verifying **AC-6**.

## Build plan

**Disjoint file ownership across milestones** (strictly partitioned so M1, M2, and M3 do not edit the same files):

1. **Milestone 1 — Validation, Rate Limiting, Resend Notification & Public/Admin APIs** (`env.ts`, `validation/leads.ts`, `leads/rate-limit.ts`, `email/lead-notification.ts`, `cms/lead-revalidate.ts`, `api/leads/route.ts`, `api/admin/leads/route.ts`, `api/admin/leads/[id]/route.ts` + unit/route tests), satisfies **AC-1**, **AC-2**, **AC-4**, **AC-5**, **AC-6**:
   - Add `isResendConfigured()` in `src/lib/validation/env.ts` (and test in `src/lib/validation/env.test.ts`).
   - Create `src/lib/validation/leads.ts` (`publicLeadSubmissionSchema`, `leadQuerySchema`, `leadUpdateSchema`, `LeadDto`, `toLeadDto`, `formatLeadZodError`) + `src/lib/validation/leads.test.ts`.
   - Create `src/lib/leads/rate-limit.ts` (bounded per-IP sliding window `5/60s`, `LeadRateLimitError`, `resetLeadRateLimitForTesting`) + `src/lib/leads/rate-limit.test.ts`.
   - Create `src/lib/email/lead-notification.ts` (lazy `resendEnvSchema`, HTML escaping, CR/LF subject sanitization, idempotency key, non-blocking `notifiedAt` update) + `src/lib/email/lead-notification.test.ts`.
   - Create `src/lib/cms/lead-revalidate.ts` + `src/lib/cms/lead-revalidate.test.ts`.
   - Implement `POST /api/leads` (`src/app/api/leads/route.ts`), `GET /api/admin/leads` (`src/app/api/admin/leads/route.ts`), and `GET`/`PATCH`/`DELETE /api/admin/leads/[id]` (`src/app/api/admin/leads/[id]/route.ts`) with full route tests (`route.test.ts`).
2. **Milestone 2 — Public Lead Capture Forms Wiring** (`lib/leads/submit-lead.ts`, `ContactFormCard.tsx` + `contact-form/types.ts`, `ConsultationModal.tsx`, `SidebarContactForm.tsx`, `LeadForm.tsx`, `DigitalMarketingCtaForm` + `lead-forms.test.tsx`), satisfies **AC-3**:
   - Create `src/lib/leads/submit-lead.ts` client helper returning structured success or user-friendly error messages (handling `422`, `429`, and network errors).
   - Wire `ContactFormCard.tsx`, `ConsultationModal.tsx`, `SidebarContactForm.tsx`, `LeadForm.tsx`, and `DigitalMarketingCtaForm` to `POST /api/leads` with honeypot inputs, loading states, error alerts, and Figma-faithful confirmation views.
   - Add `src/app/[locale]/(frontend)/lead-forms.test.tsx` testing all five forms (happy path payload/source mapping, validation errors, `429`/`500` error handling, confirmation state).
3. **Milestone 3 — Modular `/admin/leads` & `/admin/leads/[id]` Inbox UI** (`admin/(dashboard)/leads/**` + `admin-leads-pages.test.tsx`), satisfies **AC-4**, **AC-5**, **AC-6**, **AC-7**, **AC-8**:
   - Replace `src/app/admin/(dashboard)/leads/page.tsx` placeholder with Server Component enforcing `requireAdminSession("/admin/leads")` and loading initial paginated leads + status counts.
   - Add `src/app/admin/(dashboard)/leads/[id]/page.tsx` Server Component enforcing `requireAdminSession`, calling `notFound()` if missing, and rendering `LeadDetailClient`.
   - Build modular components in `src/app/admin/(dashboard)/leads/components/` (`types.ts`, `lead-requests.ts`, `LeadsInboxClient.tsx`, `LeadsTable.tsx`, `LeadDetailClient.tsx`) supporting search, status tabs with `NEW` badge counts, source filter, quick status actions, internal notes editor, and delete confirmation.
   - Add `src/app/admin/(dashboard)/leads/admin-leads-pages.test.tsx` verifying SSR auth guard, `notFound()`, list filtering, quick status transitions, notes saving, and deletion.

## Verification commands

After implementing all milestones, run the repository verification suite:

```bash
npx vitest run
npm run lint
npm run check-deps
npm run build
```

## Consequences

**Positive**:
- Captures leads from every public inquiry form on the site into PostgreSQL with zero lost submissions even when Resend is unconfigured locally or temporarily unreachable.
- Gives the team a single searchable, status-tracked `/admin/leads` inbox with live unread `NEW` counts and internal triage notes, matching existing admin CMS modules.

**Negative / tradeoffs**:
- In-memory IP rate limiting (`src/lib/leads/rate-limit.ts`) resets on process restart and is per-instance; multi-replica horizontal scaling later would require a shared store such as Redis.
- Using the existing `LeadSource` enum (`CONTACT_FORM`, `CONSULTATION_MODAL`, `BLOG_SIDEBAR`) means service CTA forms (`web-design`, `digital-marketing`) group under `CONTACT_FORM` and are distinguished by `serviceInterest`.

**Neutral**:
- Blog article `CommentForm.tsx` remains a UI-only comment widget and is intentionally outside the `Lead` inbox.
- Portuguese (`pt`) admin fields and role-based access (`Admin + Editor`) remain deferred and out of scope.
