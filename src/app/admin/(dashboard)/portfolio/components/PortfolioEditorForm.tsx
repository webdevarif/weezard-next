"use client";

/**
 * @fileoverview Full Portfolio Project Editor form for `/admin/portfolio/new` and `/admin/portfolio/[id]`.
 * Coordinates project identity/narrative fields, thumbnail & ordered `PortfolioMedia` gallery
 * picked via `MediaPicker` (`defaultFolder="portfolio"`), structured `caseStudy` metadata/deliverables/metrics,
 * and edit-mode deletion danger zone.
 */

import { Trash2 } from "lucide-react";
import type { PortfolioItemDetailDto } from "@/lib/validation/portfolio";
import MediaPicker from "../../components/MediaPicker";
import PortfolioCaseStudyFields from "./PortfolioCaseStudyFields";
import PortfolioDetailsFields from "./PortfolioDetailsFields";
import PortfolioEditorHeader from "./PortfolioEditorHeader";
import PortfolioMediaFields from "./PortfolioMediaFields";
import { usePortfolioEditorState } from "./usePortfolioEditorState";

export interface PortfolioEditorFormProps {
  mode: "create" | "edit";
  categories: string[];
  initialItem?: PortfolioItemDetailDto;
  nextSortOrder?: number;
  isCloudinaryConfigured?: boolean;
}

export default function PortfolioEditorForm({
  mode,
  categories,
  initialItem,
  nextSortOrder = 0,
  isCloudinaryConfigured = true,
}: PortfolioEditorFormProps) {
  const state = usePortfolioEditorState({
    mode,
    initialItem,
    nextSortOrder,
  });

  return (
    <div className="space-y-6 pb-12">
      <PortfolioEditorHeader
        mode={mode}
        itemTitle={initialItem?.title}
        itemSlug={initialItem?.slug}
        initialStatus={initialItem?.status}
        currentStatus={state.values.status}
        isDirty={state.isDirty}
        isSaving={state.isSaving}
        isDeleting={state.isDeleting}
        isCloudinaryConfigured={isCloudinaryConfigured}
        formError={state.formError}
        statusMessage={state.statusMessage}
        onSaveDraft={() => void state.handleSubmit("DRAFT")}
        onSavePrimary={() =>
          void state.handleSubmit(
            state.values.status === "DRAFT"
              ? "PUBLISHED"
              : state.values.status
          )
        }
      />

      <PortfolioDetailsFields
        title={state.values.title}
        slug={state.values.slug}
        clientName={state.values.clientName}
        category={state.values.category}
        categories={categories}
        projectUrl={state.values.projectUrl}
        tags={state.values.tags}
        sortOrderInput={state.values.sortOrderInput}
        status={state.values.status}
        isFeatured={state.values.isFeatured}
        summary={state.values.summary}
        challenge={state.values.challenge}
        solution={state.values.solution}
        fieldErrors={state.fieldErrors}
        onTitleChange={state.handleTitleChange}
        onSlugChange={state.handleSlugChange}
        onClientNameChange={(val) => state.setField("clientName", val)}
        onCategoryChange={(val) => state.setField("category", val)}
        onProjectUrlChange={(val) => state.setField("projectUrl", val)}
        onAddTags={state.handleAddTagsFromInput}
        onRemoveTag={state.handleRemoveTag}
        onSortOrderChange={(val) =>
          state.setField("sortOrderInput", val, "sortOrder")
        }
        onStatusChange={(val) => state.setField("status", val)}
        onFeaturedChange={(val) => state.setField("isFeatured", val)}
        onSummaryChange={(val) => state.setField("summary", val)}
        onChallengeChange={(val) => state.setField("challenge", val)}
        onSolutionChange={(val) => state.setField("solution", val)}
      />

      <PortfolioMediaFields
        title={state.values.title}
        thumbnail={state.values.thumbnail}
        gallery={state.values.gallery}
        fieldErrors={state.fieldErrors}
        onPickThumbnail={state.openThumbnailMediaPicker}
        onClearThumbnail={state.handleClearThumbnail}
        onAddGalleryImage={state.openGalleryMediaPicker}
        onUpdateGalleryItem={state.handleUpdateGalleryItem}
        onMoveGalleryItem={state.handleMoveGalleryItem}
        onRemoveGalleryItem={state.handleRemoveGalleryItem}
      />

      <PortfolioCaseStudyFields
        role={state.values.caseStudyRole}
        timeline={state.values.caseStudyTimeline}
        overview={state.values.caseStudyOverview}
        deliverables={state.values.deliverables}
        metrics={state.values.metrics}
        fieldErrors={state.fieldErrors}
        onRoleChange={(val) =>
          state.setField("caseStudyRole", val, "caseStudy.role")
        }
        onTimelineChange={(val) =>
          state.setField("caseStudyTimeline", val, "caseStudy.timeline")
        }
        onOverviewChange={(val) =>
          state.setField("caseStudyOverview", val, "caseStudy.overview")
        }
        onAddDeliverable={state.handleAddDeliverable}
        onUpdateDeliverable={state.handleUpdateDeliverable}
        onMoveDeliverable={state.handleMoveDeliverable}
        onRemoveDeliverable={state.handleRemoveDeliverable}
        onAddMetric={state.handleAddMetric}
        onUpdateMetric={state.handleUpdateMetric}
        onMoveMetric={state.handleMoveMetric}
        onRemoveMetric={state.handleRemoveMetric}
      />

      {mode === "edit" && (
        <section className="rounded-xl border border-solid border-red-200 bg-red-50/40 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-dm-sans text-sm font-bold text-red-900">
                Delete Portfolio Project
              </h2>
              <p className="text-xs text-red-700">
                Permanently removes this project and its case study gallery attachments.
              </p>
            </div>
            {!state.confirmDelete ? (
              <button
                type="button"
                onClick={() => state.setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete Project
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={state.isDeleting}
                  onClick={() => void state.handleDeleteItem()}
                  className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {state.isDeleting ? "Deleting..." : "Confirm Delete"}
                </button>
                <button
                  type="button"
                  disabled={state.isDeleting}
                  onClick={() => state.setConfirmDelete(false)}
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
        open={state.mediaPickerOpen}
        onOpenChange={state.setMediaPickerOpen}
        defaultFolder="portfolio"
        onSelect={state.handleMediaPicked}
      />
    </div>
  );
}
