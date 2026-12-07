/**
 * @fileoverview Slice 4 placeholder page for `/admin/testimonials`.
 */

import type { Metadata } from "next";
import ModulePlaceholder from "../components/ModulePlaceholder";

export const metadata: Metadata = { title: "Testimonials" };

export default function AdminTestimonialsPlaceholderPage() {
  return (
    <ModulePlaceholder
      title="Testimonials"
      sliceLabel="Slice 4"
      description="Moderate client reviews, approve pending submissions, and feature testimonials on the site."
    />
  );
}
