import type { ServiceTemplateKey } from "../validation/templates";
import { SEED_PRICING_PLANS } from "./pricing";

/**
 * Pure TypeScript ServiceTemplate and Service seed data for the 3 canonical services.
 */

export interface SeedServiceTemplate {
  key: ServiceTemplateKey;
  name: string;
  description: string;
  fieldSchema: Record<string, unknown>;
  defaultSections: Record<string, unknown>;
}

export interface SeedService {
  slug: string;
  title: string;
  shortDescription: string;
  templateKey: ServiceTemplateKey;
  status: "PUBLISHED";
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
  heroImageUrl: string;
  sections: Record<string, unknown>;
}

const CANONICAL_TIERS = SEED_PRICING_PLANS.map((p) => ({
  slug: p.slug,
  name: p.name,
  badge: p.badge,
  description: p.description,
  priceDisplay: p.priceDisplay,
  billingLabel: p.billingLabel,
  features: p.features,
  ctaLabel: p.ctaLabel,
  ctaHref: p.ctaHref,
  isHighlighted: p.isHighlighted,
}));

const DIGITAL_MARKETING_TIERS = [
  {
    slug: "starter",
    name: "Starter Growth",
    badge: null,
    description: "Essential SEO and foundational campaign setup for emerging local businesses.",
    priceDisplay: "$199",
    billingLabel: "/month",
    features: [
      "Technical SEO Audit",
      "Google Business Profile Optimization",
      "Monthly Keyword Tracking",
      "Monthly Performance Summary",
    ],
    ctaLabel: "Get Starter Growth",
    ctaHref: "/contact-us",
    isHighlighted: false,
  },
  {
    slug: "growth",
    name: "Growth Accelerator",
    badge: "Most Popular",
    description: "Multi channel acquisition combining SEO, content, and paid search management.",
    priceDisplay: "$499+",
    billingLabel: "/month",
    features: [
      "Everything in Starter Growth",
      "Targeted PPC Campaign Management",
      "Landing Page Conversion Optimization",
      "Bi-Weekly Analytics Reporting",
    ],
    ctaLabel: "Get Growth Accelerator",
    ctaHref: "/contact-us",
    isHighlighted: true,
  },
  {
    slug: "scale",
    name: "Full Funnel Scale",
    badge: null,
    description: "Aggressive organic and paid acquisition tailored for scaling brands.",
    priceDisplay: "$899+",
    billingLabel: "/month",
    features: [
      "Everything in Growth Accelerator",
      "Full Funnel Retargeting & Paid Social",
      "Dedicated Content & Link Building",
      "Weekly Executive Growth Reviews",
    ],
    ctaLabel: "Get Full Funnel Scale",
    ctaHref: "/contact-us",
    isHighlighted: false,
  },
];

const WEB_DESIGN_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Custom Web Design",
    title: "Conversion Focused Web Design Built for Growth",
    subtitle:
      "Stand out with bespoke UI/UX, mobile-first responsiveness, and clean visual storytelling crafted around your customers.",
    cta: { label: "Start Your Design", href: "/contact-us" },
    heroImage: {
      src: "/seed-assets/services/web-design/hero/image.png",
      alt: "Web design showcase",
    },
    arcImage: {
      src: "/seed-assets/services/web-design/hero/hero-arc.png",
      alt: "Decorative hero arc",
    },
    badges: [
      { src: "/seed-assets/services/web-design/hero/Badges/Badge_01.png", alt: "Award 1" },
      { src: "/seed-assets/services/web-design/hero/Badges/Badge_02.png", alt: "Award 2" },
      { src: "/seed-assets/services/web-design/hero/Badges/Badge_03.png", alt: "Award 3" },
      { src: "/seed-assets/services/web-design/hero/Badges/Badge_04.png", alt: "Award 4" },
    ],
  },
  whyChooseUs: {
    title: "Why Choose Weezard for Web Design",
    bannerImage: {
      src: "/seed-assets/services/web-design/why-choose-us/why-choose-banner.png",
      alt: "Why choose Weezard web design",
    },
    items: [
      { title: "Brand Aligned Visuals", description: "Original layouts crafted specifically around your audience." },
      { title: "Responsive Across Devices", description: "Pixel-accurate execution from mobile to 4K displays." },
      { title: "Conversion Architecture", description: "Clear calls to action and frictionless user journeys." },
    ],
  },
  stepProcess: {
    title: "Our 4 Step Web Design Process",
    hoverBg: "/seed-assets/services/web-design/case-study/case_study_photo_0.jpg",
    steps: [
      { step: 1, title: "Brand Discovery", description: "Audit your brand, competitors, and target buyers." },
      { step: 2, title: "Wireframing", description: "Map key user flows and conversion hierarchy." },
      { step: 3, title: "High Fidelity UI", description: "Design polished desktop and mobile screens in Figma." },
      { step: 4, title: "Handoff & Launch", description: "Prepare production tokens and responsive builds." },
    ],
  },
  recentProjects: {
    title: "Our Recent Web Design Projects",
    projects: [
      {
        title: "Luxury Car Showcase",
        category: "Website Design",
        image: { src: "/seed-assets/services/web-design/recent-projects/project-car-showcase.png", alt: "Car showcase project" },
      },
      {
        title: "Pixel Phone Launch Experience",
        category: "Product UI",
        image: { src: "/seed-assets/services/web-design/recent-projects/project-pixel-phone.png", alt: "Pixel phone project" },
      },
      {
        title: "iPad Pro Studio Platform",
        category: "Interactive Design",
        image: { src: "/seed-assets/services/web-design/recent-projects/project-ipad-pro.png", alt: "iPad Pro project" },
      },
      {
        title: "VR World Interactive",
        category: "3D Web Experience",
        image: { src: "/seed-assets/services/web-design/recent-projects/project-vr-world.png", alt: "VR world project" },
      },
    ],
  },
  packageBreakdown: {
    title: "What Every Design Package Includes",
    items: [
      { title: "Figma Source Files", description: "Organized design system components and tokens." },
      { title: "Mobile & Tablet Views", description: "Dedicated breakpoints for every screen size." },
      { title: "SEO Ready Structure", description: "Accessible heading hierarchy and fast asset sizing." },
    ],
  },
  pricing: {
    title: "Web Design Pricing",
    subtitle: "Clear packages tailored to your business stage.",
    tiers: CANONICAL_TIERS,
  },
  comparisonTable: {
    title: "How Weezard Compares",
    logo: "/seed-assets/services/web-design/compare-table/weezard-white-logo.png",
    rows: [
      { feature: "Custom Figma UI/UX", weezard: true, freelancer: false, agency: true },
      { feature: "Transparent Fixed Pricing", weezard: true, freelancer: true, agency: false },
      { feature: "Dedicated Post-Launch Support", weezard: true, freelancer: false, agency: true },
    ],
  },
  caseStudy: {
    title: "Featured Web Design Case Study",
    items: [
      {
        slug: "finance-management-app",
        title: "SaaS & FinTech Redesign",
        category: "Website Design",
        summary: "Lifted trial signups by 64% through clearer onboarding and interactive pricing tours.",
        image: {
          src: "/seed-assets/services/web-design/case-study/case_study_photo_0.jpg",
          alt: "Web design case study",
        },
        metrics: ["+64% Signups", "48% Lower Bounce Rate"],
      },
    ],
  },
  testimonials: {
    title: "Client Feedback on Our Design Work",
    ratingImage: "/seed-assets/services/web-design/testimonials/rating_bubble_stars.png",
    items: [
      {
        quote: "Weezard turned our vision into a clean, memorable website our customers love.",
        authorName: "Giana Schleifer",
        authorRole: "Founder",
        companyName: "Bloom Studio",
        avatar: "/seed-assets/services/web-design/testimonials/client_giana.png",
        rating: 5,
      },
      {
        quote: "Thoughtful UX and quick turnaround on every revision.",
        authorName: "Katie Vance",
        authorRole: "Marketing Lead",
        companyName: "VeraCare",
        avatar: "/seed-assets/services/web-design/testimonials/client_katie.png",
        rating: 5,
      },
    ],
  },
  blogs: {
    title: "Related Web Design Guides",
    items: [
      {
        slug: "is-graphic-design-hard",
        title: "Is Graphic Design Hard? The Design Career Guide",
        image: { src: "/seed-assets/services/web-design/blogs/blog_1.jpg", alt: "Design guide 1" },
      },
      {
        slug: "visual-hierarchy-rules-every-designer-must-know",
        title: "Mastering Visual Hierarchy for Higher Conversions",
        image: { src: "/seed-assets/services/web-design/blogs/blog_2.jpg", alt: "Design guide 2" },
      },
      {
        slug: "mobile-first-design-checklist",
        title: "Mobile-First Design Checklist for Modern Brands",
        image: { src: "/seed-assets/services/web-design/blogs/blog_3.jpg", alt: "Design guide 3" },
      },
    ],
  },
  ctaForm: {
    title: "Request Your Custom Design Proposal",
    subtitle: "Share your goals and get a tailored design roadmap.",
    image: {
      src: "/seed-assets/services/web-design/cta-form/cta_consultation.webp",
      alt: "Consultation booking preview",
    },
  },
  faqs: {
    title: "Web Design FAQs",
    items: [
      {
        question: "How many design revisions are included?",
        answer: "Growth includes up to 3 revision rounds and Scale includes unlimited revisions during the design phase.",
      },
      {
        question: "Do you redesign existing websites?",
        answer: "Yes, we modernize outdated sites while preserving your SEO equity.",
      },
    ],
  },
  conclusion: {
    title: "Ready for a Website That Stands Out?",
    description: "Partner with Weezard for clean, conversion focused web design.",
    cta: { label: "Get Started", href: "/contact-us" },
  },
};

const WEB_DEVELOPMENT_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Custom Web Development",
    title: "Fast, Scalable Web Development Engineered for Growth",
    subtitle:
      "We build modern Next.js websites, ecommerce storefronts, and custom web applications with 95+ Lighthouse performance.",
    cta: { label: "Start Building", href: "/contact-us" },
    images: [
      { src: "/seed-assets/services/web-development/hero/laptop.webp", alt: "Web development laptop showcase" },
      { src: "/seed-assets/services/web-development/hero/left-showcase.webp", alt: "Frontend architecture preview" },
      { src: "/seed-assets/services/web-development/hero/right-illustration-figma.png", alt: "Design to code illustration" },
    ],
  },
  features: {
    title: "Engineering Capabilities",
    items: [
      { title: "Next.js & React Architecture", description: "Server rendered speed and seamless client interactivity." },
      { title: "CMS & Database Integrations", description: "Manage pages, blogs, and leads cleanly from your admin." },
      { title: "Core Web Vitals Optimization", description: "Sub-second page transitions and green Lighthouse scores." },
      { title: "Security & Accessibility", description: "Hardened inputs, HTTPS, and WCAG friendly semantics." },
    ],
  },
  stepProcess: {
    title: "Our Development Workflow",
    steps: [
      { step: 1, title: "Technical Architecture", description: "Define data models, routes, and performance targets." },
      { step: 2, title: "Frontend & API Build", description: "Modular components wired to typed backend endpoints." },
      { step: 3, title: "QA & Speed Testing", description: "Cross browser testing and Core Web Vitals tuning." },
      { step: 4, title: "Deployment & Handoff", description: "Zero downtime launch with documentation and support." },
    ],
  },
  pricing: {
    title: "Web Development Packages",
    subtitle: "Predictable pricing for websites and custom builds.",
    tiers: CANONICAL_TIERS,
  },
  caseStudies: {
    title: "Web Development Case Studies",
    items: [
      {
        slug: "finance-management-app",
        title: "Legacy Portal Migration to Next.js",
        category: "Web Development",
        summary: "Improved Lighthouse performance from 42 to 98 and cut support tickets.",
        image: { src: "/services/web-development/projects/project-1.jpg", alt: "Next.js migration project" },
        metrics: ["98 Lighthouse", "2.4x Faster Load"],
      },
    ],
  },
  testimonials: {
    title: "What Engineering & Product Leads Say",
    items: [
      {
        quote: "Clean code, thorough QA, and proactive recommendations throughout our rebuild.",
        authorName: "Marcus Vance",
        authorRole: "Operations Director",
        companyName: "FinEdge",
        avatar: "/services/web-development/testimonials/testimonial-photo.jpg",
        rating: 5,
      },
    ],
  },
  ctaBanner: {
    title: "Need a Reliable Engineering Partner?",
    description: "Let us scope your next web build or performance overhaul.",
    cta: { label: "Book Technical Call", href: "/contact-us" },
  },
  faqs: {
    title: "Web Development FAQs",
    items: [
      {
        question: "Which tech stack do you specialize in?",
        answer: "We specialize in Next.js, TypeScript, React, Tailwind CSS, PostgreSQL, and Prisma.",
      },
      {
        question: "Can you integrate third party APIs and payments?",
        answer: "Yes, we integrate Stripe, CRMs, analytics, and custom REST or GraphQL APIs.",
      },
    ],
  },
  conclusion: {
    title: "Build Fast, Scale Confidently",
    description: "Launch a rock-solid web platform with Weezard.",
    cta: { label: "Start Your Project", href: "/contact-us" },
  },
};

const DIGITAL_MARKETING_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Digital Marketing",
    title: "Data Driven Digital Marketing That Multiplies Pipeline",
    subtitle:
      "Turn search intent and paid media into predictable qualified leads with transparent weekly reporting.",
    cta: { label: "Grow Your Traffic", href: "/contact-us" },
    images: [
      { src: "/services/digital-marketing/hero/hero-banner.png", alt: "Digital marketing campaign growth" },
    ],
  },
  features: {
    title: "Growth Channels We Manage",
    items: [
      { title: "Technical & Content SEO", description: "Rank for high-intent keywords that bring ready buyers." },
      { title: "Paid Search & Social (PPC)", description: "Maximize ROAS with tightly targeted ad groups." },
      { title: "Conversion Rate Optimization", description: "Turn existing traffic into booked consultations." },
      { title: "Transparent Attribution", description: "Weekly dashboards tying spend directly to revenue." },
    ],
  },
  stepProcess: {
    title: "Our Marketing Execution Process",
    steps: [
      { step: 1, title: "Channel & Funnel Audit", description: "Identify quick wins and wasted spend." },
      { step: 2, title: "Keyword & Audience Targeting", description: "Prioritize high-intent buyer segments." },
      { step: 3, title: "Campaign Launch", description: "Ship ad creative, landing pages, and tracking." },
      { step: 4, title: "Weekly Optimization", description: "Scale winners and cut underperforming bids." },
    ],
  },
  strategySteps: {
    title: "Full Funnel Growth Strategy",
    steps: [
      { step: 1, title: "Attract", description: "Capture high-intent search and social demand." },
      { step: 2, title: "Engage", description: "Educate visitors with high clarity landing pages." },
      { step: 3, title: "Convert", description: "Drive qualified leads into your sales calendar." },
    ],
  },
  pricing: {
    title: "Digital Marketing Packages",
    subtitle: "Scalable retainers built around measurable ROI.",
    tiers: DIGITAL_MARKETING_TIERS,
  },
  comparisonTable: {
    title: "Digital Marketing Comparison",
    rows: [
      { feature: "Weekly Performance Reporting", weezard: true, freelancer: false, agency: true },
      { feature: "Dedicated Landing Page Tests", weezard: true, freelancer: false, agency: false },
      { feature: "No Long Term Lock-In", weezard: true, freelancer: true, agency: false },
    ],
  },
  caseStudies: {
    title: "Marketing Case Studies",
    tabs: [
      {
        tab: "SEO",
        items: [
          {
            title: "Harbor Logistics Organic Overhaul",
            category: "SEO",
            summary: "Pushed 18 core keywords into top 3 positions and cut CAC by 40%.",
            metrics: ["18 Top-3 Keywords", "-40% CAC"],
          },
        ],
      },
      {
        tab: "Paid Ads",
        items: [
          {
            title: "Craftly Lead Funnel",
            category: "Digital Marketing",
            summary: "Doubled qualified inbound leads in 60 days through search + landing page tests.",
            metrics: ["2x Qualified Leads", "60 Days"],
          },
        ],
      },
    ],
  },
  testimonials: {
    title: "Client Growth Stories",
    items: [
      {
        quote: "Every dollar of ad spend now tracks directly to pipeline growth.",
        authorName: "Clara Jensen",
        authorRole: "Co-Founder",
        companyName: "BrightPath",
        avatar: "/services/digital-marketing/testimonials/avatar-1.png",
        rating: 5,
      },
      {
        quote: "Our qualified inbound leads doubled in just sixty days after launch.",
        authorName: "Elena Rostova",
        authorRole: "Marketing Lead",
        companyName: "Craftly",
        avatar: "/services/digital-marketing/testimonials/avatar-2.png",
        rating: 5,
      },
    ],
  },
  blogs: {
    title: "Marketing Playbooks",
    items: [
      {
        slug: "what-does-ppc-stand-for",
        title: "What Does PPC Stand For In Marketing? How To Do PPC?",
        image: { src: "/seed-assets/blog/cards/blog_0.webp", alt: "PPC guide" },
      },
      {
        slug: "organic-seo-content-flywheel",
        title: "Building an Organic SEO Flywheel",
        image: { src: "/seed-assets/blog/cards/blog_1.webp", alt: "SEO flywheel guide" },
      },
    ],
  },
  ctaBanner: {
    title: "Ready to Scale Your Acquisition?",
    description: "Get a free audit of your SEO and paid media funnel.",
    cta: { label: "Request Free Audit", href: "/contact-us" },
  },
  ctaForm: {
    title: "Book Your Growth Strategy Call",
    subtitle: "Tell us your monthly lead goals and we will map a clear plan.",
  },
  faqs: {
    title: "Digital Marketing FAQs",
    items: [
      {
        question: "How soon can we see results from PPC vs SEO?",
        answer: "PPC campaigns can drive targeted leads in the first week, while organic SEO compounds over 60 to 120 days.",
      },
      {
        question: "Do you require long-term contracts?",
        answer: "No. Our marketing retainers operate month to month based on performance.",
      },
    ],
  },
  conclusion: {
    title: "Turn Clicks Into Customers",
    description: "Partner with Weezard to build a predictable digital growth engine.",
    cta: { label: "Start Growing", href: "/contact-us" },
  },
};

export const SEED_SERVICE_TEMPLATES: SeedServiceTemplate[] = [
  {
    key: "web-design",
    name: "Web Design Service Template",
    description: "Full service layout with hero, why choose us, 4-step process, recent projects, package breakdown, pricing, comparison table, case study, testimonials, blogs, CTA form, and FAQs.",
    fieldSchema: { sections: Object.keys(WEB_DESIGN_SECTIONS) },
    defaultSections: WEB_DESIGN_SECTIONS,
  },
  {
    key: "web-development",
    name: "Web Development Service Template",
    description: "Engineering service layout with hero, features, process, pricing, case studies, testimonials, CTA banner, FAQs, and conclusion.",
    fieldSchema: { sections: Object.keys(WEB_DEVELOPMENT_SECTIONS) },
    defaultSections: WEB_DEVELOPMENT_SECTIONS,
  },
  {
    key: "digital-marketing",
    name: "Digital Marketing Service Template",
    description: "Growth marketing service layout with hero, features, process, strategy steps, pricing overrides, comparison, tabbed case studies, testimonials, blogs, and FAQs.",
    fieldSchema: { sections: Object.keys(DIGITAL_MARKETING_SECTIONS) },
    defaultSections: DIGITAL_MARKETING_SECTIONS,
  },
];

export const SEED_SERVICES: SeedService[] = [
  {
    slug: "web-design",
    title: "Web Design",
    shortDescription:
      "Conversion focused UI/UX and responsive website design tailored to grow your brand.",
    templateKey: "web-design",
    status: "PUBLISHED",
    sortOrder: 0,
    seoTitle: "Web Design Services | Custom Responsive Websites | Weezard",
    seoDescription:
      "Custom website design packages starting at $99. Mobile-ready, SEO friendly, and built to convert.",
    heroImageUrl: "/seed-assets/services/web-design/hero/image.png",
    sections: WEB_DESIGN_SECTIONS,
  },
  {
    slug: "web-development",
    title: "Web Development",
    shortDescription:
      "Fast, scalable Next.js websites and custom web applications built with clean engineering.",
    templateKey: "web-development",
    status: "PUBLISHED",
    sortOrder: 1,
    seoTitle: "Web Development Services | Next.js & Custom Apps | Weezard",
    seoDescription:
      "Scalable web development services using Next.js, TypeScript, and PostgreSQL for 95+ Lighthouse speed.",
    heroImageUrl: "/seed-assets/services/web-development/hero/laptop.webp",
    sections: WEB_DEVELOPMENT_SECTIONS,
  },
  {
    slug: "digital-marketing",
    title: "Digital Marketing",
    shortDescription:
      "ROI focused SEO, paid search, and conversion funnels that turn clicks into qualified leads.",
    templateKey: "digital-marketing",
    status: "PUBLISHED",
    sortOrder: 2,
    seoTitle: "Digital Marketing Services | SEO & PPC Management | Weezard",
    seoDescription:
      "Affordable SEO and PPC marketing packages starting at $199/mo for small and growing businesses.",
    heroImageUrl: "/services/digital-marketing/hero/hero-banner.png",
    sections: DIGITAL_MARKETING_SECTIONS,
  },
];
