/**
 * Pure TypeScript testimonial seed data (framework-free for CLI seeding and static fallback).
 */

export type TestimonialCategory =
  | "Website Design"
  | "Web Development"
  | "Digital Marketing";

export interface SeedTestimonial {
  externalId: string;
  source: "MANUAL" | "GOOGLE";
  category: TestimonialCategory;
  authorName: string;
  authorRole: string | null;
  companyName: string | null;
  authorAvatarUrl: string | null;
  rating: number;
  quote: string;
  status: "APPROVED";
  isFeatured: boolean;
  sortOrder: number;
}

function splitRoleAndCompany(roleField: string): {
  authorRole: string;
  companyName: string | null;
} {
  const parts = roleField.split(",").map((p) => p.trim());
  if (parts.length >= 2) {
    return {
      authorRole: parts[0],
      companyName: parts.slice(1).join(", "),
    };
  }
  return { authorRole: roleField.trim(), companyName: null };
}

const RAW_REVIEWS: Array<{
  id: string;
  category: TestimonialCategory;
  rating: number;
  featured?: boolean;
  quote: string;
  name: string;
  role: string;
  avatar: string;
}> = [
  {
    id: "rev-1",
    category: "Website Design",
    rating: 5,
    quote:
      "Weezard completely transformed our outdated storefront into a clean, modern experience. Our bounce rate dropped by half within the first month.",
    name: "Aurelia Stokes",
    role: "Founder, Bloom Studio",
    avatar: "/seed-assets/reviews/testimonials/reviewer-1.png",
  },
  {
    id: "rev-2",
    category: "Web Development",
    rating: 5,
    featured: true,
    quote:
      "Working with Weezard felt like adding a senior product team overnight. They rebuilt our web app with blazing-fast load times, clean architecture, and seamless CMS workflows. Our marketing team can now ship landing pages in minutes instead of waiting weeks on engineering.",
    name: "Marcus Vance",
    role: "Operations Director, FinEdge",
    avatar: "/seed-assets/reviews/testimonials/reviewer-3.png",
  },
  {
    id: "rev-3",
    category: "Digital Marketing",
    rating: 5,
    quote:
      "Our qualified inbound leads doubled in just sixty days after launch.",
    name: "Elena Rostova",
    role: "Marketing Lead, Craftly",
    avatar: "/seed-assets/reviews/testimonials/reviewer-5.png",
  },
  {
    id: "rev-4",
    category: "Web Development",
    rating: 5,
    quote:
      "Clear communication, zero surprises, and rock-solid delivery on every single sprint.",
    name: "David Mercer",
    role: "Product Manager, Northstar",
    avatar: "/seed-assets/reviews/testimonials/reviewer-2.png",
  },
  {
    id: "rev-5",
    category: "Website Design",
    rating: 5,
    quote:
      "The new visual identity and mobile checkout flow lifted our conversion rate right out of the gate.",
    name: "Priya Nair",
    role: "Head of Growth, VeraCare",
    avatar: "/seed-assets/reviews/testimonials/reviewer-4.png",
  },
  {
    id: "rev-6",
    category: "Digital Marketing",
    rating: 5,
    quote:
      "From technical SEO audits to paid acquisition funnels, Weezard gave us a clear roadmap and transparent weekly reporting. Every dollar of ad spend now tracks directly to pipeline growth.",
    name: "Clara Jensen",
    role: "Co-Founder, BrightPath",
    avatar: "/seed-assets/reviews/testimonials/reviewer-6.png",
  },
  {
    id: "rev-7",
    category: "Website Design",
    rating: 5,
    quote:
      "They listened closely to our customers and crafted an intuitive interface that immediately boosted demo bookings.",
    name: "Hannah Abbott",
    role: "VP of Brand, LumaHealth",
    avatar: "/seed-assets/reviews/testimonials/reviewer-4.png",
  },
  {
    id: "rev-8",
    category: "Digital Marketing",
    rating: 5,
    featured: true,
    quote:
      "Before Weezard, our organic traffic had plateaued for over a year. Their content and technical SEO overhaul pushed 18 core keywords into the top three positions and cut our customer acquisition cost by nearly 40% across every campaign.",
    name: "Liam O'Connor",
    role: "CEO, Harbor Logistics",
    avatar: "/seed-assets/reviews/testimonials/reviewer-5.png",
  },
  {
    id: "rev-9",
    category: "Web Development",
    rating: 5,
    quote:
      "Fast, reliable, and genuinely invested in making our launch succeed.",
    name: "Sofia Alvarez",
    role: "CTO, Solis Energy",
    avatar: "/seed-assets/reviews/testimonials/reviewer-1.png",
  },
  {
    id: "rev-10",
    category: "Digital Marketing",
    rating: 5,
    quote:
      "Their weekly campaign insights made every decision obvious and measurable.",
    name: "Noah Brooks",
    role: "Director of Sales, PeakFit",
    avatar: "/seed-assets/reviews/testimonials/reviewer-2.png",
  },
  {
    id: "rev-11",
    category: "Website Design",
    rating: 5,
    quote:
      "Every detail—from typography to micro-interactions—felt intentional and elevated our brand instantly.",
    name: "Maya Lin",
    role: "Creative Director, Studio K",
    avatar: "/seed-assets/reviews/testimonials/reviewer-6.png",
  },
  {
    id: "rev-12",
    category: "Web Development",
    rating: 5,
    quote:
      "Migrating our legacy portal to Next.js with Weezard was effortless. Page speeds jumped from 42 to 98 on Lighthouse, and our support tickets dropped immediately.",
    name: "Tariq Hassan",
    role: "Engineering Lead, CloudNine",
    avatar: "/seed-assets/reviews/testimonials/reviewer-3.png",
  },
  {
    id: "rev-13",
    category: "Web Development",
    rating: 5,
    quote:
      "Clean code, thorough QA, and proactive recommendations throughout our entire eCommerce rebuild.",
    name: "Olivia Grant",
    role: "Founder, Oak & Thread",
    avatar: "/seed-assets/reviews/testimonials/reviewer-6.png",
  },
  {
    id: "rev-14",
    category: "Website Design",
    rating: 5,
    featured: true,
    quote:
      "Weezard redesigned our entire SaaS marketing site and onboarding experience in under three weeks. Customers constantly compliment how clear our pricing and product tours feel now, and trial-to-paid conversions are at an all-time high.",
    name: "Daniel Kim",
    role: "Head of Product, MetricFlow",
    avatar: "/seed-assets/reviews/testimonials/reviewer-2.png",
  },
  {
    id: "rev-15",
    category: "Digital Marketing",
    rating: 5,
    quote:
      "Best ROI we have seen from any digital partner in five years.",
    name: "Rachel Green",
    role: "Owner, Atelier Home",
    avatar: "/seed-assets/reviews/testimonials/reviewer-1.png",
  },
  {
    id: "rev-16",
    category: "Website Design",
    rating: 5,
    quote:
      "They turned complex B2B workflows into an effortless, approachable experience.",
    name: "Ethan Wright",
    role: "Managing Partner, Apex Advisory",
    avatar: "/seed-assets/reviews/testimonials/reviewer-5.png",
  },
  {
    id: "rev-17",
    category: "Digital Marketing",
    rating: 5,
    quote:
      "Consistent lead flow and thoughtful landing page experiments every single month.",
    name: "Nadia Patel",
    role: "Growth Manager, ZestLabs",
    avatar: "/seed-assets/reviews/testimonials/reviewer-4.png",
  },
  {
    id: "rev-18",
    category: "Web Development",
    rating: 5,
    quote:
      "Our white-label agency partnership with Weezard lets us take on complex client builds with complete confidence in quality and timelines.",
    name: "Samuel Reed",
    role: "Agency Founder, PixelCraft",
    avatar: "/seed-assets/reviews/testimonials/reviewer-3.png",
  },
];

const HOME_REVIEWS: SeedTestimonial[] = [
  {
    externalId: "home-rev-1",
    source: "MANUAL",
    category: "Website Design",
    authorName: "Marley Schleifer",
    authorRole: "Verified Client",
    companyName: "Small Business Partner",
    authorAvatarUrl: "/seed-assets/home/testimonials/author-pic-1.png",
    rating: 2,
    quote:
      "Seamlessly evisculate B2B infrastructures for integrated solutions. Energistically deliver error-free methodologies whereas open-source testing procedures. Enthusiastically utilize technically sound interfaces whereas client-focused.",
    status: "APPROVED",
    isFeatured: true,
    sortOrder: 18,
  },
  {
    externalId: "home-rev-2",
    source: "MANUAL",
    category: "Web Development",
    authorName: "Giana Schleifer",
    authorRole: "Verified Client",
    companyName: "Growth Partner",
    authorAvatarUrl: "/seed-assets/home/testimonials/author-pic-2.png",
    rating: 5,
    quote:
      "Seamlessly evisculate B2B infrastructures for integrated solutions. Energistically deliver error-free methodologies whereas open-source testing procedures. Enthusiastically utilize technically sound interfaces whereas client-focused.",
    status: "APPROVED",
    isFeatured: true,
    sortOrder: 19,
  },
  {
    externalId: "home-rev-3",
    source: "MANUAL",
    category: "Digital Marketing",
    authorName: "Jaylon Levin",
    authorRole: "Verified Client",
    companyName: "Marketing Partner",
    authorAvatarUrl: "/seed-assets/home/testimonials/author-pic-3.png",
    rating: 4.5,
    quote:
      "Seamlessly evisculate B2B infrastructures for integrated solutions. Energistically deliver error-free methodologies whereas open-source testing procedures. Enthusiastically utilize technically sound interfaces whereas client-focused.",
    status: "APPROVED",
    isFeatured: true,
    sortOrder: 20,
  },
];

export const SEED_TESTIMONIALS: SeedTestimonial[] = [
  ...RAW_REVIEWS.map((item, idx): SeedTestimonial => {
    const { authorRole, companyName } = splitRoleAndCompany(item.role);
    return {
      externalId: item.id,
      source: "MANUAL",
      category: item.category,
      authorName: item.name,
      authorRole,
      companyName,
      authorAvatarUrl: item.avatar,
      rating: item.rating,
      quote: item.quote,
      status: "APPROVED",
      isFeatured: Boolean(item.featured),
      sortOrder: idx,
    };
  }),
  ...HOME_REVIEWS,
];
