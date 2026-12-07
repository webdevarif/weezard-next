# Verify: admin authentication & dashboard shell · spec 0003 · updated 2026-12-08
_Steps derived from spec 0003 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual
- [x] Visit `/admin` while signed out -> redirects to `/admin/login?next=%2Fadmin` -> sign in with seeded admin credentials -> lands on `/admin` -> AC-1, AC-2, AC-6
- [x] Visit `/admin/pages?draft=1` while signed out -> redirects to `/admin/login?next=%2Fadmin%2Fpages%3Fdraft%3D1` -> sign in -> lands on `/admin/pages?draft=1` -> AC-1, AC-2
- [x] Visit `/admin/login?next=//evil.com` or `/admin/login?next=/admin-evil` -> sign in -> redirects safely to `/admin` -> AC-1
- [x] Visit `/admin/login` while already signed in -> redirects immediately to `/admin` -> AC-1
- [x] Submit wrong credentials 6 times within 60 seconds at `/admin/login` -> generic error on attempts 1 to 5 and rate limit message (`429`) on attempt 6 -> AC-5
- [x] Request password reset at `/admin/forgot-password` -> open `/admin/reset-password?error=INVALID_TOKEN` -> shows invalid/expired link state with link back to `/admin/forgot-password` -> AC-4
- [x] On `/admin`, confirm top bar shows signed in admin name & email, overview displays live PostgreSQL counts, sidebar links `/admin/media` through `/admin/leads` render Coming Soon placeholders, and Sign out redirects to `/admin/login` -> AC-3, AC-6, AC-7

## Commands
- [x] `POST /api/auth/sign-up/email` returns a rejection (`disableSignUp: true`) -> AC-2
- [x] `GET /api/auth/ok` returns `200` `{ "ok": true }` and `robots` meta on `/admin/login` includes `noindex, nofollow` -> AC-6
- [x] `npm run lint && npm run check-deps && npm run build` exits with `0` -> AC-1 to AC-7

## Acceptance-criteria coverage
- AC-1 covered by steps 1, 2, 3, 4 · AC-2 covered by steps 1, 2, command 1 · AC-3 covered by step 7 · AC-4 covered by step 6 · AC-5 covered by step 5 · AC-6 covered by steps 1, 7, command 2 · AC-7 covered by step 7
