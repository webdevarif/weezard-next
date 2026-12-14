"use client";

import React from 'react';
import Pricing from "../../components/sections/Pricing";
import Faq from "../../components/sections/Faq";
import HeroBanner from "./sections/hero-banner";
import CoreServices from "../../components/sections/core-services";
import WorkProcess from "./sections/work-process";
import BlogSection from "./sections/blogs";
import TestimonialsSection from "./sections/testimonials";
import ResultsNumber from "./sections/results-number";
import CtaVision from "./sections/cta-vision";
import Portfolio from "./sections/portfolio";
import {
  adaptFaqData,
  adaptHomeSections,
  adaptPricingPlans,
} from "@/lib/cms/page-adapters";
import { isSectionHidden } from "@/lib/validation/templates";
import type { PublicBlogPostResult } from "@/lib/cms/public-readers";
import type {
  SeedPortfolioItem,
  SeedPricingPlan,
  SeedTestimonial,
} from "@/lib/seed-data";

export interface HomePageContentProps {
  sections?: Record<string, unknown>;
  blogPosts?: PublicBlogPostResult[];
  pricingPlans?: SeedPricingPlan[];
  portfolioItems?: SeedPortfolioItem[];
  testimonials?: SeedTestimonial[];
}

/**
 * Home Page Content
 */
export function PageContent({
  sections,
  blogPosts,
  pricingPlans,
  portfolioItems,
  testimonials,
}: HomePageContentProps) {
  const cms = adaptHomeSections(sections);
  const data = {
    
    pricing: {
      header: {
        caption: "Pricing & Packages",
        title: "Explore Our Transparent and Affordable Pricing Tailored to Your Need",
        content: "It’s universally understood that better service requires more effort, which often translates to higher costs. However, we are targeting our services for small businesses, startups, new ventures and SMEs, and we understand their budget and needs. That’s why we offer IT service in packages only, no random solutions or hidden fees. Whether you're just starting out or scaling up, our pricing is built to give you a collective, and data driven result within your budget. With packages starting from just $99, you can access expert design, development, and marketing support tailored to your growth stage. Choose a plan that aligns with your goals, and let our team handle the rest."
      },
      list: [
        {
            icon: "",
            title: "Starter",
            info: "Perfect for small businesses or those seeking to build their online presence",
            price: "$99",
            features: {
                checkColor: "#2196F3",
                secondaryColor: "#FAFAFA",
                items: [
                    {
                        text: "Professional Redesign (up to 5 pages)",
                    },
                    {
                        text: "Mobile-Ready Responsiveness",
                    },
                    {
                        text: "Basic SEO Fix",
                    },
                    {
                        text: "Visitor Analysis",
                    },
                    {
                        text: "One Full Revision",
                    },
                    {
                        text: "Full Month of Support",
                    },
                ]
            },
            actionButton: {
                label: "Talk to us",
                href: "/contact-us"
            }
        },
        {
            isFeatured: true,
            icon: "",
            title: "Growth",
            info: "Ideal for growing businesses looking to get recognized as a brand and gain unique presence",
            price: "$150+",
            features: {
                checkColor: "#EAD53F",
                secondaryColor: "#092856",
                items: [
                    {
                        text: "Everything That Starter Pack Has",
                    },
                    {
                        text: "Custom Website (Up to 5 pages) + Basic eCommerce Setup",
                    },
                    {
                        text: "Mobile-Ready Responsiveness",
                    },
                    {
                        text: "Advanced SEO setup",
                    },
                    {
                        text: "Blog/News/Article Guidance for SEO",
                    },
                    {
                        text: "Social Media Integration",
                    },
                    {
                        text: "Up to 3 revision rounds",
                    },
                    {
                        text: "Full month of priority support",
                    },
                ]
            },
            actionButton: {
                label: "Get Started",
                href: "/contact-us"
            }
        },
        {
            icon: "",
            title: "Scale",
            info: "Designed for businesses that need a complete digital presence and ongoing IT support",
            price: "$300+",
            features: {
                checkColor: "#A93CFF",
                secondaryColor: "#FAFAFA",
                items: [
                    {
                        text: "Everything That Growth Pack Has",
                    },
                    {
                        text: "Custom website (Up to 8 pages) + Advanced eCommerce Setup",
                    },
                    {
                        text: "Advanced SEO Setup & strategy",
                    },
                    {
                        text: "Ongoing digital marketing support (ads, email, content, campaign)",
                    },
                    {
                        text: "Monthly performance reports",
                    },
                    {
                        text: "Unlimited revision rounds",
                    },
                    {
                        text: "Get 1 month of 24/7 premium support",
                    },
                ]
            },
            actionButton: {
                label: "Claim This Package",
                href: "/contact-us"
            }
        },
      ],
      footer: {
        title: `Create a custom price quote with <strong>Weezard</strong>`,
        button_label: "Get Your Custom Quote",
        button_url: "/contact-us"
      }
    },
    

    faqs: {
        title: "Need Help? We’ve Got You Covered!",
        categories: [
            {
                name: "Website Design",
                slug: "website-design",
                items: [
                    {
                        title: 'What does Weezard offer as part of its managed IT services?',
                        content: `Weezard provides complete, package-based digital solutions including custom website design, full-stack web development, SEO, digital marketing, and ongoing maintenance—all tailored for small businesses.`
                    },
                    {
                        title: 'Do you offer individual services like just web design or SEO?',
                        content: `Yes! You can choose a focused package for web design, custom development, or digital marketing & SEO, or bundle them together as your business grows.`
                    },
                    {
                        title: 'Who are your service packages designed for?',
                        content: `Our packages are specifically designed for small businesses, startups, new ventures, and SMEs looking for agency-grade results with transparent pricing and zero hidden fees.`
                    },
                    {
                        title: 'What is included in your Basic ($99) package?',
                        content: `The Starter ($99) package includes a professional redesign for up to 5 pages, mobile-ready responsiveness, basic SEO fixes, visitor analytics, one full revision round, and a full month of support.`
                    },
                    {
                        title: 'How do I get started with Weezard?',
                        content: `Simply click "Book a Free Consultation" or "Get Started" on any package to share your goals—we’ll schedule a discovery call and craft a tailored roadmap for your business.`
                    },
                ]
            },
            {
                name: "Web Development",
                slug: "web-development",
                items: [
                    {
                        title: 'Which modern tech stack and frameworks do you use?',
                        content: `We specialize in Next.js 15, React 19, TypeScript, Tailwind CSS, and scalable headless CMS architectures, delivering clean, high-performance, and future-proof codebases.`
                    },
                    {
                        title: 'Will my website load fast and pass Core Web Vitals?',
                        content: `Speed is a core priority. We optimize images (Next.js Image), bundle sizes, server-side rendering (SSR), and critical CSS to consistently achieve 90+ Google PageSpeed and green Core Web Vitals scores.`
                    },
                    {
                        title: 'Can I manage and update content without coding knowledge?',
                        content: `Yes! We integrate user-friendly headless CMS solutions (e.g., Sanity, Strapi, WordPress, or custom dashboards) so your team can effortlessly publish blogs, update text, and manage media.`
                    },
                    {
                        title: 'Is ongoing maintenance and security support provided?',
                        content: `We offer dedicated post-launch maintenance packages covering security updates, framework upgrades, backup monitoring, and SLA-backed troubleshooting to keep your site running smoothly 24/7.`
                    },
                    {
                        title: 'How do you ensure zero downtime during website launch?',
                        content: `We execute zero-downtime deployment pipelines using Vercel or cloud environments, conducting comprehensive pre-launch DNS checks, SSL setup, and staging verifications before going live.`
                    },
                ]
            },
            {
                name: "Digital Marketing",
                slug: "digital-marketing",
                items: [
                    {
                        title: 'What digital marketing channels and services do you offer?',
                        content: `We offer end-to-end digital growth strategies including Meta/Facebook Ads, Google Search & Display Ads, LinkedIn B2B campaigns, email marketing automation, and content marketing.`
                    },
                    {
                        title: 'How do you measure and report marketing ROI?',
                        content: `We establish clear KPIs from day one—such as Cost Per Acquisition (CPA), Return On Ad Spend (ROAS), and conversion rates—and provide transparent monthly analytics dashboards.`
                    },
                    {
                        title: 'Do you manage ad creative design and copywriting?',
                        content: `Yes, our in-house creative team designs high-converting ad visuals, video banners, and writes persuasive ad copy tailored specifically to your target audience personas.`
                    },
                    {
                        title: 'Is there a long-term contract requirement for marketing?',
                        content: `No long-term lock-ins. We offer month-to-month marketing packages and milestone-based campaigns because we believe our measurable results should earn your continued partnership.`
                    },
                    {
                        title: 'How quickly can we launch our first advertising campaign?',
                        content: `Once we complete the initial strategy briefing and asset approval (typically 3–5 business days), we can launch your campaigns and start driving targeted traffic immediately.`
                    },
                ]
            },
            {
                name: "SEO",
                slug: "seo",
                items: [
                    {
                        title: 'How soon will my website start ranking on Google?',
                        content: `SEO is a compounding strategy. While technical fixes and on-page optimizations show indexing improvements within 2 to 4 weeks, significant keyword rank growth and organic traffic gains typically materialize within 3 to 6 months.`
                    },
                    {
                        title: 'What is included in your Technical and On-Page SEO audit?',
                        content: `We audit site architecture, crawlability, XML sitemaps, structured schema markup, canonical tags, heading hierarchies, meta titles, internal linking, and mobile Core Web Vitals.`
                    },
                    {
                        title: 'How do you research and select target keywords?',
                        content: `We analyze search intent, competitor keyword gaps, monthly search volume, and ranking difficulty to identify high-intent commercial keywords that drive actual customer inquiries, not just empty clicks.`
                    },
                    {
                        title: 'Do you help with Local SEO and Google Business Profile?',
                        content: `Yes! We optimize your Google Business Profile (GBP), manage local NAP consistency, local directory citations, and localized on-page signals to dominate local search results in your target service areas.`
                    },
                    {
                        title: 'How do you track and share organic performance progress?',
                        content: `You receive comprehensive monthly reporting covering Google Search Console impressions, keyword ranking movements, organic landing page conversions, and strategic next-step recommendations.`
                    },
                ]
            },
            {
                name: "Design Branding",
                slug: "design-branding",
                items: [
                    {
                        title: 'What does a complete brand identity package include?',
                        content: `Our branding package includes primary and secondary logos, icon marks, custom color palettes, typography pairings, brand iconography, social media kit templates, and comprehensive brand guideline documentation.`
                    },
                    {
                        title: 'How many unique logo concepts and revisions do you provide?',
                        content: `We typically present 3 distinct visual directions based on in-depth market research. Once you select your favorite concept, we provide multiple refinement rounds to perfect every detail.`
                    },
                    {
                        title: 'Do you provide brand style guidelines for our internal team?',
                        content: `Yes, we deliver a comprehensive Brand Style Guide (PDF and Figma) outlining logo usage rules, spacing, do's and don'ts, color codes (HEX, RGB, CMYK, Pantone), and typography hierarchies.`
                    },
                    {
                        title: 'In which file formats will our final brand assets be delivered?',
                        content: `You will receive all vector master files (AI, EPS, SVG, PDF) alongside high-resolution raster exports (PNG with transparent backgrounds, JPG, WebP) formatted for both print and digital use.`
                    },
                    {
                        title: 'Can you modernize or refresh our existing brand without losing recognition?',
                        content: `Absolutely! We specialize in brand evolutions—refining typography, modernizing color palettes, and updating logo marks while preserving the core brand equity your existing customers know and trust.`
                    },
                ]
            },
        ],
        description: "At Weezard, we don’t just provide fully managed IT services, we create stories of success. Whether it’s designing a sleek, user-friendly website, building a custom development solution, or crafting a strategic marketing plan, our fully managed services are tailored to fit your needs. We’re here to support your business every step of the way"
    },

  }

  const pricingData = adaptPricingPlans(
    pricingPlans,
    data.pricing,
    cms?.pricing
      ? {
          caption: data.pricing.header.caption,
          title: cms.pricing.title,
          content: cms.pricing.subtitle ?? data.pricing.header.content,
        }
      : undefined,
    cms?.pricing.tiers
  );

  const adaptedFaq = adaptFaqData(
    cms?.faqs ? { ...cms.faqs, subtitle: undefined } : undefined,
    data.faqs
  );
  const adaptedByName = new Map(
    adaptedFaq.categories.map((cat) => [cat.name.toLowerCase(), cat])
  );
  const mergedCategories = data.faqs.categories.map(
    (fallbackCat) =>
      adaptedByName.get(fallbackCat.name.toLowerCase()) ?? fallbackCat
  );
  for (const cat of adaptedFaq.categories) {
    if (
      !mergedCategories.some(
        (existing) => existing.name.toLowerCase() === cat.name.toLowerCase()
      )
    ) {
      mergedCategories.push(cat);
    }
  }
  const faqData = {
    ...adaptedFaq,
    categories: mergedCategories,
    description: cms?.faqs?.subtitle || data.faqs.description,
  };

  return (
    <>
        {!isSectionHidden(sections, "hero") && (
          <HeroBanner
            badge={cms?.hero.badge}
            headline={cms?.hero.headline}
            highlightedWord={cms?.hero.highlightedWord}
            subheadline={cms?.hero.subheadline}
            primaryCta={cms?.hero.primaryCta}
            secondaryCta={cms?.hero.secondaryCta}
            heroImage={cms?.hero.heroImage}
            badges={cms?.hero.badges}
            floatingMetrics={cms?.hero.floatingMetrics}
          />
        )}
        {!isSectionHidden(sections, "coreServices") && (
          <div className="relative overflow-x-clip">
              {/* Mobile ambient cyan glow (Figma 64681:6058 "Ellipse 105") extending from hero seam into Core Services */}
              <div className="block md:hidden absolute -top-[43px] -end-[113px] w-[230px] h-[230px] rounded-full bg-[#86DDF1] blur-[200px] pointer-events-none -z-[1]" />
              {/* Mobile ambient purple glow (Figma 64684:6060 "Ellipse 105") behind Web Development card */}
              <div className="block md:hidden absolute bottom-[913px] -start-[56px] w-[230px] h-[230px] rounded-full bg-[#903DD1] blur-[200px] pointer-events-none -z-[1]" />
              {/* Mobile ambient yellow glow (Figma 64684:6061 "Ellipse 105") behind Digital Marketing card */}
              <div className="block md:hidden absolute bottom-[220px] -end-[126px] w-[230px] h-[230px] rounded-full bg-[#EAD53F] blur-[200px] pointer-events-none -z-[1]" />
              <CoreServices
                title={cms?.coreServices.title}
                subtitle={cms?.coreServices.subtitle}
                items={cms?.coreServices.items}
              />
          </div>
        )}
        {!isSectionHidden(sections, "results") && (
          <ResultsNumber
            badge={cms?.results.badge}
            title={cms?.results.title}
            description={cms?.results.description}
            bannerImage={cms?.results.bannerImage}
            metrics={cms?.results.metrics}
          />
        )}
        {!isSectionHidden(sections, "portfolio") && (
          <Portfolio
            title={cms?.portfolio.title}
            subtitle={cms?.portfolio.subtitle}
            banners={cms?.portfolio.banners}
            portfolioItems={portfolioItems}
          />
        )}
        {!isSectionHidden(sections, "pricing") && (
          <Pricing data={pricingData}/>
        )}
        {!isSectionHidden(sections, "testimonials") && (
          <TestimonialsSection
            title={cms?.testimonials.title}
            subtitle={cms?.testimonials.subtitle}
            cta={cms?.testimonials.cta}
            testimonials={testimonials}
          />
        )}
        {!isSectionHidden(sections, "workProcess") && (
          <WorkProcess
            title={cms?.workProcess.title}
            subtitle={cms?.workProcess.subtitle}
            steps={cms?.workProcess.steps}
          />
        )}
        {!isSectionHidden(sections, "blogs") && (
          <BlogSection
            title={cms?.blogs.title}
            subtitle={cms?.blogs.subtitle}
            teaserSlugs={cms?.blogs.teaserSlugs}
            posts={blogPosts}
          />
        )}
        {!isSectionHidden(sections, "ctaVision") && (
          <CtaVision
            title={cms?.ctaVision.title}
            description={cms?.ctaVision.description}
            primaryButton={
              cms?.ctaVision.cta ?? {
                label: "Book a Free Consultation",
                href: "/contact-us",
              }
            }
          />
        )}
        {!isSectionHidden(sections, "faqs") && (
          <Faq data={faqData}/>
        )}
    </>
  );
}
