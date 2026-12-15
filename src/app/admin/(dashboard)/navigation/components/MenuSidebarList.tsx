"use client";

/**
 * @fileoverview Left-column sidebar list of named `NavigationMenu` records with
 * inline menu creation, rename, and slot-guarded deletion controls.
 */

import { useState, type FormEvent } from "react";
import { Plus, Trash2, Pencil, Check, X } from "lucide-react";
import type { AdminNavigationMenu } from "./types";

interface MenuSidebarListProps {
  menus: AdminNavigationMenu[];
  selectedMenuId: string | null;
  onSelectMenu: (id: string) => void;
  onCreateMenu: (payload: { name: string; description?: string }) => Promise<void>;
  onRenameMenu: (id: string, name: string) => Promise<void>;
  onDeleteMenu: (id: string) => Promise<void>;
}

export default function MenuSidebarList({
  menus,
  selectedMenuId,
  onSelectMenu,
  onCreateMenu,
  onRenameMenu,
  onDeleteMenu,
}: MenuSidebarListProps) {
  const [newName, setNewName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed || isCreating) return;
    setIsCreating(true);
    try {
      await onCreateMenu({ name: trimmed });
      setNewName("");
    } finally {
      setIsCreating(false);
    }
  }

  async function handleSaveRename(id: string) {
    const trimmed = editingName.trim();
    if (!trimmed || busyId) return;
    setBusyId(id);
    try {
      await onRenameMenu(id, trimmed);
      setEditingId(null);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(menu: AdminNavigationMenu) {
    if (busyId) return;
    setBusyId(menu.id);
    try {
      await onDeleteMenu(menu.id);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">Named Menus</h2>
        <span className="text-xs text-slate-500">{menus.length} total</span>
      </div>

      {/* Create new menu form */}
      <form onSubmit={handleCreate} className="flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New menu name..."
          className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isCreating || !newName.trim()}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </form>

      {/* Menu selection list */}
      <ul className="space-y-2">
        {menus.map((menu) => {
          const isSelected = menu.id === selectedMenuId;
          const isEditing = editingId === menu.id;

          return (
            <li
              key={menu.id}
              className={`rounded-lg border p-3 transition-colors ${
                isSelected
                  ? "border-blue-500 bg-blue-50/50"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              {isEditing ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    className="flex-1 rounded border border-slate-300 px-2 py-1 text-sm"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveRename(menu.id)}
                    disabled={busyId === menu.id}
                    aria-label="Save menu name"
                    className="rounded p-1 text-emerald-700 hover:bg-emerald-100"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    aria-label="Cancel rename"
                    className="rounded p-1 text-slate-500 hover:bg-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectMenu(menu.id)}
                    className="flex-1 text-left"
                  >
                    <p className="text-sm font-semibold text-slate-900">
                      {menu.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {menu.itemCount} items · /{menu.slug}
                    </p>
                    {menu.assignedSlots.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {menu.assignedSlots.map((slot) => (
                          <span
                            key={slot}
                            className="inline-flex rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-medium text-indigo-700"
                          >
                            {slot}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(menu.id);
                        setEditingName(menu.name);
                      }}
                      aria-label={`Rename ${menu.name}`}
                      className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(menu)}
                      disabled={busyId === menu.id}
                      aria-label={`Delete ${menu.name}`}
                      className="rounded p-1 text-rose-600 hover:bg-rose-100 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
