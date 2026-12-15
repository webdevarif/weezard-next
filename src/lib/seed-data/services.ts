import type { ServiceTemplateKey } from "../validation/templates";
import { CANONICAL_PRICING_TIER_SUMMARIES } from "./pricing";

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

const DIGITAL_MARKETING_TIERS = [
  {
    slug: "starter",
    name: "Starter Growth",
    badge: null,
    description:
      "Ideal for small businesses or local brands looking to gain steady organic traffic and initial leads.",
    priceDisplay: "$199",
    billingLabel: "/month",
    features: [
      "Full Website SEO Audit & On-Page Fixes",
      "Google Business Profile Optimization",
      "Up to 10 Target Commercial Keywords",
      "2 SEO Blog Articles per Month",
      "Basic Conversion Tracking Setup",
      "Monthly Performance Report",
      "Email Support with 48h SLA",
    ],
    ctaLabel: "Start with Starter",
    ctaHref: "/contact-us",
    isHighlighted: false,
  },
  {
    slug: "growth",
    name: "Growth Acceleration",
    badge: "Most Popular",
    description:
      "Designed for businesses ready to dominate their market with combined organic SEO and high-ROI paid ads.",
    priceDisplay: "$499+",
    billingLabel: "/month",
    features: [
      "Everything in Starter Growth",
      "Meta & Google Ads Campaign Management",
      "Up to 30 Target High-Intent Keywords",
      "4 SEO Optimized Articles + Visual Creatives",
      "Full Funnel Conversion Tracking (GA4 & Pixel)",
      "A/B Testing for Ad Creatives & Copy",
      "Bi-Weekly Strategy & Performance Calls",
      "Dedicated Account Manager & Slack Channel",
    ],
    ctaLabel: "Get Growth Package",
    ctaHref: "/contact-us",
    isHighlighted: true,
  },
  {
    slug: "scale",
    name: "Scale Enterprise",
    badge: null,
    description:
      "A full outsourced growth team for businesses needing aggressive multi-channel market expansion.",
    priceDisplay: "$899+",
    billingLabel: "/month",
    features: [
      "Everything in Growth Acceleration",
      "Omnichannel Ads (Google, Meta, TikTok, LinkedIn)",
      "Unlimited Commercial Keyword Tracking",
      "Weekly Content Production & Social Syndication",
      "Landing Page CRO & Funnel Redesign",
      "Live Real-Time ROI Dashboard",
      "Weekly Strategy Alignment Calls",
      "24/7 Priority Support & Senior Strategist",
    ],
    ctaLabel: "Claim Scale Package",
    ctaHref: "/contact-us",
    isHighlighted: false,
  },
];

const WEB_DESIGN_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "(4,5/5) Trusted by 500+ Businesses",
    title: "All-In-One Web Design Packages for Small Businesses",
    highlightedTitle: "Web Design Packages",
    subtitle:
      "Weezard offers affordable web design packages for small businesses in the UK and worldwide. Our beautifully crafted and user-friendly websites are meticulously designed to convert visitors into customers.",
    cta: { label: "Audit Your Website for Free", href: "/contact-us" },
    heroImage: {
      src: "/seed-assets/services/web-design/hero/image-2.png",
      alt: "All-In-One Web Design Packages Showcase",
    },
    secondaryImage: {
      src: "/seed-assets/services/web-design/hero/image.png",
      alt: "E-commerce web design showcase",
    },
    arcImage: {
      src: "/seed-assets/services/web-design/hero/hero-arc.png",
      alt: "Decorative hero arc",
    },
    floatingPills: [
      "SEO-Friendly",
      "Visitor Analysis",
      "Unlimited revision",
      "Unique Designs",
      "Mobile Responsive",
      "Fast Loading",
    ],
    badges: [
      { src: "/seed-assets/services/web-design/hero/Badges/Badge_01.png", alt: "Award 1" },
      { src: "/seed-assets/services/web-design/hero/Badges/Badge_02.png", alt: "Award 2" },
      { src: "/seed-assets/services/web-design/hero/Badges/Badge_03.png", alt: "Award 3" },
      { src: "/seed-assets/services/web-design/hero/Badges/Badge_04.png", alt: "Award 4" },
    ],
  },
  whyChooseUs: {
    title: "Why Choose Our Web Design Packages?",
    description:
      "Your website is often the first impression your business makes. We specialize in creating websites that not only look great but also work perfectly. From design to launch, our team ensures your site is fast, responsive, secure, and designed to help your business grow online.",
    cta: { label: "Talk to Our Experts", href: "/contact-us" },
    bannerImage: {
      src: "/seed-assets/services/web-design/why-choose-us/why-choose-banner.png",
      alt: "Why choose Weezard web design",
    },
    items: [
      {
        title: "Custom & Unique Designs",
        description:
          "We don’t use typical templates. Every design is customized to match your brand and your goals, making you stand out in your industry.",
      },
      {
        title: "Fast Loading & SEO-Friendly",
        description:
          "We build websites that load quickly and are optimized for search engines, so your customers can find you easily.",
      },
      {
        title: "Mobile Responsive",
        description:
          "Whether on a phone, tablet, or desktop—your website will look great and work smoothly on all screen sizes.",
      },
      {
        title: "Secure & Scalable",
        description:
          "Your website will be protected with top-level security and built in a way that allows you to grow over time without starting over.",
      },
    ],
  },
  stepProcess: {
    title: "Our Step-by-Step Process for Building a Professional Website",
    description:
      "We follow a clear, step-by-step process to turn your ideas into a professional website. From understanding your business to launching a polished website, we take care of everything.",
    cta: { label: "Kickstart Your Project", href: "/contact-us" },
    hoverBg: "/seed-assets/services/web-design/step-process/step-card-hover-bg.jpg",
    steps: [
      { step: 1, title: "Discovery & Strategy", description: "We study your business and map out the right direction" },
      { step: 2, title: "Wireframing & UX", description: "We create a simple layout of your website to ensure easy navigation." },
      { step: 3, title: "UI Design & Mockups", description: "We design each page with attention to detail and brand consistency." },
      { step: 4, title: "Development & Testing", description: "We build your site and crosscheck it across devices for speed and performance." },
      { step: 5, title: "Launch & Optimization", description: "Once live, we keep improving your site based on real user feedback." },
    ],
  },
  recentProjects: {
    title: "Our Recent Web Design Projects",
    description:
      "We’ve worked with a variety of small businesses, startups and SMEs to build websites. Our work is a reflection of what we can do for the growth of your brand. We design with purpose and clarity to ensure your project delivers lasting results.",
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
    badge: "Value Breakdown",
    title: "What You Get with Weezard’s Web Design Services",
    description:
      "We bundle everything required to launch an authoritative, client-converting digital presence without nickel-and-diming for basic features.",
    cta: { label: "Claim Your Web Package Today", href: "/contact-us" },
    items: [
      { title: "Figma Source Files", description: "Organized design system components and tokens." },
      { title: "Mobile & Tablet Views", description: "Dedicated breakpoints for every screen size." },
      { title: "SEO Ready Structure", description: "Accessible heading hierarchy and fast asset sizing." },
    ],
  },
  pricing: {
    title: "Explore Our Transparent and Affordable Pricing Tailored to Your Need",
    subtitle:
      "It’s universally understood that better service requires more effort, which often translates to higher costs. However, we are targeting our services for small businesses, startups, new ventures and SMEs, and we understand their budget and needs. That’s why we offer IT service in packages only, no random solutions or hidden fees. Whether you're just starting out or scaling up, our pricing is built to give you a collective, and data driven result within your budget. With packages starting from just $99, you can access expert design, development, and marketing support tailored to your growth stage. Choose a plan that aligns with your goals, and let our team handle the rest.",
    tiers: CANONICAL_PRICING_TIER_SUMMARIES,
  },
  comparisonTable: {
    title: "How Weezard Compares",
    subtitle:
      "Weezard is built for small businesses that want to do things right from the start. Every package we offer includes the core elements needed for an effective, modern website. No guesswork, no hidden gaps - just results-focused design.",
    logo: "/seed-assets/services/web-design/compare-table/weezard-white-logo.png",
    rows: [
      { feature: "Custom Design", weezard: "Included in all plans", freelancer: "Limited templates", agency: "But often expensive" },
      { feature: "Mobile-Friendly Layout", weezard: "Optimized across devices", freelancer: "Basic", agency: true },
      { feature: "SEO Basics", weezard: "Included from Starter", freelancer: "Often skipped", agency: "Optional add-on" },
      { feature: "Revisions", weezard: "Up to Unlimited in Growth+", freelancer: "1-2 only", agency: "Usually 2-3" },
      { feature: "Content Guidance", weezard: "Always included", freelancer: "Not included", agency: "Sometimes included" },
      { feature: "Brand Consistency", weezard: "Designed with your brand in mind", freelancer: "Varies", agency: true },
      { feature: "Speed & Performance", weezard: "Prioritized for conversions", freelancer: "Inconsistent", agency: true },
      { feature: "Support After Launch", weezard: "1 to 4 months free support", freelancer: "None or limited", agency: "Paid support plans" },
      { feature: "Pricing Transparency", weezard: "Clear, upfront, and affordable", freelancer: "Hidden charges", agency: "Varies" },
      { feature: "Ownership Rights", weezard: "You own everything", freelancer: "Sometimes unclear", agency: true },
    ],
  },
  caseStudy: {
    title: "Real Results That Created Impact",
    subtitle:
      "Our work speaks through results. We've helped businesses improve traffic, generate more leads, and build trust online, all through a well-designed, performance-focused website",
    cta: { label: "Read More Case Studies", href: "/portfolio" },
    items: [
      {
        slug: "case-study-1",
        title: "Local Retail & E-Commerce Redesign",
        category: "Website Design",
        summary:
          "A local retail business had an outdated website that wasn't mobile-friendly and had poor visibility on Google. We redesigned the site with a clean layout, optimized for search, and made it fully mobile responsive.",
        image: {
          src: "/seed-assets/services/web-design/case-study/case_study_photo_0.jpg",
          alt: "Retail Business Analytics and Performance Charts",
        },
        metrics: ["2× increase in page views", "40% lower bounce rate", "Improved sales inquiries within weeks"],
      },
      {
        slug: "case-study-2",
        title: "B2B SaaS & Tech Platform",
        category: "Website Design",
        summary:
          "An emerging B2B SaaS platform struggled with high drop-offs on their self-serve signup flow. Crafted a conversion-optimized UI/UX journey with streamlined onboarding, interactive feature demos, and clear value props.",
        image: {
          src: "/seed-assets/services/web-design/case-study/case_study_photo_0.jpg",
          alt: "B2B SaaS Growth Metrics and Conversion Funnel",
        },
        metrics: ["+65% demo requests", "3× higher user retention"],
      },
      {
        slug: "case-study-3",
        title: "Professional Healthcare & Consulting",
        category: "Website Design",
        summary:
          "A healthcare and consulting firm lacked credibility online due to cluttered navigation. Built a modern, patient-first web experience with one-click appointment scheduling, structured packages, and trust badges.",
        image: {
          src: "/seed-assets/services/web-design/case-study/case_study_photo_0.jpg",
          alt: "Healthcare Consulting Booking Growth and Patient Engagement",
        },
        metrics: ["120% growth in qualified appointment bookings", "Top 3 Google ranking"],
      },
    ],
  },
  testimonials: {
    title: "Listen Directly from Our Past Clients",
    cta: { label: "See More Reviews", href: "/reviews" },
    ratingImage: "/seed-assets/services/web-design/testimonials/rating_bubble_stars.png",
    items: [
      {
        quote: "Weezard transformed our website. It’s fast, clean, and finally brings us leads!",
        authorName: "Giana Schleifer",
        authorRole: "Owner",
        companyName: "bakersdelight.com",
        avatar: "/seed-assets/services/web-design/testimonials/client_giana.png",
        rating: 4,
      },
      {
        quote:
          "Efficiently grow high-payoff portals and B2C leadership skills. Intrinsically build multidisciplinary web-readiness.",
        authorName: "Katie Sims",
        authorRole: "Owner",
        companyName: "bakersdelight.com",
        avatar: "/seed-assets/services/web-design/testimonials/client_katie.png",
        rating: 4,
      },
      {
        quote:
          "Their team delivered beyond our expectations. Our traffic doubled and bounce rate dropped significantly within weeks.",
        authorName: "Marcus Vance",
        authorRole: "Founder",
        companyName: "Zenith Media",
        avatar: "/seed-assets/services/web-design/testimonials/client_giana.png",
        rating: 5,
      },
      {
        quote:
          "A seamless development and design experience from start to finish. Transparent pricing and exceptional communication.",
        authorName: "Elena Rostova",
        authorRole: "Head of Marketing",
        companyName: "CloudScale",
        avatar: "/seed-assets/services/web-design/testimonials/client_katie.png",
        rating: 5,
      },
    ],
  },
  blogs: {
    title: "Dive into Our Resources for Greater Insights",
    description:
      "Explore practical guides, design tips, and digital strategy insights to help your small business grow online.",
    items: [
      {
        slug: "top-10-emerging-technologies-2025",
        title: "Top 10 Emerging Technologies in 2025.",
        image: { src: "/seed-assets/services/web-design/blogs/blog_1.jpg", alt: "Top 10 Emerging Technologies in 2025" },
      },
      {
        slug: "how-to-secure-your-it-infrastructure",
        title: "How to Secure Your IT Infrastructure.",
        image: { src: "/seed-assets/services/web-design/blogs/blog_2.jpg", alt: "How to Secure Your IT Infrastructure" },
      },
      {
        slug: "the-future-of-cloud-computing",
        title: "The Future of Cloud Computing",
        image: { src: "/seed-assets/services/web-design/blogs/blog_3.jpg", alt: "The Future of Cloud Computing" },
      },
    ],
  },
  ctaForm: {
    title: "Ready to Build a Website That Performs?",
    subtitle:
      "Let’s create something that not only looks great but drives real business results. Whether you're just starting out or looking to improve your current website, we're here to help.",
    cta: { label: "Book Your Free Consultation", href: "/contact-us" },
    image: {
      src: "/seed-assets/services/web-design/cta-form/cta_consultation.webp",
      alt: "Consultation booking preview",
    },
  },
  faqs: {
    title: "Need Help? We’ve Got You Covered!",
    items: [
      {
        question: "How long does a web design project take?",
        answer:
          "A typical web design project takes 2 to 4 weeks depending on the complexity of the design, scope of features, and turnaround time for feedback.",
      },
      {
        question: "Will my site be mobile-friendly?",
        answer:
          "Absolutely! All our websites are fully responsive, meaning they’ll look and work great on phones, tablets, and desktops.",
      },
      {
        question: "Do you provide website maintenance?",
        answer:
          "Yes, we offer ongoing maintenance and support packages to ensure your website remains secure, updated, and running at peak performance.",
      },
      {
        question: "Can I update my site myself?",
        answer:
          "Yes! We build with clean, user-friendly CMS architecture and provide documentation so you can easily update text, images, and new content whenever you need.",
      },
      {
        question: "Can I see the design before it goes live?",
        answer:
          "Definitely. We share interactive Figma prototypes and a live staging preview for your review and approval before launch.",
      },
      {
        question: "Do you design eCommerce websites?",
        answer:
          "Yes! Our Growth and Scale packages include comprehensive eCommerce capabilities, secure payment gateways, inventory management, and high-converting checkout flows.",
      },
    ],
  },
  conclusion: {
    title: "Your website is more than just a digital address",
    description:
      "Your website is more than just a digital address, it’s the face of your business online. Whether you're starting fresh or upgrading an outdated site, we’re here to make the process simple, smart, and tailored to your goals. With user-friendly design, reliable support, and a strategy-first approach, our web design packages will help your small business to grow and convert visitors into loyal customers.",
    cta: { label: "Book Your Free Consultation", href: "/contact-us" },
  },
};

const WEB_DEVELOPMENT_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "(4,5/5) Trusted by 500+ Businesses",
    title: "Build a Website That Performs",
    subtitle:
      "Your business deserves more than just a beautiful website, it needs a high-performing platform that drives results. We build custom websites that are fast, functional, secure, and scalable to support your growth.",
    cta: { label: "Audit Your Website for Free", href: "/contact-us" },
    images: [
      { src: "/seed-assets/services/web-development/hero/laptop.webp", alt: "Web development laptop showcase" },
      { src: "/seed-assets/services/web-development/hero/left-showcase.webp", alt: "Frontend architecture preview" },
      { src: "/seed-assets/services/web-development/hero/right-illustration-figma.png", alt: "Design to code illustration" },
    ],
  },
  features: {
    title: "Why Choose Our Website Development Service?",
    items: [
      {
        title: "Custom Development",
        description: "We build tailored websites from the ground up — no templates, just clean, efficient code.",
        image: "/seed-assets/services/web-development/features/icon-custom-code.webp",
      },
      {
        title: "Secure & Reliable",
        description: "We follow best practices to protect your site from threats and ensure long-term stability.",
        image: "/seed-assets/services/web-development/features/icon-fullstack.webp",
      },
      {
        title: "Fast & Optimized Performance",
        description: "We use modern tech stacks and optimization techniques to ensure your site loads quickly and runs smoothly.",
        image: "/seed-assets/services/web-development/features/icon-speed-seo.webp",
      },
      {
        title: "Easy-to-Manage Backend",
        description: "With user-friendly CMS integration, you can manage your website without needing technical expertise.",
        image: "/seed-assets/services/web-development/features/icon-responsive.webp",
      },
      {
        title: "Mobile & Device Compatibility",
        description: "Every website is fully responsive, offering great user experience across devices.",
        image: "/seed-assets/services/web-development/features/icon-security.webp",
      },
      {
        title: "SEO-Friendly Design",
        description: "Our websites are built with SEO best practices in mind, helping you rank higher in search engine results.",
        image: "/seed-assets/services/web-development/features/icon-support.webp",
      },
    ],
  },
  stepProcess: {
    title: "Our Development Process",
    cta: { label: "Kickstart Your Project", href: "/contact-us" },
    steps: [
      { step: 1, title: "Discovery & Planning", description: "We understand your business goals and map out the website structure." },
      { step: 2, title: "Architecture & Tech Setup", description: "We build a strong foundation using the right technology suited to your project." },
      { step: 3, title: "Frontend & Backend Development", description: "Our developers bring the design to life and ensure robust functionality." },
      { step: 4, title: "Quality Testing", description: "We rigorously test on different devices and browsers to ensure a flawless experience." },
      { step: 5, title: "Launch & Post-launch Support", description: "We go live only when everything is perfect, and we stay with you after launch for support and updates." },
    ],
  },
  pricing: {
    badge: "Web Development Pricing",
    title: "Explore Our Transparent and Affordable Pricing Tailored to Your Need",
    subtitle:
      "It's universally understood that better service requires more effort, which often translates to higher costs. However, we are targeting our services for small businesses, startups, new ventures and SMEs, and we understand their budget and needs. That's why we offer IT service in packages only, no random solutions or hidden fees. Whether you're just starting out or scaling up, our pricing is built to give you a collective, and data driven result within your budget. With packages starting from just $99, you can access expert design, development, and marketing support tailored to your growth stage. Choose a plan that aligns with your goals, and let our team handle the rest.",
    tiers: CANONICAL_PRICING_TIER_SUMMARIES,
  },
  caseStudies: {
    title: "Case Studies & Impact",
    items: [
      {
        slug: "cs-1",
        title: "Slow, outdated website",
        category: "Problem",
        summary: "Slow, outdated website holding back customer acquisition and search rankings.",
        image: { src: "/seed-assets/services/web-development/projects/project-1-ecommerce.jpg", alt: "E-Commerce Platform Problem" },
        metrics: ["Problem"],
      },
      {
        slug: "cs-2",
        title: "Rebuilt using modern tech stack and SEO best practices",
        category: "Solution",
        summary: "Rebuilt using modern tech stack and SEO best practices.",
        image: { src: "/seed-assets/services/web-development/projects/project-2-corporate.jpg", alt: "E-Commerce Platform Solution" },
        metrics: ["Solution"],
      },
      {
        slug: "cs-3",
        title: "+80% increase in user engagement within 3 months",
        category: "Result",
        summary: "+80% increase in user engagement within 3 months.",
        image: { src: "/seed-assets/services/web-development/projects/project-3-dashboard.jpg", alt: "E-Commerce Platform Result" },
        metrics: ["+80% engagement", "3 months"],
      },
      {
        slug: "cs-4",
        title: "High bounce rate and complicated checkout flow",
        category: "Problem",
        summary: "High bounce rate and complicated checkout flow on B2B SaaS Enterprise portal.",
        image: { src: "/seed-assets/services/web-development/projects/project-2-corporate.jpg", alt: "B2B SaaS Problem" },
        metrics: ["Problem"],
      },
      {
        slug: "cs-5",
        title: "Streamlined single-page checkout & SSR architecture",
        category: "Solution",
        summary: "Streamlined single-page checkout & SSR architecture.",
        image: { src: "/seed-assets/services/web-development/projects/project-1-ecommerce.jpg", alt: "B2B SaaS Solution" },
        metrics: ["Solution"],
      },
      {
        slug: "cs-6",
        title: "2.4x higher conversion rate & sub-second page loads",
        category: "Result",
        summary: "2.4x higher conversion rate & sub-second page loads.",
        image: { src: "/seed-assets/services/web-development/projects/project-3-dashboard.jpg", alt: "B2B SaaS Result" },
        metrics: ["2.4x conversion rate", "Sub-second loads"],
      },
      {
        slug: "cs-7",
        title: "Non-responsive UI failing mobile Core Web Vitals",
        category: "Problem",
        summary: "Non-responsive UI failing mobile Core Web Vitals on Healthcare Portal.",
        image: { src: "/seed-assets/services/web-development/projects/project-3-dashboard.jpg", alt: "Healthcare Portal Problem" },
        metrics: ["Problem"],
      },
      {
        slug: "cs-8",
        title: "Tailwind CSS mobile-first design with smart image caching",
        category: "Solution",
        summary: "Tailwind CSS mobile-first design with smart image caching.",
        image: { src: "/seed-assets/services/web-development/projects/project-2-corporate.jpg", alt: "Healthcare Portal Solution" },
        metrics: ["Solution"],
      },
      {
        slug: "cs-9",
        title: "99/100 Lighthouse performance & +120% organic traffic",
        category: "Result",
        summary: "99/100 Lighthouse performance & +120% organic traffic.",
        image: { src: "/seed-assets/services/web-development/projects/project-1-ecommerce.jpg", alt: "Healthcare Portal Result" },
        metrics: ["99/100 Lighthouse", "+120% organic traffic"],
      },
    ],
  },
  testimonials: {
    title: "Listen Directly from Our Past Clients",
    items: [
      {
        quote: "They built our site from scratch and it’s been performing great ever since. Their team is responsive and professional.",
        authorName: "Katie Sims",
        authorRole: "Owner",
        companyName: "bakersdelight.com",
        avatar: "/seed-assets/services/web-design/testimonials/client_katie.png",
        rating: 4,
      },
      {
        quote: "Working with Weezard transformed our web presence. Our conversion rate doubled within two months of launch, and their engineering team delivered ahead of schedule.",
        authorName: "Giana Schleifer",
        authorRole: "Founder",
        companyName: "Apex Solutions",
        avatar: "/seed-assets/services/web-design/testimonials/client_giana.png",
        rating: 5,
      },
      {
        quote: "The frontend architecture and performance optimization they implemented took our Core Web Vitals to 99/100. Outstanding attention to detail and scalability.",
        authorName: "Marcus Vance",
        authorRole: "CTO",
        companyName: "SaaSFlow Systems",
        avatar: "/seed-assets/services/web-development/testimonials/testimonial-photo.jpg",
        rating: 5,
      },
    ],
  },
  ctaBanner: {
    title: "Ready to Launch a Website That Works for Your Business?",
    description: "See how our websites have improved load times, user experience, and conversions for businesses like yours.",
    cta: { label: "Book a Free Consultation", href: "/contact-us" },
  },
  faqs: {
    title: "Frequently Asked Questions",
    items: [
      {
        question: "How long does it take to build a website?",
        answer: "Most custom websites take 2 to 4 weeks depending on page count, integrations, and feedback turnaround.",
      },
      {
        question: "Will my website work on mobile phones and tablets?",
        answer: "Yes, all our websites are built mobile-first and tested rigorously across diverse devices.",
      },
      {
        question: "Can I update my website myself after it's built?",
        answer: "Yes, we integrate user-friendly CMS options so your team can easily modify content, images, and blogs.",
      },
      {
        question: "Will my website be fast and SEO-friendly?",
        answer: "Yes, clean semantics, speed optimizations, and SEO best practices are standard across all our builds.",
      },
      {
        question: "Do you offer support after the website goes live?",
        answer: "Yes, we provide post-launch support and maintenance to ensure your site continues running smoothly.",
      },
      {
        question: "Can you build an eCommerce website?",
        answer: "Yes, we build custom and CMS-based eCommerce platforms with secure payment gateways and inventory systems.",
      },
      {
        question: "What if I already have a website and want to rebuild it?",
        answer: "We specialize in modern redesigns, migrating your old content while enhancing speed, SEO, and aesthetics.",
      },
      {
        question: "Do I need to buy hosting or domain myself?",
        answer: "You can purchase your own or we can assist you with domain registration, cloud hosting setup, and SSL certificates.",
      },
    ],
  },
  conclusion: {
    title: "Build Fast, Scale Confidently",
    description:
      "Whether you're starting from scratch or looking to improve your current website, we're here to make the process smooth, professional, and effective. We don't just build websites, we build tools that help your business grow online.",
    cta: { label: "Kickstart Your Project", href: "/contact-us" },
  },
};

const DIGITAL_MARKETING_SECTIONS: Record<string, unknown> = {
  hero: {
    badge: "Digital Marketing",
    title: "Leading Digital Marketing Agency for Small Business",
    subtitle:
      "If you are looking for a digital marketing agency for small businesses, Weezard got you covered! We help small businesses get found, get noticed, and get customers. Our tailored digital marketing strategies combine SEO, content, social media, and more, so you can focus on your business while we grow your online presence.",
    cta: { label: "Get Your Free Marketing Audit", href: "/contact-us" },
    images: [
      { src: "/seed-assets/services/digital-marketing/hero/hero_banner.svg", alt: "Digital marketing campaign growth" },
      { src: "/seed-assets/services/digital-marketing/why-choose-us/why_choose_us_banner.png", alt: "Digital Marketing Strategy - Team analyzing SEM and organic growth analytics" },
    ],
  },
  features: {
    title: "Why Digital Marketing Is a Game-Changer for Small Businesses.",
    items: [
      {
        title: "Get Found by Local Customers",
        description: "46% of all Google searches are for local businesses. If you're not visible, you're missing out on your customer base",
        image: "/seed-assets/services/digital-marketing/why-choose-us/icon_3d.png",
      },
      {
        title: "Stay on Their Feed, Stay on Their Mind",
        description: "Consistent social media presence builds brand trust. Which turns casual scrollers into loyal customers.",
        image: "/seed-assets/services/digital-marketing/why-choose-us/icon_3d.png",
      },
      {
        title: "Convert Clicks Into Clients",
        description: "A well-planned digital journey, from ad to landing page, makes all the difference in turning interest into action.",
        image: "/seed-assets/services/digital-marketing/why-choose-us/icon_3d.png",
      },
      {
        title: "Speak Directly to Your Ideal Audience",
        description: "Targeted campaigns let you reach the right people with the right message, saving time and marketing budget.",
        image: "/seed-assets/services/digital-marketing/why-choose-us/icon_3d.png",
      },
    ],
  },
  stepProcess: {
    title: "What’s Included in Our Marketing Services",
    steps: [
      { step: 1, title: "Search Engine Optimization (SEO)", description: "Be found on Google" },
      { step: 2, title: "Content Creation", description: "Blogs, visuals & copywriting" },
      { step: 3, title: "Social Media Marketing", description: "Posts, strategy, and engagement" },
      { step: 4, title: "Email Marketing", description: "Campaigns that build loyalty" },
      { step: 5, title: "Paid Ads (Google & Meta)", description: "Get instant visibility" },
      { step: 6, title: "Analytics & Reporting", description: "Know what’s working" },
      { step: 7, title: "Conversion Rate Optimization (CRO)", description: "Turn more visitors into customers" },
      { step: 8, title: "Brand Reputation & Reviews", description: "Build trust that sells for you" },
      { step: 9, title: "Influencer & Outreach", description: "Amplify your message at scale" },
      { step: 10, title: "Marketing Automation & CRM", description: "Scale your revenue on autopilot" },
    ],
  },
  strategySteps: {
    title: "How We Craft Your Marketing Strategy",
    steps: [
      { step: 1, title: "Discovery & Audit", description: "STEP 1" },
      { step: 2, title: "Strategy Planning", description: "STEP 2" },
      { step: 3, title: "Content & Campaign Creation", description: "STEP 3" },
      { step: 4, title: "Execution & Monitoring", description: "STEP 4" },
      { step: 5, title: "Reporting & Optimization", description: "STEP 5" },
    ],
  },
  pricing: {
    title: "Explore Our Transparent and Affordable Pricing Tailored to Your Need",
    subtitle:
      "It’s universally understood that better service requires more effort, which often translates to higher costs. However, we are targeting our services for small businesses, startups, new ventures and SMEs, and we understand their budget and needs. That’s why we offer IT service in packages only, no random solutions or hidden fees. Whether you're just starting out or scaling up, our pricing is built to give you a collective, and data driven result within your budget. With packages starting from just $99, you can access expert design, development, and marketing support tailored to your growth stage. Choose a plan that aligns with your goals, and let our team handle the rest.",
    tiers: CANONICAL_PRICING_TIER_SUMMARIES,
  },
  comparisonTable: {
    title: "What Makes Our Marketing Services Stand Out",
    rows: [
      { feature: "Strategy Customization", weezard: "Tailored for small businesses", freelancer: "Often generic", agency: "Sometimes tailored" },
      { feature: "Platform Expertise", weezard: "Full-stack expertise (SEO, Social, Email)", freelancer: "Limited to few", agency: "Broad" },
      { feature: "Transparent Reporting", weezard: "Performance-based monthly reports", freelancer: "Rarely provided", agency: "Monthly reports" },
      { feature: "Content Creation", weezard: "Included in plans", freelancer: "Requires add-ons", agency: true },
      { feature: "Ad Management", weezard: "Ongoing ad strategy included", freelancer: "Basic setups", agency: "Full service" },
      { feature: "Email Marketing", weezard: "Included in Growth+", freelancer: "Not offered", agency: "Paid extra" },
      { feature: "SEO Optimization", weezard: "Strategy + Execution", freelancer: "Keyword stuffing", agency: true },
      { feature: "Turnaround Time", weezard: "Efficient and milestone-based", freelancer: "Unpredictable", agency: true },
      { feature: "Contract Flexibility", weezard: "Flexible, no long-term lock-in", freelancer: "Rigid terms", agency: "Long-term only" },
      { feature: "Small Business Focus", weezard: "Built for small business needs", freelancer: "Not specialized", agency: "Mostly large clients" },
    ],
  },
  caseStudies: {
    title: "Real Businesses. Real Growth.",
    tabs: [
      {
        tab: "Problem",
        items: [
          {
            title: "Low Search Visibility & Scattered Ad Spend",
            category: "Problem",
            summary:
              "From local shops to service-based startups, businesses struggled with flat organic traffic and unpredictable ad performance.",
            image: {
              src: "/seed-assets/services/digital-marketing/case-studies/case-study-hero.png",
              alt: "Real Business Growth Case Study",
            },
            metrics: ["Problem"],
          },
        ],
      },
      {
        tab: "What We Did",
        items: [
          {
            title: "Full-Funnel SEO, Paid Search & CRO",
            category: "What We Did",
            summary:
              "Built cohesive technical SEO roadmaps, targeted Google & Meta ad funnels, and high-converting landing experiences.",
            image: {
              src: "/seed-assets/services/digital-marketing/case-studies/case-study-hero.png",
              alt: "Real Business Growth Case Study",
            },
            metrics: ["What We Did"],
          },
        ],
      },
      {
        tab: "Result",
        items: [
          {
            title: "Predictable Qualified Leads & Measurable ROI",
            category: "Result",
            summary:
              "We’ve helped clients grow their leads, traffic, and brand awareness with repeatable acquisition pipelines.",
            image: {
              src: "/seed-assets/services/digital-marketing/case-studies/case-study-hero.png",
              alt: "Real Business Growth Case Study",
            },
            metrics: ["Result", "Measurable ROI"],
          },
        ],
      },
    ],
  },
  testimonials: {
    title: "Listen Directly from Our Past Clients",
    items: [
      {
        quote: "Compellingly implement high-payoff metrics without cooperative scenarios. Collaboratively embrace economically sound.",
        authorName: "Aurelia Stokes",
        authorRole: "Software Developer",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-1.png",
        rating: 5,
      },
      {
        quote: "Progressively myocardinate global catalysts for change before parallel portals.",
        authorName: "Marcus Vance",
        authorRole: "E-commerce Founder",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-2.png",
        rating: 5,
      },
      {
        quote:
          "Interactively myocardinate seamless processes with collaborative markets. Dramatically reinvent performance based communities for principle-centered products. Proactively build unique content after proactive e-services.",
        authorName: "Sophia Martinez",
        authorRole: "Growth Director",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-3.png",
        rating: 5,
      },
      {
        quote: "This platform has transformed the way I learn. The courses are engaging and the instructors are top-notch.",
        authorName: "David Kim",
        authorRole: "Startup Founder",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-4.png",
        rating: 5,
      },
      {
        quote: "This platform has transformed the way I learn.",
        authorName: "Elena Rostova",
        authorRole: "Product Manager",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-5.png",
        rating: 5,
      },
      {
        quote:
          "Holisticly pursue accurate relationships rather than open-source methods of empowerment. Compellingly implement high-payoff metrics without cooperative scenarios. Collaboratively embrace economically sound.",
        authorName: "Julian Henderson",
        authorRole: "Marketing Strategist",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-6.png",
        rating: 5,
      },
      {
        quote: "Weezard transformed our Google Ads ROI in under 45 days. The transparent dashboard gives us total confidence.",
        authorName: "Chloe Bennett",
        authorRole: "Retail Store Owner",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-1.png",
        rating: 5,
      },
      {
        quote: "Their SEO roadmap put our boutique law practice on the first page of local searches. Inquiries tripled within 2 months.",
        authorName: "Liam O'Connor",
        authorRole: "Managing Partner",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-2.png",
        rating: 5,
      },
      {
        quote:
          "Working with Weezard was like hiring an entire enterprise growth team for a fraction of the cost. Their creative copywriting and automated email funnels generated over $80,000 in additional revenue during our peak season.",
        authorName: "Hannah Nguyen",
        authorRole: "CMO",
        companyName: "SaaS Brand",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-3.png",
        rating: 5,
      },
      {
        quote: "Professional, communicative, and truly data-driven. The weekly reporting calls kept our whole team aligned.",
        authorName: "Alexander Reed",
        authorRole: "Operations Head",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-4.png",
        rating: 5,
      },
      {
        quote: "Our social media engagement grew by 400% after they took over our content schedule.",
        authorName: "Amara Patel",
        authorRole: "Boutique Brand Director",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-5.png",
        rating: 5,
      },
      {
        quote:
          "Before Weezard, we spent thousands on random marketing tactics with no return. Their strategic growth process finally gave us predictable, repeatable sales pipeline results.",
        authorName: "Thomas Wright",
        authorRole: "Co-Founder",
        companyName: "Tech Logistics",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-6.png",
        rating: 5,
      },
      {
        quote: "Their conversion rate optimization audit uncovered five major checkout bottlenecks we completely missed.",
        authorName: "Victoria Bell",
        authorRole: "Apparel Brand Founder",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-1.png",
        rating: 5,
      },
      {
        quote: "They don't just run ads; they build a full customer acquisition engine tailored to your business.",
        authorName: "Ryan Gallagher",
        authorRole: "Direct-to-Consumer CEO",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-2.png",
        rating: 5,
      },
      {
        quote:
          "Weezard's multi-channel approach unified our Google search campaigns, Meta retargeting, and lifecycle marketing into one smooth machine. Our customer acquisition cost dropped by 34% in the very first quarter.",
        authorName: "Sarah Jenkins",
        authorRole: "VP of Marketing",
        companyName: "FinTech",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-3.png",
        rating: 5,
      },
      {
        quote: "Best agency experience we have ever had. No long-term lock-ins, just pure results month after month.",
        authorName: "Brandon Cole",
        authorRole: "Dental Clinic Director",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-4.png",
        rating: 5,
      },
      {
        quote: "High quality creative assets delivered on time, every single week without exception.",
        authorName: "Mia Larson",
        authorRole: "Creative Director",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-5.png",
        rating: 5,
      },
      {
        quote:
          "Weezard's technical SEO fixes solved indexing issues that our previous two agencies couldn't crack for years. Organic traffic has been climbing consistently ever since.",
        authorName: "Jason Brooks",
        authorRole: "Head of Digital",
        companyName: "Media Corp",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-6.png",
        rating: 5,
      },
      {
        quote: "The speed of communication via our dedicated Slack channel is unparalleled. They respond in minutes.",
        authorName: "Emily Watson",
        authorRole: "Real Estate Broker",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-1.png",
        rating: 5,
      },
      {
        quote: "Our lead volume doubled within 60 days of launching the new landing pages and targeted search ads.",
        authorName: "Lucas Meyer",
        authorRole: "B2B Sales Leader",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-2.png",
        rating: 5,
      },
      {
        quote:
          "From day one, Weezard demonstrated true mastery of digital growth. They rebuilt our brand tracking, launched high-converting visual ads, and optimized our Google presence so well that our team struggled to keep up with incoming leads!",
        authorName: "Isabella Cruz",
        authorRole: "Managing Director",
        companyName: "Wellness Co.",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-3.png",
        rating: 5,
      },
      {
        quote: "Transparent pricing with zero hidden fees. Everything promised in the proposal was delivered and exceeded.",
        authorName: "Nathaniel Ward",
        authorRole: "Hospitality Executive",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-4.png",
        rating: 5,
      },
      {
        quote: "Exceptional ROI on Meta ads and high-converting creative video hooks that captivate our buyers.",
        authorName: "Zoe Campbell",
        authorRole: "E-commerce Founder",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-5.png",
        rating: 5,
      },
      {
        quote:
          "If you are a growing business looking for a trustworthy marketing partner that genuinely cares about your bottom line, Weezard is the ultimate team to choose.",
        authorName: "Oliver Hughes",
        authorRole: "Founder",
        companyName: "Modern Consulting",
        avatar: "/seed-assets/services/digital-marketing/testimonials/avatar-6.png",
        rating: 5,
      },
    ],
  },
  blogs: {
    title: "Dive into Our Resources for Greater Insights",
    items: [
      {
        slug: "how-small-businesses-win-local-search-2025",
        title: "How Small Businesses Win Local Search in 2025",
        excerpt:
          "46% of Google searches have local intent. Learn the exact Google Business Profile and on-page checklist we use to rank local brands.",
        image: { src: "/seed-assets/blog/cards/blog_0.webp", alt: "How Small Businesses Win Local Search in 2025" },
      },
      {
        slug: "meta-google-ads-frameworks-without-wasted-spend",
        title: "Meta & Google Ads Frameworks Without Wasted Spend",
        excerpt:
          "Stop boosting random posts. Structure full-funnel retargeting and high-intent search campaigns that lower your cost per lead.",
        image: { src: "/seed-assets/blog/cards/blog_1.webp", alt: "Meta & Google Ads Frameworks Without Wasted Spend" },
      },
      {
        slug: "turning-website-clicks-into-qualified-sales-calls",
        title: "Turning Website Clicks Into Qualified Sales Calls",
        excerpt:
          "Discover five practical landing page and email automation tweaks that double visitor-to-lead conversion rates in under 30 days.",
        image: { src: "/seed-assets/blog/cards/blog_2.webp", alt: "Turning Website Clicks Into Qualified Sales Calls" },
      },
    ],
  },
  ctaBanner: {
    title: "Ready to Turn Your Traffic into Predictable Revenue?",
    description:
      "Join 500+ businesses who scaled their customer acquisition with our data-backed digital marketing strategies. Book your free strategy audit today.",
    cta: { label: "Book a Free Consultation", href: "/contact-us" },
  },
  ctaForm: {
    title: "Get Your Free Marketing Audit & Proposal",
    subtitle:
      "Tell us about your business goals and current marketing channels. We'll map out quick wins and a tailored growth roadmap within 24 hours.",
  },
  faqs: {
    title: "Need Help? We’ve Got You Covered!",
    items: [
      {
        question: "What kind of results can I expect?",
        answer:
          "You can expect measurable improvements in website traffic, online visibility, and lead generation. Depending on your goals, this could include more inquiries, higher social engagement, or improved search rankings.",
      },
      {
        question: "How soon will I see results?",
        answer:
          "Paid campaigns (Google & Meta Ads) begin driving targeted visitors and leads within the first 7 to 14 days. For organic SEO and content strategies, noticeable ranking improvements and compounding gains typically appear within 60 to 90 days.",
      },
      {
        question: "Do I have to sign a long-term contract?",
        answer:
          "No. We believe in earning your trust month over month. All our standard marketing packages run month-to-month, allowing you to scale up or pause anytime with zero lock-in penalties.",
      },
      {
        question: "Can I change or cancel my plan later?",
        answer:
          "Yes! You can seamlessly upgrade, adjust, or cancel your marketing package as your business evolves, with zero long-term lock-in traps.",
      },
      {
        question: "Will I own the content and data?",
        answer:
          "Absolutely. You retain 100% ownership of your ad accounts, pixel data, creative assets, and analytics. We believe in complete transparency.",
      },
    ],
  },
  conclusion: {
    title: "Turn Clicks Into Customers",
    description:
      "At Weezard, we don’t just provide fully managed IT services, we create stories of success. Whether it’s designing a sleek, user-friendly website, building a custom development solution, or crafting a strategic marketing plan, our fully managed services are tailored to fit your needs. We’re here to support your business every step of the way.",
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
    heroImageUrl: "/seed-assets/services/web-design/hero/image-2.png",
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
    heroImageUrl: "/seed-assets/services/digital-marketing/hero/hero_banner.svg",
    sections: DIGITAL_MARKETING_SECTIONS,
  },
];
