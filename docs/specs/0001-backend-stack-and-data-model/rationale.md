# 0001. Rationale: Backend Stack and Core Data Model

## Context

Weezard currently runs as a purely static Next.js 15.1.3 (`React 19`, `TypeScript 5.7`, `Tailwind CSS 3.4`, `next-intl`) marketing site with zero database, authentication, media upload, or email persistence packages installed. The team needs an internal Admin CMS to turn existing marketing pages into reusable templates, turn the 3 service pages (`web-design`, `web-development`, `digital-marketing`) into selectable templates for new services, and manage blogs, pricing, portfolio items, testimonials (manual and Google live sync), and contact/consultation leads.

Key forces shaping this decision:
- **Design preservation**: Existing Tailwind, Framer Motion, and GSAP layouts must render identically once backed by database records.
- **Deployment portability**: The production host is not yet finalized between Vercel (serverless) and a VPS/Docker container, so storage, database, and email choices cannot rely on local container disk or host specific APIs.
- **Single internal team**: Only one admin role is needed for now, with English (`en`) CMS fields first and Portuguese (`pt`) CMS fields deferred.
- **Maintainability**: The team prefers declarative schema management and a unified TypeScript stack without operating separate backend microservices.

## Options considered

### Option 1: Unified Next.js 15 Full Stack Monolith (PostgreSQL + Prisma ORM + Better Auth + Cloudinary + Resend)

Everything runs inside the existing Next.js 15 App Router project using Server Actions for admin mutations and Route Handlers for auth, public lead submission, and Google review sync. PostgreSQL stores relational records and Zod validated JSONB section blocks via Prisma ORM.

**Pros**:
- Single repository and deployment unit with end to end TypeScript types across UI, Server Actions, and Prisma models.
- Declarative `schema.prisma` migrations and ergonomic nested queries speed up CMS development.
- Cloudinary and Resend work identically on both serverless hosts (Vercel) and Docker/VPS containers.

**Cons**:
- Prisma adds a code generation step (`prisma generate`) and a larger runtime footprint than raw SQL builders on serverless functions.
- External SaaS dependencies (Cloudinary, Resend) introduce API keys and usage tiers to manage.

### Option 2: Next.js 15 with Drizzle ORM + UploadThing + SMTP (Nodemailer)

Uses the same Next.js 15 monolith and PostgreSQL database, but swaps Prisma for Drizzle ORM (code first TypeScript tables), Cloudinary for UploadThing, and Resend for direct SMTP via Nodemailer.

**Pros**:
- Drizzle produces a tiny serverless bundle with zero code generation step and transparent SQL queries.
- Nodemailer works with existing hosting or Gmail SMTP credentials without a dedicated email SaaS.

**Cons**:
- UploadThing focuses on raw file uploads and lacks Cloudinary's on the fly image resizing, cropping, and WebP/AVIF transformation pipeline needed for portfolio and blog media.
- Direct SMTP is prone to deliverability issues and port blocks on serverless platforms compared to HTTP email APIs like Resend.
- Less declarative nested write ergonomics than Prisma for complex template/page operations.

### Option 3: Managed BaaS Stack (Supabase Postgres + Supabase Auth + Supabase Storage + Auth.js/S3)

Offloads database, authentication, and file storage to a managed Backend as a Service platform or raw AWS S3 buckets.

**Pros**:
- Provides hosted database, auth, and storage dashboards out of the box with row level security.
- S3 compatible storage avoids image vendor lock in at large scale.

**Cons**:
- Couples authentication and storage tightly to one cloud vendor (or requires wiring pre signed S3 URLs, IAM policies, and a separate image optimization pipeline).
- Overkill for a single internal admin team that prefers portable, self contained Next.js auth and automatic image optimization.

## Rationale

Option 1 fits Weezard's constraints best because it keeps the entire CMS inside the existing Next.js 15 codebase while staying portable across Vercel and VPS deployments `(basis: your AGENTS.md, Next.js 15 App Router stack)`. A monolith with a relational database is the right default for structured CMS entities with strict relationships such as templates to pages, services to service templates, and media references `(basis: relational data integrity over document stores)`.

Although Drizzle ORM offers a smaller serverless footprint, the engineer selected Prisma ORM for its declarative `schema.prisma` workflow and automated migrations, which is a strong fit for Node.js App Router workloads as long as pooled database connections are used `(basis: engineer choice for Prisma ORM)`. Pairing Prisma with Better Auth provides native Prisma adapter support and `httpOnly` cookie sessions without reinventing auth `(basis: OWASP session guidance)`.

Storing page and service sections as Zod validated JSONB blocks inside separate `PageTemplate`/`Page` and `ServiceTemplate`/`Service` tables preserves 100% of existing Tailwind and Framer Motion component designs, while `onDelete: Restrict` prevents accidental deletion of active templates `(basis: runtime schema validation with Zod)`. Cloudinary and Resend remove local disk and SMTP port dependencies, keeping production hosting flexible `(basis: stateless cloud storage and HTTP email APIs)`.

## References

**Project sources**:
- `AGENTS.md` (Next.js 15.1.3, React 19, TypeScript 5.7, Tailwind CSS 3.4, modular architecture conventions)
- `docs/scope/scope.md` (Features `#1` through `#11`, Tracer Bullet approach, Beta workflow tier)
- Installed skills in `.agents/skills/`: `prisma-database-setup`, `prisma-client-api`, `prisma-cli`, `better-auth-best-practices`, `better-auth-security-best-practices`, `email-and-password-best-practices`, `cloudinary-next`, `cloudinary-transformations`, `resend`, `react-email`

**Practices & standards**:
- Relational data integrity with `onDelete: Restrict` for active template references
- OWASP session guidance (`httpOnly` cookies via proven auth library)
- Runtime schema validation at server boundaries using Zod `safeParse`

**Links** (verified during tool discovery):
- Prisma Agent Skills: https://skills.sh/prisma/skills/prisma-database-setup
- Prisma MCP Server: https://mcp.prisma.io/mcp
- Better Auth Agent Skills: https://skills.sh/better-auth/skills/better-auth-best-practices
- Cloudinary Agent Skills: https://skills.sh/cloudinary-devs/skills/cloudinary-next
- Cloudinary Asset Management MCP: https://asset-management.mcp.cloudinary.com/mcp
- Resend Agent Skills: https://skills.sh/resend/resend-skills/resend
