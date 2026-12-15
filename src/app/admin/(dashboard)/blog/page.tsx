/**
 * @fileoverview `/admin/blog` Server Component page.
 * Enforces `requireAdminSession()`, loads initial paginated `BlogPost` records (omitting `content` JSONB)
 * with `coverImage`, `author`, and distinct `categories`, and renders `BlogListClient`.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import {
  DEFAULT_BLOG_PAGE_SIZE,
  type BlogPostSummaryDto,
} from "@/lib/validation/blog";
import BlogListClient from "./components/BlogListClient";
import type { BlogListResponse } from "./components/types";

export const metadata: Metadata = {
  title: "Blog",
};

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  await requireAdminSession("/admin/blog");

  const [total, rows, categoryRows] = await Promise.all([
    prisma.blogPost.count(),
    prisma.blogPost.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        category: true,
        tags: true,
        isFeatured: true,
        readTimeMinutes: true,
        status: true,
        seoTitle: true,
        seoDescription: true,
        publishedAt: true,
        coverImageId: true,
        authorId: true,
        createdAt: true,
        updatedAt: true,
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
      orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
      take: DEFAULT_BLOG_PAGE_SIZE,
    }),
    prisma.blogPost.findMany({
      select: { category: true },
      distinct: ["category"],
    }),
  ]);

  const categories = categoryRows
    .map((row) => row.category.trim())
    .filter((value) => value.length > 0)
    .sort((a, b) => a.localeCompare(b));

  const items: BlogPostSummaryDto[] = rows.map((row) => ({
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
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  const initialData: BlogListResponse = {
    items,
    categories,
    total,
    page: 1,
    pageSize: DEFAULT_BLOG_PAGE_SIZE,
    totalPages: total === 0 ? 0 : Math.ceil(total / DEFAULT_BLOG_PAGE_SIZE),
  };

  return <BlogListClient initialData={initialData} />;
}
