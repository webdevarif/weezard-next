/**
 * Package Breakdown Section for Services / Web Design Page
 */

"use client";

import React from "react";
import BreakdownContent from "./components/BreakdownContent";
import BreakdownVisual from "./components/BreakdownVisual";

export interface PackageBreakdownSectionProps {
  data?: {
    badge?: string;
    title?: string;
    description?: string;
    cta?: { label: string; href: string };
    items?: Array<{ title: string; desc: string }>;
  };
}

export const PackageBreakdownSection: React.FC<PackageBreakdownSectionProps> = ({
  data,
}) => {
  return (
    <section className="py-[60px] lg:py-[110px] bg-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <BreakdownContent
            badge={data?.badge}
            title={data?.title}
            description={data?.description}
            cta={data?.cta}
            items={data?.items}
          />
          <BreakdownVisual />
        </div>
      </div>
    </section>
  );
};

export default PackageBreakdownSection;

