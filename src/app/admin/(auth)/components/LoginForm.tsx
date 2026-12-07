/**
 * @fileoverview Client sign-in form for `/admin/login`.
 * Authenticates via Better Auth email/password and redirects to a validated `/admin` path.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Lock, Mail, AlertCircle } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { getSafeAdminRedirect } from "@/lib/auth/redirect";

interface LoginFormProps {
  nextPath?: string;
}

export default function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const safeDestination = getSafeAdminRedirect(nextPath);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        if (error.status === 429) {
          setErrorMessage(
            "Too many sign-in attempts. Please wait a minute and try again."
          );
        } else {
          setErrorMessage("Invalid email or password. Please try again.");
        }
        setIsSubmitting(false);
        return;
      }

      router.replace(safeDestination);
      router.refresh();
    } catch {
      setErrorMessage("Unable to sign in right now. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
          Sign in to Weezard Admin
        </h1>
        <p className="text-sm text-secondary">
          Enter your team email and password to open the dashboard.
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
            htmlFor="admin-login-email"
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
              id="admin-login-email"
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

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="admin-login-password"
              className="block text-sm font-medium text-navy"
            >
              Password
            </label>
            <Link
              href="/admin/forgot-password"
              className="text-xs font-medium text-blue transition-colors hover:text-navy"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="admin-login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              disabled={isSubmitting}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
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
              <span>Signing in...</span>
            </>
          ) : (
            <span>Sign in</span>
          )}
        </button>
      </form>
    </div>
  );
}
