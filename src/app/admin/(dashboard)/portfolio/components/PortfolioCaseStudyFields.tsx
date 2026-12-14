"use client";

/**
 * @fileoverview Structured `caseStudy` editor (`role`, `timeline`, `overview`,
 * ordered `deliverables` list, and ordered `metrics` label/value pairs).
 */

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { PortfolioFieldErrors, PortfolioMetricDraft } from "./types";

export interface PortfolioCaseStudyFieldsProps {
  role: string;
  timeline: string;
  overview: string;
  deliverables: string[];
  metrics: PortfolioMetricDraft[];
  fieldErrors: PortfolioFieldErrors;
  onRoleChange: (value: string) => void;
  onTimelineChange: (value: string) => void;
  onOverviewChange: (value: string) => void;
  onAddDeliverable: () => void;
  onUpdateDeliverable: (index: number, value: string) => void;
  onMoveDeliverable: (index: number, direction: "up" | "down") => void;
  onRemoveDeliverable: (index: number) => void;
  onAddMetric: () => void;
  onUpdateMetric: (
    index: number,
    patch: Partial<{ label: string; value: string }>
  ) => void;
  onMoveMetric: (index: number, direction: "up" | "down") => void;
  onRemoveMetric: (index: number) => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

export default function PortfolioCaseStudyFields({
  role,
  timeline,
  overview,
  deliverables,
  metrics,
  fieldErrors,
  onRoleChange,
  onTimelineChange,
  onOverviewChange,
  onAddDeliverable,
  onUpdateDeliverable,
  onMoveDeliverable,
  onRemoveDeliverable,
  onAddMetric,
  onUpdateMetric,
  onMoveMetric,
  onRemoveMetric,
}: PortfolioCaseStudyFieldsProps) {
  return (
    <section
      aria-labelledby="portfolio-casestudy-heading"
      className="space-y-5 rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div>
        <h2
          id="portfolio-casestudy-heading"
          className="font-dm-sans text-base font-bold text-navy"
        >
          Case Study Metadata, Deliverables &amp; Metrics
        </h2>
        <p className="mt-0.5 text-xs text-secondary">
          Optional structured case study details displayed on /portfolio/[slug].
        </p>
      </div>

      {/* Role & Timeline */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="portfolio-casestudy-role"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Role / Engagement Scope
          </label>
          <input
            id="portfolio-casestudy-role"
            type="text"
            maxLength={160}
            value={role}
            onChange={(e) => onRoleChange(e.target.value)}
            placeholder="e.g. Product Design & Full-Stack Engineering"
            className={INPUT_CLASS}
          />
          {fieldErrors["caseStudy.role"] && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors["caseStudy.role"]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="portfolio-casestudy-timeline"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Timeline / Year
          </label>
          <input
            id="portfolio-casestudy-timeline"
            type="text"
            maxLength={160}
            value={timeline}
            onChange={(e) => onTimelineChange(e.target.value)}
            placeholder="e.g. 12 weeks (Q3 2026)"
            className={INPUT_CLASS}
          />
          {fieldErrors["caseStudy.timeline"] && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors["caseStudy.timeline"]}
            </p>
          )}
        </div>
      </div>

      {/* Overview */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="portfolio-casestudy-overview"
            className="text-xs font-semibold text-navy"
          >
            Case Study Overview
          </label>
          <span className="text-[11px] text-secondary">
            {overview.length}/4000
          </span>
        </div>
        <textarea
          id="portfolio-casestudy-overview"
          rows={4}
          maxLength={4000}
          value={overview}
          onChange={(e) => onOverviewChange(e.target.value)}
          placeholder="Extended narrative explaining context, goals, and outcomes..."
          className={INPUT_CLASS}
        />
        {fieldErrors["caseStudy.overview"] && (
          <p className="mt-1 text-xs text-red-600">
            {fieldErrors["caseStudy.overview"]}
          </p>
        )}
      </div>

      {/* Deliverables */}
      <div className="space-y-3 rounded-xl border border-solid border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold text-navy">
              Deliverables ({deliverables.length}/30)
            </h3>
            <p className="text-[11px] text-secondary">
              Key artifacts or features delivered for this project.
            </p>
          </div>
          <button
            type="button"
            disabled={deliverables.length >= 30}
            onClick={onAddDeliverable}
            className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
            Add Deliverable
          </button>
        </div>

        {fieldErrors["caseStudy.deliverables"] && (
          <p className="text-xs text-red-600">
            {fieldErrors["caseStudy.deliverables"]}
          </p>
        )}

        {deliverables.length === 0 ? (
          <p className="text-xs text-secondary">
            No deliverables added yet.
          </p>
        ) : (
          <div className="space-y-2">
            {deliverables.map((item, index) => (
              <div key={index} className="space-y-1">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label={`Deliverable ${index + 1}`}
                    maxLength={200}
                    value={item}
                    onChange={(e) => onUpdateDeliverable(index, e.target.value)}
                    placeholder={`Deliverable #${index + 1}`}
                    className={INPUT_CLASS}
                  />
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMoveDeliverable(index, "up")}
                    aria-label={`Move deliverable ${index + 1} up`}
                    className="rounded-lg border border-solid border-slate-200 bg-white p-2 text-secondary hover:bg-slate-100 hover:text-navy disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={index === deliverables.length - 1}
                    onClick={() => onMoveDeliverable(index, "down")}
                    aria-label={`Move deliverable ${index + 1} down`}
                    className="rounded-lg border border-solid border-slate-200 bg-white p-2 text-secondary hover:bg-slate-100 hover:text-navy disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveDeliverable(index)}
                    aria-label={`Remove deliverable ${index + 1}`}
                    className="rounded-lg border border-solid border-red-200 bg-white p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                {fieldErrors[`caseStudy.deliverables.${index}`] && (
                  <p className="text-xs text-red-600">
                    {fieldErrors[`caseStudy.deliverables.${index}`]}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Metrics */}
      <div className="space-y-3 rounded-xl border border-solid border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold text-navy">
              Impact Metrics ({metrics.length}/20)
            </h3>
            <p className="text-[11px] text-secondary">
              Measurable outcomes displayed as label/value pairs on the case study page.
            </p>
          </div>
          <button
            type="button"
            disabled={metrics.length >= 20}
            onClick={onAddMetric}
            className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
            Add Metric
          </button>
        </div>

        {fieldErrors["caseStudy.metrics"] && (
          <p className="text-xs text-red-600">
            {fieldErrors["caseStudy.metrics"]}
          </p>
        )}

        {metrics.length === 0 ? (
          <p className="text-xs text-secondary">No metrics added yet.</p>
        ) : (
          <div className="space-y-2.5">
            {metrics.map((metric, index) => (
              <div
                key={metric.localKey}
                className="rounded-lg border border-solid border-slate-200 bg-white p-3"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                  <div className="flex-1">
                    <label
                      htmlFor={`metric-label-${index}`}
                      className="mb-1 block text-[11px] font-semibold text-navy"
                    >
                      Metric Label {index + 1}
                    </label>
                    <input
                      id={`metric-label-${index}`}
                      type="text"
                      maxLength={80}
                      value={metric.label}
                      onChange={(e) =>
                        onUpdateMetric(index, { label: e.target.value })
                      }
                      placeholder="e.g. Conversion Lift"
                      className={INPUT_CLASS}
                    />
                    {fieldErrors[`caseStudy.metrics.${index}.label`] && (
                      <p className="mt-1 text-xs text-red-600">
                        {fieldErrors[`caseStudy.metrics.${index}.label`]}
                      </p>
                    )}
                  </div>

                  <div className="flex-1">
                    <label
                      htmlFor={`metric-value-${index}`}
                      className="mb-1 block text-[11px] font-semibold text-navy"
                    >
                      Metric Value {index + 1}
                    </label>
                    <input
                      id={`metric-value-${index}`}
                      type="text"
                      maxLength={120}
                      value={metric.value}
                      onChange={(e) =>
                        onUpdateMetric(index, { value: e.target.value })
                      }
                      placeholder="e.g. +42%"
                      className={INPUT_CLASS}
                    />
                    {fieldErrors[`caseStudy.metrics.${index}.value`] && (
                      <p className="mt-1 text-xs text-red-600">
                        {fieldErrors[`caseStudy.metrics.${index}.value`]}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 sm:pt-5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => onMoveMetric(index, "up")}
                      aria-label={`Move metric ${index + 1} up`}
                      className="rounded-lg border border-solid border-slate-200 bg-white p-2 text-secondary hover:bg-slate-100 hover:text-navy disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={index === metrics.length - 1}
                      onClick={() => onMoveMetric(index, "down")}
                      aria-label={`Move metric ${index + 1} down`}
                      className="rounded-lg border border-solid border-slate-200 bg-white p-2 text-secondary hover:bg-slate-100 hover:text-navy disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveMetric(index)}
                      aria-label={`Remove metric ${index + 1}`}
                      className="rounded-lg border border-solid border-red-200 bg-white p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
