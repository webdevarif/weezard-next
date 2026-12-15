/**
 * @fileoverview Shared UI types, filter constants, status badge maps, and form hydration helpers for `/admin/pricing`.
 */

import { getCurrencyFractionDigits } from "@/lib/cms/pricing-format";
import type { PricingPlanDto, PublishStatusDto } from "@/lib/validation/pricing";
import { STATUS_BADGE_MAP, slugifyTitle } from "../../pages/components/types";

export { STATUS_BADGE_MAP, slugifyTitle };

export interface PricingListResponse {
  items: PricingPlanDto[];
  total: number;
}

export type PricingStatusFilter = "ALL" | PublishStatusDto;

export type PricingHighlightedFilter = "ALL" | "HIGHLIGHTED" | "STANDARD";

export interface PricingEditorFormValues {
  name: string;
  slug: string;
  badge: string;
  description: string;
  currency: string;
  monthlyPriceInput: string;
  yearlyPriceInput: string;
  isStartingPrice: boolean;
  billingLabel: string;
  priceDisplay: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  isHighlighted: boolean;
  sortOrderInput: string;
  status: PublishStatusDto;
}

export type PricingFieldErrors = Record<string, string>;

/**
 * Converts integer minor currency units (e.g., `9900` cents) into a clean major-unit input string
 * (e.g., `"99"` or `"19.95"` for USD, `"15000"` for JPY) without floating-point drift.
 */
export function minorUnitsToMajorInput(
  minorUnits: number,
  currency = "USD"
): string {
  const safeMinor = Number.isFinite(minorUnits)
    ? Math.max(0, Math.trunc(minorUnits))
    : 0;
  const digits = getCurrencyFractionDigits(currency);

  if (digits === 0) {
    return String(safeMinor);
  }

  const raw = String(safeMinor).padStart(digits + 1, "0");
  const splitAt = raw.length - digits;
  const wholePart = raw.slice(0, splitAt);
  const fracPart = raw.slice(splitAt);

  return /^0+$/.test(fracPart) ? wholePart : `${wholePart}.${fracPart}`;
}

/**
 * Creates initial form values for `/admin/pricing/new` or hydrates from an existing `PricingPlanDto`.
 */
export function createInitialPricingFormValues(
  initialPlan?: PricingPlanDto,
  nextSortOrder = 0
): PricingEditorFormValues {
  if (!initialPlan) {
    return {
      name: "",
      slug: "",
      badge: "",
      description: "",
      currency: "USD",
      monthlyPriceInput: "",
      yearlyPriceInput: "",
      isStartingPrice: false,
      billingLabel: "/month",
      priceDisplay: "",
      features: [""],
      ctaLabel: "Get Started",
      ctaHref: "/contact-us",
      isHighlighted: false,
      sortOrderInput: String(Math.max(0, Math.trunc(nextSortOrder))),
      status: "DRAFT",
    };
  }

  return {
    name: initialPlan.name,
    slug: initialPlan.slug,
    badge: initialPlan.badge ?? "",
    description: initialPlan.description,
    currency: initialPlan.currency,
    monthlyPriceInput: minorUnitsToMajorInput(
      initialPlan.monthlyCents,
      initialPlan.currency
    ),
    yearlyPriceInput:
      initialPlan.yearlyCents !== null
        ? minorUnitsToMajorInput(initialPlan.yearlyCents, initialPlan.currency)
        : "",
    isStartingPrice: initialPlan.isStartingPrice,
    billingLabel: initialPlan.billingLabel,
    priceDisplay: initialPlan.priceDisplay ?? "",
    features:
      initialPlan.features.length > 0 ? [...initialPlan.features] : [""],
    ctaLabel: initialPlan.ctaLabel,
    ctaHref: initialPlan.ctaHref,
    isHighlighted: initialPlan.isHighlighted,
    sortOrderInput: String(initialPlan.sortOrder),
    status: initialPlan.status,
  };
}
