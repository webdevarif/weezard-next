"use client";

/**
 * Portfolio Single (Case Study) Page Content
 *
 * Composes modular sections matching Figma frame 68297:36319:
 * 1. Hero banner with frosted-glass metadata strip
 * 2. Project overview (key insight + narrative + metadata table)
 * 3. Shared CaseVideoSection (interactive video lightbox)
 * 4. Features showcase (heading + comparison matrix banner)
 * 5. Opportunity narrative + stacked showcase gallery
 * 6. Shared Faq section
 */

import CaseVideoSection from "@/app/[locale]/components/sections/case-video";
import Faq from "@/app/[locale]/components/sections/Faq";
import { adaptFaqData } from "@/lib/cms/page-adapters";
import type { SeedPortfolioItem } from "@/lib/seed-data";
import { safeHttpUrlSchema } from "@/lib/validation/cms";
import { CASE_STUDY_DATA } from "./content";
import PortfolioSingleHeroSection from "./sections/hero";
import ProjectOverviewSection from "./sections/project-overview";
import FeaturesShowcaseSection from "./sections/features-showcase";
import OpportunitySection from "./sections/opportunity";
import type { CaseStudyMetaItem, CaseStudyPageData } from "./types";

export interface PortfolioSinglePageContentProps {
  item?: SeedPortfolioItem;
  sections?: Record<string, unknown>;
}

const RESERVED_METADATA_LABELS = new Set([
  "client",
  "date",
  "role",
  "website",
]);

function toParagraphs(raw?: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(/\r?\n\s*\r?\n|\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function formatWebsiteLabel(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
}

function buildCaseStudyData(
  item: SeedPortfolioItem,
  sections?: Record<string, unknown>
): CaseStudyPageData {
  const resolvedMedia =
    item.media.length > 0
      ? item.media.map((m) => ({
          url: m.url,
          alt: m.altText || item.title,
          caption: m.caption || undefined,
        }))
      : (item.caseStudy?.gallery ?? []).map((g) => ({
          url: g.src,
          alt: g.alt || item.title,
          caption: g.caption,
        }));

  const heroBaseMetadata: CaseStudyMetaItem[] = [];
  const overviewBaseMetadata: CaseStudyMetaItem[] = [];

  if (item.clientName?.trim()) {
    const clientEntry = { label: "Client", value: item.clientName.trim() };
    heroBaseMetadata.push(clientEntry);
    overviewBaseMetadata.push(clientEntry);
  }

  if (item.caseStudy?.timeline?.trim()) {
    const dateEntry = { label: "Date", value: item.caseStudy.timeline.trim() };
    heroBaseMetadata.push(dateEntry);
    overviewBaseMetadata.push(dateEntry);
  }

  if (item.caseStudy?.role?.trim()) {
    const roleEntry = { label: "Role", value: item.caseStudy.role.trim() };
    heroBaseMetadata.push(roleEntry);
    overviewBaseMetadata.push(roleEntry);
  }

  if (item.projectUrl) {
    const parsedUrl = safeHttpUrlSchema.safeParse(item.projectUrl);
    if (parsedUrl.success) {
      heroBaseMetadata.push({
        label: "Website",
        value: formatWebsiteLabel(parsedUrl.data),
        href: parsedUrl.data,
      });
      overviewBaseMetadata.push({
        label: "Website",
        value: parsedUrl.data,
        href: parsedUrl.data,
      });
    }
  }

  const seenLabels = new Set(
    heroBaseMetadata.map((m) => m.label.trim().toLowerCase())
  );
  const extraMetrics: CaseStudyMetaItem[] = [];
  for (const metric of item.caseStudy?.metrics ?? []) {
    const label = metric.label.trim();
    const value = metric.value.trim();
    if (!label || !value) continue;
    const normalized = label.toLowerCase();
    if (
      RESERVED_METADATA_LABELS.has(normalized) ||
      seenLabels.has(normalized)
    ) {
      continue;
    }
    seenLabels.add(normalized);
    extraMetrics.push({ label, value });
  }

  const overviewParagraphs = toParagraphs(
    item.caseStudy?.overview?.trim() || item.summary
  );
  const challengeParagraphs = toParagraphs(item.challenge);
  const solutionParagraphs = toParagraphs(item.solution);

  const rawFaqs = (
    sections as { faqs?: Parameters<typeof adaptFaqData>[0] } | undefined
  )?.faqs;

  return {
    hero: {
      title: item.title,
      backgroundImage: resolvedMedia[0]?.url ?? item.thumbnailUrl ?? null,
      metadata: [...heroBaseMetadata, ...extraMetrics],
    },
    overview: {
      heading: "Project Overview",
      paragraphs:
        overviewParagraphs.length > 0 ? overviewParagraphs : [item.summary],
      deliverables: item.caseStudy?.deliverables ?? [],
      metadata: [...overviewBaseMetadata, ...extraMetrics],
    },
    features: {
      heading: "The Challenge",
      paragraphs:
        challengeParagraphs.length > 0 ? challengeParagraphs : [item.challenge],
      bannerImage: resolvedMedia[1]?.url ?? null,
      bannerAlt: resolvedMedia[1]?.alt || `${item.title} feature showcase`,
    },
    opportunity: {
      heading: "The Solution",
      paragraphs:
        solutionParagraphs.length > 0 ? solutionParagraphs : [item.solution],
      images: resolvedMedia.slice(2).map((m) => ({
        src: m.url,
        alt: m.alt,
      })),
    },
    faqs: adaptFaqData(rawFaqs, CASE_STUDY_DATA.faqs),
  };
}

export function PageContent({
  item,
  sections,
}: PortfolioSinglePageContentProps) {
  const data = item ? buildCaseStudyData(item, sections) : CASE_STUDY_DATA;

  return (
    <>
      <PortfolioSingleHeroSection data={data.hero} />
      <ProjectOverviewSection data={data.overview} />
      <CaseVideoSection />
      <FeaturesShowcaseSection data={data.features} />
      <OpportunitySection data={data.opportunity} />
      <Faq data={data.faqs} className="!pb-0 lg:!pb-[100px]" />
    </>
  );
}
