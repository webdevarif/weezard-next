# Scope: Weezard Backend & Admin CMS

A backend and admin dashboard for Weezard that turns existing static marketing pages and services into reusable templates, and lets the team manage testimonials (manual and Google live fetch), blog posts, pricing, portfolio items, and client leads.

**Build approach:** Tracer Bullet (vertical slices; each feature built end to end through every layer, working).
**Workflow:** Beta (after `/develop`, `/check verify` then `/test`). The project default level of rigor. `/architect` is the recommended first stop for a feature with a real decision, but skippable when you already know the build. Any feature can carry its own tag (e.g. `· GA`) to do more or less.

_These are recommendations to keep your build orderly, not requirements. Skip anything that does not fit: if you already know how to build a feature, use `/develop` and skip `/architect`. You decide when a feature is `done`._

## At a glance

| # | Feature | Phase | Status |
|---|---------|-------|--------|
| A | Public marketing site & i18n | Existing | existing |
| B | Static service pages | Existing | existing |
| C | Portfolio, pricing, reviews & blog UI | Existing | existing |
| D | Contact & consultation modal UI | Existing | existing |
| 1 | Backend stack & core data model | Foundation | in-progress |
| 11 | Existing website data seeding | Foundation | in-progress |
| 2 | Admin authentication & dashboard shell | Slice 1 | done |
| 3 | Media library & image upload | Slice 1 | in-progress |
| 4 | Page templates & custom page builder | Slice 2 | planned |
| 5 | Service templates & dynamic service pages | Slice 2 | planned |
| 6 | Blog posts management | Slice 3 | planned |
| 7 | Pricing plans editor | Slice 3 | planned |
| 8 | Portfolio management | Slice 3 | planned |
| 9 | Testimonials & Google live reviews sync | Slice 4 | planned |
| 10 | Contact & consultation leads inbox | Slice 4 | planned |

## Existing (pre workflow context)

### A. Public marketing site & i18n · existing
Next.js App Router frontend with `en` and `pt` locale routing, home sections, about page, animations, and shared UI. code in `src/app/[locale]/(frontend)/`

### B. Static service pages · existing
Static service detail pages (`web-design`, `web-development`, `digital-marketing`, `website-development`) used as the visual source for service templates. code in `src/app/[locale]/(frontend)/services/`

### C. Portfolio, pricing, reviews & blog UI · existing
Frontend pages and components for portfolio, pricing, testimonials, and blog listings/details currently backed by static content. code in `src/app/[locale]/(frontend)/`

### D. Contact & consultation modal UI · existing
Public contact page and consultation booking modal ready to submit leads to a backend endpoint. code in `src/app/[locale]/(frontend)/contact-us/`

## Foundations

### 1. Backend stack & core data model · in-progress
Choose the database, ORM, validation layer, and core schema covering admin users, templates, dynamic pages, services, blogs, pricing, portfolio, testimonials, media, and leads.
**Done when:** the backend stack is decided in a spec, database migrations run cleanly, and typed queries connect inside Next.js.
- [x] Design it (spec): `/architect backend stack & core data model`
- [x] Build it: `/develop backend stack & core data model`
   - [x] Docker Compose Postgres, Prisma setup, and env template
   - [x] Core Prisma schema across all 12 entities and initial migration
   - [x] Shared Zod validation layer and typed Prisma client singleton
- [x] Verify it: `/check verify backend stack & core data model`
- [ ] Test it: `/test backend stack & core data model`
Spec 0001 · code in `prisma/`, `src/lib/db/`, `src/lib/validation/`

### 11. Existing website data seeding · in-progress
Extract and seed all existing static website content (pages, service details, pricing plans, portfolio items, testimonials, blog posts, and image references) into the database so switching to dynamic data keeps every layout, animation, and design detail intact.
**Done when:** running the seed populates every module with the exact current website content, and every public page renders identically with no missing text, broken images, or layout shifts.
- [x] Design it (spec): `/architect existing website data seeding`
- [x] Build it: `/develop existing website data seeding`
   - [x] Prisma 7 seed runner, production reset guard, and Better Auth admin bootstrapper
   - [x] PageTemplate, Page, ServiceTemplate, and Service seeders with Zod validation
   - [x] PricingPlan, PortfolioItem, PortfolioMedia, BlogPost, Testimonial, and MediaAsset seeders
   - [x] Zod validated public read helpers with static fallback and optional Cloudinary sync
- [x] Verify it: `/check verify existing website data seeding`
- [ ] Test it: `/test existing website data seeding`
Spec 0002 · code in `prisma/`, `src/lib/seed-data/`, `src/lib/cms/`, `src/lib/validation/templates/`, `public/seed-assets/`

## Slice 1: Admin access & media foundation

### 2. Admin authentication & dashboard shell · done · GA
Secure admin login for a single internal team, protected `/admin` routes, and the shared dashboard navigation layout.
**Done when:** only signed in team members can open `/admin` routes or call write APIs, and unauthenticated requests redirect or return 401.
- [x] Design it (spec): `/architect admin authentication & dashboard shell`
- [x] Build it: `/develop admin authentication & dashboard shell`
   - [x] Better Auth server, client, Resend reset flow, and session guards (AC-1, AC-2, AC-3, AC-4, AC-5)
   - [x] Middleware `/admin` locale exclusion and optimistic cookie gate (AC-2, AC-6)
   - [x] Modular auth pages (`/admin/login`, `/admin/forgot-password`, `/admin/reset-password`) (AC-1, AC-4, AC-5)
   - [x] Protected dashboard shell, live overview counts, and Slice 1 to 4 placeholders (AC-3, AC-6, AC-7)
- [x] Verify it: `/check verify admin authentication & dashboard shell`
- [x] Test it: `/test admin authentication & dashboard shell`
- [x] Review it (fresh model): `/check review admin authentication & dashboard shell`
- [x] Document it: `/document admin authentication & dashboard shell`
Spec [0003](../specs/0003-admin-authentication-dashboard-shell/index.md) · code in `src/lib/auth/`, `src/app/admin/`, `src/app/api/auth/`, `src/middleware.ts`

### 3. Media library & image upload · done
Upload, validate, store, and reuse images directly inside the admin dashboard for blogs, portfolios, services, and custom page sections.
**Done when:** an admin can upload an image, copy or pick it from the library, and render it safely on the public site.
- [x] Design it (spec): `/architect media library & image upload`
- [x] Build it: `/develop media library & image upload`
   - [x] `MediaAsset` schema update, `next-cloudinary` setup, and Zod schemas (AC-1, AC-2, AC-3, AC-5)
   - [x] Server media ingestion, magic byte and SVG sanitizer, SSRF guard, and delete reference checks (AC-1, AC-2, AC-6, AC-7)
   - [x] Admin Media Route Handlers (`/api/admin/media/*`) with auth and rate limiting (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7)
   - [x] `/admin/media` library UI, reusable `MediaPicker` modal, and `SafeMediaImage` helper (AC-1, AC-2, AC-3, AC-4, AC-6, AC-7, AC-8)
- [x] Verify it: `/check verify media library & image upload`
- [x] Test it: `/test media library & image upload`
Spec [0004](../specs/0004-media-library-image-upload.md) · code in `src/lib/media/`, `src/lib/validation/media.ts`, `src/app/api/admin/media/`, `src/app/admin/(dashboard)/media/`, `src/app/admin/(dashboard)/components/MediaPicker.tsx`, `src/components/media/SafeMediaImage.tsx`

## Slice 2: Template & page builder system

### 4. Page templates & custom page builder · needs a decision
Turn existing static marketing pages into reusable templates so admins can create new pages, pick a pre made template, edit its content blocks, and publish at a chosen URL slug.
**Done when:** an admin can pick an existing page template, fill in title, slug, SEO metadata, and section content, publish it, and visit the live page.
- [ ] Design it (spec): `/architect page templates & custom page builder`

### 5. Service templates & dynamic service pages · needs a decision
Convert the existing service pages (`web-design`, `web-development`, `digital-marketing`) into 3 selectable service templates so adding a new service automatically creates its details page from the chosen template.
**Done when:** an admin can add a new service, pick one of the 3 service templates, customize its sections, and view the published service details page.
- [ ] Design it (spec): `/architect service templates & dynamic service pages`

## Slice 3: Core content modules

### 6. Blog posts management · needs a decision
Full admin workflow to write, edit, upload cover images, set SEO fields, and publish blog posts that render dynamically on the public blog pages.
**Done when:** an admin can create, edit, publish, or unpublish a blog post, and published posts appear on `/blog` and `/blog/[slug]`.
- [ ] Design it (spec): `/architect blog posts management`

### 7. Pricing plans editor · needs a decision
Admin editor to update pricing tiers, prices, billing cycles, feature lists, highlighted badges, and button links without touching code.
**Done when:** edits saved in the admin pricing editor update the live `/pricing` page and home pricing section immediately.
- [ ] Design it (spec): `/architect pricing plans editor`

### 8. Portfolio management · needs a decision
Admin module to add, edit, reorder, and publish portfolio case studies with thumbnails, categories, client info, and project links.
**Done when:** an admin can add or update a portfolio item with uploaded images and see it live on `/portfolio` and the home showcase.
- [ ] Design it (spec): `/architect portfolio management`

## Slice 4: Social proof & lead capture

### 9. Testimonials & Google live reviews sync · needs a decision
Manage client testimonials manually in the admin dashboard and optionally fetch or sync live reviews from Google with moderation before showing them on the site.
**Done when:** an admin can add manual testimonials, trigger or schedule a live Google reviews fetch, toggle visibility, and display approved reviews on the public site.
- [ ] Design it (spec): `/architect testimonials & google live reviews sync`

### 10. Contact & consultation leads inbox · needs a decision
Backend endpoint and admin inbox to store submissions from the contact page and consultation modal, send email notifications, and track lead status.
**Done when:** submitting the contact form or consultation modal saves the lead to the database, notifies the team, and displays it in the admin leads inbox.
- [ ] Design it (spec): `/architect contact & consultation leads inbox`

## Deferred
Out of scope for the current build pass, kept so the plan stays honest.
- **Portuguese (`pt`) admin content fields**: bilingual fields for every CMS item · needs a decision
- **Role based access (Admin + Editor)**: separate permissions per team member · needs a decision · GA

## Legend

**The decision box.** Every feature carries exactly one, the sub task whose label ends with `(spec)`. Its wording varies (`Design it (spec)` normally, `Decide the stack (spec)` on Stack & architecture), so skills locate it by that `(spec)` suffix, never by an exact label. Every other box is an execution box and `/architect` never ticks one.

**Feature lifecycle**: the scope updates as a feature moves; each row is what it shows and who sets it:

| State | Set by | The feature shows |
|---|---|---|
| `planned` · needs a decision | `/scope` | one box: `Design it (spec): /architect <feature>` |
| `in-progress` (designed) | **`/architect` at spec capture** | `Design it` ticked; spec linked; `Build it: /develop <feature>` + **2 to 5 milestones**; the tier's closing boxes (`Verify it` Alpha+, `Test it` Beta+, `Review it` + `Document it` GA); any surfaced follow-up enrolled |
| `in-progress` (building) | `/develop` | milestone sub-boxes tick one by one; code pointer filled |
| `in-progress` (verified) | `/check verify` | `Build it` + milestones ticked; `Verify it` ticked |
| `done` | **you, when you decide it is** (any skill sets it when you say so); `/sync` reconciles | boxes you ran ticked, skipped ones marked skipped; the tier's last stage (`Prototype` → after `/develop`; `Alpha` → after `/check verify`; `Beta`/`GA` → after `/test`) is the suggested point to call it done; `/sync` captures conventions |

- **Next step** = the first unticked box (always a command or a tracked milestone).
- **needs a decision** = run `/architect` first; otherwise straight to `/develop` (or `/audit` for standards & tooling). The tag drops once the spec is captured.
- **Atomic build tasks live in the spec's `## Build plan`, not here**: the scope carries only the milestone rollup.
- **Status** `planned` → `in-progress` → `done`, plus `existing` (pre workflow) and `dropped` (de-scoped, kept for history).
- **Approach tag** beside a heading (e.g. `· Facade`) overrides the project default for that feature; no tag = inherits it.
- **Workflow tier tag** beside a heading (e.g. `· GA`, `· Prototype`) sets that one feature's rigor above or below the project default; no tag inherits the default. It decides the feature's check boxes and each skill's next suggestion.
- **Workflow** (header line) is the project default, what runs after `/develop`: **Prototype** = nothing (trust develop's own build time self check); **Alpha** = `/check verify`; **Beta** = `/check verify` then `/test`; **GA** = adds a fresh model `/check review` then `/document`. A feature built on an unratified decision (an `Assumed` spec) stays flagged, but that never blocks `done`.
- **Pointer line** (`spec <n> · code in <path>`): the spec link added by `/architect`, the code path by `/develop`.
