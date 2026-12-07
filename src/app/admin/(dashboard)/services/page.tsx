/**
 * @fileoverview Slice 2 placeholder page for `/admin/services`.
 */

import type { Metadata } from "next";
import ModulePlaceholder from "../components/ModulePlaceholder";

export const metadata: Metadata = { title: "Services" };

export default function AdminServicesPlaceholderPage() {
  return (
    <ModulePlaceholder
      title="Services"
      sliceLabel="Slice 2"
      description="Manage service templates, deliverables, and dynamic service landing pages."
    />
  );
}
