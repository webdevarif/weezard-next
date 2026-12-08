/**
 * GlobalReachSection Container
 *
 * Implements Figma node 65064:12349 ("Serving Businesses Worldwide").
 * Features a light slate backdrop (`#F1F5F8`), centered header, high-DPI
 * dotted world map, and interactive office location pins positioned over
 * Portugal and Bangladesh on desktop (stacking cleanly on mobile).
 */

"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, animateTextReveal, animateParallax } from "@/lib/animations/gsap";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import WorldMapImage from "./assets/world-map.webp";
import PortugalFlag from "./assets/portugal-flag.png";
import { LocationPinCard } from "./components/LocationPinCard";
import { OfficeLocation } from "./types";
import SafeMediaImage from "@/components/media/SafeMediaImage";

const OFFICE_LOCATIONS: OfficeLocation[] = [
  {
    id: "portugal",
    country: "Portugal",
    address: "98 Main St, Dhaka",
    phone: "017-8029000",
    phoneHref: "https://wa.me/880178029000",
    flagImage: PortugalFlag,
    position: {
      left: "45.8%",
      top: "29.6%",
    },
  },
  {
    id: "bangladesh",
    country: "Bangladesh",
    address: "98 Main St, Dhaka",
    phone: "017-8029000",
    phoneHref: "https://wa.me/880178029000",
    flagVariant: "bangladesh",
    position: {
      left: "72.6%",
      top: "54.4%",
    },
  },
];

export interface GlobalReachSectionProps {
  title?: string;
  description?: string;
  mapImage?: { src: string; alt?: string };
  locations?: { country: string; city?: string; flag?: string }[];
}

/**
 * Serving Businesses Worldwide Section
 */
export default function GlobalReachSection({
  title = "Serving Businesses Worldwide",
  description = "We proudly serve small businesses and startups in the UK and around the globe. Whether you’re a local entrepreneur or a remote agency, Weezard offers professional digital services that meet your needs. Let us help you scale, no matter your location.",
  mapImage,
  locations,
}: GlobalReachSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const [activeLocationId, setActiveLocationId] = useState<string | null>(null);

  const resolvedLocations: OfficeLocation[] =
    locations && locations.length > 0
      ? locations.map((loc, idx) => {
          const fallback = OFFICE_LOCATIONS[idx % OFFICE_LOCATIONS.length];
          return {
            ...fallback,
            id: `${loc.country.toLowerCase()}-${idx}`,
            country: loc.country,
            address: loc.city || fallback.address,
            flagImage: loc.flag || fallback.flagImage,
          };
        })
      : OFFICE_LOCATIONS;

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, {
          duration: 0.85,
          y: 28,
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

      if (mapRef.current && sectionRef.current) {
        animateParallax(mapRef.current, {
          yPercent: -4,
          trigger: sectionRef.current,
          scrub: 1,
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      onClick={() => setActiveLocationId(null)}
      className="bg-[#F1F5F8] py-[60px] sm:py-[90px] lg:py-[120px] overflow-hidden"
    >
      <div className="container">
        {/* Centered Header */}
        <div className="max-w-[811px] mx-auto text-center space-y-[10px] lg:space-y-[16px] mb-[19px] sm:mb-[36px] lg:mb-[50px]">
          <h2
            ref={titleRef}
            className="text-[32px] sm:text-[38px] lg:text-[45px] font-bold font-dm-sans leading-[45px] lg:leading-[1.2] tracking-[-0.01em] lg:tracking-[-0.02em] text-navy"
          >
            {title}
          </h2>
          {/* Mobile 3-line expandable copy matching Figma 65070:4569 */}
          <div className="md:hidden">
            <ExpandableParagraph
              text={description}
              lines={3}
              variant="blue"
              align="center"
              className="text-[14px] font-normal font-manrope leading-[22px] text-secondary"
              buttonClassName="text-[14px] font-medium leading-[20px] mt-[6px]"
            />
          </div>
          {/* Desktop full paragraph */}
          <p
            ref={descRef}
            className="hidden md:block text-[17px] lg:text-[18px] font-normal font-manrope leading-[1.5] text-secondary"
          >
            {description}
          </p>
        </div>

        {/* Dotted World Map + Floating Location Pins (all viewports) */}
        <div ref={mapRef} className="relative mx-auto max-w-[1320px]">
          {mapImage?.src ? (
            <SafeMediaImage
              asset={{
                secureUrl: mapImage.src,
                altText: mapImage.alt || "Global map highlighting Weezard service hubs",
              }}
              alt={mapImage.alt || "Global map highlighting Weezard service hubs"}
              width={2640}
              height={1322}
              className="w-full h-auto opacity-65 select-none pointer-events-none"
            />
          ) : (
            <Image
              src={WorldMapImage}
              alt="Global map highlighting Weezard service hubs"
              width={2640}
              height={1322}
              className="w-full h-auto opacity-65 select-none pointer-events-none"
            />
          )}

          {/* Floating pin cards positioned directly on map across mobile & desktop */}
          <div>
            {resolvedLocations.map((location) => (
              <LocationPinCard
                key={location.id}
                location={location}
                floating
                isExpanded={activeLocationId === location.id}
                onToggle={() =>
                  setActiveLocationId((prev) =>
                    prev === location.id ? null : location.id
                  )
                }
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
