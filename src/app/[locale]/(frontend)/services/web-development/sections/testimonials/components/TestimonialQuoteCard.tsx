import React from "react";

export interface TestimonialQuoteCardProps {
  quote: string;
  clientName: string;
  clientRole: string;
  rating?: number;
}

/**
 * Right Blue Quote Card matching Figma Frame 1686558264:
 * - Dimensions: 700px width x 414px height, border-radius 12px, bg-[#305CD8]
 * - Internal padding: 112px 69px (desktop), adjusted responsively on smaller screens
 * - 5 Golden Stars (Frame 1171276689): #FE9B0E
 * - Quote: DM Sans 400, 24px/32px, #FFFFFF
 * - Yellow horizontal divider (Vector 88): border 1px solid #EAD53F
 * - Name: DM Sans 600, 18px/27px, #FFFFFF
 * - Role: Manrope 400, 14px/22px, #FFFFFF
 */
export const TestimonialQuoteCard: React.FC<TestimonialQuoteCardProps> = ({
  quote,
  clientName,
  clientRole,
  rating = 5,
}) => {
  return (
    <div className="w-full lg:w-[700px] min-h-[336px] sm:min-h-[380px] lg:h-[414px] bg-[#305CD8] rounded-[8px] lg:rounded-[12px] py-[24px] px-[16px] sm:p-10 lg:px-[69px] lg:py-[52px] flex flex-col justify-between gap-[60px] lg:gap-0 shadow-lg text-white">
      {/* Top Section: Stars & Quote */}
      <div className="flex flex-col gap-[24px] sm:gap-5">
        {/* 5-Star Row (Frame 1171276689) */}
        <div className="flex items-center gap-[5px]" aria-label={`${rating} out of 5 stars`}>
          {[...Array(5)].map((_, idx) => (
            <svg
              key={idx}
              className={`w-[24px] h-[24px] ${
                idx < rating ? "text-[#FE9B0E] fill-current" : "text-[#FE9B0E] fill-none stroke-current"
              }`}
              strokeWidth={1.8}
              strokeLinejoin="round"
              strokeLinecap="round"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
            </svg>
          ))}
        </div>

        {/* Quote text */}
        <p className="font-dm-sans font-normal text-[24px] leading-[32px] text-white">
          {quote}
        </p>
      </div>

      {/* Bottom Section: Divider line & Client Details */}
      <div className="flex flex-col gap-[23px] sm:gap-3.5">
        {/* Divider Vector 88: #EAD53F */}
        <div className="w-full border-t border-solid border-[#EAD53F]" />

        {/* Client Identity */}
        <div>
          <h4 className="font-dm-sans font-semibold text-[18px] leading-[27px] text-white">
            {clientName}
          </h4>
          <p className="font-manrope font-normal text-[14px] leading-[22px] text-white/90">
            {clientRole}
          </p>
        </div>
      </div>
    </div>
  );
};
