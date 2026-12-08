import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_PAGES } from "@/lib/seed-data/pages";
import type {
  SeedPortfolioItem,
  SeedPricingPlan,
  SeedTestimonial,
} from "@/lib/seed-data";

const {
  mockNotFound,
  mockGetValidatedPageBySlug,
  mockGetValidatedBlogPosts,
  mockGetValidatedPricingPlans,
  mockGetValidatedPortfolioItems,
  mockGetValidatedTestimonials,
  mockGetTranslations,
} = vi.hoisted(() => ({
  mockNotFound: vi.fn(),
  mockGetValidatedPageBySlug: vi.fn(),
  mockGetValidatedBlogPosts: vi.fn(),
  mockGetValidatedPricingPlans: vi.fn(),
  mockGetValidatedPortfolioItems: vi.fn(),
  mockGetValidatedTestimonials: vi.fn(),
  mockGetTranslations: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: mockNotFound,
}));

vi.mock("next-intl/server", () => ({
  getTranslations: mockGetTranslations,
}));

vi.mock("@/lib/cms/public-readers", () => ({
  getValidatedPageBySlug: mockGetValidatedPageBySlug,
  getValidatedBlogPosts: mockGetValidatedBlogPosts,
  getValidatedPricingPlans: mockGetValidatedPricingPlans,
  getValidatedPortfolioItems: mockGetValidatedPortfolioItems,
  getValidatedTestimonials: mockGetValidatedTestimonials,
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
    <img src={String(props.src ?? "") || undefined} alt={String(props.alt ?? "")} />
  ),
}));

vi.mock("@/lib/animations/gsap", () => ({
  gsap: {
    context: (cb: () => void) => {
      cb();
      return { revert: vi.fn() };
    },
    to: vi.fn(),
    from: vi.fn(),
    fromTo: vi.fn(),
    set: vi.fn(),
    killTweensOf: vi.fn(),
    registerPlugin: vi.fn(),
    timeline: vi.fn(() => ({
      to: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      fromTo: vi.fn().mockReturnThis(),
      set: vi.fn().mockReturnThis(),
      kill: vi.fn(),
    })),
  },
  animateTextReveal: vi.fn(),
  animateStagger: vi.fn(() => ({
    pause: vi.fn(),
    totalDuration: () => 0.5,
  })),
  animateParallax: vi.fn(),
  animateCardTilt: vi.fn(() => vi.fn()),
  animateMagnetic: vi.fn(() => vi.fn()),
  animateScrollTimeline: vi.fn(() => ({ revert: vi.fn() })),
  animateFadeIn: vi.fn(),
  animateScaleIn: vi.fn(),
  animateCounter: vi.fn(),
  animateSlideIn: vi.fn(),
  animateReveal: vi.fn(),
  animateListReveal: vi.fn(),
  animateHeroEntrance: vi.fn(),
}));

vi.mock("framer-motion", () => ({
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
            whileInView: _w,
            whileHover: _wh,
            whileTap: _wt,
            viewport: _vp,
            transition: _tr,
            ...domProps
          } = rest;
          return React.createElement(Tag, domProps, children);
        };
      },
    }
  ),
}));

vi.mock("@/app/[locale]/components/ui/carousel", () => ({
  Carousel: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  CarouselContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  CarouselItem: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  CarouselPrevious: () => (
    <button type="button" aria-label="Previous slide" />
  ),
  CarouselNext: () => <button type="button" aria-label="Next slide" />,
  CarouselDots: () => <div />,
}));

import HomePage, {
  dynamic as homeDynamic,
  generateMetadata as generateHomeMetadata,
} from "./(home)/page";
import AboutPage, {
  dynamic as aboutDynamic,
  generateMetadata as generateAboutMetadata,
} from "./about-us/page";
import PricingPage, {
  dynamic as pricingDynamic,
  generateMetadata as generatePricingMetadata,
} from "./pricing/page";
import ReviewsPage, {
  dynamic as reviewsDynamic,
  generateMetadata as generateReviewsMetadata,
} from "./reviews/page";
import { PageContent as PricingPageContent } from "./pricing/PageContent";
import HomePortfolio from "./(home)/sections/portfolio";
import HomeBlogSection from "./(home)/sections/blogs";
import HomeTestimonialsSection from "./(home)/sections/testimonials";

describe("Core marketing routes & CMS wiring (Spec 0005 AC-7)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
    mockGetValidatedBlogPosts.mockResolvedValue([]);
    mockGetValidatedPricingPlans.mockResolvedValue([]);
    mockGetValidatedPortfolioItems.mockResolvedValue([]);
    mockGetValidatedTestimonials.mockResolvedValue([]);
    mockGetTranslations.mockResolvedValue((key: string) =>
      key === "title" ? "Fallback i18n Title" : "Fallback i18n Description"
    );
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

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("exports force-dynamic across core marketing page.tsx routes", () => {
    expect(homeDynamic).toBe("force-dynamic");
    expect(aboutDynamic).toBe("force-dynamic");
    expect(pricingDynamic).toBe("force-dynamic");
    expect(reviewsDynamic).toBe("force-dynamic");
  });

  it("calls notFound() when getValidatedPageBySlug returns null (DRAFT/ARCHIVED)", async () => {
    mockGetValidatedPageBySlug.mockResolvedValue(null);

    await expect(HomePage()).rejects.toThrow("NEXT_NOT_FOUND");
    await expect(AboutPage()).rejects.toThrow("NEXT_NOT_FOUND");
    await expect(PricingPage()).rejects.toThrow("NEXT_NOT_FOUND");
    await expect(ReviewsPage()).rejects.toThrow("NEXT_NOT_FOUND");

    expect(mockNotFound).toHaveBeenCalledTimes(4);
  });

  it("uses CMS SEO metadata when present and falls back to localized/static metadata when null", async () => {
    mockGetValidatedPageBySlug.mockResolvedValueOnce(null);
    const homeFallbackMeta = await generateHomeMetadata({
      params: Promise.resolve({ locale: "en" }),
    });
    expect(homeFallbackMeta.title).toBe("Fallback i18n Title");
    expect(homeFallbackMeta.description).toBe("Fallback i18n Description");

    mockGetValidatedPageBySlug.mockResolvedValueOnce({
      slug: "about-us",
      title: "About Us",
      templateKey: "about-us",
      seoTitle: "CMS About SEO",
      seoDescription: "CMS About Description",
      ogImageUrl: "/seed-assets/about-us/og.png",
      sections: {},
    });
    const aboutCmsMeta = await generateAboutMetadata({
      params: Promise.resolve({ locale: "pt" }),
    });
    expect(aboutCmsMeta.title).toBe("CMS About SEO");
    expect(aboutCmsMeta.description).toBe("CMS About Description");

    mockGetValidatedPageBySlug.mockResolvedValueOnce(null);
    const pricingFallbackMeta = await generatePricingMetadata({
      params: Promise.resolve({ locale: "en" }),
    });
    expect(pricingFallbackMeta.title).toBe("Pricing");

    mockGetValidatedPageBySlug.mockResolvedValueOnce({
      slug: "reviews",
      title: "Reviews",
      templateKey: "reviews",
      seoTitle: "CMS Reviews SEO",
      seoDescription: null,
      ogImageUrl: null,
      sections: {},
    });
    const reviewsCmsMeta = await generateReviewsMetadata({
      params: Promise.resolve({ locale: "en" }),
    });
    expect(reviewsCmsMeta.title).toBe("CMS Reviews SEO");
    expect(reviewsCmsMeta.description).toContain(
      "Listen directly from our past clients"
    );
  });

  it("maps pricing ComparisonMatrix growth->row.agency, growthPlus->row.weezard, and renders SolutionsSection items", () => {
    const basePricing = SEED_PAGES.find((p) => p.slug === "pricing")!.sections;
    const customSections = {
      ...basePricing,
      comparisonTable: {
        title: "Compare Plans",
        subtitle: "Side-by-side matrix",
        rows: [
          {
            feature: "Custom Integrations",
            weezard: "Included in Growth+",
            others: "Basic Starter",
            agency: "Included in Growth",
          },
        ],
      },
      solutions: {
        title: "Built to Grow With You",
        subtitle: "Modular capabilities",
        items: [
          {
            title: "Headless CMS",
            description: "Manage every landing page without deploys.",
          },
        ],
      },
    };

    render(<PricingPageContent sections={customSections} />);

    expect(screen.getByText("Custom Integrations")).toBeInTheDocument();
    expect(screen.getByText("Basic Starter")).toBeInTheDocument();
    expect(screen.getByText("Included in Growth")).toBeInTheDocument();
    expect(screen.getByText("Included in Growth+")).toBeInTheDocument();

    expect(screen.getByText("Headless CMS")).toBeInTheDocument();
    expect(
      screen.getByText("Manage every landing page without deploys.")
    ).toBeInTheDocument();
  });

  it("renders optional CMS cta links in home Portfolio and BlogSection", () => {
    const { rerender } = render(
      <HomePortfolio
        title="Selected Work"
        cta={{ label: "View All Work", href: "/portfolio" }}
      />
    );
    expect(
      screen.getByRole("link", { name: /view all work/i })
    ).toHaveAttribute("href", "/portfolio");

    rerender(<HomePortfolio title="Selected Work" />);
    expect(
      screen.queryByRole("link", { name: /view all work/i })
    ).not.toBeInTheDocument();

    const { rerender: rerenderBlogs } = render(
      <HomeBlogSection
        title="Our Resources"
        cta={{ label: "Read All Articles", href: "/blog" }}
      />
    );
    expect(
      screen.getByRole("link", { name: /read all articles/i })
    ).toHaveAttribute("href", "/blog");

    rerenderBlogs(<HomeBlogSection title="Our Resources" />);
    expect(
      screen.queryByRole("link", { name: /read all articles/i })
    ).not.toBeInTheDocument();
  });

  describe("Live PricingPlan rendering & Monthly/Yearly toggle (Spec 0008 AC-7)", () => {
    const basePricingSections = SEED_PAGES.find((p) => p.slug === "pricing")!.sections;

    const makePlan = (
      overrides: Partial<SeedPricingPlan> = {}
    ): SeedPricingPlan => ({
      slug: "starter",
      name: "Starter",
      badge: null,
      description: "Starter description",
      monthlyCents: 9900,
      yearlyCents: null,
      isStartingPrice: false,
      priceDisplay: "$99",
      currency: "USD",
      billingLabel: "/month",
      features: ["5 Pages", "Basic SEO"],
      ctaLabel: "Choose Starter",
      ctaHref: "/contact-us",
      isHighlighted: false,
      sortOrder: 0,
      status: "PUBLISHED",
      ...overrides,
    });

    it("wires getValidatedPricingPlans() on PricingPage and renders 0 cards when pricingPlans is []", async () => {
      mockGetValidatedPageBySlug.mockResolvedValueOnce({
        slug: "pricing",
        title: "Pricing",
        templateKey: "pricing",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        sections: basePricingSections,
      });
      mockGetValidatedPricingPlans.mockResolvedValueOnce([]);

      render(await PricingPage());

      expect(mockGetValidatedPricingPlans).toHaveBeenCalledTimes(1);
      // Should not fall back to Page.sections tiers or PRICING_TIERS_DATA when []
      expect(
        screen.queryByRole("link", { name: /get growth package/i })
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("group", { name: /billing period/i })
      ).not.toBeInTheDocument();
    });

    it("renders badge, billingLabel, omits Starts at/ when isStartingPrice is false, respects unhighlighted Growth, and toggles Monthly/Yearly", async () => {
      const user = userEvent.setup();
      const plans: SeedPricingPlan[] = [
        makePlan({
          slug: "starter",
          name: "Launch Plan",
          badge: "Best Value",
          isStartingPrice: false,
          priceDisplay: "$99",
          billingLabel: "/month",
          yearlyCents: 99000,
        }),
        makePlan({
          slug: "growth",
          name: "Growth",
          badge: null,
          isStartingPrice: true,
          priceDisplay: "$150+",
          billingLabel: "/month",
          yearlyCents: null, // Falls back to monthly in Yearly mode
          ctaLabel: "Choose Growth",
          isHighlighted: false, // Explicitly unhighlighted
          sortOrder: 1,
        }),
      ];

      render(
        <PricingPageContent
          sections={basePricingSections}
          pricingPlans={plans}
        />
      );

      // Badge & billing labels visible
      expect(screen.getByText("Best Value")).toBeInTheDocument();
      expect(screen.getAllByText("/month")).toHaveLength(2);
      expect(screen.getByText("$99")).toBeInTheDocument();
      expect(screen.getByText("$150+")).toBeInTheDocument();

      // Only Growth has isStartingPrice: true -> "Starts at/" appears once
      expect(screen.getAllByText("Starts at/")).toHaveLength(1);

      // Growth was explicitly unhighlighted -> its CTA link does not use featured bg-yellow
      const growthCardCta = screen.getByRole("link", {
        name: /choose growth/i,
      });
      expect(growthCardCta).not.toHaveClass("bg-yellow");

      // Toggle appears because Launch Plan has yearlyCents
      const toggleGroup = screen.getByRole("group", {
        name: /billing period/i,
      });
      expect(toggleGroup).toBeInTheDocument();

      // Switch to Yearly
      await user.click(screen.getByRole("button", { name: /^yearly$/i }));
      expect(screen.getByText("$990")).toBeInTheDocument();
      expect(screen.getByText("/year")).toBeInTheDocument();
      // Growth has yearlyCents: null -> keeps monthly $150+ and /month
      expect(screen.getByText("$150+")).toBeInTheDocument();
      expect(screen.getByText("/month")).toBeInTheDocument();
    });

    it("hides Monthly/Yearly toggle when no rendered plan has yearlyCents", () => {
      render(
        <PricingPageContent
          sections={basePricingSections}
          pricingPlans={[makePlan({ yearlyCents: null })]}
        />
      );

      expect(
        screen.queryByRole("group", { name: /billing period/i })
      ).not.toBeInTheDocument();
    });
  });

  describe("Home Portfolio Showcase live wiring (Spec 0009 AC-7)", () => {
    const makePortfolioItem = (
      overrides: Partial<SeedPortfolioItem> = {}
    ): SeedPortfolioItem => ({
      slug: "fintech-app",
      title: "Fintech App",
      clientName: "BigBank",
      category: "Web Development",
      summary: "Summary",
      challenge: "Challenge",
      solution: "Solution",
      projectUrl: null,
      caseStudy: null,
      tags: [],
      isFeatured: false,
      sortOrder: 0,
      status: "PUBLISHED",
      thumbnailUrl: "https://res.cloudinary.com/demo/thumb.png",
      media: [],
      ...overrides,
    });

    it("prioritizes isFeatured items, links cards to /portfolio/[slug], renders null thumbnail placeholder, and renders empty state when portfolioItems is []", () => {
      const items: SeedPortfolioItem[] = [
        makePortfolioItem({
          slug: "regular-first",
          title: "Regular Project",
          category: "SEO",
          isFeatured: false,
          thumbnailUrl: null,
        }),
        makePortfolioItem({
          slug: "featured-second",
          title: "Featured Project",
          category: "Design Branding",
          isFeatured: true,
          thumbnailUrl: "https://res.cloudinary.com/demo/featured.png",
        }),
      ];

      const { rerender } = render(
        <HomePortfolio title="Selected Work" portfolioItems={items} />
      );

      // Links to /portfolio/[slug]
      const featuredLinks = screen.getAllByRole("link", {
        name: "Featured Project",
      });
      expect(featuredLinks[0]).toHaveAttribute(
        "href",
        "/portfolio/featured-second"
      );

      const regularLinks = screen.getAllByRole("link", {
        name: "Regular Project",
      });
      expect(regularLinks[0]).toHaveAttribute(
        "href",
        "/portfolio/regular-first"
      );

      // Featured item appears before non-featured item in DOM
      const firstCardLink = featuredLinks[0];
      const firstRegularLink = regularLinks[0];
      expect(
        firstCardLink.compareDocumentPosition(firstRegularLink) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();

      // Null thumbnail does not render an img for Regular Project
      expect(
        screen.queryByAltText("Regular Project")
      ).not.toBeInTheDocument();
      expect(screen.getAllByAltText("Featured Project").length).toBeGreaterThan(
        0
      );

      // Empty array [] renders empty state (not static fallback)
      rerender(<HomePortfolio title="Selected Work" portfolioItems={[]} />);
      expect(
        screen.getByText("No portfolio projects yet")
      ).toBeInTheDocument();
      expect(screen.queryByText("UI/UX")).not.toBeInTheDocument();
    });
  });

  describe("Home & Reviews Testimonials live wiring (Spec 0010 AC-8)", () => {
    const baseHomeSections = SEED_PAGES.find((p) => p.slug === "home")!.sections;
    const baseReviewsSections = SEED_PAGES.find((p) => p.slug === "reviews")!.sections;

    const makeTestimonial = (
      overrides: Partial<SeedTestimonial> = {}
    ): SeedTestimonial => ({
      externalId: "t-1",
      source: "MANUAL",
      category: "Website Design",
      authorName: "Alice Johnson",
      authorRole: "Founder",
      companyName: "Acme Co",
      authorAvatarUrl: "https://res.cloudinary.com/demo/alice.png",
      rating: 5,
      quote: "Great experience working with Weezard.",
      status: "APPROVED",
      isFeatured: false,
      sortOrder: 0,
      ...overrides,
    });

    it("HomeTestimonialsSection prioritizes isFeatured items, falls back to all approved when none featured, renders SafeMediaImage and initials fallback, and renders empty state on []", () => {
      const mixedTestimonials: SeedTestimonial[] = [
        makeTestimonial({
          externalId: "non-featured",
          authorName: "Regular Reviewer",
          isFeatured: false,
          quote: "Non-featured quote.",
          sortOrder: 0,
        }),
        makeTestimonial({
          externalId: "featured-2",
          authorName: "Featured Second",
          isFeatured: true,
          authorAvatarUrl: null,
          quote: "Second featured quote.",
          sortOrder: 2,
        }),
        makeTestimonial({
          externalId: "featured-1",
          authorName: "Featured First",
          isFeatured: true,
          authorAvatarUrl: "https://res.cloudinary.com/demo/featured-1.png",
          quote: "First featured quote.",
          sortOrder: 1,
        }),
      ];

      const { rerender } = render(
        <HomeTestimonialsSection testimonials={mixedTestimonials} />
      );

      // Only featured testimonials appear when at least one is isFeatured, ordered by sortOrder
      expect(screen.getByText("Featured First")).toBeInTheDocument();
      expect(screen.getByText("Featured Second")).toBeInTheDocument();
      expect(screen.queryByText("Regular Reviewer")).not.toBeInTheDocument();

      const firstEl = screen.getByText("Featured First");
      const secondEl = screen.getByText("Featured Second");
      expect(
        firstEl.compareDocumentPosition(secondEl) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();

      // String avatar renders SafeMediaImage; null avatar renders initials without img
      expect(screen.getByAltText("Featured First")).toHaveAttribute(
        "src",
        "https://res.cloudinary.com/demo/featured-1.png"
      );
      expect(screen.queryByAltText("Featured Second")).not.toBeInTheDocument();
      expect(screen.getByText("FS")).toBeInTheDocument();

      // When none are featured, all approved testimonials appear
      rerender(
        <HomeTestimonialsSection
          testimonials={[
            makeTestimonial({
              externalId: "only-regular",
              authorName: "Only Regular",
              isFeatured: false,
              authorAvatarUrl: null,
            }),
          ]}
        />
      );
      expect(screen.getByText("Only Regular")).toBeInTheDocument();
      expect(screen.getByText("OR")).toBeInTheDocument();

      // Empty array [] renders empty state (never static fallback)
      rerender(<HomeTestimonialsSection testimonials={[]} />);
      expect(screen.getByText("No client testimonials yet.")).toBeInTheDocument();
      expect(screen.queryByText("Marley Schleifer")).not.toBeInTheDocument();

      // Undefined falls back to static list
      rerender(<HomeTestimonialsSection testimonials={undefined} />);
      expect(screen.getAllByText("Marley Schleifer").length).toBeGreaterThan(0);
    });

    it("wires getValidatedTestimonials() on HomePage and ReviewsPage and renders empty state when []", async () => {
      mockGetValidatedPageBySlug.mockResolvedValueOnce({
        slug: "home",
        title: "Home",
        templateKey: "home",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        sections: baseHomeSections,
      });
      mockGetValidatedTestimonials.mockResolvedValueOnce([
        makeTestimonial({
          externalId: "home-live",
          authorName: "Jane Doe",
          authorAvatarUrl: null,
          isFeatured: true,
          quote: "Home live quote.",
        }),
      ]);

      const { unmount } = render(await HomePage());
      expect(mockGetValidatedTestimonials).toHaveBeenCalledTimes(1);
      expect(screen.getByText("Jane Doe")).toBeInTheDocument();
      expect(screen.getByText("JD")).toBeInTheDocument();
      expect(screen.getByText("Home live quote.")).toBeInTheDocument();
      unmount();

      mockGetValidatedPageBySlug.mockResolvedValueOnce({
        slug: "reviews",
        title: "Reviews",
        templateKey: "reviews",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        sections: baseReviewsSections,
      });
      mockGetValidatedTestimonials.mockResolvedValueOnce([]);

      render(await ReviewsPage());
      expect(mockGetValidatedTestimonials).toHaveBeenCalledTimes(2);
      expect(
        screen.getByText("No client reviews found in this category yet.")
      ).toBeInTheDocument();
      expect(screen.queryByText("Aurelia Stokes")).not.toBeInTheDocument();
    });
  });
});
