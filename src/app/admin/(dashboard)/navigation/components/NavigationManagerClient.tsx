"use client";

/**
 * @fileoverview Client workspace for `/admin/navigation` with three tabs:
 * Menus (create/rename/delete menus and 2-level items), Header, and Footer.
 */

import { useState } from "react";
import type { NavigationActionType } from "@/lib/validation/navigation";
import FooterSettingsTab from "./FooterSettingsTab";
import HeaderSettingsTab from "./HeaderSettingsTab";
import MenuItemsEditor from "./MenuItemsEditor";
import MenuSidebarList from "./MenuSidebarList";
import type {
  AdminNavigationMenu,
  AdminSiteChromeConfig,
  NavigationTab,
} from "./types";

interface NavigationManagerClientProps {
  initialMenus: AdminNavigationMenu[];
  initialConfig: AdminSiteChromeConfig;
}

export default function NavigationManagerClient({
  initialMenus,
  initialConfig,
}: NavigationManagerClientProps) {
  const [activeTab, setActiveTab] = useState<NavigationTab>("menus");
  const [menus, setMenus] = useState<AdminNavigationMenu[]>(initialMenus);
  const [config, setConfig] = useState<AdminSiteChromeConfig>(initialConfig);
  const [selectedMenuId, setSelectedMenuId] = useState<string | null>(
    initialMenus[0]?.id ?? null
  );
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function reloadMenu(menuId: string) {
    const res = await fetch(`/api/admin/menus/${menuId}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to load menu");
    }
    setMenus((prev) =>
      prev.map((m) =>
        m.id === menuId
          ? {
              ...m,
              ...data.menu,
              itemCount: data.menu.items?.length ?? m.itemCount,
            }
          : m
      )
    );
  }

  async function reloadAllMenus() {
    const res = await fetch("/api/admin/menus");
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to load menus");
    }
    setMenus((prev) =>
      data.menus.map((summary: AdminNavigationMenu) => {
        const existing = prev.find((p) => p.id === summary.id);
        return {
          ...summary,
          items: existing?.items ?? [],
        };
      })
    );
  }

  async function handleSelectMenu(id: string) {
    setSelectedMenuId(id);
    setBanner(null);
    try {
      await reloadMenu(id);
    } catch (error) {
      setBanner({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to load menu",
      });
    }
  }

  async function handleCreateMenu(payload: {
    name: string;
    description?: string;
  }) {
    setBanner(null);
    const res = await fetch("/api/admin/menus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({ type: "error", text: data.error || "Failed to create menu" });
      return;
    }
    const created: AdminNavigationMenu = {
      ...data.menu,
      itemCount: 0,
      assignedSlots: [],
      items: [],
    };
    setMenus((prev) => [...prev, created]);
    setSelectedMenuId(created.id);
    setBanner({ type: "success", text: `Created menu "${created.name}".` });
  }

  async function handleRenameMenu(id: string, name: string) {
    setBanner(null);
    const res = await fetch(`/api/admin/menus/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({ type: "error", text: data.error || "Failed to rename menu" });
      return;
    }
    setMenus((prev) =>
      prev.map((m) => (m.id === id ? { ...m, name: data.menu.name } : m))
    );
    setBanner({ type: "success", text: `Renamed menu to "${data.menu.name}".` });
  }

  async function handleDeleteMenu(id: string) {
    setBanner(null);
    const res = await fetch(`/api/admin/menus/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setBanner({ type: "error", text: data.error || "Failed to delete menu" });
      return;
    }
    const nextMenus = menus.filter((m) => m.id !== id);
    setMenus(nextMenus);
    if (selectedMenuId === id) {
      setSelectedMenuId(nextMenus[0]?.id ?? null);
    }
    setBanner({ type: "success", text: "Menu deleted." });
  }

  async function handleAddItem(
    menuId: string,
    payload: {
      label: string;
      parentId: string | null;
      actionType: NavigationActionType;
      href: string | null;
      openInNewTab: boolean;
      isPublished: boolean;
    }
  ) {
    setBanner(null);
    const res = await fetch(`/api/admin/menus/${menuId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({ type: "error", text: data.error || "Failed to add item" });
      return;
    }
    await reloadMenu(menuId);
    setBanner({ type: "success", text: `Added "${payload.label}".` });
  }

  async function handleUpdateItem(
    menuId: string,
    itemId: string,
    payload: Partial<{
      label: string;
      actionType: NavigationActionType;
      href: string | null;
      openInNewTab: boolean;
      isPublished: boolean;
    }>
  ) {
    setBanner(null);
    const res = await fetch(`/api/admin/menus/${menuId}/items/${itemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({ type: "error", text: data.error || "Failed to update item" });
      return;
    }
    await reloadMenu(menuId);
    setBanner({ type: "success", text: "Menu item updated." });
  }

  async function handleReorderItems(
    menuId: string,
    parentId: string | null,
    orderedIds: string[]
  ) {
    setBanner(null);
    const res = await fetch(`/api/admin/menus/${menuId}/items/reorder`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parentId, orderedIds }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({
        type: "error",
        text: data.error || "Failed to reorder items",
      });
      return;
    }
    setMenus((prev) =>
      prev.map((m) => (m.id === menuId ? { ...m, items: data.items } : m))
    );
  }

  async function handleDeleteItem(menuId: string, itemId: string) {
    setBanner(null);
    const res = await fetch(`/api/admin/menus/${menuId}/items/${itemId}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({ type: "error", text: data.error || "Failed to delete item" });
      return;
    }
    await reloadMenu(menuId);
    setBanner({ type: "success", text: "Menu item deleted." });
  }

  async function handleSaveSiteChrome(nextConfig: AdminSiteChromeConfig) {
    setBanner(null);
    const res = await fetch("/api/admin/site-chrome", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        headerLogoId: nextConfig.headerLogoId,
        headerLogoAlt: nextConfig.headerLogoAlt,
        headerMenuId: nextConfig.headerMenuId,
        headerCtaLabel: nextConfig.headerCtaLabel,
        headerCtaAction: nextConfig.headerCtaAction,
        headerCtaHref: nextConfig.headerCtaHref,
        footerCol1Title: nextConfig.footerCol1Title,
        footerCol1MenuId: nextConfig.footerCol1MenuId,
        footerCol2Title: nextConfig.footerCol2Title,
        footerCol2MenuId: nextConfig.footerCol2MenuId,
        footerLegalMenuId: nextConfig.footerLegalMenuId,
        footerProposalTitle: nextConfig.footerProposalTitle,
        footerProposalPlaceholder: nextConfig.footerProposalPlaceholder,
        footerProposalButtonLabel: nextConfig.footerProposalButtonLabel,
        footerLetsTalkLabel: nextConfig.footerLetsTalkLabel,
        footerLetsTalkHref: nextConfig.footerLetsTalkHref,
        footerContactTitle: nextConfig.footerContactTitle,
        footerAddress: nextConfig.footerAddress,
        footerAddressUrl: nextConfig.footerAddressUrl,
        footerEmail: nextConfig.footerEmail,
        footerPhone: nextConfig.footerPhone,
        footerWhatsappUrl: nextConfig.footerWhatsappUrl,
        footerSocialLinks: nextConfig.footerSocialLinks,
        footerCopyright: nextConfig.footerCopyright,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({
        type: "error",
        text: data.error || "Failed to save site chrome settings",
      });
      return;
    }
    setConfig((prev) => ({
      ...prev,
      ...data.config,
    }));
    await reloadAllMenus();
    setBanner({
      type: "success",
      text: "Saved site chrome settings and refreshed public layouts.",
    });
  }

  const selectedMenu = menus.find((m) => m.id === selectedMenuId) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Navigation, Header &amp; Footer
          </h1>
          <p className="text-sm text-slate-500">
            Manage reusable navigation menus, header branding, and global footer content.
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-slate-200">
        {(
          [
            { id: "menus", label: "Menus" },
            { id: "header", label: "Header" },
            { id: "footer", label: "Footer" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setBanner(null);
            }}
            className={`border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {banner && (
        <div
          role="alert"
          className={`rounded-lg border px-4 py-3 text-sm ${
            banner.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {banner.text}
        </div>
      )}

      {activeTab === "menus" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
          <MenuSidebarList
            menus={menus}
            selectedMenuId={selectedMenuId}
            onSelectMenu={handleSelectMenu}
            onCreateMenu={handleCreateMenu}
            onRenameMenu={handleRenameMenu}
            onDeleteMenu={handleDeleteMenu}
          />
          <MenuItemsEditor
            menu={selectedMenu}
            onAddItem={handleAddItem}
            onUpdateItem={handleUpdateItem}
            onReorderItems={handleReorderItems}
            onDeleteItem={handleDeleteItem}
          />
        </div>
      )}

      {activeTab === "header" && (
        <HeaderSettingsTab
          config={config}
          menus={menus}
          onSave={handleSaveSiteChrome}
        />
      )}

      {activeTab === "footer" && (
        <FooterSettingsTab
          config={config}
          menus={menus}
          onSave={handleSaveSiteChrome}
        />
      )}
    </div>
  );
}
