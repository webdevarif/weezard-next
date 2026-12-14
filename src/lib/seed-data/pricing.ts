/**
 * Pure TypeScript pricing seed data (framework-free for CLI seeding and static fallback).
 */

export interface SeedPricingPlan {
  slug: string;
  name: string;
  badge: string | null;
  description: string;
  monthlyCents: number;
  yearlyCents: number | null;
  isStartingPrice: boolean;
  priceDisplay: string;
  currency: string;
  billingLabel: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  isHighlighted: boolean;
  sortOrder: number;
  status: "PUBLISHED";
}

export const SEED_PRICING_PLANS: SeedPricingPlan[] = [
  {
    slug: "starter",
    name: "Starter",
    badge: null,
    description:
      "Perfect for small businesses or those seeking to build their online presence",
    monthlyCents: 9900,
    yearlyCents: null,
    isStartingPrice: true,
    priceDisplay: "$99",
    currency: "USD",
    billingLabel: "",
    features: [
      "Professional Redesign (up to 5 pages)",
      "Mobile-Ready Responsiveness",
      "Basic SEO Fix",
      "Visitor Analysis",
      "One Full Revision",
      "Full Month of Support",
    ],
    ctaLabel: "Talk to us",
    ctaHref: "/contact-us",
    isHighlighted: false,
    sortOrder: 0,
    status: "PUBLISHED",
  },
  {
    slug: "growth",
    name: "Growth",
    badge: "Most Popular",
    description:
      "Ideal for growing businesses looking to get recognized as a brand and gain unique presence",
    monthlyCents: 15000,
    yearlyCents: null,
    isStartingPrice: true,
    priceDisplay: "$150+",
    currency: "USD",
    billingLabel: "/month",
    features: [
      "Everything That Starter Pack Has",
      "Custom Website (Up to 5 pages) + Basic eCommerce Setup",
      "Mobile-Ready Responsiveness",
      "Advanced SEO setup",
      "Blog/News/Article Guidance for SEO",
      "Social Media Integration",
      "Up to 3 revision rounds",
      "Full month of priority support",
    ],
    ctaLabel: "Get Started",
    ctaHref: "/contact-us",
    isHighlighted: true,
    sortOrder: 1,
    status: "PUBLISHED",
  },
  {
    slug: "scale",
    name: "Scale",
    badge: null,
    description:
      "Designed for businesses that need a complete digital presence and ongoing IT support",
    monthlyCents: 30000,
    yearlyCents: null,
    isStartingPrice: true,
    priceDisplay: "$300+",
    currency: "USD",
    billingLabel: "/month",
    features: [
      "Everything That Growth Pack Has",
      "Custom website (Up to 8 pages) + Advanced eCommerce Setup",
      "Advanced SEO Setup & strategy",
      "Ongoing digital marketing support (ads, email, content, campaign)",
      "Monthly performance reports",
      "Unlimited revision rounds",
      "Get 1 month of 24/7 premium support",
    ],
    ctaLabel: "Claim This Package",
    ctaHref: "/contact-us",
    isHighlighted: false,
    sortOrder: 2,
    status: "PUBLISHED",
  },
];

export const CANONICAL_PRICING_TIER_SUMMARIES = SEED_PRICING_PLANS.map((p) => ({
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
