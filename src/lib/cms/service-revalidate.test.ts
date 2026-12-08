import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockRevalidatePath } = vi.hoisted(() => ({
  mockRevalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

import {
  getPublicServiceRevalidationPaths,
  revalidatePublicServicePaths,
} from "./service-revalidate";

describe("service-revalidate (Spec 0006 AC-3)", () => {
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    mockRevalidatePath.mockReset();
    consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleWarnSpy.mockRestore();
  });

  it("returns localized service detail, services index, and /admin/services paths", () => {
    expect(getPublicServiceRevalidationPaths("technical-seo")).toEqual([
      "/en/services/technical-seo",
      "/en/services",
      "/pt/services/technical-seo",
      "/pt/services",
      "/admin/services",
    ]);

    expect(getPublicServiceRevalidationPaths("  Web-Design  ")).toEqual([
      "/en/services/web-design",
      "/en/services",
      "/pt/services/web-design",
      "/pt/services",
      "/admin/services",
    ]);
  });

  it("calls revalidatePath for every locale service path and /admin/services", () => {
    revalidatePublicServicePaths("technical-seo");

    expect(mockRevalidatePath).toHaveBeenCalledTimes(5);
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(
      1,
      "/en/services/technical-seo"
    );
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(2, "/en/services");
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(
      3,
      "/pt/services/technical-seo"
    );
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(4, "/pt/services");
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(5, "/admin/services");
  });

  it("ignores missing static generation store errors and warns on unexpected errors", () => {
    mockRevalidatePath.mockImplementationOnce(() => {
      throw new Error("static generation store missing");
    });
    expect(() => revalidatePublicServicePaths("technical-seo")).not.toThrow();
    expect(consoleWarnSpy).not.toHaveBeenCalled();

    mockRevalidatePath.mockImplementationOnce(() => {
      throw new Error("unexpected cache error");
    });
    expect(() => revalidatePublicServicePaths("technical-seo")).not.toThrow();
    expect(consoleWarnSpy).toHaveBeenCalledWith(
      expect.stringContaining(
        'Failed to revalidate path "/en/services/technical-seo"'
      ),
      expect.any(Error)
    );
  });
});
