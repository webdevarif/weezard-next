/**
 * @fileoverview Client-side validation and API request helpers for `ServiceBuilderForm`.
 */

import { SERVICE_SECTION_KEYS } from "@/lib/cms/service-builder-registry";
import { isReservedServiceSlug } from "@/lib/cms/service-slugs";
import {
  serviceCreateSchema,
  serviceUpdateSchema,
  type PublishStatusDto,
  type ServiceDetailDto,
} from "@/lib/validation/services";
import {
  preserveHiddenSections,
  templateSectionSchemas,
} from "@/lib/validation/templates";
import {
  clearSectionFieldErrors,
  collectSectionKeysWithErrors,
} from "../../pages/components/page-builder-validation";
import {
  mapZodIssuesToFieldErrors,
  parseApiErrorToFieldMap,
} from "../../pages/components/types";

export { clearSectionFieldErrors, collectSectionKeysWithErrors };

/**
 * Parses API validation errors and prefixes known service section paths with `sections.`
 * so `SectionEditorCard` auto-expands and highlights inline fields on server-side errors.
 */
export function parseServiceApiErrorToFieldMap(
  message: string
): Record<string, string> {
  return parseApiErrorToFieldMap(message, SERVICE_SECTION_KEYS);
}

export interface ValidateServiceFormArgs {
  mode: "create" | "edit";
  templateId: string;
  templateKey: string;
  isSystemService: boolean;
  title: string;
  slug: string;
  shortDescription: string;
  status: PublishStatusDto;
  sortOrder: number;
  heroImageId: string | null;
  sections: Record<string, unknown>;
  seoTitle: string;
  seoDescription: string;
}

export function validateServiceBuilderForm(
  args: ValidateServiceFormArgs
):
  | { success: true; payload: unknown }
  | { success: false; fieldErrors: Record<string, string> } {
  const normalizedSlug = args.slug.trim().toLowerCase();
  const collectedErrors: Record<string, string> = {};

  let validatedSections = args.sections;
  const sectionSchema = templateSectionSchemas[args.templateKey];
  if (sectionSchema) {
    const sectionParse = sectionSchema.safeParse(args.sections);
    if (!sectionParse.success) {
      Object.assign(
        collectedErrors,
        mapZodIssuesToFieldErrors(sectionParse.error, "sections")
      );
    } else {
      validatedSections = preserveHiddenSections(
        args.sections,
        sectionParse.data as Record<string, unknown>
      );
    }
  }

  const normalizedSortOrder = Number.isFinite(args.sortOrder)
    ? Math.trunc(args.sortOrder)
    : -1;

  const basePayload = {
    title: args.title,
    ...(args.isSystemService ? {} : { slug: normalizedSlug }),
    shortDescription: args.shortDescription,
    status: args.status,
    sortOrder: normalizedSortOrder,
    heroImageId: args.heroImageId,
    sections: validatedSections,
    seoTitle: args.seoTitle,
    seoDescription: args.seoDescription,
  };

  const envelopeResult =
    args.mode === "create"
      ? serviceCreateSchema.safeParse({
          ...basePayload,
          slug: normalizedSlug,
          templateId: args.templateId,
        })
      : serviceUpdateSchema.safeParse(basePayload);

  if (!envelopeResult.success) {
    Object.assign(collectedErrors, mapZodIssuesToFieldErrors(envelopeResult.error));
  }

  if (!args.isSystemService && isReservedServiceSlug(normalizedSlug)) {
    collectedErrors.slug = `Slug "${normalizedSlug}" is reserved and cannot be used for a custom service.`;
  }

  if (Object.keys(collectedErrors).length > 0 || !envelopeResult.success) {
    return { success: false, fieldErrors: collectedErrors };
  }

  return { success: true, payload: envelopeResult.data };
}

export async function saveServiceRequest(
  mode: "create" | "edit",
  serviceId: string | undefined,
  payload: unknown
): Promise<
  | { ok: true; item: ServiceDetailDto }
  | { ok: false; message: string; fieldErrors: Record<string, string> }
> {
  const url =
    mode === "create" ? "/api/admin/services" : `/api/admin/services/${serviceId}`;
  const response = await fetch(url, {
    method: mode === "create" ? "POST" : "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await response.json().catch(() => ({}))) as {
    item?: ServiceDetailDto;
    error?: string;
  };
  if (!response.ok || !json.item) {
    const message = json.error || "Failed to save service.";
    return {
      ok: false,
      message,
      fieldErrors: parseServiceApiErrorToFieldMap(message),
    };
  }
  return { ok: true, item: json.item };
}

export async function deleteServiceRequest(serviceId: string): Promise<void> {
  const response = await fetch(`/api/admin/services/${serviceId}`, {
    method: "DELETE",
  });
  const json = (await response.json().catch(() => ({}))) as {
    deleted?: boolean;
    error?: string;
  };
  if (!response.ok || !json.deleted) {
    throw new Error(json.error || "Failed to delete service.");
  }
}
