import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_PAGES } from "@/lib/seed-data/pages";
import { SEED_SERVICES } from "@/lib/seed-data/services";

const {
  mockNotFound,
  mockGetValidatedPageBySlug,
  mockGetValidatedServices,
  mockGetValidatedPricingPlans,
  mockGetTranslations,
} = vi.hoisted(() => ({
  mockNotFound: vi.fn(),
  mockGetValidatedPageBySlug: vi.fn(),
  mockGetValidatedServices: vi.fn(),
  mockGetValidatedPricingPlans: vi.fn(),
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
  getValidatedServices: mockGetValidatedServices,
  getValidatedPricingPlans: mockGetValidatedPricingPlans,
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
  CarouselDots: () => <div />,
  CarouselPrevious: () => <button type="button">Prev</button>,
  CarouselNext: () => <button type="button">Next</button>,
}));

import ServicesPage from "./page";
import { PageContent as WebDesignPageContent } from "./web-design/PageContent";
import { PageContent as WebDevelopmentPageContent } from "./web-development/PageContent";
import { PageContent as DigitalMarketingPageContent } from "./digital-marketing/PageContent";
import { DigitalMarketingHero } from "./digital-marketing/sections/hero";

describe("Service pages & template components (Spec 0006 AC-6, AC-7)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
    mockGetValidatedServices.mockResolvedValue([]);
    mockGetValidatedPricingPlans.mockResolvedValue([]);
    mockGetTranslations.mockResolvedValue((key: string) =>
      key === "title" ? "Services Title" : "Services Desc"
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

  describe("ServicesPage (/services/page.tsx) & CoreServices", () => {
    const servicesPageSeed = SEED_PAGES.find((p) => p.slug === "services")!;

    it("renders published canonical and custom services via CoreServices", async () => {
      mockGetValidatedPageBySlug.mockResolvedValueOnce({
        slug: "services",
        title: "Services",
        templateKey: "services",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        sections: servicesPageSeed.sections,
      });
      mockGetValidatedServices.mockResolvedValueOnce([
        {
          slug: "web-design",
          title: "Web Design",
          shortDescription: "Bespoke UI/UX",
          templateKey: "web-design",
          sortOrder: 0,
          heroImageUrl: "https://res.cloudinary.com/demo/wd.png",
        },
        {
          slug: "technical-seo",
          title: "Technical SEO Audit",
          shortDescription: "Crawlability & speed fixes",
          templateKey: "digital-marketing",
          sortOrder: 1,
          heroImageUrl: null,
        },
      ]);

      render(await ServicesPage());

      expect(screen.getByText("Web Design")).toBeInTheDocument();
      expect(screen.getByText("Technical SEO Audit")).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /explore service/i })
      ).toHaveAttribute("href", "/services/technical-seo");
    });

    it("renders zero service cards when getValidatedServices() returns [] and calls notFound() if services page is null", async () => {
      mockGetValidatedPageBySlug.mockResolvedValueOnce({
        slug: "services",
        title: "Services",
        templateKey: "services",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        sections: servicesPageSeed.sections,
      });
      mockGetValidatedServices.mockResolvedValueOnce([]);

      const { unmount } = render(await ServicesPage());
      expect(screen.queryByText("Web Design")).not.toBeInTheDocument();
      expect(screen.queryByText("Explore Service")).not.toBeInTheDocument();
      unmount();

      mockGetValidatedPageBySlug.mockResolvedValueOnce(null);
      mockGetValidatedServices.mockResolvedValueOnce([]);
      await expect(ServicesPage()).rejects.toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();
    });

    it("passes live getValidatedPricingPlans() to Services PageContent and renders 0 pricing cards when [] (Spec 0008 AC-7)", async () => {
      mockGetValidatedPageBySlug.mockResolvedValueOnce({
        slug: "services",
        title: "Services",
        templateKey: "services",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        sections: servicesPageSeed.sections,
      });
      mockGetValidatedServices.mockResolvedValueOnce([]);
      mockGetValidatedPricingPlans.mockResolvedValueOnce([
        {
          slug: "starter",
          name: "Services Live Starter",
          badge: "Launch Offer",
          description: "Live DB plan on /services",
          monthlyCents: 12900,
          yearlyCents: null,
          isStartingPrice: true,
          priceDisplay: "$129+",
          currency: "USD",
          billingLabel: "/month",
          features: ["Live DB feature"],
          ctaLabel: "Select Live Starter",
          ctaHref: "/contact-us",
          isHighlighted: false,
          sortOrder: 0,
          status: "PUBLISHED",
        },
      ]);

      const { unmount } = render(await ServicesPage());
      expect(mockGetValidatedPricingPlans).toHaveBeenCalledTimes(1);
      expect(screen.getByText("Services Live Starter")).toBeInTheDocument();
      expect(screen.getByText("Launch Offer")).toBeInTheDocument();
      expect(screen.getByText("$129+")).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /select live starter/i })
      ).toHaveAttribute("href", "/contact-us");
      unmount();

      // Empty array [] from DB renders 0 cards without falling back to hardcoded tiers
      mockGetValidatedPageBySlug.mockResolvedValueOnce({
        slug: "services",
        title: "Services",
        templateKey: "services",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        sections: servicesPageSeed.sections,
      });
      mockGetValidatedServices.mockResolvedValueOnce([]);
      mockGetValidatedPricingPlans.mockResolvedValueOnce([]);

      render(await ServicesPage());
      expect(
        screen.queryByRole("link", { name: /get growth package/i })
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText("Services Live Starter")
      ).not.toBeInTheDocument();
    });
  });

  describe("WebDesignPageContent", () => {
    it("renders PackageBreakdownSection, custom whyChooseUs.items[].icon, and recentProjects.projects[].href + category", () => {
      const seedWebDesign = SEED_SERVICES.find(
        (s) => s.slug === "web-design"
      )!.sections;

      render(
        <WebDesignPageContent
          sections={{
            ...seedWebDesign,
            whyChooseUs: {
              title: "Why Custom Web Design",
              items: [
                {
                  title: "Bespoke Systems",
                  description: "Tailored design tokens.",
                  icon: "https://res.cloudinary.com/demo/custom-icon.png",
                },
              ],
            },
            recentProjects: {
              title: "Featured Builds",
              projects: [
                {
                  title: "Fintech Checkout Portal",
                  category: "FinTech SaaS",
                  href: "/portfolio/fintech-checkout",
                  image: {
                    src: "https://res.cloudinary.com/demo/proj-1.webp",
                    alt: "Fintech",
                  },
                },
              ],
            },
            packageBreakdown: {
              title: "Everything Bundled In One Sprint",
              items: [
                {
                  title: "Design Tokens & Figma Kit",
                  description: "Reusable UI kit included.",
                },
              ],
            },
          }}
          heroImageUrl="https://res.cloudinary.com/demo/wd-override.png"
        />
      );

      expect(
        screen.getByText("Everything Bundled In One Sprint")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Design Tokens & Figma Kit")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Reusable UI kit included.")
      ).toBeInTheDocument();

      const customIconImg = screen.getByAltText("Bespoke Systems");
      expect(customIconImg).toHaveAttribute(
        "src",
        "https://res.cloudinary.com/demo/custom-icon.png"
      );

      expect(screen.getAllByText("FinTech SaaS").length).toBeGreaterThan(0);
      const projectLinks = screen
        .getAllByRole("link")
        .filter((a) => a.getAttribute("href") === "/portfolio/fintech-checkout");
      expect(projectLinks.length).toBeGreaterThan(0);
    });
  });

  describe("WebDevelopmentPageContent", () => {
    it("renders SEED_SERVICES payload and custom CMS overrides cleanly", () => {
      const seedWebDev = SEED_SERVICES.find(
        (s) => s.slug === "web-development"
      )!.sections;

      const { unmount } = render(
        <WebDevelopmentPageContent sections={seedWebDev} heroImageUrl={null} />
      );
      expect(
        screen.getByText(
          (seedWebDev.features as { title: string }).title
        )
      ).toBeInTheDocument();
      unmount();

      render(
        <WebDevelopmentPageContent
          sections={{
            ...seedWebDev,
            hero: {
              ...(seedWebDev.hero as Record<string, unknown>),
              title: "Ship Resilient Next.js Platforms",
              subtitle: "Custom full-stack web engineering.",
            },
            features: {
              title: "Core Engineering Pillars",
              items: [
                {
                  title: "Edge Caching",
                  description: "Sub-50ms TTFB globally.",
                },
              ],
            },
            conclusion: {
              title: "Ready to Architect?",
              description: "Book a technical scoping session.",
              cta: { label: "Schedule Scoping", href: "/contact-us" },
            },
          }}
          heroImageUrl="https://res.cloudinary.com/demo/dev-override.png"
        />
      );

      expect(
        screen.getByText("Custom full-stack web engineering.")
      ).toBeInTheDocument();
      expect(screen.getByText("Core Engineering Pillars")).toBeInTheDocument();
      expect(screen.getAllByText("Edge Caching").length).toBeGreaterThan(0);
      expect(screen.getByText("Ready to Architect?")).toBeInTheDocument();
    });
  });

  describe("DigitalMarketingPageContent & DigitalMarketingHero", () => {
    it("renders blogs, ctaBanner, ctaForm, and interactive caseStudies.tabs title/summary/metrics", async () => {
      const user = userEvent.setup({ delay: null });
      const seedDm = SEED_SERVICES.find(
        (s) => s.slug === "digital-marketing"
      )!.sections;

      render(
        <DigitalMarketingPageContent
          sections={{
            ...seedDm,
            caseStudies: {
              title: "Verified Campaign Results",
              tabs: [
                {
                  tab: "SEO Growth",
                  items: [
                    {
                      title: "3x Organic Signups",
                      summary: "Technical schema + content clusters.",
                      metrics: ["+210% Organic", "4.2% CVR"],
                      image: {
                        src: "https://res.cloudinary.com/demo/seo-cs.webp",
                        alt: "SEO Growth",
                      },
                    },
                  ],
                },
                {
                  tab: "Paid Ads",
                  items: [
                    {
                      title: "4.5x Blended ROAS",
                      summary: "Full-funnel Meta & Google search.",
                      metrics: ["-38% CPA", "4.5x ROAS"],
                      image: {
                        src: "https://res.cloudinary.com/demo/ppc-cs.webp",
                        alt: "Paid Ads",
                      },
                    },
                  ],
                },
              ],
            },
            blogs: {
              title: "Growth Playbooks",
              items: [
                {
                  slug: "technical-seo-checklist",
                  title: "Technical SEO Checklist 2026",
                  excerpt: "Audit crawl budget and structured data.",
                  image: {
                    src: "https://res.cloudinary.com/demo/dm-blog.webp",
                    alt: "Checklist",
                  },
                },
              ],
            },
            ctaBanner: {
              title: "Accelerate Pipeline Now",
              description: "Full-funnel demand generation.",
              cta: { label: "Start Growth Sprint", href: "/contact-us" },
            },
            ctaForm: {
              title: "Claim Your Free Channel Audit",
              subtitle: "Receive a prioritized 30-day roadmap.",
            },
          }}
          heroImageUrl="https://res.cloudinary.com/demo/dm-custom-hero.png"
        />
      );

      // Active tab 1 details
      expect(screen.getByText("3x Organic Signups")).toBeInTheDocument();
      expect(
        screen.getByText("Technical schema + content clusters.")
      ).toBeInTheDocument();
      expect(screen.getByText("+210% Organic")).toBeInTheDocument();

      // Switch to tab 2
      await user.click(screen.getByRole("button", { name: /paid ads/i }));
      expect(screen.getByText("4.5x Blended ROAS")).toBeInTheDocument();
      expect(
        screen.getByText("Full-funnel Meta & Google search.")
      ).toBeInTheDocument();
      expect(screen.getByText("-38% CPA")).toBeInTheDocument();

      // Blogs, ctaBanner, ctaForm
      expect(screen.getByText("Growth Playbooks")).toBeInTheDocument();
      expect(
        screen.getByText("Technical SEO Checklist 2026")
      ).toBeInTheDocument();
      expect(screen.getByText("Accelerate Pipeline Now")).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /start growth sprint/i })
      ).toHaveAttribute("href", "/contact-us");
      expect(
        screen.getByText("Claim Your Free Channel Audit")
      ).toBeInTheDocument();
    }, 15_000);

    it("renders DigitalMarketingHero illustration cleanly for /seed-assets/... and legacy /services/digital-marketing/hero/hero-banner.png, and renders custom hero image", () => {
      const baseHero = {
        title: { prefix: "Data-Driven", accent: "Digital", suffix: "Marketing" },
        description: "Scale qualified pipeline.",
        cta: { label: "Get Started", href: "/contact-us" },
      };

      const { rerender } = render(
        <DigitalMarketingHero
          data={{
            ...baseHero,
            heroImage: {
              src: "/seed-assets/services/digital-marketing/hero/hero_banner.svg",
              alt: "Seed Banner",
            },
          }}
        />
      );
      expect(screen.queryByAltText("Seed Banner")).not.toBeInTheDocument();

      rerender(
        <DigitalMarketingHero
          data={{
            ...baseHero,
            heroImage: {
              src: "/services/digital-marketing/hero/hero-banner.png",
              alt: "Legacy Banner",
            },
          }}
        />
      );
      expect(screen.queryByAltText("Legacy Banner")).not.toBeInTheDocument();

      rerender(
        <DigitalMarketingHero
          data={{
            ...baseHero,
            heroImage: {
              src: "https://res.cloudinary.com/demo/custom-dm-hero.png",
              alt: "Custom DM Hero",
            },
          }}
        />
      );
      expect(screen.getByAltText("Custom DM Hero")).toHaveAttribute(
        "src",
        "https://res.cloudinary.com/demo/custom-dm-hero.png"
      );
    });
  });
});
