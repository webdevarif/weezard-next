/**
 * @fileoverview Safe redirect validation for `/admin` authentication flows.
 */

/**
 * Validates a `?next=` redirect target so only internal `/admin` paths are permitted.
 * Blocks open redirects such as `//evil.com`, `/\evil.com`, or `/admin-evil`.
 */
export function getSafeAdminRedirect(nextParam: string | null | undefined): string {
  if (!nextParam) {
    return "/admin";
  }

  try {
    const parsed = new URL(nextParam, "http://localhost");
    if (
      parsed.origin === "http://localhost" &&
      (parsed.pathname === "/admin" || parsed.pathname.startsWith("/admin/"))
    ) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
  } catch {
    // Malformed URL falls back to safe dashboard root
  }

  return "/admin";
}
