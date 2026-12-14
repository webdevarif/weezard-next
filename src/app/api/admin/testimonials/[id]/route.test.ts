import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockFindUnique,
  mockUpdate,
  mockDelete,
  mockRevalidatePublicTestimonialPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockFindUnique: vi.fn(),
  mockUpdate: vi.fn(),
  mockDelete: vi.fn(),
  mockRevalidatePublicTestimonialPaths: vi.fn(),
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
    testimonial: {
      findUnique: mockFindUnique,
      update: mockUpdate,
      delete: mockDelete,
    },
  },
}));

vi.mock("@/lib/cms/testimonial-revalidate", () => ({
  revalidatePublicTestimonialPaths: mockRevalidatePublicTestimonialPaths,
}));

import { DELETE, GET, PATCH } from "./route";

const CTX = { params: Promise.resolve({ id: "t-1" }) };

describe("/api/admin/testimonials/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    mockRequireAdminApi.mockRejectedValue(new AdminUnauthorizedError());
    expect(
      (await GET(new NextRequest("http://localhost"), CTX)).status
    ).toBe(401);
    expect(
      (
        await PATCH(
          new NextRequest("http://localhost", {
            method: "PATCH",
            body: JSON.stringify({ status: "APPROVED" }),
          }),
          CTX
        )
      ).status
    ).toBe(401);
    expect(
      (await DELETE(new NextRequest("http://localhost", { method: "DELETE" }), CTX))
        .status
    ).toBe(401);
  });

  it("returns 404 when testimonial does not exist", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
    mockFindUnique.mockResolvedValue(null);

    expect(
      (await GET(new NextRequest("http://localhost"), CTX)).status
    ).toBe(404);
    expect(
      (
        await PATCH(
          new NextRequest("http://localhost", {
            method: "PATCH",
            body: JSON.stringify({ status: "APPROVED" }),
          }),
          CTX
        )
      ).status
    ).toBe(404);
    expect(
      (await DELETE(new NextRequest("http://localhost", { method: "DELETE" }), CTX))
        .status
    ).toBe(404);
  });

  it("updates partial fields with .strict(), handles P2025 -> 404, and revalidates", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

    const badRes = await PATCH(
      new NextRequest("http://localhost", {
        method: "PATCH",
        body: JSON.stringify({ source: "MANUAL" }),
      }),
      CTX
    );
    expect(badRes.status).toBe(422);

    mockFindUnique.mockResolvedValueOnce({ id: "t-1" });
    mockUpdate.mockResolvedValueOnce({
      id: "t-1",
      source: "GOOGLE",
      externalId: "google:r1",
      category: "Website Design",
      authorName: "Alice",
      authorRole: null,
      companyName: null,
      authorAvatarUrl: null,
      rating: 5,
      quote: "Great!",
      status: "APPROVED",
      isFeatured: true,
      sortOrder: 0,
      syncedAt: new Date("2026-12-08T10:00:00.000Z"),
      createdAt: new Date("2026-12-08T09:00:00.000Z"),
      updatedAt: new Date("2026-12-08T11:00:00.000Z"),
    });

    const okRes = await PATCH(
      new NextRequest("http://localhost", {
        method: "PATCH",
        body: JSON.stringify({ status: "APPROVED", isFeatured: true }),
      }),
      CTX
    );
    expect(okRes.status).toBe(200);
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "t-1" },
      data: { status: "APPROVED", isFeatured: true },
    });
    expect(mockRevalidatePublicTestimonialPaths).toHaveBeenCalledTimes(1);

    mockFindUnique.mockResolvedValueOnce({ id: "t-1" });
    mockUpdate.mockRejectedValueOnce({ code: "P2025" });
    const raceRes = await PATCH(
      new NextRequest("http://localhost", {
        method: "PATCH",
        body: JSON.stringify({ status: "HIDDEN" }),
      }),
      CTX
    );
    expect(raceRes.status).toBe(404);
  });

  it("deletes testimonial and revalidates paths", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockFindUnique.mockResolvedValueOnce({ id: "t-1" });
    mockDelete.mockResolvedValueOnce({ id: "t-1" });

    const res = await DELETE(
      new NextRequest("http://localhost", { method: "DELETE" }),
      CTX
    );
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ deleted: true, id: "t-1" });
    expect(mockRevalidatePublicTestimonialPaths).toHaveBeenCalledTimes(1);
  });
});
