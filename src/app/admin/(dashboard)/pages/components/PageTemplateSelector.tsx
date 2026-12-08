"use client";

/**
 * @fileoverview Template selector cards for `/admin/pages/new` and locked template badge for `/admin/pages/[id]`.
 */

import { Check, Layers, Lock } from "lucide-react";
import type { PageTemplateDto } from "@/lib/validation/pages";

export interface PageTemplateSelectorProps {
  mode: "create" | "edit";
  templates: PageTemplateDto[];
  selectedTemplateId: string;
  onSelectTemplate: (template: PageTemplateDto) => void;
}

export default function PageTemplateSelector({
  mode,
  templates,
  selectedTemplateId,
  onSelectTemplate,
}: PageTemplateSelectorProps) {
  const selected = templates.find((tpl) => tpl.id === selectedTemplateId) ?? templates[0];

  if (mode === "edit" && selected) {
    return (
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-solid border-slate-200 bg-white px-5 py-3.5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-navy">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
              Page Template
            </p>
            <p className="font-dm-sans text-sm font-bold text-navy">
              {selected.name}{" "}
              <span className="ml-1 font-mono text-xs font-normal text-secondary">
                ({selected.key})
              </span>
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-solid border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-secondary">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Template locked after creation
        </span>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="template-picker-heading"
      className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4">
        <h2
          id="template-picker-heading"
          className="font-dm-sans text-base font-bold text-navy"
        >
          1. Choose a Page Template
        </h2>
        <p className="mt-0.5 text-xs text-secondary">
          Picking a template pre-populates all page sections with ready-to-edit defaults.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {templates.map((tpl) => {
          const isSelected = tpl.id === selectedTemplateId;
          const sectionCount = Array.isArray(
            (tpl.fieldSchema as { sections?: unknown })?.sections
          )
            ? (tpl.fieldSchema as { sections: unknown[] }).sections.length
            : Object.keys(tpl.defaultSections ?? {}).length;

          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectTemplate(tpl)}
              aria-pressed={isSelected}
              className={`flex flex-col justify-between rounded-xl border border-solid p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                isSelected
                  ? "border-blue bg-blue/5 ring-1 ring-blue"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="font-dm-sans text-sm font-bold text-navy">
                    {tpl.name}
                  </span>
                  {isSelected && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue text-white">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </div>
                {tpl.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-secondary">
                    {tpl.description}
                  </p>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-secondary">
                <span className="font-mono">{tpl.key}</span>
                <span>{sectionCount} sections</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
