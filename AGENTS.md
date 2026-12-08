# Weezard Next.js Project Rules & Agent Instructions

These rules apply automatically to all agent interactions in this project workspace.

## 1. Git Workflow Safety
- **STRICT PROHIBITION**: NEVER run `git add .`, `git commit`, `git push`, `git merge`, or `git rebase`.
- Only `git status`, `git diff`, and `git branch` are permitted for checking repository status.
- All staging, committing, and pushing must be left to the user.

## 2. Component Architecture & Modularization
- Break down every section and feature into **small, atomic, single-responsibility component files**.
- Avoid large monolithic files. Each sub-part (e.g. Card, Header, Badge, Button Group) must reside in its own dedicated file.
- Follow the established directory layout:
  - Home sections: `src/app/[locale]/(frontend)/(home)/sections/<section-name>/`
  - Granular section subcomponents: `src/app/[locale]/(frontend)/(home)/sections/<section-name>/components/`
  - Section assets: `src/app/[locale]/(frontend)/(home)/sections/<section-name>/assets/`
  - Shared UI: `@/app/[locale]/components/ui/`
  - Icon library: `src/lib/icons/`
  - Navigation: Use `<Link>` from `@/lib/i18n/routing`

## 3. Code Cleanliness & Documentation
- Maintain a clean, readable, professional codebase.
- **Mandatory comments**: Every component file must include top-level documentation and meaningful comments on layouts, animations, and responsive logic.
- Follow existing Tailwind tokens (`text-navy`, `text-blue`, `text-secondary`, `font-dm-sans`, `font-manrope`, etc.).

## 4. Review & Approval Protocol
- **Always provide a detailed plan first**: Before making any significant code changes, present the step-by-step plan to the user.
- **Wait for explicit approval**: Do not write application code until the user has reviewed and approved the plan.

## 5. Figma Pixel-Perfect Clone Standards
- Match exact typography sizes, line heights, font weights (`dm-sans`, `manrope`).
- Match exact padding, gap, border-radius, shadows, and gradient fills.
- Support both desktop (1440px / 1280px / 1024px) and mobile (< 768px) responsive layouts.

## Stack

- **Language / Runtime**: TypeScript 5.7, React 19, Node.js
- **Framework**: Next.js 15.1.3 (App Router) with `next-intl` (`en`, `pt`)
- **Key dependencies**: Tailwind CSS 3.4, Radix UI, Framer Motion, GSAP, Lenis
- **Package manager**: npm

## Build approach

Tracer Bullet (vertical slices; each feature built end to end through every layer, working).

## Commands

```bash
# Install
npm install

# Dev server
npm run dev

# Build (runs scripts/check-deps.js via prebuild)
npm run build

# Lint and dependency check
npm run lint
npm run check-deps

# Unit tests and Cloudinary seed
npx vitest run
npm run seed:cloudinary
```

## Specs

Stored in `docs/specs/`. Format: `docs/specs/NNNN-title.md`.

## Agent skills

- [vitest](.agents/skills/vitest/): `antfu/skills`, Vitest unit and integration testing conventions
- [react-testing](.agents/skills/react-testing/): `affaan-m/ecc`, React component testing patterns
- [react-testing-library](.agents/skills/react-testing-library/): `itechmeat/llm-code`, React Testing Library user centric queries and async assertions
- [javascript-testing-patterns](.agents/skills/javascript-testing-patterns/): `wshobson/agents`, JavaScript and TypeScript testing patterns

## Context files

- Design system: build all UI to `design.md` (art direction and the maximalist product bar); token values live in CSS.
- [src/lib/media/AGENTS.md](src/lib/media/AGENTS.md): Media library validation, Cloudinary upload/deletion, and safe public rendering
- [src/lib/cms/AGENTS.md](src/lib/cms/AGENTS.md): CMS public readers, template registries, adapters, slug guards, and revalidation
- [src/app/admin/AGENTS.md](src/app/admin/AGENTS.md): Admin authentication pages, protected dashboard shell, and CMS management UI
- [src/app/api/AGENTS.md](src/app/api/AGENTS.md): Public lead endpoint, Better Auth handler, and protected admin REST routes
- [prisma/AGENTS.md](prisma/AGENTS.md): PostgreSQL schema, Prisma 7 migrations, and non destructive content seeding

