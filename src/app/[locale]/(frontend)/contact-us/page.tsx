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

interface ContactUsPageProps {
  params: Promise<{ locale: string }>;
}

/**
 * Generate metadata for the Contact Us page.
 */
export async function generateMetadata({
  params,
}: ContactUsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const page = await getValidatedPageBySlug("contact-us");

  return buildPageMetadata(page, {
    title: "Contact Us",
    description:
      "Contact Weezard to get managed IT services, web design, development, and digital marketing tailored for small businesses.",
    path: "/contact-us",
    locale,
    keywords: [
      "contact weezard",
      "managed IT services",
      "small business web design",
      "digital marketing",
      "consultation",
    ],
  });
}

/**
 * Contact Us Page
 *
 * Route: /[locale]/contact-us
 */
export default async function ContactUsPage() {
  const page = await getValidatedPageBySlug("contact-us");
  if (!page) {
    notFound();
  }

  return (
    <BaseLayout footerVariant={getTemplateFooterVariant(page.templateKey)}>
      <PageContent sections={page.sections} />
    </BaseLayout>
  );
}
