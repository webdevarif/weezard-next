"use client";

/**
 * Project Metadata Table Component
 *
 * Renders the 4-row case study specification table (`Client`, `Date`, `Role`, `Website`)
 * matching Figma node 68297:36368:
 * - Top hairline divider `#E8EBEE` per row, `py-[16px] lg:py-[20px]`
 * - Bold navy label on the left (`18px` Manrope Bold), secondary value on the right (`16px` Manrope Regular)
 * - Staggered scroll reveal handled via ref by the parent section
 */

import React, { forwardRef } from "react";
import type { CaseStudyMetaItem } from "../../../types";

interface ProjectMetadataTableProps {
  items: CaseStudyMetaItem[];
}

export const ProjectMetadataTable = forwardRef<
  HTMLTableElement,
  ProjectMetadataTableProps
>(function ProjectMetadataTable({ items }, ref) {
  return (
    <table ref={ref} className="w-full border-collapse">
      <tbody>
        {items.map((item, index) => (
          <tr
            key={`${item.label}-${index}`}
            data-overview-row=""
            className="border-t border-solid border-[#E8EBEE]"
          >
            <th
              scope="row"
              className="py-[16px] text-left font-manrope text-[16px] font-bold leading-[1.5] text-navy lg:py-[20px] lg:text-heading-2"
            >
              {item.label}
            </th>
            <td className="py-[16px] text-right font-manrope text-[15px] font-normal leading-[1.6] text-secondary lg:py-[20px] lg:text-body-base">
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-navy hover:underline"
                >
                  {item.value}
                </a>
              ) : (
                item.value
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
});
