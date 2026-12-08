import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ApproachStep } from "../types";
import { ApproachStepCard } from "./ApproachStepCard";

vi.mock("@/lib/animations/gsap", () => ({
  gsap: {
    context: (cb: () => void) => {
      cb();
      return { revert: vi.fn() };
    },
  },
  animateCardTilt: vi.fn(() => vi.fn()),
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
      <img
        data-testid="next-image"
        src={resolvedSrc}
        alt={String(props.alt ?? "")}
      />
    );
  },
}));

vi.mock("next-cloudinary", () => ({
  CldImage: (props: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      data-testid="cld-image"
      src={String(props.src ?? "")}
      alt={String(props.alt ?? "")}
    />
  ),
}));

describe("ApproachStepCard (Spec 0005 AC-7)", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = "weezard-cloud";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("renders safely when step.icon is a StaticImageData-like object", () => {
    const staticIcon = {
      src: "/img.svg",
      height: 24,
      width: 24,
    } as unknown as ApproachStep["icon"];

    render(
      <ApproachStepCard
        step={{
          stepLabel: "step 1",
          title: "Discovery & Planning",
          icon: staticIcon,
          titlePosition: "top",
          connector: "/connector-up.svg",
        }}
      />
    );

    expect(
      screen.getByRole("heading", { name: "Discovery & Planning" })
    ).toBeInTheDocument();
    expect(screen.getByText("step 1")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Discovery & Planning" })
    ).toHaveAttribute("src", "/img.svg");
  });

  it("renders string /seed-assets/ URLs via SafeMediaImage", () => {
    render(
      <ApproachStepCard
        step={{
          stepLabel: "step 2",
          title: "Design & Feedback",
          icon: "/seed-assets/about-us/step-2.svg",
          titlePosition: "bottom",
          connector: "/connector-down.svg",
        }}
      />
    );

    expect(
      screen.getByRole("heading", { name: "Design & Feedback" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Design & Feedback" })
    ).toHaveAttribute("src", "/seed-assets/about-us/step-2.svg");
  });

  it("renders string https:// URLs via SafeMediaImage", () => {
    render(
      <ApproachStepCard
        step={{
          stepLabel: "step 3",
          title: "Development & Review",
          icon: "https://res.cloudinary.com/weezard-cloud/image/upload/step-3.png",
          titlePosition: "top",
          connector: "/connector-up.svg",
        }}
      />
    );

    expect(
      screen.getByRole("heading", { name: "Development & Review" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Development & Review" })
    ).toHaveAttribute(
      "src",
      "https://res.cloudinary.com/weezard-cloud/image/upload/step-3.png"
    );
  });
});
