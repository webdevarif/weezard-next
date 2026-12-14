/**
 * @fileoverview Client forgot-password form for `/admin/forgot-password`.
 * Sends reset requests without revealing whether an email exists.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Mail, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const { error } = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: "/admin/reset-password",
      });

      if (error) {
        if (error.status === 429) {
          setErrorMessage(
            "Too many reset requests. Please wait a minute before trying again."
          );
        } else {
          setErrorMessage(
            "Unable to process your reset request right now. Please try again."
          );
        }
        setIsSubmitting(false);
        return;
      }

      setIsSubmitted(true);
      setIsSubmitting(false);
    } catch {
      setErrorMessage("Unable to process your request right now. Please try again.");
      setIsSubmitting(false);
    }
  }

  if (isSubmitted) {
    return (
      <div className="space-y-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
            Check your email
          </h1>
          <p className="text-sm leading-relaxed text-secondary">
            If an admin account exists for <span className="font-medium text-navy">{email.trim()}</span>, we have sent a password reset link. The link expires shortly and can only be used once.
          </p>
        </div>
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue transition-colors hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to sign in</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
          Reset your password
        </h1>
        <p className="text-sm text-secondary">
          Enter your admin email address and we will send you a one time reset link.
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
            htmlFor="admin-forgot-email"
            className="block text-sm font-medium text-navy"
          >
            Email address
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="admin-forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={isSubmitting}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@weezard.com"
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
              <span>Sending reset link...</span>
            </>
          ) : (
            <span>Send reset link</span>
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
