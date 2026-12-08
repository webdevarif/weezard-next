"use client";

/**
 * @fileoverview Footer settings form tab inside `/admin/navigation`.
 * Manages footer menu columns, legal links, proposal box copy, Let's Talk CTA,
 * contact details, WhatsApp URL, social links list, and copyright notice.
 */

import { useState, type FormEvent } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import {
  SOCIAL_PLATFORMS,
  type SocialPlatform,
} from "@/lib/validation/navigation";
import type { AdminNavigationMenu, AdminSiteChromeConfig } from "./types";

interface FooterSettingsTabProps {
  config: AdminSiteChromeConfig;
  menus: AdminNavigationMenu[];
  onSave: (nextConfig: AdminSiteChromeConfig) => Promise<void>;
}

export default function FooterSettingsTab({
  config,
  menus,
  onSave,
}: FooterSettingsTabProps) {
  const [form, setForm] = useState<AdminSiteChromeConfig>(config);
  const [isSaving, setIsSaving] = useState(false);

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

  function addSocialLink() {
    setForm((prev) => ({
      ...prev,
      footerSocialLinks: [
        ...prev.footerSocialLinks,
        { platform: "facebook", label: "Facebook", url: "https://facebook.com" },
      ],
    }));
  }

  function updateSocialLink(
    index: number,
    patch: Partial<{ platform: SocialPlatform; label: string; url: string }>
  ) {
    setForm((prev) => ({
      ...prev,
      footerSocialLinks: prev.footerSocialLinks.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item
      ),
    }));
  }

  function removeSocialLink(index: number) {
    setForm((prev) => ({
      ...prev,
      footerSocialLinks: prev.footerSocialLinks.filter((_, idx) => idx !== index),
    }));
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Footer Settings</h2>
        <p className="text-xs text-slate-500">
          Configure footer columns, proposal box, contact info, social icons, and legal links.
        </p>
      </div>

      {/* Menu Columns */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-800">Link Columns</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2 rounded-lg border border-slate-200 p-3">
            <label className="block text-xs font-medium text-slate-600">
              Column 1 Title
            </label>
            <input
              type="text"
              value={form.footerCol1Title}
              onChange={(e) =>
                setForm((p) => ({ ...p, footerCol1Title: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              required
            />
            <label className="block text-xs font-medium text-slate-600">
              Column 1 Menu
            </label>
            <select
              value={form.footerCol1MenuId ?? ""}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  footerCol1MenuId: e.target.value || null,
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            >
              <option value="">None</option>
              {menus.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 rounded-lg border border-slate-200 p-3">
            <label className="block text-xs font-medium text-slate-600">
              Column 2 Title
            </label>
            <input
              type="text"
              value={form.footerCol2Title}
              onChange={(e) =>
                setForm((p) => ({ ...p, footerCol2Title: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              required
            />
            <label className="block text-xs font-medium text-slate-600">
              Column 2 Menu
            </label>
            <select
              value={form.footerCol2MenuId ?? ""}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  footerCol2MenuId: e.target.value || null,
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            >
              <option value="">None</option>
              {menus.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 rounded-lg border border-slate-200 p-3">
            <label className="block text-xs font-medium text-slate-600">
              Bottom Legal Links Menu
            </label>
            <select
              value={form.footerLegalMenuId ?? ""}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  footerLegalMenuId: e.target.value || null,
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            >
              <option value="">None</option>
              {menus.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Proposal Box & Let's Talk */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Proposal Box Heading
          </label>
          <input
            type="text"
            value={form.footerProposalTitle}
            onChange={(e) =>
              setForm((p) => ({ ...p, footerProposalTitle: e.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Proposal Input Placeholder
          </label>
          <input
            type="text"
            value={form.footerProposalPlaceholder}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                footerProposalPlaceholder: e.target.value,
              }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Proposal Button Label
          </label>
          <input
            type="text"
            value={form.footerProposalButtonLabel}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                footerProposalButtonLabel: e.target.value,
              }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Secondary Banner Label
          </label>
          <input
            type="text"
            value={form.footerLetsTalkLabel}
            onChange={(e) =>
              setForm((p) => ({ ...p, footerLetsTalkLabel: e.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Secondary Banner Link
          </label>
          <input
            type="text"
            value={form.footerLetsTalkHref}
            onChange={(e) =>
              setForm((p) => ({ ...p, footerLetsTalkHref: e.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
        </div>
      </div>

      {/* Contact Details */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-800">Contact Info & WhatsApp</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Contact Column Title
            </label>
            <input
              type="text"
              value={form.footerContactTitle}
              onChange={(e) =>
                setForm((p) => ({ ...p, footerContactTitle: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Address Display Text
            </label>
            <input
              type="text"
              value={form.footerAddress}
              onChange={(e) =>
                setForm((p) => ({ ...p, footerAddress: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Google Maps URL
            </label>
            <input
              type="text"
              value={form.footerAddressUrl}
              onChange={(e) =>
                setForm((p) => ({ ...p, footerAddressUrl: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Email Address
            </label>
            <input
              type="email"
              value={form.footerEmail}
              onChange={(e) =>
                setForm((p) => ({ ...p, footerEmail: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Phone Number
            </label>
            <input
              type="text"
              value={form.footerPhone}
              onChange={(e) =>
                setForm((p) => ({ ...p, footerPhone: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              WhatsApp Floating Button URL
            </label>
            <input
              type="text"
              value={form.footerWhatsappUrl ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, footerWhatsappUrl: e.target.value || null }))
              }
              placeholder="https://wa.me/..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800">Social Links</h3>
          <button
            type="button"
            onClick={addSocialLink}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Social Link
          </button>
        </div>
        <div className="space-y-2">
          {form.footerSocialLinks.map((social, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 p-3 md:grid-cols-[140px_1fr_1fr_auto]"
            >
              <select
                value={social.platform}
                onChange={(e) =>
                  updateSocialLink(idx, {
                    platform: e.target.value as SocialPlatform,
                  })
                }
                className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm capitalize"
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={social.label}
                onChange={(e) =>
                  updateSocialLink(idx, { label: e.target.value })
                }
                placeholder="Accessible Label"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                required
              />
              <input
                type="text"
                value={social.url}
                onChange={(e) => updateSocialLink(idx, { url: e.target.value })}
                placeholder="https://..."
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                required
              />
              <button
                type="button"
                onClick={() => removeSocialLink(idx)}
                aria-label="Remove social link"
                className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Copyright */}
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">
          Copyright Text (use {"{year}"} for automatic current year)
        </label>
        <input
          type="text"
          value={form.footerCopyright}
          onChange={(e) =>
            setForm((p) => ({ ...p, footerCopyright: e.target.value }))
          }
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          required
        />
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-4">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {isSaving ? "Saving..." : "Save Footer Settings"}
        </button>
      </div>
    </form>
  );
}
