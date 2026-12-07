/**
 * @fileoverview Slice 4 placeholder page for `/admin/leads`.
 */

import type { Metadata } from "next";
import ModulePlaceholder from "../components/ModulePlaceholder";

export const metadata: Metadata = { title: "Leads" };

export default function AdminLeadsPlaceholderPage() {
  return (
    <ModulePlaceholder
      title="Leads"
      sliceLabel="Slice 4"
      description="Review incoming contact and consultation requests, update lead statuses, and track follow ups."
    />
  );
}
