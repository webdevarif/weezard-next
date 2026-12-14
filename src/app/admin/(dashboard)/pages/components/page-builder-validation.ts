/**
 * @fileoverview Client-side validation and API request helpers for `PageBuilderForm`.
 */

import { PAGE_BUILDER_REGISTRY } from "@/lib/cms/page-builder-registry";
import { isReservedPageSlug } from "@/lib/cms/page-slugs";
import {
  pageCreateSchema,
  pageUpdateSchema,
  type PageDetailDto,
  type PublishStatusDto,
} from "@/lib/validation/pages";
import {
  preserveHiddenSections,
  templateSectionSchemas,
} from "@/lib/validation/templates";
import {
  mapZodIssuesToFieldErrors,
  parseApiErrorToFieldMap as parseRawApiErrorToFieldMap,
} from "./types";

const KNOWN_SECTION_KEYS = new Set<string>(
  Object.values(PAGE_BUILDER_REGISTRY).flatMap((entry) =>
    Object.keys(entry.sections)
  )
);

/**
 * Parses API validation errors and prefixes known template section paths with `sections.`
 * so `SectionEditorCard` auto-expands and highlights inline fields on server-side errors.
 */
export function parseApiErrorToFieldMap(
  message: string,
  knownSectionKeys: Iterable<string> = KNOWN_SECTION_KEYS
): Record<string, string> {
  return parseRawApiErrorToFieldMap(message, knownSectionKeys);
}

export interface ValidatePageFormArgs {
  mode: "create" | "edit";
  templateId: string;
  templateKey: string;
  isSystemPage: boolean;
  title: string;
  slug: string;
  status: PublishStatusDto;
  sections: Record<string, unknown>;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
}

export function validatePageBuilderForm(
  args: ValidatePageFormArgs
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

  const basePayload = {
    title: args.title,
    ...(args.isSystemPage ? {} : { slug: normalizedSlug }),
    status: args.status,
    sections: validatedSections,
    seoTitle: args.seoTitle,
    seoDescription: args.seoDescription,
    ogImageUrl: args.ogImageUrl,
  };

  const envelopeResult =
    args.mode === "create"
      ? pageCreateSchema.safeParse({
          ...basePayload,
          slug: normalizedSlug,
          templateId: args.templateId,
        })
      : pageUpdateSchema.safeParse(basePayload);

  if (!envelopeResult.success) {
    Object.assign(collectedErrors, mapZodIssuesToFieldErrors(envelopeResult.error));
  }

  if (!args.isSystemPage && isReservedPageSlug(normalizedSlug)) {
    collectedErrors.slug = `Slug "${normalizedSlug}" is reserved for a core or system route.`;
  }

  if (Object.keys(collectedErrors).length > 0 || !envelopeResult.success) {
    return { success: false, fieldErrors: collectedErrors };
  }

  return { success: true, payload: envelopeResult.data };
}

export async function savePageRequest(
  mode: "create" | "edit",
  pageId: string | undefined,
  payload: unknown
): Promise<
  | { ok: true; item: PageDetailDto }
  | { ok: false; message: string; fieldErrors: Record<string, string> }
> {
  const url = mode === "create" ? "/api/admin/pages" : `/api/admin/pages/${pageId}`;
  const response = await fetch(url, {
    method: mode === "create" ? "POST" : "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await response.json().catch(() => ({}))) as {
    item?: PageDetailDto;
    error?: string;
  };
  if (!response.ok || !json.item) {
    const message = json.error || "Failed to save page.";
    return {
      ok: false,
      message,
      fieldErrors: parseApiErrorToFieldMap(message),
    };
  }
  return { ok: true, item: json.item };
}

export function collectSectionKeysWithErrors(
  errors: Record<string, string>
): Record<string, boolean> {
  const toExpand: Record<string, boolean> = {};
  for (const key of Object.keys(errors)) {
    if (key.startsWith("sections.")) {
      const secKey = key.split(".")[1];
      if (secKey) toExpand[secKey] = true;
    }
  }
  return toExpand;
}

export function clearSectionFieldErrors(
  prev: Record<string, string>,
  sectionKey: string
): Record<string, string> {
  const next: Record<string, string> = {};
  const prefix = `sections.${sectionKey}`;
  for (const [k, v] of Object.entries(prev)) {
    if (k !== prefix && !k.startsWith(`${prefix}.`)) next[k] = v;
  }
  return next;
}

export async function deletePageRequest(pageId: string): Promise<void> {
  const response = await fetch(`/api/admin/pages/${pageId}`, { method: "DELETE" });
  const json = (await response.json().catch(() => ({}))) as {
    deleted?: boolean;
    error?: string;
  };
  if (!response.ok || !json.deleted) {
    throw new Error(json.error || "Failed to delete page.");
  }
}
