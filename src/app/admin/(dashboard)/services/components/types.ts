/**
 * @fileoverview Shared UI types and re-exported builder helpers for `/admin/services`.
 */

import type { ServiceSummaryDto } from "@/lib/validation/services";

export {
  formatAdminDate,
  isPreviewableImageUrl,
  slugifyTitle,
  STATUS_BADGE_MAP,
  type MediaPickerCallback,
} from "../../pages/components/types";

export interface ServicesListResponse {
  items: ServiceSummaryDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
