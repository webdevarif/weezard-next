/**
 * @fileoverview Slice 3 placeholder page for `/admin/blog`.
 */

import type { Metadata } from "next";
import ModulePlaceholder from "../components/ModulePlaceholder";

export const metadata: Metadata = { title: "Blog" };

export default function AdminBlogPlaceholderPage() {
  return (
    <ModulePlaceholder
      title="Blog"
      sliceLabel="Slice 3"
      description="Write, preview, schedule, and publish blog articles with rich metadata and cover images."
    />
  );
}
