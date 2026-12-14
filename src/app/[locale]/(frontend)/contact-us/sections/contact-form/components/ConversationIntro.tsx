/**
 * ConversationIntro Subcomponent
 *
 * Left column of the dark navy Contact Form section: renders the section
 * heading, supporting description, and the conversation photo banner.
 */

"use client";

import React from "react";
import Image from "next/image";
import ConversationBanner from "../assets/conversation-banner.webp";
import SafeMediaImage from "@/components/media/SafeMediaImage";

export interface ConversationIntroProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  descRef?: React.RefObject<HTMLParagraphElement | null>;
  imageRef: React.RefObject<HTMLDivElement | null>;
  title?: string;
  subtitle?: string;
  bannerImage?: { src: string; alt?: string };
  email?: string;
  phone?: string;
  address?: string;
}

/**
 * Displays the intro copy and visual banner beside the contact form card.
 */
export const ConversationIntro: React.FC<ConversationIntroProps> = ({
  headingRef,
  descRef,
  imageRef,
  title = "Let’s Start the Conversation",
  subtitle = "Have a project in mind or a question for us? We’re here to help. Fill out the form below and our team will get back to you shortly.",
  bannerImage,
  email,
  phone,
  address,
}) => {
  return (
    <div className="flex flex-col justify-between space-y-[16px] lg:space-y-[50px]">
      <div className="space-y-[10px] lg:space-y-[16px] max-w-[650px]">
        <h2
          ref={headingRef}
          className="text-[32px] sm:text-[40px] lg:text-[48px] font-bold font-dm-sans leading-[45px] lg:leading-[1.125] tracking-[-0.01em] text-white"
        >
          {title}
        </h2>
        <p
          ref={descRef}
          className="text-[14px] sm:text-[20px] lg:text-[24px] font-normal font-manrope lg:font-dm-sans leading-[22px] lg:leading-[1.33] text-white lg:text-white/70"
        >
          {subtitle}
        </p>
        {(email || phone || address) && (
          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-[14px] font-manrope text-white/80">
            {email && <span>{email}</span>}
            {phone && <span>{phone}</span>}
            {address && <span>{address}</span>}
          </div>
        )}
      </div>

      {/* Rounded photo banner with subtle bottom gradient */}
      <div
        ref={imageRef}
        className="relative w-full max-w-[650px] overflow-hidden rounded-[8px] shadow-[0_20px_50px_rgba(0,0,0,0.25)]"
      >
        {bannerImage?.src ? (
          <SafeMediaImage
            asset={{
              secureUrl: bannerImage.src,
              altText: bannerImage.alt || "Weezard specialist working on a client consultation",
            }}
            alt={bannerImage.alt || "Weezard specialist working on a client consultation"}
            width={650}
            height={470}
            className="w-full h-[320px] lg:h-auto object-cover block"
          />
        ) : (
          <Image
            src={ConversationBanner}
            alt="Weezard specialist working on a client consultation"
            width={650}
            height={470}
            className="w-full h-[320px] lg:h-auto object-cover block"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(9,40,86,0)_55%,rgba(9,40,86,0.45)_100%)]"
        />
      </div>
    </div>
  );
};
