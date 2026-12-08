/**
 * RecentProjectsGrid Component
 * 
 * Assembles the asymmetric 4-card project showcase grid matching Figma coordinates:
 * - Left Column: Large featured luxury car website showcase (576px x 646px) filling 100% height
 * - Right Column Top: 2 side-by-side compact cards (Pixel 5 & iPad Pro, 316px x 306px each)
 * - Right Column Bottom: 1 full-width horizontal card (VR World, 676px x 308px)
 */

"use client";

import React from "react";
import ProjectShowcaseCard from "./ProjectShowcaseCard";

// Static Assets
import CarShowcaseImg from "../../../assets/recent_projects/project-car-showcase.png";
import PixelPhoneImg from "../../../assets/recent_projects/project-pixel-phone.png";
import IPadProImg from "../../../assets/recent_projects/project-ipad-pro.png";
import VrWorldImg from "../../../assets/recent_projects/project-vr-world.png";

import type { RecentProjectItem } from "../index";

export interface RecentProjectsGridProps {
  projects?: RecentProjectItem[];
}

export const RecentProjectsGrid: React.FC<RecentProjectsGridProps> = ({
  projects,
}) => {
  const first = projects?.[0];
  const second = projects?.[1];
  const third = projects?.[2];
  const fourth = projects?.[3];

  return (
    <div className="hidden lg:grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-11 items-stretch">
      {/* Left Column: Big Showcase Card (Rolls Royce / Luxury Car) */}
      <div className="lg:col-span-5 flex flex-col">
        <ProjectShowcaseCard
          imageSrc={first?.image ?? CarShowcaseImg}
          title={first?.title ?? "Automotive Luxury Car Web Design"}
          category={first?.category}
          href={first?.href}
          isFullHeight={true}
          sizes="(max-width: 1024px) 100vw, 580px"
          className="h-full flex-1"
        />
      </div>

      {/* Right Column: 3 Cards (2 Top, 1 Wide Bottom) */}
      <div className="lg:col-span-7 flex flex-col justify-between gap-6 sm:gap-8">
        {/* Top Row: 2 Compact Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
          <ProjectShowcaseCard
            imageSrc={second?.image ?? PixelPhoneImg}
            title={second?.title ?? "Google Pixel 5 Showcase Website"}
            category={second?.category}
            href={second?.href}
            aspectClass="aspect-[316/306]"
            sizes="(max-width: 640px) 100vw, 340px"
          />
          <ProjectShowcaseCard
            imageSrc={third?.image ?? IPadProImg}
            title={third?.title ?? "Apple iPad Pro Performance Web Design"}
            category={third?.category}
            href={third?.href}
            aspectClass="aspect-[316/306]"
            sizes="(max-width: 640px) 100vw, 340px"
          />
        </div>

        {/* Bottom Row: 1 Full-Width Horizontal Card (VR World) */}
        <div>
          <ProjectShowcaseCard
            imageSrc={fourth?.image ?? VrWorldImg}
            title={fourth?.title ?? "VR World Interactive Digital Platform"}
            category={fourth?.category}
            href={fourth?.href}
            aspectClass="aspect-[676/308]"
            sizes="(max-width: 1024px) 100vw, 700px"
          />
        </div>
      </div>
    </div>
  );
};

export default RecentProjectsGrid;
