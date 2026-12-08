# Verify: core services card bullet items · spec 0013 · updated 2026-12-08
_Steps derived from spec 0013 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual
- [x] Open `/admin/pages` → edit the Home page → expand `Core Services` → verify each Service Card displays `Bullet Items` with Add Bullet, Edit, Move Up/Down, and Remove controls → AC-1
- [x] Add a blank bullet item and click `Save Changes` → verify an inline validation error appears under that blank item and the request is blocked → AC-1, AC-2
- [x] Fill, reorder, or remove bullets and click `Save Changes` → visit `/en` and `/pt` Home pages → verify the updated bullet list renders on the corresponding Service Card → AC-3, AC-5
- [x] Click `Reset to default` on `Core Services` (after running `npx prisma db seed` if upgrading an existing DB) → verify starter cards prefill with canonical `features` → AC-4
- [x] Verify a saved `home` card with omitted `features` or `features: []` still renders canonical default bullets (for `web-design`, `web-development`, `digital-marketing`) or `customServiceFallbackBullets` (for custom slugs) → AC-3

## Commands
- [x] `npx vitest run src/lib/validation/templates/index.test.ts` → validates optional, trimmed, empty, and blank `features` rejection → AC-2
- [x] `npx vitest run "src/app/admin/(dashboard)/pages/components/PageBuilderForm.test.tsx"` → verifies add/edit/remove/inline validation of `Bullet Items` → AC-1, AC-5
- [x] `npx vitest run "src/app/[locale]/components/sections/core-services/index.test.tsx"` → verifies custom trimmed bullets vs canonical and custom fallback bullets → AC-3
- [x] `npx vitest run src/lib/seed-data/seeders.test.ts` → verifies `PageTemplate` metadata/defaults sync on reseed without overwriting `Page` rows → AC-4

## Acceptance-criteria coverage
- AC-1 covered by `Bullet Items` editor check + `PageBuilderForm.test.tsx` · AC-2 covered by blank bullet validation check + `templates/index.test.ts` · AC-3 covered by `/en` & `/pt` public Home + fallback checks + `core-services/index.test.tsx` · AC-4 covered by `Reset to default` / seeder check + `seeders.test.ts` · AC-5 covered by save + `/en` & `/pt` persistence check + `PageBuilderForm.test.tsx`.
