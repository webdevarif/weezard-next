/**
 * @fileoverview `/admin/testimonials` Server Component page.
 * Enforces `requireAdminSession("/admin/testimonials")`, queries initial paginated `Testimonial` rows,
 * `allOrderedIds`, and Google Places sync configuration/timestamp, and renders `TestimonialsListClient`.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { isGooglePlacesConfigured } from "@/lib/validation/env";
import {
  DEFAULT_TESTIMONIALS_PAGE_SIZE,
  toTestimonialDto,
} from "@/lib/validation/testimonials";
import TestimonialsListClient from "./components/TestimonialsListClient";
import type { TestimonialsListResponse } from "./components/types";

export const metadata: Metadata = {
  title: "Testimonials",
};

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  await requireAdminSession("/admin/testimonials");

  const [total, rows, orderedIdRows, googleSyncAgg] = await Promise.all([
    prisma.testimonial.count(),
    prisma.testimonial.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      take: DEFAULT_TESTIMONIALS_PAGE_SIZE,
    }),
    prisma.testimonial.findMany({
      select: { id: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.testimonial.aggregate({
      where: { source: "GOOGLE" },
      _max: { syncedAt: true },
    }),
  ]);

  const lastSyncedAt = googleSyncAgg._max.syncedAt
    ? googleSyncAgg._max.syncedAt.toISOString()
    : null;

  const initialData: TestimonialsListResponse = {
    items: rows.map(toTestimonialDto),
    allOrderedIds: orderedIdRows.map((row) => row.id),
    total,
    page: 1,
    pageSize: DEFAULT_TESTIMONIALS_PAGE_SIZE,
    totalPages:
      total === 0 ? 0 : Math.ceil(total / DEFAULT_TESTIMONIALS_PAGE_SIZE),
    googleSync: {
      configured: isGooglePlacesConfigured(),
      lastSyncedAt,
    },
  };

  return <TestimonialsListClient initialData={initialData} />;
}
