# Admin Area (`src/app/admin/`)

This area holds the standalone admin authentication pages, the protected dashboard shell, and the media library UI outside `[locale]` routing.

## Structure & pointers

- Auth routes (`(auth)/login`, `(auth)/forgot-password`, `(auth)/reset-password`): `src/app/admin/(auth)/`
- Dashboard shell & overview: `src/app/admin/(dashboard)/layout.tsx`, `src/app/admin/(dashboard)/page.tsx`
- Shared dashboard components (`AdminShell`, `AdminSidebar`, `AdminTopBar`, `MediaPicker`): `src/app/admin/(dashboard)/components/`
- Media library UI: `src/app/admin/(dashboard)/media/`
- CMS modules (`pages`, `services`, `blog`, `pricing`, `portfolio`, `testimonials`, `leads`): `src/app/admin/(dashboard)/`
- Governing specs: `docs/specs/0003-admin-authentication-dashboard-shell/index.md` through `docs/specs/0011-contact-consultation-leads-inbox.md`

## Conventions

- **Server side session guard**: Every protected layout, page, Server Action, and `/api/admin/*` route must call `requireAdminSession()` or `requireAdminApi()` from `src/lib/auth/session.ts` rather than relying on `src/middleware.ts` cookie presence alone.
- **Standalone routing & SEO**: `/admin` lives outside `src/app/[locale]/` and carries `noindex, nofollow` metadata in `src/app/admin/layout.tsx`.
- **Rate limiting**: Sign in and password reset flows use Better Auth rate limiting (`5` requests per `60` seconds per IP); `/api/admin/media/upload` and `/api/admin/media/import-url` enforce `20` requests per `60` seconds per admin and IP.

_Drafted by /sync from the introducing change, worth a quick human pass._
