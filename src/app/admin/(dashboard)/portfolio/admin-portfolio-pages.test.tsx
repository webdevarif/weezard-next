import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PortfolioItemDetailDto } from "@/lib/validation/portfolio";

const {
  mockRequireAdminSession,
  mockNotFound,
  mockPush,
  mockRefresh,
  mockPortfolioCount,
  mockPortfolioFindMany,
  mockPortfolioFindUnique,
  mockPortfolioAggregate,
} = vi.hoisted(() => ({
  mockRequireAdminSession: vi.fn(),
  mockNotFound: vi.fn(),
  mockPush: vi.fn(),
  mockRefresh: vi.fn(),
  mockPortfolioCount: vi.fn(),
  mockPortfolioFindMany: vi.fn(),
  mockPortfolioFindUnique: vi.fn(),
  mockPortfolioAggregate: vi.fn(),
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
    portfolioItem: {
      count: mockPortfolioCount,
      findMany: mockPortfolioFindMany,
      findUnique: mockPortfolioFindUnique,
      aggregate: mockPortfolioAggregate,
    },
  },
}));

let mockPickCount = 0;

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
            mockPickCount += 1;
            onSelect({
              id: `media-portfolio-${mockPickCount}`,
              secureUrl: `https://res.cloudinary.com/demo/portfolio-${mockPickCount}.png`,
              altText: `Picked Portfolio Asset ${mockPickCount}`,
              filename: `portfolio-${mockPickCount}.png`,
              mimeType: "image/png",
              width: 1440,
              height: 900,
            });
            onOpenChange(false);
          }}
        >
          Pick Portfolio Asset
        </button>
      </div>
    ) : null,
}));

import AdminPortfolioPage from "./page";
import AdminNewPortfolioPage from "./new/page";
import AdminEditPortfolioPage from "./[id]/page";
import PortfolioListClient from "./components/PortfolioListClient";
import PortfolioEditorForm from "./components/PortfolioEditorForm";
import type { PortfolioListResponse } from "./components/types";

const SAMPLE_LIST_DATA: PortfolioListResponse = {
  items: [
    {
      id: "port-1",
      slug: "finance-management-app",
      title: "Finance Management App",
      clientName: "BigBank",
      category: "UI/UX Design",
      summary: "Personal finance redesign.",
      challenge: "High onboarding friction.",
      solution: "Guided onboarding flow.",
      projectUrl: "https://bigbank.example.com",
      tags: ["Fintech", "Mobile"],
      isFeatured: true,
      sortOrder: 0,
      status: "PUBLISHED",
      thumbnailId: "media-1",
      thumbnail: {
        id: "media-1",
        secureUrl: "https://res.cloudinary.com/demo/finance-thumb.png",
        altText: "Finance App Thumbnail",
        filename: "finance-thumb.png",
        mimeType: "image/png",
        width: 1200,
        height: 800,
      },
      galleryCount: 3,
      createdAt: "2026-12-08T00:00:00.000Z",
      updatedAt: "2026-12-08T00:00:00.000Z",
    },
    {
      id: "port-2",
      slug: "saas-analytics-hub",
      title: "SaaS Analytics Hub",
      clientName: "MetricFlow",
      category: "Web Development",
      summary: "Real-time BI workspace.",
      challenge: "Slow report rendering.",
      solution: "Streamed query tiles.",
      projectUrl: null,
      tags: ["SaaS"],
      isFeatured: false,
      sortOrder: 1,
      status: "DRAFT",
      thumbnailId: null,
      thumbnail: null,
      galleryCount: 1,
      createdAt: "2026-12-08T01:00:00.000Z",
      updatedAt: "2026-12-08T01:00:00.000Z",
    },
  ],
  categories: ["UI/UX Design", "Web Development"],
  allOrderedIds: ["port-1", "port-2"],
  total: 2,
  page: 1,
  pageSize: 20,
  totalPages: 1,
};

describe("/admin/portfolio server pages & client UI (Spec 0009 AC-1..AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPickCount = 0;
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Server pages (/admin/portfolio, /admin/portfolio/new, /admin/portfolio/[id])", () => {
    it("enforces requireAdminSession() on all three routes before querying Prisma", async () => {
      mockRequireAdminSession.mockRejectedValue(new Error("NEXT_REDIRECT"));

      await expect(AdminPortfolioPage()).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith("/admin/portfolio");

      await expect(AdminNewPortfolioPage()).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith(
        "/admin/portfolio/new"
      );

      await expect(
        AdminEditPortfolioPage({ params: Promise.resolve({ id: "port-1" }) })
      ).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith(
        "/admin/portfolio/port-1"
      );

      expect(mockPortfolioFindMany).not.toHaveBeenCalled();
      expect(mockPortfolioAggregate).not.toHaveBeenCalled();
      expect(mockPortfolioFindUnique).not.toHaveBeenCalled();
    });

    it("calls notFound() on /admin/portfolio/[id] when item is missing", async () => {
      mockRequireAdminSession.mockResolvedValueOnce({
        user: { id: "admin-1", name: "Admin" },
      });
      mockPortfolioFindUnique.mockResolvedValueOnce(null);
      mockPortfolioFindMany.mockResolvedValueOnce([]);

      await expect(
        AdminEditPortfolioPage({ params: Promise.resolve({ id: "missing" }) })
      ).rejects.toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();
    });

    it("omits caseStudy JSONB on /admin/portfolio list query, computes nextSortOrder on /new, and hydrates /[id]", async () => {
      const now = new Date("2026-12-08T00:00:00.000Z");
      mockRequireAdminSession.mockResolvedValue({
        user: { id: "admin-1", name: "Admin" },
      });

      // /admin/portfolio
      mockPortfolioCount.mockResolvedValueOnce(1);
      mockPortfolioFindMany
        .mockResolvedValueOnce([
          {
            ...SAMPLE_LIST_DATA.items[0],
            _count: { gallery: 3 },
            createdAt: now,
            updatedAt: now,
          },
        ])
        .mockResolvedValueOnce([
          { category: "UI/UX Design" },
          { category: "Web Development" },
        ])
        .mockResolvedValueOnce([{ id: "port-1" }]);

      const { unmount: unmountList } = render(await AdminPortfolioPage());
      expect(screen.getByText("Finance Management App")).toBeInTheDocument();
      expect(mockPortfolioFindMany.mock.calls[0][0].select).not.toHaveProperty(
        "caseStudy"
      );
      expect(mockPortfolioFindMany.mock.calls[0][0].orderBy).toEqual([
        { sortOrder: "asc" },
        { createdAt: "asc" },
      ]);
      unmountList();

      // /admin/portfolio/new
      mockPortfolioFindMany.mockResolvedValueOnce([
        { category: "UI/UX Design" },
      ]);
      mockPortfolioAggregate.mockResolvedValueOnce({ _max: { sortOrder: 4 } });
      const { unmount: unmountNew } = render(await AdminNewPortfolioPage());
      expect(
        screen.getByRole("heading", { name: /create portfolio project/i })
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/sort order/i)).toHaveValue(5);
      unmountNew();

      // /admin/portfolio/[id]
      mockPortfolioFindUnique.mockResolvedValueOnce({
        id: "port-1",
        slug: "finance-management-app",
        title: "Finance Management App",
        clientName: "BigBank",
        category: "UI/UX Design",
        summary: "Personal finance redesign.",
        challenge: "High onboarding friction.",
        solution: "Guided onboarding flow.",
        projectUrl: "https://bigbank.example.com",
        tags: ["Fintech"],
        isFeatured: true,
        sortOrder: 0,
        status: "PUBLISHED",
        thumbnailId: null,
        thumbnail: null,
        caseStudy: {
          role: "Lead Design",
          timeline: "8 weeks",
          overview: "Full banking revamp",
          deliverables: ["Design System"],
          metrics: [{ label: "Activation", value: "+35%" }],
          gallery: [],
        },
        gallery: [
          {
            id: "pm-1",
            sortOrder: 0,
            altText: "Hero shot",
            caption: "Banking dashboard",
            mediaAssetId: "media-gal-1",
            mediaAsset: {
              id: "media-gal-1",
              secureUrl: "https://res.cloudinary.com/demo/gal1.png",
              altText: "Hero shot",
              filename: "gal1.png",
              mimeType: "image/png",
              width: 1440,
              height: 900,
            },
          },
        ],
        createdAt: now,
        updatedAt: now,
      });
      mockPortfolioFindMany.mockResolvedValueOnce([
        { category: "UI/UX Design" },
      ]);

      render(
        await AdminEditPortfolioPage({
          params: Promise.resolve({ id: "port-1" }),
        })
      );
      expect(
        screen.getByRole("heading", { name: "Finance Management App" })
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/url slug/i)).toHaveValue(
        "finance-management-app"
      );
      expect(screen.getByDisplayValue("Lead Design")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Hero shot")).toBeInTheDocument();
    });
  });

  describe("PortfolioListClient", () => {
    it("reorders unfiltered projects via PATCH /api/admin/portfolio/reorder, disables reorder when filtered, filters by status/category/featured/q, and supports toggles + delete", async () => {
      const user = userEvent.setup({ delay: null });

      const reorderedItems = [
        { ...SAMPLE_LIST_DATA.items[1], sortOrder: 0 },
        { ...SAMPLE_LIST_DATA.items[0], sortOrder: 1 },
      ];

      const fetchMock = vi
        .fn()
        // Reorder Move Up -> PATCH /api/admin/portfolio/reorder
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              items: reorderedItems,
              orderedIds: ["port-2", "port-1"],
            }),
            { status: 200 }
          )
        )
        // Toggle featured on port-1 -> PATCH
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: {
                ...reorderedItems[1],
                isFeatured: false,
                caseStudy: null,
                gallery: [],
              },
            }),
            { status: 200 }
          )
        )
        // Status filter DRAFT -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [reorderedItems[0]],
              allOrderedIds: ["port-2", "port-1"],
              total: 1,
            }),
            { status: 200 }
          )
        )
        // Category filter Web Development -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [reorderedItems[0]],
              allOrderedIds: ["port-2", "port-1"],
              total: 1,
            }),
            { status: 200 }
          )
        )
        // Featured filter STANDARD -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [reorderedItems[0]],
              allOrderedIds: ["port-2", "port-1"],
              total: 1,
            }),
            { status: 200 }
          )
        )
        // Search query -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [reorderedItems[0]],
              allOrderedIds: ["port-2", "port-1"],
              total: 1,
            }),
            { status: 200 }
          )
        )
        // Quick publish on port-2 -> PATCH
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: {
                ...reorderedItems[0],
                status: "PUBLISHED",
                caseStudy: null,
                gallery: [],
              },
            }),
            { status: 200 }
          )
        )
        // Refetch because statusFilter === "DRAFT" and item became PUBLISHED
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [reorderedItems[0]],
              allOrderedIds: ["port-2", "port-1"],
              total: 1,
            }),
            { status: 200 }
          )
        )
        // Delete port-2 -> DELETE
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "port-2" }), {
            status: 200,
          })
        )
        // Refetch after delete
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              items: [],
              categories: ["UI/UX Design", "Web Development"],
              allOrderedIds: ["port-1"],
              total: 0,
              page: 1,
              pageSize: 20,
              totalPages: 0,
            }),
            { status: 200 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      render(<PortfolioListClient initialData={SAMPLE_LIST_DATA} />);

      const table = screen.getByRole("table");
      expect(
        within(table).getByAltText("Finance App Thumbnail")
      ).toBeInTheDocument();
      expect(within(table).getByText("BigBank")).toBeInTheDocument();
      expect(within(table).getByText("3 images")).toBeInTheDocument();
      expect(within(table).getByText("1 image")).toBeInTheDocument();

      // Reorder unfiltered: Move SaaS Analytics Hub up
      await user.click(
        screen.getByRole("button", { name: /move saas analytics hub up/i })
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/portfolio/reorder",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ orderedIds: ["port-2", "port-1"] }),
          })
        );
      });

      // Toggle featured status on Finance Management App
      await user.click(
        screen.getByRole("button", {
          name: /remove featured status from finance management app/i,
        })
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/portfolio/port-1",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ isFeatured: false }),
          })
        );
      });

      // Filter by status -> disables Move Up / Move Down buttons
      await user.selectOptions(
        screen.getByLabelText(/filter by status/i),
        "DRAFT"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/portfolio?page=1&pageSize=20&status=DRAFT",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });
      expect(
        screen.getByRole("button", { name: /move saas analytics hub up/i })
      ).toBeDisabled();
      expect(
        screen.getByRole("button", { name: /move saas analytics hub down/i })
      ).toBeDisabled();

      // Filter by category
      await user.selectOptions(
        screen.getByLabelText(/filter by category/i),
        "Web Development"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/portfolio?page=1&pageSize=20&status=DRAFT&category=Web+Development",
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
          "/api/admin/portfolio?page=1&pageSize=20&status=DRAFT&category=Web+Development&featured=false",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Search
      await user.type(
        screen.getByLabelText(/search portfolio projects/i),
        "analytics"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/portfolio?page=1&pageSize=20&q=analytics&status=DRAFT&category=Web+Development&featured=false",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Quick publish
      await user.click(screen.getByRole("button", { name: /^publish$/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/portfolio/port-2",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ status: "PUBLISHED" }),
          })
        );
      });

      // Delete confirmation
      await user.click(
        screen.getByRole("button", { name: /delete saas analytics hub/i })
      );
      await user.click(screen.getByRole("button", { name: /^confirm$/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith("/api/admin/portfolio/port-2", {
          method: "DELETE",
        });
      });

      expect(
        await screen.findByText(/no portfolio projects match your filters/i)
      ).toBeInTheDocument();
    });
  });

  describe("PortfolioEditorForm", () => {
    it("auto-suggests slug on create, picks thumbnail & gallery via MediaPicker (defaultFolder='portfolio'), manages deliverables/metrics/gallery order, and submits POST", async () => {
      const user = userEvent.setup({ delay: null });

      const fetchMock = vi.fn().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            item: {
              ...SAMPLE_LIST_DATA.items[0],
              id: "port-created",
              slug: "nextgen-wallet",
              title: "NextGen Wallet",
              caseStudy: null,
              gallery: [],
            },
          }),
          { status: 201 }
        )
      );
      vi.stubGlobal("fetch", fetchMock);

      render(
        <PortfolioEditorForm
          mode="create"
          categories={["UI/UX Design", "Web Development"]}
          nextSortOrder={2}
        />
      );

      // Auto-suggests slug from title
      await user.type(screen.getByLabelText(/project title/i), "NextGen Wallet");
      expect(screen.getByLabelText(/url slug/i)).toHaveValue("nextgen-wallet");

      // Trigger validation errors before filling required fields
      await user.click(screen.getByRole("button", { name: /save & publish/i }));
      expect(await screen.findByRole("alert")).toHaveTextContent(
        /please fix the highlighted validation issues/i
      );

      // Fill required fields
      await user.type(screen.getByLabelText(/client name/i), "FinCorp");
      await user.type(screen.getByLabelText(/^category/i), "Fintech");
      await user.type(
        screen.getByLabelText(/^summary/i),
        "Rebuilt consumer wallet onboarding."
      );
      await user.type(
        screen.getByLabelText(/^challenge/i),
        "Slow multi-step verification."
      );
      await user.type(
        screen.getByLabelText(/^solution/i),
        "Single-screen biometric KYC."
      );

      // Pick thumbnail via MediaPicker (defaultFolder="portfolio")
      await user.click(
        screen.getByRole("button", { name: /select thumbnail/i })
      );
      const pickerDialog = screen.getByRole("dialog", {
        name: /mock media picker/i,
      });
      expect(pickerDialog).toHaveAttribute("data-default-folder", "portfolio");
      await user.click(
        screen.getByRole("button", { name: /pick portfolio asset/i })
      );
      expect(
        screen.getByAltText("Picked Portfolio Asset 1")
      ).toBeInTheDocument();

      // Add 2 gallery images, reorder image 2 up, then remove image 2
      await user.click(
        screen.getByRole("button", { name: /add gallery image/i })
      );
      await user.click(
        screen.getByRole("button", { name: /pick portfolio asset/i })
      );
      await user.click(
        screen.getByRole("button", { name: /add gallery image/i })
      );
      await user.click(
        screen.getByRole("button", { name: /pick portfolio asset/i })
      );
      expect(screen.getByText(/case study gallery \(2\/30\)/i)).toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: /move gallery image 2 up/i })
      );
      expect(screen.getByText(/#1 · portfolio-3\.png/i)).toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: /remove gallery image 2/i })
      );
      expect(screen.getByText(/case study gallery \(1\/30\)/i)).toBeInTheDocument();

      // Case study deliverables & metrics add/reorder
      await user.type(
        screen.getByLabelText(/role \/ engagement scope/i),
        "Lead Product Design"
      );
      await user.click(
        screen.getByRole("button", { name: /add deliverable/i })
      );
      await user.type(
        screen.getByLabelText(/^deliverable 1$/i),
        "Design System"
      );
      await user.click(screen.getByRole("button", { name: /add metric/i }));
      await user.type(screen.getByLabelText(/metric label 1/i), "Conversion");
      await user.type(screen.getByLabelText(/metric value 1/i), "+42%");

      // Submit POST
      await user.click(screen.getByRole("button", { name: /save & publish/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/portfolio",
          expect.objectContaining({
            method: "POST",
            body: JSON.stringify({
              title: "NextGen Wallet",
              slug: "nextgen-wallet",
              clientName: "FinCorp",
              category: "Fintech",
              summary: "Rebuilt consumer wallet onboarding.",
              challenge: "Slow multi-step verification.",
              solution: "Single-screen biometric KYC.",
              projectUrl: null,
              tags: [],
              isFeatured: false,
              sortOrder: 2,
              status: "PUBLISHED",
              thumbnailId: "media-portfolio-1",
              caseStudy: {
                role: "Lead Product Design",
                deliverables: ["Design System"],
                metrics: [{ label: "Conversion", value: "+42%" }],
              },
              gallery: [
                {
                  mediaAssetId: "media-portfolio-3",
                  altText: "Picked Portfolio Asset 3",
                  caption: null,
                },
              ],
            }),
          })
        );
        expect(mockPush).toHaveBeenCalledWith("/admin/portfolio/port-created");
      });
    }, 20_000);

    it("submits edit PATCH and delete confirmation cleanly in edit mode", async () => {
      const user = userEvent.setup({ delay: null });

      const initialItem: PortfolioItemDetailDto = {
        ...SAMPLE_LIST_DATA.items[1],
        caseStudy: {
          role: "Engineering",
          timeline: "6 weeks",
          overview: "Initial overview",
          deliverables: ["Web App"],
          metrics: [{ label: "Speed", value: "2x" }],
          gallery: [],
        },
        gallery: [],
      };

      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: {
                ...initialItem,
                title: "SaaS Analytics Hub v2",
                status: "PUBLISHED",
              },
            }),
            { status: 200 }
          )
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "port-2" }), {
            status: 200,
          })
        );
      vi.stubGlobal("fetch", fetchMock);

      render(
        <PortfolioEditorForm
          mode="edit"
          categories={["Web Development"]}
          initialItem={initialItem}
        />
      );

      const titleInput = screen.getByLabelText(/project title/i);
      await user.clear(titleInput);
      await user.type(titleInput, "SaaS Analytics Hub v2");
      await user.click(screen.getByRole("button", { name: /save & publish/i }));

      expect(await screen.findByRole("status")).toHaveTextContent(
        /portfolio project changes saved/i
      );
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/portfolio/port-2",
        expect.objectContaining({ method: "PATCH" })
      );

      await user.click(
        screen.getByRole("button", { name: /delete project/i })
      );
      await user.click(
        screen.getByRole("button", { name: /confirm delete/i })
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith("/api/admin/portfolio/port-2", {
          method: "DELETE",
        });
        expect(mockPush).toHaveBeenCalledWith("/admin/portfolio");
      });
    });
  });
});
