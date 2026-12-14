import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SeedTestimonial } from "@/lib/seed-data";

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
    fromTo: vi.fn(),
  },
  animateTextReveal: vi.fn(),
  animateCardTilt: vi.fn(() => vi.fn()),
}));

import ReviewsTestimonialsSection from "./sections/testimonials";
import { TestimonialCard } from "./sections/testimonials/components/TestimonialCard";
import { StarRating } from "./sections/testimonials/components/StarRating";
import { CategoryTabs } from "./sections/testimonials/components/CategoryTabs";

function makeTestimonial(
  overrides: Partial<SeedTestimonial> = {}
): SeedTestimonial {
  return {
    externalId: "rev-live-1",
    source: "MANUAL",
    category: "Website Design",
    authorName: "Alice Johnson",
    authorRole: "Founder",
    companyName: "Acme Co",
    authorAvatarUrl: "https://res.cloudinary.com/demo/alice.png",
    rating: 5,
    quote: "Weezard transformed our website.",
    status: "APPROVED",
    isFeatured: false,
    sortOrder: 0,
    ...overrides,
  };
}

describe("ReviewsTestimonialsSection & TestimonialCard (Spec 0010 AC-8)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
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
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("renders live testimonials with SafeMediaImage for string URLs and initials fallback for null avatars", () => {
    const items: SeedTestimonial[] = [
      makeTestimonial({
        externalId: "live-1",
        authorName: "Alice Johnson",
        authorRole: "Founder",
        companyName: "Acme Co",
        authorAvatarUrl: "https://res.cloudinary.com/demo/alice.png",
        quote: "Live review one.",
      }),
      makeTestimonial({
        externalId: "live-2",
        authorName: "Bob Smith",
        authorRole: null,
        companyName: null,
        category: "Web Development",
        authorAvatarUrl: null,
        quote: "Live review two.",
      }),
    ];

    render(<ReviewsTestimonialsSection testimonials={items} />);

    // Desktop + mobile views both mount inside responsive containers in JSDOM
    expect(screen.getAllByText("Alice Johnson").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Founder, Acme Co").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Live review one.").length).toBeGreaterThan(0);
    expect(screen.getAllByAltText("Alice Johnson")[0]).toHaveAttribute(
      "src",
      "https://res.cloudinary.com/demo/alice.png"
    );

    // Null avatar falls back to initials ("BS") and category as role fallback
    expect(screen.getAllByText("Bob Smith").length).toBeGreaterThan(0);
    expect(screen.getAllByText("BS").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Web Development").length).toBeGreaterThan(0);
    expect(screen.queryByAltText("Bob Smith")).not.toBeInTheDocument();
  });

  it("renders empty state when testimonials is [] without falling back to CLIENT_REVIEWS", () => {
    render(<ReviewsTestimonialsSection testimonials={[]} />);

    expect(
      screen.getByText("No client reviews found in this category yet.")
    ).toBeInTheDocument();
    expect(screen.queryByText("Aurelia Stokes")).not.toBeInTheDocument();
  });

  it("falls back to static CLIENT_REVIEWS only when testimonials is undefined", () => {
    render(<ReviewsTestimonialsSection testimonials={undefined} />);

    expect(screen.getAllByText("Aurelia Stokes").length).toBeGreaterThan(0);
  });

  it("filters categories case-insensitively, paginates 6 items per page, and safely resets/clamps page", async () => {
    const user = userEvent.setup();
    const items: SeedTestimonial[] = Array.from({ length: 8 }, (_, idx) =>
      makeTestimonial({
        externalId: `item-${idx + 1}`,
        authorName: `Reviewer ${idx + 1}`,
        category:
          idx < 7
            ? ("website design" as SeedTestimonial["category"])
            : "Web Development",
        quote: `Quote number ${idx + 1}`,
        authorAvatarUrl: null,
        sortOrder: idx,
      })
    );

    render(<ReviewsTestimonialsSection testimonials={items} />);

    // Page 1 shows Reviewer 1..6; Reviewer 7..8 on page 2
    expect(screen.getAllByText("Reviewer 1").length).toBeGreaterThan(0);
    expect(screen.queryByText("Reviewer 7")).not.toBeInTheDocument();

    // Switch to page 2
    await user.click(screen.getByRole("button", { name: "2" }));
    expect(screen.getAllByText("Reviewer 7").length).toBeGreaterThan(0);
    expect(screen.queryByText("Reviewer 1")).not.toBeInTheDocument();

    // Filter by "Website Design" (case-insensitive match against "website design") -> resets to page 1
    await user.click(screen.getByRole("tab", { name: "Website Design" }));
    expect(screen.getAllByText("Reviewer 1").length).toBeGreaterThan(0);

    // Filter by "Digital Marketing" (0 matches) -> shows empty state
    await user.click(screen.getByRole("tab", { name: "Digital Marketing" }));
    expect(
      screen.getByText("No client reviews found in this category yet.")
    ).toBeInTheDocument();
  });

  it("TestimonialCard renders StaticImageData, string URL via SafeMediaImage, and single-word initials placeholder", () => {
    const { rerender } = render(
      <TestimonialCard
        review={{
          id: "card-static",
          category: "Website Design",
          rating: 5,
          quote: "Static quote.",
          name: "Static Client",
          role: "CEO",
          avatar: { src: "/static-avatar.png", width: 50, height: 50 },
        }}
      />
    );
    expect(screen.getByAltText("Static Client")).toHaveAttribute(
      "src",
      "/static-avatar.png"
    );

    rerender(
      <TestimonialCard
        review={{
          id: "card-string",
          category: "Website Design",
          rating: 4,
          quote: "URL quote.",
          name: "Url Client",
          role: "CTO",
          avatar: "/seed-assets/reviews/testimonials/reviewer-1.png",
        }}
      />
    );
    expect(screen.getByAltText("Url Client")).toHaveAttribute(
      "src",
      "/seed-assets/reviews/testimonials/reviewer-1.png"
    );

    rerender(
      <TestimonialCard
        review={{
          id: "card-null",
          category: "Website Design",
          rating: 5,
          quote: "Null avatar quote.",
          name: "Weezard",
          role: "Partner",
          avatar: null,
        }}
      />
    );
    expect(screen.queryByAltText("Weezard")).not.toBeInTheDocument();
    expect(screen.getByText("WE")).toBeInTheDocument();
  });

  it("StarRating renders half-star ratings (e.g., 4.5) with 4 full + 1 half star and accessible label", () => {
    const { container } = render(<StarRating rating={4.5} />);

    const ratingGroup = screen.getByLabelText("4.5 out of 5 stars");
    expect(ratingGroup).toBeInTheDocument();

    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(5);
    expect(
      container.querySelectorAll('svg[data-star-state="full"]')
    ).toHaveLength(4);
    expect(
      container.querySelectorAll('svg[data-star-state="half"]')
    ).toHaveLength(1);
    expect(
      container.querySelectorAll('svg[data-star-state="empty"]')
    ).toHaveLength(0);

    // Half star contains both unfilled (#E5E7EB) and clipped filled (#FE724C) paths
    const halfSvg = container.querySelector('svg[data-star-state="half"]')!;
    expect(halfSvg.querySelector("clipPath")).not.toBeNull();
    expect(halfSvg.querySelector('path[fill="#E5E7EB"]')).not.toBeNull();
    expect(halfSvg.querySelector('path[fill="#FE724C"]')).not.toBeNull();
  });

  it("CategoryTabs matches activeCategory case-insensitively and handles lowercase CMS categories", async () => {
    const user = userEvent.setup();
    const onSelectCategory = vi.fn();

    render(
      <CategoryTabs
        categories={["all", "website design"]}
        activeCategory="All"
        onSelectCategory={onSelectCategory}
      />
    );

    const allTab = screen.getByRole("tab", { name: "All Reviews" });
    const designTab = screen.getByRole("tab", { name: "website design" });

    expect(allTab).toHaveAttribute("aria-selected", "true");
    expect(designTab).toHaveAttribute("aria-selected", "false");

    await user.click(designTab);
    expect(onSelectCategory).toHaveBeenCalledWith("website design");

    await user.click(allTab);
    expect(onSelectCategory).toHaveBeenCalledWith("All");
  });
});
