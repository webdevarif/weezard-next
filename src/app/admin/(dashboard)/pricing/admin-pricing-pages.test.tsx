import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PricingPlanDto } from "@/lib/validation/pricing";

const {
  mockRequireAdminSession,
  mockNotFound,
  mockPush,
  mockRefresh,
  mockPricingFindMany,
  mockPricingFindUnique,
  mockPricingAggregate,
} = vi.hoisted(() => ({
  mockRequireAdminSession: vi.fn(),
  mockNotFound: vi.fn(),
  mockPush: vi.fn(),
  mockRefresh: vi.fn(),
  mockPricingFindMany: vi.fn(),
  mockPricingFindUnique: vi.fn(),
  mockPricingAggregate: vi.fn(),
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

vi.mock("@/lib/i18n/routing", () => ({
  Link: ({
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

vi.mock("@/lib/animations/gsap", () => ({
  gsap: {
    context: (cb: () => void) => {
      cb();
      return { revert: vi.fn() };
    },
  },
  animateCardTilt: vi.fn(() => vi.fn()),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    pricingPlan: {
      findMany: mockPricingFindMany,
      findUnique: mockPricingFindUnique,
      aggregate: mockPricingAggregate,
    },
  },
}));

import AdminPricingPage from "./page";
import AdminNewPricingPlanPage from "./new/page";
import AdminEditPricingPlanPage from "./[id]/page";
import PricingListClient from "./components/PricingListClient";
import PricingEditorForm from "./components/PricingEditorForm";
import type { PricingListResponse } from "./components/types";

const SAMPLE_PLANS: PricingPlanDto[] = [
  {
    id: "plan-1",
    slug: "starter",
    name: "Starter",
    badge: null,
    description: "Great for emerging brands.",
    monthlyCents: 9900,
    yearlyCents: null,
    isStartingPrice: true,
    priceDisplay: null,
    currency: "USD",
    billingLabel: "/month",
    features: ["Brand strategy", "Core landing page"],
    ctaLabel: "Talk to us",
    ctaHref: "/contact-us",
    isHighlighted: false,
    sortOrder: 0,
    status: "PUBLISHED",
    createdAt: "2026-12-08T00:00:00.000Z",
    updatedAt: "2026-12-08T00:00:00.000Z",
  },
  {
    id: "plan-2",
    slug: "growth",
    name: "Growth",
    badge: "Most Popular",
    description: "Best for scaling businesses.",
    monthlyCents: 19900,
    yearlyCents: 199000,
    isStartingPrice: false,
    priceDisplay: null,
    currency: "USD",
    billingLabel: "/month",
    features: ["Full redesign", "SEO setup", "Monthly analytics"],
    ctaLabel: "Get Growth Package",
    ctaHref: "/contact-us",
    isHighlighted: true,
    sortOrder: 1,
    status: "DRAFT",
    createdAt: "2026-12-08T00:00:00.000Z",
    updatedAt: "2026-12-08T00:00:00.000Z",
  },
];

const SAMPLE_LIST_DATA: PricingListResponse = {
  items: SAMPLE_PLANS,
  total: SAMPLE_PLANS.length,
};

describe("/admin/pricing server pages & client UI (Spec 0008 AC-1..AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: true,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Server pages (/admin/pricing, /admin/pricing/new, /admin/pricing/[id])", () => {
    it("enforces requireAdminSession() on all three routes before querying Prisma", async () => {
      mockRequireAdminSession.mockRejectedValue(new Error("NEXT_REDIRECT"));

      await expect(AdminPricingPage()).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith("/admin/pricing");

      await expect(AdminNewPricingPlanPage()).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith("/admin/pricing/new");

      await expect(
        AdminEditPricingPlanPage({ params: Promise.resolve({ id: "plan-1" }) })
      ).rejects.toThrow("NEXT_REDIRECT");
      expect(mockRequireAdminSession).toHaveBeenCalledWith(
        "/admin/pricing/plan-1"
      );

      expect(mockPricingFindMany).not.toHaveBeenCalled();
      expect(mockPricingAggregate).not.toHaveBeenCalled();
      expect(mockPricingFindUnique).not.toHaveBeenCalled();
    });

    it("calls notFound() on /admin/pricing/[id] when plan is missing", async () => {
      mockRequireAdminSession.mockResolvedValueOnce({
        user: { id: "admin-1", name: "Admin" },
      });
      mockPricingFindUnique.mockResolvedValueOnce(null);

      await expect(
        AdminEditPricingPlanPage({ params: Promise.resolve({ id: "missing" }) })
      ).rejects.toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();
    });

    it("loads ordered plans on /admin/pricing, computes nextSortOrder on /new, and hydrates /[id]", async () => {
      const now = new Date("2026-12-08T00:00:00.000Z");
      mockRequireAdminSession.mockResolvedValue({
        user: { id: "admin-1", name: "Admin" },
      });

      mockPricingFindMany.mockResolvedValueOnce([
        {
          ...SAMPLE_PLANS[0],
          createdAt: now,
          updatedAt: now,
        },
      ]);

      const { unmount: unmountList } = render(await AdminPricingPage());
      expect(mockPricingFindMany).toHaveBeenCalledWith({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });
      expect(screen.getByText("Starter")).toBeInTheDocument();
      unmountList();

      mockPricingAggregate.mockResolvedValueOnce({ _max: { sortOrder: 2 } });
      const { unmount: unmountNew } = render(await AdminNewPricingPlanPage());
      expect(
        screen.getByRole("heading", { name: /create pricing plan/i })
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/sort order/i)).toHaveValue(3);
      unmountNew();

      mockPricingFindUnique.mockResolvedValueOnce({
        ...SAMPLE_PLANS[1],
        createdAt: now,
        updatedAt: now,
      });
      render(
        await AdminEditPricingPlanPage({
          params: Promise.resolve({ id: "plan-2" }),
        })
      );
      expect(
        screen.getByRole("heading", { name: "Growth", level: 1 })
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/plan slug/i)).toHaveValue("growth");
    });
  });

  describe("PricingListClient", () => {
    it("reorders unfiltered plans via PATCH /api/admin/pricing/reorder, disables reorder when filtered, and supports toggles + delete", async () => {
      const user = userEvent.setup();

      const reorderedPlans: PricingPlanDto[] = [
        { ...SAMPLE_PLANS[1], sortOrder: 0 },
        { ...SAMPLE_PLANS[0], sortOrder: 1 },
      ];

      const fetchMock = vi
        .fn()
        // Move Growth up -> reorder PATCH
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ items: reorderedPlans }), {
            status: 200,
          })
        )
        // Highlight toggle on Starter -> PATCH
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: { ...SAMPLE_PLANS[0], sortOrder: 1, isHighlighted: true },
            }),
            { status: 200 }
          )
        )
        // Status filter DRAFT -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({ items: [reorderedPlans[0]], total: 1 }),
            { status: 200 }
          )
        )
        // Clear filters -> GET
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ items: reorderedPlans, total: 2 }), {
            status: 200,
          })
        )
        // Publish toggle on Growth -> PATCH
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: { ...reorderedPlans[0], status: "PUBLISHED" },
            }),
            { status: 200 }
          )
        )
        // Delete Starter -> DELETE
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "plan-1" }), {
            status: 200,
          })
        )
        // Refetch after delete -> GET
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              items: [{ ...reorderedPlans[0], status: "PUBLISHED" }],
              total: 1,
            }),
            { status: 200 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      render(<PricingListClient initialData={SAMPLE_LIST_DATA} />);

      const table = screen.getByRole("table");
      expect(within(table).getByText("$99+")).toBeInTheDocument();
      expect(within(table).getByText("$199")).toBeInTheDocument();
      expect(within(table).getByText("Most Popular")).toBeInTheDocument();
      expect(within(table).getByText("2 features")).toBeInTheDocument();

      // Reorder unfiltered: move Growth up
      await user.click(screen.getByRole("button", { name: /move growth up/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/pricing/reorder",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ orderedIds: ["plan-2", "plan-1"] }),
          })
        );
      });

      // Toggle highlight on Starter
      await user.click(
        screen.getByRole("button", { name: /^highlight starter$/i })
      );
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/pricing/plan-1",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ isHighlighted: true }),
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
          "/api/admin/pricing?status=DRAFT",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });
      expect(
        screen.getByRole("button", { name: /move growth up/i })
      ).toBeDisabled();
      expect(
        screen.getByRole("button", { name: /move growth down/i })
      ).toBeDisabled();

      // Clear filters
      await user.click(screen.getByRole("button", { name: /clear filters/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/pricing",
          expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
      });

      // Publish Growth
      const publishButtons = screen.getAllByRole("button", {
        name: /^publish$/i,
      });
      await user.click(publishButtons[0]);
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/pricing/plan-2",
          expect.objectContaining({
            method: "PATCH",
            body: JSON.stringify({ status: "PUBLISHED" }),
          })
        );
      });

      // Delete Starter
      await user.click(
        screen.getByRole("button", { name: /delete starter/i })
      );
      await user.click(screen.getByRole("button", { name: /^confirm$/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith("/api/admin/pricing/plan-1", {
          method: "DELETE",
        });
      });
    });
  });

  describe("PricingEditorForm", () => {
    it("auto-suggests slug, updates live CardPricing preview, manages ordered features, and submits POST /api/admin/pricing", async () => {
      const user = userEvent.setup();

      const fetchMock = vi.fn().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            item: {
              ...SAMPLE_PLANS[1],
              id: "plan-created",
              slug: "enterprise-pro",
              name: "Enterprise Pro",
            },
          }),
          { status: 201 }
        )
      );
      vi.stubGlobal("fetch", fetchMock);

      render(<PricingEditorForm mode="create" nextSortOrder={2} />);

      await user.type(screen.getByLabelText(/plan name/i), "Enterprise Pro");
      expect(screen.getByLabelText(/plan slug/i)).toHaveValue("enterprise-pro");

      await user.type(
        screen.getByLabelText(/plan description/i),
        "Custom multi-brand retainers."
      );
      await user.type(screen.getByLabelText(/monthly price/i), "499.50");
      await user.type(screen.getByLabelText(/yearly price/i), "4990");

      // Live CardPricing preview reflects updates
      const preview = screen.getByLabelText(/live card preview/i);
      expect(within(preview).getByText("Enterprise Pro")).toBeInTheDocument();
      expect(within(preview).getByText("$499.50")).toBeInTheDocument();

      // Add & reorder features
      await user.type(screen.getByLabelText(/^feature 1$/i), "Dedicated PM");
      await user.click(screen.getByRole("button", { name: /add feature/i }));
      await user.type(screen.getByLabelText(/^feature 2$/i), "24/7 SLA");
      await user.click(
        screen.getByRole("button", { name: /move feature 2 up/i })
      );
      expect(screen.getByLabelText(/^feature 1$/i)).toHaveValue("24/7 SLA");
      expect(screen.getByLabelText(/^feature 2$/i)).toHaveValue("Dedicated PM");

      await user.click(screen.getByRole("button", { name: /save & publish/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/pricing",
          expect.objectContaining({
            method: "POST",
            body: JSON.stringify({
              name: "Enterprise Pro",
              slug: "enterprise-pro",
              badge: null,
              description: "Custom multi-brand retainers.",
              monthlyCents: 49950,
              yearlyCents: 499000,
              isStartingPrice: false,
              priceDisplay: null,
              currency: "USD",
              billingLabel: "/month",
              features: ["24/7 SLA", "Dedicated PM"],
              ctaLabel: "Get Started",
              ctaHref: "/contact-us",
              isHighlighted: false,
              sortOrder: 2,
              status: "PUBLISHED",
            }),
          })
        );
        expect(mockPush).toHaveBeenCalledWith("/admin/pricing/plan-created");
      });
    }, 15000);

    it("supports edit PATCH and delete confirmation in edit mode", async () => {
      const user = userEvent.setup();

      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              item: {
                ...SAMPLE_PLANS[1],
                name: "Growth Plus",
                status: "PUBLISHED",
              },
            }),
            { status: 200 }
          )
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "plan-2" }), {
            status: 200,
          })
        );
      vi.stubGlobal("fetch", fetchMock);

      render(<PricingEditorForm mode="edit" initialPlan={SAMPLE_PLANS[1]} />);

      const nameInput = screen.getByLabelText(/plan name/i);
      await user.clear(nameInput);
      await user.type(nameInput, "Growth Plus");
      await user.click(screen.getByRole("button", { name: /save & publish/i }));

      expect(await screen.findByRole("status")).toHaveTextContent(
        /pricing plan changes saved/i
      );
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/pricing/plan-2",
        expect.objectContaining({ method: "PATCH" })
      );

      await user.click(screen.getByRole("button", { name: /delete plan/i }));
      await user.click(screen.getByRole("button", { name: /confirm delete/i }));
      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith("/api/admin/pricing/plan-2", {
          method: "DELETE",
        });
        expect(mockPush).toHaveBeenCalledWith("/admin/pricing");
      });
    }, 15000);

    it("renders badge, billingLabel, isStartingPrice, and yearly toggle inside the live CardPricing preview", async () => {
      const user = userEvent.setup();

      render(<PricingEditorForm mode="create" nextSortOrder={0} />);

      const previewSurface = screen.getByTestId("pricing-card-preview-surface");

      await user.type(screen.getByLabelText(/plan name/i), "Scale");
      await user.type(screen.getByLabelText(/badge pill/i), "Best Value");
      await user.type(screen.getByLabelText(/monthly price/i), "299");
      await user.type(screen.getByLabelText(/yearly price/i), "2990");

      const billingInput = screen.getByLabelText(/billing label/i);
      await user.clear(billingInput);
      await user.type(billingInput, "per month");

      // Badge & billing label render directly inside CardPricing; "Starts at/" is omitted when isStartingPrice is false
      expect(within(previewSurface).getByText("Best Value")).toBeInTheDocument();
      expect(within(previewSurface).getByText("$299")).toBeInTheDocument();
      expect(within(previewSurface).getByText("per month")).toBeInTheDocument();
      expect(within(previewSurface).queryByText("Starts at/")).not.toBeInTheDocument();

      // Toggling isStartingPrice to true shows "Starts at/" and appends "+"
      await user.click(screen.getByLabelText(/starting price/i));
      expect(within(previewSurface).getByText("Starts at/")).toBeInTheDocument();
      expect(within(previewSurface).getByText("$299+")).toBeInTheDocument();

      // Switching preview interval to Yearly updates CardPricing via yearlyPrice & yearlyBillingLabel
      const preview = screen.getByLabelText(/live card preview/i);
      await user.click(within(preview).getByRole("button", { name: /^yearly$/i }));
      expect(within(previewSurface).getByText("$2,990+")).toBeInTheDocument();
      expect(within(previewSurface).getByText("per year")).toBeInTheDocument();

      // Switching back to Monthly restores monthly price & billingLabel
      await user.click(within(preview).getByRole("button", { name: /^monthly$/i }));
      expect(within(previewSurface).getByText("$299+")).toBeInTheDocument();
      expect(within(previewSurface).getByText("per month")).toBeInTheDocument();
    }, 15000);
  });
});
