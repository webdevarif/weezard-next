import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import {
  getValidatedBlogPosts,
  getValidatedPageBySlug,
  getValidatedPortfolioItems,
  getValidatedPricingPlans,
  getValidatedTestimonials,
} from "@/lib/cms/public-readers";
import {
  buildPageMetadata,
  getTemplateFooterVariant,
} from "@/lib/cms/page-adapters";
import { PageContent } from "./PageContent";
import { BaseLayout } from "@/app/layouts/BaseLayout";

export const dynamic = "force-dynamic";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

/**
 * Generate metadata for the home page
 */
export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  const page = await getValidatedPageBySlug("home");

  return buildPageMetadata(page, {
    title: t("title"),
    description: t("description"),
    path: "/",
    locale,
    keywords: ["nextjs", "starter", "i18n", "themes", "animations"],
  });
}

/**
 * Home Page
 *
 * Main landing page with full marketing layout:
 * - Smooth scrolling (Lenis)
 * - Animations (GSAP, Framer Motion)
 *
 * Route: /[locale]/
 */
export default async function HomePage() {
  const [page, blogPosts, pricingPlans, portfolioItems, testimonials] =
    await Promise.all([
      getValidatedPageBySlug("home"),
      getValidatedBlogPosts(),
      getValidatedPricingPlans(),
      getValidatedPortfolioItems(),
      getValidatedTestimonials(),
    ]);
  if (!page) {
    notFound();
  }

  return (
    <BaseLayout footerVariant={getTemplateFooterVariant(page.templateKey)}>
      <PageContent
        sections={page.sections}
        blogPosts={blogPosts}
        pricingPlans={pricingPlans}
        portfolioItems={portfolioItems}
        testimonials={testimonials}
      />
    </BaseLayout>
  );
}
