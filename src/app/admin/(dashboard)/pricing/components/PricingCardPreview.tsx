"use client";

/**
 * @fileoverview Live `CardPricing` preview panel for `/admin/pricing/new` and `/admin/pricing/[id]`.
 * Maps form values onto `PricingCardDataProps` (`slug`, `badge`, `billingLabel`, `isStartingPrice`,
 * `yearlyPrice`, `yearlyBillingLabel`) and passes `billingPeriod` directly to `<CardPricing />`.
 */

import { useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import CardPricing from "@/app/[locale]/components/sections/Pricing/CardPricing";
import type { PricingCardDataProps } from "@/app/[locale]/components/sections/Pricing/types";
import {
  deriveAnnualBillingLabel,
  formatPricingCents,
  parseMajorCurrencyToMinorUnits,
} from "@/lib/cms/pricing-format";
import type { PricingEditorFormValues } from "./types";

export interface PricingCardPreviewProps {
  values: PricingEditorFormValues;
}

export default function PricingCardPreview({ values }: PricingCardPreviewProps) {
  const [previewInterval, setPreviewInterval] = useState<"monthly" | "yearly">(
    "monthly"
  );

  const normalizedCurrency = /^[A-Z]{3}$/.test(
    values.currency.trim().toUpperCase()
  )
    ? values.currency.trim().toUpperCase()
    : "USD";

  const monthlyMinor = parseMajorCurrencyToMinorUnits(
    values.monthlyPriceInput,
    normalizedCurrency
  );
  const yearlyMinor =
    values.yearlyPriceInput.trim().length > 0
      ? parseMajorCurrencyToMinorUnits(
          values.yearlyPriceInput,
          normalizedCurrency
        )
      : null;

  const hasYearlyPrice = yearlyMinor !== null;
  const activeInterval =
    hasYearlyPrice && previewInterval === "yearly" ? "yearly" : "monthly";

  const formattedMonthly =
    values.priceDisplay.trim().length > 0
      ? values.priceDisplay.trim()
      : monthlyMinor !== null
        ? formatPricingCents(
            monthlyMinor,
            normalizedCurrency,
            values.isStartingPrice
          )
        : "$0";

  const formattedYearly =
    yearlyMinor !== null
      ? formatPricingCents(
          yearlyMinor,
          normalizedCurrency,
          values.isStartingPrice
        )
      : null;

  const trimmedBadge = values.badge.trim();
  const normalizedBillingLabel = values.billingLabel.trim() || "/month";
  const yearlyBillingLabel = hasYearlyPrice
    ? deriveAnnualBillingLabel(values.billingLabel)
    : null;

  const activeBillingLabel =
    activeInterval === "yearly" && yearlyBillingLabel
      ? yearlyBillingLabel
      : normalizedBillingLabel;

  const normalizedSlug = values.slug.trim().toLowerCase();
  const isScaleVariant =
    normalizedSlug === "scale" ||
    values.name.trim().toLowerCase() === "scale";

  const featureItems = values.features
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  const cardData: PricingCardDataProps = {
    slug: normalizedSlug || undefined,
    isFeatured: values.isHighlighted,
    badge: trimmedBadge || null,
    title: values.name.trim() || "Plan Name",
    info:
      values.description.trim() ||
      "Concise plan summary will appear here on the live card.",
    price: formattedMonthly,
    billingLabel: normalizedBillingLabel,
    isStartingPrice: values.isStartingPrice,
    yearlyPrice: formattedYearly,
    yearlyBillingLabel,
    features: {
      checkColor: values.isHighlighted
        ? "#EAD53F"
        : isScaleVariant
          ? "#A93CFF"
          : "#2196F3",
      secondaryColor: values.isHighlighted ? "#092856" : "#FAFAFA",
      items: (featureItems.length > 0
        ? featureItems
        : ["Add at least one feature bullet"]
      ).map((text) => ({ text })),
    },
    actionButton: {
      label: values.ctaLabel.trim() || "Get Started",
      href: values.ctaHref.trim() || "/contact-us",
    },
  };

  return (
    <aside
      aria-labelledby="pricing-preview-heading"
      className="space-y-4 rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="pricing-preview-heading"
            className="font-dm-sans text-base font-bold text-navy"
          >
            Live Card Preview
          </h2>
          <p className="mt-0.5 text-xs text-secondary">
            Updates in real time as you edit plan details.
          </p>
        </div>

        {hasYearlyPrice && (
          <div
            role="group"
            aria-label="Preview billing interval"
            className="inline-flex rounded-lg border border-solid border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => setPreviewInterval("monthly")}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                activeInterval === "monthly"
                  ? "bg-white text-navy shadow-sm"
                  : "text-secondary hover:text-navy"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setPreviewInterval("yearly")}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                activeInterval === "yearly"
                  ? "bg-white text-navy shadow-sm"
                  : "text-secondary hover:text-navy"
              }`}
            >
              Yearly
            </button>
          </div>
        )}
      </div>

      {/* Preview Metadata Summary */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-solid border-slate-200 bg-slate-50/80 px-3 py-2 text-xs">
        {trimmedBadge && (
          <span className="inline-flex rounded-full border border-solid border-blue/20 bg-blue/10 px-2.5 py-0.5 font-semibold text-blue">
            Badge: {trimmedBadge}
          </span>
        )}
        <span className="inline-flex rounded-full border border-solid border-slate-200 bg-white px-2.5 py-0.5 font-medium text-navy">
          Billing: {activeBillingLabel}
        </span>
        <span className="inline-flex rounded-full border border-solid border-slate-200 bg-white px-2.5 py-0.5 font-medium text-secondary">
          {values.isStartingPrice ? "Starting price (+)" : "Fixed price"}
        </span>
        {formattedYearly !== null && (
          <span className="inline-flex rounded-full border border-solid border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-800">
            Yearly: {formattedYearly} {deriveAnnualBillingLabel(values.billingLabel)}
          </span>
        )}
      </div>

      {/* Dark canvas backdrop matching public Pricing section */}
      <div
        data-testid="pricing-card-preview-surface"
        className="rounded-xl bg-[#051838] p-4 sm:p-5"
      >
        <NextIntlClientProvider locale="en" messages={{}}>
          <CardPricing data={cardData} billingPeriod={activeInterval} />
        </NextIntlClientProvider>
      </div>
    </aside>
  );
}
