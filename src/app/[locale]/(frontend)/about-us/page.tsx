import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getValidatedPageBySlug } from "@/lib/cms/public-readers";
import {
  buildPageMetadata,
  getTemplateFooterVariant,
} from "@/lib/cms/page-adapters";
import { PageContent } from "./PageContent";
import { BaseLayout } from "@/app/layouts/BaseLayout";

export const dynamic = "force-dynamic";

interface AboutPageProps {
  params: Promise<{ locale: string }>;
}

/**
 * Generate metadata for the about us page
 */
export async function generateMetadata({
  params,
}: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  const page = await getValidatedPageBySlug("about-us");

  return buildPageMetadata(page, {
    title: "About Us",
    description: "Learn more about our company and mission",
    path: "/about-us",
    locale,
    keywords: ["about", "company", "mission", "team"],
  });
}

/**
 * About Us Page
 *
 * Route: /[locale]/about-us
 */
export default async function AboutPage() {
  const page = await getValidatedPageBySlug("about-us");
  if (!page) {
    notFound();
  }

  return (
    <BaseLayout footerVariant={getTemplateFooterVariant(page.templateKey)}>
      <PageContent sections={page.sections} />
    </BaseLayout>
  );
}
