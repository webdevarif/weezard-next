import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockBlogCount,
  mockBlogFindMany,
  mockBlogFindUnique,
  mockBlogCreate,
  mockMediaAssetFindUnique,
  mockAdminUserFindUnique,
  mockRevalidatePublicBlogPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockBlogCount: vi.fn(),
  mockBlogFindMany: vi.fn(),
  mockBlogFindUnique: vi.fn(),
  mockBlogCreate: vi.fn(),
  mockMediaAssetFindUnique: vi.fn(),
  mockAdminUserFindUnique: vi.fn(),
  mockRevalidatePublicBlogPaths: vi.fn(),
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
    blogPost: {
      count: mockBlogCount,
      findMany: mockBlogFindMany,
      findUnique: mockBlogFindUnique,
      create: mockBlogCreate,
    },
    mediaAsset: {
      findUnique: mockMediaAssetFindUnique,
    },
    adminUser: {
      findUnique: mockAdminUserFindUnique,
    },
  },
}));

vi.mock("@/lib/cms/blog-revalidate", () => ({
  revalidatePublicBlogPaths: mockRevalidatePublicBlogPaths,
}));

import { GET, POST } from "./route";

const VALID_BLOCKS = [
  {
    type: "paragraph",
    text: "Full-funnel PPC strategy relies on high-intent landing pages.",
  },
];

describe("/api/admin/blog (Spec 0007 AC-1, AC-3, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/admin/blog", () => {
    it("returns 401 JSON when unauthenticated", async () => {
      mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());
      const res = await GET(new NextRequest("http://localhost/api/admin/blog"));
      expect(res.status).toBe(401);
      await expect(res.json()).resolves.toMatchObject({
        error: expect.any(String),
      });
    });

    it("returns 422 on invalid query params", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      const res = await GET(
        new NextRequest(
          "http://localhost/api/admin/blog?pageSize=999&featured=maybe"
        )
      );
      expect(res.status).toBe(422);
    });

    it("applies q/status/category/featured filters, pagination, omits content JSONB, and returns sorted distinct categories", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockBlogCount.mockResolvedValueOnce(21);
      mockBlogFindMany
        .mockResolvedValueOnce([
          {
            id: "post-1",
            slug: "ppc-guide",
            title: "PPC Guide",
            excerpt: "Paid search essentials",
            category: "Marketing",
            tags: ["PPC"],
            isFeatured: true,
            readTimeMinutes: 4,
            status: "PUBLISHED",
            seoTitle: null,
            seoDescription: null,
            publishedAt: "2026-12-08T00:00:00.000Z",
            coverImageId: "media-1",
            authorId: "admin-1",
            createdAt: "2026-12-08T00:00:00.000Z",
            updatedAt: "2026-12-08T00:00:00.000Z",
            coverImage: {
              id: "media-1",
              secureUrl: "https://res.cloudinary.com/demo/ppc.png",
              altText: "PPC",
              filename: "ppc.png",
              mimeType: "image/png",
              width: 1200,
              height: 630,
            },
            author: {
              id: "admin-1",
              name: "Admin User",
              email: "admin@weezard.com",
            },
          },
        ])
        .mockResolvedValueOnce([
          { category: "Web Design" },
          { category: "  AI  " },
          { category: "   " },
          { category: "Marketing" },
        ]);

      const res = await GET(
        new NextRequest(
          "http://localhost/api/admin/blog?q=ppc&status=PUBLISHED&category=Marketing&featured=true&page=2&pageSize=10"
        )
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.total).toBe(21);
      expect(json.page).toBe(2);
      expect(json.pageSize).toBe(10);
      expect(json.totalPages).toBe(3);
      expect(json.categories).toEqual(["AI", "Marketing", "Web Design"]);
      expect(json.items).toHaveLength(1);
      expect(json.items[0]).not.toHaveProperty("content");

      const findManyArg = mockBlogFindMany.mock.calls[0][0];
      expect(findManyArg.select).not.toHaveProperty("content");
      expect(findManyArg).toMatchObject({
        where: {
          status: "PUBLISHED",
          category: { equals: "Marketing", mode: "insensitive" },
          isFeatured: true,
          OR: [
            { title: { contains: "ppc", mode: "insensitive" } },
            { slug: { contains: "ppc", mode: "insensitive" } },
            { excerpt: { contains: "ppc", mode: "insensitive" } },
            { category: { contains: "ppc", mode: "insensitive" } },
          ],
        },
        skip: 10,
        take: 10,
      });
    });

    it("returns totalPages: 0 when total is 0", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockBlogCount.mockResolvedValueOnce(0);
      mockBlogFindMany.mockResolvedValueOnce([]).mockResolvedValueOnce([]);

      const res = await GET(new NextRequest("http://localhost/api/admin/blog"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.totalPages).toBe(0);
      expect(json.items).toEqual([]);
      expect(json.categories).toEqual([]);
    });
  });

  describe("POST /api/admin/blog", () => {
    it("returns 401 when unauthenticated", async () => {
      mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());
      const res = await POST(
        new NextRequest("http://localhost/api/admin/blog", {
          method: "POST",
          body: JSON.stringify({}),
        })
      );
      expect(res.status).toBe(401);
    });

    it("returns 422 for reserved slugs, missing coverImageId, invalid image block src, and Prisma P2003", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      for (const reserved of ["new", "edit", "admin", "api"]) {
        const res = await POST(
          new NextRequest("http://localhost/api/admin/blog", {
            method: "POST",
            body: JSON.stringify({
              title: "Reserved Test",
              slug: reserved,
              excerpt: "Excerpt",
              category: "AI",
              content: { authorName: "Author", blocks: VALID_BLOCKS },
            }),
          })
        );
        expect(res.status).toBe(422);
      }

      // Missing coverImageId in MediaAsset
      mockMediaAssetFindUnique.mockResolvedValueOnce(null);
      const missingCoverRes = await POST(
        new NextRequest("http://localhost/api/admin/blog", {
          method: "POST",
          body: JSON.stringify({
            title: "Valid Post",
            slug: "valid-post",
            excerpt: "Excerpt",
            category: "AI",
            coverImageId: "missing-media",
            content: { authorName: "Author", blocks: VALID_BLOCKS },
          }),
        })
      );
      expect(missingCoverRes.status).toBe(422);

      // Invalid #anchor image block src
      const anchorBlockRes = await POST(
        new NextRequest("http://localhost/api/admin/blog", {
          method: "POST",
          body: JSON.stringify({
            title: "Valid Post",
            slug: "valid-post",
            excerpt: "Excerpt",
            category: "AI",
            content: {
              authorName: "Author",
              blocks: [{ type: "image", src: "#anchor", alt: "Bad" }],
            },
          }),
        })
      );
      expect(anchorBlockRes.status).toBe(422);

      // Prisma P2003 on create
      mockMediaAssetFindUnique.mockResolvedValueOnce({ id: "media-1" });
      mockBlogFindUnique.mockResolvedValueOnce(null);
      mockAdminUserFindUnique.mockResolvedValueOnce({ id: "admin-1" });
      mockBlogCreate.mockRejectedValueOnce({ code: "P2003" });

      const p2003Res = await POST(
        new NextRequest("http://localhost/api/admin/blog", {
          method: "POST",
          body: JSON.stringify({
            title: "Valid Post",
            slug: "valid-post",
            excerpt: "Excerpt",
            category: "AI",
            coverImageId: "media-1",
            content: { authorName: "Author", blocks: VALID_BLOCKS },
          }),
        })
      );
      expect(p2003Res.status).toBe(422);
    });

    it("returns 409 on duplicate slug or Prisma P2002", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockBlogFindUnique.mockResolvedValueOnce({ id: "existing-post" });
      const duplicateRes = await POST(
        new NextRequest("http://localhost/api/admin/blog", {
          method: "POST",
          body: JSON.stringify({
            title: "Duplicate",
            slug: "duplicate-slug",
            excerpt: "Excerpt",
            category: "AI",
            content: { authorName: "Author", blocks: VALID_BLOCKS },
          }),
        })
      );
      expect(duplicateRes.status).toBe(409);

      mockBlogFindUnique.mockResolvedValueOnce(null);
      mockAdminUserFindUnique.mockResolvedValueOnce(null);
      mockBlogCreate.mockRejectedValueOnce({ code: "P2002" });

      const p2002Res = await POST(
        new NextRequest("http://localhost/api/admin/blog", {
          method: "POST",
          body: JSON.stringify({
            title: "Duplicate",
            slug: "duplicate-slug",
            excerpt: "Excerpt",
            category: "AI",
            content: { authorName: "Author", blocks: VALID_BLOCKS },
          }),
        })
      );
      expect(p2002Res.status).toBe(409);
    });

    it("verifies AdminUser for authorId (sets id when found, null when absent), auto-sets publishedAt on PUBLISHED, revalidates, and returns 201", async () => {
      // Case 1: AdminUser exists + status PUBLISHED -> sets authorId and publishedAt Date
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockMediaAssetFindUnique.mockResolvedValueOnce({ id: "media-1" });
      mockBlogFindUnique.mockResolvedValueOnce(null);
      mockAdminUserFindUnique.mockResolvedValueOnce({ id: "admin-1" });
      mockBlogCreate.mockResolvedValueOnce({
        id: "post-new",
        slug: "ai-workflows",
        title: "AI Workflows",
        status: "PUBLISHED",
      });

      const pubRes = await POST(
        new NextRequest("http://localhost/api/admin/blog", {
          method: "POST",
          body: JSON.stringify({
            title: "AI Workflows",
            slug: "AI-Workflows",
            excerpt: "How teams adopt AI.",
            category: "AI",
            tags: ["AI", "AI", "Automation"],
            status: "PUBLISHED",
            coverImageId: "media-1",
            seoTitle: "",
            seoDescription: "  ",
            publishedAt: "",
            content: {
              authorName: "Isha",
              authorRole: "",
              dateDisplay: "   ",
              blocks: VALID_BLOCKS,
            },
          }),
        })
      );

      expect(pubRes.status).toBe(201);
      const createCall1 = mockBlogCreate.mock.calls[0][0].data;
      expect(createCall1.slug).toBe("ai-workflows");
      expect(createCall1.authorId).toBe("admin-1");
      expect(createCall1.publishedAt).toBeInstanceOf(Date);
      expect(createCall1.seoTitle).toBeNull();
      expect(createCall1.seoDescription).toBeNull();
      expect(createCall1.tags).toEqual(["AI", "Automation"]);
      expect(mockRevalidatePublicBlogPaths).toHaveBeenCalledWith(
        "ai-workflows"
      );

      // Case 2: Non-DB session user (AdminUser not found) + status DRAFT -> authorId null, publishedAt null
      vi.clearAllMocks();
      mockRequireAdminApi.mockResolvedValueOnce({
        user: { id: "ephemeral-session-id" },
      });
      mockBlogFindUnique.mockResolvedValueOnce(null);
      mockAdminUserFindUnique.mockResolvedValueOnce(null);
      mockBlogCreate.mockResolvedValueOnce({
        id: "post-draft",
        slug: "draft-post",
        title: "Draft Post",
        status: "DRAFT",
      });

      const draftRes = await POST(
        new NextRequest("http://localhost/api/admin/blog", {
          method: "POST",
          body: JSON.stringify({
            title: "Draft Post",
            slug: "draft-post",
            excerpt: "Draft excerpt",
            category: "Marketing",
            status: "DRAFT",
            content: {
              authorName: "Isha",
              blocks: VALID_BLOCKS,
            },
          }),
        })
      );

      expect(draftRes.status).toBe(201);
      const createCall2 = mockBlogCreate.mock.calls[0][0].data;
      expect(createCall2.authorId).toBeNull();
      expect(createCall2.publishedAt).toBeNull();
      expect(mockRevalidatePublicBlogPaths).toHaveBeenCalledWith("draft-post");
    });
  });
});
