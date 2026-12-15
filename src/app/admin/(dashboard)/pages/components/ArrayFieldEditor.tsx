"use client";

/**
 * @fileoverview Repeatable array editor for `objectArray` fields and imageRef lists with add, remove, and reorder controls.
 */

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import {
  buildDefaultObjectFromFields,
  type FieldDescriptor,
} from "@/lib/cms/page-builder-registry";
import { isPreviewableImageUrl, type MediaPickerCallback } from "./types";

export interface ArrayFieldEditorProps {
  label: string;
  path: string;
  items: unknown[];
  itemLabel?: string;
  minItems?: number;
  itemKind?: "imageRef";
  itemFields?: FieldDescriptor[];
  errors: Record<string, string>;
  onChange: (nextItems: unknown[]) => void;
  onOpenMediaPicker: (onPicked: MediaPickerCallback) => void;
  renderField: (args: {
    field: FieldDescriptor;
    value: unknown;
    path: string;
    onChange: (nextValue: unknown) => void;
  }) => ReactNode;
}

function getItemSummary(item: unknown, index: number, itemLabel: string): string {
  if (item && typeof item === "object") {
    const rec = item as Record<string, unknown>;
    const candidate =
      rec.title ??
      rec.name ??
      rec.tab ??
      rec.authorName ??
      rec.question ??
      rec.feature ??
      rec.label ??
      rec.country ??
      rec.alt ??
      rec.src;
    if (typeof candidate === "string" && candidate.trim()) {
      const trimmed = candidate.trim();
      return `${itemLabel} #${index + 1}: ${trimmed.length > 48 ? `${trimmed.slice(0, 48)}…` : trimmed}`;
    }
  }
  return `${itemLabel} #${index + 1}`;
}

export default function ArrayFieldEditor({
  label,
  path,
  items,
  itemLabel = "Item",
  minItems = 0,
  itemKind,
  itemFields = [],
  errors,
  onChange,
  onOpenMediaPicker,
  renderField,
}: ArrayFieldEditorProps) {
  const [collapsedMap, setCollapsedMap] = useState<Record<number, boolean>>({});
  const arrayError = errors[path];

  function handleAdd() {
    const newItem =
      itemKind === "imageRef"
        ? { src: "", alt: "" }
        : buildDefaultObjectFromFields(itemFields);
    const next = [...items, newItem];
    onChange(next);
    setCollapsedMap((prev) => ({ ...prev, [next.length - 1]: false }));
  }

  function handleRemove(index: number) {
    if (items.length <= minItems) return;
    onChange(items.filter((_, idx) => idx !== index));
    setCollapsedMap((prev) => {
      const nextMap: Record<number, boolean> = {};
      for (const [keyStr, collapsed] of Object.entries(prev)) {
        const key = Number(keyStr);
        if (key < index) {
          nextMap[key] = collapsed;
        } else if (key > index) {
          nextMap[key - 1] = collapsed;
        }
      }
      return nextMap;
    });
  }

  function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
    setCollapsedMap((prev) => {
      const nextMap = { ...prev };
      const sourceCollapsed = Boolean(prev[index]);
      const targetCollapsed = Boolean(prev[target]);
      if (targetCollapsed) {
        nextMap[index] = true;
      } else {
        delete nextMap[index];
      }
      if (sourceCollapsed) {
        nextMap[target] = true;
      } else {
        delete nextMap[target];
      }
      return nextMap;
    });
  }

  function handleItemFieldChange(index: number, key: string, nextVal: unknown) {
    const current = items[index];
    const record =
      current && typeof current === "object"
        ? { ...(current as Record<string, unknown>) }
        : {};
    if (nextVal === undefined) {
      delete record[key];
    } else {
      record[key] = nextVal;
    }
    const copy = [...items];
    copy[index] = record;
    onChange(copy);
  }

  return (
    <div className="space-y-3 rounded-xl border border-solid border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold text-navy">{label}</span>
          <span className="ml-2 text-[11px] font-medium text-secondary">
            ({items.length} {items.length === 1 ? "item" : "items"}
            {minItems > 0 ? ` · min ${minItems}` : ""})
          </span>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
        >
          <Plus className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
          Add {itemLabel}
        </button>
      </div>

      {arrayError && <p className="text-xs text-red-600">{arrayError}</p>}

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white px-3 py-4 text-center text-xs text-secondary">
          No {itemLabel.toLowerCase()}s added yet. Click &ldquo;Add {itemLabel}&rdquo; to create one.
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item, index) => {
            const itemPath = `${path}.${index}`;
            const record =
              item && typeof item === "object"
                ? (item as Record<string, unknown>)
                : {};
            const hasItemError = Object.keys(errors).some(
              (errKey) => errKey === itemPath || errKey.startsWith(`${itemPath}.`)
            );
            const isCollapsed = !hasItemError && Boolean(collapsedMap[index]);

            return (
              <div
                key={index}
                className={`rounded-lg border border-solid bg-white shadow-xs ${
                  hasItemError ? "border-red-300" : "border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedMap((prev) => ({
                        ...prev,
                        [index]: !isCollapsed,
                      }))
                    }
                    className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-xs font-semibold text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
                    )}
                    <span className="truncate">
                      {getItemSummary(item, index, itemLabel)}
                    </span>
                    {hasItemError && (
                      <span className="ml-1 shrink-0 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                        Needs attention
                      </span>
                    )}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMove(index, -1)}
                      aria-label={`Move ${itemLabel} ${index + 1} up`}
                      className="rounded p-1 text-secondary hover:bg-slate-100 hover:text-navy disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={index === items.length - 1}
                      onClick={() => handleMove(index, 1)}
                      aria-label={`Move ${itemLabel} ${index + 1} down`}
                      className="rounded p-1 text-secondary hover:bg-slate-100 hover:text-navy disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={items.length <= minItems}
                      onClick={() => handleRemove(index)}
                      aria-label={`Remove ${itemLabel} ${index + 1}`}
                      className="rounded p-1 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {!isCollapsed && (
                  <div className="space-y-3 p-3">
                    {itemKind === "imageRef" ? (
                      <div className="grid gap-3 sm:grid-cols-[80px_1fr]">
                        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg border border-solid border-slate-200 bg-slate-50">
                          {isPreviewableImageUrl(String(record.src ?? "")) ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={String(record.src ?? "")}
                              alt={String(record.alt ?? "")}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <ImageIcon className="h-5 w-5 text-slate-300" aria-hidden="true" />
                          )}
                        </div>
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={String(record.src ?? "")}
                              onChange={(e) =>
                                handleItemFieldChange(index, "src", e.target.value)
                              }
                              placeholder="/seed-assets/... or https://..."
                              aria-label={`${itemLabel} ${index + 1} image URL`}
                              className="flex-1 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                onOpenMediaPicker((asset) => {
                                  const copy = [...items];
                                  copy[index] = {
                                    src: asset.secureUrl,
                                    alt:
                                      typeof record.alt === "string" && record.alt.trim()
                                        ? record.alt
                                        : asset.altText || asset.filename || "",
                                  };
                                  onChange(copy);
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                            >
                              <ImageIcon className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
                              Pick
                            </button>
                          </div>
                          {errors[`${itemPath}.src`] && (
                            <p className="text-xs text-red-600">{errors[`${itemPath}.src`]}</p>
                          )}
                          <input
                            type="text"
                            value={String(record.alt ?? "")}
                            onChange={(e) =>
                              handleItemFieldChange(index, "alt", e.target.value)
                            }
                            placeholder="Alt text description"
                            aria-label={`${itemLabel} ${index + 1} alt text`}
                            className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                          />
                        </div>
                      </div>
                    ) : (
                      itemFields.map((subField) => (
                        <div key={subField.key}>
                          {renderField({
                            field: subField,
                            value: record[subField.key],
                            path: `${itemPath}.${subField.key}`,
                            onChange: (nextVal) =>
                              handleItemFieldChange(index, subField.key, nextVal),
                          })}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
