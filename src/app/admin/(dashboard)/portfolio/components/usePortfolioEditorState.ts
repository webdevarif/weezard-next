"use client";

/**
 * @fileoverview Custom hook encapsulating form state, auto-slug, MediaPicker targeting
 * (`thumbnail` and `gallery`), ordered deliverables/metrics/gallery editing, validation,
 * and API mutations for `PortfolioEditorForm`.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PortfolioItemDetailDto } from "@/lib/validation/portfolio";
import type { MediaAssetDto } from "../../media/types";
import {
  deletePortfolioItemRequest,
  parsePortfolioTagsInput,
  savePortfolioItemRequest,
  suggestPortfolioSlug,
  validatePortfolioEditorForm,
} from "./portfolio-editor-validation";
import {
  createInitialPortfolioFormValues,
  createPortfolioDraftKey,
  type PortfolioEditorFormValues,
  type PortfolioFieldErrors,
  type PortfolioMediaPickerTarget,
} from "./types";

export interface UsePortfolioEditorStateArgs {
  mode: "create" | "edit";
  initialItem?: PortfolioItemDetailDto;
  nextSortOrder?: number;
}

export function usePortfolioEditorState({
  mode,
  initialItem,
  nextSortOrder = 0,
}: UsePortfolioEditorStateArgs) {
  const router = useRouter();

  const [values, setValues] = useState<PortfolioEditorFormValues>(() =>
    createInitialPortfolioFormValues(initialItem, nextSortOrder)
  );
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [isDirty, setIsDirty] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<PortfolioFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [mediaPickerTarget, setMediaPickerTarget] =
    useState<PortfolioMediaPickerTarget | null>(null);

  function clearFieldError(...keys: string[]) {
    setFieldErrors((prev) => {
      const hasAny = keys.some((key) => Boolean(prev[key]));
      if (!hasAny) return prev;
      const next = { ...prev };
      for (const key of keys) {
        delete next[key];
      }
      return next;
    });
  }

  function clearErrorsWithPrefix(prefix: string) {
    setFieldErrors((prev) => {
      const matching = Object.keys(prev).filter(
        (key) => key === prefix || key.startsWith(`${prefix}.`)
      );
      if (matching.length === 0) return prev;
      const next = { ...prev };
      for (const key of matching) {
        delete next[key];
      }
      return next;
    });
  }

  function markDirty() {
    setIsDirty(true);
    setStatusMessage(null);
  }

  function setField<K extends keyof PortfolioEditorFormValues>(
    field: K,
    nextValue: PortfolioEditorFormValues[K],
    errorKey?: string
  ) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    markDirty();
    clearFieldError(errorKey ?? String(field));
  }

  function handleTitleChange(nextTitle: string) {
    setValues((prev) => ({
      ...prev,
      title: nextTitle,
      slug:
        mode === "create" && !slugTouched
          ? suggestPortfolioSlug(nextTitle)
          : prev.slug,
    }));
    markDirty();
    clearFieldError("title", ...(mode === "create" && !slugTouched ? ["slug"] : []));
  }

  function handleSlugChange(nextSlug: string) {
    setSlugTouched(true);
    setValues((prev) => ({ ...prev, slug: nextSlug }));
    markDirty();
    clearFieldError("slug");
  }

  function handleAddTagsFromInput(rawInput: string) {
    setValues((prev) => ({
      ...prev,
      tags: parsePortfolioTagsInput(rawInput, prev.tags),
    }));
    markDirty();
    clearFieldError("tags");
  }

  function handleRemoveTag(tagToRemove: string) {
    setValues((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
    markDirty();
    clearFieldError("tags");
  }

  function openThumbnailMediaPicker() {
    setMediaPickerTarget({ type: "thumbnail" });
    setMediaPickerOpen(true);
  }

  function openGalleryMediaPicker() {
    setMediaPickerTarget({ type: "gallery" });
    setMediaPickerOpen(true);
  }

  function handleClearThumbnail() {
    setValues((prev) => ({
      ...prev,
      thumbnailId: null,
      thumbnail: null,
    }));
    markDirty();
    clearFieldError("thumbnailId");
  }

  function handleMediaPicked(asset: MediaAssetDto) {
    const target = mediaPickerTarget;
    setMediaPickerTarget(null);
    if (!target) return;

    const thumbnailDto = {
      id: asset.id,
      secureUrl: asset.secureUrl,
      altText: asset.altText,
      filename: asset.filename,
      mimeType: asset.mimeType,
      width: asset.width,
      height: asset.height,
    };

    if (target.type === "thumbnail") {
      setValues((prev) => ({
        ...prev,
        thumbnailId: asset.id,
        thumbnail: thumbnailDto,
      }));
      markDirty();
      clearFieldError("thumbnailId");
      return;
    }

    setValues((prev) => ({
      ...prev,
      gallery: [
        ...prev.gallery,
        {
          localKey: createPortfolioDraftKey("gallery"),
          mediaAssetId: asset.id,
          mediaAsset: thumbnailDto,
          altText: asset.altText ?? "",
          caption: "",
        },
      ],
    }));
    markDirty();
    clearErrorsWithPrefix("gallery");
  }

  function handleUpdateGalleryItem(
    index: number,
    patch: Partial<{ altText: string; caption: string }>
  ) {
    setValues((prev) => ({
      ...prev,
      gallery: prev.gallery.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item
      ),
    }));
    markDirty();
    clearErrorsWithPrefix(`gallery.${index}`);
  }

  function handleMoveGalleryItem(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    setValues((prev) => {
      if (targetIndex < 0 || targetIndex >= prev.gallery.length) return prev;
      const nextGallery = [...prev.gallery];
      const [moved] = nextGallery.splice(index, 1);
      nextGallery.splice(targetIndex, 0, moved);
      return { ...prev, gallery: nextGallery };
    });
    markDirty();
    clearErrorsWithPrefix("gallery");
  }

  function handleRemoveGalleryItem(index: number) {
    setValues((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, idx) => idx !== index),
    }));
    markDirty();
    clearErrorsWithPrefix("gallery");
  }

  function handleAddDeliverable() {
    setValues((prev) => ({
      ...prev,
      deliverables: [...prev.deliverables, ""],
    }));
    markDirty();
    clearErrorsWithPrefix("caseStudy.deliverables");
  }

  function handleUpdateDeliverable(index: number, nextValue: string) {
    setValues((prev) => ({
      ...prev,
      deliverables: prev.deliverables.map((item, idx) =>
        idx === index ? nextValue : item
      ),
    }));
    markDirty();
    clearFieldError(`caseStudy.deliverables.${index}`, "caseStudy.deliverables");
  }

  function handleMoveDeliverable(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    setValues((prev) => {
      if (targetIndex < 0 || targetIndex >= prev.deliverables.length) return prev;
      const next = [...prev.deliverables];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, deliverables: next };
    });
    markDirty();
    clearErrorsWithPrefix("caseStudy.deliverables");
  }

  function handleRemoveDeliverable(index: number) {
    setValues((prev) => ({
      ...prev,
      deliverables: prev.deliverables.filter((_, idx) => idx !== index),
    }));
    markDirty();
    clearErrorsWithPrefix("caseStudy.deliverables");
  }

  function handleAddMetric() {
    setValues((prev) => ({
      ...prev,
      metrics: [
        ...prev.metrics,
        {
          localKey: createPortfolioDraftKey("metric"),
          label: "",
          value: "",
        },
      ],
    }));
    markDirty();
    clearErrorsWithPrefix("caseStudy.metrics");
  }

  function handleUpdateMetric(
    index: number,
    patch: Partial<{ label: string; value: string }>
  ) {
    setValues((prev) => ({
      ...prev,
      metrics: prev.metrics.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item
      ),
    }));
    markDirty();
    clearErrorsWithPrefix(`caseStudy.metrics.${index}`);
  }

  function handleMoveMetric(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    setValues((prev) => {
      if (targetIndex < 0 || targetIndex >= prev.metrics.length) return prev;
      const next = [...prev.metrics];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, metrics: next };
    });
    markDirty();
    clearErrorsWithPrefix("caseStudy.metrics");
  }

  function handleRemoveMetric(index: number) {
    setValues((prev) => ({
      ...prev,
      metrics: prev.metrics.filter((_, idx) => idx !== index),
    }));
    markDirty();
    clearErrorsWithPrefix("caseStudy.metrics");
  }

  async function handleSubmit(
    overrideStatus?: PortfolioEditorFormValues["status"]
  ) {
    const candidateValues: PortfolioEditorFormValues = {
      ...values,
      status: overrideStatus ?? values.status,
    };

    setFormError(null);
    setStatusMessage(null);

    const validation = validatePortfolioEditorForm(candidateValues);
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
      const result = await savePortfolioItemRequest(
        mode,
        initialItem?.id,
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
        router.push(`/admin/portfolio/${result.item.id}`);
        router.refresh();
        return;
      }

      setValues(createInitialPortfolioFormValues(result.item));
      setIsDirty(false);
      setStatusMessage("Portfolio project changes saved.");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Failed to save portfolio project."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteItem() {
    if (mode !== "edit" || !initialItem) return;
    setIsDeleting(true);
    setFormError(null);
    try {
      await deletePortfolioItemRequest(initialItem.id);
      router.push("/admin/portfolio");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Failed to delete portfolio project."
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
    mediaPickerOpen,
    setMediaPickerOpen,
    setConfirmDelete,
    setField,
    handleTitleChange,
    handleSlugChange,
    handleAddTagsFromInput,
    handleRemoveTag,
    openThumbnailMediaPicker,
    openGalleryMediaPicker,
    handleClearThumbnail,
    handleMediaPicked,
    handleUpdateGalleryItem,
    handleMoveGalleryItem,
    handleRemoveGalleryItem,
    handleAddDeliverable,
    handleUpdateDeliverable,
    handleMoveDeliverable,
    handleRemoveDeliverable,
    handleAddMetric,
    handleUpdateMetric,
    handleMoveMetric,
    handleRemoveMetric,
    handleSubmit,
    handleDeleteItem,
  };
}
