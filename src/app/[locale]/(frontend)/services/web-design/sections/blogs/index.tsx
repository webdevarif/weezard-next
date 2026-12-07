"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/animations/gsap";
import { BLOG_POSTS } from "./data";
import BlogHeader from "./components/BlogHeader";
import BlogCard from "./components/BlogCard";
import BlogMobileSlider from "./components/BlogMobileSlider";

/**
 * BlogSection Component for Services / Web Design Page
 * 
 * "Dive into Our Resources for Greater Insights"
 * Features:
 * - Header with bold headline and contextual narrative
 * - Desktop: 3-Card asymmetric layout matching Figma
 * - Mobile: Interactive touch-enabled card slider with dots
 */

export const BlogSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (gridRef.current && gridRef.current.children.length > 0) {
        gsap.fromTo(
          gridRef.current.children,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: gridRef.current,
              start: "top 86%",
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-14 md:py-24 lg:py-28 bg-white relative">
      <div className="container mx-auto px-4 max-w-[1320px]">
        {/* Section Header */}
        <BlogHeader />

        {/* Desktop 3-Card Grid */}
        <div
          ref={gridRef}
          className="hidden lg:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-6 lg:gap-8"
        >
          {BLOG_POSTS.map((blog) => (
            <BlogCard key={blog.id} blog={blog} />
          ))}
        </div>

        {/* Mobile Responsive Touch Slider */}
        <div className="block lg:hidden">
          <BlogMobileSlider />
        </div>
      </div>
    </section>
  );
};

export default BlogSection;

