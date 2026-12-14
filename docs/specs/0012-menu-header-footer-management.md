# 0012. Menu, header, and footer management

**Date**: 2026-12-08
**Status**: Accepted

## Summary

This decision adds a navigation and site chrome manager to the admin dashboard so your team can edit menus, header branding, and footer content without editing code. It stores reusable named menus (with up to two levels of links) and a single site chrome configuration in PostgreSQL, while keeping a static fallback so the public site never renders a broken header or footer if the database is empty. Every public page reads the saved configuration through a shared provider, and admin saves refresh both English (`en`) and Portuguese (`pt`) layouts right away.

## Context

The public Weezard website currently renders its header navigation, logo, call to action button, footer link columns, social links, contact details, WhatsApp button, proposal form, and copyright notice from hardcoded JSX inside `Header.tsx` and `Footer.tsx`. While pages, services, blog posts, pricing, portfolio, testimonials, and leads are already managed through the admin dashboard, any change to a top bar link, footer service link, phone number, or social profile still requires a code change and redeployment.

The system runs on Next.js 15 App Router with `en` and `pt` locale routing, Prisma 7 on PostgreSQL, Zod request validation, Better Auth for admin sessions, and Cloudinary via `MediaPicker` for images. Any solution must preserve the existing Figma visual design, animations, and responsive behavior on desktop and mobile, protect all write routes behind admin authentication, and guard against unsafe link protocols or broken images if the database has not been seeded yet.

## Requirements

**User stories**:
- As an admin, I want to create and edit reusable named menus with nested dropdown items so that I can update site navigation without touching code.
- As an admin, I want to configure the public header logo, assigned menu, and primary call to action button from the dashboard so that branding and top bar actions stay current.
- As an admin, I want to manage footer link columns, contact details, social links, WhatsApp URL, proposal box copy, and copyright text from one place so that global site information stays consistent.
- As a site visitor, I want to submit my website URL in the footer proposal form and use the header or footer navigation smoothly across all pages.

**Acceptance criteria**:
- **AC-1**: An admin can create, rename, and delete named `NavigationMenu` records, and add, edit, reorder (via up and down controls), publish or unpublish, and delete `NavigationMenuItem` records up to 2 levels deep (top level items and dropdown children).
- **AC-2**: A `NavigationMenuItem` supports either a `LINK` action (with a validated internal path or `http`/`https`/`mailto`/`tel` URL, and optional new tab flag) or a `CONSULTATION_MODAL` action (opening the consultation modal), and rejects unsafe URL protocols (`javascript:`, `data:`, `vbscript:`) with HTTP `422`.
- **AC-3**: An admin can update the singleton `SiteChromeConfig` in `/admin/navigation` across Header settings (logo via `MediaPicker`, assigned header menu, CTA label, CTA action, CTA link) and Footer settings (two column titles and assigned menus, legal links menu, proposal box title/placeholder/button label, Lets Talk label/link, contact title/address/map URL/email/phone, WhatsApp URL, social links list, and copyright text).
- **AC-4**: Deleting a `NavigationMenu` that is currently assigned to the header or any footer slot returns HTTP `409` naming the slot in use, and deleting a `MediaAsset` referenced as `headerLogoId` is blocked in the media delete reference check.
- **AC-5**: Every `/admin/navigation` page and `/api/admin/menus*` or `/api/admin/site-chrome` route enforces Better Auth admin authentication, returning HTTP `401` for unauthenticated API requests and redirecting unauthenticated browser requests to `/admin/login`.
- **AC-6**: Saving any menu or site chrome change revalidates public layouts across both `en` and `pt` locales so the live `Header` and `Footer` reflect changes immediately while preserving existing styling, GSAP/Framer Motion animations, and mobile drawer/accordion behavior.
- **AC-7**: When the database has no `SiteChromeConfig` row or is unreachable during a read, `getValidatedSiteChrome()` returns the validated static fallback matching the current hardcoded `Header` and `Footer` defaults without throwing.
- **AC-8**: Submitting the footer proposal form posts the website URL to `POST /api/leads` with honeypot and inline validation feedback, and `prisma/seed.ts` non destructively seeds the default menus and `SiteChromeConfig` when missing.

## Options considered

### Option 1: Reusable NavigationMenu tables plus SiteChromeConfig singleton

Model `NavigationMenu` and `NavigationMenuItem` (with optional `parentId` for 2 level nesting) alongside a single `SiteChromeConfig` table that references `MediaAsset` for the header logo and `NavigationMenu` for the header, two footer columns, and bottom legal links. Expose `/admin/navigation` with three tabs (Menus, Header, Footer) and wire `SiteChromeProvider` in `[locale]/layout.tsx`.

**Pros**:
- Clean separation between reusable menus and where they appear on the site, so one menu can be updated independently of header or footer layout settings.
- Strong relational integrity via Prisma foreign keys (`Restrict` on assigned menus, `SetNull` on logo media) and typed Zod schemas for every field.
- Reuses existing `MediaPicker`, `SafeMediaImage`, `POST /api/leads`, and up/down reorder patterns with zero new packages.

**Cons**:
- Adds three Prisma models and a slightly larger admin API surface than storing everything in one JSON blob.
- Requires a non destructive seed step and reference check update in the media deletion helper.

### Option 2: Direct Header and Footer link lists without reusable menus

Store header links and footer column links directly as JSON arrays inside separate `HeaderConfig` and `FooterConfig` tables, with no `NavigationMenu` table.

**Pros**:
- Fewer database tables and no foreign key delete conflict checks between menus and chrome slots.
- Slightly simpler initial form state for a single header and footer.

**Cons**:
- Cannot reuse or organize named menus across slots, and makes item level publishing, ordering, and 2 level nesting harder to validate cleanly in relational queries.
- Harder to extend later if another navigation area (such as a landing page header or mobile quick menu) needs a menu.

### Option 3: Generic key value SiteSetting table

Store all navigation and chrome settings as arbitrary `key` and `Json` rows in a single `SiteSetting` table.

**Pros**:
- Zero schema migrations when adding new settings keys in the future.

**Cons**:
- Loses database level foreign keys to `MediaAsset` and `NavigationMenu`, allowing dangling asset references and harder runtime validation.
- Pushes all structural integrity into ad hoc JSON parsing.

## Decision

**Chosen option**: Option 1: Reusable NavigationMenu tables plus SiteChromeConfig singleton

Model `NavigationMenu`, `NavigationMenuItem`, and `SiteChromeConfig` in Prisma, manage them through a unified `/admin/navigation` page with Menus, Header, and Footer tabs, and deliver validated config (with static fallback) to public `Header` and `Footer` components via `SiteChromeProvider` in `src/app/[locale]/layout.tsx`.

**Implementation skills**: `vitest` (`antfu/skills`, `.agents/skills/vitest/`) · `react-testing-library` (`itechmeat/llm-code`, `.agents/skills/react-testing-library/`)

## Rationale

Option 1 fits the existing Weezard CMS architecture (Specs 0004 through 0011) where every module uses explicit Prisma models, Zod schemas in `src/lib/validation/`, protected `/api/admin/*` handlers, and `getValidated*` public readers with static fallback. Keeping `NavigationMenu` separate from `SiteChromeConfig` avoids duplicating link structures across header and footer while enforcing `409 Conflict` protection when an assigned menu or logo asset is still in use. Sharing a single `SiteChromeConfig` across `en` and `pt` locales matches your preference for one source of truth without duplicating every menu item across languages, while keeping static fallback intact so public pages never break on a fresh database.

## Feature design

**Data model sketch**:
- `NavigationMenu`: `id` (String, PK, cuid), `name` (String, required), `slug` (String, unique, required), `description` (String, nullable), `createdAt` (DateTime), `updatedAt` (DateTime). Relation: `items` (`NavigationMenuItem[]`).
- `NavigationMenuItem`: `id` (String, PK, cuid), `menuId` (String, FK to `NavigationMenu.id`, `onDelete: Cascade`), `parentId` (String, nullable self FK to `NavigationMenuItem.id`, `onDelete: Cascade`), `label` (String, required), `actionType` (String, `"LINK"` or `"CONSULTATION_MODAL"`, default `"LINK"`), `href` (String, nullable), `openInNewTab` (Boolean, default `false`), `sortOrder` (Int, default `0`), `isPublished` (Boolean, default `true`), `createdAt` (DateTime), `updatedAt` (DateTime). Index on `[menuId, parentId, sortOrder]`.
- `SiteChromeConfig`: `id` (String, PK, cuid), `key` (String, unique, default `"default"`), `headerLogoId` (String, nullable FK to `MediaAsset.id`, `onDelete: SetNull`), `headerLogoAlt` (String, default `"Weezard Logo"`), `headerMenuId` (String, nullable FK to `NavigationMenu.id`, `onDelete: Restrict`), `headerCtaLabel` (String), `headerCtaAction` (String, `"LINK"` or `"CONSULTATION_MODAL"`), `headerCtaHref` (String, nullable), `footerCol1Title` (String), `footerCol1MenuId` (String, nullable FK to `NavigationMenu.id`, `onDelete: Restrict`), `footerCol2Title` (String), `footerCol2MenuId` (String, nullable FK to `NavigationMenu.id`, `onDelete: Restrict`), `footerLegalMenuId` (String, nullable FK to `NavigationMenu.id`, `onDelete: Restrict`), `footerProposalTitle` (String), `footerProposalPlaceholder` (String), `footerProposalButtonLabel` (String), `footerLetsTalkLabel` (String), `footerLetsTalkHref` (String), `footerContactTitle` (String), `footerAddress` (String), `footerAddressUrl` (String), `footerEmail` (String), `footerPhone` (String), `footerWhatsappUrl` (String, nullable), `footerSocialLinks` (Json), `footerCopyright` (String), `updatedAt` (DateTime).

**API surface**:
| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/api/admin/menus` | GET | none | `{ menus }` with item counts & slot usage | Admin session | 401 |
| `/api/admin/menus` | POST | `name` (req), `slug` (opt), `description` (opt) | `{ menu }` (201) | Admin session | 401, 409 slug, 422 |
| `/api/admin/menus/[id]` | GET | `id` param | `{ menu }` with ordered items | Admin session | 401, 404 |
| `/api/admin/menus/[id]` | PATCH | `name`, `slug`, `description` | `{ menu }` | Admin session | 401, 404, 409, 422 |
| `/api/admin/menus/[id]` | DELETE | `id` param | `{ deleted: true }` | Admin session | 401, 404, 409 assigned |
| `/api/admin/menus/[id]/items` | POST | `label`, `parentId`, `actionType`, `href`, `openInNewTab`, `isPublished` | `{ item }` (201) | Admin session | 401, 404, 422 depth/URL |
| `/api/admin/menus/[id]/items/[itemId]` | PATCH | item fields | `{ item }` | Admin session | 401, 404, 422 |
| `/api/admin/menus/[id]/items/[itemId]` | DELETE | `id`, `itemId` params | `{ deleted: true }` | Admin session | 401, 404 |
| `/api/admin/menus/[id]/items/reorder` | PATCH | `parentId` (opt), `orderedIds: string[]` | `{ items }` | Admin session | 401, 404, 422 |
| `/api/admin/site-chrome` | GET | none | `{ config, menus }` | Admin session | 401 |
| `/api/admin/site-chrome` | PATCH | `SiteChromeConfig` fields | `{ config }` | Admin session | 401, 422 invalid ref/URL |

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| Public layout render | `Header` logo URL, alt text, menu tree, CTA | `getValidatedSiteChrome()` from `SiteChromeConfig` + `MediaAsset` + `NavigationMenuItem` (or static fallback) |
| Public layout render | `Footer` columns, contact info, social links, WhatsApp, copyright | `getValidatedSiteChrome()` from `SiteChromeConfig` + assigned `NavigationMenuItem` rows (or static fallback) |
| Footer proposal submit | `website` URL submitted as lead | Controlled input in `Footer.tsx` posted to `POST /api/leads` with `source: "footer-proposal"` |
| Delete menu check | `409 Conflict` slot names | Query `SiteChromeConfig` comparing `id` against `headerMenuId`, `footerCol1MenuId`, `footerCol2MenuId`, `footerLegalMenuId` |
| Delete media check | `409 Conflict` reference list | Existing media reference helper extended to check `SiteChromeConfig.headerLogoId` |

**Key invariants**:
- Maximum menu depth is 2 levels: a `NavigationMenuItem` whose `parentId` points to another item that already has a `parentId` is rejected with `422`.
- A `NavigationMenuItem` with `actionType = "LINK"` must have a non empty safe `href` (relative path starting with `/` or `http:`, `https:`, `mailto:`, `tel:`); `javascript:`, `data:`, and `vbscript:` are always rejected.
- `SiteChromeConfig` always operates on the single `key = "default"` row via `upsert`.
- Assigned menus cannot be deleted while referenced by any `SiteChromeConfig` slot.

**Security model**:
- All `/admin/navigation` pages call `requireAdminSession()`, and all `/api/admin/menus*` and `/api/admin/site-chrome` endpoints call `requireAdminApi()`, returning `401` when unauthenticated.
- Public reads expose only published `NavigationMenuItem` rows (`isPublished: true`) and sanitized `SafeMediaImage` URLs.
- Public footer proposal submission uses the existing rate limited `POST /api/leads` endpoint with honeypot protection.

**Critical test scenarios**:
- Happy path: Admin creates a menu, adds parent and child items, assigns it to `headerMenuId` in `SiteChromeConfig`, and `getValidatedSiteChrome()` returns the updated header navigation, verifies **AC-1**, **AC-3**, **AC-6**.
- Failure case: Attempting to add a 3rd level nested item or an unsafe `javascript:alert(1)` link returns `422`, and deleting an assigned menu returns `409`, verifies **AC-2**, **AC-4**.
- Fallback case: When `SiteChromeConfig` is absent or DB throws, `getValidatedSiteChrome()` returns the complete static fallback matching existing `Header` and `Footer`, verifies **AC-7**.
- Auth/permission: Unauthenticated `GET` or `PATCH` to `/api/admin/site-chrome` or `/api/admin/menus` returns `401`, verifies **AC-5**.
- Proposal form: Submitting the footer proposal form posts to `/api/leads` and shows validation feedback on invalid input, verifies **AC-8**.

## Build plan

1. Add `NavigationMenu`, `NavigationMenuItem`, and `SiteChromeConfig` models to `prisma/schema.prisma`, create the migration, update media delete reference checks for `headerLogoId`, and add non destructive default seeding in `prisma/seed.ts`, satisfies **AC-1**, **AC-3**, **AC-4**, **AC-8**.
2. Create Zod schemas in `src/lib/validation/navigation.ts`, layout revalidation helper in `src/lib/cms/navigation-revalidate.ts`, and `getValidatedSiteChrome()` with static fallback in `src/lib/cms/public-readers.ts`, satisfies **AC-1**, **AC-2**, **AC-3**, **AC-6**, **AC-7**.
3. Build protected admin API route handlers under `src/app/api/admin/menus/` and `src/app/api/admin/site-chrome/` with `requireAdminApi()`, `409` assignment checks, transactional reordering, and `en`/`pt` revalidation, satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-6**.
4. Build the modular `/admin/navigation` dashboard UI (Menus tab with 2 level item editor and up/down reorder, Header tab with `MediaPicker`, Footer tab) and add the Navigation item to `nav-items.ts`, satisfies **AC-1**, **AC-2**, **AC-3**, **AC-5**.
5. Wire `SiteChromeProvider` into `src/app/[locale]/layout.tsx`, update `Header.tsx` and `Footer.tsx` to render dynamic `siteChrome` props with static fallback, and connect the footer proposal input to `POST /api/leads`, satisfies **AC-6**, **AC-7**, **AC-8**.

## Consequences

**Positive**:
- Non technical team members can update navigation menus, header logo, CTA, footer columns, contact details, social links, and copyright from `/admin/navigation` without code deploys.
- Static fallback ensures public pages never break on unseeded environments or transient DB errors.

**Negative / tradeoffs**:
- Shared single language configuration means menu labels and footer copy do not automatically translate per `en` or `pt` locale unless localized fields are added later.
- Enforcing `Restrict` on assigned menus requires admins to unassign a menu from Header or Footer before deleting it.

**Neutral**:
- `LocaleLayout` (`src/app/[locale]/layout.tsx`) will fetch `getValidatedSiteChrome()` on public requests, adding one lightweight cached/validated query per layout render.

## Follow-up

- [ ] Run `/sync` after shipping to update `prisma/AGENTS.md`, `src/app/admin/AGENTS.md`, `src/app/api/AGENTS.md`, and `src/lib/cms/AGENTS.md` with the new navigation module conventions.
