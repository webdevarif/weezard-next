import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";
import { GET, POST } from "./route";
import { DELETE as deleteMenu } from "./[id]/route";

const {
  mockRequireAdminApi,
  mockMenuFindMany,
  mockMenuFindUnique,
  mockMenuCreate,
  mockMenuDelete,
  mockSiteChromeFindUnique,
  mockRevalidateSiteChromeLayouts,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockMenuFindMany: vi.fn(),
  mockMenuFindUnique: vi.fn(),
  mockMenuCreate: vi.fn(),
  mockMenuDelete: vi.fn(),
  mockSiteChromeFindUnique: vi.fn(),
  mockRevalidateSiteChromeLayouts: vi.fn(),
}));

vi.mock("@/lib/auth/session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...actual,
    requireAdminApi: mockRequireAdminApi,
  };
});

vi.mock("@/lib/cms/navigation-revalidate", () => ({
  revalidateSiteChromeLayouts: mockRevalidateSiteChromeLayouts,
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    navigationMenu: {
      findMany: mockMenuFindMany,
      findUnique: mockMenuFindUnique,
      create: mockMenuCreate,
      delete: mockMenuDelete,
    },
    siteChromeConfig: {
      findUnique: mockSiteChromeFindUnique,
    },
  },
}));

describe("Admin Navigation Menus API (Spec 0012 AC-1, AC-4, AC-5, AC-6)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
  });

  it("returns 401 when unauthenticated on GET and POST", async () => {
    mockRequireAdminApi.mockRejectedValue(new AdminUnauthorizedError());

    const getRes = await GET();
    expect(getRes.status).toBe(401);

    const postRes = await POST(
      new NextRequest("http://localhost:3000/api/admin/menus", {
        method: "POST",
        body: JSON.stringify({ name: "Header Nav" }),
      })
    );
    expect(postRes.status).toBe(401);
  });

  it("lists menus with assignedSlots and creates a new menu with layout revalidation", async () => {
    mockMenuFindMany.mockResolvedValue([
      {
        id: "menu-1",
        name: "Main Header",
        slug: "main-header",
        description: null,
        _count: { items: 4 },
        createdAt: new Date("2026-12-08T00:00:00Z"),
        updatedAt: new Date("2026-12-08T00:00:00Z"),
      },
    ]);
    mockSiteChromeFindUnique.mockResolvedValue({
      headerMenuId: "menu-1",
      footerCol1MenuId: null,
      footerCol2MenuId: null,
      footerLegalMenuId: null,
    });

    const getRes = await GET();
    expect(getRes.status).toBe(200);
    const getBody = await getRes.json();
    expect(getBody.menus[0].assignedSlots).toEqual(["Header Menu"]);
    expect(getBody.menus[0].itemCount).toBe(4);

    mockMenuCreate.mockResolvedValue({
      id: "menu-2",
      name: "Footer Legal",
      slug: "footer-legal",
      description: null,
    });
    const postRes = await POST(
      new NextRequest("http://localhost:3000/api/admin/menus", {
        method: "POST",
        body: JSON.stringify({ name: "Footer Legal" }),
      })
    );
    expect(postRes.status).toBe(201);
    expect(mockRevalidateSiteChromeLayouts).toHaveBeenCalledTimes(1);
  });

  it("blocks deleting a menu that is assigned to Header or Footer slot with HTTP 409", async () => {
    mockMenuFindUnique.mockResolvedValue({ id: "menu-1" });
    mockSiteChromeFindUnique.mockResolvedValue({
      headerMenuId: "menu-1",
      footerCol1MenuId: null,
      footerCol2MenuId: null,
      footerLegalMenuId: null,
    });

    const delRes = await deleteMenu(
      new NextRequest("http://localhost:3000/api/admin/menus/menu-1", {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: "menu-1" }) }
    );
    expect(delRes.status).toBe(409);
    const body = await delRes.json();
    expect(body.error).toContain("Header Menu");
    expect(mockMenuDelete).not.toHaveBeenCalled();
  });
});
