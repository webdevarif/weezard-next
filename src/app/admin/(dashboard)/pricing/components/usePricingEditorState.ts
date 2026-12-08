"use client";

/**
 * @fileoverview Custom hook encapsulating form state, auto-slug, currency/price fields,
 * ordered features list management, validation, and API mutations for `PricingEditorForm`.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PricingPlanDto, PublishStatusDto } from "@/lib/validation/pricing";
import {
  deletePricingPlanRequest,
  savePricingPlanRequest,
  suggestPricingSlug,
  validatePricingEditorForm,
} from "./pricing-editor-validation";
import {
  createInitialPricingFormValues,
  type PricingEditorFormValues,
  type PricingFieldErrors,
} from "./types";

export interface UsePricingEditorStateArgs {
  mode: "create" | "edit";
  initialPlan?: PricingPlanDto;
  nextSortOrder?: number;
}

const FIELD_TO_ERROR_KEY: Partial<Record<keyof PricingEditorFormValues, string>> = {
  monthlyPriceInput: "monthlyCents",
  yearlyPriceInput: "yearlyCents",
  sortOrderInput: "sortOrder",
};

export function usePricingEditorState({
  mode,
  initialPlan,
  nextSortOrder = 0,
}: UsePricingEditorStateArgs) {
  const router = useRouter();

  const [values, setValues] = useState<PricingEditorFormValues>(() =>
    createInitialPricingFormValues(initialPlan, nextSortOrder)
  );
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [isDirty, setIsDirty] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<PricingFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  function markDirty() {
    setIsDirty(true);
    setStatusMessage(null);
  }

  function clearFieldError(key: string) {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function clearFeatureErrors() {
    setFieldErrors((prev) => {
      const hasMatch = Object.keys(prev).some(
        (key) => key === "features" || key.startsWith("features.")
      );
      if (!hasMatch) return prev;
      const next = { ...prev };
      for (const key of Object.keys(next)) {
        if (key === "features" || key.startsWith("features.")) {
          delete next[key];
        }
      }
      return next;
    });
  }

  function setField<K extends keyof PricingEditorFormValues>(
    field: K,
    value: PricingEditorFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    markDirty();
    clearFieldError(FIELD_TO_ERROR_KEY[field] ?? String(field));
  }

  function handleNameChange(nextName: string) {
    setValues((prev) => ({
      ...prev,
      name: nextName,
      slug:
        mode === "create" && !slugTouched
          ? suggestPricingSlug(nextName)
          : prev.slug,
    }));
    markDirty();
    clearFieldError("name");
    if (mode === "create" && !slugTouched) {
      clearFieldError("slug");
    }
  }

  function handleSlugChange(nextSlug: string) {
    setSlugTouched(true);
    setValues((prev) => ({ ...prev, slug: nextSlug }));
    markDirty();
    clearFieldError("slug");
  }

  function handleAddFeature() {
    if (values.features.length >= 30) return;
    setValues((prev) => ({ ...prev, features: [...prev.features, ""] }));
    markDirty();
    clearFieldError("features");
  }

  function handleUpdateFeature(index: number, text: string) {
    setValues((prev) => ({
      ...prev,
      features: prev.features.map((item, idx) =>
        idx === index ? text : item
      ),
    }));
    markDirty();
    clearFieldError("features");
    clearFieldError(`features.${index}`);
  }

  function handleMoveFeature(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= values.features.length) return;
    setValues((prev) => {
      const next = [...prev.features];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, features: next };
    });
    markDirty();
    clearFeatureErrors();
  }

  function handleRemoveFeature(index: number) {
    if (values.features.length <= 1) return;
    setValues((prev) => ({
      ...prev,
      features: prev.features.filter((_, idx) => idx !== index),
    }));
    markDirty();
    clearFeatureErrors();
  }

  async function handleSubmit(overrideStatus?: PublishStatusDto) {
    const effectiveValues: PricingEditorFormValues = overrideStatus
      ? { ...values, status: overrideStatus }
      : values;

    setFormError(null);
    setStatusMessage(null);

    const validation = validatePricingEditorForm(effectiveValues);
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
      const result = await savePricingPlanRequest(
        mode,
        initialPlan?.id,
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
        router.push(`/admin/pricing/${result.item.id}`);
        router.refresh();
        return;
      }

      setValues(createInitialPricingFormValues(result.item));
      setIsDirty(false);
      setStatusMessage("Pricing plan changes saved.");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Failed to save pricing plan."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeletePlan() {
    if (mode !== "edit" || !initialPlan) return;
    setIsDeleting(true);
    setFormError(null);
    try {
      await deletePricingPlanRequest(initialPlan.id);
      router.push("/admin/pricing");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Failed to delete pricing plan."
      );
      setIsDeleting(false);
    }
  }

  return {
    values,
    isDirty,
    fieldErrors,
    formError,
    statusMessage,
    isSaving,
    confirmDelete,
    isDeleting,
    setConfirmDelete,
    setField,
    handleNameChange,
    handleSlugChange,
    handleAddFeature,
    handleUpdateFeature,
    handleMoveFeature,
    handleRemoveFeature,
    handleSubmit,
    handleDeletePlan,
  };
}
