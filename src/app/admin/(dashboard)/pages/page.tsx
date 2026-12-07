/**
 * @fileoverview Slice 2 placeholder page for `/admin/pages`.
 */

import type { Metadata } from "next";
import ModulePlaceholder from "../components/ModulePlaceholder";

export const metadata: Metadata = { title: "Pages" };

export default function AdminPagesPlaceholderPage() {
  return (
    <ModulePlaceholder
      title="Pages"
      sliceLabel="Slice 2"
      description="Create and publish custom marketing pages from reusable page templates with full SEO metadata."
    />
  );
}
