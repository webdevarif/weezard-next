import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SeedPortfolioItem } from "@/lib/seed-data";
import { SEED_PAGES } from "@/lib/seed-data/pages";

const {
  mockNotFound,
  mockGetValidatedPageBySlug,
  mockGetValidatedPortfolioItems,
  mockGetValidatedPortfolioItemBySlug,
} = vi.hoisted(() => ({
  mockNotFound: vi.fn(),
  mockGetValidatedPageBySlug: vi.fn(),
  mockGetValidatedPortfolioItems: vi.fn(),
  mockGetValidatedPortfolioItemBySlug: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: mockNotFound,
}));

vi.mock("@/lib/cms/public-readers", () => ({
  getValidatedPageBySlug: mockGetValidatedPageBySlug,
  getValidatedPortfolioItems: mockGetValidatedPortfolioItems,
  getValidatedPortfolioItemBySlug: mockGetValidatedPortfolioItemBySlug,
}));

vi.mock("@/app/layouts/BaseLayout", () => ({
  BaseLayout: ({
    footerVariant,
    children,
  }: {
    footerVariant?: string;
    children: React.ReactNode;
  }) => (
    <div data-testid="base-layout" data-footer-variant={footerVariant}>
      {children}
    </div>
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

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    const rawSrc = props.src;
    const resolvedSrc =
      typeof rawSrc === "object" && rawSrc !== null && "src" in rawSrc
        ? String((rawSrc as { src: string }).src)
        : String(rawSrc ?? "");
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={resolvedSrc || undefined} alt={String(props.alt ?? "")} />
    );
  },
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

vi.mock("@/lib/animations/gsap", () => ({
  gsap: {
    context: (cb: (self: { add: (fn: () => void) => void }) => void) => {
      cb({ add: (fn) => fn() });
      return { revert: vi.fn() };
    },
    to: vi.fn(),
    from: vi.fn(),
    fromTo: vi.fn(),
    set: vi.fn(),
    killTweensOf: vi.fn(),
    registerPlugin: vi.fn(),
  },
  ScrollTrigger: {
    create: vi.fn(),
  },
  animateTextReveal: vi.fn(),
  animateStagger: vi.fn(),
  animateCardTilt: vi.fn(() => vi.fn()),
}));

vi.mock("framer-motion", () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  motion: new Proxy(
    {},
    {
      get: (_target, prop: string) => {
        const Tag = prop as keyof React.JSX.IntrinsicElements;
        return ({
          children,
          ...rest
        }: {
          children?: React.ReactNode;
          [key: string]: unknown;
        }) => {
          const {
            variants: _v,
            initial: _i,
            animate: _a,
            exit: _e,
            whileInView: _w,
            whileHover: _wh,
            whileTap: _wt,
            viewport: _vp,
            transition: _tr,
            layoutId: _lid,
            ...domProps
          } = rest;
          return React.createElement(Tag, domProps, children);
        };
      },
    }
  ),
}));

import PortfolioPage from "./page";
import { PageContent as PortfolioPageContent } from "./PageContent";
import CaseStudiesSinglePage, {
  dynamic as singlePortfolioDynamic,
  generateMetadata as generateSinglePortfolioMetadata,
} from "./[slug]/page";
import { PageContent as SinglePortfolioPageContent } from "./[slug]/PageContent";

const PORTFOLIO_PAGE_SEED = SEED_PAGES.find((p) => p.slug === "portfolio")!;

function makePortfolioItem(
  overrides: Partial<SeedPortfolioItem> = {}
): SeedPortfolioItem {
  return {
    slug: "fintech-app",
    title: "Fintech Management App",
    clientName: "BigBank",
    category: "Web Development",
    summary: "Modern fintech dashboard and mobile app.",
    challenge: "Legacy banking flows caused 40% drop-off.",
    solution: "Streamlined onboarding and real-time analytics.",
    projectUrl: "https://bigbank.example.com/",
    caseStudy: {
      role: "Product Design & Engineering",
      timeline: "August 2025",
      overview: "Detailed overview of BigBank transformation.",
      deliverables: ["Design System", "Next.js Web App"],
      metrics: [
        { label: "Client", value: "Duplicate Client Metric" },
        { label: "role", value: "Duplicate Role Metric" },
        { label: "Conversion Lift", value: "+42%" },
        { label: "Conversion Lift", value: "Duplicate Metric" },
      ],
      gallery: [],
    },
    tags: ["Fintech", "Next.js"],
    isFeatured: false,
    sortOrder: 0,
    status: "PUBLISHED",
    thumbnailUrl: "https://res.cloudinary.com/demo/thumb.png",
    media: [],
    ...overrides,
  };
}

describe("Public portfolio pages & dynamic case studies (Spec 0009 AC-7)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation(() => ({
        matches: false,
        media: "",
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  describe("PortfolioPage (/portfolio/page.tsx) & PageContent", () => {
    it("loads getValidatedPageBySlug('portfolio') + getValidatedPortfolioItems() and calls notFound() if page is null", async () => {
      mockGetValidatedPageBySlug.mockResolvedValueOnce({
        slug: "portfolio",
        title: "Portfolio",
        templateKey: "portfolio",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        sections: PORTFOLIO_PAGE_SEED.sections,
      });
      mockGetValidatedPortfolioItems.mockResolvedValueOnce([
        makePortfolioItem({
          slug: "live-case-study",
          title: "Live Portfolio Project",
          isFeatured: true,
        }),
      ]);

      const { unmount } = render(await PortfolioPage());
      expect(mockGetValidatedPageBySlug).toHaveBeenCalledWith("portfolio");
      expect(mockGetValidatedPortfolioItems).toHaveBeenCalledTimes(1);
      expect(
        screen.getAllByText("Live Portfolio Project").length
      ).toBeGreaterThan(0);
      unmount();

      mockGetValidatedPageBySlug.mockResolvedValueOnce(null);
      mockGetValidatedPortfolioItems.mockResolvedValueOnce([]);
      await expect(PortfolioPage()).rejects.toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();
    });

    it("hides featured carousel when 0 featured items exist, merges categories case-insensitively, filters case-insensitively, and handles null thumbnails & empty []", async () => {
      const user = userEvent.setup();

      const items: SeedPortfolioItem[] = [
        makePortfolioItem({
          slug: "custom-fintech",
          title: "Custom Fintech Platform",
          category: "FinTech Ops",
          isFeatured: false,
          thumbnailUrl: null,
        }),
        makePortfolioItem({
          slug: "web-dev-case",
          title: "Web Dev Case",
          category: "web development", // lowercase duplicate of core "Web Development"
          isFeatured: false,
          thumbnailUrl: "https://res.cloudinary.com/demo/webdev.png",
        }),
      ];

      const { rerender } = render(
        <PortfolioPageContent
          sections={PORTFOLIO_PAGE_SEED.sections}
          portfolioItems={items}
        />
      );

      // 0 featured items -> hero heading remains, carousel arrows omitted
      expect(
        screen.queryByRole("button", { name: /next featured project/i })
      ).not.toBeInTheDocument();

      // Categories merged case-insensitively ("Web Development" once, "FinTech Ops" added)
      expect(
        screen.getAllByRole("tab", { name: /^web development$/i })
      ).toHaveLength(1);
      expect(
        screen.getByRole("tab", { name: /^fintech ops$/i })
      ).toBeInTheDocument();

      // Null thumbnail omits <img> for Custom Fintech Platform
      expect(
        screen.queryByAltText("Custom Fintech Platform")
      ).not.toBeInTheDocument();
      expect(screen.getByAltText("Web Dev Case")).toHaveAttribute(
        "src",
        "https://res.cloudinary.com/demo/webdev.png"
      );

      // Case-insensitive filtering
      await user.click(screen.getByRole("tab", { name: /^web development$/i }));
      expect(screen.getByText("Web Dev Case")).toBeInTheDocument();
      expect(
        screen.queryByText("Custom Fintech Platform")
      ).not.toBeInTheDocument();

      // Empty [] renders clean empty grid state
      rerender(
        <PortfolioPageContent
          sections={PORTFOLIO_PAGE_SEED.sections}
          portfolioItems={[]}
        />
      );
      expect(screen.getByText("No projects found")).toBeInTheDocument();
    });
  });

  describe("CaseStudiesSinglePage (/portfolio/[slug]/page.tsx) & PageContent", () => {
    it("exports dynamic = 'force-dynamic' and guards reserved slugs before querying DB", async () => {
      expect(singlePortfolioDynamic).toBe("force-dynamic");

      for (const reserved of ["new", "edit", "admin", "api"]) {
        const meta = await generateSinglePortfolioMetadata({
          params: Promise.resolve({ locale: "en", slug: reserved }),
        });
        expect(meta).toEqual({
          title: "Not Found",
          robots: { index: false, follow: false },
        });

        await expect(
          CaseStudiesSinglePage({
            params: Promise.resolve({ locale: "en", slug: reserved }),
          })
        ).rejects.toThrow("NEXT_NOT_FOUND");
      }

      expect(mockGetValidatedPortfolioItemBySlug).not.toHaveBeenCalled();
    });

    it("returns NOT_FOUND_METADATA and calls notFound() when item is null (DRAFT/ARCHIVED/missing)", async () => {
      mockGetValidatedPortfolioItemBySlug.mockResolvedValue(null);

      const meta = await generateSinglePortfolioMetadata({
        params: Promise.resolve({ locale: "en", slug: "draft-case" }),
      });
      expect(meta).toEqual({
        title: "Not Found",
        robots: { index: false, follow: false },
      });

      await expect(
        CaseStudiesSinglePage({
          params: Promise.resolve({ locale: "en", slug: "draft-case" }),
        })
      ).rejects.toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();
    });

    it("emits dynamic metadata, deduplicates reserved/duplicate metrics, maps media slots, and omits missing image slots cleanly", async () => {
      const liveItem = makePortfolioItem({
        slug: "bigbank-v2",
        title: "BigBank V2",
        thumbnailUrl: "https://res.cloudinary.com/demo/thumb-fallback.png",
        media: [
          {
            url: "https://res.cloudinary.com/demo/hero.png",
            altText: "Hero Banner",
            caption: null,
            sortOrder: 0,
          },
          {
            url: "https://res.cloudinary.com/demo/features.png",
            altText: "Features Matrix",
            caption: null,
            sortOrder: 1,
          },
          {
            url: "https://res.cloudinary.com/demo/gallery-1.png",
            altText: "Gallery One",
            caption: null,
            sortOrder: 2,
          },
        ],
      });

      mockGetValidatedPortfolioItemBySlug.mockResolvedValueOnce(liveItem);
      const meta = await generateSinglePortfolioMetadata({
        params: Promise.resolve({ locale: "en", slug: "bigbank-v2" }),
      });
      expect(meta.title).toBe("BigBank V2 — Case Study");
      expect(meta.description).toBe(liveItem.summary);
      expect(meta.openGraph?.images).toEqual([
        expect.objectContaining({
          url: "https://res.cloudinary.com/demo/thumb-fallback.png",
        }),
      ]);

      mockGetValidatedPortfolioItemBySlug.mockResolvedValueOnce(liveItem);
      mockGetValidatedPageBySlug.mockResolvedValueOnce({
        slug: "portfolio",
        title: "Portfolio",
        templateKey: "portfolio",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        sections: PORTFOLIO_PAGE_SEED.sections,
      });

      const { unmount } = render(
        await CaseStudiesSinglePage({
          params: Promise.resolve({ locale: "en", slug: "bigbank-v2" }),
        })
      );

      expect(screen.getByTestId("base-layout")).toHaveAttribute(
        "data-footer-variant",
        "mobile-secondary"
      );

      // Deduplicated metadata: reserved/duplicate metrics filtered out, valid extra metric kept
      expect(
        screen.queryByText("Duplicate Client Metric")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText("Duplicate Role Metric")
      ).not.toBeInTheDocument();
      expect(screen.queryByText("Duplicate Metric")).not.toBeInTheDocument();
      expect(screen.getAllByText("Conversion Lift").length).toBe(2); // HeroMetadataBar + ProjectMetadataTable
      expect(screen.getAllByText("+42%").length).toBe(2);

      // Deliverables + challenge + solution
      expect(screen.getByText("Design System")).toBeInTheDocument();
      expect(screen.getByText("Next.js Web App")).toBeInTheDocument();
      expect(
        screen.getByText("Legacy banking flows caused 40% drop-off.")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Streamlined onboarding and real-time analytics.")
      ).toBeInTheDocument();

      // Media slots: media[0] hero, media[1] features, media[2] opportunity gallery
      expect(screen.getByAltText("BigBank V2")).toHaveAttribute(
        "src",
        "https://res.cloudinary.com/demo/hero.png"
      );
      expect(screen.getByAltText("Features Matrix")).toHaveAttribute(
        "src",
        "https://res.cloudinary.com/demo/features.png"
      );
      expect(screen.getByAltText("Gallery One")).toHaveAttribute(
        "src",
        "https://res.cloudinary.com/demo/gallery-1.png"
      );

      unmount();

      // When media is empty and thumbnailUrl is null, omits hero bg, features banner, and opportunity gallery cleanly
      render(
        <SinglePortfolioPageContent
          item={makePortfolioItem({
            title: "Minimal Case",
            thumbnailUrl: null,
            media: [],
            caseStudy: {
              deliverables: [],
              metrics: [],
              gallery: [],
            },
          })}
        />
      );
      expect(screen.getByRole("heading", { name: "Minimal Case" })).toBeInTheDocument();
      expect(screen.queryByAltText("Minimal Case")).not.toBeInTheDocument();
      expect(
        screen.queryByAltText("Minimal Case feature showcase")
      ).not.toBeInTheDocument();
    });
  });
});
