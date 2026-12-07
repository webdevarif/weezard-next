/**
 * @fileoverview Slice 3 placeholder page for `/admin/pricing`.
 */

import type { Metadata } from "next";
import ModulePlaceholder from "../components/ModulePlaceholder";

export const metadata: Metadata = { title: "Pricing" };

export default function AdminPricingPlaceholderPage() {
  return (
    <ModulePlaceholder
      title="Pricing"
      sliceLabel="Slice 3"
      description="Configure pricing tiers, billing intervals, feature bullets, and highlighted plans."
    />
  );
}
