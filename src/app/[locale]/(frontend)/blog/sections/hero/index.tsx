/**
 * BlogHeroSection Component
 * Main hero banner for the Blog index page:
 * - 1920x800 background photo with dark navy tint
 * - Centered 1014px middle container
 * - Responsive DM Sans typography, 600px search box, and 8 category filter pills
 */

"use client";

import React from "react";
import Image from "next/image";
import heroBg from "./assets/hero-bg.webp";
import HeroContent from "./components/HeroContent";
import HeroSearchBar from "./components/HeroSearchBar";
import CategoryFilters from "./components/CategoryFilters";
import SafeMediaImage from "@/components/media/SafeMediaImage";

interface BlogHeroSectionProps {
  activeCategory?: string;
  onSelectCategory?: (category: string) => void;
  onSearch?: (query: string) => void;
  categories?: string[];
  badge?: string;
  title?: string;
  subtitle?: string;
  backgroundImage?: { src: string; alt?: string };
}

export const BlogHeroSection: React.FC<BlogHeroSectionProps> = ({
  activeCategory,
  onSelectCategory,
  onSearch,
  categories,
  badge,
  title,
  subtitle,
  backgroundImage,
}) => {
  return (
    <section className="relative w-full min-h-[646px] lg:min-h-[800px] flex items-center justify-center overflow-hidden bg-[#092856]">
      {/* Background photo matching Figma Rectangle 9041 */}
      <div className="absolute inset-0 z-0">
        {backgroundImage?.src ? (
          <SafeMediaImage
            asset={{
              secureUrl: backgroundImage.src,
              altText: backgroundImage.alt || "Weezard Blog Hero Background",
            }}
            alt={backgroundImage.alt || "Weezard Blog Hero Background"}
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        ) : (
          <Image
            src={heroBg}
            alt="Weezard Blog Hero Background"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        )}
        {/* Ambient Dark Navy gradient overlay matching Figma 65010:6395 */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#092856_0%,rgba(9,40,86,0.44)_100%)]" />
      </div>

      {/* Middle Content Container matching 1014px Figma Frame */}
      <div className="relative z-10 w-full max-w-[1014px] mx-auto px-4 sm:px-6 py-14 sm:py-24 lg:py-[110px] flex flex-col items-center">
        <HeroContent badge={badge} title={title} subtitle={subtitle} />
        <HeroSearchBar onSearch={onSearch} />
        <CategoryFilters
          activeCategory={activeCategory}
          onSelectCategory={onSelectCategory}
          categories={categories}
        />
      </div>
    </section>
  );
};

export default BlogHeroSection;

