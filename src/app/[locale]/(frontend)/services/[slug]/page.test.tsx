import React from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_SERVICES } from "@/lib/seed-data/services";

const { mockNotFound, mockGetValidatedServiceBySlug } = vi.hoisted(() => ({
  mockNotFound: vi.fn(),
  mockGetValidatedServiceBySlug: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: mockNotFound,
}));

vi.mock("@/lib/cms/public-readers", () => ({
  getValidatedServiceBySlug: mockGetValidatedServiceBySlug,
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

vi.mock("@/components/cms/ServiceTemplateRenderer", () => ({
  ServiceTemplateRenderer: ({
    service,
    locale,
  }: {
    service: { slug: string; templateKey: string; heroImageUrl: string | null };
    locale?: string;
  }) => (
    <div
      data-testid="service-template-renderer"
      data-slug={service.slug}
      data-template-key={service.templateKey}
      data-hero-image-url={service.heroImageUrl ?? ""}
      data-locale={locale}
    />
  ),
}));

import DynamicServicePage, { dynamic, generateMetadata } from "./page";

describe("DynamicServicePage /[locale]/services/[slug] (Spec 0006 AC-6, AC-7)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
  });

  it("exports dynamic = force-dynamic", () => {
    expect(dynamic).toBe("force-dynamic");
  });

  it("returns NOT_FOUND_METADATA and calls notFound() on non-system reserved slugs without querying DB", async () => {
    for (const slug of ["website-development", "new", "edit", "admin", "api"]) {
      const metadata = await generateMetadata({
        params: Promise.resolve({ locale: "en", slug }),
      });
      expect(metadata).toEqual({
        title: "Not Found",
        robots: { index: false, follow: false },
      });

      await expect(
        DynamicServicePage({
          params: Promise.resolve({ locale: "en", slug }),
        })
      ).rejects.toThrow("NEXT_NOT_FOUND");
    }

    expect(mockGetValidatedServiceBySlug).not.toHaveBeenCalled();
  });

  it("returns NOT_FOUND_METADATA and calls notFound() when service is DRAFT, ARCHIVED, or missing (null)", async () => {
    mockGetValidatedServiceBySlug.mockResolvedValue(null);

    const metadata = await generateMetadata({
      params: Promise.resolve({ locale: "en", slug: "unpublished-service" }),
    });
    expect(metadata).toEqual({
      title: "Not Found",
      robots: { index: false, follow: false },
    });

    await expect(
      DynamicServicePage({
        params: Promise.resolve({ locale: "en", slug: "unpublished-service" }),
      })
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(mockGetValidatedServiceBySlug).toHaveBeenCalledWith(
      "unpublished-service"
    );
  });

  it("emits SEO metadata and renders BaseLayout(footerVariant='secondary') + ServiceTemplateRenderer when PUBLISHED", async () => {
    const publishedService = {
      slug: "technical-seo-audit",
      title: "Technical SEO Audit",
      shortDescription: "Speed and crawlability",
      templateKey: "digital-marketing",
      seoTitle: "Technical SEO Audit | Weezard",
      seoDescription: "Comprehensive SEO audit service.",
      heroImageUrl: "https://res.cloudinary.com/demo/seo-hero.png",
      sections: SEED_SERVICES.find((s) => s.slug === "digital-marketing")!
        .sections,
    };
    mockGetValidatedServiceBySlug.mockResolvedValue(publishedService);

    const metadata = await generateMetadata({
      params: Promise.resolve({ locale: "pt", slug: "technical-seo-audit" }),
    });
    expect(metadata.title).toBe("Technical SEO Audit | Weezard");
    expect(metadata.description).toBe("Comprehensive SEO audit service.");
    expect(metadata.openGraph?.images).toEqual([
      expect.objectContaining({
        url: "https://res.cloudinary.com/demo/seo-hero.png",
      }),
    ]);

    const element = await DynamicServicePage({
      params: Promise.resolve({ locale: "pt", slug: "technical-seo-audit" }),
    });
    render(element);

    const layout = screen.getByTestId("base-layout");
    expect(layout).toHaveAttribute("data-footer-variant", "secondary");

    const renderer = screen.getByTestId("service-template-renderer");
    expect(renderer).toHaveAttribute("data-slug", "technical-seo-audit");
    expect(renderer).toHaveAttribute(
      "data-template-key",
      "digital-marketing"
    );
    expect(renderer).toHaveAttribute(
      "data-hero-image-url",
      "https://res.cloudinary.com/demo/seo-hero.png"
    );
    expect(renderer).toHaveAttribute("data-locale", "pt");
  });
});
