/**
 * @fileoverview Client-side slug suggestion, currency unit conversion, form validation,
 * and typed API request helpers for `/admin/pricing`.
 */

import type { z } from "zod";
import {
  getCurrencyFractionDigits,
  parseMajorCurrencyToMinorUnits,
} from "@/lib/cms/pricing-format";
import { isReservedPricingSlug } from "@/lib/cms/pricing-slugs";
import {
  pricingPlanCreateSchema,
  pricingPlanUpdateSchema,
  type PricingPlanCreateInput,
  type PricingPlanDto,
} from "@/lib/validation/pricing";
import {
  mapZodIssuesToFieldErrors,
  parseApiErrorToFieldMap,
} from "../../pages/components/types";
import {
  minorUnitsToMajorInput,
  slugifyTitle,
  type PricingEditorFormValues,
  type PricingFieldErrors,
} from "./types";

export { minorUnitsToMajorInput, parseMajorCurrencyToMinorUnits };

const ISO_CURRENCY_REGEX = /^[A-Z]{3}$/;
const NON_NEGATIVE_INT_REGEX = /^\d+$/;

/**
 * Generates a normalized pricing plan URL slug from a plan name.
 */
export function suggestPricingSlug(name: string): string {
  return slugifyTitle(name);
}

export type ValidatePricingEditorResult =
  | { success: true; payload: PricingPlanCreateInput }
  | { success: false; fieldErrors: PricingFieldErrors };

/**
 * Validates all pricing plan editor fields client-side before submitting to `/api/admin/pricing*`.
 * Mirrors server `pricingPlanCreateSchema` and `isReservedPricingSlug` rules and produces field-level errors.
 */
export function validatePricingEditorForm(
  values: PricingEditorFormValues
): ValidatePricingEditorResult {
  const fieldErrors: PricingFieldErrors = {};

  const normalizedSlug = values.slug.trim().toLowerCase();
  const normalizedCurrency = values.currency.trim().toUpperCase();
  const isValidCurrency = ISO_CURRENCY_REGEX.test(normalizedCurrency);
  const currencyForMath = isValidCurrency ? normalizedCurrency : "USD";
  const fractionDigits = getCurrencyFractionDigits(currencyForMath);

  if (!isValidCurrency) {
    fieldErrors.currency = "Currency must be a 3-letter uppercase ISO code (e.g. USD).";
  }

  // Convert major-unit monthly price input to integer minor units without floating-point drift
  const trimmedMonthly = values.monthlyPriceInput.trim();
  const parsedMonthlyCents =
    trimmedMonthly.length > 0
      ? parseMajorCurrencyToMinorUnits(trimmedMonthly, currencyForMath)
      : null;

  if (parsedMonthlyCents === null) {
    fieldErrors.monthlyCents =
      trimmedMonthly.length === 0
        ? "Monthly price is required."
        : fractionDigits === 0
          ? `${currencyForMath} does not use decimal places. Enter a whole number.`
          : `Enter a valid non-negative amount with up to ${fractionDigits} decimal places.`;
  }

  // Convert optional yearly major-unit price input to integer minor units or null
  const trimmedYearly = values.yearlyPriceInput.trim();
  let parsedYearlyCents: number | null = null;
  if (trimmedYearly.length > 0) {
    const convertedYearly = parseMajorCurrencyToMinorUnits(
      trimmedYearly,
      currencyForMath
    );
    if (convertedYearly === null) {
      fieldErrors.yearlyCents =
        fractionDigits === 0
          ? `${currencyForMath} does not use decimal places. Enter a whole number.`
          : `Enter a valid non-negative amount with up to ${fractionDigits} decimal places.`;
    } else {
      parsedYearlyCents = convertedYearly;
    }
  }

  // Validate sort order as a non-negative integer
  const trimmedSortOrder = values.sortOrderInput.trim();
  let parsedSortOrder = 0;
  if (!NON_NEGATIVE_INT_REGEX.test(trimmedSortOrder)) {
    fieldErrors.sortOrder = "Sort order must be an integer of 0 or greater.";
  } else {
    const candidateSortOrder = Number.parseInt(trimmedSortOrder, 10);
    if (!Number.isSafeInteger(candidateSortOrder) || candidateSortOrder < 0) {
      fieldErrors.sortOrder = "Sort order must be an integer of 0 or greater.";
    } else {
      parsedSortOrder = candidateSortOrder;
    }
  }

  // Validate features (1..30 non-empty trimmed items, max 200 chars each)
  const trimmedFeatures = values.features.map((item) => item.trim());
  if (trimmedFeatures.length === 0) {
    fieldErrors.features = "At least one feature is required.";
  } else if (trimmedFeatures.length > 30) {
    fieldErrors.features = "At most 30 features are allowed.";
  }

  trimmedFeatures.forEach((feature, index) => {
    if (feature.length === 0) {
      fieldErrors[`features.${index}`] = "Feature cannot be empty.";
    } else if (feature.length > 200) {
      fieldErrors[`features.${index}`] =
        "Feature must be 200 characters or fewer.";
    }
  });

  const candidatePayload = {
    name: values.name,
    slug: normalizedSlug,
    badge: values.badge,
    description: values.description,
    monthlyCents: parsedMonthlyCents ?? 0,
    yearlyCents: parsedYearlyCents,
    isStartingPrice: values.isStartingPrice,
    priceDisplay: values.priceDisplay,
    currency: normalizedCurrency,
    billingLabel: values.billingLabel,
    features: trimmedFeatures,
    ctaLabel: values.ctaLabel,
    ctaHref: values.ctaHref,
    isHighlighted: values.isHighlighted,
    sortOrder: parsedSortOrder,
    status: values.status,
  };

  const parsed = pricingPlanCreateSchema.safeParse(candidatePayload);
  if (!parsed.success) {
    const zodErrors = mapZodIssuesToFieldErrors(parsed.error);
    for (const [key, message] of Object.entries(zodErrors)) {
      if (!fieldErrors[key]) {
        fieldErrors[key] = message;
      }
    }
  }

  if (normalizedSlug && isReservedPricingSlug(normalizedSlug)) {
    fieldErrors.slug = `Slug "${normalizedSlug}" is reserved and cannot be used for a pricing plan.`;
  }

  if (Object.keys(fieldErrors).length > 0 || !parsed.success) {
    return { success: false, fieldErrors };
  }

  return { success: true, payload: parsed.data };
}

/**
 * Parses API validation or domain error messages into inline field errors.
 */
export function parsePricingApiError(message: string): PricingFieldErrors {
  const map = parseApiErrorToFieldMap(message);
  const lower = message.toLowerCase();

  if (
    !map.slug &&
    lower.includes("slug") &&
    (lower.includes("reserved") || lower.includes("already exists"))
  ) {
    map.slug = message;
  }

  if (!map.ctaHref && lower.includes("cta link")) {
    map.ctaHref = message;
  }

  return map;
}

export async function savePricingPlanRequest(
  mode: "create" | "edit",
  planId: string | undefined,
  payload: PricingPlanCreateInput
): Promise<
  | { ok: true; item: PricingPlanDto }
  | { ok: false; message: string; fieldErrors: PricingFieldErrors }
> {
  const url =
    mode === "create" ? "/api/admin/pricing" : `/api/admin/pricing/${planId}`;
  const response = await fetch(url, {
    method: mode === "create" ? "POST" : "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = (await response.json().catch(() => ({}))) as {
    item?: PricingPlanDto;
    error?: string;
  };

  if (!response.ok || !json.item) {
    const message = json.error || "Failed to save pricing plan.";
    return {
      ok: false,
      message,
      fieldErrors: parsePricingApiError(message),
    };
  }

  return { ok: true, item: json.item };
}

export async function patchPricingPlanRequest(
  planId: string,
  payload: z.input<typeof pricingPlanUpdateSchema>
): Promise<PricingPlanDto> {
  const response = await fetch(`/api/admin/pricing/${planId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = (await response.json().catch(() => ({}))) as {
    item?: PricingPlanDto;
    error?: string;
  };

  if (!response.ok || !json.item) {
    throw new Error(json.error || "Failed to update pricing plan.");
  }

  return json.item;
}

export async function reorderPricingPlansRequest(
  orderedIds: string[]
): Promise<PricingPlanDto[]> {
  const response = await fetch("/api/admin/pricing/reorder", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderedIds }),
  });

  const json = (await response.json().catch(() => ({}))) as {
    items?: PricingPlanDto[];
    error?: string;
  };

  if (!response.ok || !Array.isArray(json.items)) {
    throw new Error(json.error || "Failed to reorder pricing plans.");
  }

  return json.items;
}

export async function deletePricingPlanRequest(planId: string): Promise<void> {
  const response = await fetch(`/api/admin/pricing/${planId}`, {
    method: "DELETE",
  });

  const json = (await response.json().catch(() => ({}))) as {
    deleted?: boolean;
    error?: string;
  };

  if (!response.ok || !json.deleted) {
    throw new Error(json.error || "Failed to delete pricing plan.");
  }
}
