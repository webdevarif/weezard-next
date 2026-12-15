import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next-cloudinary", () => ({
  CldImage: (props: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      data-testid="cld-image"
      data-format={String(props.format)}
      data-quality={String(props.quality)}
      data-width={String(props.width ?? "")}
      data-height={String(props.height ?? "")}
      src={String(props.src)}
      alt={String(props.alt ?? "")}
    />
  ),
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      data-testid="next-image"
      src={String(props.src)}
      alt={String(props.alt ?? "")}
    />
  ),
}));

import SafeMediaImage from "./SafeMediaImage";

describe("SafeMediaImage", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = "weezard-cloud";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("uses CldImage with format=auto and quality=auto for res.cloudinary.com raster URLs (AC-8)", () => {
    render(
      <SafeMediaImage
        asset={{
          publicId: "weezard/blog/hero-1234",
          secureUrl: "https://res.cloudinary.com/weezard-cloud/image/upload/hero.webp",
          mimeType: "image/webp",
          width: null,
          height: null,
          altText: "Hero banner",
        }}
      />
    );

    const img = screen.getByTestId("cld-image");
    expect(img).toHaveAttribute("alt", "Hero banner");
    expect(img).toHaveAttribute("data-format", "auto");
    expect(img).toHaveAttribute("data-quality", "auto");
    expect(img).toHaveAttribute("data-width", "1200");
    expect(img).toHaveAttribute("data-height", "800");
  });

  it("falls back to next/image for /seed-assets/ paths and when NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is unset (AC-8)", () => {
    const { rerender } = render(
      <SafeMediaImage
        asset={{
          secureUrl: "/seed-assets/home/hero-banner/man-with-laptop.png",
          mimeType: "image/png",
          altText: "Seeded hero",
        }}
      />
    );

    expect(screen.getByTestId("next-image")).toHaveAttribute(
      "src",
      "/seed-assets/home/hero-banner/man-with-laptop.png"
    );

    delete process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    rerender(
      <SafeMediaImage
        asset={{
          publicId: "weezard/blog/hero-1234",
          secureUrl: "https://res.cloudinary.com/weezard-cloud/image/upload/hero.webp",
          mimeType: "image/webp",
          altText: "Fallback cloudinary",
        }}
      />
    );

    expect(screen.getByTestId("next-image")).toHaveAttribute(
      "alt",
      "Fallback cloudinary"
    );
  });

  it("renders SVG assets directly with an <img> fallback instead of CldImage (AC-8)", () => {
    render(
      <SafeMediaImage
        asset={{
          publicId: "weezard/general/logo-1234",
          secureUrl: "https://res.cloudinary.com/weezard-cloud/image/upload/logo.svg",
          mimeType: "image/svg+xml",
          altText: "Company logo",
        }}
      />
    );

    const img = screen.getByRole("img", { name: "Company logo" });
    expect(screen.queryByTestId("cld-image")).not.toBeInTheDocument();
    expect(img).toHaveAttribute(
      "src",
      "https://res.cloudinary.com/weezard-cloud/image/upload/logo.svg"
    );
  });

  it("returns null safely for #anchor, javascript:, vbscript:, data:, and protocol-relative // URLs", () => {
    const unsafeUrls = [
      "#hero-section",
      "javascript:alert(1)",
      "vbscript:msgbox(1)",
      "data:image/svg+xml,<svg/>",
      "//evil.example.com/banner.png",
      "/\\evil.example.com/banner.png",
      "",
    ];

    for (const unsafeUrl of unsafeUrls) {
      const { container, unmount } = render(
        <SafeMediaImage
          asset={{
            secureUrl: unsafeUrl,
            altText: "Unsafe asset",
          }}
        />
      );
      expect(container).toBeEmptyDOMElement();
      unmount();
    }
  });
});
