/**
 * ProjectShowcaseCard Component
 * 
 * Reusable image card wrapper for portfolio projects:
 * - Next.js Image with optimized responsive sizes
 * - Smooth hover zoom micro-interaction
 * - Polished rounded corners and elevation shadows
 * - Supports full-height filling (isFullHeight) to prevent white gaps
 */

"use client";

import React from "react";
import Image, { StaticImageData } from "next/image";
import { Link } from "@/lib/i18n/routing";
import SafeMediaImage from "@/components/media/SafeMediaImage";

interface ProjectShowcaseCardProps {
  imageSrc: StaticImageData | string;
  title: string;
  category?: string;
  href?: string;
  className?: string;
  aspectClass?: string;
  isFullHeight?: boolean;
  sizes?: string;
}

function classifySafeHref(
  href?: string
): { kind: "internal" | "external"; href: string } | null {
  if (!href) return null;
  const trimmed = href.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("#")) {
    return { kind: "internal", href: trimmed };
  }
  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return null;
    return { kind: "internal", href: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return { kind: "external", href: trimmed };
    }
  } catch {
    return null;
  }
  return null;
}

export const ProjectShowcaseCard: React.FC<ProjectShowcaseCardProps> = ({
  imageSrc,
  title,
  category,
  href,
  className = "",
  aspectClass = "aspect-[16/10]",
  isFullHeight = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 650px",
}) => {
  const safeHref = classifySafeHref(href);
  const categoryLabel = category?.trim();

  const cardInner = (
    <div
      className={`group relative overflow-hidden rounded-[16px] sm:rounded-[20px] bg-[#111827] border border-[#E2E8F0]/60 shadow-[0_10px_30px_rgba(15,23,42,0.06)] hover:shadow-[0_22px_48px_rgba(15,23,42,0.13)] transition-all duration-400 ease-out hover:-translate-y-1 ${
        safeHref ? "h-full" : className
      }`}
    >
      {categoryLabel ? (
        <span className="pointer-events-none absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-20 inline-flex items-center px-3 py-1 rounded-full text-xs font-dm-sans font-semibold bg-[#092856]/85 text-white backdrop-blur-sm border border-white/15 shadow-sm">
          {categoryLabel}
        </span>
      ) : null}

      <div
        className={`relative w-full overflow-hidden ${
          isFullHeight ? "h-full min-h-[480px] sm:min-h-[580px] lg:min-h-full" : aspectClass
        }`}
      >
        {typeof imageSrc === "string" ? (
          <SafeMediaImage
            asset={{ secureUrl: imageSrc, altText: title }}
            alt={title}
            fill
            priority
            sizes={sizes}
            className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <Image
            src={imageSrc}
            alt={title}
            fill
            priority
            sizes={sizes}
            className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        )}
      </div>
    </div>
  );

  if (safeHref?.kind === "external") {
    return (
      <a
        href={safeHref.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={title}
        className={`block rounded-[16px] sm:rounded-[20px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#305CD8] ${className}`}
      >
        {cardInner}
      </a>
    );
  }

  if (safeHref?.kind === "internal") {
    return (
      <Link
        href={safeHref.href}
        aria-label={title}
        className={`block rounded-[16px] sm:rounded-[20px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#305CD8] ${className}`}
      >
        {cardInner}
      </Link>
    );
  }

  return cardInner;
};

export default ProjectShowcaseCard;
