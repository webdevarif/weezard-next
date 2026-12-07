/**
 * @fileoverview Protected dashboard layout enforcing server side `requireAdminSession()`.
 */

import { requireAdminSession } from "@/lib/auth/session";
import AdminShell from "./components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();

  return (
    <AdminShell
      user={{
        name: session.user.name,
        email: session.user.email,
      }}
    >
      {children}
    </AdminShell>
  );
}
