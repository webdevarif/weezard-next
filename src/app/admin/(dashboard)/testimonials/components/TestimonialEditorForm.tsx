"use client";

/**
 * @fileoverview Create and edit form for `/admin/testimonials/new` and `/admin/testimonials/[id]`.
 * Manages author details, category (`TESTIMONIAL_CATEGORIES`), rating (`1`..`5` in `0.5` steps),
 * quote, `authorAvatarUrl` via `MediaPicker` (`defaultFolder="testimonials"`), moderation status,
 * `isFeatured`, `sortOrder`, read-only Google provenance on existing `GOOGLE` rows, and delete confirmation.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, Trash2 } from "lucide-react";
import { TESTIMONIAL_CATEGORIES } from "@/lib/validation/cms";
import type {
  TestimonialDto,
  TestimonialStatusDto,
} from "@/lib/validation/testimonials";
import MediaPicker from "../../components/MediaPicker";
import type { MediaAssetDto } from "../../media/types";
import TestimonialAvatarField from "./TestimonialAvatarField";
import TestimonialEditorHeader from "./TestimonialEditorHeader";
import TestimonialGoogleProvenance from "./TestimonialGoogleProvenance";
import {
  deleteTestimonialRequest,
  saveTestimonialRequest,
  validateTestimonialEditorForm,
} from "./testimonial-validation";
import {
  createInitialTestimonialFormValues,
  type TestimonialEditorFormValues,
  type TestimonialFieldErrors,
} from "./types";

export interface TestimonialEditorFormProps {
  mode: "create" | "edit";
  initialTestimonial?: TestimonialDto;
  nextSortOrder?: number;
}

export default function TestimonialEditorForm({
  mode,
  initialTestimonial,
  nextSortOrder = 0,
}: TestimonialEditorFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<TestimonialEditorFormValues>(() =>
    createInitialTestimonialFormValues(initialTestimonial, nextSortOrder)
  );
  const [isDirty, setIsDirty] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<TestimonialFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  function setField<K extends keyof TestimonialEditorFormValues>(
    field: K,
    nextValue: TestimonialEditorFormValues[K],
    errorKey?: string
  ) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setIsDirty(true);
    setStatusMessage(null);
    const keyToClear = errorKey ?? String(field);
    setFieldErrors((prev) => {
      if (!prev[keyToClear]) return prev;
      const next = { ...prev };
      delete next[keyToClear];
      return next;
    });
  }

  function handleMediaPicked(asset: MediaAssetDto) {
    setField("authorAvatarUrl", asset.secureUrl);
  }

  async function handleSubmit() {
    setFormError(null);
    setStatusMessage(null);

    const validation = validateTestimonialEditorForm(values);
    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      setFormError(
        "Please fix the highlighted validation issues before saving."
      );
      return;
    }

    setFieldErrors({});
    setIsSaving(true);

    try {
      const result = await saveTestimonialRequest(
        mode,
        initialTestimonial?.id,
        validation.payload
      );

      if (!result.ok) {
        if (Object.keys(result.fieldErrors).length > 0) {
          setFieldErrors(result.fieldErrors);
        }
        setFormError(result.message);
        return;
      }

      if (mode === "create") {
        router.push("/admin/testimonials");
        router.refresh();
        return;
      }

      setValues(createInitialTestimonialFormValues(result.item));
      setIsDirty(false);
      setStatusMessage("Testimonial changes saved.");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Failed to save testimonial."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (mode !== "edit" || !initialTestimonial) return;
    setIsDeleting(true);
    setFormError(null);
    try {
      await deleteTestimonialRequest(initialTestimonial.id);
      router.push("/admin/testimonials");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Failed to delete testimonial."
      );
      setIsDeleting(false);
    }
  }

  const parsedRating = Number(values.rating);
  const displayRating = Number.isFinite(parsedRating) ? parsedRating : 5;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSubmit();
      }}
      className="space-y-6 pb-12"
      noValidate
    >
      <TestimonialEditorHeader
        mode={mode}
        authorName={initialTestimonial?.authorName}
        currentStatus={values.status}
        isDirty={isDirty}
        isSaving={isSaving}
        isDeleting={isDeleting}
        formError={formError}
        statusMessage={statusMessage}
        onSave={() => void handleSubmit()}
      />

      {mode === "edit" && initialTestimonial?.source === "GOOGLE" && (
        <TestimonialGoogleProvenance testimonial={initialTestimonial} />
      )}

      {/* Reviewer & Content Details */}
      <section className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="font-dm-sans text-base font-bold text-navy">
            Testimonial Details
          </h2>
          <p className="text-xs text-secondary">
            Reviewer attribution, service category, rating, quote, and display
            moderation flags.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="testimonial-author-name"
              className="mb-1.5 block text-xs font-semibold text-navy"
            >
              Author Name <span className="text-red-600">*</span>
            </label>
            <input
              id="testimonial-author-name"
              type="text"
              value={values.authorName}
              onChange={(e) => setField("authorName", e.target.value)}
              placeholder="e.g., Sarah Jenkins"
              aria-invalid={Boolean(fieldErrors.authorName)}
              className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            {fieldErrors.authorName && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.authorName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="testimonial-author-role"
              className="mb-1.5 block text-xs font-semibold text-navy"
            >
              Author Role
            </label>
            <input
              id="testimonial-author-role"
              type="text"
              value={values.authorRole}
              onChange={(e) => setField("authorRole", e.target.value)}
              placeholder="e.g., VP of Marketing"
              aria-invalid={Boolean(fieldErrors.authorRole)}
              className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            {fieldErrors.authorRole && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.authorRole}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="testimonial-company-name"
              className="mb-1.5 block text-xs font-semibold text-navy"
            >
              Company Name
            </label>
            <input
              id="testimonial-company-name"
              type="text"
              value={values.companyName}
              onChange={(e) => setField("companyName", e.target.value)}
              placeholder="e.g., Acme Corp"
              aria-invalid={Boolean(fieldErrors.companyName)}
              className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            {fieldErrors.companyName && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.companyName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="testimonial-category"
              className="mb-1.5 block text-xs font-semibold text-navy"
            >
              Category <span className="text-red-600">*</span>
            </label>
            <select
              id="testimonial-category"
              value={values.category}
              onChange={(e) =>
                setField(
                  "category",
                  e.target.value as TestimonialEditorFormValues["category"]
                )
              }
              aria-invalid={Boolean(fieldErrors.category)}
              className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              {TESTIMONIAL_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {fieldErrors.category && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.category}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="testimonial-rating"
              className="mb-1.5 block text-xs font-semibold text-navy"
            >
              Rating (1 to 5, in 0.5 steps)
            </label>
            <div className="flex items-center gap-3">
              <input
                id="testimonial-rating"
                type="number"
                min={1}
                max={5}
                step={0.5}
                value={values.rating}
                onChange={(e) => setField("rating", e.target.value)}
                aria-invalid={Boolean(fieldErrors.rating)}
                className="w-28 rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
              />
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy">
                <Star
                  className="h-4 w-4 fill-amber-400 text-amber-400"
                  aria-hidden="true"
                />
                {Math.min(5, Math.max(1, displayRating)).toFixed(1)} / 5.0
              </span>
            </div>
            {fieldErrors.rating && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.rating}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="testimonial-status"
              className="mb-1.5 block text-xs font-semibold text-navy"
            >
              Moderation Status
            </label>
            <select
              id="testimonial-status"
              value={values.status}
              onChange={(e) =>
                setField("status", e.target.value as TestimonialStatusDto)
              }
              aria-invalid={Boolean(fieldErrors.status)}
              className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              <option value="APPROVED">Approved</option>
              <option value="PENDING">Pending</option>
              <option value="HIDDEN">Hidden</option>
            </select>
            {fieldErrors.status && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.status}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="testimonial-sort-order"
              className="mb-1.5 block text-xs font-semibold text-navy"
            >
              Sort Order (optional)
            </label>
            <input
              id="testimonial-sort-order"
              type="number"
              min={0}
              step={1}
              value={values.sortOrderInput}
              onChange={(e) =>
                setField("sortOrderInput", e.target.value, "sortOrder")
              }
              aria-invalid={Boolean(fieldErrors.sortOrder)}
              className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            {fieldErrors.sortOrder && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.sortOrder}
              </p>
            )}
          </div>

          <div className="flex items-end pb-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-navy">
              <input
                id="testimonial-is-featured"
                type="checkbox"
                checked={values.isFeatured}
                onChange={(e) => setField("isFeatured", e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue focus:ring-blue"
              />
              Feature on Home Carousel
            </label>
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="testimonial-quote"
            className="mb-1.5 block text-xs font-semibold text-navy"
          >
            Quote <span className="text-red-600">*</span>
          </label>
          <textarea
            id="testimonial-quote"
            rows={5}
            value={values.quote}
            onChange={(e) => setField("quote", e.target.value)}
            placeholder="Write the client testimonial quote..."
            aria-invalid={Boolean(fieldErrors.quote)}
            className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
          {fieldErrors.quote && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {fieldErrors.quote}
            </p>
          )}
        </div>
      </section>

      <TestimonialAvatarField
        authorName={values.authorName}
        authorAvatarUrl={values.authorAvatarUrl}
        error={fieldErrors.authorAvatarUrl}
        onChange={(nextUrl) => setField("authorAvatarUrl", nextUrl)}
        onOpenPicker={() => setMediaPickerOpen(true)}
        onClear={() => setField("authorAvatarUrl", "")}
      />

      {mode === "edit" && (
        <section className="rounded-xl border border-solid border-red-200 bg-red-50/40 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-dm-sans text-sm font-bold text-red-900">
                Delete Testimonial
              </h2>
              <p className="text-xs text-red-700">
                Permanently removes this testimonial from the database and
                public site.
              </p>
            </div>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete Testimonial
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => void handleDelete()}
                  className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {isDeleting ? "Deleting..." : "Confirm Delete"}
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-solid border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      <MediaPicker
        open={mediaPickerOpen}
        onOpenChange={setMediaPickerOpen}
        defaultFolder="testimonials"
        onSelect={handleMediaPicked}
      />
    </form>
  );
}
