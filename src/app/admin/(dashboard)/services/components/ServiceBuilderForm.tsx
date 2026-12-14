"use client";

/**
 * @fileoverview Full Service Builder form for `/admin/services/new` and `/admin/services/[id]`.
 * Coordinates template selection, slug/status/sortOrder/heroImageId/SEO metadata, structured sections, and `MediaPicker`.
 */

import type {
  ServiceDetailDto,
  ServiceTemplateDto,
} from "@/lib/validation/services";
import MediaPicker from "../../components/MediaPicker";
import ServiceBuilderHeader from "./ServiceBuilderHeader";
import {
  ServiceDeleteDangerZone,
  ServiceDetailsFields,
} from "./ServiceDetailsFields";
import ServiceSectionsList from "./ServiceSectionsList";
import ServiceTemplateSelector from "./ServiceTemplateSelector";
import { useServiceBuilderState } from "./useServiceBuilderState";

export interface ServiceBuilderFormProps {
  mode: "create" | "edit";
  templates: ServiceTemplateDto[];
  initialService?: ServiceDetailDto;
  isCloudinaryConfigured?: boolean;
}

export default function ServiceBuilderForm({
  mode,
  templates,
  initialService,
  isCloudinaryConfigured = true,
}: ServiceBuilderFormProps) {
  const state = useServiceBuilderState({ mode, templates, initialService });

  return (
    <div className="space-y-6 pb-12">
      <ServiceBuilderHeader
        mode={mode}
        serviceTitle={initialService?.title}
        serviceSlug={initialService?.slug}
        initialStatus={initialService?.status}
        currentStatus={state.status}
        isSystemService={state.isSystemService}
        isSaving={state.isSaving}
        isDeleting={state.isDeleting}
        isCloudinaryConfigured={isCloudinaryConfigured}
        formError={state.formError}
        statusMessage={state.statusMessage}
        onSaveDraft={() => void state.handleSubmit("DRAFT")}
        onSavePrimary={() =>
          void state.handleSubmit(
            state.status === "DRAFT" ? "PUBLISHED" : state.status
          )
        }
      />

      <ServiceTemplateSelector
        mode={mode}
        templates={templates}
        selectedTemplateId={state.selectedTemplateId}
        onSelectTemplate={state.handleSelectTemplate}
      />

      <ServiceDetailsFields
        title={state.title}
        slug={state.slug}
        shortDescription={state.shortDescription}
        status={state.status}
        sortOrder={state.sortOrder}
        heroImage={state.heroImagePreview}
        seoTitle={state.seoTitle}
        seoDescription={state.seoDescription}
        isSystemService={state.isSystemService}
        fieldErrors={state.fieldErrors}
        onTitleChange={state.handleTitleChange}
        onSlugChange={state.handleSlugChange}
        onShortDescriptionChange={state.setShortDescription}
        onStatusChange={state.setStatus}
        onSortOrderChange={state.setSortOrder}
        onPickHeroImage={state.handlePickHeroImage}
        onClearHeroImage={state.handleClearHeroImage}
        onSeoChange={(field, val) => {
          if (field === "seoTitle") state.setSeoTitle(val);
          else state.setSeoDescription(val);
        }}
      />

      <ServiceSectionsList
        sectionDescriptors={state.sectionDescriptors}
        sections={state.sections}
        defaultSections={state.selectedTemplate?.defaultSections ?? {}}
        expandedMap={state.expandedMap}
        fieldErrors={state.fieldErrors}
        onExpandAll={() =>
          state.setExpandedMap(
            Object.fromEntries(
              state.sectionDescriptors.map((s) => [s.key, true])
            )
          )
        }
        onCollapseAll={() => state.setExpandedMap({})}
        onToggleSection={(key) =>
          state.setExpandedMap((prev) => ({ ...prev, [key]: !prev[key] }))
        }
        onToggleVisibilitySection={(key) =>
          state.setSections((prev) => {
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
        onResetSection={state.handleResetSection}
        onChangeSection={(key, nextVal) =>
          state.setSections((prev) => ({ ...prev, [key]: nextVal }))
        }
        onOpenMediaPicker={state.openMediaPicker}
      />

      {mode === "edit" && !state.isSystemService && (
        <ServiceDeleteDangerZone
          confirmDelete={state.confirmDelete}
          isDeleting={state.isDeleting}
          onRequestDelete={() => state.setConfirmDelete(true)}
          onCancelDelete={() => state.setConfirmDelete(false)}
          onConfirmDelete={() => void state.handleDeleteService()}
        />
      )}

      <MediaPicker
        open={state.mediaPickerOpen}
        onOpenChange={state.setMediaPickerOpen}
        defaultFolder="services"
        onSelect={state.handleMediaPicked}
      />
    </div>
  );
}
