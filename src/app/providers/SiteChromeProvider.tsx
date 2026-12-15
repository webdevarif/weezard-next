"use client";

/**
 * @fileoverview React Context provider delivering validated `PublicSiteChrome`
 * configuration to `Header` and `Footer` with `DEFAULT_SITE_CHROME` fallback.
 */

import { createContext, useContext, type ReactNode } from "react";
import {
  DEFAULT_SITE_CHROME,
  type PublicSiteChrome,
} from "@/lib/cms/site-chrome-defaults";

const SiteChromeContext = createContext<PublicSiteChrome>(DEFAULT_SITE_CHROME);

export function SiteChromeProvider({
  value,
  children,
}: {
  value: PublicSiteChrome;
  children: ReactNode;
}) {
  return (
    <SiteChromeContext.Provider value={value}>
      {children}
    </SiteChromeContext.Provider>
  );
}

export function useSiteChrome(): PublicSiteChrome {
  return useContext(SiteChromeContext);
}
