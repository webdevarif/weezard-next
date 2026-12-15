"use client";

/**
 * @fileoverview Header settings form tab inside `/admin/navigation`.
 * Configures the header logo (via `MediaPicker`), assigned header menu,
 * and header CTA button label/action/link.
 */

import { useState, type FormEvent } from "react";
import { Image as ImageIcon, Save, X } from "lucide-react";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import type { NavigationActionType } from "@/lib/validation/navigation";
import MediaPicker from "../../components/MediaPicker";
import type { MediaAssetDto } from "../../media/types";
import type { AdminNavigationMenu, AdminSiteChromeConfig } from "./types";

interface HeaderSettingsTabProps {
  config: AdminSiteChromeConfig;
  menus: AdminNavigationMenu[];
  onSave: (nextConfig: AdminSiteChromeConfig) => Promise<void>;
}

export default function HeaderSettingsTab({
  config,
  menus,
  onSave,
}: HeaderSettingsTabProps) {
  const [form, setForm] = useState<AdminSiteChromeConfig>(config);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  function handleSelectLogo(asset: MediaAssetDto) {
    setForm((prev) => ({
      ...prev,
      headerLogoId: asset.id,
      headerLogo: {
        id: asset.id,
        url: asset.url,
        secureUrl: asset.secureUrl,
        filename: asset.filename,
        altText: asset.altText,
        width: asset.width,
        height: asset.height,
      },
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    try {
      await onSave(form);
    } finally {
      setIsSaving(false);
    }
  }

  const previewUrl =
    form.headerLogo?.secureUrl ?? form.headerLogo?.url ?? "/header-logo.svg";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Header Settings</h2>
        <p className="text-xs text-slate-500">
          Changes apply to both English and Portuguese public headers.
        </p>
      </div>

      {/* Logo picker */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">
          Header Logo
        </label>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-44 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-2">
            <SafeMediaImage
              asset={{
                secureUrl: previewUrl,
                url: previewUrl,
                altText: form.headerLogoAlt,
              }}
              alt={form.headerLogoAlt}
              width={162}
              height={50}
              className="max-h-12 w-auto object-contain"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ImageIcon className="h-4 w-4" />
              Choose from Media Library
            </button>
            {form.headerLogoId && (
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    headerLogoId: null,
                    headerLogo: null,
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50"
              >
                <X className="h-3.5 w-3.5" />
                Reset to Default
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Logo Alt Text
          </label>
          <input
            type="text"
            value={form.headerLogoAlt}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, headerLogoAlt: e.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Assigned Header Menu
          </label>
          <select
            value={form.headerMenuId ?? ""}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                headerMenuId: e.target.value || null,
              }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">None</option>
            {menus.map((menu) => (
              <option key={menu.id} value={menu.id}>
                {menu.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            CTA Button Label
          </label>
          <input
            type="text"
            value={form.headerCtaLabel}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, headerCtaLabel: e.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            CTA Action
          </label>
          <select
            value={form.headerCtaAction}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                headerCtaAction: e.target.value as NavigationActionType,
              }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="CONSULTATION_MODAL">Open Consultation Modal</option>
            <option value="LINK">Navigate to Link</option>
          </select>
        </div>

        {form.headerCtaAction === "LINK" && (
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              CTA Link URL
            </label>
            <input
              type="text"
              value={form.headerCtaHref ?? ""}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, headerCtaHref: e.target.value }))
              }
              placeholder="/contact-us"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
        )}
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-4">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {isSaving ? "Saving..." : "Save Header Settings"}
        </button>
      </div>

      <MediaPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={handleSelectLogo}
      />
    </form>
  );
}
