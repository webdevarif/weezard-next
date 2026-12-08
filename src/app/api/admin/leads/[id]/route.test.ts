import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockFindUnique,
  mockUpdate,
  mockDelete,
  mockRevalidateLeadPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockFindUnique: vi.fn(),
  mockUpdate: vi.fn(),
  mockDelete: vi.fn(),
  mockRevalidateLeadPaths: vi.fn(),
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
      findUnique: mockFindUnique,
      update: mockUpdate,
      delete: mockDelete,
    },
  },
}));

vi.mock("@/lib/cms/lead-revalidate", () => ({
  revalidateLeadPaths: mockRevalidateLeadPaths,
}));

import { DELETE, GET, PATCH } from "./route";

const CTX = { params: Promise.resolve({ id: "lead-1" }) };

const SAMPLE_ROW = {
  id: "lead-1",
  source: "CONTACT_FORM" as const,
  name: "Alice",
  email: "alice@example.com",
  phone: null,
  company: "Acme",
  serviceInterest: "Web Design",
  budgetRange: null,
  preferredContactTime: "Morning",
  message: "Interested in redesign.",
  status: "NEW" as const,
  notes: null,
  notifiedAt: null,
  createdAt: new Date("2026-12-08T09:00:00.000Z"),
  updatedAt: new Date("2026-12-08T09:00:00.000Z"),
};

describe("/api/admin/leads/[id]", () => {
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
            body: JSON.stringify({ status: "CONTACTED" }),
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

  it("returns 404 when lead does not exist", async () => {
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
            body: JSON.stringify({ status: "CONTACTED" }),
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

  it("returns lead item on GET", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockFindUnique.mockResolvedValueOnce(SAMPLE_ROW);

    const res = await GET(new NextRequest("http://localhost"), CTX);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.item.id).toBe("lead-1");
    expect(json.item.createdAt).toBe("2026-12-08T09:00:00.000Z");
  });

  it("validates PATCH strictly, updates status/notes, handles P2025 -> 404, and revalidates", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

    // Malformed JSON -> 422
    const badJsonRes = await PATCH(
      new NextRequest("http://localhost", {
        method: "PATCH",
        body: "{not-json",
      }),
      CTX
    );
    expect(badJsonRes.status).toBe(422);

    // Empty body -> 422
    const emptyRes = await PATCH(
      new NextRequest("http://localhost", {
        method: "PATCH",
        body: JSON.stringify({}),
      }),
      CTX
    );
    expect(emptyRes.status).toBe(422);

    // Unknown/immutable field -> 422
    const unknownRes = await PATCH(
      new NextRequest("http://localhost", {
        method: "PATCH",
        body: JSON.stringify({ status: "CONTACTED", email: "hack@x.com" }),
      }),
      CTX
    );
    expect(unknownRes.status).toBe(422);

    // Valid PATCH
    mockFindUnique.mockResolvedValueOnce({ id: "lead-1" });
    mockUpdate.mockResolvedValueOnce({
      ...SAMPLE_ROW,
      status: "CONTACTED",
      notes: "Called client",
      updatedAt: new Date("2026-12-08T11:00:00.000Z"),
    });

    const okRes = await PATCH(
      new NextRequest("http://localhost", {
        method: "PATCH",
        body: JSON.stringify({
          status: "CONTACTED",
          notes: "  Called client  ",
        }),
      }),
      CTX
    );
    expect(okRes.status).toBe(200);
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "lead-1" },
      data: { status: "CONTACTED", notes: "Called client" },
    });
    expect(mockRevalidateLeadPaths).toHaveBeenCalledWith("lead-1");

    // Race-condition P2025 -> 404
    mockFindUnique.mockResolvedValueOnce({ id: "lead-1" });
    mockUpdate.mockRejectedValueOnce({ code: "P2025" });
    const raceRes = await PATCH(
      new NextRequest("http://localhost", {
        method: "PATCH",
        body: JSON.stringify({ notes: "" }),
      }),
      CTX
    );
    expect(raceRes.status).toBe(404);
  });

  it("deletes lead, handles P2025 -> 404, and revalidates", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

    mockFindUnique.mockResolvedValueOnce({ id: "lead-1" });
    mockDelete.mockResolvedValueOnce({ id: "lead-1" });

    const res = await DELETE(
      new NextRequest("http://localhost", { method: "DELETE" }),
      CTX
    );
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ deleted: true, id: "lead-1" });
    expect(mockRevalidateLeadPaths).toHaveBeenCalledWith("lead-1");

    mockFindUnique.mockResolvedValueOnce({ id: "lead-1" });
    mockDelete.mockRejectedValueOnce({ code: "P2025" });
    const raceDel = await DELETE(
      new NextRequest("http://localhost", { method: "DELETE" }),
      CTX
    );
    expect(raceDel.status).toBe(404);
  });
});
