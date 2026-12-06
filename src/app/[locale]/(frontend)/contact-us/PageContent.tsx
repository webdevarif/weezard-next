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
export function PageContent() {
  return (
    <>
      <HeroSection />
      <ContactFormSection />
      <WhyChooseUsSection />
      <GlobalReachSection />
      <TeamConnectSection />

      {/* CTA Banner Section (Figma 65065:12354) */}
      <section className="pt-[10px] pb-[20px] lg:pt-[20px] lg:pb-[30px]">
        <div className="container">
          <PromoBanner
            title="Let’s Build Something Great Together"
            description="Whether you're launching your first website, need ongoing IT support, or want to boost your digital reach, Weezard is here to give managed IT services for your small business. We specialize in building a strong, lasting online presence."
            primaryButton={{
              label: "Start a Project",
              href: "#contact-form",
            }}
            secondaryButton={{
              label: "Book a Free Consultation",
              href: "#contact-form",
            }}
            showBorder={true}
          />
        </div>
      </section>

      <Faq data={CONTACT_FAQS} className="!pb-0 lg:!pb-[100px]" />
    </>
  );
}
