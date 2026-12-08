# 0013 · Rationale: Editable Bullet Items on Home Core Services Cards

## Context

In `Spec 0005`, the `home` page template gained structured section editing inside `/admin/pages/new` and `/admin/pages/[id]`. Inside `HOME_TEMPLATE_REGISTRY` (`src/lib/cms/page-builder-registry/templates-home.ts`) and `homeSectionsSchema` (`src/lib/validation/templates/page-templates.ts`), the `coreServices` section models `items` as an array of Service Cards with five fields: `slug`, `title`, `description`, `image`, and `href`.

However, the public `CoreServices` component (`src/app/[locale]/components/sections/core-services/index.tsx`) displays a checklist of bullet points inside each card. Because `coreServices.items[]` has no field for those bullets, the component hardcodes six bullets whenever `slug` matches `web-design`, `web-development`, or `digital-marketing`, and falls back to four generic bullets for any other slug. Admins cannot customize, add, edit, or remove those bullet points from the admin panel.

By contrast, the `services` overview page (`src/app/[locale]/(frontend)/services/PageContent.tsx`) builds its service cards from the `Service` collection managed at `/admin/services`, not from `coreServices.items`. Because `Page.sections` is stored as JSON in PostgreSQL, any addition to `homeSectionsSchema` must also remain backward compatible with already seeded `home` pages that do not have bullet lists stored in JSON yet.

## Options considered

### Option 1: Add optional `features` (`stringList`) to `coreServices.items[]` on the Home template
Extend `homeSectionsSchema.coreServices.items[]` with `features: z.array(z.string().trim().min(1)).optional()` and add `{ key: "features", label: "Bullet Items", kind: "stringList", itemLabel: "Bullet" }` to `HOME_TEMPLATE_REGISTRY`. Existing `FieldRenderer` and `StringListField` components already support `stringList` with add, edit, reorder, and remove controls. `CoreServices` checks `override.features?.length` before falling back to hardcoded defaults.

**Pros**:
- Reuses `StringListField` (`src/app/admin/(dashboard)/pages/components/FieldComplexInputs.tsx`) with zero new UI components.
- Requires no Prisma database migration because `Page.sections` is JSON and `features` is optional.
- Keeps existing saved `home` pages working with zero downtime or manual data backfill.

**Cons**:
- Does not expose bullet editing for the `services` overview page (`/services`), which reads cards from `/admin/services` (`Service` model).
- Each bullet is plain text only, without per bullet custom icon selection.

### Option 2: Add object array `{ text, icon }` to both Home and Services templates
Model each bullet as an object with `text` and an icon picker, and mirror the same field onto `SERVICES_TEMPLATE_REGISTRY` and the `Service` model.

**Pros**:
- Supports per bullet icons and unifies Home and Services overview card editing in one pass.

**Cons**:
- Requires a Prisma schema migration on `Service` plus custom icon mapping in `CoreServices`, even though the current UI only renders a single checkmark style per card.
- Adds unnecessary nesting inside `ArrayFieldEditor` for admins.

## Rationale

The Home page UI renders every Service Card bullet with the same checkmark icon in `CoreServices`, so a plain `stringList` matches the visual design without extra icon fields or nested object editors. Because `StringListField` already provides add, edit, move up, move down, and remove buttons, extending `HOME_TEMPLATE_REGISTRY` and `homeSectionsSchema` delivers the complete admin UX in one small change. Making `features` optional with a fallback in `CoreServices` preserves all existing `home` rows in PostgreSQL without requiring a database migration.
