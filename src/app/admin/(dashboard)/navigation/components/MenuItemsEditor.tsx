"use client";

/**
 * @fileoverview 2-level `NavigationMenuItem` editor for a selected `NavigationMenu`.
 * Supports adding top-level or dropdown child items, editing labels/actions/URLs,
 * toggling publish status, reordering siblings with Up/Down buttons, and deleting.
 */

import { useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  CornerDownRight,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { NavigationActionType } from "@/lib/validation/navigation";
import type { AdminNavigationMenu, AdminNavigationMenuItem } from "./types";

interface MenuItemsEditorProps {
  menu: AdminNavigationMenu | null;
  onAddItem: (
    menuId: string,
    payload: {
      label: string;
      parentId: string | null;
      actionType: NavigationActionType;
      href: string | null;
      openInNewTab: boolean;
      isPublished: boolean;
    }
  ) => Promise<void>;
  onUpdateItem: (
    menuId: string,
    itemId: string,
    payload: Partial<{
      label: string;
      actionType: NavigationActionType;
      href: string | null;
      openInNewTab: boolean;
      isPublished: boolean;
    }>
  ) => Promise<void>;
  onReorderItems: (
    menuId: string,
    parentId: string | null,
    orderedIds: string[]
  ) => Promise<void>;
  onDeleteItem: (menuId: string, itemId: string) => Promise<void>;
}

export default function MenuItemsEditor({
  menu,
  onAddItem,
  onUpdateItem,
  onReorderItems,
  onDeleteItem,
}: MenuItemsEditorProps) {
  const [label, setLabel] = useState("");
  const [parentId, setParentId] = useState<string>("");
  const [actionType, setActionType] = useState<NavigationActionType>("LINK");
  const [href, setHref] = useState("/");
  const [openInNewTab, setOpenInNewTab] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editActionType, setEditActionType] =
    useState<NavigationActionType>("LINK");
  const [editHref, setEditHref] = useState("");
  const [editOpenInNewTab, setEditOpenInNewTab] = useState(false);

  if (!menu) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Select or create a menu on the left to manage its navigation items.
      </div>
    );
  }

  const currentMenuId = menu.id;
  const allItems = menu.items ?? [];
  const topLevelItems = allItems
    .filter((item) => item.parentId === null)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const childrenByParent = new Map<string, AdminNavigationMenuItem[]>();
  for (const item of allItems) {
    if (!item.parentId) continue;
    const list = childrenByParent.get(item.parentId) ?? [];
    list.push(item);
    childrenByParent.set(item.parentId, list);
  }
  for (const [, list] of childrenByParent) {
    list.sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async function handleCreateItem(e: FormEvent) {
    e.preventDefault();
    if (!menu || !label.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onAddItem(menu.id, {
        label: label.trim(),
        parentId: parentId || null,
        actionType,
        href: actionType === "LINK" ? href.trim() : null,
        openInNewTab,
        isPublished: true,
      });
      setLabel("");
      setHref("/");
      setParentId("");
      setOpenInNewTab(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  function startEditing(item: AdminNavigationMenuItem) {
    setEditingItemId(item.id);
    setEditLabel(item.label);
    setEditActionType(item.actionType);
    setEditHref(item.href ?? "/");
    setEditOpenInNewTab(item.openInNewTab);
  }

  async function saveEdit(itemId: string) {
    if (!menu || !editLabel.trim()) return;
    await onUpdateItem(menu.id, itemId, {
      label: editLabel.trim(),
      actionType: editActionType,
      href: editActionType === "LINK" ? editHref.trim() : null,
      openInNewTab: editOpenInNewTab,
    });
    setEditingItemId(null);
  }

  async function moveSibling(
    siblings: AdminNavigationMenuItem[],
    index: number,
    direction: -1 | 1,
    siblingParentId: string | null
  ) {
    if (!menu) return;
    const target = index + direction;
    if (target < 0 || target >= siblings.length) return;
    const nextOrder = siblings.map((s) => s.id);
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(target, 0, moved);
    await onReorderItems(menu.id, siblingParentId, nextOrder);
  }

  function renderItemRow(
    item: AdminNavigationMenuItem,
    siblings: AdminNavigationMenuItem[],
    index: number,
    isChild: boolean
  ) {
    const isEditing = editingItemId === item.id;

    return (
      <div
        key={item.id}
        className={`rounded-lg border p-3 ${
          isChild
            ? "ml-6 border-slate-200 bg-slate-50/70"
            : "border-slate-200 bg-white"
        }`}
      >
        {isEditing ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                placeholder="Label"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
              <select
                value={editActionType}
                onChange={(e) =>
                  setEditActionType(e.target.value as NavigationActionType)
                }
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              >
                <option value="LINK">Link</option>
                <option value="CONSULTATION_MODAL">Open Consultation Modal</option>
              </select>
              {editActionType === "LINK" && (
                <input
                  type="text"
                  value={editHref}
                  onChange={(e) => setEditHref(e.target.value)}
                  placeholder="/path or https://..."
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={editOpenInNewTab}
                  onChange={(e) => setEditOpenInNewTab(e.target.checked)}
                />
                Open in new tab
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingItemId(null)}
                  className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => saveEdit(item.id)}
                  className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-medium text-white"
                >
                  Save Item
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {isChild && (
                <CornerDownRight className="h-4 w-4 text-slate-400" />
              )}
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {item.label}
                  </span>
                  {!item.isPublished && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                      Hidden
                    </span>
                  )}
                  {item.actionType === "CONSULTATION_MODAL" && (
                    <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-medium text-purple-800">
                      Consultation Modal
                    </span>
                  )}
                </div>
                {item.actionType === "LINK" && (
                  <p className="text-xs text-slate-500">
                    {item.href}
                    {item.openInNewTab ? " (new tab)" : ""}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={index === 0}
                onClick={() =>
                  moveSibling(siblings, index, -1, item.parentId)
                }
                aria-label={`Move ${item.label} up`}
                className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={index === siblings.length - 1}
                onClick={() => moveSibling(siblings, index, 1, item.parentId)}
                aria-label={`Move ${item.label} down`}
                className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateItem(currentMenuId, item.id, {
                    isPublished: !item.isPublished,
                  })
                }
                aria-label={
                  item.isPublished
                    ? `Hide ${item.label}`
                    : `Publish ${item.label}`
                }
                className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
              >
                {item.isPublished ? (
                  <Eye className="h-3.5 w-3.5" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => startEditing(item)}
                aria-label={`Edit ${item.label}`}
                className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteItem(currentMenuId, item.id)}
                aria-label={`Delete ${item.label}`}
                className="rounded p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{menu.name}</h2>
          <p className="text-xs text-slate-500">
            Up to 2 levels deep (top-level links and dropdown sub-items).
          </p>
        </div>
      </div>

      {/* Add new item form */}
      <form
        onSubmit={handleCreateItem}
        className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          Add Menu Item
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label (e.g. Services)"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            required
          />
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Top-level item</option>
            {topLevelItems.map((top) => (
              <option key={top.id} value={top.id}>
                Sub-item of: {top.label}
              </option>
            ))}
          </select>
          <select
            value={actionType}
            onChange={(e) =>
              setActionType(e.target.value as NavigationActionType)
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="LINK">Navigate to Link</option>
            <option value="CONSULTATION_MODAL">Open Consultation Modal</option>
          </select>
          {actionType === "LINK" ? (
            <input
              type="text"
              value={href}
              onChange={(e) => setHref(e.target.value)}
              placeholder="/path or https://..."
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              required
            />
          ) : (
            <div className="flex items-center px-2 text-xs text-slate-500">
              Opens modal on click
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={openInNewTab}
              onChange={(e) => setOpenInNewTab(e.target.checked)}
            />
            Open link in new tab
          </label>
          <button
            type="submit"
            disabled={isSubmitting || !label.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Item
          </button>
        </div>
      </form>

      {/* 2-level items tree */}
      <div className="space-y-3">
        {topLevelItems.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            This menu has no items yet. Add one above.
          </p>
        ) : (
          topLevelItems.map((item, idx) => {
            const children = childrenByParent.get(item.id) ?? [];
            return (
              <div key={item.id} className="space-y-2">
                {renderItemRow(item, topLevelItems, idx, false)}
                {children.map((child, cIdx) =>
                  renderItemRow(child, children, cIdx, true)
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
