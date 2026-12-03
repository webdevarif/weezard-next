/**
 * Reviews Testimonials Data
 *
 * Curated client reviews segmented across Website Design, Web Development,
 * and Digital Marketing with varied quote lengths to preserve the Figma
 * 3-column staggered masonry rhythm across paginated pages.
 */

import Reviewer1 from "./assets/reviewer-1.png";
import Reviewer2 from "./assets/reviewer-2.png";
import Reviewer3 from "./assets/reviewer-3.png";
import Reviewer4 from "./assets/reviewer-4.png";
import Reviewer5 from "./assets/reviewer-5.png";
import Reviewer6 from "./assets/reviewer-6.png";
import { ReviewCategory, ReviewItem } from "./types";

export const REVIEW_CATEGORIES: ReviewCategory[] = [
  "All",
  "Website Design",
  "Web Development",
  "Digital Marketing",
];

export const REVIEWS_PER_PAGE = 6;

export const CLIENT_REVIEWS: ReviewItem[] = [
  // Page 1 (6 items — varied heights matching Figma masonry layout)
  {
    id: "rev-1",
    category: "Website Design",
    rating: 5,
    quote:
      "Weezard completely transformed our outdated storefront into a clean, modern experience. Our bounce rate dropped by half within the first month.",
    name: "Aurelia Stokes",
    role: "Founder, Bloom Studio",
    avatar: Reviewer1,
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
    avatar: Reviewer3,
  },
  {
    id: "rev-3",
    category: "Digital Marketing",
    rating: 5,
    quote:
      "Our qualified inbound leads doubled in just sixty days after launch.",
    name: "Elena Rostova",
    role: "Marketing Lead, Craftly",
    avatar: Reviewer5,
  },
  {
    id: "rev-4",
    category: "Web Development",
    rating: 5,
    quote:
      "Clear communication, zero surprises, and rock-solid delivery on every single sprint.",
    name: "David Mercer",
    role: "Product Manager, Northstar",
    avatar: Reviewer2,
  },
  {
    id: "rev-5",
    category: "Website Design",
    rating: 5,
    quote:
      "The new visual identity and mobile checkout flow lifted our conversion rate right out of the gate.",
    name: "Priya Nair",
    role: "Head of Growth, VeraCare",
    avatar: Reviewer4,
  },
  {
    id: "rev-6",
    category: "Digital Marketing",
    rating: 5,
    quote:
      "From technical SEO audits to paid acquisition funnels, Weezard gave us a clear roadmap and transparent weekly reporting. Every dollar of ad spend now tracks directly to pipeline growth.",
    name: "Clara Jensen",
    role: "Co-Founder, BrightPath",
    avatar: Reviewer6,
  },

  // Page 2 (6 items)
  {
    id: "rev-7",
    category: "Website Design",
    rating: 5,
    quote:
      "They listened closely to our customers and crafted an intuitive interface that immediately boosted demo bookings.",
    name: "Hannah Abbott",
    role: "VP of Brand, LumaHealth",
    avatar: Reviewer4,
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
    avatar: Reviewer5,
  },
  {
    id: "rev-9",
    category: "Web Development",
    rating: 5,
    quote:
      "Fast, reliable, and genuinely invested in making our launch succeed.",
    name: "Sofia Alvarez",
    role: "CTO, Solis Energy",
    avatar: Reviewer1,
  },
  {
    id: "rev-10",
    category: "Digital Marketing",
    rating: 5,
    quote:
      "Their weekly campaign insights made every decision obvious and measurable.",
    name: "Noah Brooks",
    role: "Director of Sales, PeakFit",
    avatar: Reviewer2,
  },
  {
    id: "rev-11",
    category: "Website Design",
    rating: 5,
    quote:
      "Every detail—from typography to micro-interactions—felt intentional and elevated our brand instantly.",
    name: "Maya Lin",
    role: "Creative Director, Studio K",
    avatar: Reviewer6,
  },
  {
    id: "rev-12",
    category: "Web Development",
    rating: 5,
    quote:
      "Migrating our legacy portal to Next.js with Weezard was effortless. Page speeds jumped from 42 to 98 on Lighthouse, and our support tickets dropped immediately.",
    name: "Tariq Hassan",
    role: "Engineering Lead, CloudNine",
    avatar: Reviewer3,
  },

  // Page 3 (6 items)
  {
    id: "rev-13",
    category: "Web Development",
    rating: 5,
    quote:
      "Clean code, thorough QA, and proactive recommendations throughout our entire eCommerce rebuild.",
    name: "Olivia Grant",
    role: "Founder, Oak & Thread",
    avatar: Reviewer6,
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
    avatar: Reviewer2,
  },
  {
    id: "rev-15",
    category: "Digital Marketing",
    rating: 5,
    quote:
      "Best ROI we have seen from any digital partner in five years.",
    name: "Rachel Green",
    role: "Owner, Atelier Home",
    avatar: Reviewer1,
  },
  {
    id: "rev-16",
    category: "Website Design",
    rating: 5,
    quote:
      "They turned complex B2B workflows into an effortless, approachable experience.",
    name: "Ethan Wright",
    role: "Managing Partner, Apex Advisory",
    avatar: Reviewer5,
  },
  {
    id: "rev-17",
    category: "Digital Marketing",
    rating: 5,
    quote:
      "Consistent lead flow and thoughtful landing page experiments every single month.",
    name: "Nadia Patel",
    role: "Growth Manager, ZestLabs",
    avatar: Reviewer4,
  },
  {
    id: "rev-18",
    category: "Web Development",
    rating: 5,
    quote:
      "Our white-label agency partnership with Weezard lets us take on complex client builds with complete confidence in quality and timelines.",
    name: "Samuel Reed",
    role: "Agency Founder, PixelCraft",
    avatar: Reviewer3,
  },
];
