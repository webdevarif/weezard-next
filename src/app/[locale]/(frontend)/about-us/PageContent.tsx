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

export function PageContent() {
  return (
    <>
      <AboutHero />
      <AboutCounter />
      <MissionVisionSection />
      <WhyChooseUsSection />
      <OurApproachSection />

      {/* CTA Banner matching Figma 64998:9596 */}
      <section className="pt-[60px] lg:pt-[120px]">
        <div className="container">
          <PromoBanner
            title="Let’s Build Something Great Together"
            description="Whether you need a website, marketing help, or a full digital upgrade—we’re ready when you are."
            primaryButton={{ label: "Start a Project", href: "/contact-us" }}
            secondaryButton={{
              label: "Book a Free Consultation",
              href: "/contact-us",
            }}
            showBorder={true}
          />
        </div>
      </section>

      {/* FAQ Section matching Figma 64984:8307 */}
      <Faq data={ABOUT_FAQS} />
    </>
  );
}
