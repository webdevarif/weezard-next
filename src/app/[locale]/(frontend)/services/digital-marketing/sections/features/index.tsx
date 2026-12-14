"use client";

import React, { useEffect, useRef, useState } from "react";
import { FeaturesHeader } from "./components/FeaturesHeader";
import { FeatureCard, FeatureCardData } from "./components/FeatureCard";
import { FeaturesBannerImage } from "./components/FeaturesBannerImage";
import { gsap, animateParallax } from "@/lib/animations/gsap";

interface FeaturesProps {
  data: {
    header: {
      title: string;
      subtitle: string;
      cta?: {
        label: string;
        href: string;
      };
    };
    items: FeatureCardData[];
    banner?: {
      src: string;
      alt: string;
    };
  };
}

/**
 * DigitalMarketingFeatures Component
 *
 * "Why Digital Marketing Is a Game-Changer for Small Businesses" Section:
 * - 3 atmospheric ambient background blur orbs matching Figma spec with GSAP `animateParallax`:
 *   - Blue glow top right: #305CD8 (opacity 0.1, blur 150px)
 *   - Orange glow top left: #FF9900 (opacity 0.15, blur 150px)
 *   - Purple glow bottom right: #903DD1 (opacity 0.15, blur 150px)
 * - Header with DM Sans title & Manrope subtitle + "Explore More Case Studies ↗" CTA pill
 * - 4 modular Feature Cards (315px x 310px, 12px rounded, composable 3D icon layer)
 * - 1320px x 600px bottom strategic marketing banner image
 */
export const DigitalMarketingFeatures: React.FC<FeaturesProps> = ({ data }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const orangeGlowRef = useRef<HTMLDivElement>(null);
  const blueGlowRef = useRef<HTMLDivElement>(null);
  const purpleGlowRef = useRef<HTMLDivElement>(null);

  const handleTrackScroll = () => {
    const track = scrollTrackRef.current;
    if (!track) return;
    // Card width (320px) + gap (20px) = 340px step
    const index = Math.round(track.scrollLeft / 340);
    setActiveCardIndex(Math.min(Math.max(index, 0), data.items.length - 1));
  };

  const scrollToCard = (index: number) => {
    const track = scrollTrackRef.current;
    if (!track) return;
    track.scrollTo({ left: index * 340, behavior: "smooth" });
    setActiveCardIndex(index);
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;
      if (orangeGlowRef.current) {
        animateParallax(orangeGlowRef.current, { yPercent: -12, trigger: sectionRef.current });
      }
      if (blueGlowRef.current) {
        animateParallax(blueGlowRef.current, { yPercent: 10, trigger: sectionRef.current });
      }
      if (purpleGlowRef.current) {
        animateParallax(purpleGlowRef.current, { yPercent: -15, trigger: sectionRef.current });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-16 sm:py-20 lg:py-28 overflow-hidden bg-white"
    >
      {/* Figma Ambient Glow Orbs */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        {/* Top-Left Warm Orange Glow */}
        <div
          ref={orangeGlowRef}
          className="absolute -left-[200px] sm:-left-[314px] -top-[200px] sm:-top-[374px] w-[450px] sm:w-[614px] h-[450px] sm:h-[614px] rounded-full bg-[#FF9900] opacity-15 blur-[120px] sm:blur-[150px]"
          aria-hidden="true"
        />

        {/* Top-Right Royal Blue Glow */}
        <div
          ref={blueGlowRef}
          className="absolute -right-[150px] sm:-right-[200px] -top-[100px] sm:-top-[171px] w-[450px] sm:w-[614px] h-[450px] sm:h-[614px] rounded-full bg-[#305CD8] opacity-10 blur-[120px] sm:blur-[150px]"
          aria-hidden="true"
        />

        {/* Bottom-Right Deep Purple Glow */}
        <div
          ref={purpleGlowRef}
          className="absolute -right-[150px] sm:-right-[200px] bottom-[100px] sm:bottom-[150px] w-[450px] sm:w-[614px] h-[450px] sm:h-[614px] rounded-full bg-[#903DD1] opacity-15 blur-[120px] sm:blur-[150px]"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px]">
        {/* Section Header */}
        <FeaturesHeader
          title={data.header.title}
          subtitle={data.header.subtitle}
          cta={data.header.cta}
        />

        {/* Feature Cards: horizontal snap-scroll row on mobile (Figma 65061:4459), 4-col grid on desktop */}
        <div
          ref={scrollTrackRef}
          onScroll={handleTrackScroll}
          className="flex lg:grid lg:grid-cols-4 gap-[20px] overflow-x-auto lg:overflow-visible px-4 -mx-4 pb-[50px] -mb-[30px] lg:px-0 lg:mx-0 lg:pb-0 lg:mb-16 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {data.items.map((card) => (
            <FeatureCard key={card.id} card={card} />
          ))}
        </div>

        {/* Mobile Pagination Dots */}
        <div className="flex lg:hidden items-center justify-center gap-[10px] mt-[20px] mb-[20px]">
          {data.items.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => scrollToCard(idx)}
              aria-label={`Go to feature ${idx + 1}`}
              className={`w-[12px] h-[12px] rounded-full transition-colors duration-300 ${
                activeCardIndex === idx
                  ? "bg-[#305CD8]"
                  : "bg-[#D9D9D9] hover:bg-[#B0B8C8]"
              }`}
            />
          ))}
        </div>

        {/* Bottom Banner Image */}
        {data.banner && (
          <FeaturesBannerImage
            src={data.banner.src}
            alt={data.banner.alt}
          />
        )}
      </div>
    </section>
  );
};

export default DigitalMarketingFeatures;
