"use client";

/**
 * Reviews Testimonials Section
 *
 * Interactive client review showcase matching Figma node 68297:36526:
 * - Centered section header with GSAP Layer 1 text reveal
 * - Category filter tabs (All, Website Design, Web Development, Digital Marketing)
 * - 3-column staggered masonry layout on desktop (2-col tablet, 1-col mobile)
 * - Paginated results with circular arrow and numbered page controls
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";
import type { SeedTestimonial } from "@/lib/seed-data";
import {
  CLIENT_REVIEWS,
  REVIEW_CATEGORIES,
  REVIEWS_PER_PAGE,
} from "./data";
import { ReviewItem } from "./types";
import { CategoryTabs } from "./components/CategoryTabs";
import { TestimonialCard } from "./components/TestimonialCard";
import { Pagination } from "./components/Pagination";

/**
 * Distributes items round-robin across `columnCount` vertical columns
 * so cards of varying text heights stack naturally without row gaps.
 */
function distributeIntoColumns(
  items: ReviewItem[],
  columnCount: number
): ReviewItem[][] {
  const cols: ReviewItem[][] = Array.from({ length: columnCount }, () => []);
  items.forEach((item, index) => {
    cols[index % columnCount].push(item);
  });
  return cols;
}

export interface ReviewsTestimonialsSectionProps {
  title?: string;
  categories?: string[];
  testimonials?: SeedTestimonial[];
}

/**
 * Filterable & paginated client testimonials section.
 */
export default function ReviewsTestimonialsSection({
  title = "What Our Clients Say About Us",
  categories,
  testimonials,
}: ReviewsTestimonialsSectionProps) {
  const resolvedCategories =
    categories && categories.length > 0 ? categories : REVIEW_CATEGORIES;

  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Use live CMS/DB testimonials whenever provided (even when []); only fall back to static when undefined
  const sourceReviews: ReviewItem[] = useMemo(() => {
    if (testimonials === undefined) {
      return CLIENT_REVIEWS;
    }
    return testimonials.map((t, idx) => ({
      id: t.externalId || `${t.authorName}-${idx}`,
      category: t.category,
      rating: t.rating,
      quote: t.quote,
      name: t.authorName,
      role:
        [t.authorRole, t.companyName].filter(Boolean).join(", ") || t.category,
      avatar: t.authorAvatarUrl ?? null,
      featured: t.isFeatured,
    }));
  }, [testimonials]);

  // Filter reviews case-insensitively by selected service category
  const filteredReviews = useMemo(() => {
    if (activeCategory.toLowerCase() === "all") return sourceReviews;
    const normalized = activeCategory.toLowerCase();
    return sourceReviews.filter(
      (item) => item.category.toLowerCase() === normalized
    );
  }, [activeCategory, sourceReviews]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredReviews.length / REVIEWS_PER_PAGE)
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);

  // Slice reviews for the active page
  const paginatedReviews = useMemo(() => {
    const start = (safeCurrentPage - 1) * REVIEWS_PER_PAGE;
    return filteredReviews.slice(start, start + REVIEWS_PER_PAGE);
  }, [filteredReviews, safeCurrentPage]);

  // 3 masonry columns for desktop matching Figma's 3-column layout
  const desktopColumns = useMemo(
    () => distributeIntoColumns(paginatedReviews, 3),
    [paginatedReviews]
  );

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Layer 2: Scroll-triggered heading reveal on mount
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, {
          scrollTrigger: true,
          duration: 0.8,
          y: 28,
          blur: 6,
        });
      }
      if (subtitleRef.current) {
        animateTextReveal(subtitleRef.current, {
          scrollTrigger: true,
          duration: 0.75,
          delay: 0.12,
          y: 20,
          blur: 5,
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Smoothly stagger cards whenever filter or page changes
  useEffect(() => {
    if (!gridRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const cards = gridRef.current?.querySelectorAll(".review-card");
      if (cards && cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: "power3.out",
          }
        );
      }
    }, gridRef);

    return () => ctx.revert();
  }, [activeCategory, safeCurrentPage, paginatedReviews.length]);

  return (
    <section
      ref={sectionRef}
      className="py-[60px] lg:py-[120px] scroll-mt-[80px]"
    >
      <div className="container max-w-[1320px] flex flex-col items-center gap-[24px] sm:gap-[36px] lg:gap-[45px]">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center gap-[10px] sm:gap-[16px] max-w-[848px]">
          <h2
            ref={titleRef}
            className="font-dm-sans font-bold text-navy text-[32px] sm:text-[38px] lg:text-[45px] leading-[45px] lg:leading-[54px] tracking-normal lg:tracking-[-0.02em]"
          >
            {title}
          </h2>
          <p
            ref={subtitleRef}
            className="font-manrope font-normal text-secondary text-[18px] leading-[27px]"
          >
            Trusted by startups, enterprises, and global brands.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <CategoryTabs
          categories={resolvedCategories}
          activeCategory={activeCategory}
          onSelectCategory={handleCategoryChange}
        />

        {/* Staggered Masonry Cards or Empty State */}
        {paginatedReviews.length === 0 ? (
          <div className="w-full rounded-[16px] border border-[#E1E1E1] bg-[#F8FAFC] px-6 py-12 text-center">
            <p className="font-dm-sans text-[20px] font-bold text-navy mb-2">
              No client reviews found in this category yet.
            </p>
            <p className="font-manrope text-[15px] text-secondary">
              Approved client testimonials will appear here automatically.
            </p>
          </div>
        ) : (
          <div ref={gridRef} className="w-full">
            {/* Desktop 3-column staggered masonry matching Figma */}
            <div className="hidden lg:grid lg:grid-cols-3 gap-[32px] xl:gap-[45px] items-start">
              {desktopColumns.map((columnItems, colIndex) => (
                <div
                  key={colIndex}
                  className="flex flex-col gap-[32px] xl:gap-[45px]"
                >
                  {columnItems.map((review) => (
                    <TestimonialCard key={review.id} review={review} />
                  ))}
                </div>
              ))}
            </div>

            {/* Mobile / Tablet responsive grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px] md:gap-[24px] lg:hidden">
              {paginatedReviews.map((review) => (
                <TestimonialCard key={review.id} review={review} />
              ))}
            </div>
          </div>
        )}

        {/* Pagination Controls */}
        <Pagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>
    </section>
  );
}
