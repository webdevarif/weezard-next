import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockServiceCount,
  mockBlogPostCount,
  mockPortfolioItemCount,
  mockPortfolioMediaCount,
  mockSiteChromeConfigCount,
} = vi.hoisted(() => ({
  mockServiceCount: vi.fn(),
  mockBlogPostCount: vi.fn(),
  mockPortfolioItemCount: vi.fn(),
  mockPortfolioMediaCount: vi.fn(),
  mockSiteChromeConfigCount: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    service: { count: mockServiceCount },
    blogPost: { count: mockBlogPostCount },
    portfolioItem: { count: mockPortfolioItemCount },
    portfolioMedia: { count: mockPortfolioMediaCount },
    siteChromeConfig: { count: mockSiteChromeConfigCount },
  },
}));

import { countMediaAssetReferences, isMediaAssetInUse } from "./references";

describe("countMediaAssetReferences", () => {
  beforeEach(() => {
    mockServiceCount.mockReset();
    mockBlogPostCount.mockReset();
    mockPortfolioItemCount.mockReset();
    mockPortfolioMediaCount.mockReset();
    mockSiteChromeConfigCount.mockReset();
  });

  it("queries all five referencing CMS models and detects active usage (AC-6)", async () => {
    mockServiceCount.mockResolvedValueOnce(1);
    mockBlogPostCount.mockResolvedValueOnce(2);
    mockPortfolioItemCount.mockResolvedValueOnce(0);
    mockPortfolioMediaCount.mockResolvedValueOnce(3);
    mockSiteChromeConfigCount.mockResolvedValueOnce(1);

    const usage = await countMediaAssetReferences("asset-123");
    expect(usage).toEqual({
      services: 1,
      blogPosts: 2,
      portfolioItems: 0,
      portfolioGallery: 3,
      siteChromeHeaderLogos: 1,
    });
    expect(isMediaAssetInUse(usage)).toBe(true);
    expect(mockServiceCount).toHaveBeenCalledWith({
      where: { heroImageId: "asset-123" },
    });
    expect(mockBlogPostCount).toHaveBeenCalledWith({
      where: { coverImageId: "asset-123" },
    });
    expect(mockPortfolioItemCount).toHaveBeenCalledWith({
      where: { thumbnailId: "asset-123" },
    });
    expect(mockPortfolioMediaCount).toHaveBeenCalledWith({
      where: { mediaAssetId: "asset-123" },
    });
    expect(mockSiteChromeConfigCount).toHaveBeenCalledWith({
      where: { headerLogoId: "asset-123" },
    });
  });

  it("returns false from isMediaAssetInUse when all counts are zero (AC-6)", async () => {
    mockServiceCount.mockResolvedValueOnce(0);
    mockBlogPostCount.mockResolvedValueOnce(0);
    mockPortfolioItemCount.mockResolvedValueOnce(0);
    mockPortfolioMediaCount.mockResolvedValueOnce(0);
    mockSiteChromeConfigCount.mockResolvedValueOnce(0);

    const usage = await countMediaAssetReferences("unused-asset");
    expect(isMediaAssetInUse(usage)).toBe(false);
  });
});
