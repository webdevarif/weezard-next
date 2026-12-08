/**
 * @fileoverview Non-blocking Resend notification helper for newly captured leads.
 * Lazily validates Resend environment variables, escapes all visitor inputs, and
 * updates `Lead.notifiedAt` only when Resend accepts the email.
 */

import { Resend } from "resend";
import { prisma } from "@/lib/db/prisma";
import { isResendConfigured, resendEnvSchema } from "@/lib/validation/env";
import type { LeadSourceDto } from "@/lib/validation/leads";

export interface LeadNotificationPayload {
  id: string;
  source: LeadSourceDto;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  serviceInterest: string | null;
  budgetRange: string | null;
  preferredContactTime: string | null;
  message: string;
  createdAt: Date | string;
}

export type LeadNotificationResult =
  | { sent: true; emailId: string | null }
  | { sent: false; reason: "unconfigured" | "error" };

const SOURCE_LABELS: Record<LeadSourceDto, string> = {
  CONTACT_FORM: "Contact Form",
  CONSULTATION_MODAL: "Consultation Modal",
  BLOG_SIDEBAR: "Blog Sidebar",
};

/**
 * Escapes HTML special characters to prevent markup/script injection in email bodies.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Strips CR/LF characters from email header/subject strings to prevent header injection.
 */
function sanitizeHeaderText(value: string): string {
  return value.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
}

function getAdminLeadUrl(leadId: string): string | null {
  const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!rawSiteUrl) return null;

  try {
    const parsed = new URL(rawSiteUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return `${parsed.origin}/admin/leads/${encodeURIComponent(leadId)}`;
  } catch {
    return null;
  }
}

function scrubSecret(message: string, secret?: string): string {
  if (!secret || secret.trim().length === 0) {
    return message;
  }
  return message.split(secret).join("[REDACTED]");
}

function formatErrorForLog(error: unknown, apiKey?: string): string {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error !== null && "message" in error
        ? String((error as { message?: unknown }).message)
        : String(error);
  return scrubSecret(raw, apiKey);
}

function buildLeadNotificationEmail(lead: LeadNotificationPayload): {
  subject: string;
  html: string;
  text: string;
} {
  const sourceLabel = SOURCE_LABELS[lead.source] ?? lead.source;
  const safeNameForSubject = sanitizeHeaderText(lead.name) || "Visitor";
  const safeSourceForSubject = sanitizeHeaderText(sourceLabel);
  const subject = sanitizeHeaderText(
    `[Weezard Lead] ${safeSourceForSubject} — ${safeNameForSubject}`
  );

  const adminUrl = getAdminLeadUrl(lead.id);
  const submittedAt =
    lead.createdAt instanceof Date
      ? lead.createdAt.toISOString()
      : String(lead.createdAt);

  const detailRows: Array<[string, string | null]> = [
    ["Source", sourceLabel],
    ["Name", lead.name],
    ["Email", lead.email],
    ["Phone", lead.phone],
    ["Company", lead.company],
    ["Service Interest", lead.serviceInterest],
    ["Budget Range", lead.budgetRange],
    ["Preferred Contact Time", lead.preferredContactTime],
    ["Submitted At", submittedAt],
  ];

  const htmlRows = detailRows
    .filter(([, value]) => value !== null && value.trim().length > 0)
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;font-weight:600;vertical-align:top;color:#1b2559;">${escapeHtml(label)}</td><td style="padding:6px 0;color:#2b3674;">${escapeHtml(value ?? "")}</td></tr>`
    )
    .join("");

  const htmlMessage = escapeHtml(lead.message).replace(/\r?\n/g, "<br />");
  const htmlAdminLink = adminUrl
    ? `<p style="margin-top:20px;"><a href="${escapeHtml(adminUrl)}" style="color:#2b6cb0;font-weight:600;">Open lead in Weezard Admin</a></p>`
    : "";

  const html = [
    `<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#1b2559;">`,
    `<h2 style="margin:0 0 16px;">New ${escapeHtml(sourceLabel)} Lead</h2>`,
    `<table style="border-collapse:collapse;width:100%;margin-bottom:16px;">${htmlRows}</table>`,
    `<h3 style="margin:16px 0 8px;">Message</h3>`,
    `<div style="padding:12px 16px;background:#f7f9fc;border-radius:8px;line-height:1.5;">${htmlMessage}</div>`,
    htmlAdminLink,
    `</div>`,
  ].join("");

  const textLines = [
    `New ${sourceLabel} Lead`,
    "",
    ...detailRows
      .filter(([, value]) => value !== null && value.trim().length > 0)
      .map(([label, value]) => `${label}: ${value}`),
    "",
    "Message:",
    lead.message,
  ];
  if (adminUrl) {
    textLines.push("", `Admin Link: ${adminUrl}`);
  }

  return {
    subject,
    html,
    text: textLines.join("\n"),
  };
}

/**
 * Sends a team email alert via Resend for a newly created lead.
 * Strictly non-throwing: never rejects or blocks lead persistence if Resend is
 * unconfigured, returns an API error, throws, or if updating `notifiedAt` fails.
 */
export async function sendLeadNotificationEmail(
  lead: LeadNotificationPayload
): Promise<LeadNotificationResult> {
  let apiKeyForScrub: string | undefined = process.env.RESEND_API_KEY;

  try {
    if (!isResendConfigured(process.env)) {
      const parsed = resendEnvSchema.safeParse(process.env);
      const missingOrInvalid = parsed.success
        ? "unknown"
        : parsed.error.issues
            .map((issue) => issue.path.join(".") || "env")
            .join(", ");
      console.warn(
        `[leads] Resend email notification skipped (unconfigured/invalid fields: ${missingOrInvalid}).`
      );
      return { sent: false, reason: "unconfigured" };
    }

    const env = resendEnvSchema.parse(process.env);
    apiKeyForScrub = env.RESEND_API_KEY;

    const { subject, html, text } = buildLeadNotificationEmail(lead);
    const resend = new Resend(env.RESEND_API_KEY);

    const { data, error } = await resend.emails.send(
      {
        from: env.RESEND_FROM_EMAIL,
        to: [env.LEAD_NOTIFICATION_EMAIL],
        replyTo: sanitizeHeaderText(lead.email),
        subject,
        html,
        text,
      },
      {
        idempotencyKey: `lead-notification/${lead.id}`,
      }
    );

    if (error) {
      console.error(
        `[leads] Resend email notification failed for lead ${lead.id}: ${formatErrorForLog(error, apiKeyForScrub)}`
      );
      return { sent: false, reason: "error" };
    }

    try {
      await prisma.lead.update({
        where: { id: lead.id },
        data: { notifiedAt: new Date() },
      });
    } catch (dbError) {
      console.error(
        `[leads] Email sent for lead ${lead.id}, but failed to update notifiedAt: ${formatErrorForLog(dbError, apiKeyForScrub)}`
      );
    }

    return { sent: true, emailId: data?.id ?? null };
  } catch (error) {
    console.error(
      `[leads] Unexpected error sending notification for lead ${lead.id}: ${formatErrorForLog(error, apiKeyForScrub)}`
    );
    return { sent: false, reason: "error" };
  }
}
