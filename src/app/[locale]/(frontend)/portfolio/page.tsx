/**
 * Portfolio Index Page Route
 *
 * Route: /[locale]/portfolio
 */

import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getValidatedPageBySlug,
  getValidatedPortfolioItems,
} from "@/lib/cms/public-readers";
import {
  buildPageMetadata,
  getTemplateFooterVariant,
} from "@/lib/cms/page-adapters";
import { BaseLayout } from "@/app/layouts/BaseLayout";
import { PageContent } from "./PageContent";

export const dynamic = "force-dynamic";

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
  const page = await getValidatedPageBySlug("portfolio");

  return buildPageMetadata(page, {
    title: "Portfolio",
    description:
      "Explore our collection of web design, web development, digital marketing, SEO, and brand design projects.",
    path: "/portfolio",
    locale,
    keywords: [
      "portfolio",
      "case studies",
      "web design",
      "web development",
      "digital marketing",
      "branding",
    ],
  });
}

/**
 * Portfolio Index Page Server Component wrapping PageContent inside BaseLayout.
 */
export default async function PortfolioPage() {
  const [page, portfolioItems] = await Promise.all([
    getValidatedPageBySlug("portfolio"),
    getValidatedPortfolioItems(),
  ]);
  if (!page) {
    notFound();
  }

  return (
    <BaseLayout footerVariant={getTemplateFooterVariant(page.templateKey)}>
      <PageContent sections={page.sections} portfolioItems={portfolioItems} />
    </BaseLayout>
  );
}
