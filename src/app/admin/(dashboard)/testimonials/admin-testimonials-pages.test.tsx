import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TestimonialDto } from "@/lib/validation/testimonials";

const {
  mockRequireAdminSession,
  mockNotFound,
  mockPush,
  mockRefresh,
  mockTestimonialCount,
  mockTestimonialFindMany,
  mockTestimonialFindUnique,
  mockTestimonialAggregate,
  mockIsGooglePlacesConfigured,
} = vi.hoisted(() => ({
  mockRequireAdminSession: vi.fn(),
  mockNotFound: vi.fn(),
  mockPush: vi.fn(),
  mockRefresh: vi.fn(),
  mockTestimonialCount: vi.fn(),
  mockTestimonialFindMany: vi.fn(),
  mockTestimonialFindUnique: vi.fn(),
  mockTestimonialAggregate: vi.fn(),
  mockIsGooglePlacesConfigured: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  requireAdminSession: mockRequireAdminSession,
}));

vi.mock("@/lib/validation/env", () => ({
  isGooglePlacesConfigured: mockIsGooglePlacesConfigured,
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
    testimonial: {
      count: mockTestimonialCount,
      findMany: mockTestimonialFindMany,
      findUnique: mockTestimonialFindUnique,
      aggregate: mockTestimonialAggregate,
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
              id: `media-testimonial-${mockPickCount}`,
              secureUrl: `https://res.cloudinary.com/demo/avatar-${mockPickCount}.png`,
              altText: `Picked Avatar ${mockPickCount}`,
              filename: `avatar-${mockPickCount}.png`,
              mimeType: "image/png",
              width: 256,
              height: 256,
            });
            onOpenChange(false);
          }}
        >
          Pick Testimonial Avatar
        </button>
      </div>
    ) : null,
}));

import AdminTestimonialsPage from "./page";
import AdminNewTestimonialPage from "./new/page";
import AdminEditTestimonialPage from "./[id]/page";
import TestimonialsListClient from "./components/TestimonialsListClient";
import TestimonialEditorForm from "./components/TestimonialEditorForm";
import type { TestimonialsListResponse } from "./components/types";

const MANUAL_TESTIMONIAL: TestimonialDto = {
  id: "test-1",
  source: "MANUAL",
  externalId: null,
  category: "Website Design",
  authorName: "Alice Rivera",
  authorRole: "Head of Design",
  companyName: "Lumina Studio",
  authorAvatarUrl: "https://res.cloudinary.com/demo/alice.png",
  rating: 5,
  quote: "Weezard transformed our conversion funnel in just four weeks.",
  status: "APPROVED",
  isFeatured: true,
  sortOrder: 0,
  syncedAt: null,
  createdAt: "2026-12-08T00:00:00.000Z",
  updatedAt: "2026-12-08T00:00:00.000Z",
};

const GOOGLE_TESTIMONIAL: TestimonialDto = {
  id: "test-2",
  source: "GOOGLE",
  externalId: "google:places/ChIJ123/reviews/rev-99",
  category: "Web Development",
  authorName: "Marcus Vance",
  authorRole: null,
  companyName: null,
  authorAvatarUrl: null,
  rating: 4.5,
  quote: "Fast communication, rock-solid engineering, and zero missed deadlines.",
  status: "PENDING",
  isFeatured: false,
  sortOrder: 1,
  syncedAt: "2026-12-08T10:30:00.000Z",
  createdAt: "2026-12-08T01:00:00.000Z",
  updatedAt: "2026-12-08T10:30:00.000Z",
};

const SAMPLE_LIST_DATA: TestimonialsListResponse = {
  items: [MANUAL_TESTIMONIAL, GOOGLE_TESTIMONIAL],
  allOrderedIds: ["test-1", "test-2"],
  total: 2,
  page: 1,
  pageSize: 20,
  totalPages: 1,
  googleSync: {
    configured: true,
    lastSyncedAt: "2026-12-08T10:30:00.000Z",
  },
};

describe("/admin/testimonials server pages & client UI (Spec 0010 AC-1..AC-6)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPickCount = 0;
    mockIsGooglePlacesConfigured.mockReturnValue(true);
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Server pages (/admin/testimonials, /admin/testimonials/new, /admin/testimonials/[id])", () => {
    it("enforces requireAdminSession() on all three routes before querying Prisma", async () => {
      mockRequireAdminSession.mockRejectedValue(new Error("NEXT_REDIRECT"));

      await expect(AdminTestimonialsPage()).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith(
        "/admin/testimonials"
      );

      await expect(AdminNewTestimonialPage()).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith(
        "/admin/testimonials/new"
      );

      await expect(
        AdminEditTestimonialPage({ params: Promise.resolve({ id: "test-1" }) })
      ).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith(
        "/admin/testimonials/test-1"
      );

      expect(mockTestimonialFindMany).not.toHaveBeenCalled();
      expect(mockTestimonialAggregate).not.toHaveBeenCalled();
      expect(mockTestimonialFindUnique).not.toHaveBeenCalled();
    });

    it("calls notFound() on /admin/testimonials/[id] when testimonial is missing", async () => {
      mockRequireAdminSession.mockResolvedValueOnce({
        user: { id: "admin-1", name: "Admin" },
      });
      mockTestimonialFindUnique.mockResolvedValueOnce(null);

      await expect(
        AdminEditTestimonialPage({ params: Promise.resolve({ id: "missing" }) })
      ).rejects.toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();
    });

    it("hydrates /admin/testimonials list, /new defaults, and /[id] Google provenance", async () => {
      const createdAt = new Date("2026-12-08T00:00:00.000Z");
      const syncedAt = new Date("2026-12-08T10:30:00.000Z");
      mockRequireAdminSession.mockResolvedValue({
        user: { id: "admin-1", name: "Admin" },
      });
      mockIsGooglePlacesConfigured.mockReturnValue(false);

      // /admin/testimonials
      mockTestimonialCount.mockResolvedValueOnce(2);
      mockTestimonialFindMany
        .mockResolvedValueOnce([
          { ...MANUAL_TESTIMONIAL, createdAt, updatedAt: createdAt, syncedAt: null },
          { ...GOOGLE_TESTIMONIAL, createdAt, updatedAt: syncedAt, syncedAt },
        ])
        .mockResolvedValueOnce([{ id: "test-1" }, { id: "test-2" }]);
      mockTestimonialAggregate.mockResolvedValueOnce({
        _max: { syncedAt },
      });

      const { unmount: unmountList } = render(await AdminTestimonialsPage());
      expect(screen.getByText("Alice Rivera")).toBeInTheDocument();
      expect(screen.getByText("Marcus Vance")).toBeInTheDocument();
      expect(screen.getByText("Not Configured")).toBeInTheDocument();
      expect(mockTestimonialFindMany.mock.calls[0][0].orderBy).toEqual([
        { sortOrder: "asc" },
        { createdAt: "asc" },
      ]);
      unmountList();

      // /admin/testimonials/new
      mockTestimonialAggregate.mockResolvedValueOnce({
        _max: { sortOrder: 6 },
      });
      const { unmount: unmountNew } = render(await AdminNewTestimonialPage());
      expect(
        screen.getByRole("heading", { name: /create testimonial/i })
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/category/i)).toHaveValue("Website Design");
      expect(screen.getByLabelText(/rating/i)).toHaveValue(5);
      expect(screen.getByLabelText(/moderation status/i)).toHaveValue(
        "APPROVED"
      );
      expect(screen.getByLabelText(/feature on home carousel/i)).not.toBeChecked();
      expect(screen.getByLabelText(/sort order/i)).toHaveValue(7);
      unmountNew();

      // /admin/testimonials/[id] for GOOGLE record
      mockTestimonialFindUnique.mockResolvedValueOnce({
        ...GOOGLE_TESTIMONIAL,
        createdAt,
        updatedAt: syncedAt,
        syncedAt,
      });

      render(
        await AdminEditTestimonialPage({
          params: Promise.resolve({ id: "test-2" }),
        })
      );
      expect(
        screen.getByRole("heading", { name: "Marcus Vance" })
      ).toBeInTheDocument();
      expect(
        screen.getByText("google:places/ChIJ123/reviews/rev-99")
      ).toBeInTheDocument();
      expect(
        screen.getByRole("region", { name: /google review provenance/i })
      ).toBeInTheDocument();
    });
  });

  describe("TestimonialsListClient", () => {
    it("renders SafeMediaImage & initials fallback, reorders when unfiltered, disables reorder when filtered, moderates status, filters, and deletes", async () => {
      const user = userEvent.setup({ delay: null });

      const reorderedItems: TestimonialDto[] = [
        { ...GOOGLE_TESTIMONIAL, sortOrder: 0 },
        { ...MANUAL_TESTIMONIAL, sortOrder: 1 },
      ];

      const fetchMock = vi
        .fn()
        // Move Marcus Vance up -> PATCH /api/admin/testimonials/reorder
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              items: reorderedItems,
              orderedIds: ["test-2", "test-1"],
            }),
            { status: 200 }
          )
        )
        // Quick Approve Marcus Vance -> PATCH /api/admin/testimonials/test-2
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: { ...reorderedItems[0], status: "APPROVED" },
            }),
            { status: 200 }
          )
        )
        // Quick Hide Alice Rivera -> PATCH /api/admin/testimonials/test-1
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: { ...reorderedItems[1], status: "HIDDEN" },
            }),
            { status: 200 }
          )
        )
        // Toggle featured on Marcus Vance -> PATCH /api/admin/testimonials/test-2
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: {
                ...reorderedItems[0],
                status: "APPROVED",
                isFeatured: true,
              },
            }),
            { status: 200 }
          )
        )
        // Filter status=PENDING -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [GOOGLE_TESTIMONIAL],
              allOrderedIds: ["test-2", "test-1"],
              total: 1,
            }),
            { status: 200 }
          )
        )
        // Filter source=GOOGLE -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [GOOGLE_TESTIMONIAL],
              allOrderedIds: ["test-2", "test-1"],
              total: 1,
            }),
            { status: 200 }
          )
        )
        // Filter category="Web Development" -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [GOOGLE_TESTIMONIAL],
              allOrderedIds: ["test-2", "test-1"],
              total: 1,
            }),
            { status: 200 }
          )
        )
        // Filter featured=STANDARD -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [GOOGLE_TESTIMONIAL],
              allOrderedIds: ["test-2", "test-1"],
              total: 1,
            }),
            { status: 200 }
          )
        )
        // Search query "engineering" -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [GOOGLE_TESTIMONIAL],
              allOrderedIds: ["test-2", "test-1"],
              total: 1,
            }),
            { status: 200 }
          )
        )
        // Clear filters -> GET
        .mockResolvedValueOnce(
          new Response(JSON.stringify(SAMPLE_LIST_DATA), { status: 200 })
        )
        // Delete test-2 -> DELETE
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "test-2" }), {
            status: 200,
          })
        )
        // Refetch after delete -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [MANUAL_TESTIMONIAL],
              allOrderedIds: ["test-1"],
              total: 1,
            }),
            { status: 200 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      render(<TestimonialsListClient initialData={SAMPLE_LIST_DATA} />);

      const table = screen.getByRole("table");
      expect(
        within(table).getByAltText("Alice Rivera avatar")
      ).toBeInTheDocument();
      // Initials fallback for Marcus Vance when authorAvatarUrl is null
      expect(within(table).getByText("MV")).toBeInTheDocument();

      // Reorder unfiltered: Move Marcus Vance up
      await user.click(
        screen.getByRole("button", { name: /move marcus vance up/i })
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials/reorder",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ orderedIds: ["test-2", "test-1"] }),
          })
        );
      });

      // Quick Approve Marcus Vance
      await user.click(
        screen.getByRole("button", { name: /approve marcus vance/i })
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials/test-2",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ status: "APPROVED" }),
          })
        );
      });

      // Quick Hide Alice Rivera
      await user.click(
        screen.getByRole("button", { name: /hide alice rivera/i })
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials/test-1",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ status: "HIDDEN" }),
          })
        );
      });

      // Toggle featured on Marcus Vance
      await user.click(
        screen.getByRole("button", {
          name: /mark marcus vance as featured/i,
        })
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials/test-2",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ isFeatured: true }),
          })
        );
      });

      // Filter by status -> disables Move Up / Move Down buttons
      await user.selectOptions(
        screen.getByLabelText(/filter by status/i),
        "PENDING"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials?page=1&pageSize=20&status=PENDING",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });
      expect(
        screen.getByRole("button", { name: /move marcus vance up/i })
      ).toBeDisabled();
      expect(
        screen.getByRole("button", { name: /move marcus vance down/i })
      ).toBeDisabled();

      // Filter by source
      await user.selectOptions(
        screen.getByLabelText(/filter by source/i),
        "GOOGLE"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials?page=1&pageSize=20&status=PENDING&source=GOOGLE",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Filter by category
      await user.selectOptions(
        screen.getByLabelText(/filter by category/i),
        "Web Development"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials?page=1&pageSize=20&status=PENDING&source=GOOGLE&category=Web+Development",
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
          "/api/admin/testimonials?page=1&pageSize=20&status=PENDING&source=GOOGLE&category=Web+Development&featured=false",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Debounced search
      await user.type(
        screen.getByLabelText(/search testimonials/i),
        "engineering"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials?page=1&pageSize=20&q=engineering&status=PENDING&source=GOOGLE&category=Web+Development&featured=false",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Clear filters restores unfiltered list
      await user.click(screen.getByRole("button", { name: /clear filters/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials?page=1&pageSize=20",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Delete confirmation
      await user.click(
        screen.getByRole("button", { name: /delete marcus vance/i })
      );
      await user.click(screen.getByRole("button", { name: /^confirm$/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials/test-2",
          { method: "DELETE" }
        );
      });
    }, 15_000);

    it("handles Google Sync Panel in both unconfigured and configured states", async () => {
      const user = userEvent.setup({ delay: null });

      // Unconfigured state
      const { unmount } = render(
        <TestimonialsListClient
          initialData={{
            ...SAMPLE_LIST_DATA,
            googleSync: { configured: false, lastSyncedAt: null },
          }}
        />
      );
      expect(screen.getByText("Not Configured")).toBeInTheDocument();
      expect(screen.getByText(/GOOGLE_PLACES_API_KEY/)).toBeInTheDocument();
      expect(screen.getByText(/GOOGLE_PLACE_ID/)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /sync google reviews/i })
      ).toBeDisabled();
      unmount();

      // Configured state
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              created: 2,
              updated: 1,
              skipped: 0,
              syncedAt: "2026-12-08T12:45:00.000Z",
              placeName: "Weezard Agency",
              items: [GOOGLE_TESTIMONIAL],
            }),
            { status: 200 }
          )
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify(SAMPLE_LIST_DATA), { status: 200 })
        );
      vi.stubGlobal("fetch", fetchMock);

      render(<TestimonialsListClient initialData={SAMPLE_LIST_DATA} />);

      expect(screen.getByText("Configured")).toBeInTheDocument();
      await user.selectOptions(
        screen.getByLabelText(/default category for synced reviews/i),
        "Digital Marketing"
      );
      await user.click(
        screen.getByLabelText(/auto-approve imported reviews/i)
      );
      await user.click(
        screen.getByRole("button", { name: /sync google reviews/i })
      );

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials/sync-google",
          expect.objectContaining({
            method: "POST",
            body: JSON.stringify({
              defaultCategory: "Digital Marketing",
              autoApprove: true,
            }),
          })
        );
      });

      const statusBanner = await screen.findByRole("status");
      expect(statusBanner).toHaveTextContent(/Weezard Agency/);
      expect(statusBanner).toHaveTextContent(/2 created/);
      expect(statusBanner).toHaveTextContent(/1 updated/);
      expect(statusBanner).toHaveTextContent(/0 skipped/);
    });

    it("steps back to page 1 when quick Approve removes the sole item on filtered PENDING page 2 and clamps stale empty pages", async () => {
      const user = userEvent.setup({ delay: null });

      const pendingPage1Item: TestimonialDto = {
        ...GOOGLE_TESTIMONIAL,
        id: "test-pending-1",
        authorName: "Pending Page One",
        status: "PENDING",
        sortOrder: 0,
      };
      const pendingPage2Item: TestimonialDto = {
        ...GOOGLE_TESTIMONIAL,
        id: "test-pending-2",
        authorName: "Pending Page Two",
        status: "PENDING",
        sortOrder: 1,
      };

      const fetchMock = vi
        .fn()
        // 1. Filter status=PENDING -> page 1 with totalPages: 2
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [pendingPage1Item],
              allOrderedIds: ["test-pending-1", "test-pending-2"],
              total: 2,
              page: 1,
              pageSize: 1,
              totalPages: 2,
            }),
            { status: 200 }
          )
        )
        // 2. Navigate to page 2 -> GET page=2&status=PENDING (1 item on page 2)
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [pendingPage2Item],
              allOrderedIds: ["test-pending-1", "test-pending-2"],
              total: 2,
              page: 2,
              pageSize: 1,
              totalPages: 2,
            }),
            { status: 200 }
          )
        )
        // 3. Quick Approve test-pending-2 -> PATCH
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: { ...pendingPage2Item, status: "APPROVED" },
            }),
            { status: 200 }
          )
        )
        // 4. Stepped back to page 1 -> GET page=1&status=PENDING
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [pendingPage1Item],
              allOrderedIds: ["test-pending-1"],
              total: 1,
              page: 1,
              pageSize: 1,
              totalPages: 1,
            }),
            { status: 200 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      render(
        <TestimonialsListClient
          initialData={{
            ...SAMPLE_LIST_DATA,
            pageSize: 1,
            items: [MANUAL_TESTIMONIAL],
            allOrderedIds: ["test-1", "test-2"],
            total: 2,
            totalPages: 2,
          }}
        />
      );

      // Select PENDING filter
      await user.selectOptions(
        screen.getByLabelText(/filter by status/i),
        "PENDING"
      );
      expect(await screen.findByText("Pending Page One")).toBeInTheDocument();

      // Go to page 2
      await user.click(screen.getByRole("button", { name: /^next$/i }));
      expect(await screen.findByText("Pending Page Two")).toBeInTheDocument();
      expect(screen.getByText(/page 2 of 2/i)).toBeInTheDocument();

      // Quick Approve sole item on page 2 -> should step back to page 1 cleanly
      await user.click(
        screen.getByRole("button", { name: /approve pending page two/i })
      );

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials/test-pending-2",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ status: "APPROVED" }),
          })
        );
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials?page=1&pageSize=1&status=PENDING",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      expect(await screen.findByText("Pending Page One")).toBeInTheDocument();
      expect(screen.queryByText(/no testimonials match/i)).not.toBeInTheDocument();
    });

    it("clamps stale empty page 2+ back to totalPages and refetches", async () => {
      const user = userEvent.setup({ delay: null });

      const page1Item: TestimonialDto = {
        ...MANUAL_TESTIMONIAL,
        id: "test-only-1",
        authorName: "Sole Survivor",
      };

      const fetchMock = vi
        .fn()
        // Navigating to page 2 returns empty items with totalPages: 1
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [],
              allOrderedIds: ["test-only-1"],
              total: 1,
              page: 2,
              pageSize: 1,
              totalPages: 1,
            }),
            { status: 200 }
          )
        )
        // Clamped refetch for page 1
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [page1Item],
              allOrderedIds: ["test-only-1"],
              total: 1,
              page: 1,
              pageSize: 1,
              totalPages: 1,
            }),
            { status: 200 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      render(
        <TestimonialsListClient
          initialData={{
            ...SAMPLE_LIST_DATA,
            items: [page1Item],
            allOrderedIds: ["test-only-1", "test-stale-2"],
            total: 2,
            page: 1,
            pageSize: 1,
            totalPages: 2,
          }}
        />
      );

      await user.click(screen.getByRole("button", { name: /^next$/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials?page=2&pageSize=1",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials?page=1&pageSize=1",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      expect(await screen.findByText("Sole Survivor")).toBeInTheDocument();
      expect(
        screen.queryByText(/no testimonials found/i)
      ).not.toBeInTheDocument();
    });

    it("supports pagination and cross-page Move Up/Down reordering using allOrderedIds", async () => {
      const user = userEvent.setup({ delay: null });

      const item1: TestimonialDto = {
        ...MANUAL_TESTIMONIAL,
        id: "test-1",
        authorName: "First Author",
        sortOrder: 0,
      };
      const item2: TestimonialDto = {
        ...GOOGLE_TESTIMONIAL,
        id: "test-2",
        authorName: "Second Author",
        sortOrder: 1,
      };
      const item3: TestimonialDto = {
        ...MANUAL_TESTIMONIAL,
        id: "test-3",
        authorName: "Third Author",
        sortOrder: 2,
      };

      const fetchMock = vi
        .fn()
        // 1. Next -> page 2
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [item3],
              allOrderedIds: ["test-1", "test-2", "test-3"],
              total: 3,
              page: 2,
              pageSize: 2,
              totalPages: 2,
            }),
            { status: 200 }
          )
        )
        // 2. Move Third Author up across page boundary -> swaps test-3 with test-2
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              items: [
                item1,
                { ...item3, sortOrder: 1 },
                { ...item2, sortOrder: 2 },
              ],
              orderedIds: ["test-1", "test-3", "test-2"],
            }),
            { status: 200 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      render(
        <TestimonialsListClient
          initialData={{
            ...SAMPLE_LIST_DATA,
            items: [item1, item2],
            allOrderedIds: ["test-1", "test-2", "test-3"],
            total: 3,
            page: 1,
            pageSize: 2,
            totalPages: 2,
          }}
        />
      );

      // Pagination nav visible
      const pagination = screen.getByRole("navigation", {
        name: /testimonials pagination/i,
      });
      expect(within(pagination).getByText(/page 1 of 2/i)).toBeInTheDocument();
      expect(
        within(pagination).getByRole("button", { name: /^previous$/i })
      ).toBeDisabled();

      // Navigate to page 2
      await user.click(
        within(pagination).getByRole("button", { name: /^next$/i })
      );
      expect(await screen.findByText("Third Author")).toBeInTheDocument();
      expect(within(pagination).getByText(/page 2 of 2/i)).toBeInTheDocument();

      // Move Up is enabled for first item on page 2 (because global index > 0 in allOrderedIds),
      // while Move Down is disabled at the end of allOrderedIds.
      const moveUpBtn = screen.getByRole("button", {
        name: /move third author up/i,
      });
      const moveDownBtn = screen.getByRole("button", {
        name: /move third author down/i,
      });
      expect(moveUpBtn).toBeEnabled();
      expect(moveDownBtn).toBeDisabled();

      await user.click(moveUpBtn);

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials/reorder",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({
              orderedIds: ["test-1", "test-3", "test-2"],
            }),
          })
        );
      });

      // Page 2 now displays Second Author (pushed from page 1 to index 2)
      expect(await screen.findByText("Second Author")).toBeInTheDocument();
    });
  });

  describe("TestimonialEditorForm", () => {
    it("picks avatar via MediaPicker (defaultFolder='testimonials'), normalizes empty strings to null, validates unsafe URLs, and submits POST", async () => {
      const user = userEvent.setup({ delay: null });

      const fetchMock = vi.fn().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            item: {
              ...MANUAL_TESTIMONIAL,
              id: "test-created",
              authorName: "Elena Rostova",
            },
          }),
          { status: 201 }
        )
      );
      vi.stubGlobal("fetch", fetchMock);

      render(<TestimonialEditorForm mode="create" nextSortOrder={3} />);

      // Verify create defaults
      expect(screen.getByLabelText(/category/i)).toHaveValue("Website Design");
      expect(screen.getByLabelText(/rating/i)).toHaveValue(5);
      expect(screen.getByLabelText(/moderation status/i)).toHaveValue(
        "APPROVED"
      );
      expect(screen.getByLabelText(/sort order/i)).toHaveValue(3);

      // Unsafe avatar URL fails validation cleanly
      await user.type(screen.getByLabelText(/author name/i), "Elena Rostova");
      await user.type(
        screen.getByLabelText(/^quote/i),
        "Amazing redesign experience from start to finish."
      );
      await user.type(
        screen.getByLabelText(/avatar url/i),
        "javascript:alert(1)"
      );
      await user.click(
        screen.getByRole("button", { name: /save testimonial/i })
      );
      expect(
        await screen.findByText(/please fix the highlighted validation issues/i)
      ).toBeInTheDocument();

      // Clear unsafe URL and pick via MediaPicker (defaultFolder="testimonials")
      await user.click(screen.getByRole("button", { name: /clear avatar/i }));
      expect(screen.getByLabelText(/avatar url/i)).toHaveValue("");

      await user.click(
        screen.getByRole("button", { name: /pick from media library/i })
      );
      const pickerDialog = screen.getByRole("dialog", {
        name: /mock media picker/i,
      });
      expect(pickerDialog).toHaveAttribute(
        "data-default-folder",
        "testimonials"
      );
      await user.click(
        screen.getByRole("button", { name: /pick testimonial avatar/i })
      );
      expect(screen.getByLabelText(/avatar url/i)).toHaveValue(
        "https://res.cloudinary.com/demo/avatar-1.png"
      );

      // Submit POST with blank authorRole & companyName normalized to null
      await user.click(
        screen.getByRole("button", { name: /save testimonial/i })
      );

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials",
          expect.objectContaining({
            method: "POST",
            body: JSON.stringify({
              authorName: "Elena Rostova",
              authorRole: null,
              companyName: null,
              category: "Website Design",
              authorAvatarUrl: "https://res.cloudinary.com/demo/avatar-1.png",
              rating: 5,
              quote: "Amazing redesign experience from start to finish.",
              status: "APPROVED",
              isFeatured: false,
              sortOrder: 3,
            }),
          })
        );
        expect(mockPush).toHaveBeenCalledWith("/admin/testimonials");
      });

      const postedBody = JSON.parse(fetchMock.mock.calls[0][1].body as string);
      expect(postedBody).not.toHaveProperty("source");
      expect(postedBody).not.toHaveProperty("externalId");
      expect(postedBody).not.toHaveProperty("syncedAt");
    }, 15_000);

    it("renders read-only Google provenance in edit mode and never sends source, externalId, or syncedAt on PATCH", async () => {
      const user = userEvent.setup({ delay: null });

      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: {
                ...GOOGLE_TESTIMONIAL,
                status: "APPROVED",
                isFeatured: true,
              },
            }),
            { status: 200 }
          )
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "test-2" }), {
            status: 200,
          })
        );
      vi.stubGlobal("fetch", fetchMock);

      render(
        <TestimonialEditorForm
          mode="edit"
          initialTestimonial={GOOGLE_TESTIMONIAL}
        />
      );

      const provenance = screen.getByRole("region", {
        name: /google review provenance/i,
      });
      expect(within(provenance).getAllByText("GOOGLE").length).toBeGreaterThanOrEqual(1);
      expect(
        within(provenance).getByText("google:places/ChIJ123/reviews/rev-99")
      ).toBeInTheDocument();
      expect(within(provenance).getByText("Last Synced At")).toBeInTheDocument();

      await user.selectOptions(
        screen.getByLabelText(/moderation status/i),
        "APPROVED"
      );
      await user.click(screen.getByLabelText(/feature on home carousel/i));
      await user.click(screen.getByRole("button", { name: /save changes/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials/test-2",
          expect.objectContaining({
            method: "PATCH",
          })
        );
      });

      const patchedBody = JSON.parse(fetchMock.mock.calls[0][1].body as string);
      expect(patchedBody).not.toHaveProperty("source");
      expect(patchedBody).not.toHaveProperty("externalId");
      expect(patchedBody).not.toHaveProperty("syncedAt");
      expect(patchedBody.status).toBe("APPROVED");
      expect(patchedBody.isFeatured).toBe(true);
      expect(patchedBody.authorRole).toBeNull();
      expect(patchedBody.companyName).toBeNull();
      expect(patchedBody.authorAvatarUrl).toBeNull();
      expect(await screen.findByRole("status")).toHaveTextContent(
        /testimonial changes saved/i
      );

      // Delete in edit mode
      await user.click(
        screen.getByRole("button", { name: /delete testimonial/i })
      );
      await user.click(screen.getByRole("button", { name: /confirm delete/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/testimonials/test-2",
          { method: "DELETE" }
        );
        expect(mockPush).toHaveBeenCalledWith("/admin/testimonials");
      });
    });
  });
});
