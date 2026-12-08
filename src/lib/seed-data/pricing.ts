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
    isStartingPrice: false,
    priceDisplay: "$99",
    currency: "USD",
    billingLabel: "/month",
    features: [
      "Professional Redesign (up to 5 pages)",
      "Mobile-Ready Responsiveness",
      "Basic SEO Fix",
      "Visitor Analysis",
      "One Full Revision",
      "1 Month of Support",
    ],
    ctaLabel: "Get Starter Package",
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
      "Everything in Starter",
      "Custom Website (Up to 5 pages)",
      "Basic eCommerce Setup",
      "Advanced SEO Setup",
      "Blog/News Section Support",
      "Social Media Integration",
      "Up to 3 Revision Rounds",
      "1 Month of Priority Support",
    ],
    ctaLabel: "Get Growth Package",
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
      "Everything in Growth",
      "Custom Website (Up to 8 pages)",
      "Advanced eCommerce Features",
      "Strategic SEO & Marketing",
      "Monthly Performance Reports",
      "Unlimited Revision Rounds",
      "1 Month of 24/7 Premium Support",
    ],
    ctaLabel: "Get Growth+ Package",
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
