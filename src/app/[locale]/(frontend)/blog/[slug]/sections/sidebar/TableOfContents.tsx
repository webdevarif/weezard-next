"use client";

/**
 * TableOfContents Component
 *
 * Renders the reading guide / table of contents card on the single blog post sidebar:
 * - Dynamic "<N> Minute Read" heading
 * - Interactive anchor list derived from level 2/3 heading blocks
 */

import React, { useState } from "react";
import type { BlogTocItem } from "@/lib/cms/blog-toc";

interface TableOfContentsProps {
  items?: BlogTocItem[];
  readTimeMinutes?: number;
}

export default function TableOfContents({
  items = [],
  readTimeMinutes = 3,
}: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  const handleScrollTo = (id: string) => {
    setActiveId(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -120;
      const y =
        element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <div className="w-full bg-white rounded-[20px] p-6 border border-[#EEF2F6] shadow-[0_10px_30px_rgba(20,40,90,0.03)]">
      {/* Header */}
      <h3
        className={`text-[18px] font-bold text-navy font-dm-sans ${
          items.length > 0 ? "mb-4" : ""
        }`}
      >
        {readTimeMinutes} Minute Read
      </h3>

      {/* Item list */}
      {items.length > 0 && (
        <nav
          className="flex flex-col space-y-1.5"
          aria-label="Table of contents"
        >
          {items.map((item) => {
            const isActive = activeId === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleScrollTo(item.id)}
                className={`w-full text-left text-[14px] font-medium font-manrope transition-all duration-200 rounded-[10px] py-2.5 px-4 ${
                  item.level === 3 ? "pl-7 text-[13.5px]" : ""
                } ${
                  isActive
                    ? "bg-[#305CD8] text-white font-semibold shadow-[0_4px_14px_rgba(48,92,216,0.3)]"
                    : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#305CD8]"
                }`}
              >
                {item.text}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}

