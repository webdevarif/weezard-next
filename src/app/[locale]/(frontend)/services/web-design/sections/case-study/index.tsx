"use client";

import React, { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/animations/gsap";
import { CASE_STUDIES, type CaseStudyItem } from "./data";
import { CaseStudyHeader } from "./components/CaseStudyHeader";
import { CaseStudyDetails } from "./components/CaseStudyDetails";
import { CaseStudyImage } from "./components/CaseStudyImage";
import { CaseStudyMobileSlider } from "./components/CaseStudyMobileSlider";

export interface CaseStudySectionProps {
  data?: {
    title?: string;
    subtitle?: string;
    cta?: { label: string; href: string };
    items?: CaseStudyItem[];
  };
}

export const CaseStudySection: React.FC<CaseStudySectionProps> = ({ data }) => {
  const items = data?.items && data.items.length > 0 ? data.items : CASE_STUDIES;
  const [currentIndex, setCurrentIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (showcaseRef.current) {
        gsap.fromTo(
          showcaseRef.current,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: showcaseRef.current,
              start: "top 86%",
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const activeCaseStudy = items[currentIndex] ?? items[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
  };

  return (
    <section
      ref={sectionRef}
      className="relative py-14 md:py-24 lg:py-28 bg-[#FFFFFF] overflow-hidden"
    >
      {/* Soft Ambient Background Glows */}
      <div
        className="absolute top-1/4 -right-40 w-96 h-96 rounded-full bg-blue-50/60 blur-[130px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 -left-40 w-96 h-96 rounded-full bg-slate-50/80 blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 container mx-auto px-4 max-w-[1320px]">
        {/* Section Heading & CTA */}
        <CaseStudyHeader
          title={data?.title}
          subtitle={data?.subtitle}
          cta={data?.cta}
        />

        <div ref={showcaseRef}>
          {/* Desktop 2-Column Showcase (Left Details Card + Right Photo) */}
          <div className="hidden lg:flex items-stretch gap-6 lg:gap-8">
            {/* Left Details Card */}
            <CaseStudyDetails
              caseStudy={activeCaseStudy}
              currentIndex={currentIndex}
              totalCount={items.length}
              onPrev={handlePrev}
              onNext={handleNext}
            />

            {/* Right Showcase Image */}
            <CaseStudyImage
              imageSrc={activeCaseStudy.image}
              imageAlt={activeCaseStudy.imageAlt}
            />
          </div>

          {/* Mobile Responsive Dot Slider */}
          <div className="block lg:hidden">
            <CaseStudyMobileSlider items={items} cta={data?.cta} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default CaseStudySection;

