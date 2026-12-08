/**
 * Reviews Page Route Entry
 *
 * Route: /[locale]/reviews
 * Renders the Reviews page inside BaseLayout with secondary footer styling.
 */

import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getValidatedPageBySlug,
  getValidatedTestimonials,
} from "@/lib/cms/public-readers";
import {
  buildPageMetadata,
  getTemplateFooterVariant,
} from "@/lib/cms/page-adapters";
import { PageContent } from "./PageContent";
import { BaseLayout } from "@/app/layouts/BaseLayout";

export const dynamic = "force-dynamic";

interface ReviewPageProps {
  params: Promise<{ locale: string }>;
}

/**
 * Generate SEO metadata for the Reviews page.
 */
export async function generateMetadata({
  params,
}: ReviewPageProps): Promise<Metadata> {
  const { locale } = await params;
  const page = await getValidatedPageBySlug("reviews");

  return buildPageMetadata(page, {
    title: "Client Reviews",
    description:
      "Listen directly from our past clients. Discover how Weezard helps small businesses grow with web design, development, and digital marketing.",
    path: "/reviews",
    locale,
    keywords: [
      "reviews",
      "testimonials",
      "client feedback",
      "Weezard",
      "small business web agency",
    ],
  });
}

/**
 * Reviews page server component.
 */
export default async function ReviewPage() {
  const [page, testimonials] = await Promise.all([
    getValidatedPageBySlug("reviews"),
    getValidatedTestimonials(),
  ]);
  if (!page) {
    notFound();
  }

  return (
    <BaseLayout footerVariant={getTemplateFooterVariant(page.templateKey)}>
      <PageContent sections={page.sections} testimonials={testimonials} />
    </BaseLayout>
  );
}
