/**
 * @fileoverview Slice 4 placeholder page for `/admin/portfolio`.
 */

import type { Metadata } from "next";
import ModulePlaceholder from "../components/ModulePlaceholder";

export const metadata: Metadata = { title: "Portfolio" };

export default function AdminPortfolioPlaceholderPage() {
  return (
    <ModulePlaceholder
      title="Portfolio"
      sliceLabel="Slice 4"
      description="Manage featured projects, case study galleries, client details, and deliverables."
    />
  );
}
