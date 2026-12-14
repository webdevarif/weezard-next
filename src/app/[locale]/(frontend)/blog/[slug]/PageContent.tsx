"use client";

/**
 * SingleBlogPageContent Component
 *
 * Orchestrates the full Single Blog Post page layout:
 * 1. SingleBlogHero: Ambient dark hero with category tag, title, and frosted glass metadata box
 * 2. 2-Column Content Grid:
 *    - Left: Sticky sidebar with dynamic Table of Contents + Contact Us widget
 *    - Right: Main Article body rendering structured blocks, tags, and CommentForm
 * 3. FAQ Section: 2-column accordion + question card wired to CMS `blog` page data
 */

import React, { useMemo } from "react";
import type { PublicBlogPostResult } from "@/lib/cms/public-readers";
import { extractBlogToc } from "@/lib/cms/blog-toc";
import { adaptBlogSections, adaptFaqData } from "@/lib/cms/page-adapters";
import SingleBlogHero from "./sections/hero/SingleBlogHero";
import TableOfContents from "./sections/sidebar/TableOfContents";
import SidebarContactForm from "./sections/sidebar/SidebarContactForm";
import ArticleContent from "./sections/article/ArticleContent";
import CommentForm from "./sections/article/CommentForm";
import Faq from "@/app/[locale]/components/sections/Faq";
import { blogFaqData } from "@/app/[locale]/(frontend)/blog/PageContent";

interface SingleBlogPageContentProps {
  post: PublicBlogPostResult;
  sections?: Record<string, unknown>;
}

function formatUtcArticleDate(isoDate: string): string {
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

export function SingleBlogPageContent({
  post,
  sections,
}: SingleBlogPageContentProps) {
  const tocItems = useMemo(
    () => extractBlogToc(post.content.blocks),
    [post.content.blocks]
  );

  const dateDisplay =
    post.content.dateDisplay?.trim() || formatUtcArticleDate(post.publishedAt);

  const faqData = adaptFaqData(adaptBlogSections(sections)?.faqs, blogFaqData);

  return (
    <div className="w-full bg-[#FCFDFF] min-h-screen">
      {/* 1. Hero Section */}
      <SingleBlogHero
        category={post.category}
        title={post.title}
        date={dateDisplay}
        author={post.content.authorName}
      />

      {/* 2. Main 2-Column Reading Section */}
      <section className="container mx-auto px-4 max-w-[1240px] py-14 lg:py-20">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-14 items-start">
          {/* Left Column: Sticky Sidebar (330px) - Hidden on mobile/tablet, shown on desktop */}
          <aside className="hidden lg:block w-full lg:w-[330px] flex-shrink-0 space-y-8 lg:sticky lg:top-28">
            <TableOfContents
              items={tocItems}
              readTimeMinutes={post.readTimeMinutes}
            />
            <SidebarContactForm />
          </aside>

          {/* Right Column: Article Body & Comment Form */}
          <main className="w-full lg:flex-1 min-w-0">
            <ArticleContent post={post} />
            <CommentForm />
          </main>
        </div>
      </section>

      {/* 3. FAQ Section (0 padding and margin on mobile so the SVG/banner seamlessly touches footer) */}
      <Faq data={faqData} className="!pb-0 !mb-0 lg:!pb-[100px]" />
    </div>
  );
}

