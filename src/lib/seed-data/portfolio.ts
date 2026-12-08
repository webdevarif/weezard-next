/**
 * Pure TypeScript portfolio seed data (framework-free for CLI seeding and static fallback).
 */

export interface SeedPortfolioMedia {
  url: string;
  altText: string;
  caption: string | null;
  sortOrder: number;
}

export interface SeedPortfolioCaseStudy {
  role?: string;
  timeline?: string;
  overview?: string;
  deliverables: string[];
  metrics: Array<{ label: string; value: string }>;
  gallery: Array<{ src: string; alt: string; caption?: string }>;
}

export interface SeedPortfolioItem {
  slug: string;
  title: string;
  clientName: string;
  category: string;
  summary: string;
  challenge: string;
  solution: string;
  projectUrl: string | null;
  caseStudy: SeedPortfolioCaseStudy | null;
  tags: string[];
  isFeatured: boolean;
  sortOrder: number;
  status: "PUBLISHED";
  thumbnailUrl: string | null;
  media: SeedPortfolioMedia[];
}

const FEATURED_SLUGS = new Set([
  "music-festival-landing-page-template",
  "space-travel-website-exploration",
  "nft-landing-page",
  "cyber-security-agency-platform",
]);

const RAW_PORTFOLIO_GRID: Array<{
  slug: string;
  title: string;
  category: string;
  image: string;
}> = [
  {
    slug: "nft-landing-page",
    title: "NFT Landing Page",
    category: "Design Branding",
    image: "/seed-assets/portfolio/grid/project-1.webp",
  },
  {
    slug: "space-travel-website-exploration",
    title: "Space Travel Website Exploration",
    category: "Web Development",
    image: "/seed-assets/portfolio/grid/project-2.webp",
  },
  {
    slug: "beauty-product-shop-website",
    title: "Beauty Product Shop Website",
    category: "Website Design",
    image: "/seed-assets/portfolio/grid/project-3.webp",
  },
  {
    slug: "fashion-website-landing-page",
    title: "Fashion Website Landing Page",
    category: "Digital Marketing",
    image: "/seed-assets/portfolio/grid/project-4.webp",
  },
  {
    slug: "fabrica-lookbook-experience",
    title: "Fashion Website Landing Page",
    category: "Social Media",
    image: "/seed-assets/portfolio/grid/project-5.webp",
  },
  {
    slug: "furniture-landing-page-design",
    title: "Furniture Landing Page Design",
    category: "Design Branding",
    image: "/seed-assets/portfolio/grid/project-6.webp",
  },
  {
    slug: "fruit-juice-mobile-app",
    title: "Fruit Juice Mobile App",
    category: "Marketing",
    image: "/seed-assets/portfolio/grid/project-7.webp",
  },
  {
    slug: "cyber-security-agency-platform",
    title: "Cyber Security Agency Platform",
    category: "SEO",
    image: "/seed-assets/portfolio/grid/project-8.webp",
  },
  {
    slug: "music-festival-landing-page-template",
    title: "Music Festival Landing Page Template",
    category: "Website Design",
    image: "/seed-assets/portfolio/hero-carousel/featured-music-festival.webp",
  },
  {
    slug: "finance-management-app",
    title: "Finance Management App",
    category: "Web Development",
    image: "/seed-assets/portfolio/grid/project-8.webp",
  },
  {
    slug: "artisan-interior-ecommerce",
    title: "Artisan Interior E-Commerce",
    category: "Website Design",
    image: "/seed-assets/portfolio/grid/project-6.webp",
  },
  {
    slug: "botanical-skincare-campaign",
    title: "Botanical Skincare Campaign",
    category: "Digital Marketing",
    image: "/seed-assets/portfolio/grid/project-3.webp",
  },
  {
    slug: "organic-beverage-launch-kit",
    title: "Organic Beverage Launch Kit",
    category: "Social Media",
    image: "/seed-assets/portfolio/grid/project-7.webp",
  },
  {
    slug: "metaverse-collectibles-hub",
    title: "Metaverse Collectibles Hub",
    category: "Web Development",
    image: "/seed-assets/portfolio/grid/project-1.webp",
  },
  {
    slug: "athletic-apparel-growth-funnel",
    title: "Athletic Apparel Growth Funnel",
    category: "Marketing",
    image: "/seed-assets/portfolio/grid/project-4.webp",
  },
  {
    slug: "orbital-aerospace-portal",
    title: "Orbital Aerospace Portal",
    category: "SEO",
    image: "/seed-assets/portfolio/grid/project-2.webp",
  },
  {
    slug: "nordic-fashion-brand-identity",
    title: "Nordic Fashion Brand Identity",
    category: "Design Branding",
    image: "/seed-assets/portfolio/grid/project-5.webp",
  },
  {
    slug: "soundwave-concert-ticketing",
    title: "Soundwave Concert Ticketing",
    category: "Digital Marketing",
    image: "/seed-assets/portfolio/hero-carousel/featured-music-festival.webp",
  },
  {
    slug: "saas-cloud-security-suite",
    title: "SaaS Cloud Security Suite",
    category: "Web Development",
    image: "/seed-assets/portfolio/grid/project-8.webp",
  },
  {
    slug: "glow-cosmetics-seo-overhaul",
    title: "Glow Cosmetics SEO Overhaul",
    category: "SEO",
    image: "/seed-assets/portfolio/grid/project-3.webp",
  },
  {
    slug: "freshpress-social-creative-pack",
    title: "FreshPress Social Creative Pack",
    category: "Social Media",
    image: "/seed-assets/portfolio/grid/project-7.webp",
  },
  {
    slug: "modern-living-room-configurator",
    title: "Modern Living Room Configurator",
    category: "Website Design",
    image: "/seed-assets/portfolio/grid/project-6.webp",
  },
  {
    slug: "streetwear-drop-microsite",
    title: "Streetwear Drop Microsite",
    category: "Marketing",
    image: "/seed-assets/portfolio/grid/project-4.webp",
  },
  {
    slug: "aurora-nft-creator-studio",
    title: "Aurora NFT Creator Studio",
    category: "Design Branding",
    image: "/seed-assets/portfolio/grid/project-1.webp",
  },
  {
    slug: "cosmos-expedition-interactive",
    title: "Cosmos Expedition Interactive",
    category: "Website Design",
    image: "/seed-assets/portfolio/grid/project-2.webp",
  },
  {
    slug: "atelier-editorial-commerce",
    title: "Atelier Editorial Commerce",
    category: "Digital Marketing",
    image: "/seed-assets/portfolio/grid/project-5.webp",
  },
  {
    slug: "live-stage-festival-promo",
    title: "Live Stage Festival Promo",
    category: "Marketing",
    image: "/seed-assets/portfolio/hero-carousel/featured-music-festival.webp",
  },
];

const FINANCE_CASE_STUDY: SeedPortfolioCaseStudy = {
  role: "App Development",
  timeline: "August 2025",
  overview:
    "Key insight about the project goes here: modern personal finance onboarding paired with clear competitive feature comparisons and mobile-first workflows.",
  deliverables: [
    "Product UX Architecture",
    "Interactive Web & Mobile UI",
    "Competitive Feature Matrix",
    "Responsive Next.js Build",
  ],
  metrics: [
    { label: "Client", value: "Mark J." },
    { label: "Date", value: "August 2025" },
    { label: "Role", value: "App Development" },
  ],
  gallery: [
    {
      src: "/seed-assets/portfolio/case-study/hero-banner.png",
      alt: "Finance Management App case study hero banner",
      caption: "Case study overview hero",
    },
    {
      src: "/seed-assets/portfolio/case-study/features-table.jpg",
      alt: "BigBank vs competitors feature comparison matrix",
      caption: "Competitive feature matrix",
    },
    {
      src: "/seed-assets/portfolio/case-study/the-opportunity-1.jpg",
      alt: "Wireframe sketches and mobile app prototype on a desk",
      caption: "Early wireframe sketches",
    },
    {
      src: "/seed-assets/portfolio/case-study/the-opportunity-2.jpg",
      alt: "Low-fidelity mobile UI screens for the finance app",
      caption: "Low-fidelity mobile flows",
    },
    {
      src: "/seed-assets/portfolio/case-study/the-opportunity-3.jpg",
      alt: "High-fidelity BigBank fintech mobile interface screens",
      caption: "High-fidelity fintech interface",
    },
  ],
};

const FINANCE_MEDIA: SeedPortfolioMedia[] = FINANCE_CASE_STUDY.gallery.map(
  (g, idx) => ({
    url: g.src,
    altText: g.alt,
    caption: g.caption ?? null,
    sortOrder: idx,
  })
);

export const SEED_PORTFOLIO_ITEMS: SeedPortfolioItem[] = RAW_PORTFOLIO_GRID.map(
  (item, idx): SeedPortfolioItem => {
    const isFinance = item.slug === "finance-management-app";
    return {
      slug: item.slug,
      title: item.title,
      clientName: isFinance ? "Mark J." : `${item.title} Partner`,
      category: item.category,
      summary: isFinance
        ? "A modern finance management experience designed and engineered for effortless daily money tracking and higher mobile conversion."
        : `End-to-end ${item.category.toLowerCase()} engagement for ${item.title}, crafted for speed, visual clarity, and measurable conversion growth.`,
      challenge: isFinance
        ? "Existing financial dashboards overwhelmed everyday users with dense tables and slow mobile onboarding flows."
        : `Outdated digital touchpoints and fragmented messaging limited customer trust and conversion performance for ${item.title}.`,
      solution: isFinance
        ? "Weezard streamlined account setup, designed clear visual hierarchy across mobile and web screens, and delivered a fast responsive product build."
        : `Weezard delivered a tailored ${item.category.toLowerCase()} system pairing conversion focused UX with fast, maintainable web engineering.`,
      projectUrl: isFinance ? "http://www.bigbank.com/" : null,
      caseStudy: isFinance ? FINANCE_CASE_STUDY : null,
      tags: [item.category, FEATURED_SLUGS.has(item.slug) ? "Featured" : "Case Study"],
      isFeatured: FEATURED_SLUGS.has(item.slug),
      sortOrder: idx,
      status: "PUBLISHED",
      thumbnailUrl: item.image,
      media: isFinance ? FINANCE_MEDIA : [],
    };
  }
);
