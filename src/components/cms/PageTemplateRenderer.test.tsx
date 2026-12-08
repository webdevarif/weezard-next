import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PAGE_TEMPLATE_KEYS } from "@/lib/validation/templates";
import type { PublicPageResult } from "@/lib/cms/public-readers";

const { mockNotFound } = vi.hoisted(() => ({
  mockNotFound: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: mockNotFound,
}));

vi.mock("@/app/[locale]/(frontend)/(home)/PageContent", () => ({
  PageContent: ({
    sections,
    pricingPlans,
    portfolioItems,
    testimonials,
  }: {
    sections?: Record<string, unknown>;
    pricingPlans?: unknown[];
    portfolioItems?: unknown[];
    testimonials?: unknown[];
  }) => (
    <div
      data-testid="template-home"
      data-has-sections={Boolean(sections)}
      data-pricing-count={pricingPlans ? String(pricingPlans.length) : ""}
      data-portfolio-count={portfolioItems ? String(portfolioItems.length) : ""}
      data-testimonials-count={testimonials ? String(testimonials.length) : ""}
    />
  ),
}));

vi.mock("@/app/[locale]/(frontend)/about-us/PageContent", () => ({
  PageContent: ({ sections }: { sections?: Record<string, unknown> }) => (
    <div data-testid="template-about-us" data-has-sections={Boolean(sections)} />
  ),
}));

vi.mock("@/app/[locale]/(frontend)/contact-us/PageContent", () => ({
  PageContent: ({ sections }: { sections?: Record<string, unknown> }) => (
    <div data-testid="template-contact-us" data-has-sections={Boolean(sections)} />
  ),
}));

vi.mock("@/app/[locale]/(frontend)/pricing/PageContent", () => ({
  PageContent: ({
    sections,
    pricingPlans,
  }: {
    sections?: Record<string, unknown>;
    pricingPlans?: unknown[];
  }) => (
    <div
      data-testid="template-pricing"
      data-has-sections={Boolean(sections)}
      data-pricing-count={pricingPlans ? String(pricingPlans.length) : ""}
    />
  ),
}));

vi.mock("@/app/[locale]/(frontend)/blog/PageContent", () => ({
  BlogPageContent: ({ sections }: { sections?: Record<string, unknown> }) => (
    <div data-testid="template-blog" data-has-sections={Boolean(sections)} />
  ),
}));

vi.mock("@/app/[locale]/(frontend)/portfolio/PageContent", () => ({
  PageContent: ({
    sections,
    portfolioItems,
  }: {
    sections?: Record<string, unknown>;
    portfolioItems?: unknown[];
  }) => (
    <div
      data-testid="template-portfolio"
      data-has-sections={Boolean(sections)}
      data-portfolio-count={portfolioItems ? String(portfolioItems.length) : ""}
    />
  ),
}));

vi.mock("@/app/[locale]/(frontend)/reviews/PageContent", () => ({
  PageContent: ({
    sections,
    testimonials,
  }: {
    sections?: Record<string, unknown>;
    testimonials?: unknown[];
  }) => (
    <div
      data-testid="template-reviews"
      data-has-sections={Boolean(sections)}
      data-testimonials-count={testimonials ? String(testimonials.length) : ""}
    />
  ),
}));

vi.mock("@/app/[locale]/(frontend)/services/PageContent", () => ({
  PageContent: ({
    sections,
    pricingPlans,
  }: {
    sections?: Record<string, unknown>;
    pricingPlans?: unknown[];
  }) => (
    <div
      data-testid="template-services"
      data-has-sections={Boolean(sections)}
      data-pricing-count={pricingPlans ? String(pricingPlans.length) : ""}
    />
  ),
}));

import { PageTemplateRenderer } from "./PageTemplateRenderer";

function makePage(templateKey: string): PublicPageResult {
  return {
    slug: `custom-${templateKey}`,
    title: `Custom ${templateKey}`,
    templateKey,
    seoTitle: null,
    seoDescription: null,
    ogImageUrl: null,
    sections: { hero: { title: "Hello" } },
  };
}

describe("PageTemplateRenderer (Spec 0005 AC-6)", () => {
  beforeEach(() => {
    mockNotFound.mockReset();
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
  });

  it.each(PAGE_TEMPLATE_KEYS)(
    "renders the matching PageContent for templateKey '%s'",
    (templateKey) => {
      render(<PageTemplateRenderer page={makePage(templateKey)} />);
      const el = screen.getByTestId(`template-${templateKey}`);
      expect(el).toBeInTheDocument();
      expect(el).toHaveAttribute("data-has-sections", "true");
      expect(mockNotFound).not.toHaveBeenCalled();
    }
  );

  it("calls notFound() when templateKey is unknown", () => {
    expect(() =>
      render(<PageTemplateRenderer page={makePage("non-existent-template")} />)
    ).toThrow("NEXT_NOT_FOUND");
    expect(mockNotFound).toHaveBeenCalled();
  });

  it.each(["home", "pricing", "services"] as const)(
    "forwards pricingPlans to '%s' PageContent",
    (templateKey) => {
      render(
        <PageTemplateRenderer
          page={makePage(templateKey)}
          pricingPlans={[
            {
              slug: "starter",
              name: "Starter",
              badge: null,
              description: "Desc",
              monthlyCents: 9900,
              yearlyCents: null,
              isStartingPrice: false,
              priceDisplay: "$99",
              currency: "USD",
              billingLabel: "/month",
              features: ["One"],
              ctaLabel: "Go",
              ctaHref: "/contact-us",
              isHighlighted: false,
              sortOrder: 0,
              status: "PUBLISHED",
            },
          ]}
        />
      );
      expect(screen.getByTestId(`template-${templateKey}`)).toHaveAttribute(
        "data-pricing-count",
        "1"
      );
    }
  );

  it.each(["home", "portfolio"] as const)(
    "forwards portfolioItems to '%s' PageContent",
    (templateKey) => {
      render(
        <PageTemplateRenderer
          page={makePage(templateKey)}
          portfolioItems={[
            {
              slug: "fintech-app",
              title: "Fintech App",
              clientName: "BigBank",
              category: "Web Development",
              summary: "Summary",
              challenge: "Challenge",
              solution: "Solution",
              projectUrl: "https://example.com",
              caseStudy: null,
              tags: ["Fintech"],
              isFeatured: true,
              sortOrder: 0,
              status: "PUBLISHED",
              thumbnailUrl: "https://res.cloudinary.com/demo/thumb.png",
              media: [],
            },
          ]}
        />
      );
      expect(screen.getByTestId(`template-${templateKey}`)).toHaveAttribute(
        "data-portfolio-count",
        "1"
      );
    }
  );

  it.each(["home", "reviews"] as const)(
    "forwards testimonials to '%s' PageContent",
    (templateKey) => {
      render(
        <PageTemplateRenderer
          page={makePage(templateKey)}
          testimonials={[
            {
              externalId: "test-1",
              source: "MANUAL",
              category: "Website Design",
              authorName: "Alice Johnson",
              authorRole: "Founder",
              companyName: "Acme Co",
              authorAvatarUrl: "https://res.cloudinary.com/demo/alice.png",
              rating: 5,
              quote: "Outstanding design and delivery.",
              status: "APPROVED",
              isFeatured: true,
              sortOrder: 0,
            },
          ]}
        />
      );
      expect(screen.getByTestId(`template-${templateKey}`)).toHaveAttribute(
        "data-testimonials-count",
        "1"
      );
    }
  );
});
