import { describe, expect, it } from "vitest";
import {
  blogContentBlockSchema,
  blogPostInputSchema,
  leadCreateSchema,
  leadSourceSchema,
  leadStatusSchema,
  pageInputSchema,
  portfolioCaseStudySchema,
  portfolioItemInputSchema,
  pricingPlanInputSchema,
  publishStatusSchema,
  serviceInputSchema,
  slugSchema,
  testimonialInputSchema,
  testimonialSourceSchema,
  testimonialStatusSchema,
} from "./cms";

const UNSAFE_URIS = [
  "javascript:alert(1)",
  "  JAVASCRIPT:alert(1)  ",
  "vbscript:msgbox(1)",
  "data:text/html,<script>alert(1)</script>",
  "//evil.example.com/payload.js",
  "/\\evil.example.com",
];

const SAFE_ASSET_URLS = [
  "https://res.cloudinary.com/demo/image/upload/sample.jpg",
  "http://localhost:3000/about",
  "/seed-assets/hero.png",
];

const SAFE_HREFS = [...SAFE_ASSET_URLS, "#pricing"];

describe("CMS Zod validation schemas", () => {
  describe("enum schemas", () => {
    it("accepts canonical enum values and rejects unknown values", () => {
      expect(publishStatusSchema.options).toEqual([
        "DRAFT",
        "PUBLISHED",
        "ARCHIVED",
      ]);
      expect(testimonialSourceSchema.options).toEqual(["MANUAL", "GOOGLE"]);
      expect(testimonialStatusSchema.options).toEqual([
        "PENDING",
        "APPROVED",
        "HIDDEN",
      ]);
      expect(leadSourceSchema.options).toEqual([
        "CONTACT_FORM",
        "CONSULTATION_MODAL",
        "BLOG_SIDEBAR",
      ]);
      expect(leadStatusSchema.options).toEqual([
        "NEW",
        "CONTACTED",
        "QUALIFIED",
        "ARCHIVED",
      ]);

      expect(publishStatusSchema.safeParse("LIVE").success).toBe(false);
    });
  });

  describe("slugSchema", () => {
    it("accepts lowercase alphanumeric slugs with single hyphens up to 120 chars", () => {
      expect(slugSchema.parse("home")).toBe("home");
      expect(slugSchema.parse("web-design-2026")).toBe("web-design-2026");
      expect(slugSchema.parse("a".repeat(120))).toHaveLength(120);
    });

    it("rejects empty, uppercase, underscore, double-hyphen, leading/trailing hyphen, and >120 char slugs", () => {
      const invalid = [
        "",
        "Home",
        "web_design",
        "web design",
        "-leading",
        "trailing-",
        "double--hyphen",
        "a/b",
        "a".repeat(121),
      ];
      for (const candidate of invalid) {
        expect(slugSchema.safeParse(candidate).success).toBe(false);
      }
    });
  });

  describe("pageInputSchema", () => {
    it("applies default DRAFT status and accepts safe ogImageUrl and nullable SEO fields", () => {
      const parsed = pageInputSchema.parse({
        slug: "about-us",
        title: "  About Us  ",
        templateId: "tpl_about",
        sections: { hero: { title: "Hello" } },
      });

      expect(parsed.status).toBe("DRAFT");
      expect(parsed.title).toBe("About Us");
      expect(parsed.sections).toEqual({ hero: { title: "Hello" } });

      for (const ogImageUrl of SAFE_HREFS) {
        expect(
          pageInputSchema.safeParse({
            slug: "pricing",
            title: "Pricing",
            templateId: "tpl_pricing",
            sections: {},
            ogImageUrl,
          }).success
        ).toBe(true);
      }

      const withNullSeo = pageInputSchema.parse({
        slug: "pricing",
        title: "Pricing",
        status: "PUBLISHED",
        templateId: "tpl_pricing",
        sections: {},
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
      });
      expect(withNullSeo.seoTitle).toBeNull();
    });

    it("rejects invalid slug, whitespace-only title, oversized SEO strings, non-object sections, and unsafe ogImageUrl", () => {
      expect(
        pageInputSchema.safeParse({
          slug: "Invalid Slug",
          title: "About",
          templateId: "tpl_1",
          sections: {},
        }).success
      ).toBe(false);

      expect(
        pageInputSchema.safeParse({
          slug: "about",
          title: "   ",
          templateId: "tpl_1",
          sections: {},
        }).success
      ).toBe(false);

      expect(
        pageInputSchema.safeParse({
          slug: "about",
          title: "About",
          templateId: "tpl_1",
          sections: "not-an-object",
        }).success
      ).toBe(false);

      expect(
        pageInputSchema.safeParse({
          slug: "about",
          title: "About",
          templateId: "tpl_1",
          sections: {},
          seoTitle: "x".repeat(161),
        }).success
      ).toBe(false);

      for (const unsafeUrl of UNSAFE_URIS) {
        expect(
          pageInputSchema.safeParse({
            slug: "about",
            title: "About",
            templateId: "tpl_1",
            sections: {},
            ogImageUrl: unsafeUrl,
          }).success
        ).toBe(false);
      }
    });
  });

  describe("serviceInputSchema", () => {
    it("applies default status DRAFT and sortOrder 0", () => {
      const parsed = serviceInputSchema.parse({
        slug: "web-design",
        title: "Web Design",
        shortDescription: "Custom high-converting websites.",
        templateId: "svc_tpl_1",
        sections: {},
      });

      expect(parsed.status).toBe("DRAFT");
      expect(parsed.sortOrder).toBe(0);
    });

    it("rejects negative or non-integer sortOrder and oversized shortDescription", () => {
      expect(
        serviceInputSchema.safeParse({
          slug: "web-design",
          title: "Web Design",
          shortDescription: "Summary",
          templateId: "svc_tpl_1",
          sections: {},
          sortOrder: -1,
        }).success
      ).toBe(false);

      expect(
        serviceInputSchema.safeParse({
          slug: "web-design",
          title: "Web Design",
          shortDescription: "Summary",
          templateId: "svc_tpl_1",
          sections: {},
          sortOrder: 1.5,
        }).success
      ).toBe(false);

      expect(
        serviceInputSchema.safeParse({
          slug: "web-design",
          title: "Web Design",
          shortDescription: "x".repeat(501),
          templateId: "svc_tpl_1",
          sections: {},
        }).success
      ).toBe(false);
    });
  });

  describe("blogContentBlockSchema & blogPostInputSchema", () => {
    it("parses all 5 discriminated block types with defaults and safe image src", () => {
      expect(
        blogContentBlockSchema.parse({ type: "paragraph", text: "Hello" })
      ).toEqual({ type: "paragraph", text: "Hello" });

      expect(
        blogContentBlockSchema.parse({
          type: "heading",
          level: 2,
          text: "Section",
        })
      ).toEqual({ type: "heading", level: 2, text: "Section" });

      expect(
        blogContentBlockSchema.parse({
          type: "heading",
          level: 3,
          text: "Subsection",
        })
      ).toEqual({ type: "heading", level: 3, text: "Subsection" });

      expect(
        blogContentBlockSchema.parse({
          type: "list",
          items: ["First", "Second"],
        })
      ).toEqual({ type: "list", ordered: false, items: ["First", "Second"] });

      for (const safeSrc of SAFE_ASSET_URLS) {
        expect(
          blogContentBlockSchema.parse({
            type: "image",
            src: safeSrc,
          })
        ).toEqual({
          type: "image",
          src: safeSrc,
          alt: "",
        });
      }

      expect(
        blogContentBlockSchema.safeParse({
          type: "image",
          src: "#pricing",
        }).success
      ).toBe(false);

      expect(
        blogContentBlockSchema.parse({
          type: "quote",
          text: "Design is how it works.",
          author: "Steve Jobs",
        })
      ).toEqual({
        type: "quote",
        text: "Design is how it works.",
        author: "Steve Jobs",
      });
    });

    it("rejects invalid heading levels, empty list items, unknown block types, and unsafe image src URIs", () => {
      expect(
        blogContentBlockSchema.safeParse({
          type: "heading",
          level: 1,
          text: "H1",
        }).success
      ).toBe(false);

      expect(
        blogContentBlockSchema.safeParse({
          type: "list",
          items: [],
        }).success
      ).toBe(false);

      expect(
        blogContentBlockSchema.safeParse({
          type: "video",
          url: "https://example.com/v.mp4",
        }).success
      ).toBe(false);

      for (const unsafeSrc of UNSAFE_URIS) {
        expect(
          blogContentBlockSchema.safeParse({
            type: "image",
            src: unsafeSrc,
          }).success
        ).toBe(false);
      }
    });

    it("applies blogPostInputSchema defaults and enforces readTimeMinutes bounds", () => {
      const parsed = blogPostInputSchema.parse({
        slug: "conversion-tips",
        title: "Conversion Tips",
        excerpt: "Improve landing page conversions.",
        category: "Design",
        content: {
          blocks: [{ type: "paragraph", text: "Body copy" }],
        },
      });

      expect(parsed.content.authorName).toBe("Nahian Mussarat Isha");
      expect(parsed.tags).toEqual([]);
      expect(parsed.isFeatured).toBe(false);
      expect(parsed.readTimeMinutes).toBe(3);
      expect(parsed.status).toBe("DRAFT");

      expect(
        blogPostInputSchema.safeParse({
          slug: "conversion-tips",
          title: "Conversion Tips",
          excerpt: "Excerpt",
          category: "Design",
          readTimeMinutes: 0,
          content: { blocks: [{ type: "paragraph", text: "Body" }] },
        }).success
      ).toBe(false);

      expect(
        blogPostInputSchema.safeParse({
          slug: "conversion-tips",
          title: "Conversion Tips",
          excerpt: "Excerpt",
          category: "Design",
          readTimeMinutes: 121,
          content: { blocks: [{ type: "paragraph", text: "Body" }] },
        }).success
      ).toBe(false);

      expect(
        blogPostInputSchema.safeParse({
          slug: "conversion-tips",
          title: "Conversion Tips",
          excerpt: "Excerpt",
          category: "Design",
          content: { blocks: [] },
        }).success
      ).toBe(false);
    });
  });

  describe("pricingPlanInputSchema", () => {
    it("supports exact integer cents alongside isStartingPrice, priceDisplay, and safe ctaHref", () => {
      for (const ctaHref of SAFE_HREFS) {
        const parsed = pricingPlanInputSchema.parse({
          slug: "starter-website",
          name: "Starter Website",
          description: "Launch quickly with a custom website.",
          monthlyCents: 15000,
          yearlyCents: null,
          isStartingPrice: true,
          priceDisplay: "$150+",
          billingLabel: "Starting at",
          features: ["Responsive Design", "SEO Basics"],
          ctaLabel: "Get Started",
          ctaHref,
        });

        expect(parsed.currency).toBe("USD");
        expect(parsed.isStartingPrice).toBe(true);
        expect(parsed.priceDisplay).toBe("$150+");
        expect(parsed.status).toBe("PUBLISHED");
        expect(parsed.isHighlighted).toBe(false);
        expect(parsed.sortOrder).toBe(0);
      }
    });

    it("rejects negative/fractional cents, lowercase or numeric currency, empty features, and unsafe ctaHref", () => {
      const base = {
        slug: "pro",
        name: "Pro",
        description: "Pro tier",
        monthlyCents: 49900,
        billingLabel: "per month",
        features: ["Feature A"],
        ctaLabel: "Start",
        ctaHref: "/contact-us",
      };

      expect(
        pricingPlanInputSchema.safeParse({ ...base, monthlyCents: -100 }).success
      ).toBe(false);
      expect(
        pricingPlanInputSchema.safeParse({ ...base, monthlyCents: 99.5 }).success
      ).toBe(false);
      expect(
        pricingPlanInputSchema.safeParse({ ...base, currency: "US" }).success
      ).toBe(false);
      expect(
        pricingPlanInputSchema.safeParse({ ...base, currency: "usd" }).success
      ).toBe(false);
      expect(
        pricingPlanInputSchema.safeParse({ ...base, currency: "123" }).success
      ).toBe(false);
      expect(
        pricingPlanInputSchema.safeParse({ ...base, features: ["   "] }).success
      ).toBe(false);
      expect(
        pricingPlanInputSchema.safeParse({ ...base, features: [] }).success
      ).toBe(false);

      for (const unsafeHref of UNSAFE_URIS) {
        expect(
          pricingPlanInputSchema.safeParse({ ...base, ctaHref: unsafeHref })
            .success
        ).toBe(false);
      }
    });
  });

  describe("portfolioCaseStudySchema & portfolioItemInputSchema", () => {
    it("applies nested caseStudy and portfolioItem defaults and allows http(s) projectUrl", () => {
      const caseStudy = portfolioCaseStudySchema.parse({});
      expect(caseStudy).toEqual({
        deliverables: [],
        metrics: [],
        gallery: [],
      });

      const item = portfolioItemInputSchema.parse({
        slug: "acme-redesign",
        title: "Acme Redesign",
        clientName: "Acme Corp",
        category: "Website Design",
        summary: "Full SaaS marketing overhaul.",
        challenge: "Low conversion rate.",
        solution: "Redesigned IA and landing pages.",
        projectUrl: "https://acme.example.com",
        caseStudy: {
          role: "Design & Development",
          metrics: [{ label: "Conversion", value: "+42%" }],
          gallery: [{ src: "/seed-assets/portfolio/1.png" }],
        },
      });

      expect(item.tags).toEqual([]);
      expect(item.isFeatured).toBe(false);
      expect(item.sortOrder).toBe(0);
      expect(item.status).toBe("DRAFT");
      expect(item.caseStudy?.gallery[0].alt).toBe("");
    });

    it("rejects invalid/unsafe projectUrl and invalid nested metrics/gallery items", () => {
      const base = {
        slug: "acme-redesign",
        title: "Acme Redesign",
        clientName: "Acme Corp",
        category: "Website Design",
        summary: "Summary",
        challenge: "Challenge",
        solution: "Solution",
      };

      for (const badProjectUrl of [
        "not-a-valid-url",
        "/relative/path",
        "#section",
        ...UNSAFE_URIS,
      ]) {
        expect(
          portfolioItemInputSchema.safeParse({
            ...base,
            projectUrl: badProjectUrl,
          }).success
        ).toBe(false);
      }

      expect(
        portfolioCaseStudySchema.safeParse({
          metrics: [{ label: "   ", value: "100%" }],
        }).success
      ).toBe(false);

      expect(
        portfolioCaseStudySchema.safeParse({
          metrics: [{ label: "Speed", value: "" }],
        }).success
      ).toBe(false);

      for (const unsafeSrc of [...UNSAFE_URIS, "#section"]) {
        expect(
          portfolioCaseStudySchema.safeParse({
            gallery: [{ src: unsafeSrc }],
          }).success
        ).toBe(false);
      }
    });
  });

  describe("testimonialInputSchema", () => {
    it("accepts the three canonical categories, float ratings between 1 and 5, and safe authorAvatarUrl", () => {
      for (const category of [
        "Website Design",
        "Web Development",
        "Digital Marketing",
      ] as const) {
        const parsed = testimonialInputSchema.parse({
          category,
          authorName: "Jane Doe",
          authorAvatarUrl: "/seed-assets/avatar.png",
          rating: 4.5,
          quote: "Outstanding team and delivery.",
        });
        expect(parsed.category).toBe(category);
        expect(parsed.rating).toBe(4.5);
        expect(parsed.source).toBe("MANUAL");
        expect(parsed.status).toBe("APPROVED");
      }
    });

    it("rejects unknown categories, ratings outside [1, 5], and unsafe authorAvatarUrl URIs", () => {
      const base = {
        category: "Website Design" as const,
        authorName: "Jane Doe",
        quote: "Great work",
      };

      expect(
        testimonialInputSchema.safeParse({ ...base, category: "SEO" }).success
      ).toBe(false);
      expect(
        testimonialInputSchema.safeParse({ ...base, rating: 0.9 }).success
      ).toBe(false);
      expect(
        testimonialInputSchema.safeParse({ ...base, rating: 5.1 }).success
      ).toBe(false);

      for (const unsafeAvatar of [...UNSAFE_URIS, "#anchor"]) {
        expect(
          testimonialInputSchema.safeParse({
            ...base,
            authorAvatarUrl: unsafeAvatar,
          }).success
        ).toBe(false);
      }
    });
  });

  describe("leadCreateSchema", () => {
    it("accepts and trims required fields across all 3 lead sources", () => {
      for (const source of [
        "CONTACT_FORM",
        "CONSULTATION_MODAL",
        "BLOG_SIDEBAR",
      ] as const) {
        const parsed = leadCreateSchema.parse({
          source,
          name: "  Alex Smith  ",
          email: "  alex@example.com  ",
          message: "  Looking for a website redesign.  ",
          phone: null,
          company: "Example Inc",
        });
        expect(parsed.source).toBe(source);
        expect(parsed.name).toBe("Alex Smith");
        expect(parsed.email).toBe("alex@example.com");
        expect(parsed.message).toBe("Looking for a website redesign.");
      }
    });

    it("rejects invalid email, empty/whitespace-only name or message, oversized message, and unknown source", () => {
      const base = {
        source: "CONTACT_FORM" as const,
        name: "Alex",
        email: "alex@example.com",
        message: "Hello",
      };

      expect(
        leadCreateSchema.safeParse({ ...base, email: "invalid-email" }).success
      ).toBe(false);
      expect(
        leadCreateSchema.safeParse({ ...base, name: "" }).success
      ).toBe(false);
      expect(
        leadCreateSchema.safeParse({ ...base, name: "   " }).success
      ).toBe(false);
      expect(
        leadCreateSchema.safeParse({ ...base, message: "" }).success
      ).toBe(false);
      expect(
        leadCreateSchema.safeParse({ ...base, message: "   \t\n  " }).success
      ).toBe(false);
      expect(
        leadCreateSchema.safeParse({ ...base, message: "m".repeat(4001) })
          .success
      ).toBe(false);
      expect(
        leadCreateSchema.safeParse({ ...base, source: "FOOTER" }).success
      ).toBe(false);
    });
  });
});
