import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LeadDto, LeadsListResponse } from "./components/types";

const {
  mockRequireAdminSession,
  mockNotFound,
  mockPush,
  mockRefresh,
  mockLeadCount,
  mockLeadFindMany,
  mockLeadFindUnique,
  mockLeadGroupBy,
} = vi.hoisted(() => ({
  mockRequireAdminSession: vi.fn(),
  mockNotFound: vi.fn(),
  mockPush: vi.fn(),
  mockRefresh: vi.fn(),
  mockLeadCount: vi.fn(),
  mockLeadFindMany: vi.fn(),
  mockLeadFindUnique: vi.fn(),
  mockLeadGroupBy: vi.fn(),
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

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    lead: {
      count: mockLeadCount,
      findMany: mockLeadFindMany,
      findUnique: mockLeadFindUnique,
      groupBy: mockLeadGroupBy,
    },
  },
}));

import AdminLeadsPage from "./page";
import AdminLeadDetailPage from "./[id]/page";
import LeadsInboxClient from "./components/LeadsInboxClient";
import LeadDetailClient from "./components/LeadDetailClient";

const NEW_CONTACT_LEAD: LeadDto = {
  id: "lead-1",
  source: "CONTACT_FORM",
  name: "Maya Lin",
  email: "maya@northstar.io",
  phone: "+1-555-0199",
  company: "Northstar Labs",
  serviceInterest: "Website Design",
  budgetRange: "$5k - $10k",
  preferredContactTime: "Morning (9am - 12pm)",
  message: "Looking for a full website redesign and CMS migration.",
  status: "NEW",
  notes: null,
  notifiedAt: "2026-12-08T09:15:00.000Z",
  createdAt: "2026-12-08T09:14:00.000Z",
  updatedAt: "2026-12-08T09:15:00.000Z",
};

const CONTACTED_MODAL_LEAD: LeadDto = {
  id: "lead-2",
  source: "CONSULTATION_MODAL",
  name: "Liam Brooks",
  email: "liam@brooksdigital.com",
  phone: null,
  company: null,
  serviceInterest: null,
  budgetRange: null,
  preferredContactTime: "Afternoon",
  message: "Can we schedule a 30-minute discovery consultation next week?",
  status: "CONTACTED",
  notes: "Sent calendar invite for Tuesday.",
  notifiedAt: null,
  createdAt: "2026-12-07T14:00:00.000Z",
  updatedAt: "2026-12-07T16:30:00.000Z",
};

const SAMPLE_LIST_DATA: LeadsListResponse = {
  items: [NEW_CONTACT_LEAD, CONTACTED_MODAL_LEAD],
  total: 2,
  page: 1,
  pageSize: 20,
  totalPages: 1,
  counts: {
    all: 2,
    NEW: 1,
    CONTACTED: 1,
    QUALIFIED: 0,
    ARCHIVED: 0,
  },
};

describe("/admin/leads server pages & client UI (Spec 0011 AC-4..AC-8)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Server pages (/admin/leads and /admin/leads/[id])", () => {
    it("enforces requireAdminSession() on both routes before querying Prisma", async () => {
      mockRequireAdminSession.mockRejectedValue(new Error("NEXT_REDIRECT"));

      await expect(AdminLeadsPage()).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith("/admin/leads");

      await expect(
        AdminLeadDetailPage({ params: Promise.resolve({ id: "lead-1" }) })
      ).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith(
        "/admin/leads/lead-1"
      );

      expect(mockLeadCount).not.toHaveBeenCalled();
      expect(mockLeadFindMany).not.toHaveBeenCalled();
      expect(mockLeadGroupBy).not.toHaveBeenCalled();
      expect(mockLeadFindUnique).not.toHaveBeenCalled();
    });

    it("calls notFound() on /admin/leads/[id] when lead is missing", async () => {
      mockRequireAdminSession.mockResolvedValueOnce({
        user: { id: "admin-1", name: "Admin" },
      });
      mockLeadFindUnique.mockResolvedValueOnce(null);

      await expect(
        AdminLeadDetailPage({ params: Promise.resolve({ id: "missing" }) })
      ).rejects.toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();
    });

    it("hydrates /admin/leads with ordered rows and groupBy counts, and hydrates /admin/leads/[id]", async () => {
      const createdAt = new Date("2026-12-08T09:14:00.000Z");
      const notifiedAt = new Date("2026-12-08T09:15:00.000Z");
      mockRequireAdminSession.mockResolvedValue({
        user: { id: "admin-1", name: "Admin" },
      });

      mockLeadCount.mockResolvedValueOnce(2);
      mockLeadFindMany.mockResolvedValueOnce([
        { ...NEW_CONTACT_LEAD, createdAt, updatedAt: notifiedAt, notifiedAt },
        {
          ...CONTACTED_MODAL_LEAD,
          createdAt: new Date("2026-12-07T14:00:00.000Z"),
          updatedAt: new Date("2026-12-07T16:30:00.000Z"),
          notifiedAt: null,
        },
      ]);
      mockLeadGroupBy.mockResolvedValueOnce([
        { status: "NEW", _count: { _all: 1 } },
        { status: "CONTACTED", _count: { _all: 1 } },
      ]);

      const { unmount: unmountList } = render(await AdminLeadsPage());
      expect(screen.getByText("Maya Lin")).toBeInTheDocument();
      expect(screen.getByText("Liam Brooks")).toBeInTheDocument();
      expect(screen.getByText(/1 unread new/i)).toBeInTheDocument();
      expect(screen.getByText("Notified")).toBeInTheDocument();
      expect(screen.getByText("Not sent")).toBeInTheDocument();
      expect(mockLeadFindMany.mock.calls[0][0].orderBy).toEqual([
        { createdAt: "desc" },
        { id: "desc" },
      ]);
      expect(mockLeadGroupBy).toHaveBeenCalledWith({
        by: ["status"],
        _count: { _all: true },
      });
      unmountList();

      // Detail SSR hydration
      mockLeadFindUnique.mockResolvedValueOnce({
        ...NEW_CONTACT_LEAD,
        createdAt,
        updatedAt: notifiedAt,
        notifiedAt,
      });

      render(
        await AdminLeadDetailPage({ params: Promise.resolve({ id: "lead-1" }) })
      );
      expect(
        screen.getByRole("heading", { name: "Maya Lin" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /maya@northstar\.io/i })
      ).toHaveAttribute("href", "mailto:maya@northstar.io");
      expect(
        screen.getByRole("link", { name: /\+1-555-0199/i })
      ).toHaveAttribute("href", "tel:+1-555-0199");
      expect(screen.getByText("Northstar Labs")).toBeInTheDocument();
    });
  });

  describe("LeadsInboxClient", () => {
    it("filters by status tabs, source dropdown, debounced search, updates status inline, clears filters, and deletes", async () => {
      const user = userEvent.setup();

      const fetchMock = vi
        .fn()
        // 1. Quick status update Maya Lin -> CONTACTED
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: { ...NEW_CONTACT_LEAD, status: "CONTACTED" },
            }),
            { status: 200 }
          )
        )
        // 2. Click Qualified summary tab -> GET status=QUALIFIED
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [],
              total: 0,
              totalPages: 0,
            }),
            { status: 200 }
          )
        )
        // 3. Filter source=CONSULTATION_MODAL -> GET status=QUALIFIED&source=CONSULTATION_MODAL
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [],
              total: 0,
              totalPages: 0,
            }),
            { status: 200 }
          )
        )
        // 4. Debounced search "brooks"
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              ...SAMPLE_LIST_DATA,
              items: [CONTACTED_MODAL_LEAD],
              total: 1,
              totalPages: 1,
            }),
            { status: 200 }
          )
        )
        // 5. Clear filters -> GET page=1&pageSize=20
        .mockResolvedValueOnce(
          new Response(JSON.stringify(SAMPLE_LIST_DATA), { status: 200 })
        )
        // 6. Delete lead-2 -> DELETE
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "lead-2" }), {
            status: 200,
          })
        )
        // 7. Refetch after delete -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              items: [NEW_CONTACT_LEAD],
              total: 1,
              page: 1,
              pageSize: 20,
              totalPages: 1,
              counts: {
                all: 1,
                NEW: 1,
                CONTACTED: 0,
                QUALIFIED: 0,
                ARCHIVED: 0,
              },
            }),
            { status: 200 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      render(<LeadsInboxClient initialData={SAMPLE_LIST_DATA} />);

      // Verify summary tabs & NEW unread badge
      const tablist = screen.getByRole("tablist", {
        name: /filter leads by status summary/i,
      });
      expect(
        within(tablist).getByRole("tab", { name: /new/i })
      ).toHaveTextContent("1");

      // Quick status update for Maya Lin: NEW -> CONTACTED
      await user.selectOptions(
        screen.getByLabelText(/change status for maya lin/i),
        "CONTACTED"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/leads/lead-1",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ status: "CONTACTED" }),
          })
        );
      });

      // Summary tab counts reflect the status change (NEW: 0, CONTACTED: 2)
      expect(
        within(tablist).getByRole("tab", { name: /new/i })
      ).toHaveTextContent("0");
      expect(
        within(tablist).getByRole("tab", { name: /contacted/i })
      ).toHaveTextContent("2");

      // Click Qualified status tab
      await user.click(
        within(tablist).getByRole("tab", { name: /qualified/i })
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/leads?page=1&pageSize=20&status=QUALIFIED",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Filter by source
      await user.selectOptions(
        screen.getByLabelText(/filter by source/i),
        "CONSULTATION_MODAL"
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/leads?page=1&pageSize=20&status=QUALIFIED&source=CONSULTATION_MODAL",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Debounced search
      await user.type(screen.getByLabelText(/search leads/i), "brooks");
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/leads?page=1&pageSize=20&q=brooks&status=QUALIFIED&source=CONSULTATION_MODAL",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });
      expect(await screen.findByText("Liam Brooks")).toBeInTheDocument();

      // Clear filters
      await user.click(screen.getByRole("button", { name: /clear filters/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/leads?page=1&pageSize=20",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Delete confirmation
      await user.click(
        screen.getByRole("button", { name: /delete liam brooks/i })
      );
      await user.click(screen.getByRole("button", { name: /^confirm$/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith("/api/admin/leads/lead-2", {
          method: "DELETE",
        });
      });
      expect(screen.queryByText("Liam Brooks")).not.toBeInTheDocument();
    }, 15_000);

    it("steps back to page 1 on delete of sole page-2 item and clamps stale empty page 2+", async () => {
      const user = userEvent.setup();

      const leadPage1: LeadDto = {
        ...NEW_CONTACT_LEAD,
        id: "lead-p1",
        name: "Page One Lead",
      };
      const leadPage2: LeadDto = {
        ...CONTACTED_MODAL_LEAD,
        id: "lead-p2",
        name: "Page Two Lead",
      };

      const fetchMock = vi
        .fn()
        // 1. Go to page 2 -> returns sole item on page 2
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              items: [leadPage2],
              total: 2,
              page: 2,
              pageSize: 1,
              totalPages: 2,
              counts: {
                all: 2,
                NEW: 1,
                CONTACTED: 1,
                QUALIFIED: 0,
                ARCHIVED: 0,
              },
            }),
            { status: 200 }
          )
        )
        // 2. Delete lead-p2 -> DELETE
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "lead-p2" }), {
            status: 200,
          })
        )
        // 3. Stepped back to page 1 -> GET page=1
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              items: [leadPage1],
              total: 1,
              page: 1,
              pageSize: 1,
              totalPages: 1,
              counts: {
                all: 1,
                NEW: 1,
                CONTACTED: 0,
                QUALIFIED: 0,
                ARCHIVED: 0,
              },
            }),
            { status: 200 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      const { unmount } = render(
        <LeadsInboxClient
          initialData={{
            items: [leadPage1],
            total: 2,
            page: 1,
            pageSize: 1,
            totalPages: 2,
            counts: {
              all: 2,
              NEW: 1,
              CONTACTED: 1,
              QUALIFIED: 0,
              ARCHIVED: 0,
            },
          }}
        />
      );

      await user.click(screen.getByRole("button", { name: /^next$/i }));
      expect(await screen.findByText("Page Two Lead")).toBeInTheDocument();
      expect(screen.getByText(/page 2 of 2/i)).toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: /delete page two lead/i })
      );
      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith("/api/admin/leads/lead-p2", {
          method: "DELETE",
        });
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/leads?page=1&pageSize=1",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      expect(await screen.findByText("Page One Lead")).toBeInTheDocument();
      unmount();

      // Now test clamping when navigating to a stale page 2 returns items: [] & totalPages: 1
      const staleFetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              items: [],
              total: 1,
              page: 2,
              pageSize: 1,
              totalPages: 1,
              counts: {
                all: 1,
                NEW: 1,
                CONTACTED: 0,
                QUALIFIED: 0,
                ARCHIVED: 0,
              },
            }),
            { status: 200 }
          )
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              items: [leadPage1],
              total: 1,
              page: 1,
              pageSize: 1,
              totalPages: 1,
              counts: {
                all: 1,
                NEW: 1,
                CONTACTED: 0,
                QUALIFIED: 0,
                ARCHIVED: 0,
              },
            }),
            { status: 200 }
          )
        );
      vi.stubGlobal("fetch", staleFetchMock);

      render(
        <LeadsInboxClient
          initialData={{
            items: [leadPage1],
            total: 2,
            page: 1,
            pageSize: 1,
            totalPages: 2,
            counts: {
              all: 2,
              NEW: 1,
              CONTACTED: 1,
              QUALIFIED: 0,
              ARCHIVED: 0,
            },
          }}
        />
      );

      await user.click(screen.getByRole("button", { name: /^next$/i }));

      await waitFor(() => {
        expect(staleFetchMock).toHaveBeenCalledWith(
          "/api/admin/leads?page=2&pageSize=1",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
        expect(staleFetchMock).toHaveBeenCalledWith(
          "/api/admin/leads?page=1&pageSize=1",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      expect(await screen.findByText("Page One Lead")).toBeInTheDocument();
    });

    it("keeps pagination aligned with rendered data.page and preserves error alert when changing pages fails (500)", async () => {
      const user = userEvent.setup();

      const leadPage1: LeadDto = {
        ...NEW_CONTACT_LEAD,
        id: "lead-err-p1",
        name: "Page One Lead",
      };
      const leadPage2: LeadDto = {
        ...CONTACTED_MODAL_LEAD,
        id: "lead-err-p2",
        name: "Page Two Lead",
      };

      const fetchMock = vi
        .fn()
        // 1. Navigating to page 2 fails with 500
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({ error: "Server error loading page 2" }),
            { status: 500 }
          )
        )
        // 2. Retrying Next succeeds on page 2
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              items: [leadPage2],
              total: 2,
              page: 2,
              pageSize: 1,
              totalPages: 2,
              counts: {
                all: 2,
                NEW: 1,
                CONTACTED: 1,
                QUALIFIED: 0,
                ARCHIVED: 0,
              },
            }),
            { status: 200 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      render(
        <LeadsInboxClient
          initialData={{
            items: [leadPage1],
            total: 2,
            page: 1,
            pageSize: 1,
            totalPages: 2,
            counts: {
              all: 2,
              NEW: 1,
              CONTACTED: 1,
              QUALIFIED: 0,
              ARCHIVED: 0,
            },
          }}
        />
      );

      await user.click(screen.getByRole("button", { name: /^next$/i }));

      expect(await screen.findByRole("alert")).toHaveTextContent(
        /server error loading page 2/i
      );
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/leads?page=2&pageSize=1",
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      );

      // Pagination controls stay synced with rendered page 1
      expect(screen.getByText("Page One Lead")).toBeInTheDocument();
      expect(screen.getByText(/page 1 of 2/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /^previous$/i })).toBeDisabled();
      expect(screen.getByRole("button", { name: /^next$/i })).toBeEnabled();

      // Clicking Next again retries page 2 cleanly
      await user.click(screen.getByRole("button", { name: /^next$/i }));
      expect(await screen.findByText("Page Two Lead")).toBeInTheDocument();
      expect(screen.getByText(/page 2 of 2/i)).toBeInTheDocument();
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
  });

  describe("LeadDetailClient", () => {
    it("displays mailto:/tel:/notifiedAt metadata, saves status and notes via PATCH, handles errors, and deletes with redirect", async () => {
      const user = userEvent.setup();

      const fetchMock = vi
        .fn()
        // 1. Save Changes -> PATCH
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: {
                ...NEW_CONTACT_LEAD,
                status: "QUALIFIED",
                notes: "High priority SaaS redesign.",
              },
            }),
            { status: 200 }
          )
        )
        // 2. Delete Lead -> DELETE
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "lead-1" }), {
            status: 200,
          })
        );
      vi.stubGlobal("fetch", fetchMock);

      render(<LeadDetailClient initialLead={NEW_CONTACT_LEAD} />);

      // Verify full contact links and details
      expect(
        screen.getByRole("link", { name: /maya@northstar\.io/i })
      ).toHaveAttribute("href", "mailto:maya@northstar.io");
      expect(
        screen.getByRole("link", { name: /\+1-555-0199/i })
      ).toHaveAttribute("href", "tel:+1-555-0199");
      expect(screen.getByText("Notified")).toBeInTheDocument();
      expect(screen.getByText(/website design/i)).toBeInTheDocument();
      expect(screen.getByText(/\$5k - \$10k/i)).toBeInTheDocument();
      expect(
        screen.getByText(/looking for a full website redesign/i)
      ).toBeInTheDocument();

      // Update status & notes -> dirty indicator appears
      await user.selectOptions(
        screen.getByLabelText(/lead status/i),
        "QUALIFIED"
      );
      await user.type(
        screen.getByLabelText(/internal notes/i),
        "High priority SaaS redesign."
      );
      expect(screen.getByText(/unsaved changes/i)).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /save changes/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/leads/lead-1",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({
              status: "QUALIFIED",
              notes: "High priority SaaS redesign.",
            }),
          })
        );
      });

      expect(await screen.findByRole("status")).toHaveTextContent(
        /lead changes saved/i
      );
      expect(mockRefresh).toHaveBeenCalled();

      // Delete confirmation & redirect
      await user.click(screen.getByRole("button", { name: /delete lead/i }));
      await user.click(screen.getByRole("button", { name: /confirm delete/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith("/api/admin/leads/lead-1", {
          method: "DELETE",
        });
        expect(mockPush).toHaveBeenCalledWith("/admin/leads");
      });
    });

    it("renders an error alert when saving fails and normalizes blank notes to null", async () => {
      const user = userEvent.setup();

      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ error: "Database unavailable" }), {
            status: 500,
          })
        );
      vi.stubGlobal("fetch", fetchMock);

      render(<LeadDetailClient initialLead={CONTACTED_MODAL_LEAD} />);

      expect(screen.getByText("Not sent")).toBeInTheDocument();

      const notesField = screen.getByLabelText(/internal notes/i);
      await user.clear(notesField);
      await user.type(notesField, "   ");
      await user.click(screen.getByRole("button", { name: /save changes/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/leads/lead-2",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({
              status: "CONTACTED",
              notes: null,
            }),
          })
        );
      });

      expect(await screen.findByRole("alert")).toHaveTextContent(
        /database unavailable/i
      );
    });
  });
});
