/**
 * @fileoverview Shared template renderer powering both the 8 core marketing pages
 * and custom `/[slug]` pages by switching on `page.templateKey`.
 */

import React from "react";
import { notFound } from "next/navigation";
import type {
  PublicBlogPostResult,
  PublicPageResult,
  PublicServiceSummary,
} from "@/lib/cms/public-readers";
import type {
  SeedPortfolioItem,
  SeedPricingPlan,
  SeedTestimonial,
} from "@/lib/seed-data";
import { PageContent as HomePageContent } from "@/app/[locale]/(frontend)/(home)/PageContent";
import { PageContent as AboutUsPageContent } from "@/app/[locale]/(frontend)/about-us/PageContent";
import { PageContent as ContactUsPageContent } from "@/app/[locale]/(frontend)/contact-us/PageContent";
import { PageContent as PricingPageContent } from "@/app/[locale]/(frontend)/pricing/PageContent";
import { BlogPageContent } from "@/app/[locale]/(frontend)/blog/PageContent";
import { PageContent as PortfolioPageContent } from "@/app/[locale]/(frontend)/portfolio/PageContent";
import { PageContent as ReviewsPageContent } from "@/app/[locale]/(frontend)/reviews/PageContent";
import { PageContent as ServicesPageContent } from "@/app/[locale]/(frontend)/services/PageContent";

export interface PageTemplateRendererProps {
  page: PublicPageResult;
  locale?: string;
  services?: PublicServiceSummary[];
  blogPosts?: PublicBlogPostResult[];
  pricingPlans?: SeedPricingPlan[];
  portfolioItems?: SeedPortfolioItem[];
  testimonials?: SeedTestimonial[];
}

/**
 * Renders the corresponding marketing template `PageContent` for `page.templateKey`
 * using validated `page.sections` JSON.
 */
export function PageTemplateRenderer({
  page,
  services,
  blogPosts,
  pricingPlans,
  portfolioItems,
  testimonials,
}: PageTemplateRendererProps) {
  switch (page.templateKey) {
    case "home":
      return (
        <HomePageContent
          sections={page.sections}
          blogPosts={blogPosts}
          pricingPlans={pricingPlans}
          portfolioItems={portfolioItems}
          testimonials={testimonials}
        />
      );
    case "about-us":
      return <AboutUsPageContent sections={page.sections} />;
    case "contact-us":
      return <ContactUsPageContent sections={page.sections} />;
    case "pricing":
      return (
        <PricingPageContent
          sections={page.sections}
          pricingPlans={pricingPlans}
        />
      );
    case "blog":
      return <BlogPageContent sections={page.sections} blogPosts={blogPosts} />;
    case "portfolio":
      return (
        <PortfolioPageContent
          sections={page.sections}
          portfolioItems={portfolioItems}
        />
      );
    case "reviews":
      return (
        <ReviewsPageContent
          sections={page.sections}
          testimonials={testimonials}
        />
      );
    case "services":
      return (
        <ServicesPageContent
          sections={page.sections}
          services={services}
          pricingPlans={pricingPlans}
        />
      );
    default:
      notFound();
  }
}

export default PageTemplateRenderer;
