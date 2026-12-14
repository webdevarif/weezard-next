import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const { mockRequireAdminApi, mockFindMany } = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockFindMany: vi.fn(),
}));

vi.mock("@/lib/auth/session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...actual,
    requireAdminApi: mockRequireAdminApi,
  };
});

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    serviceTemplate: {
      findMany: mockFindMany,
    },
  },
}));

import { GET } from "./route";

describe("GET /api/admin/service-templates (Spec 0006 AC-1, AC-5)", () => {
  beforeEach(() => {
    mockRequireAdminApi.mockReset();
    mockFindMany.mockReset();
  });

  it("returns 401 JSON when caller is not an authenticated admin", async () => {
    mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());

    const res = await GET();
    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.error).toBeDefined();
    expect(mockFindMany).not.toHaveBeenCalled();
  });

  it("returns 200 with service templates ordered ascending by name", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    const templates = [
      {
        id: "tpl-dm",
        key: "digital-marketing",
        name: "Digital Marketing Template",
      },
      { id: "tpl-wd", key: "web-design", name: "Web Design Template" },
      {
        id: "tpl-dev",
        key: "web-development",
        name: "Web Development Template",
      },
    ];
    mockFindMany.mockResolvedValueOnce(templates);

    const res = await GET();
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json).toEqual({ items: templates });
    expect(mockFindMany).toHaveBeenCalledWith({
      orderBy: { name: "asc" },
    });
  });
});
