"use client";

/**
 * @fileoverview Currency, major-unit monthly/yearly prices, starting price flag,
 * billing label, and optional custom price display override with live formatted preview.
 */

import {
  deriveAnnualBillingLabel,
  formatPricingCents,
  getCurrencyFractionDigits,
  parseMajorCurrencyToMinorUnits,
} from "@/lib/cms/pricing-format";
import type { PricingFieldErrors } from "./types";

export interface PricingCurrencyBillingFieldsProps {
  currency: string;
  monthlyPriceInput: string;
  yearlyPriceInput: string;
  isStartingPrice: boolean;
  billingLabel: string;
  priceDisplay: string;
  fieldErrors: PricingFieldErrors;
  onCurrencyChange: (value: string) => void;
  onMonthlyPriceChange: (value: string) => void;
  onYearlyPriceChange: (value: string) => void;
  onStartingPriceChange: (value: boolean) => void;
  onBillingLabelChange: (value: string) => void;
  onPriceDisplayChange: (value: string) => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

const COMMON_CURRENCIES = ["USD", "EUR", "GBP", "BRL", "CAD", "AUD", "JPY"];

export default function PricingCurrencyBillingFields({
  currency,
  monthlyPriceInput,
  yearlyPriceInput,
  isStartingPrice,
  billingLabel,
  priceDisplay,
  fieldErrors,
  onCurrencyChange,
  onMonthlyPriceChange,
  onYearlyPriceChange,
  onStartingPriceChange,
  onBillingLabelChange,
  onPriceDisplayChange,
}: PricingCurrencyBillingFieldsProps) {
  const normalizedCurrency = currency.trim().toUpperCase();
  const isValidCurrency = /^[A-Z]{3}$/.test(normalizedCurrency);
  const effectiveCurrency = isValidCurrency ? normalizedCurrency : "USD";
  const fractionDigits = getCurrencyFractionDigits(effectiveCurrency);

  const parsedMonthlyMinor = parseMajorCurrencyToMinorUnits(
    monthlyPriceInput,
    effectiveCurrency
  );
  const parsedYearlyMinor =
    yearlyPriceInput.trim().length > 0
      ? parseMajorCurrencyToMinorUnits(yearlyPriceInput, effectiveCurrency)
      : null;

  const autoMonthlyPreview =
    parsedMonthlyMinor !== null
      ? formatPricingCents(
          parsedMonthlyMinor,
          effectiveCurrency,
          isStartingPrice
        )
      : "—";

  const autoYearlyPreview =
    parsedYearlyMinor !== null
      ? formatPricingCents(
          parsedYearlyMinor,
          effectiveCurrency,
          isStartingPrice
        )
      : null;

  const effectiveMonthlyDisplay =
    priceDisplay.trim().length > 0 ? priceDisplay.trim() : autoMonthlyPreview;

  return (
    <section
      aria-labelledby="pricing-currency-billing-heading"
      className="space-y-5 rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="pricing-currency-billing-heading"
            className="font-dm-sans text-base font-bold text-navy"
          >
            Pricing &amp; Billing Cycle
          </h2>
          <p className="mt-0.5 text-xs text-secondary">
            Enter prices in major currency units (e.g.{" "}
            <code className="font-mono">99</code> or{" "}
            <code className="font-mono">19.99</code> for USD). Stored accurately in integer minor units.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-solid border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-100">
          <input
            type="checkbox"
            checked={isStartingPrice}
            onChange={(e) => onStartingPriceChange(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue focus:ring-blue"
          />
          Starting Price (&ldquo;Starts at/&rdquo; &amp; &ldquo;+&rdquo;)
        </label>
      </div>

      {/* Currency, Monthly Price, Yearly Price */}
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="pricing-currency"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Currency (ISO) <span className="text-red-600">*</span>
          </label>
          <input
            id="pricing-currency"
            type="text"
            list="pricing-currency-suggestions"
            maxLength={3}
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value.toUpperCase())}
            placeholder="USD"
            className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 font-mono text-sm uppercase text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
          <datalist id="pricing-currency-suggestions">
            {COMMON_CURRENCIES.map((code) => (
              <option key={code} value={code} />
            ))}
          </datalist>
          {fieldErrors.currency ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.currency}</p>
          ) : (
            <p className="mt-1 text-[11px] text-secondary">
              {fractionDigits === 0
                ? `${effectiveCurrency} uses 0 decimal places.`
                : `${effectiveCurrency} uses ${fractionDigits} decimal places.`}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pricing-monthly-price"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Monthly Price ({effectiveCurrency}){" "}
            <span className="text-red-600">*</span>
          </label>
          <input
            id="pricing-monthly-price"
            type="text"
            inputMode="decimal"
            value={monthlyPriceInput}
            onChange={(e) => onMonthlyPriceChange(e.target.value)}
            placeholder={fractionDigits === 0 ? "15000" : "99"}
            className={INPUT_CLASS}
          />
          {fieldErrors.monthlyCents ? (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors.monthlyCents}
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-secondary">
              Auto-formatted: <strong className="text-navy">{autoMonthlyPreview}</strong>
              {parsedMonthlyMinor !== null && (
                <span className="ml-1 font-mono text-slate-400">
                  ({parsedMonthlyMinor} minor)
                </span>
              )}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pricing-yearly-price"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Yearly Price ({effectiveCurrency})
          </label>
          <input
            id="pricing-yearly-price"
            type="text"
            inputMode="decimal"
            value={yearlyPriceInput}
            onChange={(e) => onYearlyPriceChange(e.target.value)}
            placeholder="Optional (leave blank if N/A)"
            className={INPUT_CLASS}
          />
          {fieldErrors.yearlyCents ? (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors.yearlyCents}
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-secondary">
              {autoYearlyPreview !== null ? (
                <>
                  Yearly preview:{" "}
                  <strong className="text-navy">{autoYearlyPreview}</strong>{" "}
                  <span>{deriveAnnualBillingLabel(billingLabel)}</span>
                </>
              ) : (
                "Enables the public Monthly / Yearly toggle when set."
              )}
            </p>
          )}
        </div>
      </div>

      {/* Billing Label & Optional Price Display Override */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="pricing-billing-label"
              className="text-xs font-semibold text-navy"
            >
              Billing Label <span className="text-red-600">*</span>
            </label>
            <span className="text-[11px] text-secondary">
              {billingLabel.length}/60
            </span>
          </div>
          <input
            id="pricing-billing-label"
            type="text"
            maxLength={60}
            value={billingLabel}
            onChange={(e) => onBillingLabelChange(e.target.value)}
            placeholder="e.g. /month, per month, One-time"
            className={INPUT_CLASS}
          />
          {fieldErrors.billingLabel && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors.billingLabel}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="pricing-price-display"
              className="text-xs font-semibold text-navy"
            >
              Custom Price Display Override
            </label>
            <span className="text-[11px] text-secondary">
              {priceDisplay.length}/40
            </span>
          </div>
          <input
            id="pricing-price-display"
            type="text"
            maxLength={40}
            value={priceDisplay}
            onChange={(e) => onPriceDisplayChange(e.target.value)}
            placeholder={`Optional override (auto: ${autoMonthlyPreview})`}
            className={INPUT_CLASS}
          />
          {fieldErrors.priceDisplay ? (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors.priceDisplay}
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-secondary">
              Monthly card display:{" "}
              <strong className="text-navy">{effectiveMonthlyDisplay}</strong>{" "}
              {billingLabel.trim() || "/month"}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
