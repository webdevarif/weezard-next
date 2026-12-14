import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockFindUnique } = vi.hoisted(() => ({
  mockFindUnique: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    siteChromeConfig: {
      findUnique: mockFindUnique,
    },
  },
}));

import {
  buildNavTree,
  DEFAULT_SITE_CHROME,
  formatCopyrightText,
  getValidatedSiteChrome,
} from "./site-chrome";

describe("getValidatedSiteChrome", () => {
  beforeEach(() => {
    mockFindUnique.mockReset();
  });

  it("returns static fallback when SiteChromeConfig row is missing (AC-7)", async () => {
    mockFindUnique.mockResolvedValueOnce(null);
    const result = await getValidatedSiteChrome();
    expect(result).toEqual(DEFAULT_SITE_CHROME);
  });

  it("returns static fallback without throwing when DB query fails (AC-7)", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockFindUnique.mockRejectedValueOnce(new Error("DB connection failed"));
    const result = await getValidatedSiteChrome();
    expect(result).toEqual(DEFAULT_SITE_CHROME);
    spy.mockRestore();
  });

  it("builds 2-level nav trees and strips unpublished or unsafe items", () => {
    const tree = buildNavTree([
      {
        id: "1",
        parentId: null,
        label: "Services",
        actionType: "LINK",
        href: "/services",
        openInNewTab: false,
        sortOrder: 0,
        isPublished: true,
      },
      {
        id: "2",
        parentId: "1",
        label: "Web Design",
        actionType: "LINK",
        href: "/services/web-design",
        openInNewTab: false,
        sortOrder: 0,
        isPublished: true,
      },
      {
        id: "3",
        parentId: "1",
        label: "Unsafe",
        actionType: "LINK",
        href: "javascript:alert(1)",
        openInNewTab: false,
        sortOrder: 1,
        isPublished: true,
      },
      {
        id: "4",
        parentId: null,
        label: "Hidden",
        actionType: "LINK",
        href: "/hidden",
        openInNewTab: false,
        sortOrder: 1,
        isPublished: false,
      },
    ]);

    expect(tree).toHaveLength(1);
    expect(tree[0]?.label).toBe("Services");
    expect(tree[0]?.items).toHaveLength(1);
    expect(tree[0]?.items?.[0]?.label).toBe("Web Design");
  });

  it("replaces {year} in copyright templates", () => {
    const year = String(new Date().getFullYear());
    expect(formatCopyrightText("© {year} Weezard.")).toBe(`© ${year} Weezard.`);
  });
});
