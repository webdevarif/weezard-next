/**
 * BlogFeedSection Component
 * Main article feed section for the Blog page:
 * - Dynamic category filtering ("Latest Blog" or individual category)
 * - Search query filtering
 * - Top Featured article card on Page 1 (deduplicated from BlogGrid)
 * - 3x3 responsive grid (9 articles per page)
 * - Interactive pagination dynamically calculated based on filtered count
 */

"use client";

import React, { useMemo } from "react";
import type { PublicBlogPostResult } from "@/lib/cms/public-readers";
import { featuredBlog, allBlogArticles, BlogArticle } from "./data";
import FeaturedBlogCard from "./components/FeaturedBlogCard";
import BlogGrid from "./components/BlogGrid";
import BlogPagination from "./components/BlogPagination";

const POSTS_PER_PAGE = 9;

interface BlogFeedSectionProps {
  posts?: PublicBlogPostResult[];
  activeCategory: string;
  searchQuery: string;
  currentPage: number;
  onPageChange: (page: number) => void;
}

function formatUtcBlogDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });
}

function toBlogArticle(post: PublicBlogPostResult): BlogArticle {
  return {
    id: post.slug,
    slug: post.slug,
    title: post.title,
    category: post.category,
    date: post.content.dateDisplay?.trim() || formatUtcBlogDate(post.publishedAt),
    readTime: `${post.readTimeMinutes} MIN READ`,
    excerpt: post.excerpt,
    image: post.coverImageUrl,
  };
}

export const BlogFeedSection: React.FC<BlogFeedSectionProps> = ({
  posts,
  activeCategory,
  searchQuery,
  currentPage,
  onPageChange,
}) => {
  const isLiveMode = posts !== undefined;

  const featuredArticle = useMemo<BlogArticle | null>(() => {
    if (!isLiveMode) {
      return featuredBlog;
    }
    const topFeatured = posts.find((post) => post.isFeatured);
    return topFeatured ? toBlogArticle(topFeatured) : null;
  }, [isLiveMode, posts]);

  const sourceArticles = useMemo<BlogArticle[]>(() => {
    if (!isLiveMode) {
      return allBlogArticles;
    }
    return posts.map(toBlogArticle);
  }, [isLiveMode, posts]);

  const normalizedActiveCategory = activeCategory.trim().toLowerCase();
  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Promote featured post only on unsearched Page 1 when viewing Latest Blog or its matching category
  const isFeaturedEligibleForFilter = useMemo(() => {
    if (!featuredArticle || normalizedQuery !== "") {
      return false;
    }
    if (!isLiveMode) {
      return (
        normalizedActiveCategory === "latest blog" ||
        normalizedActiveCategory === "marketing"
      );
    }
    return (
      normalizedActiveCategory === "latest blog" ||
      featuredArticle.category.trim().toLowerCase() === normalizedActiveCategory
    );
  }, [featuredArticle, isLiveMode, normalizedActiveCategory, normalizedQuery]);

  // Filter articles based on active category and search text, excluding the promoted featured post to avoid duplication
  const filteredArticles = useMemo(() => {
    return sourceArticles.filter((article) => {
      if (
        isLiveMode &&
        isFeaturedEligibleForFilter &&
        featuredArticle &&
        article.slug === featuredArticle.slug
      ) {
        return false;
      }

      const matchesCategory =
        normalizedActiveCategory === "latest blog" ||
        article.category.trim().toLowerCase() === normalizedActiveCategory;

      const matchesSearch =
        normalizedQuery === "" ||
        article.title.toLowerCase().includes(normalizedQuery) ||
        article.category.toLowerCase().includes(normalizedQuery) ||
        (article.excerpt?.toLowerCase().includes(normalizedQuery) ?? false);

      return matchesCategory && matchesSearch;
    });
  }, [
    sourceArticles,
    isLiveMode,
    isFeaturedEligibleForFilter,
    featuredArticle,
    normalizedActiveCategory,
    normalizedQuery,
  ]);

  // Calculate dynamic pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredArticles.length / POSTS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);

  // Paginated slice
  const paginatedArticles = useMemo(() => {
    const startIndex = (safePage - 1) * POSTS_PER_PAGE;
    return filteredArticles.slice(startIndex, startIndex + POSTS_PER_PAGE);
  }, [filteredArticles, safePage]);

  const showFeatured = Boolean(featuredArticle) && safePage === 1 && isFeaturedEligibleForFilter;

  return (
    <section
      id="blog-feed-container"
      className="w-full bg-[#FAFCFF] py-10 sm:py-16 lg:py-20"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* 1. Featured Top Showcase Card (on Page 1) */}
        {showFeatured && featuredArticle && (
          <>
            <FeaturedBlogCard article={featuredArticle} />
            {paginatedArticles.length > 0 && (
              <div className="h-[1px] bg-[#CAD6F4] my-10 sm:my-14 lg:my-16" />
            )}
          </>
        )}

        {/* 2. Blog Cards Grid or Empty State */}
        {paginatedArticles.length > 0 ? (
          <BlogGrid articles={paginatedArticles} />
        ) : showFeatured ? null : (
          <div className="text-center py-16 bg-white rounded-[20px] border border-[#E2E8F4] max-w-[600px] mx-auto p-8 shadow-sm">
            <h3 className="text-[20px] font-bold text-navy font-dm-sans mb-2">
              No articles found
            </h3>
            <p className="text-secondary text-[15px] font-dm-sans">
              No matching articles found for category &ldquo;{activeCategory}
              &rdquo;
              {searchQuery ? ` and query "${searchQuery}"` : ""}.
            </p>
          </div>
        )}

        {/* 3. Pagination Controls */}
        <BlogPagination
          currentPage={safePage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      </div>
    </section>
  );
};

export default BlogFeedSection;
