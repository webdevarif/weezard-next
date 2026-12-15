"use client";

/**
 * @fileoverview Collapsible section editor card with per-section "Reset to default" control.
 */

import { ChevronDown, ChevronRight, Eye, EyeOff, RotateCcw } from "lucide-react";
import type { SectionDescriptor } from "@/lib/cms/page-builder-registry";
import ArrayFieldEditor from "./ArrayFieldEditor";
import FaqSectionEditor from "./FaqSectionEditor";
import FieldRenderer from "./FieldRenderer";
import type { MediaPickerCallback } from "./types";

export interface SectionEditorCardProps {
  section: SectionDescriptor;
  value: unknown;
  isExpanded: boolean;
  onToggleExpand: () => void;
  isHidden?: boolean;
  onToggleVisibility?: () => void;
  hasDefault: boolean;
  onResetToDefault: () => void;
  onChange: (nextValue: unknown) => void;
  errors: Record<string, string>;
  onOpenMediaPicker: (onPicked: MediaPickerCallback) => void;
}

export default function SectionEditorCard({
  section,
  value,
  isExpanded,
  onToggleExpand,
  isHidden = false,
  onToggleVisibility,
  hasDefault,
  onResetToDefault,
  onChange,
  errors,
  onOpenMediaPicker,
}: SectionEditorCardProps) {
  const sectionPrefix = `sections.${section.key}`;
  const sectionErrors = Object.keys(errors).filter(
    (key) => key === sectionPrefix || key.startsWith(`${sectionPrefix}.`)
  );
  const errorCount = sectionErrors.length;

  const objectValue =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};

  return (
    <article
      aria-labelledby={`section-heading-${section.key}`}
      className={`overflow-hidden rounded-xl border border-solid bg-white shadow-sm transition-opacity ${
        errorCount > 0 ? "border-red-300" : "border-slate-200"
      } ${isHidden ? "opacity-75" : ""}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
        >
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                id={`section-heading-${section.key}`}
                className="font-dm-sans text-sm font-bold text-navy"
              >
                {section.label}
              </h3>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-secondary">
                {section.key}
              </span>
              {isHidden && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                  Hidden
                </span>
              )}
              {errorCount > 0 && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                  {errorCount} {errorCount === 1 ? "issue" : "issues"}
                </span>
              )}
            </div>
            {section.description && (
              <p className="mt-0.5 truncate text-xs text-secondary">
                {section.description}
              </p>
            )}
          </div>
        </button>

        <div className="flex items-center gap-2">
          {onToggleVisibility && (
            <button
              type="button"
              onClick={onToggleVisibility}
              aria-pressed={isHidden}
              title={isHidden ? "Show section on live page" : "Hide section on live page"}
              className={`inline-flex items-center gap-1.5 rounded-lg border border-solid px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                isHidden
                  ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                  : "border-slate-300 bg-white text-secondary hover:bg-slate-50 hover:text-navy"
              }`}
            >
              {isHidden ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Hidden
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Visible
                </>
              )}
            </button>
          )}
          {hasDefault && (
            <button
              type="button"
              onClick={onResetToDefault}
              className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-secondary transition-colors hover:bg-slate-50 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset to default
            </button>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-4 p-5">
          {errors[sectionPrefix] && (
            <p className="text-xs font-medium text-red-600">
              {errors[sectionPrefix]}
            </p>
          )}

          {section.kind === "objectArray" ? (
            <ArrayFieldEditor
              label={section.label}
              path={sectionPrefix}
              items={Array.isArray(value) ? value : []}
              itemLabel={section.itemLabel}
              minItems={section.minItems}
              itemFields={section.itemFields}
              errors={errors}
              onChange={(nextItems) => onChange(nextItems)}
              onOpenMediaPicker={onOpenMediaPicker}
              renderField={(args) => (
                <FieldRenderer
                  field={args.field}
                  value={args.value}
                  path={args.path}
                  errors={errors}
                  onChange={args.onChange}
                  onOpenMediaPicker={onOpenMediaPicker}
                />
              )}
            />
          ) : section.key === "faqs" &&
            (section.fields ?? []).some((f) => f.key === "categories") ? (
            <FaqSectionEditor
              sectionPrefix={sectionPrefix}
              value={objectValue}
              errors={errors}
              onChange={(nextVal) => onChange(nextVal)}
            />
          ) : (
            (section.fields ?? []).map((field) => (
              <FieldRenderer
                key={field.key}
                field={field}
                value={objectValue[field.key]}
                path={`${sectionPrefix}.${field.key}`}
                errors={errors}
                onChange={(nextFieldVal) => {
                  const updated = { ...objectValue };
                  if (nextFieldVal === undefined) {
                    delete updated[field.key];
                  } else {
                    updated[field.key] = nextFieldVal;
                  }
                  onChange(updated);
                }}
                onOpenMediaPicker={onOpenMediaPicker}
              />
            ))
          )}
        </div>
      )}
    </article>
  );
}
