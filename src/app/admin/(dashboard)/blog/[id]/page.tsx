/**
 * @fileoverview `/admin/blog/[id]` Server Component page.
 * Enforces `requireAdminSession()`, loads the target `BlogPost` with `coverImage` and `author`
 * plus distinct category suggestions, and renders `BlogEditorForm` in edit mode.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import {
  DEFAULT_BLOG_AUTHOR_NAME,
  type BlogPostDetailDto,
} from "@/lib/validation/blog";
import BlogEditorForm from "../components/BlogEditorForm";
import { normalizeBlogContentForEditor } from "../components/types";

export const metadata: Metadata = {
  title: "Edit Blog Post",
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

export default async function AdminEditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminSession(`/admin/blog/${id}`);

  const [row, categoryRows] = await Promise.all([
    prisma.blogPost.findUnique({
      where: { id },
      include: {
        coverImage: {
          select: {
            id: true,
            secureUrl: true,
            altText: true,
            filename: true,
            mimeType: true,
            width: true,
            height: true,
          },
        },
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
    prisma.blogPost.findMany({
      select: { category: true },
      distinct: ["category"],
    }),
  ]);

  if (!row) {
    notFound();
  }

  const categories = categoryRows
    .map((item) => item.category.trim())
    .filter((value) => value.length > 0)
    .sort((a, b) => a.localeCompare(b));

  const postDto: BlogPostDetailDto = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    tags: row.tags,
    isFeatured: row.isFeatured,
    readTimeMinutes: row.readTimeMinutes,
    status: row.status,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    coverImageId: row.coverImageId,
    coverImage: row.coverImage,
    authorId: row.authorId,
    author: row.author,
    content: normalizeBlogContentForEditor(
      row.content,
      row.author?.name || DEFAULT_BLOG_AUTHOR_NAME
    ),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };

  return (
    <BlogEditorForm
      mode="edit"
      categories={categories}
      initialPost={postDto}
      isCloudinaryConfigured={isCloudinaryConfigured()}
    />
  );
}
