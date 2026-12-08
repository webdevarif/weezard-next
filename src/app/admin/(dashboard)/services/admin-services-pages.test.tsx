import React from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_SERVICE_TEMPLATES, SEED_SERVICES } from "@/lib/seed-data/services";

const {
  mockRequireAdminSession,
  mockNotFound,
  mockServiceCount,
  mockServiceFindMany,
  mockServiceFindUnique,
  mockServiceTemplateFindMany,
} = vi.hoisted(() => ({
  mockRequireAdminSession: vi.fn(),
  mockNotFound: vi.fn(),
  mockServiceCount: vi.fn(),
  mockServiceFindMany: vi.fn(),
  mockServiceFindUnique: vi.fn(),
  mockServiceTemplateFindMany: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  requireAdminSession: mockRequireAdminSession,
}));

vi.mock("next/navigation", () => ({
  notFound: mockNotFound,
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    service: {
      count: mockServiceCount,
      findMany: mockServiceFindMany,
      findUnique: mockServiceFindUnique,
    },
    serviceTemplate: {
      findMany: mockServiceTemplateFindMany,
    },
  },
}));

vi.mock("./components/ServicesListClient", () => ({
  default: ({
    initialData,
    templates,
  }: {
    initialData: { items: unknown[]; total: number };
    templates: unknown[];
  }) => (
    <div
      data-testid="services-list-client"
      data-total={initialData.total}
      data-items-count={initialData.items.length}
      data-templates-count={templates.length}
    />
  ),
}));

vi.mock("./components/ServiceBuilderForm", () => ({
  default: ({
    mode,
    templates,
    initialService,
  }: {
    mode: "create" | "edit";
    templates: unknown[];
    initialService?: { id: string; slug: string; isSystemService: boolean };
  }) => (
    <div
      data-testid="service-builder-form"
      data-mode={mode}
      data-templates-count={templates.length}
      data-service-slug={initialService?.slug ?? ""}
      data-is-system={String(Boolean(initialService?.isSystemService))}
    />
  ),
}));

import AdminServicesPage from "./page";
import AdminNewServicePage from "./new/page";
import AdminEditServicePage from "./[id]/page";

describe("/admin/services server pages (Spec 0006 AC-1, AC-2, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
  });

  it("enforces requireAdminSession() on /admin/services, /admin/services/new, and /admin/services/[id]", async () => {
    mockRequireAdminSession.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(AdminServicesPage()).rejects.toThrow("NEXT_REDIRECT");
    expect(mockRequireAdminSession).toHaveBeenCalledWith("/admin/services");

    await expect(AdminNewServicePage()).rejects.toThrow("NEXT_REDIRECT");
    expect(mockRequireAdminSession).toHaveBeenCalledWith("/admin/services/new");

    await expect(
      AdminEditServicePage({ params: Promise.resolve({ id: "svc-123" }) })
    ).rejects.toThrow("NEXT_REDIRECT");
    expect(mockRequireAdminSession).toHaveBeenCalledWith(
      "/admin/services/svc-123"
    );

    expect(mockServiceFindMany).not.toHaveBeenCalled();
    expect(mockServiceTemplateFindMany).not.toHaveBeenCalled();
    expect(mockServiceFindUnique).not.toHaveBeenCalled();
  });

  it("calls notFound() on /admin/services/[id] when service does not exist", async () => {
    mockRequireAdminSession.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockServiceFindUnique.mockResolvedValueOnce(null);

    await expect(
      AdminEditServicePage({ params: Promise.resolve({ id: "missing-id" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(mockNotFound).toHaveBeenCalled();
  });

  it("loads services & templates on /admin/services, templates on /new, and service detail on /[id]", async () => {
    mockRequireAdminSession.mockResolvedValue({ user: { id: "admin-1" } });

    // /admin/services
    const now = new Date("2026-12-08T00:00:00.000Z");
    mockServiceCount.mockResolvedValueOnce(1);
    mockServiceFindMany.mockResolvedValueOnce([
      {
        id: "svc-design",
        slug: "web-design",
        title: "Web Design",
        shortDescription: "Custom UI/UX",
        status: "PUBLISHED",
        sortOrder: 0,
        seoTitle: null,
        seoDescription: null,
        templateId: "tpl-design",
        heroImageId: null,
        createdAt: now,
        updatedAt: now,
        template: {
          id: "tpl-design",
          key: "web-design",
          name: "Web Design Template",
        },
        heroImage: null,
      },
    ]);
    mockServiceTemplateFindMany.mockResolvedValueOnce([
      { id: "tpl-design", key: "web-design", name: "Web Design Template" },
    ]);

    render(await AdminServicesPage());
    const listEl = screen.getByTestId("services-list-client");
    expect(listEl).toHaveAttribute("data-total", "1");
    expect(listEl).toHaveAttribute("data-items-count", "1");
    expect(listEl).toHaveAttribute("data-templates-count", "1");

    // /admin/services/new
    const seedTpl = SEED_SERVICE_TEMPLATES[0];
    mockServiceTemplateFindMany.mockResolvedValueOnce([
      {
        id: "tpl-design",
        key: seedTpl.key,
        name: seedTpl.name,
        description: seedTpl.description,
        fieldSchema: seedTpl.fieldSchema,
        defaultSections: seedTpl.defaultSections,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    const newPageEl = await AdminNewServicePage();
    const { unmount } = render(newPageEl);
    const createForm = screen.getByTestId("service-builder-form");
    expect(createForm).toHaveAttribute("data-mode", "create");
    expect(createForm).toHaveAttribute("data-templates-count", "1");
    unmount();

    // /admin/services/[id]
    const seedSvc = SEED_SERVICES[0];
    mockServiceFindUnique.mockResolvedValueOnce({
      id: "svc-design",
      slug: seedSvc.slug,
      title: seedSvc.title,
      shortDescription: seedSvc.shortDescription,
      status: seedSvc.status,
      sortOrder: seedSvc.sortOrder,
      seoTitle: seedSvc.seoTitle,
      seoDescription: seedSvc.seoDescription,
      templateId: "tpl-design",
      heroImageId: null,
      heroImage: null,
      sections: seedSvc.sections,
      createdAt: now,
      updatedAt: now,
      template: {
        id: "tpl-design",
        key: seedTpl.key,
        name: seedTpl.name,
        description: seedTpl.description,
        fieldSchema: seedTpl.fieldSchema,
        defaultSections: seedTpl.defaultSections,
        createdAt: now,
        updatedAt: now,
      },
    });

    render(
      await AdminEditServicePage({
        params: Promise.resolve({ id: "svc-design" }),
      })
    );
    const editForm = screen.getByTestId("service-builder-form");
    expect(editForm).toHaveAttribute("data-mode", "edit");
    expect(editForm).toHaveAttribute("data-service-slug", seedSvc.slug);
    expect(editForm).toHaveAttribute("data-is-system", "true");
  });
});
