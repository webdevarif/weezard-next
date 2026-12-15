import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PublicBlogPostResult } from "@/lib/cms/public-readers";
import { SEED_PAGES } from "@/lib/seed-data/pages";

const {
  mockNotFound,
  mockGetValidatedPageBySlug,
  mockGetValidatedBlogPosts,
  mockGetValidatedBlogPostBySlug,
  mockGetValidatedServices,
  mockGetValidatedPricingPlans,
  mockGetValidatedPortfolioItems,
  mockGetValidatedTestimonials,
} = vi.hoisted(() => ({
  mockNotFound: vi.fn(),
  mockGetValidatedPageBySlug: vi.fn(),
  mockGetValidatedBlogPosts: vi.fn(),
  mockGetValidatedBlogPostBySlug: vi.fn(),
  mockGetValidatedServices: vi.fn(),
  mockGetValidatedPricingPlans: vi.fn(),
  mockGetValidatedPortfolioItems: vi.fn(),
  mockGetValidatedTestimonials: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: mockNotFound,
}));

vi.mock("@/lib/cms/public-readers", () => ({
  getValidatedPageBySlug: mockGetValidatedPageBySlug,
  getValidatedBlogPosts: mockGetValidatedBlogPosts,
  getValidatedBlogPostBySlug: mockGetValidatedBlogPostBySlug,
  getValidatedServices: mockGetValidatedServices,
  getValidatedPricingPlans: mockGetValidatedPricingPlans,
  getValidatedPortfolioItems: mockGetValidatedPortfolioItems,
  getValidatedTestimonials: mockGetValidatedTestimonials,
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

vi.mock("@/lib/i18n/routing", () => ({
  Link: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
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
    to: vi.fn(),
    from: vi.fn(),
    fromTo: vi.fn(),
    set: vi.fn(),
    killTweensOf: vi.fn(),
    registerPlugin: vi.fn(),
  },
  animateTextReveal: vi.fn(),
  animateCardTilt: vi.fn(() => vi.fn()),
}));

vi.mock("framer-motion", () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  motion: new Proxy(
    {},
    {
      get: (_target, prop: string) => {
        const Tag = prop as keyof React.JSX.IntrinsicElements;
        return ({
          children,
          ...rest
        }: {
          children?: React.ReactNode;
          [key: string]: unknown;
        }) => {
          const {
            variants: _v,
            initial: _i,
            animate: _a,
            exit: _e,
            whileInView: _w,
            whileHover: _wh,
            whileTap: _wt,
            viewport: _vp,
            transition: _tr,
            layoutId: _lid,
            ...domProps
          } = rest;
          return React.createElement(Tag, domProps, children);
        };
      },
    }
  ),
}));

vi.mock("@/app/[locale]/components/ui/carousel", () => ({
  Carousel: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  CarouselContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  CarouselItem: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  CarouselDots: () => <div />,
}));

vi.mock("@/app/[locale]/(frontend)/(home)/PageContent", () => ({
  PageContent: ({
    blogPosts,
  }: {
    sections?: Record<string, unknown>;
    blogPosts?: PublicBlogPostResult[];
  }) => (
    <div
      data-testid="mock-home-page-content"
      data-blog-posts-count={blogPosts?.length ?? -1}
      data-first-slug={blogPosts?.[0]?.slug ?? ""}
    />
  ),
}));

import BlogPage from "./page";
import { BlogPageContent } from "./PageContent";
import SingleBlogPage, {
  dynamic as singleBlogDynamic,
  generateMetadata as generateSingleBlogMetadata,
} from "./[slug]/page";
import { SingleBlogPageContent } from "./[slug]/PageContent";
import HomeBlogSection from "../(home)/sections/blogs";
import { PageTemplateRenderer } from "@/components/cms/PageTemplateRenderer";
import CustomCmsPage from "../[slug]/page";

const BLOG_PAGE_SEED = SEED_PAGES.find((p) => p.slug === "blog")!;

function makeBlogPost(
  overrides: Partial<PublicBlogPostResult> = {}
): PublicBlogPostResult {
  return {
    slug: "sample-post",
    title: "Sample Blog Post",
    excerpt: "Sample excerpt for the blog post.",
    content: {
      authorName: "Nahian Mussarat Isha",
      blocks: [
        { type: "paragraph", text: "Opening paragraph copy." },
        { type: "heading", level: 2, text: "Section One" },
      ],
    },
    category: "Marketing",
    tags: ["PPC", "Growth"],
    isFeatured: false,
    readTimeMinutes: 4,
    status: "PUBLISHED",
    coverImageUrl: "https://res.cloudinary.com/demo/cover.png",
    seoTitle: null,
    seoDescription: null,
    publishedAt: "2026-12-08T00:00:00.000Z",
    updatedAt: "2026-12-08T12:00:00.000Z",
    ...overrides,
  };
}

describe("Public blog pages, teasers & template forwarding (Spec 0007 AC-6, AC-7)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNotFound.mockImplementation(() => {
      throw new Error("NEXT_NOT_FOUND");
    });
    mockGetValidatedServices.mockResolvedValue([]);
    mockGetValidatedPricingPlans.mockResolvedValue([]);
    mockGetValidatedPortfolioItems.mockResolvedValue([]);
    mockGetValidatedTestimonials.mockResolvedValue([]);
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
  });

  describe("BlogPage (/blog/page.tsx) & BlogPageContent", () => {
    it("loads getValidatedPageBySlug('blog') + getValidatedBlogPosts() and calls notFound() if page is null", async () => {
      mockGetValidatedPageBySlug.mockResolvedValueOnce({
        slug: "blog",
        title: "Blog",
        templateKey: "blog",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        sections: BLOG_PAGE_SEED.sections,
      });
      mockGetValidatedBlogPosts.mockResolvedValueOnce([
        makeBlogPost({ slug: "live-article", title: "Live Article Title" }),
      ]);

      const { unmount } = render(await BlogPage());
      expect(mockGetValidatedPageBySlug).toHaveBeenCalledWith("blog");
      expect(mockGetValidatedBlogPosts).toHaveBeenCalled();
      expect(screen.getByText("Live Article Title")).toBeInTheDocument();
      unmount();

      mockGetValidatedPageBySlug.mockResolvedValueOnce(null);
      mockGetValidatedBlogPosts.mockResolvedValueOnce([]);
      await expect(BlogPage()).rejects.toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();
    });

    it("merges categories case-insensitively, promotes only top isFeatured post to FeaturedBlogCard without duplicating in BlogGrid, omits FeaturedBlogCard when none is featured, and renders placeholder when coverImageUrl is null", async () => {
      const user = userEvent.setup();

      const posts: PublicBlogPostResult[] = [
        makeBlogPost({
          slug: "featured-one",
          title: "Featured Top Post",
          category: "marketing", // lowercase duplicate of core "Marketing"
          isFeatured: true,
          coverImageUrl: null, // tests clean placeholder rendering
        }),
        makeBlogPost({
          slug: "featured-two",
          title: "Second Featured Post",
          category: "Growth Ops", // custom category added to filters
          isFeatured: true,
          coverImageUrl: "https://res.cloudinary.com/demo/second.png",
        }),
        makeBlogPost({
          slug: "regular-post",
          title: "Regular Post",
          category: "AI",
          isFeatured: false,
          coverImageUrl: "https://res.cloudinary.com/demo/ai.png",
        }),
      ];

      const { unmount } = render(
        <BlogPageContent sections={BLOG_PAGE_SEED.sections} blogPosts={posts} />
      );

      // CategoryFilters merges case-insensitively (Marketing appears once, Growth Ops added)
      const marketingButtons = screen.getAllByRole("button", {
        name: /^marketing$/i,
      });
      expect(marketingButtons).toHaveLength(1);
      expect(
        screen.getByRole("button", { name: /^growth ops$/i })
      ).toBeInTheDocument();

      // Only the top isFeatured post is promoted to FeaturedBlogCard (which shows "Read More" link)
      // and excluded from BlogGrid so its title appears only once (inside FeaturedBlogCard)
      expect(screen.getAllByText("Featured Top Post")).toHaveLength(1);
      expect(
        screen.getByRole("link", { name: /read more/i })
      ).toHaveAttribute("href", "/blog/featured-one");

      // Second featured post & regular post render in BlogGrid
      expect(screen.getByText("Second Featured Post")).toBeInTheDocument();
      expect(screen.getByText("Regular Post")).toBeInTheDocument();

      // Placeholder rendered for null coverImageUrl on Featured Top Post (no img for it)
      expect(screen.queryByAltText("Featured Top Post")).not.toBeInTheDocument();
      expect(screen.getByAltText("Second Featured Post")).toBeInTheDocument();

      // Clicking "Growth Ops" hides FeaturedBlogCard (whose category is marketing) and shows Second Featured Post
      await user.click(screen.getByRole("button", { name: /^growth ops$/i }));
      expect(screen.queryByText("Featured Top Post")).not.toBeInTheDocument();
      expect(screen.getByText("Second Featured Post")).toBeInTheDocument();

      unmount();

      // When no post is featured, FeaturedBlogCard ("Read More") is omitted completely
      render(
        <BlogPageContent
          sections={BLOG_PAGE_SEED.sections}
          blogPosts={[
            makeBlogPost({
              slug: "non-featured",
              title: "Standard Only Post",
              isFeatured: false,
              coverImageUrl: null,
            }),
          ]}
        />
      );
      expect(
        screen.queryByRole("link", { name: /read more/i })
      ).not.toBeInTheDocument();
      expect(screen.getByText("Standard Only Post")).toBeInTheDocument();
    });
  });

  describe("SingleBlogPage (/blog/[slug]/page.tsx) & SingleBlogPageContent", () => {
    it("exports dynamic = 'force-dynamic' and returns NOT_FOUND_METADATA / notFound() for reserved slugs without querying DB", async () => {
      expect(singleBlogDynamic).toBe("force-dynamic");

      for (const reserved of ["new", "edit", "admin", "api"]) {
        const meta = await generateSingleBlogMetadata({
          params: Promise.resolve({ locale: "en", slug: reserved }),
        });
        expect(meta).toEqual({
          title: "Not Found",
          robots: { index: false, follow: false },
        });

        await expect(
          SingleBlogPage({
            params: Promise.resolve({ locale: "en", slug: reserved }),
          })
        ).rejects.toThrow("NEXT_NOT_FOUND");
      }

      expect(mockGetValidatedBlogPostBySlug).not.toHaveBeenCalled();
    });

    it("returns NOT_FOUND_METADATA / notFound() when post is missing or draft/archived", async () => {
      mockGetValidatedBlogPostBySlug.mockResolvedValue(null);

      const meta = await generateSingleBlogMetadata({
        params: Promise.resolve({ locale: "en", slug: "unpublished-draft" }),
      });
      expect(meta).toEqual({
        title: "Not Found",
        robots: { index: false, follow: false },
      });

      await expect(
        SingleBlogPage({
          params: Promise.resolve({ locale: "en", slug: "unpublished-draft" }),
        })
      ).rejects.toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();
    });

    it("emits article OG metadata with seoTitle, seoDescription, publishedTime, and modifiedTime", async () => {
      mockGetValidatedBlogPostBySlug.mockResolvedValueOnce(
        makeBlogPost({
          slug: "ppc-deep-dive",
          title: "PPC Deep Dive",
          seoTitle: "Custom PPC SEO Title",
          seoDescription: "Custom PPC SEO Description",
          coverImageUrl: "https://res.cloudinary.com/demo/ppc-hero.png",
          publishedAt: "2026-12-01T00:00:00.000Z",
          updatedAt: "2026-12-08T15:30:00.000Z",
          tags: ["PPC", "Google Ads"],
        })
      );

      const meta = await generateSingleBlogMetadata({
        params: Promise.resolve({ locale: "en", slug: "ppc-deep-dive" }),
      });

      expect(meta.title).toBe("Custom PPC SEO Title");
      expect(meta.description).toBe("Custom PPC SEO Description");
      expect(meta.openGraph).toMatchObject({
        type: "article",
        publishedTime: "2026-12-01T00:00:00.000Z",
        modifiedTime: "2026-12-08T15:30:00.000Z",
        authors: ["Nahian Mussarat Isha"],
      });
    });

    it("renders SingleBlogPage inside BaseLayout(secondary) with all 5 block types, matching TOC heading IDs, readTimeMinutes, UTC date, and tags", async () => {
      const richPost = makeBlogPost({
        slug: "complete-guide",
        title: "Complete Guide to Growth",
        readTimeMinutes: 7,
        publishedAt: "2026-12-08T00:00:00.000Z",
        tags: ["Strategy", "Conversion"],
        coverImageUrl: "https://res.cloudinary.com/demo/banner.png",
        content: {
          authorName: "Nahian Mussarat Isha",
          blocks: [
            { type: "paragraph", text: "Introductory paragraph body." },
            { type: "heading", level: 2, text: "First Section" },
            { type: "heading", level: 3, text: "First Section" },
            {
              type: "list",
              ordered: true,
              items: ["Step one", "Step two"],
            },
            {
              type: "image",
              src: "https://res.cloudinary.com/demo/diagram.png",
              alt: "Growth Diagram",
              caption: "Figure 1: Funnel velocity",
            },
            {
              type: "quote",
              text: "Clarity compounds conversion.",
              author: "Weezard Team",
            },
          ],
        },
      });

      mockGetValidatedBlogPostBySlug.mockResolvedValueOnce(richPost);
      mockGetValidatedPageBySlug.mockResolvedValueOnce({
        slug: "blog",
        title: "Blog",
        templateKey: "blog",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        sections: BLOG_PAGE_SEED.sections,
      });

      render(
        await SingleBlogPage({
          params: Promise.resolve({ locale: "en", slug: "complete-guide" }),
        })
      );

      expect(screen.getByTestId("base-layout")).toHaveAttribute(
        "data-footer-variant",
        "secondary"
      );

      // UTC formatted date ("Dec 08, 2026")
      expect(screen.getByText("Dec 08, 2026")).toBeInTheDocument();

      // Dynamic read time + Table of Contents
      expect(screen.getByText("7 Minute Read")).toBeInTheDocument();
      const tocNav = screen.getByRole("navigation", {
        name: /table of contents/i,
      });
      expect(within(tocNav).getAllByRole("button")).toHaveLength(2);

      // Matching heading IDs in article body (with collision suffix -2)
      const h2 = screen.getByRole("heading", { level: 2, name: "First Section" });
      const h3 = screen.getByRole("heading", { level: 3, name: "First Section" });
      expect(h2).toHaveAttribute("id", "first-section");
      expect(h3).toHaveAttribute("id", "first-section-2");

      // Paragraph, list, image + caption, quote + author, tags
      expect(
        screen.getByText("Introductory paragraph body.")
      ).toBeInTheDocument();
      expect(screen.getByText("Step one")).toBeInTheDocument();
      expect(screen.getByText("Step two")).toBeInTheDocument();
      expect(screen.getByAltText("Growth Diagram")).toHaveAttribute(
        "src",
        "https://res.cloudinary.com/demo/diagram.png"
      );
      expect(screen.getByText("Figure 1: Funnel velocity")).toBeInTheDocument();
      expect(
        screen.getByText(/Clarity compounds conversion\./)
      ).toBeInTheDocument();
      expect(screen.getByText("— Weezard Team")).toBeInTheDocument();
      expect(screen.getByText("Strategy")).toBeInTheDocument();
      expect(screen.getByText("Conversion")).toBeInTheDocument();
    });

    it("omits cover banner when coverImageUrl is null", () => {
      render(
        <SingleBlogPageContent
          post={makeBlogPost({
            title: "No Cover Post",
            coverImageUrl: null,
            tags: [],
          })}
        />
      );
      expect(screen.queryByAltText("No Cover Post")).not.toBeInTheDocument();
      expect(screen.queryByText("Tags:")).not.toBeInTheDocument();
    });
  });

  describe("HomeBlogSection ((home)/sections/blogs/index.tsx)", () => {
    it("prioritizes teaserSlugs from posts, fills up to 3 from newest published posts, renders empty when posts is [], and falls back to static only when posts is undefined", () => {
      const livePosts: PublicBlogPostResult[] = [
        makeBlogPost({ slug: "newest-1", title: "Newest One" }),
        makeBlogPost({ slug: "newest-2", title: "Newest Two" }),
        makeBlogPost({ slug: "teaser-target", title: "Teaser Target Post" }),
        makeBlogPost({ slug: "newest-4", title: "Newest Four" }),
      ];

      const { rerender } = render(
        <HomeBlogSection
          posts={livePosts}
          teaserSlugs={["teaser-target"]}
        />
      );

      // Teaser target prioritized + filled up to 3 (Newest One, Newest Two); Newest Four excluded
      expect(screen.getAllByText("Teaser Target Post").length).toBeGreaterThan(
        0
      );
      expect(screen.getAllByText("Newest One").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Newest Two").length).toBeGreaterThan(0);
      expect(screen.queryByText("Newest Four")).not.toBeInTheDocument();

      // Empty array [] renders 0 cards (no static fallback)
      rerender(<HomeBlogSection posts={[]} />);
      expect(screen.queryByText("Newest One")).not.toBeInTheDocument();
      expect(
        screen.queryByText("Top 10 Emerging Technologies in 2025.")
      ).not.toBeInTheDocument();

      // Undefined posts falls back to static defaultList
      rerender(<HomeBlogSection posts={undefined} />);
      expect(
        screen.getAllByText("Top 10 Emerging Technologies in 2025.").length
      ).toBeGreaterThan(0);
    });
  });

  describe("PageTemplateRenderer & CustomCmsPage blogPosts forwarding", () => {
    it("forwards blogPosts for 'blog' and 'home' template pages", async () => {
      const customBlogPosts = [
        makeBlogPost({ slug: "forwarded-post", title: "Forwarded Blog Post" }),
      ];

      // Direct PageTemplateRenderer -> blog
      const { unmount: unmountDirectBlog } = render(
        <PageTemplateRenderer
          page={{
            slug: "editorial",
            title: "Editorial",
            templateKey: "blog",
            seoTitle: null,
            seoDescription: null,
            ogImageUrl: null,
            sections: BLOG_PAGE_SEED.sections,
          }}
          blogPosts={customBlogPosts}
        />
      );
      expect(screen.getByText("Forwarded Blog Post")).toBeInTheDocument();
      unmountDirectBlog();

      // Direct PageTemplateRenderer -> home
      const { unmount: unmountDirectHome } = render(
        <PageTemplateRenderer
          page={{
            slug: "landing-home",
            title: "Landing Home",
            templateKey: "home",
            seoTitle: null,
            seoDescription: null,
            ogImageUrl: null,
            sections: {},
          }}
          blogPosts={customBlogPosts}
        />
      );
      expect(screen.getByTestId("mock-home-page-content")).toHaveAttribute(
        "data-blog-posts-count",
        "1"
      );
      expect(screen.getByTestId("mock-home-page-content")).toHaveAttribute(
        "data-first-slug",
        "forwarded-post"
      );
      unmountDirectHome();

      // CustomCmsPage (/[locale]/[slug]) loads getValidatedBlogPosts() for 'blog' and 'home'
      mockGetValidatedPageBySlug.mockResolvedValueOnce({
        slug: "custom-home",
        title: "Custom Home",
        templateKey: "home",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        sections: {},
      });
      mockGetValidatedBlogPosts.mockResolvedValueOnce(customBlogPosts);

      render(
        await CustomCmsPage({
          params: Promise.resolve({ locale: "en", slug: "custom-home" }),
        })
      );
      expect(mockGetValidatedBlogPosts).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId("mock-home-page-content")).toHaveAttribute(
        "data-first-slug",
        "forwarded-post"
      );
    });
  });
});
