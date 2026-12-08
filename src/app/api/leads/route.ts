/**
 * @fileoverview `POST /api/leads` — public rate-limited lead submission endpoint.
 */

import { NextRequest, NextResponse } from "next/server";
import { revalidateLeadPaths } from "@/lib/cms/lead-revalidate";
import { prisma } from "@/lib/db/prisma";
import { sendLeadNotificationEmail } from "@/lib/email/lead-notification";
import {
  LeadRateLimitError,
  enforceLeadSubmissionRateLimit,
} from "@/lib/leads/rate-limit";
import {
  formatLeadZodError,
  publicLeadSubmissionSchema,
} from "@/lib/validation/leads";

export async function POST(request: NextRequest) {
  try {
    enforceLeadSubmissionRateLimit(request);
  } catch (error) {
    if (error instanceof LeadRateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status, headers: error.headers }
      );
    }
    throw error;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 422 }
    );
  }

  const parsed = publicLeadSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatLeadZodError(parsed.error) },
      { status: 422 }
    );
  }

  const {
    honeypot,
    source,
    name,
    email,
    phone,
    company,
    serviceInterest,
    budgetRange,
    preferredContactTime,
    message,
  } = parsed.data;

  // Silently drop bot submissions without persisting or sending notification emails.
  if (honeypot && honeypot.trim().length > 0) {
    return NextResponse.json({ id: null, received: true }, { status: 201 });
  }

  const created = await prisma.lead.create({
    data: {
      source,
      name,
      email,
      phone: phone ?? null,
      company: company ?? null,
      serviceInterest: serviceInterest ?? null,
      budgetRange: budgetRange ?? null,
      preferredContactTime: preferredContactTime ?? null,
      message,
      status: "NEW",
      notes: null,
      notifiedAt: null,
    },
  });

  // Strictly non-throwing notification: always awaited before returning 201.
  await sendLeadNotificationEmail(created);
  revalidateLeadPaths();

  return NextResponse.json({ id: created.id, received: true }, { status: 201 });
}
