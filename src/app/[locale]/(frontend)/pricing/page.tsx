/**
 * Pricing Page Route
 *
 * Route: /[locale]/pricing
 * Renders the complete Pricing page layout with secondary footer variant
 * and localized SEO metadata.
 */

import { Metadata } from "next";
import { generatePageMetadata } from "@/lib/metadata";
import { PageContent } from "./PageContent";
import { BaseLayout } from "@/app/layouts/BaseLayout";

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

  return generatePageMetadata(
    {
      title: "Pricing",
      description:
        "Transparent website design and affordable SEO packages for small businesses. Explore Starter, Growth, and Scale plans starting at just $99.",
      path: "/pricing",
      keywords: [
        "pricing",
        "website packages",
        "affordable SEO packages",
        "small business web design",
        "Weezard",
      ],
    },
    locale
  );
}

/**
 * Pricing Page component wrapped in BaseLayout.
 */
export default function PricingPage() {
  return (
    <BaseLayout footerVariant="secondary">
      <PageContent />
    </BaseLayout>
  );
}
