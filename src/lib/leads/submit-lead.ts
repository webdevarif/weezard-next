/**
 * @fileoverview Client-side helper for submitting public lead inquiries to `POST /api/leads`.
 * Normalizes HTTP 200/201, 422 validation, 429 rate-limit, 5xx, and network errors
 * into a structured result for all five public lead-capture forms.
 */

export type PublicLeadSource =
  | "CONTACT_FORM"
  | "CONSULTATION_MODAL"
  | "BLOG_SIDEBAR";

export interface PublicLeadPayload {
  source: PublicLeadSource;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  serviceInterest?: string | null;
  budgetRange?: string | null;
  preferredContactTime?: string | null;
  message: string;
  honeypot?: string;
}

export interface SubmitLeadSuccess {
  ok: true;
  id: string | null;
}

export interface SubmitLeadFailure {
  ok: false;
  status: number;
  error: string;
  fieldErrors?: Record<string, string>;
}

export type SubmitLeadResult = SubmitLeadSuccess | SubmitLeadFailure;

interface ApiLeadResponse {
  id?: unknown;
  received?: unknown;
  error?: unknown;
  message?: unknown;
  fieldErrors?: unknown;
}

const DEFAULT_RATE_LIMIT_ERROR =
  "You have submitted too many requests. Please wait a moment and try again shortly.";
const DEFAULT_VALIDATION_ERROR =
  "Please check your details and fix any invalid fields.";
const DEFAULT_SERVER_ERROR =
  "Something went wrong on our end. Please try again in a moment.";
const DEFAULT_NETWORK_ERROR =
  "Unable to connect right now. Please check your connection and try again.";

function extractString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function extractFieldErrors(
  rawFieldErrors: unknown
): Record<string, string> | undefined {
  if (!rawFieldErrors || typeof rawFieldErrors !== "object") {
    return undefined;
  }

  const parsed: Record<string, string> = {};
  for (const [key, val] of Object.entries(rawFieldErrors)) {
    if (typeof val === "string" && val.trim().length > 0) {
      parsed[key] = val.trim();
    } else if (
      Array.isArray(val) &&
      typeof val[0] === "string" &&
      val[0].trim().length > 0
    ) {
      parsed[key] = val[0].trim();
    }
  }

  return Object.keys(parsed).length > 0 ? parsed : undefined;
}

/**
 * Sends a validated lead inquiry payload to `POST /api/leads` and returns a
 * structured result without throwing on network or HTTP failures.
 */
export async function submitPublicLead(
  payload: PublicLeadPayload
): Promise<SubmitLeadResult> {
  let response: Response;
  try {
    response = await fetch("/api/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      ok: false,
      status: 0,
      error: DEFAULT_NETWORK_ERROR,
    };
  }

  let data: ApiLeadResponse | null = null;
  try {
    data = (await response.json()) as ApiLeadResponse;
  } catch {
    data = null;
  }

  if (
    (response.status === 200 || response.status === 201) &&
    data?.received === true
  ) {
    return {
      ok: true,
      id: typeof data.id === "string" ? data.id : null,
    };
  }

  const serverErrorMessage =
    extractString(data?.error) ?? extractString(data?.message);

  if (response.status === 429) {
    const retryAfterRaw = response.headers?.get?.("Retry-After");
    const retrySeconds = retryAfterRaw ? Number(retryAfterRaw) : NaN;
    const rateLimitMessage =
      serverErrorMessage ??
      (Number.isFinite(retrySeconds) && retrySeconds > 0
        ? `Too many submissions. Please try again in ${Math.ceil(retrySeconds)} seconds.`
        : DEFAULT_RATE_LIMIT_ERROR);

    return {
      ok: false,
      status: 429,
      error: rateLimitMessage,
    };
  }

  if (response.status === 422 || response.status === 400) {
    const fieldErrors = extractFieldErrors(data?.fieldErrors);
    return {
      ok: false,
      status: response.status,
      error: serverErrorMessage ?? DEFAULT_VALIDATION_ERROR,
      ...(fieldErrors ? { fieldErrors } : {}),
    };
  }

  if (response.status >= 500) {
    return {
      ok: false,
      status: response.status,
      error: serverErrorMessage ?? DEFAULT_SERVER_ERROR,
    };
  }

  if (response.ok) {
    return {
      ok: false,
      status: response.status,
      error: serverErrorMessage ?? DEFAULT_SERVER_ERROR,
    };
  }

  return {
    ok: false,
    status: response.status,
    error: serverErrorMessage ?? DEFAULT_SERVER_ERROR,
  };
}
