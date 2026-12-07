"use client";

import React, { useEffect, useRef } from "react";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";
import { BlogCard, BlogArticleItem } from "./components/BlogCard";

interface DigitalMarketingBlogsProps {
  data?: {
    badge?: string;
    title: string;
    subtitle: string;
    items: BlogArticleItem[];
  };
}

/**
 * DigitalMarketingBlogs Component
 *
 * Resources & Marketing Insights section:
 * - Centered header with GSAP `animateTextReveal`
 * - Responsive 3-column grid of tilt-reactive `BlogCard` items
 */
export const DigitalMarketingBlogs: React.FC<DigitalMarketingBlogsProps> = ({
  data,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (badgeRef.current) {
        animateTextReveal(badgeRef.current, { duration: 0.65, y: 18, blur: 4, scrollTrigger: true });
      }
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { duration: 0.85, delay: 0.08, y: 28, blur: 6, scrollTrigger: true });
      }
      if (subtitleRef.current) {
        animateTextReveal(subtitleRef.current, { duration: 0.8, delay: 0.16, y: 22, blur: 4, scrollTrigger: true });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  if (!data || !data.items?.length) return null;

  return (
    <section
      ref={sectionRef}
      className="py-16 sm:py-20 lg:py-24 bg-white relative overflow-hidden"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px]">
        {/* Section Header */}
        <div className="text-center max-w-[850px] mx-auto mb-12 md:mb-14">
          {data.badge && (
            <span
              ref={badgeRef}
              className="inline-block px-4 py-1.5 rounded-full bg-[#305CD8]/10 text-[#305CD8] font-dm-sans font-semibold text-xs sm:text-sm uppercase tracking-wider mb-3"
            >
              {data.badge}
            </span>
          )}
          <h2
            ref={titleRef}
            className="text-[#092856] font-dm-sans font-bold text-3xl sm:text-4xl lg:text-[45px] leading-tight lg:leading-[54px] tracking-[-0.02em] mb-4"
          >
            {data.title}
          </h2>
          <p
            ref={subtitleRef}
            className="text-[#495162] font-manrope text-base sm:text-lg leading-[27px] max-w-[760px] mx-auto"
          >
            {data.subtitle}
          </p>
        </div>

        {/* 3-Column Blog Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {data.items.map((article) => (
            <BlogCard key={article.id} article={article} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default DigitalMarketingBlogs;
