import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const { mockRequireAdminApi, mockCount, mockFindMany, mockGroupBy } =
  vi.hoisted(() => ({
    mockRequireAdminApi: vi.fn(),
    mockCount: vi.fn(),
    mockFindMany: vi.fn(),
    mockGroupBy: vi.fn(),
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
    lead: {
      count: mockCount,
      findMany: mockFindMany,
      groupBy: mockGroupBy,
    },
  },
}));

import { GET } from "./route";

describe("GET /api/admin/leads", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 JSON when unauthenticated", async () => {
    mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());
    const res = await GET(new NextRequest("http://localhost/api/admin/leads"));
    expect(res.status).toBe(401);
  });

  it("returns 422 on invalid query parameters", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    const res = await GET(
      new NextRequest(
        "http://localhost/api/admin/leads?status=INVALID&pageSize=999"
      )
    );
    expect(res.status).toBe(422);
    expect(mockFindMany).not.toHaveBeenCalled();
  });

  it("returns paginated leads ordered by createdAt desc, id desc with case-insensitive search and groupBy counts", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockCount.mockResolvedValueOnce(1);
    mockFindMany.mockResolvedValueOnce([
      {
        id: "lead-1",
        source: "CONTACT_FORM",
        name: "Alice",
        email: "alice@acme.com",
        phone: null,
        company: "Acme",
        serviceInterest: "Web Design",
        budgetRange: "$5k+",
        preferredContactTime: "Afternoon",
        message: "Need a new website.",
        status: "NEW",
        notes: null,
        notifiedAt: new Date("2026-12-08T10:05:00.000Z"),
        createdAt: new Date("2026-12-08T10:00:00.000Z"),
        updatedAt: new Date("2026-12-08T10:05:00.000Z"),
      },
    ]);
    mockGroupBy.mockResolvedValueOnce([
      { status: "NEW", _count: { _all: 3 } },
      { status: "CONTACTED", _count: { _all: 2 } },
      { status: "ARCHIVED", _count: { _all: 1 } },
    ]);

    const res = await GET(
      new NextRequest(
        "http://localhost/api/admin/leads?q=%20alice%20&status=NEW&source=CONTACT_FORM&page=1&pageSize=20"
      )
    );

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.items).toHaveLength(1);
    expect(json.total).toBe(1);
    expect(json.page).toBe(1);
    expect(json.pageSize).toBe(20);
    expect(json.totalPages).toBe(1);
    expect(json.counts).toEqual({
      all: 6,
      NEW: 3,
      CONTACTED: 2,
      QUALIFIED: 0,
      ARCHIVED: 1,
    });

    expect(mockFindMany).toHaveBeenCalledWith({
      where: {
        status: "NEW",
        source: "CONTACT_FORM",
        OR: [
          { name: { contains: "alice", mode: "insensitive" } },
          { email: { contains: "alice", mode: "insensitive" } },
          { company: { contains: "alice", mode: "insensitive" } },
          { serviceInterest: { contains: "alice", mode: "insensitive" } },
          { message: { contains: "alice", mode: "insensitive" } },
        ],
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: 0,
      take: 20,
    });
  });

  it("returns 200 with empty items when page > totalPages", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockCount.mockResolvedValueOnce(2);
    mockFindMany.mockResolvedValueOnce([]);
    mockGroupBy.mockResolvedValueOnce([{ status: "NEW", _count: { _all: 2 } }]);

    const res = await GET(
      new NextRequest("http://localhost/api/admin/leads?page=5&pageSize=20")
    );

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.items).toEqual([]);
    expect(json.total).toBe(2);
    expect(json.totalPages).toBe(1);
    expect(json.page).toBe(5);
  });
});
