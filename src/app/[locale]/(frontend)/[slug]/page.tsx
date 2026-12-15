/**
 * @fileoverview Dynamic public CMS page renderer for custom `/[locale]/[slug]` routes.
 * Enforces reserved-slug protection before reading published pages from PostgreSQL
 * and delegates rendering to `PageTemplateRenderer` inside `BaseLayout`.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BaseLayout } from "@/app/layouts/BaseLayout";
import { PageTemplateRenderer } from "@/components/cms/PageTemplateRenderer";
import {
  buildPageMetadata,
  getTemplateFooterVariant,
} from "@/lib/cms/page-adapters";
import { isReservedPageSlug } from "@/lib/cms/page-slugs";
import {
  getValidatedBlogPosts,
  getValidatedPageBySlug,
  getValidatedPortfolioItems,
  getValidatedPricingPlans,
  getValidatedServices,
  getValidatedTestimonials,
} from "@/lib/cms/public-readers";

export const dynamic = "force-dynamic";

interface CustomCmsPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

const NOT_FOUND_METADATA: Metadata = {
  title: "Not Found",
  robots: { index: false, follow: false },
};

/**
 * Generates SEO metadata for published custom CMS pages.
 * Blocks reserved slugs immediately to prevent duplicate routes or leaked metadata.
 */
export async function generateMetadata({
  params,
}: CustomCmsPageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  if (isReservedPageSlug(slug)) {
    return NOT_FOUND_METADATA;
  }

  const page = await getValidatedPageBySlug(slug);
  if (!page) {
    return NOT_FOUND_METADATA;
  }

  return buildPageMetadata(page, {
    title: page.title,
    description: page.seoDescription ?? "",
    path: `/${slug}`,
    locale,
    ogImage: page.ogImageUrl ?? undefined,
  });
}

/**
 * Custom CMS Page
 *
 * Route: /[locale]/[slug]
 */
export default async function CustomCmsPage({ params }: CustomCmsPageProps) {
  const { locale, slug } = await params;

  // Guard against reserved core, locale, and platform slugs before querying DB
  if (isReservedPageSlug(slug)) {
    notFound();
  }

  const page = await getValidatedPageBySlug(slug);
  if (!page) {
    notFound();
  }

  const [services, blogPosts, pricingPlans, portfolioItems, testimonials] =
    await Promise.all([
      page.templateKey === "services" ? getValidatedServices() : Promise.resolve(undefined),
      page.templateKey === "blog" || page.templateKey === "home"
        ? getValidatedBlogPosts()
        : Promise.resolve(undefined),
      page.templateKey === "home" ||
      page.templateKey === "pricing" ||
      page.templateKey === "services"
        ? getValidatedPricingPlans()
        : Promise.resolve(undefined),
      page.templateKey === "home" || page.templateKey === "portfolio"
        ? getValidatedPortfolioItems()
        : Promise.resolve(undefined),
      page.templateKey === "home" || page.templateKey === "reviews"
        ? getValidatedTestimonials()
        : Promise.resolve(undefined),
    ]);

  return (
    <BaseLayout footerVariant={getTemplateFooterVariant(page.templateKey)}>
      <PageTemplateRenderer
        page={page}
        locale={locale}
        services={services}
        blogPosts={blogPosts}
        pricingPlans={pricingPlans}
        portfolioItems={portfolioItems}
        testimonials={testimonials}
      />
    </BaseLayout>
  );
}
