# CMS Domain Layer (`src/lib/cms/`)

This area holds the public database readers, template builder registries, component adapters, slug guards, and locale revalidation helpers.

## Structure & pointers

- Public readers with static seed fallback: `src/lib/cms/public-readers.ts`
- Page & service template registries: `src/lib/cms/page-builder-registry/`, `src/lib/cms/service-builder-registry/`
- Component prop adapters: `src/lib/cms/page-adapters.ts`, `src/lib/cms/service-adapters.ts`
- Slug guards & domain helpers: `src/lib/cms/*-slugs.ts`, `src/lib/cms/blog-read-time.ts`, `src/lib/cms/blog-toc.ts`, `src/lib/cms/pricing-format.ts`
- Locale revalidation helpers: `src/lib/cms/*-revalidate.ts`
- Google Places reviews client: `src/lib/cms/google-places.ts`
- Governing specs: `docs/specs/0005-page-templates-custom-page-builder.md` through `docs/specs/0010-testimonials-google-reviews-sync.md`

## Conventions

- **Validated reads with static fallback**: Public readers in `src/lib/cms/public-readers.ts` validate database JSON sections and records with Zod (`safeParse`) before returning them, falling back to `src/lib/seed-data/` when the database is unavailable or unseeded.
- **Locale aware revalidation**: Admin mutations call `src/lib/cms/*-revalidate.ts` so both `en` and `pt` public routes update together.

_Drafted by /sync from the introducing change, worth a quick human pass._
