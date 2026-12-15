/**
 * @fileoverview Admin password reset page (`/admin/reset-password`).
 * Reads `?token=` and `?error=` query parameters for one time password reset.
 */

import type { Metadata } from "next";
import ResetPasswordForm from "../components/ResetPasswordForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reset Password",
};

interface AdminResetPasswordPageProps {
  searchParams: Promise<{ token?: string; error?: string }>;
}

export default async function AdminResetPasswordPage({
  searchParams,
}: AdminResetPasswordPageProps) {
  const { token, error } = await searchParams;

  return <ResetPasswordForm token={token} errorCode={error} />;
}
