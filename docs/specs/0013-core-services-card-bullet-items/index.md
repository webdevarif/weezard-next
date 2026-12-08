# 0013. Editable Bullet Items on Home Core Services Cards

**Date**: 2026-12-08
**Status**: Accepted

## Summary

Admins can currently add, edit, reorder, and remove Service Cards in the Home template `coreServices` section, but they cannot edit the bullet list items inside each card. This spec adds an optional `features` plain text list (`stringList`) to every card in `coreServices.items` inside the Page Builder, validates it with Zod, and renders it in the public `CoreServices` component. Existing saved pages without `features` keep working by falling back to the existing default bullets.

## Requirements

**User stories**:
- As an admin editing a Home template page in `/admin/pages/new` or `/admin/pages/[id]`, I want to add, edit, reorder, and remove bullet items inside each Service Card in `coreServices` so that each card reflects the exact service highlights I want to show.
- As an admin creating a new Home page or resetting `coreServices` to default, I want the default Service Cards to come prefilled with their standard bullet items so I can tweak or remove them right away.
- As a site visitor viewing the Home page, I want each Core Services card to display the saved bullet items when present, and gracefully fall back to the default bullets if a saved card has no bullet items yet.

**Acceptance criteria**:
- **AC-1**: In `/admin/pages/new` and `/admin/pages/[id]` for the `home` template, each Service Card inside `coreServices.items` renders a `Bullet Items` (`stringList`) editor using `StringListField` where admins can add, edit, reorder up or down, and remove bullet items, with per item inline validation errors displayed under any blank entry.
- **AC-2**: `homeSectionsSchema.coreServices.items[]` in `src/lib/validation/templates/page-templates.ts` accepts an optional `features` array of trimmed non empty strings (`0` or more items), rejecting blank or whitespace only entries when present.
- **AC-3**: `CoreServices` (`src/app/[locale]/components/sections/core-services/index.tsx`) trims and filters `override.features` and renders the resulting items (mapped to `{ text }`) whenever at least one non empty bullet remains, falling back to `canonicalMatch.items` (for `web-design`, `web-development`, `digital-marketing`) or `customServiceFallbackBullets` when `override.features` is `undefined`, empty (`[]`), or contains only blank strings.
- **AC-4**: Default `home` template `sections.coreServices.items` in `src/lib/seed-data/pages.ts` includes the default `features` strings for each of the three starter cards, and `prisma/seeders/pages.ts` updates existing `PageTemplate.defaultSections` and `fieldSchema` on reseed (without overwriting existing `Page` rows) so new Home pages and "Reset to default" prefill editable bullets.
- **AC-5**: Saving a Home page with edited, added, or removed card `features` persists the updated JSON via `POST /api/admin/pages` or `PATCH /api/admin/pages/[id]` and revalidates both `/en` and `/pt` public Home routes.

## Decision

**Chosen option**: Option 1: Add optional `features` (`stringList`) to `coreServices.items[]` on the Home template.

We will add an optional `features` plain text list (`stringList`) to `coreServices.items[]` in the Home template schema, registry, seed defaults, and `CoreServices` component, keeping the card button label unchanged and falling back to default bullets when `features` is empty or unset.

**Implementation skills**: `zod` (`colinhacks/zod`, `.agents/skills/zod/`) · `vitest` (`antfu/skills`, `.agents/skills/vitest/`) · `react-testing-library` (`itechmeat/llm-code`, `.agents/skills/react-testing-library/`)

*(Full context, options, and rationale live in [rationale.md](./rationale.md).)*

## Feature design

**Data model sketch**:
- No Prisma schema migration. `Page.sections` remains `Json`.
- Inside `Page.sections.coreServices.items[]` (for `templateKey = "home"`):
  - `slug`: `string` (required, min 1)
  - `title`: `string` (required, min 1)
  - `description`: `string` (required, min 1)
  - `image`: `ImageRef` (required)
  - `href`: `string` (required, safe URL or asset path)
  - `features`: `string[]` (optional, each entry `z.string().trim().min(1)`, 0 or more items)

**API surface**:
| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/api/admin/pages` | POST | `sections.coreServices.items[].features?: string[]` | Saved `PageDetailDto` | Admin session | `400`, `401`, `422` |
| `/api/admin/pages/[id]` | PATCH | `sections.coreServices.items[].features?: string[]` | Updated `PageDetailDto` | Admin session | `400`, `401`, `404`, `422` |

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| Admin edits Service Card bullets | `features` string array in `PageBuilderForm` | `StringListField` state initialized from `Page.sections.coreServices.items[].features` or `PageTemplate.defaultSections` |
| Public Home page renders Service Card bullets | `card.items` array of `{ text: string }` | `override.features` (if `Array.isArray` and `length > 0`), else `canonicalMatch.items` (matched by `slug`), else `customServiceFallbackBullets` |

**Key invariants**:
- Every entry in `features` when provided must be a non empty trimmed string; blank strings fail Zod validation on save.
- When `features` is `undefined` or `[]`, `CoreServices` never renders an empty broken card body; it falls back to the matching default bullets.
- `coreServices.items` still requires at least 1 Service Card (`min(1)`).

**Security model**:
- Admin writes go through existing Better Auth session checks on `/api/admin/pages` and `/api/admin/pages/[id]`.
- `features` strings are rendered by React as plain text nodes inside `CoreServices`, preventing HTML injection.

**Critical test scenarios**:
- Happy path: Admin adds, edits, reorders, and removes bullet items on a Service Card in `PageBuilderForm` and saves; `homeSectionsSchema` accepts the payload and `CoreServices` renders the custom bullets, verifies **AC-1**, **AC-2**, **AC-3**, **AC-5**.
- Failure case: Saving a Service Card with a blank or whitespace only bullet string fails Zod validation with a clear field error path (`coreServices.items.0.features.0`), verifies **AC-2**.
- Backward compatibility: Rendering `CoreServices` with a `coreServices.items[]` object that omits `features` or passes `features: []` renders `canonicalMatch.items` for canonical slugs and `customServiceFallbackBullets` for custom slugs, verifies **AC-3**, **AC-4**.

## Build plan

Ordered in vertical Tracer Bullet slices per `AGENTS.md`:

1. Update `homeSectionsSchema` in `src/lib/validation/templates/page-templates.ts` to add `features: z.array(z.string().trim().min(1)).optional()` on `coreServices.items[]`, and update `src/lib/validation/templates/index.test.ts` with valid, empty, and whitespace failure cases, satisfies **AC-2**.
2. Add `{ key: "features", label: "Bullet Items", kind: "stringList", itemLabel: "Bullet" }` to `HOME_TEMPLATE_REGISTRY.sections.coreServices` in `src/lib/cms/page-builder-registry/templates-home.ts`, pass `path` and `errors` into `StringListField` (`src/app/admin/(dashboard)/pages/components/FieldRenderer.tsx` and `FieldComplexInputs.tsx`) for per item inline error rendering, and populate default `features` arrays in `src/lib/seed-data/pages.ts` plus `PageTemplate` sync in `prisma/seeders/pages.ts`, satisfies **AC-1**, **AC-4**.
3. Update `CoreServiceOverrideItem` and mapping logic in `src/app/[locale]/components/sections/core-services/index.tsx` so `override.features` is trimmed and filtered and non empty results render as `{ text }[]`, while `undefined`, `[]`, or all blank arrays fall back to `canonicalMatch.items` or `customServiceFallbackBullets`, satisfies **AC-3**.
4. Add unit and component tests covering `PageBuilderForm` bullet editing and `CoreServices` custom vs fallback rendering, and run `npx vitest run`, satisfies **AC-1**, **AC-3**, **AC-5**.

## Consequences

**Positive**:
- Admins gain full add, edit, reorder, and remove control over Service Card bullet items directly in the Home Page Builder without code changes.
- Reuses existing `StringListField` and Page Builder validation plumbing.

**Negative / tradeoffs**:
- Existing `home` rows already stored in PostgreSQL will keep showing hardcoded fallback bullets until an admin edits and saves them (or clicks "Reset to default" on the `coreServices` section).
- The `services` overview page (`/services`) still manages its cards through `/admin/services` and does not share this `features` field.

**Neutral**:
- No database schema migration is required because `Page.sections` is already a JSON column.

## Migration plan

**Strategy**: no migration needed.
**Phases**:
1. Deploy validation, registry, seed defaults, and `CoreServices` fallback logic together in one release.
2. Admins can optionally open `/admin/pages` for `home` and click "Reset to default" on `CoreServices` or edit `Bullet Items` directly to persist custom bullets into PostgreSQL.
**Rollback**: Revert the single release commit; `CoreServices` continues reading existing `Page.sections` JSON safely.
**Risks**: If an admin enters a blank bullet item and clicks Save, validation blocks save until the blank item is filled or removed.
