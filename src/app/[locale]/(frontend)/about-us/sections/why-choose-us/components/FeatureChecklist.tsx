"use client";

/**
 * Feature Checklist Component
 *
 * Renders the vertical list of differentiator points with star-shape icons
 * and subtle gradient horizontal dividers, animated sequentially on scroll.
 */

import React, { useEffect, useRef } from "react";
import { ListStarShapeIcon } from "@/lib/icons/list";
import { gsap } from "@/lib/animations/gsap";
import type { ChooseUsFeature } from "../types";

interface FeatureChecklistProps {
  features: ChooseUsFeature[];
}

export function FeatureChecklist({ features }: FeatureChecklistProps) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!listRef.current) return;

    const ctx = gsap.context(() => {
      const items = listRef.current!.querySelectorAll(".choose-us-feature-item");
      gsap.from(items, {
        opacity: 0,
        x: -24,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: listRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, listRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={listRef} className="mb-[36px] max-w-[430px] space-y-[18px] lg:mb-[40px] lg:space-y-[20px]">
      {features.map((feature, index) => (
        <React.Fragment key={feature.id}>
          <div className="choose-us-feature-item grid grid-cols-[18px_1fr] items-center gap-[12px] font-dm-sans text-[19px] font-normal leading-[1.35] text-navy sm:text-[22px] lg:text-heading-1 lg:font-medium">
            <ListStarShapeIcon size={18} />
            <span>{feature.label}</span>
          </div>

          {index < features.length - 1 && (
            <div
              aria-hidden="true"
              className="h-[1px] w-full opacity-50"
              style={{
                background:
                  index === 0
                    ? "rgba(9, 40, 86, 0.45)"
                    : "linear-gradient(90deg, #305CD8 0%, rgba(48, 92, 216, 0.15) 100%)",
              }}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
