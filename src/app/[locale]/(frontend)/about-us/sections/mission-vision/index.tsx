"use client";

/**
 * Our Mission & Vision Section
 *
 * Matches Figma node `64995:9271` ("Our Mission & Vision"):
 * - Centered section heading ("Our Mission & Vision")
 * - 2-column Vision & Mission feature cards with 3D tilt hover
 * - Nested "Our Values" 4-card grid in a gradient surface container
 * - Subtle ambient background blurs on desktop
 */

import React, { useEffect, useRef } from "react";
import { gsap, animateParallax, animateTextReveal } from "@/lib/animations/gsap";
import VisionIcon from "./assets/vision-icon.png";
import MissionIcon from "./assets/mission-icon.png";
import SimplicityIcon from "./assets/simplicity-icon.svg";
import TransparencyIcon from "./assets/transparency-icon.svg";
import ReliabilityIcon from "./assets/reliability-icon.svg";
import CollaborationIcon from "./assets/collaboration-icon.svg";
import { MissionVisionCard } from "./components/MissionVisionCard";
import { OurValuesGrid } from "./components/OurValuesGrid";
import type { CoreValueItem, MissionVisionItem } from "./types";

const MISSION_VISION_ITEMS: MissionVisionItem[] = [
  {
    title: "Vision",
    description:
      "To become the most trusted digital partner for small businesses worldwide.",
    icon: VisionIcon,
    iconAlt: "Vision target arrow illustration",
    elevated: false,
  },
  {
    title: "Mission",
    description:
      "To help small businesses build a strong digital foundation that drives real growth.",
    icon: MissionIcon,
    iconAlt: "Mission lightbulb illustration",
    elevated: true,
  },
];

const CORE_VALUES: CoreValueItem[] = [
  {
    title: "Simplicity",
    description:
      "We make digital work easier to understand and easier to use.",
    icon: SimplicityIcon,
  },
  {
    title: "Transparency",
    description:
      "Clear communication, honest pricing, and no confusing tech jargon.",
    icon: TransparencyIcon,
  },
  {
    title: "Reliability",
    description:
      "You can count on us to deliver, support, and evolve with your business.",
    icon: ReliabilityIcon,
  },
  {
    title: "Collaboration",
    description:
      "We act as part of your team, always aiming for your success.",
    icon: CollaborationIcon,
  },
];

export interface MissionVisionSectionProps {
  mission?: { title: string; description: string; icon?: string };
  vision?: { title: string; description: string; icon?: string };
}

export default function MissionVisionSection({
  mission,
  vision,
}: MissionVisionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const blobLeftRef = useRef<HTMLSpanElement>(null);
  const blobRightRef = useRef<HTMLSpanElement>(null);

  const resolvedItems: MissionVisionItem[] = [
    {
      title: vision?.title || MISSION_VISION_ITEMS[0].title,
      description: vision?.description || MISSION_VISION_ITEMS[0].description,
      icon: vision?.icon || MISSION_VISION_ITEMS[0].icon,
      iconAlt: MISSION_VISION_ITEMS[0].iconAlt,
      elevated: false,
    },
    {
      title: mission?.title || MISSION_VISION_ITEMS[1].title,
      description: mission?.description || MISSION_VISION_ITEMS[1].description,
      icon: mission?.icon || MISSION_VISION_ITEMS[1].icon,
      iconAlt: MISSION_VISION_ITEMS[1].iconAlt,
      elevated: true,
    },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { scrollTrigger: true });
      }
      if (cardsRef.current) {
        gsap.from(cardsRef.current.children, {
          opacity: 0,
          y: 32,
          duration: 0.8,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cardsRef.current,
            start: "top 82%",
            once: true,
          },
        });
      }
      if (blobLeftRef.current) {
        animateParallax(blobLeftRef.current, { yPercent: -15, scrub: 1 });
      }
      if (blobRightRef.current) {
        animateParallax(blobRightRef.current, { yPercent: 15, scrub: 1 });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative z-0 overflow-x-clip pt-[64px] pb-[40px] lg:pt-[120px] lg:pb-[60px]"
    >
      {/* Decorative round gradient ellipses matching Figma 65002:10097 (#FF9900) & 65002:10099 (#903DD1) */}
      <span
        ref={blobLeftRef}
        aria-hidden="true"
        className="pointer-events-none absolute -left-[100px] -top-[120px] -z-10 h-[380px] w-[380px] rounded-full blur-[120px] lg:left-0 lg:-top-[80px] lg:h-[614px] lg:w-[614px] lg:blur-[150px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 153, 0, 0.24) 0%, rgba(255, 153, 0, 0.1) 50%, rgba(255, 153, 0, 0) 75%)",
        }}
      />
      <span
        ref={blobRightRef}
        aria-hidden="true"
        className="pointer-events-none absolute -right-[100px] top-[120px] -z-10 h-[380px] w-[380px] rounded-full blur-[120px] lg:-right-[160px] lg:top-[80px] lg:h-[614px] lg:w-[614px] lg:blur-[150px]"
        style={{
          background:
            "radial-gradient(circle, rgba(144, 61, 209, 0.22) 0%, rgba(144, 61, 209, 0.09) 50%, rgba(144, 61, 209, 0) 75%)",
        }}
      />

      <div className="container">
        <h2
          ref={titleRef}
          className="mb-[36px] text-center font-dm-sans text-[32px] font-bold leading-[1.2] tracking-[-0.02em] text-navy lg:mb-[50px] lg:text-title-2"
        >
          Our Mission &amp; Vision
        </h2>

        <div className="space-y-[32px] lg:space-y-[40px]">
          <div
            ref={cardsRef}
            className="grid grid-cols-1 gap-[24px] lg:grid-cols-2 lg:gap-[40px]"
          >
            {resolvedItems.map((item) => (
              <MissionVisionCard key={item.title} item={item} />
            ))}
          </div>

          <OurValuesGrid values={CORE_VALUES} />
        </div>
      </div>
    </section>
  );
}
