/**
 * Pricing Page Data Configuration
 *
 * Centralized, strongly typed content and configuration for all sections
 * on the Pricing page, aligned with the Figma Pricing frame (65122:6172).
 */

import type { PricingSectionDataProps } from "@/app/[locale]/components/sections/Pricing/types";
import type { FaqDataProps } from "@/app/[locale]/components/sections/Faq/types";

export interface IncludedFeatureItem {
  label: string;
}

export interface ComparisonRowItem {
  feature: string;
  starter: boolean | string;
  growth: boolean | string;
  growthPlus: boolean | string;
}

export interface WhyChooseRowItem {
  criteria: string;
  weezard: boolean;
  freelancers: boolean;
  diyBuilders: boolean;
  traditionalAgencies: boolean;
}

export interface HighlightServiceItem {
  title: string;
  description: string;
}

export const PRICING_HERO_DATA = {
  badge: "Starting at just $99",
  titleStart: "Affordable",
  titleEnd: "Packages for Small Businesses",
  description:
    "No hidden costs, no cut corners. Just powerful, fully managed website solutions wrapped in affordable seo packages for small businesses. Whether you're just starting out or scaling up, our pricing plans are built to give you everything you need within your budget.",
  ctaLabel: "View Our Packages",
  ctaHref: "#pricing-plans",
} as const;

export const EVERY_PACKAGE_DATA = {
  title: "Every Plan Comes Fully Loaded",
  description:
    "At Weezard, we don’t believe in giving you “just enough.” Every package includes design, development, SEO basics, performance tracking, and post-launch support. The difference? Just how much and how far we go for you.",
  cardTitle: "Included in all packages:",
  features: [
    { label: "Mobile-Friendly Design" },
    { label: "SEO Setup" },
    { label: "Performance Tracking" },
    { label: "Website Maintenance" },
    { label: "Dedicated Support" },
    { label: "Full Ownership of Your Site" },
  ] satisfies IncludedFeatureItem[],
};

export const PRICING_TIERS_DATA: PricingSectionDataProps = {
  header: {
    title: "Choose the Plan That Fits Your Growth",
    content:
      "From simple redesigns to complete eCommerce-ready websites, our plans can scale with any business. All packages include end-to-end service, expert guidance, and full transparency.",
  },
  list: [
    {
      title: "Starter",
      info: "Perfect for small businesses or those seeking to build their online presence",
      price: "$99",
      features: {
        checkColor: "#2196F3",
        secondaryColor: "#FAFAFA",
        items: [
          { text: "Professional Redesign (up to 5 pages)" },
          { text: "Mobile-Ready Responsiveness" },
          { text: "Basic SEO Fix" },
          { text: "Visitor Analysis" },
          { text: "One Full Revision" },
          { text: "1 Month of Support" },
        ],
      },
      actionButton: {
        label: "Get Starter Package",
        href: "/contact-us",
      },
    },
    {
      isFeatured: true,
      title: "Growth",
      info: "Ideal for growing businesses looking to get recognized as a brand and gain unique presence",
      price: "$150+",
      features: {
        checkColor: "#EAD53F",
        secondaryColor: "#092856",
        items: [
          { text: "Everything in Starter" },
          { text: "Custom Website (Up to 5 pages)" },
          { text: "Basic eCommerce Setup" },
          { text: "Advanced SEO Setup" },
          { text: "Blog/News Section Support" },
          { text: "Social Media Integration" },
          { text: "Up to 3 Revision Rounds" },
          { text: "1 Month of Priority Support" },
        ],
      },
      actionButton: {
        label: "Get Growth Package",
        href: "/contact-us",
      },
    },
    {
      title: "Scale",
      info: "Designed for businesses that need a complete digital presence and ongoing IT support",
      price: "$300+",
      features: {
        checkColor: "#A93CFF",
        secondaryColor: "#FAFAFA",
        items: [
          { text: "Everything in Growth" },
          { text: "Custom Website (Up to 8 pages)" },
          { text: "Advanced eCommerce Features" },
          { text: "Strategic SEO & Marketing" },
          { text: "Monthly Performance Reports" },
          { text: "Unlimited Revision Rounds" },
          { text: "1 Month of 24/7 Premium Support" },
        ],
      },
      actionButton: {
        label: "Get Growth+ Package",
        href: "/contact-us",
      },
    },
  ],
  footer: {
    title: "Create a custom price quote with <strong>Weezard</strong>",
    button_label: "Get Your Custom Quote",
    button_url: "/contact-us",
    mobileOnly: true,
  },
};

export const COMPARISON_TABLE_DATA = {
  title: "Side by Side Comparison of Our SEO Packages for Small Businesses",
  description:
    "Understand what each package offers at a glance. This comparison helps you choose the plan that aligns best with your business needs and growth stage.",
  rows: [
    {
      feature: "Professional Redesign",
      starter: true,
      growth: true,
      growthPlus: true,
    },
    {
      feature: "Custom Website Design",
      starter: false,
      growth: true,
      growthPlus: true,
    },
    {
      feature: "Mobile-Ready Responsiveness",
      starter: true,
      growth: true,
      growthPlus: true,
    },
    {
      feature: "Basic SEO Fix",
      starter: true,
      growth: false,
      growthPlus: false,
    },
    {
      feature: "Advanced SEO Setup & Strategy",
      starter: false,
      growth: true,
      growthPlus: true,
    },
    {
      feature: "eCommerce Setup",
      starter: false,
      growth: "Basic",
      growthPlus: "Advanced",
    },
    {
      feature: "Blog/News/Article Guidance",
      starter: false,
      growth: true,
      growthPlus: true,
    },
    {
      feature: "Social Media Integration",
      starter: false,
      growth: true,
      growthPlus: true,
    },
    {
      feature: "Digital Marketing Support",
      starter: false,
      growth: false,
      growthPlus: true,
    },
    {
      feature: "Monthly Performance Reports",
      starter: false,
      growth: false,
      growthPlus: true,
    },
    {
      feature: "Revision Rounds",
      starter: "1",
      growth: "3",
      growthPlus: "Unlimited",
    },
    {
      feature: "Support Duration",
      starter: "1 Month",
      growth: "1 Month Priority",
      growthPlus: "1 Month 24/7 Premium",
    },
  ] satisfies ComparisonRowItem[],
};

export const CTA_BANNER_DATA = {
  title: "Not Sure What You Need? Let’s Talk",
  description:
    "Every business is unique, and your website should reflect that. Book a free consultation with our team where we’ll help you pick the perfect plan based on your goals.",
  primaryButton: {
    label: "Book Free Consultation",
    href: "/contact-us",
  },
  secondaryButton: {
    label: "Request a Custom Quote",
    href: "/contact-us",
  },
};

export const WHY_CHOOSE_DATA = {
  title: "Weezard vs. The Rest: What Sets Us Apart",
  description:
    "Choosing the right partner for your website can be very critical sometimes. Here's how Weezard stands out in delivering value, quality, and support and you can compare by yourself.",
  rows: [
    {
      criteria: "Custom Design",
      weezard: true,
      freelancers: true,
      diyBuilders: false,
      traditionalAgencies: true,
    },
    {
      criteria: "SEO Optimization",
      weezard: true,
      freelancers: false,
      diyBuilders: false,
      traditionalAgencies: true,
    },
    {
      criteria: "eCommerce Integration",
      weezard: true,
      freelancers: false,
      diyBuilders: true,
      traditionalAgencies: true,
    },
    {
      criteria: "Dedicated Support",
      weezard: true,
      freelancers: false,
      diyBuilders: false,
      traditionalAgencies: false,
    },
    {
      criteria: "Affordable Pricing",
      weezard: true,
      freelancers: true,
      diyBuilders: true,
      traditionalAgencies: false,
    },
    {
      criteria: "Quick Turnaround",
      weezard: true,
      freelancers: false,
      diyBuilders: true,
      traditionalAgencies: false,
    },
  ] satisfies WhyChooseRowItem[],
};

export const SERVICES_HIGHLIGHT_DATA = {
  title: "Beyond Websites: Comprehensive Digital Solutions",
  description:
    "We offer a range of services to support your digital growth. Explore how Weezard can assist you beyond just website design.",
  badge: "Services",
  items: [
    {
      title: "Brand Identity Design",
      description: "Crafting logos and brand materials that resonate.",
    },
    {
      title: "Digital Marketing",
      description: "Strategies to increase your online visibility and reach.",
    },
    {
      title: "Content Creation",
      description: "Engaging content to attract and retain your audience.",
    },
    {
      title: "Website Maintenance",
      description: "Ongoing support to keep your site updated and secure.",
    },
  ] satisfies HighlightServiceItem[],
};

export const SOLUTIONS_DATA = {
  title: "Built to Grow With You",
  description:
    "Your needs evolve, and so should your website. That’s why our plans are flexible. Upgrade anytime, add new pages or features, or scale your support as your business grows.",
};

export const CUSTOM_PLAN_DATA = {
  title: "Want a Custom Plan?",
  description:
    "Have something unique in mind? We also build custom websites tailored to your specific needs. Integrate CRM integrations, or advanced UI features seamlessly. Let’s talk about your idea and turn it into a live, working product.",
  buttonLabel: "Request a Custom Quote",
  buttonHref: "/contact-us",
};

export const PRICING_FAQ_DATA: FaqDataProps = {
  title: "Questions About Our Pricing?",
  info: "Got questions? You’re not alone. Here are a few common things small business owners ask us before they get started.",
  defaultOpenIndex: 1,
  categories: [
    {
      name: "Pricing",
      slug: "pricing",
      items: [
        {
          title: "Can I upgrade my plan later?",
          content:
            "Yes! You can move to a higher-tier plan anytime as your business grows.",
        },
        {
          title: "Are there any hidden fees?",
          content:
            "No, never. Every package comes with clear, upfront pricing and defined deliverables—so you always know exactly what you’re paying for.",
        },
        {
          title: "Do I need to pay extra for SEO?",
          content:
            "No! Built-in SEO is part of every package. Starter covers basic SEO fixes, while Growth and Scale include advanced SEO setup, content guidance, and ongoing strategy.",
        },
        {
          title: "What’s your revision policy?",
          content:
            "We include 1 full revision in Starter, up to 3 revision rounds in Growth, and unlimited revision rounds in Scale so your website launches exactly as envisioned.",
        },
        {
          title: "Will I own my website?",
          content:
            "Yes, 100%. Once launched, you retain full ownership of your website, domain, content, and code with zero lock-in.",
        },
      ],
    },
  ],
  question: {
    title: "Still have a questions?",
    button_label: "Contact Us",
    button_url: "/contact-us",
  },
  description:
    "Choosing the right web design service can make all the difference in how your business is perceived online. At Weezard, we combine thoughtful design, reliable development, and marketing strategy to give small businesses a powerful digital presence. With our transparent pricing, dedicated support, and scalable solutions, we’re here to help you grow. No guesswork, no hidden fees. Whether you're starting from scratch or looking to upgrade, our website packages and affordable SEO packages for small businesses are designed to give you results without breaking the bank.",
};
