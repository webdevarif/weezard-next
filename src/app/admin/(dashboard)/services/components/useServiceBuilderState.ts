"use client";

/**
 * @fileoverview Custom hook encapsulating state, validation, and API actions for `ServiceBuilderForm`.
 */

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  deepCloneJson,
  getOrderedServiceSectionDescriptors,
} from "@/lib/cms/service-builder-registry";
import { isSystemServiceSlug } from "@/lib/cms/service-slugs";
import type {
  PublishStatusDto,
  ServiceDetailDto,
  ServiceHeroImageDto,
  ServiceTemplateDto,
} from "@/lib/validation/services";
import type { MediaAssetDto } from "../../media/types";
import {
  clearSectionFieldErrors,
  collectSectionKeysWithErrors,
  deleteServiceRequest,
  saveServiceRequest,
  validateServiceBuilderForm,
} from "./service-builder-validation";
import { slugifyTitle, type MediaPickerCallback } from "./types";

export function useServiceBuilderState({
  mode,
  templates,
  initialService,
}: {
  mode: "create" | "edit";
  templates: ServiceTemplateDto[];
  initialService?: ServiceDetailDto;
}) {
  const router = useRouter();
  const initialTemplate =
    templates.find((t) => t.id === initialService?.templateId) ?? templates[0];

  const [selectedTemplateId, setSelectedTemplateId] = useState(initialTemplate?.id ?? "");
  const [title, setTitle] = useState(initialService?.title ?? "");
  const [slug, setSlug] = useState(initialService?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [shortDescription, setShortDescription] = useState(initialService?.shortDescription ?? "");
  const [status, setStatus] = useState<PublishStatusDto>(initialService?.status ?? "DRAFT");
  const [sortOrder, setSortOrder] = useState<number>(initialService?.sortOrder ?? 0);
  const [heroImageId, setHeroImageId] = useState<string | null>(initialService?.heroImageId ?? null);
  const [heroImagePreview, setHeroImagePreview] = useState<ServiceHeroImageDto | null>(
    initialService?.heroImage ?? null
  );
  const [seoTitle, setSeoTitle] = useState(initialService?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initialService?.seoDescription ?? "");
  const [sections, setSections] = useState<Record<string, unknown>>(() =>
    mode === "edit" && initialService
      ? deepCloneJson(initialService.sections)
      : deepCloneJson(initialTemplate?.defaultSections ?? {})
  );
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() => {
    const ordered = initialTemplate
      ? getOrderedServiceSectionDescriptors(initialTemplate.key, initialTemplate.fieldSchema)
      : [];
    return ordered[0] ? { [ordered[0].key]: true } : {};
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const mediaCallbackRef = useRef<MediaPickerCallback | null>(null);

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId) ?? initialTemplate;
  const sectionDescriptors = selectedTemplate
    ? getOrderedServiceSectionDescriptors(selectedTemplate.key, selectedTemplate.fieldSchema)
    : [];
  const isSystemService = Boolean(
    mode === "edit" && initialService && isSystemServiceSlug(initialService.slug)
  );

  function openMediaPicker(onPicked: MediaPickerCallback) {
    mediaCallbackRef.current = onPicked;
    setMediaPickerOpen(true);
  }

  function handleMediaPicked(asset: MediaAssetDto) {
    mediaCallbackRef.current?.(asset);
    mediaCallbackRef.current = null;
  }

  function handleSelectTemplate(tpl: ServiceTemplateDto) {
    if (mode !== "create" || tpl.id === selectedTemplateId) return;
    setSelectedTemplateId(tpl.id);
    setSections(deepCloneJson(tpl.defaultSections ?? {}));
    const ordered = getOrderedServiceSectionDescriptors(tpl.key, tpl.fieldSchema);
    setExpandedMap(ordered[0] ? { [ordered[0].key]: true } : {});
    setFieldErrors({});
    setFormError(null);
    setStatusMessage(null);
  }

  function handleResetSection(sectionKey: string) {
    const defaultVal = selectedTemplate?.defaultSections?.[sectionKey];
    if (defaultVal === undefined) return;
    setSections((prev) => ({ ...prev, [sectionKey]: deepCloneJson(defaultVal) }));
    setFieldErrors((prev) => clearSectionFieldErrors(prev, sectionKey));
    setStatusMessage(`Reset "${sectionKey}" section to template default.`);
  }

  function expandSectionsWithErrors(errors: Record<string, string>) {
    const toExpand = collectSectionKeysWithErrors(errors);
    if (Object.keys(toExpand).length > 0) {
      setExpandedMap((prev) => ({ ...prev, ...toExpand }));
    }
  }

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (mode === "create" && !slugTouched) setSlug(slugifyTitle(nextTitle));
  }

  function handleSlugChange(nextSlug: string) {
    setSlugTouched(true);
    setSlug(nextSlug);
  }

  function handlePickHeroImage() {
    openMediaPicker((asset) => {
      setHeroImageId(asset.id);
      setHeroImagePreview({
        id: asset.id,
        secureUrl: asset.secureUrl,
        altText: asset.altText,
        filename: asset.filename,
        mimeType: asset.mimeType,
        width: asset.width,
        height: asset.height,
      });
      setFieldErrors((prev) => {
        if (!prev.heroImageId) return prev;
        const next = { ...prev };
        delete next.heroImageId;
        return next;
      });
    });
  }

  function handleClearHeroImage() {
    setHeroImageId(null);
    setHeroImagePreview(null);
  }

  async function handleSubmit(overrideStatus?: PublishStatusDto) {
    if (!selectedTemplate) return;
    const effectiveStatus = overrideStatus ?? status;
    setFormError(null);
    setStatusMessage(null);

    const validation = validateServiceBuilderForm({
      mode,
      templateId: selectedTemplate.id,
      templateKey: selectedTemplate.key,
      isSystemService,
      title,
      slug,
      shortDescription,
      status: effectiveStatus,
      sortOrder,
      heroImageId,
      sections,
      seoTitle,
      seoDescription,
    });

    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      expandSectionsWithErrors(validation.fieldErrors);
      setFormError("Please fix the highlighted validation issues before saving.");
      return;
    }

    setFieldErrors({});
    setIsSaving(true);
    try {
      const result = await saveServiceRequest(
        mode,
        initialService?.id,
        validation.payload
      );
      if (!result.ok) {
        if (Object.keys(result.fieldErrors).length > 0) {
          setFieldErrors(result.fieldErrors);
          expandSectionsWithErrors(result.fieldErrors);
        }
        setFormError(result.message);
        return;
      }

      if (mode === "create") {
        router.push(`/admin/services/${result.item.id}`);
        router.refresh();
        return;
      }

      setStatus(result.item.status);
      setSlug(result.item.slug);
      setTitle(result.item.title);
      setShortDescription(result.item.shortDescription);
      setSortOrder(result.item.sortOrder);
      setHeroImageId(result.item.heroImageId);
      setHeroImagePreview(result.item.heroImage ?? null);
      setSeoTitle(result.item.seoTitle ?? "");
      setSeoDescription(result.item.seoDescription ?? "");
      setSections(deepCloneJson(result.item.sections));
      setStatusMessage("Service changes saved.");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Failed to save service."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteService() {
    if (mode !== "edit" || !initialService || isSystemService) return;
    setIsDeleting(true);
    setFormError(null);
    try {
      await deleteServiceRequest(initialService.id);
      router.push("/admin/services");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Failed to delete service."
      );
      setIsDeleting(false);
    }
  }

  return {
    selectedTemplateId,
    selectedTemplate,
    sectionDescriptors,
    isSystemService,
    title,
    slug,
    shortDescription,
    status,
    sortOrder,
    heroImagePreview,
    seoTitle,
    seoDescription,
    sections,
    expandedMap,
    fieldErrors,
    formError,
    statusMessage,
    isSaving,
    confirmDelete,
    isDeleting,
    mediaPickerOpen,
    setMediaPickerOpen,
    setExpandedMap,
    setSections,
    setStatus,
    setSortOrder,
    setShortDescription,
    setSeoTitle,
    setSeoDescription,
    setConfirmDelete,
    openMediaPicker,
    handleMediaPicked,
    handleSelectTemplate,
    handleResetSection,
    handleTitleChange,
    handleSlugChange,
    handlePickHeroImage,
    handleClearHeroImage,
    handleSubmit,
    handleDeleteService,
  };
}
