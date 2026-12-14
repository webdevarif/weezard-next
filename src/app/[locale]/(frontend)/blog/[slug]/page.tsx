import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BaseLayout } from "@/app/layouts/BaseLayout";
import { isReservedBlogSlug } from "@/lib/cms/blog-slugs";
import {
  getValidatedBlogPostBySlug,
  getValidatedPageBySlug,
} from "@/lib/cms/public-readers";
import { generatePageMetadata } from "@/lib/metadata/base";
import { SingleBlogPageContent } from "./PageContent";

export const dynamic = "force-dynamic";

interface SingleBlogPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

const NOT_FOUND_METADATA: Metadata = {
  title: "Not Found",
  robots: { index: false, follow: false },
};

/**
 * Generate metadata for the single blog post
 */
export async function generateMetadata({
  params,
}: SingleBlogPageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  if (isReservedBlogSlug(slug)) {
    return NOT_FOUND_METADATA;
  }

  const post = await getValidatedBlogPostBySlug(slug);
  if (!post) {
    return NOT_FOUND_METADATA;
  }

  return generatePageMetadata(
    {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      path: `/blog/${post.slug}`,
      image: post.coverImageUrl ?? undefined,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      author: post.content.authorName || undefined,
      keywords:
        post.tags.length > 0
          ? post.tags
          : ["blog", post.slug, post.category, "weezard"],
    },
    locale
  );
}

/**
 * Single Blog Post Page (Dynamic)
 *
 * Route: /[locale]/blog/[slug]
 */
export default async function SingleBlogPage({ params }: SingleBlogPageProps) {
  const { slug } = await params;

  if (isReservedBlogSlug(slug)) {
    notFound();
  }

  const [post, blogPage] = await Promise.all([
    getValidatedBlogPostBySlug(slug),
    getValidatedPageBySlug("blog"),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <BaseLayout footerVariant="secondary">
      <SingleBlogPageContent post={post} sections={blogPage?.sections} />
    </BaseLayout>
  );
}
