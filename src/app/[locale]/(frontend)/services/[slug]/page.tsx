/**
 * @fileoverview Dynamic public service route for `/[locale]/services/[slug]`.
 * Serves both seeded canonical services and custom admin-created services through
 * `ServiceTemplateRenderer` inside `BaseLayout` (`footerVariant="secondary"`),
 * guarding non-system reserved slugs before querying PostgreSQL.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BaseLayout } from "@/app/layouts/BaseLayout";
import { ServiceTemplateRenderer } from "@/components/cms/ServiceTemplateRenderer";
import { getValidatedServiceBySlug } from "@/lib/cms/public-readers";
import { buildServiceMetadata } from "@/lib/cms/service-adapters";
import { isNonSystemReservedServiceSlug } from "@/lib/cms/service-slugs";

export const dynamic = "force-dynamic";

interface DynamicServicePageProps {
  params: Promise<{ locale: string; slug: string }>;
}

const NOT_FOUND_METADATA: Metadata = {
  title: "Not Found",
  robots: { index: false, follow: false },
};

/**
 * Generates SEO metadata for published services at `/[locale]/services/[slug]`.
 * Returns `NOT_FOUND_METADATA` without a DB lookup for non-system reserved slugs.
 */
export async function generateMetadata({
  params,
}: DynamicServicePageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  if (isNonSystemReservedServiceSlug(slug)) {
    return NOT_FOUND_METADATA;
  }

  const service = await getValidatedServiceBySlug(slug);
  if (!service) {
    return NOT_FOUND_METADATA;
  }

  return buildServiceMetadata(service, locale);
}

/**
 * Dynamic Service Page
 *
 * Route: /[locale]/services/[slug]
 */
export default async function DynamicServicePage({
  params,
}: DynamicServicePageProps) {
  const { locale, slug } = await params;

  // Guard non-system reserved slugs before hitting the database
  if (isNonSystemReservedServiceSlug(slug)) {
    notFound();
  }

  const service = await getValidatedServiceBySlug(slug);
  if (!service) {
    notFound();
  }

  return (
    <BaseLayout footerVariant="secondary">
      <ServiceTemplateRenderer service={service} locale={locale} />
    </BaseLayout>
  );
}
