/**
 * @fileoverview Server side Better Auth session helpers for `/admin` pages, Server Actions, and API routes.
 */

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { AdminRole } from "@/generated/prisma/enums";
import { getAuth } from "./auth";
import { getSafeAdminRedirect } from "./redirect";

/**
 * Error thrown by `requireAdminApi()` when a request lacks an authenticated `ADMIN` session.
 */
export class AdminUnauthorizedError extends Error {
  readonly status = 401;

  constructor(message = "Unauthorized") {
    super(message);
    this.name = "AdminUnauthorizedError";
  }
}

/**
 * Returns the current authenticated admin session or `null` if missing or not `ADMIN`.
 */
export async function getAdminSession() {
  const requestHeaders = await headers();
  const result = await getAuth().api.getSession({
    headers: requestHeaders,
  });

  if (!result || result.user.role !== AdminRole.ADMIN) {
    return null;
  }

  return result;
}

/**
 * Enforces an authenticated `ADMIN` session for protected Server Components and layouts.
 * Redirects unauthenticated requests to `/admin/login?next=...`.
 */
export async function requireAdminSession(nextPath?: string) {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({
    headers: requestHeaders,
  });

  if (!session || session.user.role !== AdminRole.ADMIN) {
    const headerPath = requestHeaders.get("x-pathname");
    const safeNext = getSafeAdminRedirect(nextPath ?? headerPath);
    redirect(`/admin/login?next=${encodeURIComponent(safeNext)}`);
  }

  return session;
}

/**
 * Enforces a fresh PostgreSQL verified `ADMIN` session (bypassing cookie cache)
 * for `/api/admin/*` routes and Server Actions. Throws `AdminUnauthorizedError` instead of redirecting.
 */
export async function requireAdminApi() {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({
    headers: requestHeaders,
    query: {
      disableCookieCache: true,
    },
  });

  if (!session || session.user.role !== AdminRole.ADMIN) {
    throw new AdminUnauthorizedError();
  }

  return session;
}

/**
 * Convenience helper for API Route Handlers to return a 401 JSON response.
 */
export function unauthorizedAdminResponse(message = "Unauthorized") {
  return NextResponse.json({ error: message }, { status: 401 });
}
