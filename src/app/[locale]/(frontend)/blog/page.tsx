import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getValidatedBlogPosts,
  getValidatedPageBySlug,
} from "@/lib/cms/public-readers";
import {
  buildPageMetadata,
  getTemplateFooterVariant,
} from "@/lib/cms/page-adapters";
import { BlogPageContent } from "./PageContent";
import { BaseLayout } from "@/app/layouts/BaseLayout";

export const dynamic = "force-dynamic";

interface BlogPageProps {
  params: Promise<{ locale: string }>;
}

/**
 * Generate metadata for the blog page
 */
export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  const { locale } = await params;
  const page = await getValidatedPageBySlug("blog");

  return buildPageMetadata(page, {
    title: "Blog & Insights",
    description: "Read our latest articles, insights, and technological updates",
    path: "/blog",
    locale,
    keywords: ["blog", "articles", "insights", "technology", "weezard"],
  });
}

/**
 * Blog Index Page
 *
 * Route: /[locale]/blog
 */
export default async function BlogPage() {
  const [page, blogPosts] = await Promise.all([
    getValidatedPageBySlug("blog"),
    getValidatedBlogPosts(),
  ]);
  if (!page) {
    notFound();
  }

  return (
    <BaseLayout footerVariant={getTemplateFooterVariant(page.templateKey)}>
      <BlogPageContent sections={page.sections} blogPosts={blogPosts} />
    </BaseLayout>
  );
}
