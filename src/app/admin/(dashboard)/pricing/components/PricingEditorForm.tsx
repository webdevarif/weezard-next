"use client";

/**
 * @fileoverview Full Pricing Plan Editor form for `/admin/pricing/new` and `/admin/pricing/[id]`.
 * Coordinates plan identity, currency/major-unit pricing, ordered feature bullets,
 * edit-mode deletion danger zone, and live `CardPricing` preview.
 */

import { Trash2 } from "lucide-react";
import type { PricingPlanDto } from "@/lib/validation/pricing";
import PricingCardPreview from "./PricingCardPreview";
import PricingCurrencyBillingFields from "./PricingCurrencyBillingFields";
import PricingDetailsFields from "./PricingDetailsFields";
import PricingEditorHeader from "./PricingEditorHeader";
import PricingFeaturesEditor from "./PricingFeaturesEditor";
import { usePricingEditorState } from "./usePricingEditorState";

export interface PricingEditorFormProps {
  mode: "create" | "edit";
  initialPlan?: PricingPlanDto;
  nextSortOrder?: number;
}

export default function PricingEditorForm({
  mode,
  initialPlan,
  nextSortOrder = 0,
}: PricingEditorFormProps) {
  const state = usePricingEditorState({
    mode,
    initialPlan,
    nextSortOrder,
  });

  return (
    <div className="space-y-6 pb-12">
      <PricingEditorHeader
        mode={mode}
        planName={initialPlan?.name}
        initialStatus={initialPlan?.status}
        currentStatus={state.values.status}
        isDirty={state.isDirty}
        isSaving={state.isSaving}
        isDeleting={state.isDeleting}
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

      <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
        <div className="space-y-6 xl:col-span-7">
          <PricingDetailsFields
            name={state.values.name}
            slug={state.values.slug}
            badge={state.values.badge}
            description={state.values.description}
            ctaLabel={state.values.ctaLabel}
            ctaHref={state.values.ctaHref}
            isHighlighted={state.values.isHighlighted}
            sortOrderInput={state.values.sortOrderInput}
            status={state.values.status}
            fieldErrors={state.fieldErrors}
            onNameChange={state.handleNameChange}
            onSlugChange={state.handleSlugChange}
            onBadgeChange={(val) => state.setField("badge", val)}
            onDescriptionChange={(val) => state.setField("description", val)}
            onCtaLabelChange={(val) => state.setField("ctaLabel", val)}
            onCtaHrefChange={(val) => state.setField("ctaHref", val)}
            onHighlightedChange={(val) => state.setField("isHighlighted", val)}
            onSortOrderChange={(val) => state.setField("sortOrderInput", val)}
            onStatusChange={(val) => state.setField("status", val)}
          />

          <PricingCurrencyBillingFields
            currency={state.values.currency}
            monthlyPriceInput={state.values.monthlyPriceInput}
            yearlyPriceInput={state.values.yearlyPriceInput}
            isStartingPrice={state.values.isStartingPrice}
            billingLabel={state.values.billingLabel}
            priceDisplay={state.values.priceDisplay}
            fieldErrors={state.fieldErrors}
            onCurrencyChange={(val) => state.setField("currency", val)}
            onMonthlyPriceChange={(val) =>
              state.setField("monthlyPriceInput", val)
            }
            onYearlyPriceChange={(val) =>
              state.setField("yearlyPriceInput", val)
            }
            onStartingPriceChange={(val) =>
              state.setField("isStartingPrice", val)
            }
            onBillingLabelChange={(val) =>
              state.setField("billingLabel", val)
            }
            onPriceDisplayChange={(val) =>
              state.setField("priceDisplay", val)
            }
          />

          <PricingFeaturesEditor
            features={state.values.features}
            fieldErrors={state.fieldErrors}
            onAddFeature={state.handleAddFeature}
            onUpdateFeature={state.handleUpdateFeature}
            onMoveFeature={state.handleMoveFeature}
            onRemoveFeature={state.handleRemoveFeature}
          />

          {mode === "edit" && (
            <section className="rounded-xl border border-solid border-red-200 bg-red-50/40 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-dm-sans text-sm font-bold text-red-900">
                    Delete Pricing Plan
                  </h2>
                  <p className="text-xs text-red-700">
                    Permanently removes this pricing tier from the database and public pricing sections.
                  </p>
                </div>
                {!state.confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => state.setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete Plan
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={state.isDeleting}
                      onClick={() => void state.handleDeletePlan()}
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
        </div>

        <div className="xl:sticky xl:top-6 xl:col-span-5">
          <PricingCardPreview values={state.values} />
        </div>
      </div>
    </div>
  );
}
