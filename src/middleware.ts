/**
 * @fileoverview Root Next.js middleware handling `/admin` route protection and `next-intl` public routing.
 * Excludes `/admin` from locale prefixes, injects `x-pathname`, and performs an optimistic session cookie gate.
 */

import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { getSessionCookie } from "better-auth/cookies";
import { routing } from "./lib/i18n/routing";
import { getSafeAdminRedirect } from "./lib/auth/redirect";

const intlMiddleware = createMiddleware(routing);

const PUBLIC_ADMIN_AUTH_PATHS = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

export default function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const requestHeaders = new Headers(request.headers);
    const currentPath = `${pathname}${search}`;
    requestHeaders.set("x-pathname", currentPath);

    const sessionCookie = getSessionCookie(request);
    const normalizedPath =
      pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const isAuthRoute = PUBLIC_ADMIN_AUTH_PATHS.has(normalizedPath);

    if (!sessionCookie && !isAuthRoute) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", getSafeAdminRedirect(currentPath));
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
