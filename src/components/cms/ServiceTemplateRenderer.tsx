/**
 * @fileoverview Shared service template renderer powering both the 3 canonical service pages
 * (`web-design`, `web-development`, `digital-marketing`) and custom `/services/[slug]` pages
 * by switching on `service.templateKey`.
 */

import React from "react";
import { notFound } from "next/navigation";
import type { PublicServiceResult } from "@/lib/cms/public-readers";
import { PageContent as WebDesignPageContent } from "@/app/[locale]/(frontend)/services/web-design/PageContent";
import { PageContent as WebDevelopmentPageContent } from "@/app/[locale]/(frontend)/services/web-development/PageContent";
import { PageContent as DigitalMarketingPageContent } from "@/app/[locale]/(frontend)/services/digital-marketing/PageContent";

export interface ServiceTemplateRendererProps {
  service: PublicServiceResult;
  locale?: string;
}

/**
 * Renders the corresponding service template `PageContent` for `service.templateKey`
 * using validated `service.sections` JSON and `service.heroImageUrl`.
 */
export function ServiceTemplateRenderer({
  service,
}: ServiceTemplateRendererProps) {
  switch (service.templateKey) {
    case "web-design":
      return (
        <WebDesignPageContent
          sections={service.sections}
          heroImageUrl={service.heroImageUrl}
        />
      );
    case "web-development":
      return (
        <WebDevelopmentPageContent
          sections={service.sections}
          heroImageUrl={service.heroImageUrl}
        />
      );
    case "digital-marketing":
      return (
        <DigitalMarketingPageContent
          sections={service.sections}
          heroImageUrl={service.heroImageUrl}
        />
      );
    default:
      notFound();
  }
}

export default ServiceTemplateRenderer;
