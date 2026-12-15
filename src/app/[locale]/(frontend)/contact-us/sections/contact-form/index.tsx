/**
 * ContactFormSection Container
 *
 * Dark navy Contact Form section matching Figma node 65044:8300.
 * Pairs the ConversationIntro (heading, description, banner image) on the left
 * with the interactive ContactFormCard on the right, animated via GSAP helpers.
 */

"use client";

import React, { useEffect, useRef } from "react";
import {
  gsap,
  animateTextReveal,
  animateParallax,
  animateMagnetic,
} from "@/lib/animations/gsap";
import { ConversationIntro } from "./components/ConversationIntro";
import { ContactFormCard } from "./components/ContactFormCard";

export interface ContactFormSectionProps {
  title?: string;
  subtitle?: string;
  bannerImage?: { src: string; alt?: string };
  email?: string;
  phone?: string;
  address?: string;
}

/**
 * Contact Form Section
 */
export default function ContactFormSection({
  title,
  subtitle,
  bannerImage,
  email,
  phone,
  address,
}: ContactFormSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const submitBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      if (headingRef.current) {
        animateTextReveal(headingRef.current, {
          duration: 0.85,
          y: 30,
          blur: 8,
          scrollTrigger: true,
        });
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, {
          duration: 0.8,
          delay: 0.12,
          y: 20,
          blur: 5,
          scrollTrigger: true,
        });
      }

      if (imageRef.current && sectionRef.current) {
        animateParallax(imageRef.current, {
          yPercent: -6,
          trigger: sectionRef.current,
          scrub: 1,
        });
      }

      if (submitBtnRef.current) {
        cleanups.push(animateMagnetic(submitBtnRef.current, 0.16));
      }
    }, sectionRef);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="contact-form"
      ref={sectionRef}
      className="relative overflow-hidden bg-navy text-navy-foreground py-[60px] sm:py-[90px] lg:py-[120px]"
    >
      {/* Subtle atmospheric radial glow behind form card */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[12%] end-[5%] w-[420px] h-[420px] rounded-full bg-blue/20 blur-[130px]"
      />

      <div className="container relative z-[1]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_540px] xl:grid-cols-[650fr_600fr] gap-[16px] lg:gap-[60px] xl:gap-[70px] items-start">
          <ConversationIntro
            headingRef={headingRef}
            descRef={descRef}
            imageRef={imageRef}
            title={title}
            subtitle={subtitle}
            bannerImage={bannerImage}
            email={email}
            phone={phone}
            address={address}
          />
          <ContactFormCard cardRef={cardRef} submitBtnRef={submitBtnRef} />
        </div>
      </div>
    </section>
  );
}
