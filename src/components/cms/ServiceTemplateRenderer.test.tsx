import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PublicServiceResult } from "@/lib/cms/public-readers";
import { SERVICE_TEMPLATE_KEYS } from "@/lib/validation/templates";

const { mockNotFound } = vi.hoisted(() => ({
  mockNotFound: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: mockNotFound,
}));

vi.mock(
  "@/app/[locale]/(frontend)/services/web-design/PageContent",
  () => ({
    PageContent: ({
      sections,
      heroImageUrl,
    }: {
      sections?: Record<string, unknown>;
      heroImageUrl?: string | null;
    }) => (
      <div
        data-testid="service-template-web-design"
        data-has-sections={Boolean(sections)}
        data-hero-image-url={heroImageUrl ?? ""}
      />
    ),
  })
);

vi.mock(
  "@/app/[locale]/(frontend)/services/web-development/PageContent",
  () => ({
    PageContent: ({
      sections,
      heroImageUrl,
    }: {
      sections?: Record<string, unknown>;
      heroImageUrl?: string | null;
    }) => (
      <div
        data-testid="service-template-web-development"
        data-has-sections={Boolean(sections)}
        data-hero-image-url={heroImageUrl ?? ""}
      />
    ),
  })
);

vi.mock(
  "@/app/[locale]/(frontend)/services/digital-marketing/PageContent",
  () => ({
    PageContent: ({
      sections,
      heroImageUrl,
    }: {
      sections?: Record<string, unknown>;
      heroImageUrl?: string | null;
    }) => (
      <div
        data-testid="service-template-digital-marketing"
        data-has-sections={Boolean(sections)}
        data-hero-image-url={heroImageUrl ?? ""}
      />
    ),
  })
);

import { ServiceTemplateRenderer } from "./ServiceTemplateRenderer";

function makeService(
  templateKey: string,
  heroImageUrl: string | null = "https://res.cloudinary.com/demo/hero.png"
): PublicServiceResult {
  return {
    slug: `custom-${templateKey}`,
    title: `Custom ${templateKey}`,
    shortDescription: "Short summary",
    templateKey,
    seoTitle: null,
    seoDescription: null,
    heroImageUrl,
    sections: { hero: { title: "Service Hero" } },
  };
}

describe("ServiceTemplateRenderer (Spec 0006 AC-6, AC-7)", () => {
  beforeEach(() => {
    mockNotFound.mockReset();
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
  });

  it.each(SERVICE_TEMPLATE_KEYS)(
    "renders the matching service PageContent with sections and heroImageUrl for '%s'",
    (templateKey) => {
      render(
        <ServiceTemplateRenderer
          service={makeService(
            templateKey,
            "https://res.cloudinary.com/demo/custom-hero.png"
          )}
        />
      );

      const el = screen.getByTestId(`service-template-${templateKey}`);
      expect(el).toBeInTheDocument();
      expect(el).toHaveAttribute("data-has-sections", "true");
      expect(el).toHaveAttribute(
        "data-hero-image-url",
        "https://res.cloudinary.com/demo/custom-hero.png"
      );
      expect(mockNotFound).not.toHaveBeenCalled();
    }
  );

  it("passes null heroImageUrl cleanly when cleared", () => {
    render(
      <ServiceTemplateRenderer service={makeService("web-design", null)} />
    );
    expect(screen.getByTestId("service-template-web-design")).toHaveAttribute(
      "data-hero-image-url",
      ""
    );
  });

  it("calls notFound() when templateKey is unknown", () => {
    expect(() =>
      render(
        <ServiceTemplateRenderer service={makeService("unknown-service-tpl")} />
      )
    ).toThrow("NEXT_NOT_FOUND");
    expect(mockNotFound).toHaveBeenCalled();
  });
});
