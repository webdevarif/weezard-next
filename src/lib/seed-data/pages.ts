import type { PageTemplateKey } from "../validation/templates";
import { CANONICAL_PRICING_TIER_SUMMARIES } from "./pricing";

/**
 * Pure TypeScript PageTemplate and Page seed data for all 8 marketing/overview pages.
 */

export interface SeedPageTemplate {
  key: PageTemplateKey;
  name: string;
  description: string;
  fieldSchema: Record<string, unknown>;
  defaultSections: Record<string, unknown>;
}

export interface SeedPage {
  slug: string;
  title: string;
  templateKey: PageTemplateKey;
  status: "PUBLISHED";
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  sections: Record<string, unknown>;
}

const HOME_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Your Trusted Web & Growth Partner",
    headline: "Websites Built to Grow Your Business",
    highlightedWord: "Grow",
    subheadline:
      "We design, build, and scale high-converting websites for small businesses and ambitious brands without agency bloat.",
    primaryCta: { label: "Get Started", href: "/contact-us" },
    secondaryCta: { label: "View Pricing", href: "/pricing" },
    heroImage: {
      src: "/seed-assets/home/hero-banner/man-with-laptop.png",
      alt: "Founder working with laptop on modern web project",
    },
    badges: [
      { src: "/seed-assets/home/hero-banner/Badges/Badge_01.png", alt: "Top Rated Agency Badge 1" },
      { src: "/seed-assets/home/hero-banner/Badges/Badge_02.png", alt: "Verified Partner Badge 2" },
      { src: "/seed-assets/home/hero-banner/Badges/Badge_03.png", alt: "Design Excellence Badge 3" },
      { src: "/seed-assets/home/hero-banner/Badges/Badge_04.png", alt: "Client Choice Badge 4" },
    ],
    floatingMetrics: [
      { label: "Years Experience", value: "8+" },
      { label: "Successful Projects", value: "250+" },
    ],
  },
  results: {
    badge: "Proven Impact",
    title: "Results That Speak in Numbers",
    description:
      "Every pixel and line of code is built to drive measurable traffic, leads, and revenue.",
    bannerImage: {
      src: "/seed-assets/home/results-number/banner.png",
      alt: "Client growth analytics dashboard preview",
    },
    metrics: [
      { label: "Projects Delivered", value: "250+" },
      { label: "Client Satisfaction", value: "98%" },
      { label: "Average Conversion Lift", value: "3.2x" },
      { label: "Countries Served", value: "14+" },
    ],
  },
  coreServices: {
    title: "Our Core Services",
    subtitle: "Everything you need to launch, stand out, and scale online.",
    items: [
      {
        slug: "web-design",
        title: "Web Design",
        description:
          "Conversion focused UI/UX and responsive layouts tailored to your brand.",
        image: {
          src: "/seed-assets/core-services/web-design.png",
          alt: "Web design showcase",
        },
        href: "/services/web-design",
        features: [
          "Custom-made UI/UX to reflect your brand’s identity.",
          "Responsive layouts that work on every screen.",
          "Conversion-driven design principles to increase engagement.",
          "Figma to live prototype support.",
          "Fast delivery with pixel-perfect precision",
          "White-label delivery under your brand",
        ],
      },
      {
        slug: "web-development",
        title: "Web Development",
        description:
          "Fast, scalable websites and web applications engineered for performance.",
        image: {
          src: "/seed-assets/core-services/web-development.png",
          alt: "Web development showcase",
        },
        href: "/services/web-development",
        features: [
          "Built for speed, scalability, and security",
          "Expert in WordPress, Shopify, Webflow, and custom stacks",
          "Frontend & backend dev with clean, maintainable code",
          "E-commerce, landing pages, and full-site builds",
          "Ongoing support and maintenance options",
          "Delivered fully managed and on-brand",
        ],
      },
      {
        slug: "digital-marketing",
        title: "Digital Marketing",
        description:
          "Search engine optimization, paid campaigns, and growth funnels that convert.",
        image: {
          src: "/seed-assets/core-services/digital-marketing.png",
          alt: "Digital marketing showcase",
        },
        href: "/services/digital-marketing",
        features: [
          "Targeted SEO to rank higher and reach the right audience",
          "Keyword research and crawling strategies for organic visibility",
          "Social media management & content strategy",
          "Monthly reporting with real results",
          "Email marketing & automation setup",
          "Google Search Console & Analytics setup + optimization",
        ],
      },
    ],
  },
  portfolio: {
    title: "Selected Client Work",
    subtitle: "Recent websites, apps, and brand experiences crafted by Weezard.",
    cta: { label: "Explore All Projects", href: "/portfolio" },
    banners: [
      { src: "/seed-assets/home/portfolio/banner-1.jpg", alt: "Portfolio showcase 1" },
      { src: "/seed-assets/home/portfolio/banner-2.jpg", alt: "Portfolio showcase 2" },
      { src: "/seed-assets/home/portfolio/banner-3.jpg", alt: "Portfolio showcase 3" },
      { src: "/seed-assets/home/portfolio/banner-4.jpg", alt: "Portfolio showcase 4" },
    ],
  },
  testimonials: {
    title: "Trusted by Growing Teams",
    subtitle: "What business owners say after launching with Weezard.",
    cta: { label: "Read All Reviews", href: "/reviews" },
  },
  workProcess: {
    title: "How We Work",
    subtitle: "A clear four step process from discovery to launch and growth.",
    steps: [
      { step: 1, title: "Discovery & Strategy", description: "We align on goals, audience, and measurable outcomes." },
      { step: 2, title: "Design & Prototype", description: "Interactive layouts crafted for clarity and conversion." },
      { step: 3, title: "Build & Optimize", description: "Clean engineering with SEO, speed, and mobile polish." },
      { step: 4, title: "Launch & Support", description: "Smooth rollout backed by ongoing monitoring and updates." },
    ],
  },
  pricing: {
    title: "Simple, Transparent Pricing",
    subtitle: "Packages designed for small businesses and scaling teams.",
    tiers: CANONICAL_PRICING_TIER_SUMMARIES,
  },
  blogs: {
    title: "Latest Insights & Guides",
    subtitle: "Actionable articles on design, development, and digital growth.",
    cta: { label: "View All Articles", href: "/blog" },
    teaserSlugs: [
      "what-does-ppc-stand-for",
      "how-to-increase-brand-awareness",
      "nextjs-app-router-best-practices",
    ],
  },
  faqs: {
    title: "Frequently Asked Questions",
    subtitle: "Everything you need to know before starting your project.",
    categories: ["General", "Web Design", "Web Development", "Pricing", "Support"],
    items: [
      {
        category: "General",
        question: "How long does a typical website project take?",
        answer: "Most small business websites launch within 2 to 4 weeks depending on scope and content readiness.",
      },
      {
        category: "Pricing",
        question: "Are there any hidden fees in your packages?",
        answer: "No. Every package clearly outlines deliverables, revisions, and post-launch support upfront.",
      },
      {
        category: "Support",
        question: "Do I own 100% of my website after launch?",
        answer: "Yes, you retain full ownership of your domain, code, content, and design assets.",
      },
    ],
  },
  ctaVision: {
    title: "Ready to Bring Your Vision Online?",
    description: "Book a free consultation and get a clear roadmap tailored to your business goals.",
    cta: { label: "Book Free Consultation", href: "/contact-us" },
  },
};

const ABOUT_US_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "About Weezard",
    title: "We Build Digital Experiences That Earn Trust",
    description:
      "Weezard is a dedicated web design, development, and growth studio helping small businesses punch above their weight online.",
    cta: { label: "Work With Us", href: "/contact-us" },
    images: [
      { src: "/seed-assets/about-us/banner-1.jpg", alt: "Weezard team collaboration" },
      { src: "/seed-assets/about-us/banner-2.jpg", alt: "Design and engineering session" },
    ],
  },
  counter: {
    metrics: [
      { label: "Years in Business", value: "8+" },
      { label: "Websites Launched", value: "250+" },
      { label: "Client Retention", value: "94%" },
    ],
  },
  missionVision: {
    mission: {
      title: "Our Mission",
      description: "Make high performing design and web engineering accessible to every ambitious business.",
      icon: "/seed-assets/about-us/mission-vision/mission-icon.png",
    },
    vision: {
      title: "Our Vision",
      description: "Become the most reliable long term digital partner for growing brands worldwide.",
      icon: "/seed-assets/about-us/mission-vision/vision-icon.png",
    },
  },
  whyChooseUs: {
    title: "Why Businesses Choose Weezard",
    items: [
      { title: "Process Driven Execution", description: "Predictable sprints, clear milestones, and zero guesswork." },
      { title: "Conversion First Design", description: "Every section is structured to guide visitors toward action." },
      { title: "Full Stack Ownership", description: "Strategy, UI/UX, engineering, and SEO under one roof." },
    ],
  },
  ourApproach: {
    title: "Our Approach",
    steps: [
      { step: 1, title: "Listen First", description: "Understand your customers and competitive landscape." },
      { step: 2, title: "Design With Purpose", description: "Craft clean interfaces tailored to your brand." },
      { step: 3, title: "Measure & Refine", description: "Track real engagement and continuously improve." },
    ],
  },
  promoBanner: {
    title: "Ready to Upgrade Your Digital Presence?",
    description: "Let us audit your current site and share actionable recommendations.",
    cta: { label: "Get in Touch", href: "/contact-us" },
  },
  faqs: {
    title: "FAQs — About Weezard",
    items: [
      {
        question: "Why the name Weezard?",
        answer: "Weezard stands for wisdom, simplicity, and skill—delivering digital solutions that feel effortless.",
      },
      {
        question: "How do you manage projects remotely?",
        answer: "We run transparent weekly check-ins, shared previews, and dedicated communication channels.",
      },
    ],
  },
};

const CONTACT_US_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Contact Weezard",
    title: "Let’s Start a Conversation",
    description: "Tell us about your project, timeline, and goals. Our team responds within one business day.",
  },
  contactForm: {
    title: "Send Us a Message",
    subtitle: "Fill out the form below or reach us directly.",
    bannerImage: {
      src: "/seed-assets/contact-us/contact-form/conversation-banner.webp",
      alt: "Start a conversation with Weezard",
    },
    email: "hello@weezard.co",
    phone: "+1 (555) 234-5678",
    address: "Remote First · Serving US, Europe & Global Teams",
  },
  whyChooseUs: {
    title: "What Happens Next?",
    bannerImage: {
      src: "/seed-assets/contact-us/why-choose-us/why-choose-banner.webp",
      alt: "Dedicated project support",
    },
    items: [
      { title: "Fast Response", description: "Hear back from a senior strategist within 24 hours." },
      { title: "Tailored Roadmap", description: "Receive clear scope, timeline, and pricing options." },
      { title: "Zero Obligation", description: "Practical advice even before you commit to a package." },
    ],
  },
  globalReach: {
    title: "Global Reach, Local Care",
    description: "Collaborating across time zones with clients in North America and Europe.",
    mapImage: {
      src: "/seed-assets/contact-us/global-reach/world-map.webp",
      alt: "Global client coverage map",
    },
    locations: [
      {
        country: "Portugal",
        city: "Lisbon",
        flag: "/seed-assets/contact-us/global-reach/portugal-flag.png",
      },
    ],
  },
  teamConnect: {
    title: "Prefer a Quick Call?",
    description: "Book a 15 minute discovery call directly with our lead team.",
    bannerImage: {
      src: "/seed-assets/contact-us/team-connect/team-banner.webp",
      alt: "Weezard team ready to connect",
    },
    cta: { label: "Book Discovery Call", href: "/contact-us" },
  },
  promoBanner: {
    title: "Need an Estimate Today?",
    description: "Explore our transparent monthly and fixed project packages.",
    cta: { label: "View Pricing", href: "/pricing" },
  },
  faqs: {
    title: "Contact FAQs",
    items: [
      {
        question: "How fast will I get a reply?",
        answer: "We reply to all inquiries within one business day.",
      },
      {
        question: "Do you work with international clients?",
        answer: "Yes, we partner with businesses across the US, Europe, and worldwide.",
      },
    ],
  },
};

const PRICING_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Starting at just $99",
    title: "Affordable Packages for Small Businesses",
    subtitle:
      "No hidden costs, no cut corners. Just powerful, fully managed website solutions wrapped in affordable seo packages for small businesses. Whether you're just starting out or scaling up, our pricing plans are built to give you everything you need within your budget.",
    accentImage: {
      src: "/seed-assets/pricing/hero/hero-title-accent.png",
      alt: "Pricing highlight accent",
    },
    floatingImages: [
      { src: "/seed-assets/pricing/hero/hero-float-top-left.png", alt: "Pricing visual top left" },
      { src: "/seed-assets/pricing/hero/hero-float-top-right.png", alt: "Pricing visual top right" },
      { src: "/seed-assets/pricing/hero/hero-float-bottom-left.png", alt: "Pricing visual bottom left" },
      { src: "/seed-assets/pricing/hero/hero-float-bottom-right.png", alt: "Pricing visual bottom right" },
    ],
  },
  everyPackage: {
    title: "Every Plan Comes Fully Loaded",
    description:
      "At Weezard, we don’t believe in giving you “just enough.” Every package includes design, development, SEO basics, performance tracking, and post-launch support. The difference? Just how much and how far we go for you.",
    photo: {
      src: "/seed-assets/pricing/every-package/every-package-photo.webp",
      alt: "Included in every package",
    },
    priceTag: {
      src: "/seed-assets/pricing/every-package/price-tag-3d.png",
      alt: "3D price tag illustration",
    },
    items: [
      "Mobile-Friendly Design",
      "SEO Setup",
      "Performance Tracking",
      "Website Maintenance",
      "Dedicated Support",
      "Full Ownership of Your Site",
    ],
  },
  tiers: {
    title: "Choose the Plan That Fits Your Growth",
    subtitle:
      "From simple redesigns to complete eCommerce-ready websites, our plans can scale with any business. All packages include end-to-end service, expert guidance, and full transparency.",
    list: CANONICAL_PRICING_TIER_SUMMARIES,
  },
  comparisonTable: {
    title: "Side by Side Comparison of Our SEO Packages for Small Businesses",
    subtitle:
      "Understand what each package offers at a glance. This comparison helps you choose the plan that aligns best with your business needs and growth stage.",
    rows: [
      { feature: "Professional Redesign", weezard: true, freelancer: true, agency: true },
      { feature: "Custom Website Design", weezard: true, freelancer: false, agency: true },
      { feature: "Mobile-Ready Responsiveness", weezard: true, freelancer: true, agency: true },
      { feature: "Basic SEO Fix", weezard: false, freelancer: true, agency: false },
      { feature: "Advanced SEO Setup & Strategy", weezard: true, freelancer: false, agency: true },
      { feature: "eCommerce Setup", weezard: "Advanced", freelancer: false, agency: "Basic" },
      { feature: "Blog/News/Article Guidance", weezard: true, freelancer: false, agency: true },
      { feature: "Social Media Integration", weezard: true, freelancer: false, agency: true },
      { feature: "Digital Marketing Support", weezard: true, freelancer: false, agency: false },
      { feature: "Monthly Performance Reports", weezard: true, freelancer: false, agency: false },
      { feature: "Revision Rounds", weezard: "Unlimited", freelancer: "1", agency: "3" },
      { feature: "Support Duration", weezard: "1 Month 24/7 Premium", freelancer: "1 Month", agency: "1 Month Priority" },
    ],
  },
  ctaBanner: {
    title: "Not Sure What You Need? Let’s Talk",
    description:
      "Every business is unique, and your website should reflect that. Book a free consultation with our team where we’ll help you pick the perfect plan based on your goals.",
    cta: { label: "Book Free Consultation", href: "/contact-us" },
  },
  whyChoose: {
    title: "Weezard vs. The Rest: What Sets Us Apart",
    items: [
      { title: "Custom Design", description: "Tailored design compared with freelancers and traditional agencies." },
      { title: "SEO Optimization", description: "Built-in technical and on-page SEO across every package." },
      { title: "eCommerce Integration", description: "Seamless storefront and checkout setup ready to scale." },
      { title: "Dedicated Support", description: "Direct access to our team without agency delays." },
      { title: "Affordable Pricing", description: "Transparent package rates built for small business budgets." },
      { title: "Quick Turnaround", description: "Streamlined delivery without sacrificing quality." },
    ],
  },
  servicesHighlight: {
    title: "Beyond Websites: Comprehensive Digital Solutions",
    visual: {
      src: "/seed-assets/pricing/services-highlight/services-highlight-visual.webp",
      alt: "Services highlight visual",
    },
    items: [
      { title: "Brand Identity Design", description: "Crafting logos and brand materials that resonate." },
      { title: "Digital Marketing", description: "Strategies to increase your online visibility and reach." },
      { title: "Content Creation", description: "Engaging content to attract and retain your audience." },
      { title: "Website Maintenance", description: "Ongoing support to keep your site updated and secure." },
    ],
  },
  solutions: {
    title: "Built to Grow With You",
    subtitle:
      "Your needs evolve, and so should your website. That’s why our plans are flexible. Upgrade anytime, add new pages or features, or scale your support as your business grows.",
    items: [
      { title: "Startups", description: "Launch fast with high credibility." },
      { title: "Growing Brands", description: "Scale traffic, content, and ecommerce." },
    ],
  },
  customPlan: {
    title: "Want a Custom Plan?",
    description:
      "Have something unique in mind? We also build custom websites tailored to your specific needs. Integrate CRM integrations, or advanced UI features seamlessly. Let’s talk about your idea and turn it into a live, working product.",
    cta: { label: "Request a Custom Quote", href: "/contact-us" },
  },
  readyToBuild: {
    title: "Ready to Build Your New Website?",
    description: "Kick off your project this week with our dedicated onboarding team.",
    cta: { label: "Start Now", href: "/contact-us" },
    bannerImage: {
      src: "/seed-assets/pricing/ready-to-build/ready-to-build-banner.png",
      alt: "Ready to build banner",
    },
  },
  limitedOffer: {
    badge: "Limited Time",
    title: "Launch Faster With Priority Onboarding",
    description: "Lock in starter pricing and get complimentary basic SEO setup.",
    cta: { label: "Claim Offer", href: "/contact-us" },
    priceTagImage: {
      src: "/seed-assets/pricing/limited-offer/offer-price-tag.png",
      alt: "Limited offer tag",
    },
  },
  faqs: {
    title: "Questions About Our Pricing?",
    items: [
      {
        question: "Can I upgrade my plan later?",
        answer: "Yes! You can move to a higher-tier plan anytime as your business grows.",
      },
      {
        question: "Are there any hidden fees?",
        answer:
          "No, never. Every package comes with clear, upfront pricing and defined deliverables—so you always know exactly what you’re paying for.",
      },
      {
        question: "Do I need to pay extra for SEO?",
        answer:
          "No! Built-in SEO is part of every package. Starter covers basic SEO fixes, while Growth and Scale include advanced SEO setup, content guidance, and ongoing strategy.",
      },
      {
        question: "What’s your revision policy?",
        answer:
          "We include 1 full revision in Starter, up to 3 revision rounds in Growth, and unlimited revision rounds in Scale so your website launches exactly as envisioned.",
      },
      {
        question: "Will I own my website?",
        answer:
          "Yes, 100%. Once launched, you retain full ownership of your website, domain, content, and code with zero lock-in.",
      },
    ],
  },
};

const BLOG_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Weezard Blog",
    title: "Insights on Design, Engineering & Growth",
    subtitle: "Practical guides, industry breakdowns, and playbooks for modern businesses.",
    backgroundImage: {
      src: "/seed-assets/blog/hero/hero-bg.webp",
      alt: "Weezard blog hero background",
    },
  },
  faqs: {
    title: "Blog FAQs",
    items: [
      {
        question: "How often do you publish new articles?",
        answer: "We publish new design, development, and marketing guides every week.",
      },
    ],
  },
};

const PORTFOLIO_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Our Work",
    title: "Featured Projects & Case Studies",
    subtitle: "Explore how we help businesses elevate their digital presence and convert more visitors.",
  },
  featuredSlides: [
    {
      slug: "music-festival-landing-page-template",
      title: "Music Festival Landing Page Template",
      category: "Web design",
      description: "By Iqbal Kabir",
      image: {
        src: "/seed-assets/portfolio/hero-carousel/featured-music-festival.webp",
        alt: "Music Festival Landing Page Template",
      },
    },
    {
      slug: "space-travel-website-exploration",
      title: "Space Travel Website Exploration",
      category: "Web Development",
      description: "By Weezard Studio",
      image: {
        src: "/seed-assets/portfolio/grid/project-2.webp",
        alt: "Space Travel Website Exploration",
      },
    },
    {
      slug: "nft-landing-page",
      title: "NFT Marketplace Landing Page",
      category: "Design Branding",
      description: "By Iqbal Kabir",
      image: {
        src: "/seed-assets/portfolio/grid/project-1.webp",
        alt: "NFT Marketplace Landing Page",
      },
    },
    {
      slug: "cyber-security-agency-platform",
      title: "Cyber Security Agency Platform",
      category: "Website Design",
      description: "By Weezard Studio",
      image: {
        src: "/seed-assets/portfolio/grid/project-8.webp",
        alt: "Cyber Security Agency Platform",
      },
    },
  ],
  gridHeader: {
    title: "All Portfolio Projects",
    categories: [
      "All",
      "Website Design",
      "Web Development",
      "Digital Marketing",
      "SEO",
      "Design Branding",
      "Social Media",
      "Marketing",
    ],
  },
};

const REVIEWS_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Client Reviews",
    title: "Loved by Business Owners & Marketing Teams",
    subtitle: "Verified stories from companies that partnered with Weezard for design, code, and growth.",
    heroClientImage: {
      src: "/seed-assets/reviews/hero/hero-client.png",
      alt: "Satisfied Weezard client",
    },
    avatars: [
      { src: "/seed-assets/reviews/hero/avatar-1.png", alt: "Client avatar 1" },
      { src: "/seed-assets/reviews/hero/avatar-2.png", alt: "Client avatar 2" },
      { src: "/seed-assets/reviews/hero/avatar-3.png", alt: "Client avatar 3" },
      { src: "/seed-assets/reviews/hero/avatar-4.png", alt: "Client avatar 4" },
    ],
  },
  counter: {
    metrics: [
      { label: "Average Rating", value: "4.9/5" },
      { label: "Verified Reviews", value: "120+" },
      { label: "Repeat Clients", value: "88%" },
    ],
  },
  testimonialsHeader: {
    title: "Client Testimonials",
    categories: ["All", "Website Design", "Web Development", "Digital Marketing"],
  },
  faqs: {
    title: "Review FAQs",
    items: [
      {
        question: "Are these verified client reviews?",
        answer: "Yes, every review comes from real businesses we have partnered with across design, development, and marketing.",
      },
    ],
  },
};

const SERVICES_OVERVIEW_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Our Services",
    title: "End to End Digital Services Built to Scale",
    subtitle: "From conversion focused web design to custom web development and full funnel digital marketing.",
    heroImage: {
      src: "/seed-assets/services/hero/hero-man.webp",
      alt: "Weezard services hero",
    },
    floatingIcons: [
      { src: "/seed-assets/services/hero/icon-design.webp", alt: "Design icon" },
      { src: "/seed-assets/services/hero/icon-dev.webp", alt: "Development icon" },
      { src: "/seed-assets/services/hero/icon-seo.webp", alt: "SEO icon" },
      { src: "/seed-assets/services/hero/icon-web.webp", alt: "Web icon" },
    ],
  },
  coreServices: {
    title: "Core Capabilities",
    subtitle: "Pick the exact service your business needs right now.",
    banners: [
      { src: "/seed-assets/services/overview/banner-1.jpg", alt: "Service overview banner 1" },
      { src: "/seed-assets/services/overview/banner-2.jpg", alt: "Service overview banner 2" },
    ],
  },
  whyChooseUs: {
    title: "Why Businesses Choose Weezard",
    bannerImage: {
      src: "/seed-assets/services/overview/why-business-choose-us-banner.png",
      alt: "Why businesses choose Weezard",
    },
    items: [
      { title: "Senior Craftsmanship", description: "Every deliverable is reviewed for visual polish and speed." },
      { title: "Clear Communication", description: "Weekly updates and direct access to your project team." },
    ],
  },
  promoBanner: {
    title: "Not Sure Which Service Fits Best?",
    description: "Book a quick consultation and we will recommend the highest impact next step.",
    cta: { label: "Book Free Consultation", href: "/contact-us" },
  },
  pricing: {
    title: "Transparent Service Packages",
    subtitle: "Start small or scale with a full digital retainer.",
  },
  faqs: {
    title: "Service FAQs",
    items: [
      {
        question: "Can I combine design, development, and marketing?",
        answer: "Yes, most clients bundle design and development and add marketing after launch.",
      },
    ],
  },
};

export const SEED_PAGE_TEMPLATES: SeedPageTemplate[] = [
  {
    key: "home",
    name: "Home Page Template",
    description: "Main marketing landing page with hero, results, services, portfolio, testimonials, process, pricing, blogs, and FAQs.",
    fieldSchema: { sections: ["hero", "results", "coreServices", "portfolio", "testimonials", "workProcess", "pricing", "blogs", "faqs", "ctaVision"] },
    defaultSections: HOME_SECTIONS,
  },
  {
    key: "about-us",
    name: "About Us Template",
    description: "Company story, mission & vision, counters, why choose us, approach, promo banner, and FAQs.",
    fieldSchema: { sections: ["hero", "counter", "missionVision", "whyChooseUs", "ourApproach", "promoBanner", "faqs"] },
    defaultSections: ABOUT_US_SECTIONS,
  },
  {
    key: "contact-us",
    name: "Contact Us Template",
    description: "Contact intake page with form details, global reach, team connect, promo banner, and FAQs.",
    fieldSchema: { sections: ["hero", "contactForm", "whyChooseUs", "globalReach", "teamConnect", "promoBanner", "faqs"] },
    defaultSections: CONTACT_US_SECTIONS,
  },
  {
    key: "pricing",
    name: "Pricing Page Template",
    description: "Full pricing page with hero, included features, tiers, comparison table, highlights, and FAQs.",
    fieldSchema: { sections: ["hero", "everyPackage", "tiers", "comparisonTable", "ctaBanner", "whyChoose", "servicesHighlight", "solutions", "customPlan", "readyToBuild", "limitedOffer", "faqs"] },
    defaultSections: PRICING_SECTIONS,
  },
  {
    key: "blog",
    name: "Blog Index Template",
    description: "Editorial blog listing hero and FAQs.",
    fieldSchema: { sections: ["hero", "faqs"] },
    defaultSections: BLOG_SECTIONS,
  },
  {
    key: "portfolio",
    name: "Portfolio Index Template",
    description: "Portfolio showcase hero, featured carousel slides, and category grid header.",
    fieldSchema: { sections: ["hero", "featuredSlides", "gridHeader"] },
    defaultSections: PORTFOLIO_SECTIONS,
  },
  {
    key: "reviews",
    name: "Reviews Page Template",
    description: "Client reviews hero, metrics counter, filterable testimonials header, and FAQs.",
    fieldSchema: { sections: ["hero", "counter", "testimonialsHeader", "faqs"] },
    defaultSections: REVIEWS_SECTIONS,
  },
  {
    key: "services",
    name: "Services Overview Template",
    description: "Services directory page with hero, core services, why choose us, promo banner, pricing, and FAQs.",
    fieldSchema: { sections: ["hero", "coreServices", "whyChooseUs", "promoBanner", "pricing", "faqs"] },
    defaultSections: SERVICES_OVERVIEW_SECTIONS,
  },
];

export const SEED_PAGES: SeedPage[] = [
  {
    slug: "home",
    title: "Home",
    templateKey: "home",
    status: "PUBLISHED",
    seoTitle: "Weezard | Web Design, Development & Digital Marketing Agency",
    seoDescription: "High converting websites, custom web development, and growth marketing for small businesses.",
    ogImageUrl: "/seed-assets/home/hero-banner/man-with-laptop.png",
    sections: HOME_SECTIONS,
  },
  {
    slug: "about-us",
    title: "About Us",
    templateKey: "about-us",
    status: "PUBLISHED",
    seoTitle: "About Weezard | Our Story, Mission & Approach",
    seoDescription: "Learn about Weezard's mission, process, and commitment to helping businesses grow online.",
    ogImageUrl: "/seed-assets/about-us/banner-1.jpg",
    sections: ABOUT_US_SECTIONS,
  },
  {
    slug: "contact-us",
    title: "Contact Us",
    templateKey: "contact-us",
    status: "PUBLISHED",
    seoTitle: "Contact Weezard | Book a Free Consultation",
    seoDescription: "Get in touch with Weezard for web design, custom development, or digital marketing.",
    ogImageUrl: "/seed-assets/contact-us/contact-form/conversation-banner.webp",
    sections: CONTACT_US_SECTIONS,
  },
  {
    slug: "pricing",
    title: "Pricing",
    templateKey: "pricing",
    status: "PUBLISHED",
    seoTitle: "Pricing Packages | Affordable Website Plans by Weezard",
    seoDescription: "Transparent website design, development, and SEO packages starting at $99.",
    ogImageUrl: "/seed-assets/pricing/every-package/every-package-photo.webp",
    sections: PRICING_SECTIONS,
  },
  {
    slug: "blog",
    title: "Blog",
    templateKey: "blog",
    status: "PUBLISHED",
    seoTitle: "Weezard Blog | Web Design, Development & Marketing Guides",
    seoDescription: "Read practical articles on web design, Next.js development, branding, and digital marketing.",
    ogImageUrl: "/seed-assets/blog/hero/hero-bg.webp",
    sections: BLOG_SECTIONS,
  },
  {
    slug: "portfolio",
    title: "Portfolio",
    templateKey: "portfolio",
    status: "PUBLISHED",
    seoTitle: "Portfolio & Case Studies | Weezard",
    seoDescription: "Explore selected web design, development, and marketing case studies built by Weezard.",
    ogImageUrl: "/seed-assets/portfolio/hero-carousel/featured-music-festival.webp",
    sections: PORTFOLIO_SECTIONS,
  },
  {
    slug: "reviews",
    title: "Client Reviews",
    templateKey: "reviews",
    status: "PUBLISHED",
    seoTitle: "Client Reviews & Testimonials | Weezard",
    seoDescription: "See what small businesses and growth teams say about working with Weezard.",
    ogImageUrl: "/seed-assets/reviews/hero/hero-client.png",
    sections: REVIEWS_SECTIONS,
  },
  {
    slug: "services",
    title: "Services",
    templateKey: "services",
    status: "PUBLISHED",
    seoTitle: "Our Services | Web Design, Development & Marketing | Weezard",
    seoDescription: "Explore Weezard's core services: custom web design, scalable web development, and ROI focused marketing.",
    ogImageUrl: "/seed-assets/services/hero/hero-man.webp",
    sections: SERVICES_OVERVIEW_SECTIONS,
  },
];
