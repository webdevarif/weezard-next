/**
 * @fileoverview Root layout for `/admin` routes, isolated from `[locale]` marketing layouts.
 * Configures Manrope & DM Sans fonts, global styles, and `noindex, nofollow` robots metadata.
 */

import type { Metadata } from "next";
import { Manrope, DM_Sans } from "next/font/google";
import "@/app/globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Weezard Admin",
    template: "%s | Weezard Admin",
  },
  description: "Internal content management dashboard for Weezard.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-slate-50 font-manrope text-navy antialiased">
        {children}
      </body>
    </html>
  );
}
