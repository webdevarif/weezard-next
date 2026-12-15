/**
 * @fileoverview Layout wrapper for public `/admin` authentication pages (login, forgot, reset).
 */

import AuthShell from "./components/AuthShell";

export default function AdminAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthShell>{children}</AuthShell>;
}
