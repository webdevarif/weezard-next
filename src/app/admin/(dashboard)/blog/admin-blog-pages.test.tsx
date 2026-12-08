import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BlogPostDetailDto } from "@/lib/validation/blog";

const {
  mockRequireAdminSession,
  mockNotFound,
  mockPush,
  mockRefresh,
  mockBlogCount,
  mockBlogFindMany,
  mockBlogFindUnique,
} = vi.hoisted(() => ({
  mockRequireAdminSession: vi.fn(),
  mockNotFound: vi.fn(),
  mockPush: vi.fn(),
  mockRefresh: vi.fn(),
  mockBlogCount: vi.fn(),
  mockBlogFindMany: vi.fn(),
  mockBlogFindUnique: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  requireAdminSession: mockRequireAdminSession,
}));

vi.mock("next/navigation", () => ({
  notFound: mockNotFound,
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={String(props.src ?? "") || undefined}
      alt={String(props.alt ?? "")}
    />
  ),
}));

vi.mock("next-cloudinary", () => ({
  CldImage: (props: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={String(props.src ?? "") || undefined}
      alt={String(props.alt ?? "")}
    />
  ),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    blogPost: {
      count: mockBlogCount,
      findMany: mockBlogFindMany,
      findUnique: mockBlogFindUnique,
    },
  },
}));

vi.mock("../components/MediaPicker", () => ({
  default: ({
    open,
    defaultFolder,
    onOpenChange,
    onSelect,
  }: {
    open: boolean;
    defaultFolder?: string;
    onOpenChange: (open: boolean) => void;
    onSelect: (asset: {
      id: string;
      secureUrl: string;
      altText: string | null;
      filename: string;
      mimeType: string;
      width: number | null;
      height: number | null;
    }) => void;
  }) =>
    open ? (
      <div
        role="dialog"
        aria-label="Mock Media Picker"
        data-default-folder={defaultFolder}
      >
        <button
          type="button"
          onClick={() => {
            onSelect({
              id: "media-blog-1",
              secureUrl: "https://res.cloudinary.com/demo/blog-picked.png",
              altText: "Picked Blog Asset",
              filename: "blog-picked.png",
              mimeType: "image/png",
              width: 1200,
              height: 675,
            });
            onOpenChange(false);
          }}
        >
          Pick Blog Asset
        </button>
      </div>
    ) : null,
}));

import AdminBlogPage from "./page";
import AdminNewBlogPostPage from "./new/page";
import AdminEditBlogPostPage from "./[id]/page";
import BlogListClient from "./components/BlogListClient";
import BlogEditorForm from "./components/BlogEditorForm";
import type { BlogListResponse } from "./components/types";

const SAMPLE_LIST_DATA: BlogListResponse = {
  items: [
    {
      id: "post-1",
      slug: "ppc-strategy-guide",
      title: "PPC Strategy Guide",
      excerpt: "Paid search essentials",
      category: "Marketing",
      tags: ["PPC", "Ads"],
      isFeatured: true,
      readTimeMinutes: 5,
      status: "PUBLISHED",
      seoTitle: null,
      seoDescription: null,
      publishedAt: "2026-12-08T00:00:00.000Z",
      coverImageId: "media-1",
      coverImage: {
        id: "media-1",
        secureUrl: "https://res.cloudinary.com/demo/ppc.png",
        altText: "PPC Cover",
        filename: "ppc.png",
        mimeType: "image/png",
        width: 1200,
        height: 630,
      },
      authorId: "admin-1",
      author: { id: "admin-1", name: "Isha", email: "isha@weezard.com" },
      createdAt: "2026-12-08T00:00:00.000Z",
      updatedAt: "2026-12-08T00:00:00.000Z",
    },
    {
      id: "post-2",
      slug: "ai-design-workflows",
      title: "AI Design Workflows",
      excerpt: "Automate repetitive tasks",
      category: "AI",
      tags: ["AI"],
      isFeatured: false,
      readTimeMinutes: 3,
      status: "DRAFT",
      seoTitle: null,
      seoDescription: null,
      publishedAt: null,
      coverImageId: null,
      coverImage: null,
      authorId: "admin-1",
      author: { id: "admin-1", name: "Isha", email: "isha@weezard.com" },
      createdAt: "2026-12-08T00:00:00.000Z",
      updatedAt: "2026-12-08T00:00:00.000Z",
    },
  ],
  categories: ["AI", "Marketing"],
  total: 2,
  page: 1,
  pageSize: 20,
  totalPages: 1,
};

describe("/admin/blog server pages & client UI (Spec 0007 AC-1, AC-2, AC-3, AC-4, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Server pages (/admin/blog, /admin/blog/new, /admin/blog/[id])", () => {
    it("enforces requireAdminSession() on all three routes before querying Prisma", async () => {
      mockRequireAdminSession.mockRejectedValue(new Error("NEXT_REDIRECT"));

      await expect(AdminBlogPage()).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith("/admin/blog");

      await expect(AdminNewBlogPostPage()).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith("/admin/blog/new");

      await expect(
        AdminEditBlogPostPage({ params: Promise.resolve({ id: "post-1" }) })
      ).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith(
        "/admin/blog/post-1"
      );

      expect(mockBlogFindMany).not.toHaveBeenCalled();
      expect(mockBlogFindUnique).not.toHaveBeenCalled();
    });

    it("calls notFound() on /admin/blog/[id] when post is missing", async () => {
      mockRequireAdminSession.mockResolvedValueOnce({
        user: { id: "admin-1", name: "Isha" },
      });
      mockBlogFindUnique.mockResolvedValueOnce(null);
      mockBlogFindMany.mockResolvedValueOnce([]);

      await expect(
        AdminEditBlogPostPage({ params: Promise.resolve({ id: "missing" }) })
      ).rejects.toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();
    });

    it("omits content JSONB on /admin/blog list query and passes initial data to /new and /[id]", async () => {
      const now = new Date("2026-12-08T00:00:00.000Z");
      mockRequireAdminSession.mockResolvedValue({
        user: { id: "admin-1", name: "Session Author" },
      });

      // /admin/blog
      mockBlogCount.mockResolvedValueOnce(1);
      mockBlogFindMany
        .mockResolvedValueOnce([
          {
            id: "post-1",
            slug: "ppc-strategy-guide",
            title: "PPC Strategy Guide",
            excerpt: "Paid search essentials",
            category: "Marketing",
            tags: ["PPC"],
            isFeatured: true,
            readTimeMinutes: 5,
            status: "PUBLISHED",
            seoTitle: null,
            seoDescription: null,
            publishedAt: now,
            coverImageId: null,
            authorId: "admin-1",
            createdAt: now,
            updatedAt: now,
            coverImage: null,
            author: { id: "admin-1", name: "Isha", email: "isha@weezard.com" },
          },
        ])
        .mockResolvedValueOnce([{ category: "Marketing" }, { category: "AI" }]);

      const { unmount: unmountList } = render(await AdminBlogPage());
      expect(screen.getByText("PPC Strategy Guide")).toBeInTheDocument();
      expect(mockBlogFindMany.mock.calls[0][0].select).not.toHaveProperty(
        "content"
      );
      unmountList();

      // /admin/blog/new
      mockBlogFindMany.mockResolvedValueOnce([{ category: "AI" }]);
      const { unmount: unmountNew } = render(await AdminNewBlogPostPage());
      expect(
        screen.getByRole("heading", { name: /create blog post/i })
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/author name/i)).toHaveValue(
        "Session Author"
      );
      unmountNew();

      // /admin/blog/[id]
      mockBlogFindUnique.mockResolvedValueOnce({
        id: "post-1",
        slug: "ppc-strategy-guide",
        title: "PPC Strategy Guide",
        excerpt: "Paid search essentials",
        category: "Marketing",
        tags: ["PPC"],
        isFeatured: true,
        readTimeMinutes: 5,
        status: "PUBLISHED",
        seoTitle: "PPC SEO",
        seoDescription: "PPC Desc",
        publishedAt: now,
        coverImageId: null,
        coverImage: null,
        authorId: "admin-1",
        author: { id: "admin-1", name: "Isha", email: "isha@weezard.com" },
        content: {
          authorName: "Isha",
          blocks: [{ type: "paragraph", text: "Hello PPC" }],
        },
        createdAt: now,
        updatedAt: now,
      });
      mockBlogFindMany.mockResolvedValueOnce([{ category: "Marketing" }]);

      render(
        await AdminEditBlogPostPage({
          params: Promise.resolve({ id: "post-1" }),
        })
      );
      expect(
        screen.getByRole("heading", { name: "PPC Strategy Guide" })
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/url slug/i)).toHaveValue(
        "ppc-strategy-guide"
      );
    });
  });

  describe("BlogListClient", () => {
    it("filters by search, status, category, and featured, toggles featured & publish status via PATCH, and confirms DELETE", async () => {
      const user = userEvent.setup();

      const filteredResp: BlogListResponse = {
        ...SAMPLE_LIST_DATA,
        items: [SAMPLE_LIST_DATA.items[1]],
        total: 1,
        totalPages: 1,
      };

      const fetchMock = vi
        .fn()
        // status filter
        .mockResolvedValueOnce(
          new Response(JSON.stringify(filteredResp), { status: 200 })
        )
        // category filter
        .mockResolvedValueOnce(
          new Response(JSON.stringify(filteredResp), { status: 200 })
        )
        // featured filter
        .mockResolvedValueOnce(
          new Response(JSON.stringify(filteredResp), { status: 200 })
        )
        // search query
        .mockResolvedValueOnce(
          new Response(JSON.stringify(filteredResp), { status: 200 })
        )
        // featured toggle PATCH
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: {
                ...SAMPLE_LIST_DATA.items[1],
                isFeatured: true,
                content: { authorName: "Isha", blocks: [] },
              },
            }),
            { status: 200 }
          )
        )
        // quick publish PATCH
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: {
                ...SAMPLE_LIST_DATA.items[1],
                isFeatured: true,
                status: "PUBLISHED",
                publishedAt: "2026-12-08T10:00:00.000Z",
                content: { authorName: "Isha", blocks: [] },
              },
            }),
            { status: 200 }
          )
        )
        // refetch because statusFilter === "DRAFT" and post became PUBLISHED
        .mockResolvedValueOnce(
          new Response(JSON.stringify(filteredResp), { status: 200 })
        )
        // DELETE
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "post-2" }), {
            status: 200,
          })
        )
        // refetch after DELETE
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              items: [],
              categories: ["AI", "Marketing"],
              total: 0,
              page: 1,
              pageSize: 20,
              totalPages: 0,
            }),
            { status: 200 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      render(<BlogListClient initialData={SAMPLE_LIST_DATA} />);

      const table = screen.getByRole("table");
      expect(within(table).getByAltText("PPC Cover")).toBeInTheDocument();
      expect(within(table).getByText("5 min read")).toBeInTheDocument();

      // Filter by status
      await user.selectOptions(
        screen.getByLabelText(/filter by status/i),
        "DRAFT"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/blog?page=1&pageSize=20&status=DRAFT",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Filter by category
      await user.selectOptions(
        screen.getByLabelText(/filter by category/i),
        "AI"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/blog?page=1&pageSize=20&status=DRAFT&category=AI",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Filter by featured
      await user.selectOptions(
        screen.getByLabelText(/filter by featured/i),
        "STANDARD"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/blog?page=1&pageSize=20&status=DRAFT&category=AI&featured=false",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Search
      await user.type(
        screen.getByLabelText(/search blog posts/i),
        "workflows"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/blog?page=1&pageSize=20&q=workflows&status=DRAFT&category=AI&featured=false",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Toggle featured status
      await user.click(
        screen.getByRole("button", {
          name: /mark ai design workflows as featured/i,
        })
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/blog/post-2",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ isFeatured: true }),
          })
        );
      });

      // Quick publish PATCH
      await user.click(screen.getByRole("button", { name: /^publish$/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/blog/post-2",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ status: "PUBLISHED" }),
          })
        );
      });

      // Delete confirmation -> DELETE
      await user.click(
        screen.getByRole("button", { name: /delete ai design workflows/i })
      );
      await user.click(screen.getByRole("button", { name: /^confirm$/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith("/api/admin/blog/post-2", {
          method: "DELETE",
        });
      });

      expect(
        await screen.findByText(/no blog posts match your filters/i)
      ).toBeInTheDocument();
    });
  });

  describe("BlogEditorForm", () => {
    it("auto-suggests slug on create, supports all 5 blocks add/move/remove, auto-calculates read time, selects MediaPicker cover/image in 'blog' folder, and surfaces validation errors", async () => {
      const user = userEvent.setup();

      render(
        <BlogEditorForm
          mode="create"
          categories={["AI", "Marketing"]}
          defaultAuthorName="Editorial Lead"
        />
      );

      // Auto-slug from title in create mode
      const titleInput = screen.getByLabelText(/post title/i);
      await user.type(titleInput, "What Does PPC Stand For?");
      expect(screen.getByLabelText(/url slug/i)).toHaveValue(
        "what-does-ppc-stand-for"
      );

      // Submit while missing excerpt/category/paragraph text -> inline validation errors
      await user.click(screen.getByRole("button", { name: /save & publish/i }));
      expect(await screen.findByRole("alert")).toHaveTextContent(
        /please fix the highlighted validation issues/i
      );

      // Pick cover image via MediaPicker (defaultFolder="blog")
      await user.click(
        screen.getByRole("button", { name: /select cover image/i })
      );
      const pickerDialog = screen.getByRole("dialog", {
        name: /mock media picker/i,
      });
      expect(pickerDialog).toHaveAttribute("data-default-folder", "blog");
      await user.click(
        screen.getByRole("button", { name: /pick blog asset/i })
      );
      expect(screen.getByAltText("Picked Blog Asset")).toBeInTheDocument();

      // Add remaining 4 block types (Heading, List, Image, Quote)
      await user.click(screen.getByRole("button", { name: /\+ heading/i }));
      await user.click(screen.getByRole("button", { name: /\+ list/i }));
      await user.click(screen.getByRole("button", { name: /\+ image/i }));
      await user.click(screen.getByRole("button", { name: /\+ quote/i }));
      expect(screen.getByText("5 blocks")).toBeInTheDocument();

      // Reorder block 2 (Heading) up to block 1
      await user.click(
        screen.getByRole("button", { name: /move block 2 up/i })
      );
      const headingTextInputs = screen.getAllByPlaceholderText(
        /section heading/i
      );
      expect(headingTextInputs).toHaveLength(1);

      // Pick image for image block via MediaPicker
      await user.click(
        screen.getByRole("button", { name: /pick from media library/i })
      );
      await user.click(
        screen.getByRole("button", { name: /pick blog asset/i })
      );
      expect(
        screen.getByPlaceholderText(/res\.cloudinary\.com/i)
      ).toHaveValue("https://res.cloudinary.com/demo/blog-picked.png");

      // Remove quote block (block 5)
      await user.click(screen.getByRole("button", { name: /remove block 5/i }));
      expect(screen.getByText("4 blocks")).toBeInTheDocument();

      // Fill long paragraph (250 words) and click Auto-calculate -> 2 min
      const words250 = Array(250).fill("ppc").join(" ");
      const paragraphInput = screen.getByPlaceholderText(/write paragraph copy/i);
      await user.click(paragraphInput);
      // Use fireEvent/paste-like input speed by setting via user.paste or short string + checking Auto-calculate
      await user.paste(words250);
      await user.click(
        screen.getByRole("button", { name: /auto-calculate/i })
      );
      expect(screen.getByLabelText(/read time \(min\)/i)).toHaveValue(2);
      expect(screen.getByRole("status")).toHaveTextContent(
        /estimated read time updated to 2 min/i
      );
    }, 20_000);

    it("submits edit PATCH and delete confirmation cleanly in edit mode", async () => {
      const user = userEvent.setup();

      const initialPost: BlogPostDetailDto = {
        id: "post-1",
        slug: "ppc-guide",
        title: "PPC Guide",
        excerpt: "Guide excerpt",
        category: "Marketing",
        tags: ["PPC"],
        isFeatured: false,
        readTimeMinutes: 3,
        status: "DRAFT",
        seoTitle: null,
        seoDescription: null,
        publishedAt: null,
        coverImageId: null,
        coverImage: null,
        authorId: "admin-1",
        author: { id: "admin-1", name: "Isha", email: "isha@weezard.com" },
        content: {
          authorName: "Isha",
          authorRole: undefined,
          dateDisplay: undefined,
          blocks: [{ type: "paragraph", text: "Existing body copy." }],
        },
        createdAt: "2026-12-08T00:00:00.000Z",
        updatedAt: "2026-12-08T00:00:00.000Z",
      };

      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: {
                ...initialPost,
                title: "PPC Guide Updated",
                status: "PUBLISHED",
                publishedAt: "2026-12-08T12:00:00.000Z",
              },
            }),
            { status: 200 }
          )
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "post-1" }), {
            status: 200,
          })
        );
      vi.stubGlobal("fetch", fetchMock);

      render(
        <BlogEditorForm
          mode="edit"
          categories={["Marketing"]}
          initialPost={initialPost}
        />
      );

      const titleInput = screen.getByLabelText(/post title/i);
      await user.clear(titleInput);
      await user.type(titleInput, "PPC Guide Updated");
      await user.click(screen.getByRole("button", { name: /save & publish/i }));

      expect(await screen.findByRole("status")).toHaveTextContent(
        /blog post changes saved/i
      );
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/blog/post-1",
        expect.objectContaining({ method: "PATCH" })
      );

      // Delete flow
      await user.click(screen.getByRole("button", { name: /delete post/i }));
      await user.click(screen.getByRole("button", { name: /confirm delete/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith("/api/admin/blog/post-1", {
          method: "DELETE",
        });
        expect(mockPush).toHaveBeenCalledWith("/admin/blog");
      });
    });
  });
});
