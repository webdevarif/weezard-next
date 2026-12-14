import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import CoreServices from "./index";

beforeAll(() => {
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

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    className,
  }: {
    src: string | { src: string };
    alt: string;
    className?: string;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={typeof src === "string" ? src : src.src}
      alt={alt}
      className={className}
    />
  ),
}));

vi.mock("framer-motion", () => ({
  motion: {
    section: ({
      children,
      className,
    }: {
      children: ReactNode;
      className?: string;
    }) => <section className={className}>{children}</section>,
  },
}));

vi.mock("@/lib/animations/gsap", () => ({
  gsap: {
    context: (fn: () => void) => {
      fn();
      return { revert: () => {} };
    },
    from: () => {},
  },
  animateCardTilt: () => () => {},
  animateTextReveal: () => {},
}));

vi.mock("@/lib/i18n/routing", () => ({
  Link: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

describe("CoreServices (Spec 0013 AC-3)", () => {
  it("renders trimmed custom features when present and falls back when features is omitted, empty, or blank", () => {
    render(
      <CoreServices
        items={[
          {
            slug: "web-design",
            title: "Web Design Custom",
            description: "Custom description",
            href: "/services/web-design",
            features: ["  Bespoke Design System  ", "   ", "Fast Prototype"],
          },
          {
            slug: "web-development",
            title: "Web Dev Fallback",
            description: "Dev description",
            href: "/services/web-development",
            features: [],
          },
          {
            slug: "digital-marketing",
            title: "Marketing Blank Fallback",
            description: "Marketing description",
            href: "/services/digital-marketing",
            features: ["   "],
          },
          {
            slug: "seo-consulting",
            title: "Custom Service Card",
            description: "Custom service description",
            href: "/services/seo-consulting",
          },
        ]}
      />
    );

    // Card 1: uses custom trimmed features
    expect(screen.getByText("Bespoke Design System")).toBeInTheDocument();
    expect(screen.getByText("Fast Prototype")).toBeInTheDocument();
    expect(
      screen.queryByText("Figma to live prototype support.")
    ).not.toBeInTheDocument();

    // Card 2: empty features array falls back to canonical web-development bullets
    expect(
      screen.getByText("Built for speed, scalability, and security")
    ).toBeInTheDocument();

    // Card 3: all-blank features array falls back to canonical digital-marketing bullets
    expect(
      screen.getByText(
        "Targeted SEO to rank higher and reach the right audience"
      )
    ).toBeInTheDocument();

    // Card 4: omitted features on non-canonical slug falls back to customServiceFallbackBullets
    expect(
      screen.getByText("Tailored strategy aligned with your business goals")
    ).toBeInTheDocument();
  });
});
