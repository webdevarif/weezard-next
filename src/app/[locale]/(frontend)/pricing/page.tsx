/**
 * Pricing Page Route
 *
 * Route: /[locale]/pricing
 * Renders the complete Pricing page layout with secondary footer variant
 * and localized SEO metadata.
 */

import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getValidatedPageBySlug,
  getValidatedPricingPlans,
} from "@/lib/cms/public-readers";
import {
  buildPageMetadata,
  getTemplateFooterVariant,
} from "@/lib/cms/page-adapters";
import { PageContent } from "./PageContent";
import { BaseLayout } from "@/app/layouts/BaseLayout";

export const dynamic = "force-dynamic";

interface PricingPageProps {
  params: Promise<{ locale: string }>;
}

/**
 * Generate localized metadata for the Pricing page.
 */
export async function generateMetadata({
  params,
}: PricingPageProps): Promise<Metadata> {
  const { locale } = await params;
  const page = await getValidatedPageBySlug("pricing");

  return buildPageMetadata(page, {
    title: "Pricing",
    description:
      "Transparent website design and affordable SEO packages for small businesses. Explore Starter, Growth, and Scale plans starting at just $99.",
    path: "/pricing",
    locale,
    keywords: [
      "pricing",
      "website packages",
      "affordable SEO packages",
      "small business web design",
      "Weezard",
    ],
  });
}

/**
 * Pricing Page component wrapped in BaseLayout.
 */
export default async function PricingPage() {
  const [page, pricingPlans] = await Promise.all([
    getValidatedPageBySlug("pricing"),
    getValidatedPricingPlans(),
  ]);
  if (!page) {
    notFound();
  }

  return (
    <BaseLayout footerVariant={getTemplateFooterVariant(page.templateKey)}>
      <PageContent sections={page.sections} pricingPlans={pricingPlans} />
    </BaseLayout>
  );
}
