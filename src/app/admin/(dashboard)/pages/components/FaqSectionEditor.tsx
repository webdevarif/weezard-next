"use client";

/**
 * @fileoverview Category-aware FAQ section editor for the CMS Page Builder.
 * Allows admins to manage filter categories and directly add, edit, reorder,
 * or reassign FAQ items under each specific category while preserving the
 * flat `{ title, subtitle, categories, items }` section payload.
 */

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react";

interface FaqItemRecord {
  id?: string;
  category?: string;
  question: string;
  answer: string;
}

export interface FaqSectionEditorProps {
  sectionPrefix: string;
  value: Record<string, unknown>;
  errors: Record<string, string>;
  onChange: (nextValue: Record<string, unknown>) => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

function normalizeItems(raw: unknown): FaqItemRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry) => {
    if (!entry || typeof entry !== "object") {
      return { question: "", answer: "" };
    }
    const rec = entry as Record<string, unknown>;
    return {
      ...(typeof rec.id === "string" && rec.id ? { id: rec.id } : {}),
      ...(typeof rec.category === "string" ? { category: rec.category } : {}),
      question: typeof rec.question === "string" ? rec.question : "",
      answer: typeof rec.answer === "string" ? rec.answer : "",
    };
  });
}

function normalizeCategories(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((c) => (typeof c === "string" ? c : String(c ?? "")));
}

export default function FaqSectionEditor({
  sectionPrefix,
  value,
  errors,
  onChange,
}: FaqSectionEditorProps) {
  const title = typeof value.title === "string" ? value.title : "";
  const subtitle = typeof value.subtitle === "string" ? value.subtitle : "";
  const categories = normalizeCategories(value.categories);
  const items = normalizeItems(value.items);

  const [selectedCategory, setSelectedCategory] = useState<string>(
    categories[0] ?? "__uncategorized__"
  );
  const [collapsedMap, setCollapsedMap] = useState<Record<number, boolean>>({});

  const trimmedCategories = categories.map((c) => c.trim()).filter(Boolean);
  const uncategorizedIndices = items
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => {
      const cat = item.category?.trim() ?? "";
      return !cat || !trimmedCategories.includes(cat);
    })
    .map(({ idx }) => idx);

  const activeTab =
    selectedCategory === "__uncategorized__" && uncategorizedIndices.length > 0
      ? "__uncategorized__"
      : trimmedCategories.includes(selectedCategory)
        ? selectedCategory
        : trimmedCategories[0] ?? "__uncategorized__";

  const visibleEntries = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => {
      const cat = item.category?.trim() ?? "";
      if (activeTab === "__uncategorized__") {
        return !cat || !trimmedCategories.includes(cat);
      }
      return cat === activeTab;
    });

  function updateSection(patch: Partial<Record<string, unknown>>) {
    onChange({ ...value, ...patch });
  }

  function handleAddCategory() {
    const base = "New Category";
    let candidate = base;
    let counter = 2;
    while (trimmedCategories.includes(candidate)) {
      candidate = `${base} ${counter++}`;
    }
    updateSection({ categories: [...categories, candidate] });
    setSelectedCategory(candidate);
  }

  function handleRenameCategory(catIndex: number, nextName: string) {
    const prevName = categories[catIndex]?.trim() ?? "";
    const nextCategories = categories.map((c, idx) =>
      idx === catIndex ? nextName : c
    );
    const nextItems =
      prevName && nextName.trim()
        ? items.map((item) =>
            (item.category?.trim() ?? "") === prevName
              ? { ...item, category: nextName.trim() }
              : item
          )
        : items;
    updateSection({ categories: nextCategories, items: nextItems });
    if (activeTab === prevName && nextName.trim()) {
      setSelectedCategory(nextName.trim());
    }
  }

  function handleMoveCategory(catIndex: number, dir: -1 | 1) {
    const target = catIndex + dir;
    if (target < 0 || target >= categories.length) return;
    const copy = [...categories];
    const [moved] = copy.splice(catIndex, 1);
    copy.splice(target, 0, moved);
    updateSection({ categories: copy });
  }

  function handleRemoveCategory(catIndex: number) {
    const removed = categories[catIndex]?.trim() ?? "";
    const nextCategories = categories.filter((_, idx) => idx !== catIndex);
    updateSection({ categories: nextCategories });
    if (activeTab === removed) {
      setSelectedCategory(nextCategories[0]?.trim() || "__uncategorized__");
    }
  }

  function handleAddFaqUnderActiveCategory() {
    const targetCategory =
      activeTab === "__uncategorized__" ? trimmedCategories[0] ?? "" : activeTab;
    const nextItems: FaqItemRecord[] = [
      ...items,
      {
        ...(targetCategory ? { category: targetCategory } : {}),
        question: "",
        answer: "",
      },
    ];
    updateSection({ items: nextItems });
    setCollapsedMap((prev) => ({ ...prev, [nextItems.length - 1]: false }));
  }

  function handleUpdateItem(itemIndex: number, patch: Partial<FaqItemRecord>) {
    const nextItems = items.map((item, idx) =>
      idx === itemIndex ? { ...item, ...patch } : item
    );
    updateSection({ items: nextItems });
  }

  function handleRemoveItem(itemIndex: number) {
    if (items.length <= 1) return;
    updateSection({ items: items.filter((_, idx) => idx !== itemIndex) });
  }

  function handleMoveItem(itemIndex: number, dir: -1 | 1) {
    const target = itemIndex + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(itemIndex, 1);
    copy.splice(target, 0, moved);
    updateSection({ items: copy });
  }

  const titleError = errors[`${sectionPrefix}.title`];
  const subtitleError = errors[`${sectionPrefix}.subtitle`];
  const itemsError = errors[`${sectionPrefix}.items`];

  return (
    <div className="space-y-5">
      {/* Section Title */}
      <div className="space-y-1.5">
        <label
          htmlFor={`field-${sectionPrefix}-title`}
          className="block text-xs font-semibold text-navy"
        >
          Section Title <span className="text-red-500">*</span>
        </label>
        <input
          id={`field-${sectionPrefix}-title`}
          type="text"
          value={title}
          onChange={(e) => updateSection({ title: e.target.value })}
          className={INPUT_CLASS}
        />
        {titleError && (
          <p className="text-xs font-medium text-red-600">{titleError}</p>
        )}
      </div>

      {/* Bottom Conclusion / Subtitle */}
      <div className="space-y-1.5">
        <label
          htmlFor={`field-${sectionPrefix}-subtitle`}
          className="block text-xs font-semibold text-navy"
        >
          Subtitle / Conclusion Text
        </label>
        <textarea
          id={`field-${sectionPrefix}-subtitle`}
          rows={3}
          value={subtitle}
          onChange={(e) => updateSection({ subtitle: e.target.value })}
          className={INPUT_CLASS}
        />
        {subtitleError && (
          <p className="text-xs font-medium text-red-600">{subtitleError}</p>
        )}
      </div>

      {/* Filter Categories Management */}
      <div className="space-y-2.5 rounded-xl border border-solid border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-navy">Filter Categories</span>
          <button
            type="button"
            onClick={handleAddCategory}
            className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Category
          </button>
        </div>

        <div className="space-y-2">
          {categories.map((cat, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                aria-label={`Category ${idx + 1}`}
                value={cat}
                onChange={(e) => handleRenameCategory(idx, e.target.value)}
                placeholder="Category name"
                className={INPUT_CLASS}
              />
              <button
                type="button"
                aria-label={`Move Category ${idx + 1} up`}
                onClick={() => handleMoveCategory(idx, -1)}
                disabled={idx === 0}
                className="rounded-md border border-solid border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={`Move Category ${idx + 1} down`}
                onClick={() => handleMoveCategory(idx, 1)}
                disabled={idx === categories.length - 1}
                className="rounded-md border border-solid border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={`Remove Category ${idx + 1}`}
                onClick={() => handleRemoveCategory(idx)}
                className="rounded-md border border-solid border-slate-200 p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Category-Grouped FAQ Items */}
      <div className="space-y-3 rounded-xl border border-solid border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-navy">
              FAQ Items by Category
            </span>
            <span className="ml-2 text-[11px] font-medium text-secondary">
              ({items.length} total · min 1)
            </span>
          </div>
          <button
            type="button"
            onClick={handleAddFaqUnderActiveCategory}
            className="inline-flex items-center gap-1 rounded-lg border border-solid border-blue bg-blue px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {activeTab === "__uncategorized__"
              ? "Add FAQ"
              : `Add FAQ to "${activeTab}"`}
          </button>
        </div>

        {itemsError && (
          <p className="text-xs font-medium text-red-600">{itemsError}</p>
        )}

        {/* Category Selector Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-solid border-slate-200 pb-3">
          {trimmedCategories.map((cat) => {
            const count = items.filter(
              (item) => (item.category?.trim() ?? "") === cat
            ).length;
            const isActive = activeTab === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-blue text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-white text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
          {uncategorizedIndices.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedCategory("__uncategorized__")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                activeTab === "__uncategorized__"
                  ? "bg-amber-600 text-white"
                  : "bg-amber-50 text-amber-800 hover:bg-amber-100"
              }`}
            >
              <span>Uncategorized</span>
              <span className="rounded-full bg-white/80 px-1.5 py-0.5 text-[10px] text-amber-900">
                {uncategorizedIndices.length}
              </span>
            </button>
          )}
        </div>

        {/* Items Under Selected Category */}
        {visibleEntries.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center text-xs text-secondary">
            No FAQ items under{" "}
            <strong className="text-navy">{activeTab}</strong> yet. Click{" "}
            <span className="font-semibold text-blue">
              + Add FAQ to &ldquo;{activeTab}&rdquo;
            </span>{" "}
            to add one.
          </div>
        ) : (
          <div className="space-y-2.5">
            {visibleEntries.map(({ item, index }, localIdx) => {
              const isCollapsed = Boolean(collapsedMap[index]);
              const qError = errors[`${sectionPrefix}.items.${index}.question`];
              const aError = errors[`${sectionPrefix}.items.${index}.answer`];
              const summaryText = item.question.trim()
                ? item.question.trim().length > 52
                  ? `${item.question.trim().slice(0, 52)}…`
                  : item.question.trim()
                : `FAQ #${localIdx + 1}`;

              return (
                <div
                  key={index}
                  className="rounded-lg border border-solid border-slate-200 bg-slate-50/50"
                >
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedMap((prev) => ({
                          ...prev,
                          [index]: !prev[index],
                        }))
                      }
                      className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-xs font-semibold text-navy"
                    >
                      {isCollapsed ? (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span className="truncate">
                        #{localIdx + 1}: {summaryText}
                      </span>
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Move FAQ ${index + 1} up`}
                        onClick={() => handleMoveItem(index, -1)}
                        disabled={index === 0}
                        className="rounded p-1 text-slate-500 hover:bg-white disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move FAQ ${index + 1} down`}
                        onClick={() => handleMoveItem(index, 1)}
                        disabled={index === items.length - 1}
                        className="rounded p-1 text-slate-500 hover:bg-white disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove FAQ ${index + 1}`}
                        onClick={() => handleRemoveItem(index)}
                        disabled={items.length <= 1}
                        className="rounded p-1 text-red-600 hover:bg-red-50 disabled:opacity-35"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {!isCollapsed && (
                    <div className="space-y-3 border-t border-solid border-slate-200 bg-white p-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-navy">
                            Category
                          </label>
                          <select
                            value={item.category ?? ""}
                            onChange={(e) =>
                              handleUpdateItem(index, {
                                category: e.target.value,
                              })
                            }
                            className={INPUT_CLASS}
                          >
                            <option value="">Uncategorized</option>
                            {trimmedCategories.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-navy">
                            Custom ID (optional)
                          </label>
                          <input
                            type="text"
                            value={item.id ?? ""}
                            onChange={(e) =>
                              handleUpdateItem(index, {
                                id: e.target.value || undefined,
                              })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-navy">
                          Question <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={item.question}
                          onChange={(e) =>
                            handleUpdateItem(index, { question: e.target.value })
                          }
                          className={INPUT_CLASS}
                        />
                        {qError && (
                          <p className="text-xs font-medium text-red-600">
                            {qError}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-navy">
                          Answer <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          rows={3}
                          value={item.answer}
                          onChange={(e) =>
                            handleUpdateItem(index, { answer: e.target.value })
                          }
                          className={INPUT_CLASS}
                        />
                        {aError && (
                          <p className="text-xs font-medium text-red-600">
                            {aError}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
