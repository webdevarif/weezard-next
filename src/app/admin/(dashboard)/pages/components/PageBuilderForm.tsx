"use client";

/**
 * @fileoverview Full Page Builder form for `/admin/pages/new` and `/admin/pages/[id]`.
 * Coordinates template selection, slug/status/SEO metadata, structured sections, and `MediaPicker`.
 */

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  deepCloneJson,
  getOrderedSectionDescriptors,
} from "@/lib/cms/page-builder-registry";
import { isSystemPageSlug } from "@/lib/cms/page-slugs";
import type {
  PageDetailDto,
  PageTemplateDto,
  PublishStatusDto,
} from "@/lib/validation/pages";
import MediaPicker from "../../components/MediaPicker";
import type { MediaAssetDto } from "../../media/types";
import {
  clearSectionFieldErrors,
  collectSectionKeysWithErrors,
  deletePageRequest,
  savePageRequest,
  validatePageBuilderForm,
} from "./page-builder-validation";
import PageBuilderHeader from "./PageBuilderHeader";
import { PageDeleteDangerZone, PageDetailsFields } from "./PageDetailsFields";
import PageSectionsList from "./PageSectionsList";
import PageTemplateSelector from "./PageTemplateSelector";
import SeoMetaFields from "./SeoMetaFields";
import { slugifyTitle, type MediaPickerCallback } from "./types";

export interface PageBuilderFormProps {
  mode: "create" | "edit";
  templates: PageTemplateDto[];
  initialPage?: PageDetailDto;
  isCloudinaryConfigured?: boolean;
}

export default function PageBuilderForm({
  mode,
  templates,
  initialPage,
  isCloudinaryConfigured = true,
}: PageBuilderFormProps) {
  const router = useRouter();
  const initialTemplate =
    templates.find((t) => t.id === initialPage?.templateId) ?? templates[0];

  const [selectedTemplateId, setSelectedTemplateId] = useState(
    initialTemplate?.id ?? ""
  );
  const [title, setTitle] = useState(initialPage?.title ?? "");
  const [slug, setSlug] = useState(initialPage?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [status, setStatus] = useState<PublishStatusDto>(
    initialPage?.status ?? "DRAFT"
  );
  const [seoTitle, setSeoTitle] = useState(initialPage?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initialPage?.seoDescription ?? ""
  );
  const [ogImageUrl, setOgImageUrl] = useState(initialPage?.ogImageUrl ?? "");
  const [sections, setSections] = useState<Record<string, unknown>>(() =>
    mode === "edit" && initialPage
      ? deepCloneJson(initialPage.sections)
      : deepCloneJson(initialTemplate?.defaultSections ?? {})
  );
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() => {
    const ordered = initialTemplate
      ? getOrderedSectionDescriptors(initialTemplate.key, initialTemplate.fieldSchema)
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

  const selectedTemplate =
    templates.find((t) => t.id === selectedTemplateId) ?? initialTemplate;
  const sectionDescriptors = selectedTemplate
    ? getOrderedSectionDescriptors(selectedTemplate.key, selectedTemplate.fieldSchema)
    : [];
  const isSystemPage = Boolean(
    mode === "edit" && initialPage && isSystemPageSlug(initialPage.slug)
  );

  function openMediaPicker(onPicked: MediaPickerCallback) {
    mediaCallbackRef.current = onPicked;
    setMediaPickerOpen(true);
  }

  function handleSelectTemplate(tpl: PageTemplateDto) {
    if (mode !== "create" || tpl.id === selectedTemplateId) return;
    setSelectedTemplateId(tpl.id);
    setSections(deepCloneJson(tpl.defaultSections ?? {}));
    const ordered = getOrderedSectionDescriptors(tpl.key, tpl.fieldSchema);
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

  async function handleSubmit(overrideStatus?: PublishStatusDto) {
    if (!selectedTemplate) return;
    const effectiveStatus = overrideStatus ?? status;
    setFormError(null);
    setStatusMessage(null);

    const validation = validatePageBuilderForm({
      mode,
      templateId: selectedTemplate.id,
      templateKey: selectedTemplate.key,
      isSystemPage,
      title,
      slug,
      status: effectiveStatus,
      sections,
      seoTitle,
      seoDescription,
      ogImageUrl,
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
      const result = await savePageRequest(mode, initialPage?.id, validation.payload);
      if (!result.ok) {
        if (Object.keys(result.fieldErrors).length > 0) {
          setFieldErrors(result.fieldErrors);
          expandSectionsWithErrors(result.fieldErrors);
        }
        setFormError(result.message);
        return;
      }

      if (mode === "create") {
        router.push(`/admin/pages/${result.item.id}`);
        router.refresh();
        return;
      }

      setStatus(result.item.status);
      setSlug(result.item.slug);
      setTitle(result.item.title);
      setSeoTitle(result.item.seoTitle ?? "");
      setSeoDescription(result.item.seoDescription ?? "");
      setOgImageUrl(result.item.ogImageUrl ?? "");
      setSections(deepCloneJson(result.item.sections));
      setStatusMessage("Page changes saved.");
      router.refresh();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Failed to save page.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeletePage() {
    if (mode !== "edit" || !initialPage || isSystemPage) return;
    setIsDeleting(true);
    setFormError(null);
    try {
      await deletePageRequest(initialPage.id);
      router.push("/admin/pages");
      router.refresh();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Failed to delete page.");
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6 pb-12">
      <PageBuilderHeader
        mode={mode}
        pageTitle={initialPage?.title}
        pageSlug={initialPage?.slug}
        initialStatus={initialPage?.status}
        currentStatus={status}
        isSystemPage={isSystemPage}
        isSaving={isSaving}
        isDeleting={isDeleting}
        isCloudinaryConfigured={isCloudinaryConfigured}
        formError={formError}
        statusMessage={statusMessage}
        onSaveDraft={() => void handleSubmit("DRAFT")}
        onSavePrimary={() =>
          void handleSubmit(status === "DRAFT" ? "PUBLISHED" : status)
        }
      />

      <PageTemplateSelector
        mode={mode}
        templates={templates}
        selectedTemplateId={selectedTemplateId}
        onSelectTemplate={handleSelectTemplate}
      />

      <PageDetailsFields
        title={title}
        slug={slug}
        status={status}
        isSystemPage={isSystemPage}
        fieldErrors={fieldErrors}
        onTitleChange={(nextTitle) => {
          setTitle(nextTitle);
          if (mode === "create" && !slugTouched) setSlug(slugifyTitle(nextTitle));
        }}
        onSlugChange={(nextSlug) => {
          setSlugTouched(true);
          setSlug(nextSlug);
        }}
        onStatusChange={setStatus}
      />

      <SeoMetaFields
        seoTitle={seoTitle}
        seoDescription={seoDescription}
        ogImageUrl={ogImageUrl}
        errors={fieldErrors}
        onChange={(field, val) => {
          if (field === "seoTitle") setSeoTitle(val);
          else if (field === "seoDescription") setSeoDescription(val);
          else setOgImageUrl(val);
        }}
        onOpenMediaPicker={openMediaPicker}
      />

      <PageSectionsList
        sectionDescriptors={sectionDescriptors}
        sections={sections}
        defaultSections={selectedTemplate?.defaultSections ?? {}}
        expandedMap={expandedMap}
        fieldErrors={fieldErrors}
        onExpandAll={() =>
          setExpandedMap(Object.fromEntries(sectionDescriptors.map((s) => [s.key, true])))
        }
        onCollapseAll={() => setExpandedMap({})}
        onToggleSection={(key) =>
          setExpandedMap((prev) => ({ ...prev, [key]: !prev[key] }))
        }
        onToggleVisibilitySection={(key) =>
          setSections((prev) => {
            const current = Array.isArray(prev.hiddenSections)
              ? prev.hiddenSections.filter((item): item is string => typeof item === "string")
              : [];
            const nextHidden = current.includes(key)
              ? current.filter((item) => item !== key)
              : [...current, key];
            if (nextHidden.length === 0) {
              const rest = { ...prev };
              delete rest.hiddenSections;
              return rest;
            }
            return { ...prev, hiddenSections: nextHidden };
          })
        }
        onResetSection={handleResetSection}
        onChangeSection={(key, nextVal) =>
          setSections((prev) => ({ ...prev, [key]: nextVal }))
        }
        onOpenMediaPicker={openMediaPicker}
      />

      {mode === "edit" && !isSystemPage && (
        <PageDeleteDangerZone
          confirmDelete={confirmDelete}
          isDeleting={isDeleting}
          onRequestDelete={() => setConfirmDelete(true)}
          onCancelDelete={() => setConfirmDelete(false)}
          onConfirmDelete={() => void handleDeletePage()}
        />
      )}

      <MediaPicker
        open={mediaPickerOpen}
        onOpenChange={setMediaPickerOpen}
        defaultFolder="pages"
        onSelect={(asset: MediaAssetDto) => {
          mediaCallbackRef.current?.(asset);
          mediaCallbackRef.current = null;
        }}
      />
    </div>
  );
}
