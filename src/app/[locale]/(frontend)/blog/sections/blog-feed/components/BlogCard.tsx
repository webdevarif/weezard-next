/**
 * BlogCard Component
 * Individual 3-column blog card matching Figma specifications:
 * - 420px × 250px thumbnail with floating top-left "Design Branding" black badge
 * - Meta row: [Calendar] Jul 27 2025 | [MessageSquare] 3 Comments | [Clock] 3 MIN READ
 * - Subtle divider line and bold DM Sans headline
 */

"use client";

import React from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/routing";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations/framer";
import { Calendar, MessageSquare, Clock } from "lucide-react";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { BlogArticle } from "../data";

interface BlogCardProps {
  article: BlogArticle;
  index: number;
}

export const BlogCard: React.FC<BlogCardProps> = ({ article, index }) => {
  const imageUrl = typeof article.image === "string" ? article.image.trim() : "";

  return (
    <motion.article
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-30px" }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group bg-white rounded-[8px] lg:rounded-[16px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_45px_rgba(20,40,90,0.08)] transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        {/* Thumbnail Image or Styled Placeholder with Floating Category Pill */}
        <div className="relative w-full aspect-[420/250] rounded-[8px] lg:rounded-[16px] overflow-hidden">
          <Link href={`/blog/${article.slug}`} className="block w-full h-full">
            {imageUrl ? (
              <SafeMediaImage
                asset={{ secureUrl: imageUrl, altText: article.title }}
                alt={article.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 420px"
              />
            ) : article.image && typeof article.image !== "string" ? (
              <Image
                src={article.image}
                alt={article.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 420px"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#092856] via-[#133B7C] to-[#305CD8] transition-transform duration-700 group-hover:scale-105" />
            )}
          </Link>

          {/* Floating Category Pill at Top Left */}
          <div className="absolute top-4 left-4 pointer-events-none">
            <span className="bg-black/90 text-white font-dm-sans font-semibold text-[11px] sm:text-[12px] px-3 py-1 rounded-[6px] backdrop-blur-sm shadow-md">
              {article.category}
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-[24px] lg:p-[30px]">
          {/* Meta Info Row */}
          <div className="flex items-center justify-between gap-3 text-[13px] sm:text-[14px] text-secondary font-manrope">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-secondary/70 stroke-[2]" />
              <span>{article.date}</span>
            </div>

            {article.comments && (
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-secondary/70 stroke-[2]" />
                <span>{article.comments}</span>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-secondary/70 stroke-[2]" />
              <span>{article.readTime}</span>
            </div>
          </div>

          {/* Inner Divider - Royal Blue line */}
          <div className="h-[1px] bg-[#305CD8] my-3.5 sm:my-4" />

          {/* Title */}
          <h3 className="font-semibold lg:font-normal font-dm-sans text-navy text-[18px] leading-[27px] lg:text-[24px] lg:leading-[32px] group-hover:text-[#305CD8] transition-colors line-clamp-3">
            <Link href={`/blog/${article.slug}`}>
              {article.title}
            </Link>
          </h3>
        </div>
      </div>
    </motion.article>
  );
};

export default BlogCard;

