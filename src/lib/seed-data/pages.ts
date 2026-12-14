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
    badge: "(4,5/5) Trusted by 500+ Businesses",
    headline: "Easy IT Services for Small Businesses",
    highlightedWord: "Small Businesses",
    subheadline:
      "Looking for white label or fully managed IT services for small businesses? Welcome to Weezard! We make it easy to scale your offerings with expert design, web development, digital marketing, and more. Grow your business and transform it to a brand",
    primaryCta: { label: "Audit Your Website for Free", href: "/contact-us" },
    secondaryCta: { label: "Book a Free Consultation", href: "/contact-us" },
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
      { label: "Client satisfaction", value: "95%" },
      { label: "Year of Experience", value: "12+" },
      { label: "successful project", value: "700+" },
      { label: "professional team", value: "70+" },
      { label: "Business goal", value: "Business goal" },
      { label: "Growth your Business", value: "Growth your Business" },
      { label: "Award", value: "10+" },
    ],
  },
  results: {
    badge: "Results That Speak",
    title: "Our Results in Number",
    description:
      "At Weezard, every project leaves a trail of measurable impact. Whether it’s the quantity of our happy clients, or the data of our impacts, each number tells a story of consistent delivery and real growth.",
    bannerImage: {
      src: "/seed-assets/home/results-number/banner.png",
      alt: "Client growth analytics dashboard preview",
    },
    metrics: [
      { label: "Avg Client Growth", value: "250%" },
      { label: "Avg Turnaround", value: "2 Weeks" },
      { label: "Countries Served", value: "10+" },
      { label: "Projects Completed", value: "300+" },
    ],
  },
  coreServices: {
    title: "Our Core Services",
    subtitle:
      "Weezard offers fully managed IT services that provide all aspects of your digital needs. Our services include (but are not limited to) designing custom websites, providing scalable web development services, implementing digital marketing strategies, and more. We manage every detail with precision and expertise. Our goal is to empower your small businesses by taking the tech load off your shoulders. The sole purpose is to produce seamless, scalable solutions under your own brand. No matter where you're based, Basildon, London, anywhere in the UK or across the globe, Weezard is here to help turn your business into a brand.",
    items: [
      {
        slug: "web-design",
        title: "Web Design",
        description:
          "Creative, responsive, and user-focused designs.",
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
          "Custom-coded, fast, and scalable websites",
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
          "SEO, Keyword Research, and Social Media Marketing that deliver ROI",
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
    title: "Our Portfolio",
    subtitle:
      "Every project we touch on is built with purpose, precision, and achievable goals. These portfolios highlight the kind of work we stand behind. These reflect our craft, our care, and our commitment to helping brands grow. Take a scroll through the transformations we’ve crafted, and find out what Weezard can do for you.",
    cta: { label: "Explore All Projects", href: "/portfolio" },
    banners: [
      { src: "/seed-assets/home/portfolio/banner-1.jpg", alt: "Portfolio showcase 1" },
      { src: "/seed-assets/home/portfolio/banner-2.jpg", alt: "Portfolio showcase 2" },
      { src: "/seed-assets/home/portfolio/banner-3.jpg", alt: "Portfolio showcase 3" },
      { src: "/seed-assets/home/portfolio/banner-4.jpg", alt: "Portfolio showcase 4" },
    ],
  },
  testimonials: {
    title: "See Our Client Testimonials and Be the Judge",
    subtitle:
      "We let our clients’ voices do the talking. With a focus on delivering white-label IT services, Weezard has built strong relationships with businesses across various industries. Our clients consistently see the value of our work, and that shows. Hear directly from those we’ve worked with and see how our solutions can make a real difference for your business.",
    cta: { label: "See More Reviews", href: "/reviews" },
  },
  workProcess: {
    title: "See Our Work Process for Fully managed IT Services",
    subtitle:
      "Weezard’s process is designed for efficiency and success. We start by scheduling a consultation to understand your goals and needs. From there, we build a custom strategy that leverages our expertise in IT services. Our team works diligently to execute your plan by keeping you updated and informed every step of the way. After launching your solution, we continue to monitor performance and make necessary adjustments. In one way or another, we ensure your business sees continuous growth and success in the digital world.",
    steps: [
      { step: 1, title: "Schedule a Meeting", description: "Let's set up a meeting to discuss our upcoming projects." },
      { step: 2, title: "Get Custom Strategy", description: "What do you think about setting up a brainstorming session." },
      { step: 3, title: "Design & Build", description: "Let's schedule a meeting to go over our upcoming projects." },
      { step: 4, title: "Launch & Grow", description: "How about we schedule a time to discuss our future projects?" },
    ],
  },
  pricing: {
    title: "Explore Our Transparent and Affordable Pricing Tailored to Your Need",
    subtitle:
      "It’s universally understood that better service requires more effort, which often translates to higher costs. However, we are targeting our services for small businesses, startups, new ventures and SMEs, and we understand their budget and needs. That’s why we offer IT service in packages only, no random solutions or hidden fees. Whether you're just starting out or scaling up, our pricing is built to give you a collective, and data driven result within your budget. With packages starting from just $99, you can access expert design, development, and marketing support tailored to your growth stage. Choose a plan that aligns with your goals, and let our team handle the rest.",
    tiers: CANONICAL_PRICING_TIER_SUMMARIES,
  },
  blogs: {
    title: "Dive into Our Resources for Greater Insights",
    subtitle:
      "At Weezard, we believe in empowering our partners with the tools and insights they need to succeed. We offer a range of tools, including expert blog posts and downloadable guides, to help you navigate the world of design, development, and digital marketing. Unlock your next big idea with the magic of Weezard.",
    cta: { label: "View All Articles", href: "/blog" },
    teaserSlugs: [
      "what-does-ppc-stand-for",
      "how-to-increase-brand-awareness",
      "nextjs-app-router-best-practices",
    ],
  },
  faqs: {
    title: "Need Help? We’ve Got You Covered!",
    subtitle:
      "At Weezard, we don’t just provide fully managed IT services, we create stories of success. Whether it’s designing a sleek, user-friendly website, building a custom development solution, or crafting a strategic marketing plan, our fully managed services are tailored to fit your needs. We’re here to support your business every step of the way",
    categories: ["Website Design", "Web Development", "Digital Marketing", "SEO", "Design Branding"],
    items: [
      {
        category: "Website Design",
        question: "What does Weezard offer as part of its managed IT services?",
        answer:
          "Weezard provides packages that include web design, web development, and digital marketing. Each package is designed to help small to medium businesses build and grow their digital presence under a single, efficient service model.",
      },
      {
        category: "Website Design",
        question: "Do you offer individual services like just web design or SEO?",
        answer:
          "Yes, you can choose dedicated web design, custom development, or targeted SEO and digital marketing services tailored to your goals.",
      },
      {
        category: "Website Design",
        question: "Who are your service packages designed for?",
        answer:
          "Our packages are built specifically for small businesses, startups, new ventures, and SMEs looking for affordable, reliable digital solutions.",
      },
      {
        category: "Website Design",
        question: "What is included in your Basic ($99) package?",
        answer:
          "Our Starter ($99) package includes a professional redesign up to 5 pages, mobile-ready responsiveness, basic SEO fix, visitor analysis, one full revision, and 1 month of support.",
      },
      {
        category: "Website Design",
        question: "How do I get started with Weezard?",
        answer:
          "Simply book a free consultation or choose a package that fits your needs, and our team will reach out to schedule your kickoff meeting.",
      },
      {
        category: "Web Development",
        question: "What technologies and stacks do you use for custom development?",
        answer:
          "We build scalable, modern web applications using React, Next.js, TypeScript, Node.js, and headless CMS/e-commerce architectures tailored to your performance and security needs.",
      },
      {
        category: "Web Development",
        question: "Will I be able to update website content and pages myself?",
        answer:
          "Yes! We integrate intuitive CMS solutions and provide clear walkthrough training so your team can effortlessly update copy, images, blogs, and landing pages without touching code.",
      },
      {
        category: "Web Development",
        question: "Do you handle website hosting, SSL, and ongoing maintenance?",
        answer:
          "Absolutely. Our managed packages cover cloud deployment, SSL security, automated backups, uptime monitoring, and continuous performance optimization.",
      },
      {
        category: "Digital Marketing",
        question: "Which digital marketing channels do you manage for small businesses?",
        answer:
          "We manage Google Ads (PPC), Meta (Facebook & Instagram) ad campaigns, LinkedIn B2B outreach, email marketing funnels, and conversion-focused social media growth.",
      },
      {
        category: "Digital Marketing",
        question: "How do you measure campaign performance and ROI?",
        answer:
          "We configure GA4, Google Tag Manager, and conversion pixels from day one, delivering transparent monthly reports focused on qualified leads, cost per acquisition, and revenue impact.",
      },
      {
        category: "Digital Marketing",
        question: "How quickly can we launch our first advertising campaign?",
        answer:
          "Once we complete the initial strategy briefing and asset approval (typically 3–5 business days), we can launch your campaigns and start driving targeted traffic immediately.",
      },
      {
        category: "SEO",
        question: "How soon will my website start ranking on Google?",
        answer:
          "SEO is a compounding strategy. While technical fixes and on-page optimizations show indexing improvements within 2 to 4 weeks, significant keyword rank growth and organic traffic gains typically materialize within 3 to 6 months.",
      },
      {
        category: "SEO",
        question: "What is included in your Technical and On-Page SEO audit?",
        answer:
          "We audit site architecture, crawlability, XML sitemaps, structured schema markup, canonical tags, heading hierarchies, meta titles, internal linking, and mobile Core Web Vitals.",
      },
      {
        category: "SEO",
        question: "Do you help with Local SEO and Google Business Profile?",
        answer:
          "Yes! We optimize your Google Business Profile (GBP), manage local NAP consistency, local directory citations, and localized on-page signals to dominate local search results in your target service areas.",
      },
      {
        category: "Design Branding",
        question: "What does a complete brand identity package include?",
        answer:
          "Our branding package includes primary and secondary logos, icon marks, custom color palettes, typography pairings, brand iconography, social media kit templates, and comprehensive brand guideline documentation.",
      },
      {
        category: "Design Branding",
        question: "How many unique logo concepts and revisions do you provide?",
        answer:
          "We typically present 3 distinct visual directions based on in-depth market research. Once you select your favorite concept, we provide multiple refinement rounds to perfect every detail.",
      },
      {
        category: "Design Branding",
        question: "In which file formats will our final brand assets be delivered?",
        answer:
          "You will receive all vector master files (AI, EPS, SVG, PDF) alongside high-resolution raster exports (PNG with transparent backgrounds, JPG, WebP) formatted for both print and digital use.",
      },
    ],
  },
  ctaVision: {
    title: "Let’s Bring Your Vision to Life",
    description:
      "Your business deserves the best, and Weezard is here to help you achieve it. Whether you need a brand-new website or need expert digital marketing strategies, we’ve got you covered through our all-in-one IT Services. Reach out today, and let’s start working together to make your goals a reality.",
    cta: { label: "Book a Free Consultation", href: "/contact-us" },
  },
};

const ABOUT_US_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "About Weezard",
    title: "Who We Are",
    description:
      "Weezard is a dedicated IT and digital services agency built for small businesses. We help brands get online, grow their visibility, and turn ideas into impact—without the hassle. Whether you're starting fresh or looking to upgrade, our full-service approach ensures every piece—from your website to your marketing—works in sync. We deliver quality work, quietly and reliably, under your branding.",
    cta: { label: "See Our Services", href: "/services" },
    images: [
      { src: "/seed-assets/about-us/banner-1.jpg", alt: "Weezard team collaboration" },
      { src: "/seed-assets/about-us/banner-2.jpg", alt: "Design and engineering session" },
    ],
  },
  counter: {
    metrics: [
      { label: "Avg Client Growth", value: "250%" },
      { label: "Countries Served", value: "10+" },
      { label: "Avg Turnaround", value: "2 Weeks" },
      { label: "Projects Completed", value: "300+" },
    ],
  },
  missionVision: {
    mission: {
      title: "Mission",
      description: "To help small businesses build a strong digital foundation that drives real growth.",
      icon: "/seed-assets/about-us/mission-vision/mission-icon.png",
    },
    vision: {
      title: "Vision",
      description: "To become the most trusted digital partner for small businesses worldwide.",
      icon: "/seed-assets/about-us/mission-vision/vision-icon.png",
    },
  },
  whyChooseUs: {
    title: "Why Small Businesses Choose Us",
    subtitle:
      "Small businesses choose Weezard because we speak their language, respect their budget, and focus on real outcomes. We’re fast, friendly, and flexible—delivering agency-level quality without the stress or big agency price tag.",
    items: [
      { title: "Tailored services, not templates", description: "Custom solutions built around your business goals." },
      { title: "Clear communication", description: "Honest pricing and zero confusing tech jargon." },
      { title: "Scalable as you grow", description: "Flexible packages that evolve with your brand." },
      { title: "Fully white-label options", description: "Seamless delivery under your own branding." },
    ],
  },
  ourApproach: {
    title: "Our Approach",
    subtitle:
      "We follow a process that puts your needs first—understanding your business, designing for your audience, and developing smart, scalable solutions.",
    steps: [
      { step: 1, title: "Discovery & Planning", description: "Understanding your business goals and audience." },
      { step: 2, title: "Design & Feedback", description: "Crafting user-focused interfaces with iterative feedback." },
      { step: 3, title: "Development & Review", description: "Building fast, scalable solutions with thorough QA." },
      { step: 4, title: "Launch & Support", description: "Smooth rollout backed by reliable post-launch support." },
      { step: 5, title: "Ongoing Optimization", description: "Continuous improvements for measurable growth." },
    ],
  },
  promoBanner: {
    title: "Let’s Build Something Great Together",
    description: "Whether you need a website, marketing help, or a full digital upgrade—we’re ready when you are",
    cta: { label: "Start a Project", href: "/contact-us" },
  },
  faqs: {
    title: "FAQs — About Weezard",
    items: [
      {
        question: "Why the name “Weezard”?",
        answer:
          "Weezard stands for wisdom, simplicity, and skill. While we don’t do magic, our process-driven approach often feels like it—delivering smart digital solutions that just work.",
      },
      {
        question: "How do you keep things simple for non-tech clients?",
        answer:
          "We speak your language with clear milestones, transparent pricing, and zero confusing tech jargon.",
      },
      {
        question: "What makes Weezard different from other agencies?",
        answer:
          "We deliver agency-level quality with small-business speed, flexibility, and affordable package pricing.",
      },
      {
        question: "How do you manage projects remotely?",
        answer: "We run transparent weekly check-ins, shared previews, and dedicated communication channels.",
      },
      {
        question: "How experienced is your team?",
        answer:
          "Our team brings 12+ years of combined experience across web design, full-stack development, and digital marketing.",
      },
    ],
  },
};

const CONTACT_US_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Contact Weezard",
    title: "Contact Us to Get Managed IT Services for Small Businesses",
    description:
      "We’re more than just an IT service provider, we’re your digital partner. To get managed IT services for your small business, fill out this form and schedule a meeting! From web development to digital marketing, small business owners trust us for affordable, white-label, and fully managed services. Drop us a message, and let’s make something amazing together!",
  },
  contactForm: {
    title: "Let’s Start the Conversation",
    subtitle:
      "Have a project in mind or a question for us? We’re here to help. Fill out the form below and our team will get back to you shortly.",
    bannerImage: {
      src: "/seed-assets/contact-us/contact-form/conversation-banner.webp",
      alt: "Start a conversation with Weezard",
    },
    email: "mailernaam@weezard.com",
    phone: "+88 01212131415",
    address: "Somewhere in Bangladesh",
  },
  whyChooseUs: {
    badge: "Why Choose Us",
    title: "Why Small Businesses Choose Us",
    description:
      "Small businesses choose Weezard because we speak their language, respect their budget, and focus on real outcomes. We’re fast, friendly, and flexible—delivering agency-level quality without the stress or big agency price tag.",
    cta: { label: "Let’s Talk About Your Business", href: "/contact-us" },
    bannerImage: {
      src: "/seed-assets/contact-us/why-choose-us/why-choose-banner.webp",
      alt: "Dedicated project support",
    },
    items: [
      { title: "Build a new website or redesign your current one", description: "Custom, responsive websites built for conversion." },
      { title: "Launch a smart digital marketing campaign", description: "Targeted SEO, ads, and social growth." },
      { title: "Set up SEO and content strategies that work", description: "Rank higher and reach the right audience." },
      { title: "Get help with white-label solutions for your agency", description: "Seamless delivery under your own brand." },
      { title: "Book a free consultation to discuss your goals", description: "Get practical advice tailored to your business." },
    ],
  },
  globalReach: {
    title: "Serving Businesses Worldwide",
    description:
      "We proudly serve small businesses and startups in the UK and around the globe. Whether you’re a local entrepreneur or a remote agency, Weezard offers professional digital services that meet your needs. Let us help you scale, no matter your location.",
    mapImage: {
      src: "/seed-assets/contact-us/global-reach/world-map.webp",
      alt: "Global client coverage map",
    },
    locations: [
      {
        country: "Portugal",
        city: "98 Main St, Dhaka",
        flag: "/seed-assets/contact-us/global-reach/portugal-flag.png",
      },
      {
        country: "Bangladesh",
        city: "98 Main St, Dhaka",
        flag: "/seed-assets/contact-us/global-reach/portugal-flag.png",
      },
    ],
  },
  teamConnect: {
    title: "Who Will You Talk With to Get Managed IT Services for Your Small Business?",
    description:
      "When you reach out to Weezard, you’re connecting with expert people who care about your business. Our team includes experts in design, development, digital strategy, and marketing. We speak your language, no tech jargon, just helpful advice to get things done right.",
    bannerImage: {
      src: "/seed-assets/contact-us/team-connect/team-banner.webp",
      alt: "Weezard team ready to connect",
    },
    cta: { label: "Book Free Consultation", href: "/contact-us" },
  },
  promoBanner: {
    title: "Let’s Build Something Great Together",
    description:
      "Whether you're launching your first website, need ongoing IT support, or want to boost your digital reach, Weezard is here to give managed IT services for your small business. We specialize in building a strong, lasting online presence.",
    cta: { label: "Start a Project", href: "/contact-us" },
  },
  faqs: {
    title: "FAQs — About Weezard",
    items: [
      {
        question: "How long does it take to get a reply?",
        answer: "We usually respond within 24 hours, Monday through Saturday.",
      },
      {
        question: "Can I book a free consultation first?",
        answer: "Yes, you can book a free consultation anytime to discuss your project goals.",
      },
      {
        question: "Is there a minimum project size?",
        answer: "No, our packages start at just $99 for small businesses and startups.",
      },
      {
        question: "How do you manage projects remotely?",
        answer: "We run transparent weekly check-ins, shared previews, and dedicated communication channels.",
      },
      {
        question: "How experienced is your team?",
        answer: "Our team brings 12+ years of combined experience across design, development, and marketing.",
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
    title: "Ready to Build the Website Your Business Deserves?",
    description:
      "Join the growing list of smart small businesses choosing Weezard to handle their web presence with care and confidence. Let’s turn your ideas into a fully working website that works hard for your goals.",
    cta: { label: "Pick Your Package", href: "/pricing" },
    bannerImage: {
      src: "/seed-assets/pricing/ready-to-build/ready-to-build-banner.png",
      alt: "Ready to build banner",
    },
  },
  limitedOffer: {
    badge: "Limited Time Only",
    title: "50% Off Our Growth Plan - Limited Time Only!",
    description:
      "Your dream website is just one click away. Now, it costs half as much. For a limited time only, get our best-selling Growth Package at 50% off. That’s everything from custom design to eCommerce setup, SEO, and social media integration. Only for half the price.",
    cta: { label: "Claim This Offer Now", href: "/contact-us" },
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
    badge: "Latest Blog",
    title: "Our most recent blog",
    subtitle:
      "Weezard empowers small businesses to thrive online by boosting their digital presence. Whether starting a new project or upgrading, we ensure your website and marketing strategies align perfectly.",
    backgroundImage: {
      src: "/seed-assets/blog/hero/hero-bg.webp",
      alt: "Weezard blog hero background",
    },
  },
  faqs: {
    title: "FAQs — About Weezard",
    items: [
      {
        question: "Why the name “Weezard”?",
        answer:
          "Weezard stands for wisdom, simplicity, and skill. While we don’t do magic, our process-driven approach often feels like it—delivering smart digital solutions that just work.",
      },
      {
        question: "How do you keep things simple for non-tech clients?",
        answer:
          "We speak your language with clear milestones, transparent pricing, and zero confusing tech jargon.",
      },
      {
        question: "What makes Weezard different from other agencies?",
        answer:
          "We deliver agency-level quality with small-business speed, flexibility, and affordable package pricing.",
      },
      {
        question: "How do you manage projects remotely?",
        answer: "We run transparent weekly check-ins, shared previews, and dedicated communication channels.",
      },
      {
        question: "How experienced is your team?",
        answer:
          "Our team brings 12+ years of combined experience across web design, full-stack development, and digital marketing.",
      },
    ],
  },
};

const PORTFOLIO_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Our Work",
    title: "Explore our Collection",
    subtitle: "Every project we touch on is built with purpose, precision, and achievable goals. Take a scroll through the transformations we’ve crafted.",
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
    badge: "4.9/5 From 2K+ Clients",
    title: "Listen Directly from Our Past Clients",
    subtitle:
      "We take pride in building trust through results and transparency. Hear directly from the small business owners who’ve seen their brand grow with Weezard.",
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
      { label: "Avg Client Growth", value: "250%" },
      { label: "Countries Served", value: "10+" },
      { label: "Avg Turnaround", value: "2 Weeks" },
      { label: "Projects Completed", value: "300+" },
    ],
  },
  testimonialsHeader: {
    title: "What Our Clients Say About Us",
    categories: ["All", "Website Design", "Web Development", "Digital Marketing"],
  },
  faqs: {
    title: "FAQs — About Weezard",
    items: [
      {
        question: "Why the name “Weezard”?",
        answer:
          "Weezard stands for wisdom, simplicity, and skill. While we don’t do magic, our process-driven approach often feels like it—delivering smart digital solutions that just work.",
      },
      {
        question: "How do you keep things simple for non-tech clients?",
        answer:
          "We speak your language with clear milestones, transparent pricing, and zero confusing tech jargon.",
      },
      {
        question: "What makes Weezard different from other agencies?",
        answer:
          "We deliver agency-level quality with small-business speed, flexibility, and affordable package pricing.",
      },
      {
        question: "How do you manage projects remotely?",
        answer: "We run transparent weekly check-ins, shared previews, and dedicated communication channels.",
      },
      {
        question: "How experienced is your team?",
        answer:
          "Our team brings 12+ years of combined experience across web design, full-stack development, and digital marketing.",
      },
    ],
  },
};

const SERVICES_OVERVIEW_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Our Services",
    title: "Designed to Grow Your Business",
    subtitle: "From Branding design to full-stack development, we provide end-to-end digital solutions.",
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
    title: "Our Core Services",
    subtitle:
      "Weezard offers fully managed IT services that provide all aspects of your digital needs. Our services include (but are not limited to) designing custom websites, providing scalable web development services, implementing digital marketing strategies, and more. We manage every detail with precision and expertise. Our goal is to empower your small businesses by taking the tech load off your shoulders. The sole purpose is to produce seamless, scalable solutions under your own brand. No matter where you're based, Basildon, London, anywhere in the UK or across the globe, Weezard is here to help turn your business into a brand.",
    banners: [
      { src: "/seed-assets/services/overview/banner-1.jpg", alt: "Service overview banner 1" },
      { src: "/seed-assets/services/overview/banner-2.jpg", alt: "Service overview banner 2" },
    ],
  },
  whyChooseUs: {
    badge: "Why Choose Us",
    title: "Why Small Businesses Choose Us",
    description:
      "Small businesses choose Weezard because we speak their language, respect their budget, and focus on real outcomes. We’re fast, friendly, and flexible—delivering agency-level quality without the stress or big agency price tag.",
    cta: { label: "Let’s Talk About Your Business", href: "/contact-us" },
    bannerImage: {
      src: "/seed-assets/services/overview/why-business-choose-us-banner.png",
      alt: "Why businesses choose Weezard",
    },
    items: [
      { title: "Tailored services, not templates", description: "Custom solutions built around your business goals." },
      { title: "Clear communication", description: "Honest pricing and zero confusing tech jargon." },
      { title: "Scalable as you grow", description: "Flexible packages that evolve with your brand." },
      { title: "Fully white-label options", description: "Seamless delivery under your own branding." },
    ],
  },
  promoBanner: {
    title: "Let’s Build Something Great Together",
    description: "Whether you need a website, marketing help, or a full digital upgrade—we’re ready when you are",
    cta: { label: "Start a Project", href: "/contact-us" },
  },
  pricing: {
    title: "Explore Our Transparent and Affordable Pricing Tailored to Your Need",
    subtitle:
      "It’s universally understood that better service requires more effort, which often translates to higher costs. However, we are targeting our services for small businesses, startups, new ventures and SMEs, and we understand their budget and needs. That’s why we offer IT service in packages only, no random solutions or hidden fees. Whether you're just starting out or scaling up, our pricing is built to give you a collective, and data driven result within your budget. With packages starting from just $99, you can access expert design, development, and marketing support tailored to your growth stage. Choose a plan that aligns with your goals, and let our team handle the rest.",
  },
  faqs: {
    title: "FAQs — About Weezard",
    items: [
      {
        question: "Why the name “Weezard”?",
        answer:
          "Weezard stands for wisdom, simplicity, and skill. While we don’t do magic, our process-driven approach often feels like it—delivering smart digital solutions that just work.",
      },
      {
        question: "How do you keep things simple for non-tech clients?",
        answer:
          "We speak your language with clear milestones, transparent pricing, and zero confusing tech jargon.",
      },
      {
        question: "What makes Weezard different from other agencies?",
        answer:
          "We deliver agency-level quality with small-business speed, flexibility, and affordable package pricing.",
      },
      {
        question: "How do you manage projects remotely?",
        answer: "We run transparent weekly check-ins, shared previews, and dedicated communication channels.",
      },
      {
        question: "How experienced is your team?",
        answer:
          "Our team brings 12+ years of combined experience across web design, full-stack development, and digital marketing.",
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
