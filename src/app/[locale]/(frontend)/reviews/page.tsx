/**
 * Reviews Page Route Entry
 *
 * Route: /[locale]/reviews
 * Renders the Reviews page inside BaseLayout with secondary footer styling.
 */

import { Metadata } from "next";
import { generatePageMetadata } from "@/lib/metadata";
import { PageContent } from "./PageContent";
import { BaseLayout } from "@/app/layouts/BaseLayout";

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

  return generatePageMetadata(
    {
      title: "Client Reviews",
      description:
        "Listen directly from our past clients. Discover how Weezard helps small businesses grow with web design, development, and digital marketing.",
      path: "/reviews",
      keywords: [
        "reviews",
        "testimonials",
        "client feedback",
        "Weezard",
        "small business web agency",
      ],
    },
    locale
  );
}

/**
 * Reviews page server component.
 */
export default function ReviewPage() {
  return (
    <BaseLayout footerVariant="mobile-secondary">
      <PageContent />
    </BaseLayout>
  );
}
