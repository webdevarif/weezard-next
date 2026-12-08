/**
 * @fileoverview `/admin/testimonials/[id]` Server Component page.
 * Enforces `requireAdminSession(...)`, loads the target `Testimonial` row,
 * calls `notFound()` if missing, and renders `TestimonialEditorForm` in edit mode.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { toTestimonialDto } from "@/lib/validation/testimonials";
import TestimonialEditorForm from "../components/TestimonialEditorForm";

export const metadata: Metadata = {
  title: "Edit Testimonial",
};

export const dynamic = "force-dynamic";

export default async function AdminEditTestimonialPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminSession(`/admin/testimonials/${id}`);

  const row = await prisma.testimonial.findUnique({
    where: { id },
  });

  if (!row) {
    notFound();
  }

  return (
    <TestimonialEditorForm
      mode="edit"
      initialTestimonial={toTestimonialDto(row)}
    />
  );
}
