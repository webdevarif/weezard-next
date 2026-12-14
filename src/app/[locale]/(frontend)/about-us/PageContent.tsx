"use client";

/**
 * About Us Page Content
 *
 * Orchestrates all 7 Figma sections of the About Us page (`64982:6377`):
 * 1. Hero (`65381:6849`)
 * 2. Counter (`64987:8634`)
 * 3. Our Mission & Vision (`64995:9271`)
 * 4. Why Small Businesses Choose Us (`64997:9369`)
 * 5. Our Approach / Step by Step (`64998:9484`)
 * 6. CTA (`64998:9596` — reusing shared PromoBanner)
 * 7. FAQ (`64984:8307` — reusing shared Faq)
 */

import React from "react";
import PromoBanner from "../../components/cards/promo-banner";
import Faq from "../../components/sections/Faq";
import AboutHero from "./sections/hero";
import AboutCounter from "./sections/counter";
import MissionVisionSection from "./sections/mission-vision";
import WhyChooseUsSection from "./sections/why-choose-us";
import OurApproachSection from "./sections/our-approach";
import type { FaqDataProps } from "../../components/sections/Faq/types";
import {
  adaptAboutUsSections,
  adaptFaqData,
  adaptPromoBanner,
} from "@/lib/cms/page-adapters";
import { isSectionHidden } from "@/lib/validation/templates";

export interface AboutPageContentProps {
  sections?: Record<string, unknown>;
}

const ABOUT_FAQS: FaqDataProps = {
  title: "FAQs — About Weezard",
  info: "Got questions? You’re not alone. Here are a few common things small business owners ask us before they get started.",
  categories: [
    {
      name: "About Weezard",
      slug: "about-weezard",
      items: [
        {
          title: "Why the name “Weezard”?",
          content:
            "Weezard stands for wisdom, simplicity, and skill. While we don’t do magic, our process-driven approach often feels like it—delivering smart digital solutions that just work.",
        },
        {
          title: "How do you keep things simple for non-tech clients?",
          content:
            "We skip the confusing technical jargon and walk you through every milestone in plain English, providing clear visual previews, guided feedback rounds, and dedicated support.",
        },
        {
          title: "What makes Weezard different from other agencies?",
          content:
            "We are built specifically for small businesses and agencies—combining transparent package pricing, fast turnaround, white-label flexibility, and measurable business outcomes without big-agency overhead.",
        },
        {
          title: "How do you manage projects remotely?",
          content:
            "Our team collaborates seamlessly across time zones with structured project check-ins, shared preview links, and responsive communication channels so you always know what’s happening next.",
        },
        {
          title: "How experienced is your team?",
          content:
            "With 300+ completed projects across 10+ countries, our designers, developers, and digital strategists bring deep real-world experience helping growing brands succeed online.",
        },
      ],
    },
  ],
  question: {
    title: "Still have a questions?",
    button_label: "Contact Us",
    button_url: "/contact-us",
  },
};

export function PageContent({ sections }: AboutPageContentProps) {
  const cms = adaptAboutUsSections(sections);
  const promoProps = adaptPromoBanner(cms?.promoBanner, {
    title: "Let’s Build Something Great Together",
    description:
      "Whether you need a website, marketing help, or a full digital upgrade—we’re ready when you are.",
    primaryButton: { label: "Start a Project", href: "/contact-us" },
    secondaryButton: {
      label: "Book a Free Consultation",
      href: "/contact-us",
    },
    showBorder: true,
  });
  const faqData = adaptFaqData(cms?.faqs, ABOUT_FAQS);

  return (
    <>
      {!isSectionHidden(sections, "hero") && (
        <AboutHero
          badge={cms?.hero.badge}
          title={cms?.hero.title}
          description={cms?.hero.description}
          ctaLabel={cms?.hero.cta?.label}
          ctaHref={cms?.hero.cta?.href}
          imageSrc={cms?.hero.images?.[0]?.src}
          imageAlt={cms?.hero.images?.[0]?.alt}
        />
      )}
      {!isSectionHidden(sections, "counter") && (
        <AboutCounter metrics={cms?.counter.metrics} />
      )}
      {!isSectionHidden(sections, "missionVision") && (
        <MissionVisionSection
          mission={cms?.missionVision.mission}
          vision={cms?.missionVision.vision}
        />
      )}
      {!isSectionHidden(sections, "whyChooseUs") && (
        <WhyChooseUsSection
          title={cms?.whyChooseUs.title}
          description={cms?.whyChooseUs.subtitle}
          features={cms?.whyChooseUs.items}
        />
      )}
      {!isSectionHidden(sections, "ourApproach") && (
        <OurApproachSection
          title={cms?.ourApproach.title}
          description={cms?.ourApproach.subtitle}
          steps={cms?.ourApproach.steps}
        />
      )}

      {/* Lower Ambient Glows + CTA & FAQ (Figma 65002:10100) */}
      <div className="relative overflow-x-clip">
        <div aria-hidden="true" className="hidden lg:block pointer-events-none absolute inset-0 opacity-30 -z-[1] overflow-hidden">
          <span className="absolute top-[10%] left-[10%] w-[409px] h-[323px] rounded-full bg-[#EAD53F] opacity-80 blur-[250px]" />
          <span className="absolute top-[35%] left-[42%] w-[367px] h-[290px] rounded-full bg-[#903DD1] blur-[150px]" />
          <span className="absolute bottom-[5%] right-[8%] w-[568px] h-[448px] rounded-full bg-[#86DDF1] blur-[300px]" />
        </div>

        {/* CTA Banner matching Figma 64998:9596 */}
        {!isSectionHidden(sections, "promoBanner") && (
          <section className="pt-[60px] lg:pt-[120px]">
            <div className="container">
              <PromoBanner {...promoProps} />
            </div>
          </section>
        )}

        {/* FAQ Section matching Figma 64984:8307 */}
        {!isSectionHidden(sections, "faqs") && (
          <Faq data={faqData} className="pb-0 lg:pb-[100px]" />
        )}
      </div>
    </>
  );
}
