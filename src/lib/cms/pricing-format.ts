/**
 * @fileoverview Currency-aware pricing formatting, annual billing label derivation,
 * and drift-free major-to-minor currency conversion utilities.
 */

const ISO_CURRENCY_REGEX = /^[A-Z]{3}$/;

function normalizeCurrencyCode(currency?: string | null): string {
  if (!currency) return "USD";
  const normalized = currency.trim().toUpperCase();
  return ISO_CURRENCY_REGEX.test(normalized) ? normalized : "USD";
}

/**
 * Resolves the number of decimal fraction digits (minor units) for a 3-letter ISO currency code
 * via `Intl.NumberFormat`. Defaults to `2` when invalid or unknown.
 */
export function getCurrencyFractionDigits(currency: string): number {
  const normalized = currency.trim().toUpperCase();
  if (!ISO_CURRENCY_REGEX.test(normalized)) {
    return 2;
  }

  try {
    const resolved = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalized,
    }).resolvedOptions();

    return typeof resolved.maximumFractionDigits === "number"
      ? resolved.maximumFractionDigits
      : 2;
  } catch {
    return 2;
  }
}

/**
 * Formats an integer amount in currency minor units (e.g. cents) into a clean display string,
 * omitting `.00` for whole major amounts and appending `"+"` when `isStartingPrice` is true.
 *
 * Examples:
 * - `(9900, "USD", false)` -> `"$99"`
 * - `(15000, "USD", true)` -> `"$150+"`
 * - `(15000, "JPY", false)` -> `"¥15,000"`
 * - `(19950, "EUR", false)` -> `"€199.50"`
 */
export function formatPricingCents(
  minorUnits: number,
  currency = "USD",
  isStartingPrice = false
): string {
  const normalizedCurrency = normalizeCurrencyCode(currency);
  const digits = getCurrencyFractionDigits(normalizedCurrency);
  const divisor = 10 ** digits;
  const safeMinorUnits = Number.isFinite(minorUnits) ? minorUnits : 0;
  const majorAmount = safeMinorUnits / divisor;
  const isWholeMajor = digits === 0 || safeMinorUnits % divisor === 0;
  const minFractionDigits = isWholeMajor ? 0 : digits;

  let formatted: string;
  try {
    formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
      minimumFractionDigits: minFractionDigits,
      maximumFractionDigits: digits,
    }).format(majorAmount);
  } catch {
    formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: minFractionDigits,
      maximumFractionDigits: digits,
    }).format(majorAmount);
  }

  return isStartingPrice ? `${formatted}+` : formatted;
}

/**
 * Derives an annual billing label from a monthly billing label (e.g., `"/month"` -> `"/year"`,
 * `"per month"` -> `"per year"`), falling back to `"/year"` for non-monthly or empty labels.
 */
export function deriveAnnualBillingLabel(billingLabel?: string | null): string {
  const trimmed = billingLabel?.trim() ?? "";
  if (!trimmed) {
    return "/year";
  }

  if (/monthly/i.test(trimmed)) {
    return trimmed.replace(/monthly/gi, (match) =>
      match[0] === "M" ? "Yearly" : "yearly"
    );
  }

  if (/months?/i.test(trimmed)) {
    return trimmed.replace(/months?/gi, (match) =>
      match[0] === "M" ? "Year" : "year"
    );
  }

  if (/^\/\s*mo$/i.test(trimmed)) {
    return "/year";
  }

  if (/\bmo\b/i.test(trimmed)) {
    return trimmed.replace(/\bmo\b/gi, "yr");
  }

  if (/year|yr|annual/i.test(trimmed)) {
    return trimmed;
  }

  return "/year";
}

/**
 * Converts a major currency decimal string (e.g. `"19.99"` for USD, `"15000"` for JPY)
 * into integer minor units using pure string decimal math to avoid floating-point drift.
 * Returns `null` if the string is invalid, negative, or exceeds the currency's minor-unit precision.
 */
export function parseMajorCurrencyToMinorUnits(
  value: string,
  currency: string
): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed)) {
    return null;
  }

  const digits = getCurrencyFractionDigits(currency);
  const [wholeRaw, fracRaw = ""] = trimmed.split(".");
  const wholePart = wholeRaw === "" ? "0" : wholeRaw;

  const extraFrac = fracRaw.slice(digits);
  if (/[^0]/.test(extraFrac)) {
    return null;
  }

  const fracPart = digits === 0 ? "" : fracRaw.slice(0, digits).padEnd(digits, "0");
  const combined = `${wholePart}${fracPart}`;
  const parsed = Number.parseInt(combined, 10);

  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
}
