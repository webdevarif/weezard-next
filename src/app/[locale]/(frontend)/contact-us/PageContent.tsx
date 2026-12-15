/**
 * Contact Us Page Content
 *
 * Orchestrates all 7 Figma sections of the Contact Us page (node 65033:7845):
 * 1. HeroSection (65043:8102)
 * 2. ContactFormSection (65044:8300)
 * 3. WhyChooseUsSection (65068:12400)
 * 4. GlobalReachSection (65064:12349)
 * 5. TeamConnectSection (65068:12397)
 * 6. PromoBanner CTA (65065:12354)
 * 7. Faq Section (65044:8464)
 */

"use client";

import React from "react";
import PromoBanner from "../../components/cards/promo-banner";
import Faq from "../../components/sections/Faq";
import { FaqDataProps } from "../../components/sections/Faq/types";
import HeroSection from "./sections/hero";
import ContactFormSection from "./sections/contact-form";
import WhyChooseUsSection from "./sections/why-choose-us";
import GlobalReachSection from "./sections/global-reach";
import TeamConnectSection from "./sections/team-connect";
import {
  adaptContactUsSections,
  adaptFaqData,
  adaptPromoBanner,
} from "@/lib/cms/page-adapters";
import { isSectionHidden } from "@/lib/validation/templates";

export interface ContactPageContentProps {
  sections?: Record<string, unknown>;
}

const CONTACT_FAQS: FaqDataProps = {
  title: "FAQs — About Weezard",
  info: "Got questions? You’re not alone. Here are a few common things small business owners ask us before they get started.",
  defaultOpenIndex: 1,
  categories: [
    {
      name: "Contact & Onboarding",
      slug: "contact-onboarding",
      items: [
        {
          title: "How long does it take to get a reply?",
          content:
            "We usually respond within 24 hours, Monday through Saturday.",
        },
        {
          title: "Can I book a free consultation first?",
          content:
            "Yes! You can schedule a free discovery call using the contact form above so we can understand your goals, timeline, and budget before you commit to anything.",
        },
        {
          title: "Is there a minimum project size?",
          content:
            "No project is too small. Whether you need a quick website refresh, basic SEO fixes, or a full-scale digital launch, our packages are built to fit small business budgets.",
        },
        {
          title: "How do you manage projects remotely?",
          content:
            "We keep remote collaboration simple with regular video check-ins, shared progress boards, and clear milestone updates—so you always know what’s happening without any tech jargon.",
        },
        {
          title: "How experienced is your team?",
          content:
            "Our multidisciplinary team brings 12+ years of combined hands-on experience across UI/UX design, web development, SEO, and performance marketing for 500+ businesses.",
        },
      ],
    },
  ],
  question: {
    title: "Still have a questions?",
    button_label: "Contact Us",
    button_url: "#contact-form",
  },
};

/**
 * Contact Us Page Content Container
 */
export function PageContent({ sections }: ContactPageContentProps) {
  const cms = adaptContactUsSections(sections);
  const promoProps = adaptPromoBanner(cms?.promoBanner, {
    title: "Let’s Build Something Great Together",
    description:
      "Whether you're launching your first website, need ongoing IT support, or want to boost your digital reach, Weezard is here to give managed IT services for your small business. We specialize in building a strong, lasting online presence.",
    primaryButton: {
      label: "Start a Project",
      href: "#contact-form",
    },
    secondaryButton: {
      label: "Book a Free Consultation",
      href: "#contact-form",
    },
    showBorder: true,
  });
  const faqData = adaptFaqData(cms?.faqs, CONTACT_FAQS);

  return (
    <>
      {!isSectionHidden(sections, "hero") && (
        <HeroSection
          badge={cms?.hero.badge}
          title={cms?.hero.title}
          description={cms?.hero.description}
        />
      )}
      {!isSectionHidden(sections, "contactForm") && (
        <ContactFormSection
          title={cms?.contactForm.title}
          subtitle={cms?.contactForm.subtitle}
          bannerImage={cms?.contactForm.bannerImage}
          email={cms?.contactForm.email}
          phone={cms?.contactForm.phone}
          address={cms?.contactForm.address}
        />
      )}
      {!isSectionHidden(sections, "whyChooseUs") && (
        <WhyChooseUsSection
          title={cms?.whyChooseUs.title}
          bannerImage={cms?.whyChooseUs.bannerImage}
          items={cms?.whyChooseUs.items}
        />
      )}
      {!isSectionHidden(sections, "globalReach") && (
        <GlobalReachSection
          title={cms?.globalReach.title}
          description={cms?.globalReach.description}
          mapImage={cms?.globalReach.mapImage}
          locations={cms?.globalReach.locations}
        />
      )}
      {!isSectionHidden(sections, "teamConnect") && (
        <TeamConnectSection
          title={cms?.teamConnect.title}
          description={cms?.teamConnect.description}
          bannerImage={cms?.teamConnect.bannerImage}
          cta={cms?.teamConnect.cta}
        />
      )}

      {/* CTA Banner Section (Figma 65065:12354) */}
      {!isSectionHidden(sections, "promoBanner") && (
        <section className="pt-[10px] pb-[20px] lg:pt-[20px] lg:pb-[30px]">
          <div className="container">
            <PromoBanner {...promoProps} />
          </div>
        </section>
      )}

      {!isSectionHidden(sections, "faqs") && (
        <Faq data={faqData} className="!pb-0 lg:!pb-[100px]" />
      )}
    </>
  );
}
