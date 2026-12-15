/**
 * @fileoverview Admin forgot-password page (`/admin/forgot-password`).
 */

import type { Metadata } from "next";
import ForgotPasswordForm from "../components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default function AdminForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
