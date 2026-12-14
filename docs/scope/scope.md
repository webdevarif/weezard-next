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
| 1 | Backend stack & core data model | Foundation | done |
| 11 | Existing website data seeding | Foundation | done |
| 2 | Admin authentication & dashboard shell | Slice 1 | done |
| 3 | Media library & image upload | Slice 1 | done |
| 4 | Page templates & custom page builder | Slice 2 | done |
| 5 | Service templates & dynamic service pages | Slice 2 | done |
| 6 | Blog posts management | Slice 3 | done |
| 7 | Pricing plans editor | Slice 3 | done |
| 8 | Portfolio management | Slice 3 | done |
| 9 | Testimonials & Google live reviews sync | Slice 4 | done |
| 10 | Contact & consultation leads inbox | Slice 4 | done |
| 12 | Menu, header & footer management | Slice 5 | done |
| 13 | Core Services card bullet items | Slice 5 | done |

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

### 1. Backend stack & core data model · done
Choose the database, ORM, validation layer, and core schema covering admin users, templates, dynamic pages, services, blogs, pricing, portfolio, testimonials, media, and leads.
**Done when:** the backend stack is decided in a spec, database migrations run cleanly, and typed queries connect inside Next.js.
- [x] Design it (spec): `/architect backend stack & core data model`
- [x] Build it: `/develop backend stack & core data model`
   - [x] Docker Compose Postgres, Prisma setup, and env template
   - [x] Core Prisma schema across all 12 entities and initial migration
   - [x] Shared Zod validation layer and typed Prisma client singleton
- [x] Verify it: `/check verify backend stack & core data model`
- [x] Test it: `/test backend stack & core data model`
Spec [0001](../specs/0001-backend-stack-and-data-model/index.md) · code in `prisma/`, `src/lib/db/`, `src/lib/validation/`

### 11. Existing website data seeding · done
Extract and seed all existing static website content (pages, service details, pricing plans, portfolio items, testimonials, blog posts, and image references) into the database so switching to dynamic data keeps every layout, animation, and design detail intact.
**Done when:** running the seed populates every module with the exact current website content, and every public page renders identically with no missing text, broken images, or layout shifts.
- [x] Design it (spec): `/architect existing website data seeding`
- [x] Build it: `/develop existing website data seeding`
   - [x] Prisma 7 seed runner, production reset guard, and Better Auth admin bootstrapper
   - [x] PageTemplate, Page, ServiceTemplate, and Service seeders with Zod validation
   - [x] PricingPlan, PortfolioItem, PortfolioMedia, BlogPost, Testimonial, and MediaAsset seeders
   - [x] Zod validated public read helpers with static fallback and optional Cloudinary sync
- [x] Verify it: `/check verify existing website data seeding`
- [x] Test it: `/test existing website data seeding`
Spec [0002](../specs/0002-existing-website-data-seeding.md) · code in `prisma/`, `src/lib/seed-data/`, `src/lib/cms/`, `src/lib/validation/templates/`, `public/seed-assets/`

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

### 4. Page templates & custom page builder · done
Turn existing static marketing pages into reusable templates so admins can create new pages, pick a pre made template, edit its content blocks, and publish at a chosen URL slug.
**Done when:** an admin can pick an existing page template, fill in title, slug, SEO metadata, and section content, publish it, and visit the live page.
- [x] Design it (spec): `/architect page templates & custom page builder`
- [x] Build it: `/develop page templates & custom page builder`
   - [x] Page builder validation, reserved slug guards, locale revalidation, and `/api/admin/pages*` routes (AC-1, AC-3, AC-4, AC-5)
   - [x] Modular `/admin/pages` list, template picker, and structured section editor UI with `MediaPicker` (AC-1, AC-2, AC-3, AC-4, AC-5)
   - [x] Page adapters, shared `PageTemplateRenderer`, and live CMS wiring for all 8 core marketing routes (AC-7)
   - [x] Dynamic custom `/[locale]/[slug]` page renderer with reserved slug guard and SEO metadata (AC-6)
- [x] Verify it: `/check verify page templates & custom page builder`
- [x] Test it: `/test page templates & custom page builder`
Spec [0005](../specs/0005-page-templates-custom-page-builder.md) · code in `src/lib/cms/`, `src/lib/validation/pages.ts`, `src/app/api/admin/pages/`, `src/app/admin/(dashboard)/pages/`, `src/components/cms/`, `src/app/[locale]/(frontend)/`

### 5. Service templates & dynamic service pages · done
Convert the existing service pages (`web-design`, `web-development`, `digital-marketing`) into 3 selectable service templates so adding a new service automatically creates its details page from the chosen template.
**Done when:** an admin can add a new service, pick one of the 3 service templates, customize its sections, and view the published service details page.
- [x] Design it (spec): `/architect service templates & dynamic service pages`
- [x] Build it: `/develop service templates & dynamic service pages`
   - [x] Service validation, slug guards, locale revalidation, `getValidatedServices()`, and `/api/admin/services*` routes (AC-1, AC-3, AC-4, AC-5, AC-7)
   - [x] `service-builder-registry` and modular `/admin/services` UI with `heroImageId` `MediaPicker` and shared section editors (AC-1, AC-2, AC-3, AC-4, AC-5)
   - [x] Service adapters, `ServiceTemplateRenderer`, and prop-driven updates for all 3 templates + `/services` overview (AC-7)
   - [x] Unified dynamic `/[locale]/services/[slug]` route replacing static canonical `page.tsx` wrappers while keeping `/services/website-development` redirect (AC-6, AC-7)
- [x] Verify it: `/check verify service templates & dynamic service pages`
- [x] Test it: `/test service templates & dynamic service pages`
Spec [0006](../specs/0006-service-templates-dynamic-service-pages.md) · code in `src/lib/cms/`, `src/lib/validation/services.ts`, `src/app/api/admin/services/`, `src/app/admin/(dashboard)/services/`, `src/components/cms/`, `src/app/[locale]/(frontend)/services/`

## Slice 3: Core content modules

### 6. Blog posts management · done
Full admin workflow to write, edit, upload cover images, set SEO fields, and publish blog posts that render dynamically on the public blog pages.
**Done when:** an admin can create, edit, publish, or unpublish a blog post, and published posts appear on `/blog` and `/blog/[slug]`.
- [x] Design it (spec): `/architect blog posts management`
- [x] Build it: `/develop blog posts management`
   - [x] Blog validation, slug/TOC/read-time helpers, `public-readers.ts` fixes, and `/api/admin/blog*` routes (AC-1, AC-3, AC-4, AC-5, AC-7)
   - [x] Modular `/admin/blog` list, metadata/cover `MediaPicker`/SEO form, and 5-block content editor (AC-1, AC-2, AC-3, AC-4, AC-5)
   - [x] Live DB wiring and block/TOC rendering across `/blog`, `/blog/[slug]`, `(home)` teasers, and `PageTemplateRenderer` (AC-6, AC-7)
- [x] Verify it: `/check verify blog posts management`
- [x] Test it: `/test blog posts management`
Spec [0007](../specs/0007-blog-posts-management.md) · code in `src/lib/cms/`, `src/lib/validation/blog.ts`, `src/app/api/admin/blog/`, `src/app/admin/(dashboard)/blog/`, `src/app/[locale]/(frontend)/blog/`

### 7. Pricing plans editor · done
Admin editor to update pricing tiers, prices, billing cycles, feature lists, highlighted badges, and button links without touching code.
**Done when:** edits saved in the admin pricing editor update the live `/pricing` page and home pricing section immediately.
- [x] Design it (spec): `/architect pricing plans editor`
- [x] Build it: `/develop pricing plans editor`
   - [x] Pricing domain helpers, currency formatting, public-readers refinements, and `/api/admin/pricing*` routes (AC-1, AC-3, AC-4, AC-5, AC-6)
   - [x] Modular `/admin/pricing` list, transactional reorder controls, and plan editor with live `CardPricing` preview (AC-1, AC-2, AC-3, AC-4, AC-5)
   - [x] `adaptPricingPlans()`, `Pricing`/`CardPricing` badges, billing labels & Monthly/Yearly toggle, and live wiring for `/pricing`, `(home)`, `/services`, and `PageTemplateRenderer` (AC-6, AC-7)
- [x] Verify it: `/check verify pricing plans editor`
- [x] Test it: `/test pricing plans editor`
Spec [0008](../specs/0008-pricing-plans-editor.md) · code in `src/lib/cms/`, `src/lib/validation/pricing.ts`, `src/app/api/admin/pricing/`, `src/app/admin/(dashboard)/pricing/`, `src/app/[locale]/components/sections/Pricing/`, `src/app/[locale]/(frontend)/`

### 8. Portfolio management · done
Admin module to add, edit, reorder, and publish portfolio case studies with thumbnails, categories, client info, and project links.
**Done when:** an admin can add or update a portfolio item with uploaded images and see it live on `/portfolio` and the home showcase.
- [x] Design it (spec): `/architect portfolio management`
- [x] Build it: `/develop portfolio management`
   - [x] Portfolio helpers, `validation/portfolio.ts`, `public-readers` fixes, and `/api/admin/portfolio*` routes with transactional `PortfolioMedia` sync (AC-1, AC-3, AC-4, AC-5, AC-6)
   - [x] Modular `/admin/portfolio` list, unfiltered reorder, and project/`caseStudy`/`MediaPicker` gallery editor (AC-1, AC-2, AC-3, AC-4, AC-5)
   - [x] Live `PortfolioItem` & `PortfolioMedia` wiring across `/portfolio`, `/portfolio/[slug]`, `(home)` showcase, and `PageTemplateRenderer` (AC-6, AC-7)
- [x] Verify it: `/check verify portfolio management`
- [x] Test it: `/test portfolio management`
Spec [0009](../specs/0009-portfolio-management.md) · code in `src/lib/cms/`, `src/lib/validation/portfolio.ts`, `src/app/api/admin/portfolio/`, `src/app/admin/(dashboard)/portfolio/`, `src/app/[locale]/(frontend)/portfolio/`, `src/app/[locale]/(frontend)/(home)/sections/portfolio/`

## Slice 4: Social proof & lead capture

### 9. Testimonials & Google live reviews sync · done
Manage client testimonials manually in the admin dashboard and optionally fetch or sync live reviews from Google with moderation before showing them on the site.
**Done when:** an admin can add manual testimonials, trigger or schedule a live Google reviews fetch, toggle visibility, and display approved reviews on the public site.
- [x] Design it (spec): /architect testimonials & google live reviews sync
- [x] Build it: /develop testimonials & google live reviews sync
   - [x] Google Places New v1 env/client, `testimonialInputSchema` & `public-readers.ts` fixes, and `/api/admin/testimonials*` routes (AC-1, AC-3, AC-4, AC-5, AC-6, AC-7)
   - [x] Modular `/admin/testimonials` moderation queue, `MediaPicker` editor, unfiltered reorder, and Google Sync panel (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6)
   - [x] Live `getValidatedTestimonials()` wiring, `SafeMediaImage` + initials fallback, and half-star/empty-state rendering across `/[locale]/reviews`, `(home)`, and `PageTemplateRenderer` (AC-7, AC-8)
- [x] Verify it: /check verify testimonials & google live reviews sync
- [x] Test it: /test testimonials & google live reviews sync
- [x] Review it (blind): /check review testimonials & google live reviews sync
- [x] Document it: /document testimonials & google live reviews sync
Spec [0010](../specs/0010-testimonials-google-reviews-sync.md) · code in `src/lib/cms/`, `src/lib/validation/testimonials.ts`, `src/app/api/admin/testimonials/`, `src/app/admin/(dashboard)/testimonials/`, `src/app/[locale]/(frontend)/reviews/`, `src/app/[locale]/(frontend)/(home)/sections/testimonials/`

### 10. Contact & consultation leads inbox · done
Backend endpoint and admin inbox to store submissions from the contact page and consultation modal, send email notifications, and track lead status.
**Done when:** submitting the contact form or consultation modal saves the lead to the database, notifies the team, and displays it in the admin leads inbox.
- [x] Design it (spec): /architect contact & consultation leads inbox
- [x] Build it: /develop contact & consultation leads inbox
   - [x] Validation, bounded IP rate limiter, lazy Resend email alert, and public/admin `/api/leads*` routes (AC-1, AC-2, AC-4, AC-5, AC-6)
   - [x] Shared `submitPublicLead` helper and all 5 public lead-capture forms wired with honeypot & `role="alert"` validation (AC-3)
   - [x] Modular `/admin/leads` inbox, status summary tabs, filters, step-back pagination, and `/admin/leads/[id]` triage/notes UI (AC-4, AC-5, AC-6, AC-7, AC-8)
- [x] Verify it: /check verify contact & consultation leads inbox
- [x] Test it: /test contact & consultation leads inbox
- [x] Review it (blind): /check review contact & consultation leads inbox
- [x] Document it: /document contact & consultation leads inbox
Spec [0011](../specs/0011-contact-consultation-leads-inbox.md) · code in `src/lib/validation/leads.ts`, `src/lib/leads/`, `src/lib/email/`, `src/lib/cms/lead-revalidate.ts`, `src/app/api/leads/`, `src/app/api/admin/leads/`, `src/app/admin/(dashboard)/leads/`, `src/app/[locale]/`

## Slice 5: Site navigation & chrome

### 12. Menu, header & footer management · done
Admin dashboard section to manage reusable navigation menus, header links and CTA, and footer columns, links, social links, and copyright text across the public site.
**Done when:** an admin can edit menu items, header navigation, and footer content in the dashboard and see updates live on the public site.
- [x] Design it (spec): `/architect menu, header & footer management`
- [x] Build it: `/develop menu, header & footer management`
   - [x] Prisma schema (`NavigationMenu`, `NavigationMenuItem`, `SiteChromeConfig`), migration, media delete check, and default seed (AC-1, AC-3, AC-4, AC-8)
   - [x] Zod validation, `en`/`pt` layout revalidation, and `getValidatedSiteChrome()` with static fallback (AC-1, AC-2, AC-3, AC-6, AC-7)
   - [x] Protected `/api/admin/menus*` and `/api/admin/site-chrome` route handlers (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6)
   - [x] Modular `/admin/navigation` UI (Menus, Header, Footer tabs) and sidebar nav item (AC-1, AC-2, AC-3, AC-5)
   - [x] `SiteChromeProvider` in `[locale]/layout.tsx`, dynamic `Header`/`Footer`, and `/api/leads` proposal form (AC-6, AC-7, AC-8)
- [x] Verify it: `/check verify menu, header & footer management`
- [x] Test it: `/test menu, header & footer management`
Spec [0012](../specs/0012-menu-header-footer-management.md) · code in `prisma/schema.prisma`, `prisma/seeders/navigation.ts`, `src/lib/validation/navigation.ts`, `src/lib/cms/site-chrome.ts`, `src/app/api/admin/menus/`, `src/app/api/admin/site-chrome/`, `src/app/admin/(dashboard)/navigation/`, `src/app/providers/SiteChromeProvider.tsx`, `src/app/[locale]/components/ui/Header.tsx`, `src/app/[locale]/components/ui/Footer.tsx`

### 13. Core Services card bullet items · done
Allow admins to add, edit, reorder, and remove bullet items inside each Service Card in the Home template `coreServices` section without breaking existing saved pages.
**Done when:** an admin can manage Service Card bullet items in the Home Page Builder, save with Zod validation, and see the updated bullets on the public Home page.
- [x] Design it (spec): `/architect core services card bullet items`
- [x] Build it: `/develop core services card bullet items`
   - [x] Schema validation and `HOME_TEMPLATE_REGISTRY` plus `StringListField` inline error support (AC-1, AC-2)
   - [x] Seed defaults and `PageTemplate` reseed sync plus `CoreServices` rendering with fallback (AC-3, AC-4)
   - [x] Unit and component tests for validation, builder editing, and `CoreServices` fallback (AC-1, AC-2, AC-3, AC-5)
- [x] Verify it: `/check verify core services card bullet items`
- [x] Test it: `/test core services card bullet items`
Spec [0013](../specs/0013-core-services-card-bullet-items/index.md) · code in `src/lib/validation/templates/`, `src/lib/cms/page-builder-registry/`, `src/app/admin/(dashboard)/pages/`, `src/app/[locale]/components/sections/core-services/`, `src/lib/seed-data/`, `prisma/seeders/`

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
