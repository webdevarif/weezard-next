import { Metadata } from "next";
import { generatePageMetadata } from "@/lib/metadata";
import { PageContent } from "./PageContent";
import { BaseLayout } from "@/app/layouts/BaseLayout";

interface CaseStudiesSinglePageProps {
  params: Promise<{ locale: string; slug: string }>;
}

/**
 * Generate metadata for the case study single page
 */
export async function generateMetadata({
  params,
}: CaseStudiesSinglePageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  return generatePageMetadata(
    {
      title: "Finance Management App — Case Study",
      description:
        "Explore how Weezard designed and developed the Finance Management App case study.",
      path: `/portfolio/${slug}`,
      keywords: ["case study", "portfolio", "fintech", "app development"],
    },
    locale
  );
}

/**
 * Portfolio Case Study Single Page
 *
 * Route: /[locale]/portfolio/[slug]
 */
export default function CaseStudiesSinglePage() {
  return (
      <BaseLayout footerVariant="mobile-secondary">
        <PageContent />
      </BaseLayout>
    );
}

