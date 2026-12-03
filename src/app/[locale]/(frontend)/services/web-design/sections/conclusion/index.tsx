/**
 * Conclusion Section for Services / Web Design Page
 * Renders the concluding summary card below the FAQ section.
 * Designed with a dashed divider line on top, clean white card, and a bottom dual-tone gradient border (Royal Blue #305CD8 to Purple #903DD1).
 */

"use client";

import React, { useEffect, useRef } from "react";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";

export const ConclusionSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, y: 28, scale: 0.99 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: cardRef.current,
              start: "top 90%",
              once: true,
            },
          }
        );
      }
      if (textRef.current) {
        animateTextReveal(textRef.current, {
          scrollTrigger: true,
          delay: 0.1,
          y: 20,
          blur: 5,
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="w-full pb-16 lg:pb-24 overflow-hidden">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top dashed divider line matching Figma Path 0 */}
        <div className="border-t-2 border-dashed border-[#BEC8E5] pt-8 lg:pt-10">
          <div
            ref={cardRef}
            className="relative rounded-[16px] bg-white p-6 sm:p-9 lg:p-12 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-gray-100/80 overflow-hidden"
          >
            {/* Bottom linear gradient accent line (#305CD8 to #903DD1) matching paint0_linear_64709_4825 */}
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#305CD8] to-[#903DD1]" />

            <p
              ref={textRef}
              className="text-secondary text-[16px] sm:text-[18px] lg:text-[19px] font-dm-sans leading-[1.75] font-normal"
            >
              Your website is more than just a digital address, it’s the face of your business online. Whether you’re starting fresh or upgrading an outdated site, we’re here to make the process simple, smart, and tailored to your goals. With user-friendly design, reliable support, and a strategy-first approach, our web design packages will help your small business to grow and convert visitors into loyal customers.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ConclusionSection;

