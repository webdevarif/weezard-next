"use client";

import React, { useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { Link } from "@/lib/i18n/routing";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { animateCardTilt } from "@/lib/animations/gsap";

export interface BlogArticleItem {
  id: string;
  category: string;
  readTime: string;
  date: string;
  title: string;
  excerpt: string;
  href: string;
  accentColor?: string;
  image?: {
    src: StaticImageData | string;
    alt?: string;
  };
}

interface BlogCardProps {
  article: BlogArticleItem;
}

/**
 * BlogCard Component
 *
 * Modular Digital Marketing resource card with:
 * - Category pill badge + read time metadata
 * - Bold DM Sans headline + Manrope excerpt
 * - Tactile 3D tilt hover via GSAP `animateCardTilt`
 */
export const BlogCard: React.FC<BlogCardProps> = ({ article }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;
    return animateCardTilt(cardRef.current, { maxTilt: 4, scale: 1.015 });
  }, []);

  return (
    <div
      ref={cardRef}
      className="group relative flex flex-col justify-between rounded-[16px] bg-white border border-[#E2E8F5] p-6 sm:p-8 shadow-[0_12px_36px_rgba(37,75,148,0.06)] hover:border-[#305CD8]/40 hover:shadow-[0_20px_50px_rgba(37,75,148,0.12)] transition-colors duration-300"
    >
      <div>
        {article.image?.src && (
          <div className="relative w-full h-[180px] rounded-[12px] overflow-hidden mb-5 bg-[#EEF2F9]">
            {typeof article.image.src === "string" ? (
              <SafeMediaImage
                asset={{
                  secureUrl: article.image.src,
                  altText: article.image.alt || article.title,
                }}
                alt={article.image.alt || article.title}
                fill
                sizes="(max-width: 768px) 100vw, 380px"
                className="object-cover"
              />
            ) : (
              <Image
                src={article.image.src}
                alt={article.image.alt || article.title}
                fill
                sizes="(max-width: 768px) 100vw, 380px"
                className="object-cover"
              />
            )}
          </div>
        )}
        <div className="flex items-center justify-between gap-3 mb-5">
          <span
            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-dm-sans font-semibold text-white"
            style={{ backgroundColor: article.accentColor || "#305CD8" }}
          >
            {article.category}
          </span>
          <span className="text-xs font-manrope text-[#495162]">
            {article.date} · {article.readTime}
          </span>
        </div>

        <h3 className="font-dm-sans font-bold text-xl sm:text-[22px] leading-[30px] text-[#092856] group-hover:text-[#305CD8] transition-colors mb-3">
          {article.title}
        </h3>

        <p className="font-manrope font-normal text-sm sm:text-base leading-[25px] text-[#495162] mb-6">
          {article.excerpt}
        </p>
      </div>

      <Link
        href={article.href}
        className="inline-flex items-center gap-2 font-dm-sans font-semibold text-sm sm:text-base text-[#305CD8] group-hover:gap-3 transition-all"
      >
        <span>Read Growth Guide</span>
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7 17L17 7M17 7H9M17 7V15"
          />
        </svg>
      </Link>
    </div>
  );
};

export default BlogCard;
