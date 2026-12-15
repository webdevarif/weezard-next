"use client";

/**
 * @fileoverview Ordered feature bullet editor (1..30 non-empty items) with
 * Add, Move Up, Move Down, and Remove controls for `/admin/pricing`.
 */

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { PricingFieldErrors } from "./types";

export interface PricingFeaturesEditorProps {
  features: string[];
  fieldErrors: PricingFieldErrors;
  onAddFeature: () => void;
  onUpdateFeature: (index: number, value: string) => void;
  onMoveFeature: (index: number, direction: "up" | "down") => void;
  onRemoveFeature: (index: number) => void;
}

export default function PricingFeaturesEditor({
  features,
  fieldErrors,
  onAddFeature,
  onUpdateFeature,
  onMoveFeature,
  onRemoveFeature,
}: PricingFeaturesEditorProps) {
  return (
    <section
      aria-labelledby="pricing-features-heading"
      className="space-y-4 rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="pricing-features-heading"
            className="font-dm-sans text-base font-bold text-navy"
          >
            Included Features <span className="text-red-600">*</span>
          </h2>
          <p className="mt-0.5 text-xs text-secondary">
            Add 1 to 30 concise feature bullets displayed on the pricing card ({features.length}/30).
          </p>
        </div>

        <button
          type="button"
          disabled={features.length >= 30}
          onClick={onAddFeature}
          className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
          Add Feature
        </button>
      </div>

      {fieldErrors.features && (
        <p role="alert" className="text-xs text-red-600">
          {fieldErrors.features}
        </p>
      )}

      <div className="space-y-2.5">
        {features.map((feature, index) => {
          const itemError = fieldErrors[`features.${index}`];
          return (
            <div key={index} className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-7 shrink-0 items-center justify-center rounded-md border border-solid border-slate-200 bg-slate-50 font-mono text-xs font-semibold text-secondary">
                  {index + 1}
                </span>

                <input
                  type="text"
                  maxLength={200}
                  value={feature}
                  aria-label={`Feature ${index + 1}`}
                  onChange={(e) => onUpdateFeature(index, e.target.value)}
                  placeholder={`Feature bullet #${index + 1}`}
                  className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                />

                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => onMoveFeature(index, "up")}
                  aria-label={`Move feature ${index + 1} up`}
                  className="shrink-0 rounded-lg border border-solid border-slate-200 bg-white p-2 text-secondary transition-colors hover:bg-slate-50 hover:text-navy disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  disabled={index === features.length - 1}
                  onClick={() => onMoveFeature(index, "down")}
                  aria-label={`Move feature ${index + 1} down`}
                  className="shrink-0 rounded-lg border border-solid border-slate-200 bg-white p-2 text-secondary transition-colors hover:bg-slate-50 hover:text-navy disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  disabled={features.length <= 1}
                  onClick={() => onRemoveFeature(index)}
                  aria-label={`Remove feature ${index + 1}`}
                  className="shrink-0 rounded-lg border border-solid border-red-200 bg-red-50/70 p-2 text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {itemError && (
                <p className="pl-9 text-xs text-red-600">{itemError}</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
