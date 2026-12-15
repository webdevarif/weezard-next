/**
 * @fileoverview Admin login page (`/admin/login`).
 * Redirects already signed in admins to `/admin` and validates `?next=` targets.
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { getSafeAdminRedirect } from "@/lib/auth/redirect";
import LoginForm from "../components/LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In",
};

interface AdminLoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const session = await getAdminSession();
  const { next } = await searchParams;
  const safeNext = getSafeAdminRedirect(next);

  if (session) {
    redirect(safeNext);
  }

  return <LoginForm nextPath={safeNext} />;
}
