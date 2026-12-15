import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { generatePageMetadata } from "@/lib/metadata";
import { isReservedPortfolioSlug } from "@/lib/cms/portfolio-slugs";
import {
  getValidatedPageBySlug,
  getValidatedPortfolioItemBySlug,
} from "@/lib/cms/public-readers";
import { PageContent } from "./PageContent";
import { BaseLayout } from "@/app/layouts/BaseLayout";

export const dynamic = "force-dynamic";

interface CaseStudiesSinglePageProps {
  params: Promise<{ locale: string; slug: string }>;
}

const NOT_FOUND_METADATA: Metadata = {
  title: "Not Found",
  robots: { index: false, follow: false },
};

/**
 * Generate metadata for the case study single page
 */
export async function generateMetadata({
  params,
}: CaseStudiesSinglePageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  if (isReservedPortfolioSlug(slug)) {
    return NOT_FOUND_METADATA;
  }

  const item = await getValidatedPortfolioItemBySlug(slug);
  if (!item) {
    return NOT_FOUND_METADATA;
  }

  return generatePageMetadata(
    {
      title: `${item.title} — Case Study`,
      description: item.summary,
      path: `/portfolio/${item.slug}`,
      image: item.thumbnailUrl ?? undefined,
      keywords:
        item.tags.length > 0
          ? item.tags
          : ["case study", "portfolio", item.category.toLowerCase(), item.slug],
    },
    locale
  );
}

/**
 * Portfolio Case Study Single Page
 *
 * Route: /[locale]/portfolio/[slug]
 */
export default async function CaseStudiesSinglePage({
  params,
}: CaseStudiesSinglePageProps) {
  const { slug } = await params;

  if (isReservedPortfolioSlug(slug)) {
    notFound();
  }

  const [item, portfolioPage] = await Promise.all([
    getValidatedPortfolioItemBySlug(slug),
    getValidatedPageBySlug("portfolio"),
  ]);

  if (!item) {
    notFound();
  }

  return (
    <BaseLayout footerVariant="mobile-secondary">
      <PageContent item={item} sections={portfolioPage?.sections} />
    </BaseLayout>
  );
}

