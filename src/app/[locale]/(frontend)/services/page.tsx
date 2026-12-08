import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getValidatedPageBySlug,
  getValidatedPricingPlans,
  getValidatedServices,
} from "@/lib/cms/public-readers";
import {
  buildPageMetadata,
  getTemplateFooterVariant,
} from "@/lib/cms/page-adapters";
import { PageContent } from "./PageContent";
import { BaseLayout } from "@/app/layouts/BaseLayout";

export const dynamic = "force-dynamic";

interface ServicesPageProps {
  params: Promise<{ locale: string }>;
}

/**
 * Generate metadata for the services page
 */
export async function generateMetadata({
  params,
}: ServicesPageProps): Promise<Metadata> {
  const { locale } = await params;
  const page = await getValidatedPageBySlug("services");

  return buildPageMetadata(page, {
    title: "Professional Digital Solutions & Services for Growing Businesses",
    description:
      "Discover tailored web design, custom web development, and digital marketing services designed to scale your business and drive measurable growth.",
    path: "/services",
    locale,
    keywords: [
      "digital services",
      "web design services",
      "web development agency",
      "digital marketing packages",
      "small business IT solutions",
    ],
  });
}

/**
 * Services Page
 *
 * Route: /[locale]/services
 */
export default async function ServicesPage() {
  const [page, services, pricingPlans] = await Promise.all([
    getValidatedPageBySlug("services"),
    getValidatedServices(),
    getValidatedPricingPlans(),
  ]);
  if (!page) {
    notFound();
  }

  return (
    <BaseLayout footerVariant={getTemplateFooterVariant(page.templateKey)}>
      <PageContent
        sections={page.sections}
        services={services}
        pricingPlans={pricingPlans}
      />
    </BaseLayout>
  );
}
