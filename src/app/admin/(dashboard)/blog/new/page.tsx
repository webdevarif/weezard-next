/**
 * @fileoverview `/admin/blog/new` Server Component page.
 * Enforces `requireAdminSession()`, loads distinct category suggestions and default author name,
 * and renders `BlogEditorForm` in create mode.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { DEFAULT_BLOG_AUTHOR_NAME } from "@/lib/validation/blog";
import BlogEditorForm from "../components/BlogEditorForm";

export const metadata: Metadata = {
  title: "New Blog Post",
};

export const dynamic = "force-dynamic";

function isCloudinaryConfigured(): boolean {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey =
    process.env.CLOUDINARY_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  return Boolean(cloudName && apiKey && apiSecret);
}

export default async function AdminNewBlogPostPage() {
  const session = await requireAdminSession("/admin/blog/new");

  const categoryRows = await prisma.blogPost.findMany({
    select: { category: true },
    distinct: ["category"],
  });

  const categories = categoryRows
    .map((row) => row.category.trim())
    .filter((value) => value.length > 0)
    .sort((a, b) => a.localeCompare(b));

  const defaultAuthorName =
    session.user.name?.trim() || DEFAULT_BLOG_AUTHOR_NAME;

  return (
    <BlogEditorForm
      mode="create"
      categories={categories}
      defaultAuthorName={defaultAuthorName}
      isCloudinaryConfigured={isCloudinaryConfigured()}
    />
  );
}
