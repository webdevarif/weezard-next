"use client";

/**
 * Reviews Page Content
 *
 * Composes all sections of the Reviews page matching Figma frame 68297:36489:
 * 1. Hero section with client portrait and 4.9/5 rating badge
 * 2. Counter metrics strip
 * 3. Filterable & paginated Client Testimonials grid
 * 4. Shared PromoBanner CTA ("Let's Build Something Great Together")
 * 5. Shared Faq section ("FAQs — About Weezard")
 */

import Faq from "@/app/[locale]/components/sections/Faq";
import PromoBanner from "@/app/[locale]/components/cards/promo-banner";
import type { FaqDataProps } from "@/app/[locale]/components/sections/Faq/types";
import ReviewsHeroSection from "./sections/hero";
import ReviewsCounterSection from "./sections/counter";
import ReviewsTestimonialsSection from "./sections/testimonials";
import { adaptFaqData, adaptReviewsSections } from "@/lib/cms/page-adapters";
import { isSectionHidden } from "@/lib/validation/templates";
import type { SeedTestimonial } from "@/lib/seed-data";

export interface ReviewsPageContentProps {
  sections?: Record<string, unknown>;
  testimonials?: SeedTestimonial[];
}

const REVIEWS_FAQ_DATA: FaqDataProps = {
  title: "FAQs — About Weezard",
  info: "Got questions? You’re not alone. Here are a few common things small business owners ask us before they get started.",
  categories: [
    {
      name: "Website Design",
      slug: "website-design",
      items: [
        {
          title: "Why the name “Weezard”?",
          content:
            "Weezard stands for wisdom, simplicity, and skill. While we don’t do magic, our process-driven approach often feels like it—delivering smart digital solutions that just work.",
        },
        {
          title: "How do you keep things simple for non-tech clients?",
          content:
            "We handle every technical detail end-to-end and communicate in plain English with clear weekly updates, dedicated points of contact, and straightforward training once your site launches.",
        },
        {
          title: "What makes Weezard different from other agencies?",
          content:
            "We combine agency-grade design and engineering with transparent package pricing, rapid two-week average turnarounds, and measurable outcomes tailored specifically to growing small businesses.",
        },
        {
          title: "How do you manage projects remotely?",
          content:
            "Our streamlined remote workflow pairs async milestone previews with scheduled strategy check-ins so you always know what is live, what is next, and how your feedback is incorporated.",
        },
        {
          title: "How experienced is your team?",
          content:
            "With 300+ completed projects across 10+ countries, our senior designers, full-stack engineers, and growth marketers bring years of proven small-business and white-label delivery experience.",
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

/**
 * Client-side page orchestrator for the Reviews route.
 */
export function PageContent({ sections, testimonials }: ReviewsPageContentProps) {
  const cms = adaptReviewsSections(sections);
  const faqData = adaptFaqData(cms?.faqs, REVIEWS_FAQ_DATA);

  return (
    <main className="bg-white">
      {/* 1. Hero Banner */}
      {!isSectionHidden(sections, "hero") && (
        <ReviewsHeroSection
          badge={cms?.hero.badge}
          title={cms?.hero.title}
          subtitle={cms?.hero.subtitle}
          heroClientImage={cms?.hero.heroClientImage}
          avatars={cms?.hero.avatars}
        />
      )}

      {/* 2. Key Results Counter */}
      {!isSectionHidden(sections, "counter") && (
        <ReviewsCounterSection metrics={cms?.counter.metrics} />
      )}

      {/* 3. Filterable & Paginated Client Testimonials */}
      {!isSectionHidden(sections, "testimonialsHeader") && (
        <ReviewsTestimonialsSection
          title={cms?.testimonialsHeader.title}
          categories={cms?.testimonialsHeader.categories}
          testimonials={testimonials}
        />
      )}

      {/* 4. Shared Promo Banner CTA (27px below Testimonials on Desktop per Figma) */}
      <section className="pt-0 -mt-[16px] lg:-mt-[90px] relative z-10">
        <div className="container max-w-[1320px]">
          <PromoBanner
            title="Let’s Build Something Great Together"
            description="Whether you need a website, marketing help, or a full digital upgrade—we’re ready when you are"
            primaryButton={{ label: "Start a Project", href: "/contact-us" }}
            secondaryButton={{
              label: "Book a Free Consultation",
              href: "/contact-us",
            }}
            showBorder={true}
          />
        </div>
      </section>

      {/* 5. Shared FAQ Section */}
      {!isSectionHidden(sections, "faqs") && (
        <Faq data={faqData} />
      )}
    </main>
  );
}
