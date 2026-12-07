/**
 * Portfolio Grid Data & Categories
 *
 * Supplies the 8 Figma category filters and paginated portfolio showcase items
 * with varied categories and unique slugs linking to /portfolio/[slug].
 */

import { PortfolioCategory, PortfolioProject } from "./types";
import Project1 from "./assets/project-1.webp";
import Project2 from "./assets/project-2.webp";
import Project3 from "./assets/project-3.webp";
import Project4 from "./assets/project-4.webp";
import Project5 from "./assets/project-5.webp";
import Project6 from "./assets/project-6.webp";
import Project7 from "./assets/project-7.webp";
import Project8 from "./assets/project-8.webp";
import FeaturedMusic from "../hero-carousel/assets/featured-music-festival.webp";

export const PORTFOLIO_CATEGORIES: readonly PortfolioCategory[] = [
  "All",
  "Website Design",
  "Web Development",
  "Digital Marketing",
  "SEO",
  "Design Branding",
  "Social Media",
  "Marketing",
] as const;

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  // Page 1 (9 Figma Grid Items)
  {
    id: "proj-1",
    slug: "nft-landing-page",
    title: "NFT Landing Page",
    category: "Design Branding",
    image: Project1,
  },
  {
    id: "proj-2",
    slug: "space-travel-website-exploration",
    title: "Space Travel Website Exploration",
    category: "Web Development",
    image: Project2,
  },
  {
    id: "proj-3",
    slug: "beauty-product-shop-website",
    title: "Beauty Product Shop Website",
    category: "Website Design",
    image: Project3,
  },
  {
    id: "proj-4",
    slug: "fashion-website-landing-page",
    title: "Fashion Website Landing Page",
    category: "Digital Marketing",
    image: Project4,
  },
  {
    id: "proj-5",
    slug: "fabrica-lookbook-experience",
    title: "Fashion Website Landing Page",
    category: "Social Media",
    image: Project5,
  },
  {
    id: "proj-6",
    slug: "furniture-landing-page-design",
    title: "Furniture Landing Page Design",
    category: "Design Branding",
    image: Project6,
  },
  {
    id: "proj-7",
    slug: "fruit-juice-mobile-app",
    title: "Fruit Juice Mobile App",
    category: "Marketing",
    image: Project7,
  },
  {
    id: "proj-8",
    slug: "cyber-security-agency-platform",
    title: "Cyber Security Agency Platform",
    category: "SEO",
    image: Project8,
  },
  {
    id: "proj-9",
    slug: "music-festival-landing-page-template",
    title: "Music Festival Landing Page Template",
    category: "Website Design",
    image: FeaturedMusic,
  },

  // Page 2 (9 Items for Pagination & Category Filtering)
  {
    id: "proj-10",
    slug: "finance-management-app",
    title: "Finance Management App",
    category: "Web Development",
    image: Project8,
  },
  {
    id: "proj-11",
    slug: "artisan-interior-ecommerce",
    title: "Artisan Interior E-Commerce",
    category: "Website Design",
    image: Project6,
  },
  {
    id: "proj-12",
    slug: "botanical-skincare-campaign",
    title: "Botanical Skincare Campaign",
    category: "Digital Marketing",
    image: Project3,
  },
  {
    id: "proj-13",
    slug: "organic-beverage-launch-kit",
    title: "Organic Beverage Launch Kit",
    category: "Social Media",
    image: Project7,
  },
  {
    id: "proj-14",
    slug: "metaverse-collectibles-hub",
    title: "Metaverse Collectibles Hub",
    category: "Web Development",
    image: Project1,
  },
  {
    id: "proj-15",
    slug: "athletic-apparel-growth-funnel",
    title: "Athletic Apparel Growth Funnel",
    category: "Marketing",
    image: Project4,
  },
  {
    id: "proj-16",
    slug: "orbital-aerospace-portal",
    title: "Orbital Aerospace Portal",
    category: "SEO",
    image: Project2,
  },
  {
    id: "proj-17",
    slug: "nordic-fashion-brand-identity",
    title: "Nordic Fashion Brand Identity",
    category: "Design Branding",
    image: Project5,
  },
  {
    id: "proj-18",
    slug: "soundwave-concert-ticketing",
    title: "Soundwave Concert Ticketing",
    category: "Digital Marketing",
    image: FeaturedMusic,
  },

  // Page 3 (9 Items)
  {
    id: "proj-19",
    slug: "saas-cloud-security-suite",
    title: "SaaS Cloud Security Suite",
    category: "Web Development",
    image: Project8,
  },
  {
    id: "proj-20",
    slug: "glow-cosmetics-seo-overhaul",
    title: "Glow Cosmetics SEO Overhaul",
    category: "SEO",
    image: Project3,
  },
  {
    id: "proj-21",
    slug: "freshpress-social-creative-pack",
    title: "FreshPress Social Creative Pack",
    category: "Social Media",
    image: Project7,
  },
  {
    id: "proj-22",
    slug: "modern-living-room-configurator",
    title: "Modern Living Room Configurator",
    category: "Website Design",
    image: Project6,
  },
  {
    id: "proj-23",
    slug: "streetwear-drop-microsite",
    title: "Streetwear Drop Microsite",
    category: "Marketing",
    image: Project4,
  },
  {
    id: "proj-24",
    slug: "aurora-nft-creator-studio",
    title: "Aurora NFT Creator Studio",
    category: "Design Branding",
    image: Project1,
  },
  {
    id: "proj-25",
    slug: "cosmos-expedition-interactive",
    title: "Cosmos Expedition Interactive",
    category: "Website Design",
    image: Project2,
  },
  {
    id: "proj-26",
    slug: "atelier-editorial-commerce",
    title: "Atelier Editorial Commerce",
    category: "Digital Marketing",
    image: Project5,
  },
  {
    id: "proj-27",
    slug: "live-stage-festival-promo",
    title: "Live Stage Festival Promo",
    category: "Marketing",
    image: FeaturedMusic,
  },
];
