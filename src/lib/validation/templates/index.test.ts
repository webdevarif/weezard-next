import { describe, expect, it } from "vitest";
import {
  PAGE_TEMPLATE_KEYS,
  SERVICE_TEMPLATE_KEYS,
  templateSectionSchemas,
  validateTemplateSections,
} from "./index";

const img = { src: "https://res.cloudinary.com/demo/image/upload/sample.jpg" };
const cta = { label: "Get Started", href: "/contact-us" };
const faq = { question: "How long does it take?", answer: "2-4 weeks." };
const metric = { label: "Projects", value: 120 };
const feature = { title: "Fast Delivery", description: "Rapid turnaround." };
const step = { step: 1, title: "Discovery", description: "Align on goals." };
const tier = {
  name: "Starter",
  priceDisplay: "$150+",
  features: ["Custom UI"],
};
const comparisonRow = {
  feature: "Dedicated PM",
  weezard: true,
  others: false,
};
const promoBanner = {
  title: "Ready to scale?",
  cta,
};
const serviceCaseStudy = {
  title: "Acme Growth",
  summary: "Doubled organic signups.",
};
const serviceTestimonial = {
  quote: "Great partner.",
  authorName: "Samira Lee",
};

const validPayloadsByKey: Record<string, unknown> = {
  home: {
    hero: {
      badge: "Top Agency",
      headline: "We Build Digital Products",
      subheadline: "Design and engineering that convert.",
      primaryCta: cta,
      heroImage: img,
    },
    results: {
      title: "Proven Results",
      metrics: [metric],
    },
    coreServices: {
      title: "Core Services",
      items: [
        {
          slug: "web-design",
          title: "Web Design",
          description: "Pixel-perfect interfaces.",
          image: img,
          href: "/services/web-design",
        },
      ],
    },
    portfolio: { title: "Our Work" },
    testimonials: { title: "Client Reviews" },
    workProcess: { title: "Process", steps: [step] },
    pricing: { title: "Pricing" },
    blogs: { title: "Latest Articles" },
    faqs: { title: "FAQs", items: [faq] },
    ctaVision: {
      title: "Start Today",
      description: "Book a free call.",
      cta,
    },
  },
  "about-us": {
    hero: { title: "About Weezard", description: "Our story." },
    counter: { metrics: [metric] },
    missionVision: {
      mission: { title: "Mission", description: "Deliver craft." },
      vision: { title: "Vision", description: "Global impact." },
    },
    whyChooseUs: { title: "Why Us", items: [feature] },
    ourApproach: { title: "Approach", steps: [step] },
    promoBanner,
    faqs: { title: "FAQs", items: [faq] },
  },
  "contact-us": {
    hero: { title: "Contact Us", description: "Reach out anytime." },
    contactForm: { title: "Send a message", email: "hello@weezard.co" },
    whyChooseUs: { title: "Why Weezard", items: [feature] },
    globalReach: { title: "Global Reach", description: "Clients worldwide." },
    teamConnect: { title: "Meet the Team", description: "Talk directly." },
    promoBanner,
    faqs: { title: "FAQs", items: [faq] },
  },
  pricing: {
    hero: { title: "Pricing", subtitle: "Transparent plans." },
    everyPackage: { title: "Included", items: ["Responsive layout"] },
    tiers: { title: "Plans", list: [tier] },
    comparisonTable: { title: "Compare", rows: [comparisonRow] },
    ctaBanner: promoBanner,
    whyChoose: { title: "Why Choose Us", items: [feature] },
    servicesHighlight: { title: "Services", items: [feature] },
    solutions: { title: "Solutions", items: [feature] },
    customPlan: {
      title: "Custom Plan",
      description: "Tailored scope.",
      cta,
    },
    readyToBuild: {
      title: "Ready to Build",
      description: "Let's launch.",
      cta,
    },
    limitedOffer: {
      title: "Limited Offer",
      description: "Save 20%.",
      cta,
    },
    faqs: { title: "FAQs", items: [faq] },
  },
  blog: {
    hero: { title: "Blog", subtitle: "Insights and guides." },
    faqs: { title: "FAQs", items: [faq] },
  },
  portfolio: {
    hero: { title: "Portfolio", subtitle: "Selected case studies." },
    gridHeader: { title: "All Projects" },
  },
  reviews: {
    hero: { title: "Reviews", subtitle: "What clients say." },
    counter: { metrics: [metric] },
    testimonialsHeader: { title: "Verified Reviews" },
    faqs: { title: "FAQs", items: [faq] },
  },
  services: {
    hero: { title: "Services", subtitle: "End-to-end digital execution." },
    coreServices: { title: "Core Services" },
    whyChooseUs: { title: "Why Choose Us", items: [feature] },
    promoBanner,
    pricing: { title: "Pricing" },
    faqs: { title: "FAQs", items: [faq] },
  },
  "web-design": {
    hero: { title: "Web Design", subtitle: "Bespoke UI/UX.", cta },
    whyChooseUs: { title: "Why Us", items: [feature] },
    stepProcess: { title: "Process", steps: [step] },
    recentProjects: {
      title: "Recent Projects",
      projects: [{ title: "Fintech App", image: img }],
    },
    packageBreakdown: { title: "Included", items: [feature] },
    pricing: { title: "Pricing", tiers: [tier] },
    comparisonTable: { title: "Compare", rows: [comparisonRow] },
    caseStudy: { title: "Case Study", items: [serviceCaseStudy] },
    testimonials: { title: "Testimonials", items: [serviceTestimonial] },
    blogs: { title: "Related Blogs" },
    ctaForm: { title: "Request a Quote" },
    faqs: { title: "FAQs", items: [faq] },
    conclusion: { title: "Wrap Up", description: "Start designing." },
  },
  "web-development": {
    hero: { title: "Web Development", subtitle: "Full-stack Next.js.", cta },
    features: { title: "Capabilities", items: [feature] },
    stepProcess: { title: "Process", steps: [step] },
    pricing: { title: "Pricing", tiers: [tier] },
    caseStudies: { title: "Case Studies", items: [serviceCaseStudy] },
    testimonials: { title: "Testimonials", items: [serviceTestimonial] },
    ctaBanner: promoBanner,
    faqs: { title: "FAQs", items: [faq] },
    conclusion: { title: "Wrap Up", description: "Ship reliably." },
  },
  "digital-marketing": {
    hero: { title: "Digital Marketing", subtitle: "Data-driven growth.", cta },
    features: { title: "Channels", items: [feature] },
    stepProcess: { title: "Process", steps: [step] },
    strategySteps: { title: "Strategy", steps: [step] },
    pricing: { title: "Pricing", tiers: [tier] },
    comparisonTable: { title: "Compare", rows: [comparisonRow] },
    caseStudies: {
      title: "Case Studies",
      tabs: [{ tab: "SEO", items: [serviceCaseStudy] }],
    },
    testimonials: { title: "Testimonials", items: [serviceTestimonial] },
    blogs: { title: "Marketing Blogs" },
    ctaBanner: promoBanner,
    ctaForm: { title: "Book Audit" },
    faqs: { title: "FAQs", items: [faq] },
    conclusion: { title: "Wrap Up", description: "Grow traffic." },
  },
};

describe("template validation registry", () => {
  it("registers schemas for all 8 page templates and 3 service templates", () => {
    expect(PAGE_TEMPLATE_KEYS).toEqual([
      "home",
      "about-us",
      "contact-us",
      "pricing",
      "blog",
      "portfolio",
      "reviews",
      "services",
    ]);
    expect(SERVICE_TEMPLATE_KEYS).toEqual([
      "web-design",
      "web-development",
      "digital-marketing",
    ]);

    for (const key of [...PAGE_TEMPLATE_KEYS, ...SERVICE_TEMPLATE_KEYS]) {
      expect(templateSectionSchemas[key]).toBeDefined();
    }
  });

  it("returns an unknown template error for unregistered and Object.prototype keys without throwing", () => {
    expect(validateTemplateSections("non-existent", {})).toEqual({
      success: false,
      error: 'Unknown template key "non-existent".',
    });

    expect(validateTemplateSections("", {})).toEqual({
      success: false,
      error: 'Unknown template key "".',
    });

    for (const protoKey of ["toString", "constructor", "valueOf"]) {
      expect(validateTemplateSections(protoKey, {})).toEqual({
        success: false,
        error: `Unknown template key "${protoKey}".`,
      });
    }
  });

  it.each([...PAGE_TEMPLATE_KEYS, ...SERVICE_TEMPLATE_KEYS])(
    "validates a canonical section payload for template '%s'",
    (key) => {
      const result = validateTemplateSections(key, validPayloadsByKey[key]);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBeTypeOf("object");
      }
    }
  );

  it("applies nested schema defaults during validation", () => {
    const homeResult = validateTemplateSections("home", validPayloadsByKey.home);
    expect(homeResult.success).toBe(true);
    if (homeResult.success) {
      const hero = homeResult.data.hero as {
        heroImage: { alt: string };
        badges: unknown[];
      };
      expect(hero.heroImage.alt).toBe("");
      expect(hero.badges).toEqual([]);
    }

    const webDesignResult = validateTemplateSections(
      "web-design",
      validPayloadsByKey["web-design"]
    );
    expect(webDesignResult.success).toBe(true);
    if (webDesignResult.success) {
      const testimonials = webDesignResult.data.testimonials as {
        items: Array<{ rating: number }>;
      };
      expect(testimonials.items[0].rating).toBe(5);
    }
  });

  it("rejects malformed payloads with descriptive nested field paths", () => {
    const missingSections = validateTemplateSections("blog", {});
    expect(missingSections.success).toBe(false);
    if (!missingSections.success) {
      expect(missingSections.error).toContain("hero:");
      expect(missingSections.error).toContain("faqs:");
    }

    const badContactEmail = validateTemplateSections("contact-us", {
      ...(validPayloadsByKey["contact-us"] as Record<string, unknown>),
      contactForm: {
        title: "Send a message",
        email: "not-an-email",
      },
    });
    expect(badContactEmail.success).toBe(false);
    if (!badContactEmail.success) {
      expect(badContactEmail.error).toContain("contactForm.email:");
    }

    const emptyFaqs = validateTemplateSections("reviews", {
      ...(validPayloadsByKey.reviews as Record<string, unknown>),
      faqs: { title: "FAQs", items: [] },
    });
    expect(emptyFaqs.success).toBe(false);
    if (!emptyFaqs.success) {
      expect(emptyFaqs.error).toContain("faqs.items:");
    }

    const badServiceRating = validateTemplateSections("web-development", {
      ...(validPayloadsByKey["web-development"] as Record<string, unknown>),
      testimonials: {
        title: "Testimonials",
        items: [{ quote: "Nice", authorName: "Bob", rating: 6 }],
      },
    });
    expect(badServiceRating.success).toBe(false);
    if (!badServiceRating.success) {
      expect(badServiceRating.error).toContain("testimonials.items.0.rating:");
    }

    const emptyMarketingTabs = validateTemplateSections("digital-marketing", {
      ...(validPayloadsByKey["digital-marketing"] as Record<string, unknown>),
      caseStudies: {
        title: "Case Studies",
        tabs: [],
      },
    });
    expect(emptyMarketingTabs.success).toBe(false);
    if (!emptyMarketingTabs.success) {
      expect(emptyMarketingTabs.error).toContain("caseStudies.tabs:");
    }
  });

  it("rejects #anchor on image/icon/flag fields and javascript: on home coreServices item href", () => {
    const baseHome = validPayloadsByKey.home as Record<string, unknown>;
    const baseAbout = validPayloadsByKey["about-us"] as Record<string, unknown>;
    const baseContact = validPayloadsByKey["contact-us"] as Record<
      string,
      unknown
    >;

    // imageRefSchema.src rejects #anchor
    const anchorHeroImage = validateTemplateSections("home", {
      ...baseHome,
      hero: {
        ...(baseHome.hero as Record<string, unknown>),
        heroImage: { src: "#hero-anchor", alt: "Hero" },
      },
    });
    expect(anchorHeroImage.success).toBe(false);
    if (!anchorHeroImage.success) {
      expect(anchorHeroImage.error).toContain("hero.heroImage.src:");
    }

    // statMetricSchema.icon rejects #anchor
    const anchorMetricIcon = validateTemplateSections("home", {
      ...baseHome,
      results: {
        ...(baseHome.results as Record<string, unknown>),
        metrics: [{ label: "Projects", value: 120, icon: "#metric-icon" }],
      },
    });
    expect(anchorMetricIcon.success).toBe(false);
    if (!anchorMetricIcon.success) {
      expect(anchorMetricIcon.error).toContain("results.metrics.0.icon:");
    }

    // homeSectionsSchema.coreServices.items[].href rejects javascript:
    const jsServiceHref = validateTemplateSections("home", {
      ...baseHome,
      coreServices: {
        ...(baseHome.coreServices as Record<string, unknown>),
        items: [
          {
            slug: "web-design",
            title: "Web Design",
            description: "Pixel-perfect interfaces.",
            image: img,
            href: "javascript:alert(1)",
          },
        ],
      },
    });
    expect(jsServiceHref.success).toBe(false);
    if (!jsServiceHref.success) {
      expect(jsServiceHref.error).toContain("coreServices.items.0.href:");
    }

    // aboutUsSectionsSchema.missionVision.mission.icon rejects #anchor
    const anchorMissionIcon = validateTemplateSections("about-us", {
      ...baseAbout,
      missionVision: {
        mission: {
          title: "Mission",
          description: "Deliver craft.",
          icon: "#mission-icon",
        },
        vision: { title: "Vision", description: "Global impact." },
      },
    });
    expect(anchorMissionIcon.success).toBe(false);
    if (!anchorMissionIcon.success) {
      expect(anchorMissionIcon.error).toContain("missionVision.mission.icon:");
    }

    // contactUsSectionsSchema.globalReach.locations[].flag rejects #anchor
    const anchorLocationFlag = validateTemplateSections("contact-us", {
      ...baseContact,
      globalReach: {
        ...(baseContact.globalReach as Record<string, unknown>),
        locations: [{ country: "USA", city: "Austin", flag: "#us-flag" }],
      },
    });
    expect(anchorLocationFlag.success).toBe(false);
    if (!anchorLocationFlag.success) {
      expect(anchorLocationFlag.error).toContain(
        "globalReach.locations.0.flag:"
      );
    }
  });

  it("rejects unsafe #anchor and javascript:/data: URIs on tightened service-template URL/asset fields", () => {
    const baseWebDesign = validPayloadsByKey["web-design"] as Record<
      string,
      unknown
    >;

    // 1. testimonials.items[].avatar rejects #anchor, javascript:, data:
    for (const badAvatar of [
      "#avatar",
      "javascript:alert(1)",
      "data:image/png;base64,abc",
    ]) {
      const res = validateTemplateSections("web-design", {
        ...baseWebDesign,
        testimonials: {
          title: "Testimonials",
          items: [
            {
              quote: "Great partner.",
              authorName: "Samira Lee",
              avatar: badAvatar,
            },
          ],
        },
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error).toContain("testimonials.items.0.avatar:");
      }
    }

    // 2. stepProcess.hoverBg rejects #anchor, javascript:, data:
    for (const badHoverBg of [
      "#hover-bg",
      "javascript:alert(1)",
      "data:image/svg+xml,<svg/>",
    ]) {
      const res = validateTemplateSections("web-design", {
        ...baseWebDesign,
        stepProcess: {
          ...(baseWebDesign.stepProcess as Record<string, unknown>),
          hoverBg: badHoverBg,
        },
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error).toContain("stepProcess.hoverBg:");
      }
    }

    // 3. recentProjects.projects[].href rejects javascript: and data: (while allowing #anchor)
    for (const badHref of [
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
    ]) {
      const res = validateTemplateSections("web-design", {
        ...baseWebDesign,
        recentProjects: {
          title: "Recent Projects",
          projects: [{ title: "Fintech App", image: img, href: badHref }],
        },
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error).toContain("recentProjects.projects.0.href:");
      }
    }

    // 4. comparisonTable.logo rejects #anchor, javascript:, data:
    for (const badLogo of [
      "#logo",
      "javascript:alert(1)",
      "data:image/png;base64,abc",
    ]) {
      const res = validateTemplateSections("web-design", {
        ...baseWebDesign,
        comparisonTable: {
          ...(baseWebDesign.comparisonTable as Record<string, unknown>),
          logo: badLogo,
        },
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error).toContain("comparisonTable.logo:");
      }
    }

    // 5. testimonials.ratingImage rejects #anchor, javascript:, data:
    for (const badRatingImg of [
      "#stars",
      "javascript:alert(1)",
      "data:image/png;base64,abc",
    ]) {
      const res = validateTemplateSections("web-design", {
        ...baseWebDesign,
        testimonials: {
          ...(baseWebDesign.testimonials as Record<string, unknown>),
          ratingImage: badRatingImg,
        },
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error).toContain("testimonials.ratingImage:");
      }
    }
  });

  it("rejects '//evil.com' and '/foo/bar' in blogs.items[].slug on both web-design and digital-marketing", () => {
    for (const templateKey of ["web-design", "digital-marketing"] as const) {
      const base = validPayloadsByKey[templateKey] as Record<string, unknown>;
      for (const badSlug of ["//evil.com", "/foo/bar"]) {
        const res = validateTemplateSections(templateKey, {
          ...base,
          blogs: {
            title: "Related Blogs",
            items: [
              {
                slug: badSlug,
                title: "Unsafe Blog Link",
                image: img,
              },
            ],
          },
        });
        expect(res.success).toBe(false);
        if (!res.success) {
          expect(res.error).toContain("blogs.items.0.slug:");
        }
      }
    }
  });

  it("validates optional coreServices.items[].features on home template", () => {
    const baseHome = validPayloadsByKey.home as Record<string, unknown>;
    const baseCoreServices = baseHome.coreServices as {
      title: string;
      items: Array<Record<string, unknown>>;
    };

    const withFeatures = validateTemplateSections("home", {
      ...baseHome,
      coreServices: {
        ...baseCoreServices,
        items: [
          {
            ...baseCoreServices.items[0],
            features: ["  Custom UI  ", "Responsive layout"],
          },
        ],
      },
    });
    expect(withFeatures.success).toBe(true);
    if (withFeatures.success) {
      const parsed = withFeatures.data as {
        coreServices: { items: Array<{ features?: string[] }> };
      };
      expect(parsed.coreServices.items[0].features).toEqual([
        "Custom UI",
        "Responsive layout",
      ]);
    }

    const withEmptyFeatures = validateTemplateSections("home", {
      ...baseHome,
      coreServices: {
        ...baseCoreServices,
        items: [
          {
            ...baseCoreServices.items[0],
            features: [],
          },
        ],
      },
    });
    expect(withEmptyFeatures.success).toBe(true);

    const withBlankFeature = validateTemplateSections("home", {
      ...baseHome,
      coreServices: {
        ...baseCoreServices,
        items: [
          {
            ...baseCoreServices.items[0],
            features: ["Valid bullet", "   "],
          },
        ],
      },
    });
    expect(withBlankFeature.success).toBe(false);
    if (!withBlankFeature.success) {
      expect(withBlankFeature.error).toContain("coreServices.items.0.features.1:");
    }
  });
});
