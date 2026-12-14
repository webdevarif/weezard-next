"use client";

/**
 * @fileoverview Ordered list of collapsible `SectionEditorCard` panels for `/admin/services` with Expand All / Collapse All controls.
 */

import type { BuilderSectionDescriptor } from "@/lib/cms/service-builder-registry";
import SectionEditorCard from "../../pages/components/SectionEditorCard";
import type { MediaPickerCallback } from "./types";

export interface ServiceSectionsListProps {
  sectionDescriptors: BuilderSectionDescriptor[];
  sections: Record<string, unknown>;
  defaultSections: Record<string, unknown>;
  expandedMap: Record<string, boolean>;
  fieldErrors: Record<string, string>;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onToggleSection: (sectionKey: string) => void;
  onToggleVisibilitySection?: (sectionKey: string) => void;
  onResetSection: (sectionKey: string) => void;
  onChangeSection: (sectionKey: string, nextValue: unknown) => void;
  onOpenMediaPicker: (onPicked: MediaPickerCallback) => void;
}

export default function ServiceSectionsList({
  sectionDescriptors,
  sections,
  defaultSections,
  expandedMap,
  fieldErrors,
  onExpandAll,
  onCollapseAll,
  onToggleSection,
  onToggleVisibilitySection,
  onResetSection,
  onChangeSection,
  onOpenMediaPicker,
}: ServiceSectionsListProps) {
  const hiddenSet = new Set(
    Array.isArray(sections.hiddenSections)
      ? sections.hiddenSections.filter((item): item is string => typeof item === "string")
      : []
  );
  return (
    <section aria-label="Service content sections" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-dm-sans text-base font-bold text-navy">
            Template Sections ({sectionDescriptors.length})
          </h2>
          <p className="text-xs text-secondary">
            Edit each structured service section below or reset individual sections back to template defaults.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExpandAll}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={onCollapseAll}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50"
          >
            Collapse All
          </button>
        </div>
      </div>

      {sectionDescriptors.map((section) => (
        <SectionEditorCard
          key={section.key}
          section={section}
          value={sections[section.key]}
          isExpanded={Boolean(expandedMap[section.key])}
          onToggleExpand={() => onToggleSection(section.key)}
          isHidden={hiddenSet.has(section.key)}
          onToggleVisibility={
            onToggleVisibilitySection
              ? () => onToggleVisibilitySection(section.key)
              : undefined
          }
          hasDefault={Object.hasOwn(defaultSections, section.key)}
          onResetToDefault={() => onResetSection(section.key)}
          onChange={(nextSectionVal) => onChangeSection(section.key, nextSectionVal)}
          errors={fieldErrors}
          onOpenMediaPicker={onOpenMediaPicker}
        />
      ))}
    </section>
  );
}
