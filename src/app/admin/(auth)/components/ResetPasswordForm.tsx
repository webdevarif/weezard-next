/**
 * @fileoverview Client password reset form for `/admin/reset-password`.
 * Handles `?token=` submission, minimum 8 character validation, and `?error=INVALID_TOKEN`.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Lock, AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";

interface ResetPasswordFormProps {
  token?: string;
  errorCode?: string;
}

export default function ResetPasswordForm({
  token,
  errorCode,
}: ResetPasswordFormProps) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isInvalidOrExpired = errorCode === "INVALID_TOKEN" || !token;

  if (isInvalidOrExpired) {
    return (
      <div className="space-y-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
            Reset link is invalid or expired
          </h1>
          <p className="text-sm leading-relaxed text-secondary">
            This password reset link has expired or has already been used. Request a fresh link to continue.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/admin/forgot-password"
            className="inline-flex items-center justify-center rounded-lg bg-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-navy"
          >
            Request new reset link
          </Link>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary transition-colors hover:text-navy"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to sign in</span>
          </Link>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="space-y-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
            Password updated
          </h1>
          <p className="text-sm leading-relaxed text-secondary">
            Your password has been reset. You can now sign in with your new credentials.
          </p>
        </div>
        <Link
          href="/admin/login"
          className="inline-flex items-center justify-center rounded-lg bg-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-navy"
        >
          Go to sign in
        </Link>
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (newPassword.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await authClient.resetPassword({
        newPassword,
        token,
      });

      if (error) {
        setErrorMessage(
          error.message || "This reset link is invalid or expired. Please request a new one."
        );
        setIsSubmitting(false);
        return;
      }

      setIsSuccess(true);
      setIsSubmitting(false);
    } catch {
      setErrorMessage("Unable to reset password right now. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
          Set a new password
        </h1>
        <p className="text-sm text-secondary">
          Choose a strong password of at least 8 characters for your admin account.
        </p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-lg border border-solid border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="admin-reset-password"
            className="block text-sm font-medium text-navy"
          >
            New password
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="admin-reset-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              disabled={isSubmitting}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-lg border border-solid border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-navy placeholder:text-slate-400 focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/20 disabled:cursor-not-allowed disabled:bg-slate-50"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="admin-reset-confirm"
            className="block text-sm font-medium text-navy"
          >
            Confirm new password
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="admin-reset-confirm"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              disabled={isSubmitting}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Re-enter your new password"
              className="w-full rounded-lg border border-solid border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-navy placeholder:text-slate-400 focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/20 disabled:cursor-not-allowed disabled:bg-slate-50"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-navy focus:outline-none focus:ring-2 focus:ring-blue/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Updating password...</span>
            </>
          ) : (
            <span>Update password</span>
          )}
        </button>
      </form>

      <Link
        href="/admin/login"
        className="inline-flex items-center gap-2 text-sm font-medium text-secondary transition-colors hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to sign in</span>
      </Link>
    </div>
  );
}
