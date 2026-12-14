/**
 * @fileoverview Client Sign Out button for the admin top bar.
 * Clears the Better Auth session cookie, refreshes router state, and redirects to `/admin/login`.
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";

export default function SignOutButton() {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [hasError, setHasError] = useState(false);

  async function handleSignOut() {
    setHasError(false);
    setIsSigningOut(true);

    try {
      const { error } = await authClient.signOut();
      if (error) {
        setHasError(true);
        setIsSigningOut(false);
        return;
      }

      router.replace("/admin/login");
      router.refresh();
    } catch {
      setHasError(true);
      setIsSigningOut(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {hasError ? (
        <span role="alert" className="text-xs font-medium text-red-600">
          Sign out failed
        </span>
      ) : null}

      <button
        type="button"
        onClick={handleSignOut}
        disabled={isSigningOut}
        aria-label="Sign out"
        className="inline-flex items-center gap-2 rounded-lg border border-solid border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue/30 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
      >
        {isSigningOut ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <LogOut className="h-4 w-4 text-secondary" aria-hidden="true" />
        )}
        <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
      </button>
    </div>
  );
}
