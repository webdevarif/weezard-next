"use client";

import React from "react";
import Faq from "@/app/[locale]/components/sections/Faq";
import { FaqDataProps } from "@/app/[locale]/components/sections/Faq/types";

interface DigitalMarketingFaqProps {
  data: FaqDataProps;
}

/**
 * DigitalMarketingFaq Component
 *
 * Wraps the shared global `<Faq />` section (matching Figma Frame 64939:5072:
 * left sticky title/description, 5 numbered accordion items with `#092856` open state
 * & `#EAD53F` minus badge, plus the `#EEF2F9` "Still have a questions?" card)
 * together with the Digital Marketing ambient background shapes.
 */
export const DigitalMarketingFaq: React.FC<DigitalMarketingFaqProps> = ({
  data,
}) => {
  return (
    <Faq
      data={data}
      className="pb-[40px] lg:pb-[50px]"
      shapes={
        <>
          <span className="hidden lg:inline-block bg-[#86DDF1] w-[565px] aspect-[6/10] rounded-[50%] opacity-20 blur-[300px] absolute top-0 start-0 -z-[1]" />
          <span className="hidden lg:inline-block bg-[#EAD53F] opacity-10 w-[565px] aspect-[6/10] rounded-[50%] blur-[250px] absolute bottom-[10%] start-[20%] -z-[1]" />
          <span className="inline-block bg-purple h-[230px] w-[230px] lg:h-[450px] lg:max-h-[45vw] lg:max-w-[30vw] lg:w-[365px] rounded-[50%] blur-[200px] absolute bottom-[20%] start-0 lg:start-auto lg:bottom-0 lg:end-0 -z-[1] opacity-15" />
        </>
      }
    />
  );
};

export default DigitalMarketingFaq;
