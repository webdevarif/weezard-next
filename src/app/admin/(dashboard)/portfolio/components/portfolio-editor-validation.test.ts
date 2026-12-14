/**
 * @fileoverview Unit tests for portfolio editor validation, slug suggestion, tag parsing, and API error mapping.
 */

import { describe, expect, it } from "vitest";
import {
  parsePortfolioApiError,
  parsePortfolioTagsInput,
  suggestPortfolioSlug,
  validatePortfolioEditorForm,
} from "./portfolio-editor-validation";
import { createInitialPortfolioFormValues } from "./types";

function buildValidValues() {
  return {
    ...createInitialPortfolioFormValues(undefined, 3),
    title: "Finance Management App",
    slug: "finance-management-app",
    clientName: "BigBank",
    category: "UI/UX Design",
    summary: "Redesigned consumer banking & portfolio tracking experience.",
    challenge: "Legacy mobile app had high drop-off during onboarding.",
    solution: "Streamlined KYC and built a unified real-time dashboard.",
    projectUrl: "https://bigbank.example.com",
    tags: ["Fintech", "Mobile"],
    isFeatured: true,
    sortOrderInput: "3",
    status: "PUBLISHED" as const,
    thumbnailId: "media-thumb-1",
    caseStudyRole: "Product Design",
    caseStudyTimeline: "10 weeks",
    caseStudyOverview: "End-to-end redesign for 2M+ banking users.",
    deliverables: ["Design System", "iOS & Android Prototype"],
    metrics: [
      { localKey: "m1", label: "Activation", value: "+38%" },
      { localKey: "m2", label: "NPS", value: "74" },
    ],
    gallery: [
      {
        localKey: "g1",
        mediaAssetId: "media-gal-1",
        mediaAsset: {
          id: "media-gal-1",
          secureUrl: "https://res.cloudinary.com/demo/screen1.png",
          altText: "Dashboard screen",
          filename: "screen1.png",
          mimeType: "image/png",
          width: 1440,
          height: 900,
        },
        altText: "Main dashboard",
        caption: "Real-time cashflow overview",
      },
    ],
  };
}

describe("portfolio-editor-validation", () => {
  it("suggests normalized lowercase slugs from project titles", () => {
    expect(suggestPortfolioSlug("Finance Management App (2026)")).toBe(
      "finance-management-app-2026"
    );
    expect(suggestPortfolioSlug("  AI + SaaS Portal! ")).toBe("ai-saas-portal");
  });

  it("parses comma-separated tags cleanly and deduplicates", () => {
    expect(
      parsePortfolioTagsInput("Fintech, Mobile App, Fintech", ["UI/UX"])
    ).toEqual(["UI/UX", "Fintech", "Mobile App"]);
  });

  it("validates a complete portfolio item and normalizes optional fields", () => {
    const values = {
      ...buildValidValues(),
      slug: "  Finance-Management-App ",
      projectUrl: "   ",
      caseStudyRole: "   ",
      caseStudyTimeline: "",
      caseStudyOverview: "  ",
      deliverables: ["  Design System  "],
      metrics: [{ localKey: "m1", label: "  Conversion ", value: " +42% " }],
      gallery: [
        {
          ...buildValidValues().gallery[0],
          altText: "   ",
          caption: "  ",
        },
      ],
    };

    const result = validatePortfolioEditorForm(values);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.payload).toMatchObject({
        title: "Finance Management App",
        slug: "finance-management-app",
        projectUrl: null,
        sortOrder: 3,
        status: "PUBLISHED",
        thumbnailId: "media-thumb-1",
        caseStudy: {
          role: undefined,
          timeline: undefined,
          overview: undefined,
          deliverables: ["Design System"],
          metrics: [{ label: "Conversion", value: "+42%" }],
        },
        gallery: [
          {
            mediaAssetId: "media-gal-1",
            altText: null,
            caption: null,
          },
        ],
      });
    }
  });

  it("sends caseStudy as null when all case study fields are empty", () => {
    const values = {
      ...buildValidValues(),
      caseStudyRole: "",
      caseStudyTimeline: "",
      caseStudyOverview: "",
      deliverables: [],
      metrics: [],
      gallery: [],
    };

    const result = validatePortfolioEditorForm(values);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.payload.caseStudy).toBeNull();
    }
  });

  it("rejects reserved slugs, unsafe projectUrl, missing required fields, empty deliverables/metrics, and negative sortOrder", () => {
    const values = {
      ...buildValidValues(),
      title: "   ",
      slug: "new",
      clientName: "",
      category: "",
      summary: "",
      challenge: "",
      solution: "",
      projectUrl: "javascript:alert(1)",
      sortOrderInput: "-2",
      deliverables: ["   "],
      metrics: [{ localKey: "m1", label: "", value: "   " }],
    };

    const result = validatePortfolioEditorForm(values);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.fieldErrors.title).toBeDefined();
      expect(result.fieldErrors.slug).toMatch(/reserved/i);
      expect(result.fieldErrors.clientName).toBeDefined();
      expect(result.fieldErrors.category).toBeDefined();
      expect(result.fieldErrors.summary).toBeDefined();
      expect(result.fieldErrors.challenge).toBeDefined();
      expect(result.fieldErrors.solution).toBeDefined();
      expect(result.fieldErrors.projectUrl).toBeDefined();
      expect(result.fieldErrors.sortOrder).toBeDefined();
      expect(result.fieldErrors["caseStudy.deliverables.0"]).toBeDefined();
      expect(result.fieldErrors["caseStudy.metrics.0.label"]).toBeDefined();
      expect(result.fieldErrors["caseStudy.metrics.0.value"]).toBeDefined();
    }
  });

  it("parses API validation and domain errors into field error keys", () => {
    expect(
      parsePortfolioApiError(
        'A portfolio item with slug "finance-app" already exists.'
      )
    ).toEqual({
      slug: 'A portfolio item with slug "finance-app" already exists.',
    });

    expect(
      parsePortfolioApiError(
        'Slug "admin" is reserved and cannot be used for a portfolio item.'
      )
    ).toEqual({
      slug: 'Slug "admin" is reserved and cannot be used for a portfolio item.',
    });

    expect(
      parsePortfolioApiError(
        "projectUrl: Project URL must be a valid http:// or https:// URL"
      )
    ).toEqual({
      projectUrl: "Project URL must be a valid http:// or https:// URL",
    });

    expect(
      parsePortfolioApiError("Selected thumbnail media asset was not found.")
    ).toEqual({
      thumbnailId: "Selected thumbnail media asset was not found.",
    });
  });
});
