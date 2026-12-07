/**
 * Portfolio Index Page Route
 *
 * Route: /[locale]/portfolio
 */

import { Metadata } from "next";
import { generatePageMetadata } from "@/lib/metadata";
import { BaseLayout } from "@/app/layouts/BaseLayout";
import { PageContent } from "./PageContent";

interface PortfolioPageProps {
  params: Promise<{ locale: string }>;
}

/**
 * Generate SEO metadata for the Portfolio Index page.
 */
export async function generateMetadata({
  params,
}: PortfolioPageProps): Promise<Metadata> {
  const { locale } = await params;

  return generatePageMetadata(
    {
      title: "Portfolio",
      description:
        "Explore our collection of web design, web development, digital marketing, SEO, and brand design projects.",
      path: "/portfolio",
      keywords: [
        "portfolio",
        "case studies",
        "web design",
        "web development",
        "digital marketing",
        "branding",
      ],
    },
    locale
  );
}

/**
 * Portfolio Index Page Server Component wrapping PageContent inside BaseLayout.
 */
export default function PortfolioPage() {
  return (
    <BaseLayout footerVariant="secondary">
      <PageContent />
    </BaseLayout>
  );
}
