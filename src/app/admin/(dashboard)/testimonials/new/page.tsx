/**
 * @fileoverview `/admin/testimonials/new` Server Component page.
 * Enforces `requireAdminSession("/admin/testimonials/new")`, computes the next `sortOrder`,
 * and renders `TestimonialEditorForm` in create mode.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import TestimonialEditorForm from "../components/TestimonialEditorForm";

export const metadata: Metadata = {
  title: "New Testimonial",
};

export const dynamic = "force-dynamic";

export default async function AdminNewTestimonialPage() {
  await requireAdminSession("/admin/testimonials/new");

  const maxSortOrder = await prisma.testimonial.aggregate({
    _max: { sortOrder: true },
  });
  const nextSortOrder = (maxSortOrder._max.sortOrder ?? -1) + 1;

  return <TestimonialEditorForm mode="create" nextSortOrder={nextSortOrder} />;
}
