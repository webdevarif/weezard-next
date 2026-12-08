"use client";

/**
 * @fileoverview Author avatar input, live `SafeMediaImage`/initials preview,
 * `MediaPicker` trigger (`defaultFolder="testimonials"`), and Clear action.
 */

import { ImagePlus, X } from "lucide-react";
import AuthorAvatar from "./AuthorAvatar";

export interface TestimonialAvatarFieldProps {
  authorName: string;
  authorAvatarUrl: string;
  error?: string;
  onChange: (nextUrl: string) => void;
  onOpenPicker: () => void;
  onClear: () => void;
}

export default function TestimonialAvatarField({
  authorName,
  authorAvatarUrl,
  error,
  onChange,
  onOpenPicker,
  onClear,
}: TestimonialAvatarFieldProps) {
  return (
    <section className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="font-dm-sans text-base font-bold text-navy">
          Author Avatar
        </h2>
        <p className="text-xs text-secondary">
          Pick an image from the Media Library (testimonials folder) or enter a
          safe <code className="font-mono">https://</code> or{" "}
          <code className="font-mono">/</code> asset URL. Leave blank for
          initials fallback.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <AuthorAvatar
          authorName={authorName}
          avatarUrl={authorAvatarUrl}
          sizeClassName="h-16 w-16 text-base"
          sizes="64px"
        />

        <div className="flex-1 space-y-3">
          <div>
            <label
              htmlFor="testimonial-avatar-url"
              className="mb-1.5 block text-xs font-semibold text-navy"
            >
              Avatar URL
            </label>
            <input
              id="testimonial-avatar-url"
              type="text"
              value={authorAvatarUrl}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://... or /seed-assets/..."
              aria-invalid={Boolean(error)}
              className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            {error && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenPicker}
              className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50"
            >
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              Pick from Media Library
            </button>

            {authorAvatarUrl.trim().length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-secondary hover:bg-slate-100 hover:text-navy"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Clear Avatar
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
