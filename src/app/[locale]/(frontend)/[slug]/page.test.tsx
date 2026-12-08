import React from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_PAGES } from "@/lib/seed-data/pages";

const {
  mockNotFound,
  mockGetValidatedPageBySlug,
  mockGetValidatedServices,
  mockGetValidatedBlogPosts,
  mockGetValidatedPricingPlans,
  mockGetValidatedPortfolioItems,
  mockGetValidatedTestimonials,
} = vi.hoisted(() => ({
  mockNotFound: vi.fn(),
  mockGetValidatedPageBySlug: vi.fn(),
  mockGetValidatedServices: vi.fn(),
  mockGetValidatedBlogPosts: vi.fn(),
  mockGetValidatedPricingPlans: vi.fn(),
  mockGetValidatedPortfolioItems: vi.fn(),
  mockGetValidatedTestimonials: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: mockNotFound,
}));

vi.mock("@/lib/cms/public-readers", () => ({
  getValidatedPageBySlug: mockGetValidatedPageBySlug,
  getValidatedServices: mockGetValidatedServices,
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

vi.mock("@/components/cms/PageTemplateRenderer", () => ({
  PageTemplateRenderer: ({
    page,
    locale,
    services,
    pricingPlans,
    portfolioItems,
    testimonials,
  }: {
    page: { slug: string; templateKey: string };
    locale?: string;
    services?: Array<{ slug: string }>;
    pricingPlans?: Array<{ slug: string }>;
    portfolioItems?: Array<{ slug: string }>;
    testimonials?: Array<{ authorName: string }>;
  }) => (
    <div
      data-testid="page-template-renderer"
      data-slug={page.slug}
      data-template-key={page.templateKey}
      data-locale={locale}
      data-services-count={services ? String(services.length) : ""}
      data-pricing-plans-count={pricingPlans ? String(pricingPlans.length) : ""}
      data-portfolio-items-count={
        portfolioItems ? String(portfolioItems.length) : ""
      }
      data-testimonials-count={testimonials ? String(testimonials.length) : ""}
    />
  ),
}));

import CustomCmsPage, { dynamic, generateMetadata } from "./page";

describe("CustomCmsPage /[locale]/[slug] (Spec 0005 AC-6)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetValidatedBlogPosts.mockResolvedValue([]);
    mockGetValidatedPricingPlans.mockResolvedValue([]);
    mockGetValidatedPortfolioItems.mockResolvedValue([]);
    mockGetValidatedTestimonials.mockResolvedValue([]);
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
  });

  it("exports dynamic = force-dynamic", () => {
    expect(dynamic).toBe("force-dynamic");
  });

  it("blocks reserved slugs in generateMetadata and CustomCmsPage without querying DB", async () => {
    for (const slug of ["home", "pricing", "admin", "pt"]) {
      const metadata = await generateMetadata({
        params: Promise.resolve({ locale: "en", slug }),
      });
      expect(metadata).toEqual({
        title: "Not Found",
        robots: { index: false, follow: false },
      });

      await expect(
        CustomCmsPage({
          params: Promise.resolve({ locale: "en", slug }),
        })
      ).rejects.toThrow("NEXT_NOT_FOUND");
    }

    expect(mockGetValidatedPageBySlug).not.toHaveBeenCalled();
  });

  it("returns noindex metadata and calls notFound() when page is DRAFT, ARCHIVED, or unknown (null)", async () => {
    mockGetValidatedPageBySlug.mockResolvedValue(null);

    const metadata = await generateMetadata({
      params: Promise.resolve({ locale: "en", slug: "unpublished-landing" }),
    });
    expect(metadata).toEqual({
      title: "Not Found",
      robots: { index: false, follow: false },
    });

    await expect(
      CustomCmsPage({
        params: Promise.resolve({ locale: "en", slug: "unpublished-landing" }),
      })
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(mockGetValidatedPageBySlug).toHaveBeenCalledWith(
      "unpublished-landing"
    );
  });

  it("emits CMS SEO metadata and renders BaseLayout + PageTemplateRenderer with template footerVariant when PUBLISHED", async () => {
    const publishedPage = {
      slug: "summer-campaign",
      title: "Summer Campaign",
      templateKey: "reviews",
      seoTitle: "Summer SEO Title",
      seoDescription: "Summer SEO Description",
      ogImageUrl: "https://cdn.example.com/summer-og.png",
      sections: SEED_PAGES.find((p) => p.slug === "reviews")!.sections,
    };
    mockGetValidatedPageBySlug.mockResolvedValue(publishedPage);

    const metadata = await generateMetadata({
      params: Promise.resolve({ locale: "pt", slug: "summer-campaign" }),
    });
    expect(metadata.title).toBe("Summer SEO Title");
    expect(metadata.description).toBe("Summer SEO Description");
    expect(metadata.openGraph?.images).toEqual([
      expect.objectContaining({
        url: "https://cdn.example.com/summer-og.png",
      }),
    ]);

    const element = await CustomCmsPage({
      params: Promise.resolve({ locale: "pt", slug: "summer-campaign" }),
    });
    render(element);

    const layout = screen.getByTestId("base-layout");
    expect(layout).toHaveAttribute("data-footer-variant", "mobile-secondary");

    const renderer = screen.getByTestId("page-template-renderer");
    expect(renderer).toHaveAttribute("data-slug", "summer-campaign");
    expect(renderer).toHaveAttribute("data-template-key", "reviews");
    expect(renderer).toHaveAttribute("data-locale", "pt");
    expect(mockGetValidatedServices).not.toHaveBeenCalled();
  });

  it("fetches getValidatedServices() and forwards services to PageTemplateRenderer when templateKey is 'services'", async () => {
    const servicesLandingPage = {
      slug: "custom-services-hub",
      title: "Custom Services Hub",
      templateKey: "services",
      seoTitle: null,
      seoDescription: null,
      ogImageUrl: null,
      sections: SEED_PAGES.find((p) => p.slug === "services")!.sections,
    };
    const publishedServices = [
      {
        slug: "web-design",
        title: "Web Design",
        shortDescription: "UI/UX",
        templateKey: "web-design",
        sortOrder: 0,
        heroImageUrl: null,
      },
      {
        slug: "technical-seo",
        title: "Technical SEO",
        shortDescription: "Audit",
        templateKey: "digital-marketing",
        sortOrder: 1,
        heroImageUrl: "https://res.cloudinary.com/demo/seo.png",
      },
    ];
    mockGetValidatedPageBySlug.mockResolvedValueOnce(servicesLandingPage);
    mockGetValidatedServices.mockResolvedValueOnce(publishedServices);

    const element = await CustomCmsPage({
      params: Promise.resolve({ locale: "en", slug: "custom-services-hub" }),
    });
    render(element);

    expect(mockGetValidatedServices).toHaveBeenCalledTimes(1);
    expect(mockGetValidatedPricingPlans).toHaveBeenCalledTimes(1);
    const renderer = screen.getByTestId("page-template-renderer");
    expect(renderer).toHaveAttribute("data-template-key", "services");
    expect(renderer).toHaveAttribute("data-services-count", "2");
  });

  it("fetches getValidatedPricingPlans() and forwards pricingPlans for 'pricing' and 'home' template pages", async () => {
    const pricingLandingPage = {
      slug: "custom-pricing-campaign",
      title: "Custom Pricing Campaign",
      templateKey: "pricing",
      seoTitle: null,
      seoDescription: null,
      ogImageUrl: null,
      sections: SEED_PAGES.find((p) => p.slug === "pricing")!.sections,
    };
    mockGetValidatedPageBySlug.mockResolvedValueOnce(pricingLandingPage);
    mockGetValidatedPricingPlans.mockResolvedValueOnce([
      {
        slug: "starter",
        name: "Starter",
        badge: null,
        description: "Starter desc",
        monthlyCents: 9900,
        yearlyCents: null,
        isStartingPrice: false,
        priceDisplay: "$99",
        currency: "USD",
        billingLabel: "/month",
        features: ["Feature 1"],
        ctaLabel: "Start",
        ctaHref: "/contact-us",
        isHighlighted: false,
        sortOrder: 0,
        status: "PUBLISHED",
      },
    ]);

    const element = await CustomCmsPage({
      params: Promise.resolve({ locale: "en", slug: "custom-pricing-campaign" }),
    });
    render(element);

    expect(mockGetValidatedPricingPlans).toHaveBeenCalledTimes(1);
    const renderer = screen.getByTestId("page-template-renderer");
    expect(renderer).toHaveAttribute("data-template-key", "pricing");
    expect(renderer).toHaveAttribute("data-pricing-plans-count", "1");
  });

  it("fetches getValidatedPortfolioItems() and forwards portfolioItems for 'portfolio' and 'home' template pages", async () => {
    const portfolioLandingPage = {
      slug: "custom-showcase",
      title: "Custom Showcase",
      templateKey: "portfolio",
      seoTitle: null,
      seoDescription: null,
      ogImageUrl: null,
      sections: SEED_PAGES.find((p) => p.slug === "portfolio")!.sections,
    };
    mockGetValidatedPageBySlug.mockResolvedValueOnce(portfolioLandingPage);
    mockGetValidatedPortfolioItems.mockResolvedValueOnce([
      {
        slug: "sample-case-study",
        title: "Sample Case Study",
        clientName: "Acme",
        category: "Web Development",
        summary: "Summary",
        challenge: "Challenge",
        solution: "Solution",
        projectUrl: null,
        caseStudy: null,
        tags: [],
        isFeatured: true,
        sortOrder: 0,
        status: "PUBLISHED",
        thumbnailUrl: null,
        media: [],
      },
    ]);

    const element = await CustomCmsPage({
      params: Promise.resolve({ locale: "en", slug: "custom-showcase" }),
    });
    render(element);

    expect(mockGetValidatedPortfolioItems).toHaveBeenCalledTimes(1);
    const renderer = screen.getByTestId("page-template-renderer");
    expect(renderer).toHaveAttribute("data-template-key", "portfolio");
    expect(renderer).toHaveAttribute("data-portfolio-items-count", "1");
    expect(mockGetValidatedTestimonials).not.toHaveBeenCalled();
  });

  it("fetches getValidatedTestimonials() and forwards testimonials for 'reviews' and 'home' template pages", async () => {
    const reviewsLandingPage = {
      slug: "custom-reviews",
      title: "Custom Reviews",
      templateKey: "reviews",
      seoTitle: null,
      seoDescription: null,
      ogImageUrl: null,
      sections: SEED_PAGES.find((p) => p.slug === "reviews")!.sections,
    };
    mockGetValidatedPageBySlug.mockResolvedValueOnce(reviewsLandingPage);
    mockGetValidatedTestimonials.mockResolvedValueOnce([
      {
        externalId: "rev-live-1",
        source: "MANUAL",
        category: "Website Design",
        authorName: "Alice Johnson",
        authorRole: "Founder",
        companyName: "Acme Co",
        authorAvatarUrl: null,
        rating: 5,
        quote: "Great team.",
        status: "APPROVED",
        isFeatured: true,
        sortOrder: 0,
      },
    ]);

    const element = await CustomCmsPage({
      params: Promise.resolve({ locale: "en", slug: "custom-reviews" }),
    });
    render(element);

    expect(mockGetValidatedTestimonials).toHaveBeenCalledTimes(1);
    const renderer = screen.getByTestId("page-template-renderer");
    expect(renderer).toHaveAttribute("data-template-key", "reviews");
    expect(renderer).toHaveAttribute("data-testimonials-count", "1");

    const homeLandingPage = {
      slug: "custom-home-landing",
      title: "Custom Home Landing",
      templateKey: "home",
      seoTitle: null,
      seoDescription: null,
      ogImageUrl: null,
      sections: SEED_PAGES.find((p) => p.slug === "home")!.sections,
    };
    mockGetValidatedPageBySlug.mockResolvedValueOnce(homeLandingPage);
    mockGetValidatedTestimonials.mockResolvedValueOnce([
      {
        externalId: "home-live-1",
        source: "GOOGLE",
        category: "Web Development",
        authorName: "Bob Smith",
        authorRole: null,
        companyName: null,
        authorAvatarUrl: "https://res.cloudinary.com/demo/bob.png",
        rating: 4.5,
        quote: "Delivered ahead of schedule.",
        status: "APPROVED",
        isFeatured: true,
        sortOrder: 0,
      },
      {
        externalId: "home-live-2",
        source: "MANUAL",
        category: "Digital Marketing",
        authorName: "Clara Chen",
        authorRole: "CMO",
        companyName: "GrowthLab",
        authorAvatarUrl: null,
        rating: 5,
        quote: "Outstanding ROI.",
        status: "APPROVED",
        isFeatured: false,
        sortOrder: 1,
      },
    ]);

    const homeElement = await CustomCmsPage({
      params: Promise.resolve({ locale: "en", slug: "custom-home-landing" }),
    });
    render(homeElement);

    expect(mockGetValidatedTestimonials).toHaveBeenCalledTimes(2);
    const renderers = screen.getAllByTestId("page-template-renderer");
    const homeRenderer = renderers[renderers.length - 1];
    expect(homeRenderer).toHaveAttribute("data-template-key", "home");
    expect(homeRenderer).toHaveAttribute("data-testimonials-count", "2");
  });
});
